import React, { useState, useEffect, useMemo } from 'react';
import { RevenueChart, UserGrowthChart, SubscriptionDonutChart } from '../components/Charts';
import { UsersIcon, Crown, DollarSign, Sparkles, TrendingUp, Eye, Edit3, Trash2, ArrowUpRight } from '../components/Icons';
import type { User } from '../types';

interface DashboardProps {
  users: User[];
  onSelectUser: (user: User) => void;
  onNavigateToUsers: () => void;
  onSuspendUser: (id: string) => void;
  onDeleteUser: (id: string) => void;
}

export const Dashboard: React.FC<DashboardProps> = ({
  users,
  onSelectUser,
  onNavigateToUsers,
  onSuspendUser,
  onDeleteUser,
}) => {
  const [dateFilter, setDateFilter] = useState('Last 30 Days');
  const [dbStats, setDbStats] = useState<{
    totalUsers: number;
    activeUsers: number;
    suspendedUsers: number;
    totalChats: number;
    totalMessages: number;
    totalAgents: number;
    totalTasks: number;
  }>({
    totalUsers: 0,
    activeUsers: 0,
    suspendedUsers: 0,
    totalChats: 0,
    totalMessages: 0,
    totalAgents: 0,
    totalTasks: 0,
  });
  const [recentChatsFeed, setRecentChatsFeed] = useState<any[]>([]);

  useEffect(() => {
    const fetchDashboardStats = async () => {
      try {
        const res = await fetch('http://localhost:5000/api/auth/admin/dashboard-stats');
        const data = await res.json();
        if (res.ok && data.success && data.stats) {
          setDbStats(data.stats);
          if (data.recentChats) {
            setRecentChatsFeed(data.recentChats);
          }
        }
      } catch (err) {
        console.error('Error fetching real dashboard stats:', err);
      }
    };

    fetchDashboardStats();
  }, []);

  const totalUserCount = dbStats.totalUsers || users.length;
  const activeUserCount = dbStats.activeUsers || users.filter((u) => u.status === 'Active').length;
  const activePercent = totalUserCount > 0 ? Math.round((activeUserCount / totalUserCount) * 100) : 100;

  const stats = [
    {
      title: 'Total Users',
      value: totalUserCount.toLocaleString(),
      change: '+100% Real',
      isPositive: true,
      subtitle: 'Registered User Accounts',
      icon: UsersIcon,
      color: 'from-indigo-500/20 to-purple-500/10 border-indigo-500/30 text-indigo-400',
    },
    {
      title: 'Active Users',
      value: activeUserCount.toLocaleString(),
      change: `${activePercent}%`,
      isPositive: true,
      subtitle: 'Active Login Rate',
      icon: Crown,
      color: 'from-purple-500/20 to-pink-500/10 border-purple-500/30 text-purple-400',
    },
    {
      title: 'AI Messages & Chats',
      value: (dbStats.totalMessages + dbStats.totalChats).toLocaleString(),
      change: `Chats: ${dbStats.totalChats}`,
      isPositive: true,
      subtitle: 'Database Conversations',
      icon: DollarSign,
      color: 'from-emerald-500/20 to-teal-500/10 border-emerald-500/30 text-emerald-400',
    },
    {
      title: 'Agents & Tasks',
      value: (dbStats.totalAgents + dbStats.totalTasks).toLocaleString(),
      change: `Tasks: ${dbStats.totalTasks}`,
      isPositive: true,
      subtitle: 'Custom Agents & Tasks',
      icon: Sparkles,
      color: 'from-sky-500/20 to-indigo-500/10 border-sky-500/30 text-sky-400',
    },
  ];

  const liveActivities = useMemo(() => {
    if (recentChatsFeed.length > 0) {
      return recentChatsFeed.map((chat) => ({
        id: String(chat.id),
        userName: `${chat.user?.firstName || 'User'} ${chat.user?.lastName || ''}`.trim() || 'Mobile User',
        userAvatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(chat.user?.email || 'user')}`,
        description: `Created chat: "${chat.title || 'New Session'}"`,
        timestamp: new Date(chat.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        status: 'success',
      }));
    }
    return users.slice(0, 5).map((u) => ({
      id: u.id,
      userName: u.name,
      userAvatar: u.avatar,
      description: `Registered user account (${u.status})`,
      timestamp: u.joinDate,
      status: u.status === 'Active' ? 'success' : 'danger',
    }));
  }, [recentChatsFeed, users]);

  return (
    <div className="space-y-8 pb-12 selection:bg-indigo-500/30">

      {/* 1. WELCOME SECTION & DATE RANGE FILTER */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-extrabold text-slate-100 tracking-tight">
            Welcome back, Admin 👋
          </h1>
          <p className="text-xs md:text-sm text-slate-400 mt-1">
            Here's what's happening with CatBotz AI today.
          </p>
        </div>

        {/* Date Range Filter Selector */}
        <div className="flex items-center gap-2 bg-slate-900/80 p-1.5 rounded-2xl border border-slate-800 shadow-lg">
          {['Today', 'Last 7 Days', 'Last 30 Days', 'Last 12 Months', 'Custom Range'].map((range) => (
            <button
              key={range}
              onClick={() => setDateFilter(range)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${dateFilter === range
                  ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-md'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
                }`}
            >
              {range}
            </button>
          ))}
        </div>
      </div>

      {/* 2. OVERVIEW STATISTICS CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {stats.map((stat, idx) => {
          const Icon = stat.icon;
          return (
            <div
              key={idx}
              className={`glass-panel p-5 rounded-3xl border bg-gradient-to-br ${stat.color} transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl group`}
            >
              <div className="flex justify-between items-start mb-4">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-400 group-hover:text-slate-200 transition-colors">
                  {stat.title}
                </span>
                <div className="w-10 h-10 rounded-2xl bg-slate-900/60 flex items-center justify-center border border-white/5 shadow-inner">
                  <Icon size={20} className={stat.color.split(' ')[3]} />
                </div>
              </div>

              <div className="space-y-1">
                <h3 className="text-2xl md:text-3xl font-extrabold text-slate-100 tracking-tight">
                  {stat.value}
                </h3>
                <div className="flex items-center gap-2 text-xs">
                  <span className="flex items-center font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-md border border-emerald-500/20">
                    <TrendingUp size={12} className="mr-1" />
                    {stat.change}
                  </span>
                  <span className="text-slate-400 text-[11px]">{stat.subtitle}</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* 3. DASHBOARD ANALYTICS SECTION (REVENUE & USER GROWTH) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <RevenueChart />
        <UserGrowthChart />
      </div>

      {/* 4. SUBSCRIPTION OVERVIEW & RECENT ACTIVITY */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <SubscriptionDonutChart />
        </div>

        {/* Recent Activity List */}
        <div className="glass-panel p-5 rounded-2xl border border-slate-800/80 space-y-4">
          <div className="flex justify-between items-center pb-2 border-b border-slate-800">
            <h3 className="font-bold text-base text-slate-100">Recent Activity</h3>
            <span className="text-xs text-indigo-400 font-semibold">Live Feed</span>
          </div>

          <div className="space-y-3.5 max-h-[340px] overflow-y-auto pr-1">
            {liveActivities.map((act) => (
              <div
                key={act.id}
                className="flex items-center justify-between p-3 rounded-xl bg-slate-900/50 border border-slate-800/60 hover:bg-slate-900/80 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <img
                    src={act.userAvatar}
                    alt={act.userName}
                    className="w-9 h-9 rounded-full object-cover border border-indigo-500/30"
                  />
                  <div>
                    <p className="text-xs font-bold text-slate-100">{act.userName}</p>
                    <p className="text-[11px] text-slate-400">{act.description}</p>
                  </div>
                </div>

                <div className="text-right">
                  <span className="text-[10px] text-slate-500 block">{act.timestamp}</span>
                  <span
                    className={`inline-block w-2 h-2 rounded-full mt-1 ${act.status === 'success'
                        ? 'bg-emerald-400'
                        : act.status === 'danger'
                          ? 'bg-rose-500'
                          : 'bg-indigo-400'
                      }`}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 5. RECENT USERS TABLE */}
      <div className="glass-panel p-6 rounded-3xl border border-slate-800/80 space-y-5">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h3 className="font-bold text-lg text-slate-100">Recent Users</h3>
            <p className="text-xs text-slate-400">Newly registered CatBotz AI mobile accounts</p>
          </div>

          <button
            onClick={onNavigateToUsers}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600/90 text-white font-semibold text-xs hover:bg-indigo-500 transition-colors shadow-lg shadow-indigo-500/20 cursor-pointer"
          >
            <span>View All Users</span>
            <ArrowUpRight size={16} />
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-slate-900/80 text-slate-400 uppercase tracking-wider font-semibold border-b border-slate-800">
              <tr>
                <th className="py-3 px-4 rounded-l-xl">User</th>
                <th className="py-3 px-4">Email</th>
                <th className="py-3 px-4">Subscription</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">Registration Date</th>
                <th className="py-3 px-4 text-right rounded-r-xl">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {users.slice(0, 5).map((user) => (
                <tr key={user.id} className="hover:bg-slate-800/30 transition-colors">
                  <td className="py-3.5 px-4">
                    <div className="flex items-center gap-3">
                      <img
                        src={user.avatar}
                        alt={user.name}
                        className="w-8 h-8 rounded-full object-cover border border-indigo-500/30"
                      />
                      <span className="font-bold text-slate-100">{user.name}</span>
                    </div>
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
                  <td className="py-3.5 px-4 text-right">
                    <div className="flex items-center justify-end gap-1">
                      <button
                        onClick={() => onSelectUser(user)}
                        className="p-1.5 text-slate-400 hover:text-indigo-400 hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
                        title="View Details"
                      >
                        <Eye size={16} />
                      </button>
                      <button
                        onClick={() => onSuspendUser(user.id)}
                        className="p-1.5 text-slate-400 hover:text-amber-400 hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
                        title="Suspend / Activate"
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
              ))}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
};

export default Dashboard;