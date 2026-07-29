import React, { useState, useMemo } from 'react';
import type { User } from '../types';
import { Search, Plus, Eye, Edit3, Trash2, Download, ChevronLeft, ChevronRight } from '../components/Icons';

interface UserMangementProps {
  users: User[];
  onSelectUser: (user: User) => void;
  onOpenAddModal: () => void;
  onSuspendUser: (id: string) => void;
  onActivateUser: (id: string) => void;
  onDeleteUser: (id: string) => void;
  onBulkSuspend: (ids: string[]) => void;
  onBulkDelete: (ids: string[]) => void;
}

export const UserMangement: React.FC<UserMangementProps> = ({
  users,
  onSelectUser,
  onOpenAddModal,
  onSuspendUser,
  onActivateUser,
  onDeleteUser,
  onBulkSuspend,
  onBulkDelete,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [planFilter, setPlanFilter] = useState<string>('All');
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [sortBy, setSortBy] = useState<'name' | 'joinDate' | 'requests'>('joinDate');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [currentPage, setCurrentPage] = useState(1);

  const itemsPerPage = 6;

  // Filtered & Sorted users
  const filteredUsers = useMemo(() => {
    return users
      .filter((user) => {
        const matchesSearch =
          user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          user.email.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesPlan = planFilter === 'All' || user.plan === planFilter;
        const matchesStatus = statusFilter === 'All' || user.status === statusFilter;
        return matchesSearch && matchesPlan && matchesStatus;
      })
      .sort((a, b) => {
        if (sortBy === 'name') return a.name.localeCompare(b.name);
        if (sortBy === 'requests') return b.totalRequests - a.totalRequests;
        return new Date(b.joinDate).getTime() - new Date(a.joinDate).getTime();
      });
  }, [users, searchTerm, planFilter, statusFilter, sortBy]);

  // Pagination logic
  const totalPages = Math.ceil(filteredUsers.length / itemsPerPage) || 1;
  const paginatedUsers = filteredUsers.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  // Bulk selection handlers
  const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.checked) {
      setSelectedIds(paginatedUsers.map((u) => u.id));
    } else {
      setSelectedIds([]);
    }
  };

  const handleToggleSelect = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );
  };

  const handleExportSelected = () => {
    alert(`Exporting ${selectedIds.length || filteredUsers.length} user records to CSV.`);
  };

  return (
    <div className="space-y-6 pb-12 selection:bg-indigo-500/30">

      {/* HEADER SECTION */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-extrabold text-slate-100 tracking-tight">
            User Management
          </h1>
          <p className="text-xs md:text-sm text-slate-400 mt-1">
            Manage CatBotz AI users, permissions, and account status.
          </p>
        </div>

        <button
          onClick={onOpenAddModal}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-semibold text-xs hover:from-indigo-500 hover:to-purple-500 transition-all shadow-lg shadow-indigo-500/25 cursor-pointer"
        >
          <Plus size={16} />
          <span>Add User</span>
        </button>
      </div>

      {/* CONTROLS & FILTER BAR */}
      <div className="glass-panel p-4 rounded-2xl border border-slate-800/80 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 text-xs">
        {/* Search */}
        <div className="relative lg:col-span-2">
          <Search size={16} className="absolute left-3.5 top-3 text-slate-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search by name or email..."
            className="w-full pl-10 pr-4 py-2.5 bg-slate-900/80 border border-slate-800 rounded-xl text-slate-100 focus:outline-none focus:border-indigo-500 placeholder-slate-500"
          />
        </div>

        {/* Plan Filter */}
        <div>
          <select
            value={planFilter}
            onChange={(e) => setPlanFilter(e.target.value)}
            className="w-full py-2.5 px-3 bg-slate-900/80 border border-slate-800 rounded-xl text-slate-200 focus:outline-none focus:border-indigo-500 cursor-pointer"
          >
            <option value="All">All Plans</option>
            <option value="Free">Free</option>
            <option value="Pro">Pro</option>
            <option value="Premium">Premium</option>
          </select>
        </div>

        {/* Status Filter */}
        <div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full py-2.5 px-3 bg-slate-900/80 border border-slate-800 rounded-xl text-slate-200 focus:outline-none focus:border-indigo-500 cursor-pointer"
          >
            <option value="All">All Statuses</option>
            <option value="Active">Active</option>
            <option value="Suspended">Suspended</option>
            <option value="Pending">Pending</option>
          </select>
        </div>

        {/* Sort Dropdown */}
        <div>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as any)}
            className="w-full py-2.5 px-3 bg-slate-900/80 border border-slate-800 rounded-xl text-slate-200 focus:outline-none focus:border-indigo-500 cursor-pointer"
          >
            <option value="joinDate">Sort: Newest First</option>
            <option value="name">Sort: Name (A-Z)</option>
            <option value="requests">Sort: Highest Usage</option>
          </select>
        </div>
      </div>

      {/* BULK ACTION BANNER */}
      {selectedIds.length > 0 && (
        <div className="p-3.5 rounded-2xl bg-indigo-950/80 border border-indigo-500/30 flex flex-wrap justify-between items-center gap-3 text-xs animate-in fade-in duration-200">
          <span className="font-semibold text-indigo-200">
            {selectedIds.length} user{selectedIds.length > 1 ? 's' : ''} selected
          </span>

          <div className="flex items-center gap-2">
            <button
              onClick={() => onBulkSuspend(selectedIds)}
              className="px-3 py-1.5 rounded-xl bg-amber-500/20 text-amber-300 border border-amber-500/30 font-semibold hover:bg-amber-500/30 cursor-pointer"
            >
              Suspend Selected
            </button>
            <button
              onClick={() => onBulkDelete(selectedIds)}
              className="px-3 py-1.5 rounded-xl bg-rose-500/20 text-rose-300 border border-rose-500/30 font-semibold hover:bg-rose-500/30 cursor-pointer"
            >
              Delete Selected
            </button>
            <button
              onClick={handleExportSelected}
              className="px-3 py-1.5 rounded-xl bg-slate-800 text-slate-200 border border-slate-700 font-semibold hover:bg-slate-700 cursor-pointer flex items-center gap-1.5"
            >
              <Download size={14} />
              Export
            </button>
          </div>
        </div>
      )}

      {/* USERS TABLE */}
      <div className="glass-panel p-6 rounded-3xl border border-slate-800/80 space-y-4">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-slate-900/80 text-slate-400 uppercase tracking-wider font-semibold border-b border-slate-800">
              <tr>
                <th className="py-3 px-4 rounded-l-xl w-10">
                  <input
                    type="checkbox"
                    onChange={handleSelectAll}
                    checked={selectedIds.length === paginatedUsers.length && paginatedUsers.length > 0}
                    className="rounded border-slate-700 text-indigo-600 focus:ring-0 cursor-pointer"
                  />
                </th>
                <th className="py-3 px-4">User</th>
                <th className="py-3 px-4">Email</th>
                <th className="py-3 px-4">Subscription</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">Join Date</th>
                <th className="py-3 px-4">Last Active</th>
                <th className="py-3 px-4 text-right rounded-r-xl">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-800/60">
              {paginatedUsers.length === 0 ? (
                <tr>
                  <td colSpan={8} className="text-center py-8 text-slate-500">
                    No matching users found.
                  </td>
                </tr>
              ) : (
                paginatedUsers.map((user) => (
                  <tr key={user.id} className="hover:bg-slate-800/30 transition-colors">
                    <td className="py-3.5 px-4">
                      <input
                        type="checkbox"
                        checked={selectedIds.includes(user.id)}
                        onChange={() => handleToggleSelect(user.id)}
                        className="rounded border-slate-700 text-indigo-600 focus:ring-0 cursor-pointer"
                      />
                    </td>

                    <td className="py-3.5 px-4">
                      <span className="font-bold text-slate-100">{user.name}</span>
                    </td>

                    <td className="py-3.5 px-4 text-slate-400">{user.email}</td>

                    <td className="py-3.5 px-4">
                      <span
                        className={`px-2.5 py-1 text-[11px] font-bold rounded-lg border ${user.plan === 'Premium'
                            ? 'bg-purple-500/10 text-purple-400 border-purple-500/30'
                            : user.plan === 'Pro'
                              ? 'bg-indigo-500/10 text-indigo-400 border-indigo-500/30'
                              : 'bg-slate-800 text-slate-400 border-slate-700'
                          }`}
                      >
                        {user.plan}
                      </span>
                    </td>

                    <td className="py-3.5 px-4">
                      <span
                        className={`px-2.5 py-1 text-[11px] font-bold rounded-full border ${user.status === 'Active'
                            ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                            : user.status === 'Suspended'
                              ? 'bg-rose-500/10 text-rose-400 border-rose-500/30'
                              : 'bg-amber-500/10 text-amber-400 border-amber-500/30'
                          }`}
                      >
                        {user.status}
                      </span>
                    </td>

                    <td className="py-3.5 px-4 text-slate-400">{user.joinDate}</td>
                    <td className="py-3.5 px-4 text-slate-400">{user.lastActive}</td>

                    <td className="py-3.5 px-4 text-right relative">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          onClick={() => onSelectUser(user)}
                          className="p-1.5 text-slate-400 hover:text-indigo-400 hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
                          title="View Details"
                        >
                          <Eye size={16} />
                        </button>
                        <button
                          onClick={() =>
                            user.status === 'Active'
                              ? onSuspendUser(user.id)
                              : onActivateUser(user.id)
                          }
                          className="p-1.5 text-slate-400 hover:text-amber-400 hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
                          title={user.status === 'Active' ? 'Suspend User' : 'Activate User'}
                        >
                          <Edit3 size={16} />
                        </button>
                        <button
                          onClick={() => onDeleteUser(user.id)}
                          className="p-1.5 text-slate-400 hover:text-rose-400 hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
                          title="Delete User"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* PAGINATION */}
        <div className="flex flex-col sm:flex-row justify-between items-center gap-4 pt-3 border-t border-slate-800 text-xs">
          <p className="text-slate-400">
            Showing <span className="font-bold text-slate-200">{paginatedUsers.length}</span> of{' '}
            <span className="font-bold text-slate-200">{filteredUsers.length}</span> users
          </p>

          <div className="flex items-center gap-2">
            <button
              disabled={currentPage === 1}
              onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
              className="p-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-400 hover:text-white disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
            >
              <ChevronLeft size={16} />
            </button>

            {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
              <button
                key={page}
                onClick={() => setCurrentPage(page)}
                className={`w-8 h-8 rounded-xl font-semibold transition-all cursor-pointer ${currentPage === page
                    ? 'bg-indigo-600 text-white shadow-md'
                    : 'bg-slate-900 border border-slate-800 text-slate-400 hover:text-white'
                  }`}
              >
                {page}
              </button>
            ))}

            <button
              disabled={currentPage === totalPages}
              onClick={() => setCurrentPage((p) => Math.min(p + 1, totalPages))}
              className="p-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-400 hover:text-white disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
            >
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      </div>

    </div>
  );
};

export default UserMangement;