import React, { useState } from 'react';
import type { User, SubscriptionPlan } from '../types';
import { X, Sparkles, AlertTriangle, Crown } from './Icons';

// USER DETAILS MODAL / SLIDE-OVER
interface UserDetailsModalProps {
  user: User | null;
  onClose: () => void;
  onSuspend: (userId: string) => void;
  onActivate: (userId: string) => void;
  onDelete: (userId: string) => void;
}

export const UserDetailsModal: React.FC<UserDetailsModalProps> = ({
  user,
  onClose,
  onSuspend,
  onActivate,
  onDelete,
}) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'subscription' | 'activity' | 'ai'>('overview');

  if (!user) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/75 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-[#0f1524] border border-slate-800 rounded-3xl w-full max-w-2xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh]">

        {/* Header */}
        <div className="p-6 border-b border-slate-800 flex justify-between items-start bg-gradient-to-r from-slate-900 via-indigo-950/20 to-slate-900">
          <div className="flex items-center gap-4">
            <img
              src={user.avatar}
              alt={user.name}
              className="w-14 h-14 rounded-2xl object-cover border-2 border-indigo-500/30 shadow-lg"
            />
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl font-bold text-slate-100">{user.name}</h2>
                <span
                  className={`px-2.5 py-0.5 text-xs font-semibold rounded-full border ${user.status === 'Active'
                      ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                      : user.status === 'Suspended'
                        ? 'bg-rose-500/10 text-rose-400 border-rose-500/30'
                        : 'bg-amber-500/10 text-amber-400 border-amber-500/30'
                    }`}
                >
                  {user.status}
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">{user.email}</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X size={20} />
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="flex border-b border-slate-800 px-6 bg-slate-900/40">
          {[
            { id: 'overview', label: 'Overview' },
            { id: 'subscription', label: 'Subscription' },
            { id: 'activity', label: 'Activity' },
            { id: 'ai', label: 'AI Usage' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`px-4 py-3 text-xs font-semibold border-b-2 transition-colors cursor-pointer ${activeTab === tab.id
                  ? 'border-indigo-500 text-indigo-400'
                  : 'border-transparent text-slate-400 hover:text-slate-200'
                }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Body Content */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1 text-xs">
          {activeTab === 'overview' && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-1">
                  <p className="text-slate-400">Subscription Plan</p>
                  <p className="text-sm font-bold text-indigo-400 flex items-center gap-1.5">
                    <Crown size={14} /> {user.plan} Plan
                  </p>
                </div>
                <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-1">
                  <p className="text-slate-400">Total AI Requests</p>
                  <p className="text-sm font-bold text-slate-100 flex items-center gap-1.5">
                    <Sparkles size={14} className="text-purple-400" /> {user.totalRequests.toLocaleString()}
                  </p>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-slate-900/40 border border-slate-800 space-y-3">
                <h4 className="font-bold text-slate-200 text-sm">Account Details</h4>
                <div className="grid grid-cols-2 gap-3 text-slate-300">
                  <div>
                    <span className="text-slate-400 block">Registration Date</span>
                    <span className="font-medium">{user.joinDate}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Last Active</span>
                    <span className="font-medium">{user.lastActive}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Total Conversations</span>
                    <span className="font-medium">{user.totalConversations} threads</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Location</span>
                    <span className="font-medium">{user.location || 'Unknown'}</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'subscription' && (
            <div className="space-y-4">
              <div className="p-4 rounded-2xl bg-indigo-950/30 border border-indigo-500/20 space-y-2">
                <div className="flex justify-between items-center">
                  <span className="font-bold text-indigo-300 text-sm">{user.plan} Plan</span>
                  <span className="px-2 py-0.5 text-[10px] font-semibold bg-emerald-500/20 text-emerald-400 rounded-full">
                    Auto-renewing
                  </span>
                </div>
                <p className="text-slate-400">Started on {user.subscriptionStartDate || user.joinDate}</p>
                <p className="text-slate-400">Renews on {user.subscriptionRenewalDate || '2025-01-15'}</p>
              </div>

              <div className="p-4 rounded-2xl bg-slate-900/40 border border-slate-800 space-y-2">
                <h4 className="font-bold text-slate-200">Billing History</h4>
                <div className="space-y-2 text-slate-300">
                  <div className="flex justify-between py-1.5 border-b border-slate-800">
                    <span>Feb 15, 2024 - Monthly Subscription</span>
                    <span className="font-bold text-emerald-400">$49.99 (Paid)</span>
                  </div>
                  <div className="flex justify-between py-1.5 border-b border-slate-800">
                    <span>Jan 15, 2024 - Monthly Subscription</span>
                    <span className="font-bold text-emerald-400">$49.99 (Paid)</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'activity' && (
            <div className="space-y-3">
              {[
                { title: 'Prompt Generated', detail: 'Created 4 AI cat avatars', time: '10 mins ago' },
                { title: 'Login Detected', detail: 'Signed in from Chrome / macOS', time: '2 hours ago' },
                { title: 'Subscription Auto-Renewed', detail: 'Successfully charged $49.99', time: '15 days ago' },
              ].map((act, i) => (
                <div key={i} className="p-3 rounded-xl bg-slate-900/50 border border-slate-800 flex justify-between items-center">
                  <div>
                    <p className="font-bold text-slate-200">{act.title}</p>
                    <p className="text-slate-400 text-[11px]">{act.detail}</p>
                  </div>
                  <span className="text-[10px] text-slate-500">{act.time}</span>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'ai' && (
            <div className="space-y-4">
              <div className="grid grid-cols-3 gap-3 text-center">
                <div className="p-3 rounded-xl bg-slate-900/60 border border-slate-800">
                  <p className="text-slate-400 text-[10px]">Chat Prompts</p>
                  <p className="text-sm font-bold text-indigo-400">1,120</p>
                </div>
                <div className="p-3 rounded-xl bg-slate-900/60 border border-slate-800">
                  <p className="text-slate-400 text-[10px]">Images Generated</p>
                  <p className="text-sm font-bold text-purple-400">240</p>
                </div>
                <div className="p-3 rounded-xl bg-slate-900/60 border border-slate-800">
                  <p className="text-slate-400 text-[10px]">API Tokens</p>
                  <p className="text-sm font-bold text-emerald-400">450K</p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="p-4 border-t border-slate-800 bg-slate-900/60 flex justify-between items-center gap-3">
          {user.status === 'Active' ? (
            <button
              onClick={() => onSuspend(user.id)}
              className="px-4 py-2 rounded-xl bg-amber-500/10 text-amber-400 border border-amber-500/30 hover:bg-amber-500/20 font-semibold cursor-pointer transition-colors"
            >
              Suspend Account
            </button>
          ) : (
            <button
              onClick={() => onActivate(user.id)}
              className="px-4 py-2 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 hover:bg-emerald-500/20 font-semibold cursor-pointer transition-colors"
            >
              Activate Account
            </button>
          )}

          <div className="flex items-center gap-2">
            <button
              onClick={() => onDelete(user.id)}
              className="px-4 py-2 rounded-xl bg-rose-500/10 text-rose-400 border border-rose-500/30 hover:bg-rose-500/20 font-semibold cursor-pointer transition-colors"
            >
              Delete User
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};

// ADD USER MODAL
interface AddUserModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddUser: (user: Partial<User>) => void;
}

export const AddUserModal: React.FC<AddUserModalProps> = ({ isOpen, onClose, onAddUser }) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [plan, setPlan] = useState<SubscriptionPlan>('Free');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email) return;
    onAddUser({
      name,
      email,
      plan,
      status: 'Active',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=256',
      joinDate: new Date().toISOString().split('T')[0],
      lastActive: 'Just now',
      totalRequests: 0,
      totalConversations: 0,
    });
    setName('');
    setEmail('');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-[#0f1524] border border-slate-800 rounded-3xl w-full max-w-md p-6 shadow-2xl space-y-5">
        <div className="flex justify-between items-center">
          <h3 className="text-lg font-bold text-slate-100">Add New User</h3>
          <button onClick={onClose} className="p-1 rounded-lg text-slate-400 hover:text-white cursor-pointer">
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          <div>
            <label className="block text-slate-300 font-semibold mb-1">Full Name</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. John Smith"
              className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3.5 py-2.5 text-slate-100 focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div>
            <label className="block text-slate-300 font-semibold mb-1">Email Address</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="e.g. john@example.com"
              className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3.5 py-2.5 text-slate-100 focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div>
            <label className="block text-slate-300 font-semibold mb-1">Subscription Plan</label>
            <select
              value={plan}
              onChange={(e) => setPlan(e.target.value as SubscriptionPlan)}
              className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3.5 py-2.5 text-slate-100 focus:outline-none focus:border-indigo-500 cursor-pointer"
            >
              <option value="Free">Free</option>
              <option value="Pro">Pro</option>
              <option value="Premium">Premium</option>
            </select>
          </div>

          <div className="pt-3 flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 font-semibold hover:bg-slate-700 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-indigo-600 text-white font-semibold hover:bg-indigo-500 cursor-pointer shadow-lg shadow-indigo-500/25"
            >
              Add User
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// DESTRUCTIVE CONFIRMATION MODAL
interface ConfirmationModalProps {
  isOpen: boolean;
  title: string;
  message: string;
  confirmText?: string;
  onConfirm: () => void;
  onCancel: () => void;
}

export const ConfirmationModal: React.FC<ConfirmationModalProps> = ({
  isOpen,
  title,
  message,
  confirmText = 'Confirm',
  onConfirm,
  onCancel,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-[#0f1524] border border-rose-500/30 rounded-3xl w-full max-w-md p-6 shadow-2xl space-y-4 text-center">
        <div className="w-12 h-12 rounded-full bg-rose-500/10 text-rose-400 flex items-center justify-center mx-auto border border-rose-500/20">
          <AlertTriangle size={24} />
        </div>

        <h3 className="text-lg font-bold text-slate-100">{title}</h3>
        <p className="text-xs text-slate-400 leading-relaxed">{message}</p>

        <div className="pt-2 flex gap-3">
          <button
            onClick={onCancel}
            className="flex-1 py-2.5 rounded-xl bg-slate-800 text-slate-300 font-semibold text-xs hover:bg-slate-700 cursor-pointer transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            className="flex-1 py-2.5 rounded-xl bg-rose-600 text-white font-semibold text-xs hover:bg-rose-500 cursor-pointer transition-colors shadow-lg shadow-rose-500/25"
          >
            {confirmText}
          </button>
        </div>
      </div>
    </div>
  );
};
