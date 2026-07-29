import React, { useState, useRef, useEffect } from 'react';
import { Bell, Sun, Moon, ChevronDown, Menu, Sparkles, UserCheck, SettingsIcon, LogOut } from './Icons';
import type { NotificationItem } from '../types';

interface NavBarProps {
  pageTitle?: string;
  isDarkMode: boolean;
  onToggleTheme: () => void;
  onToggleMobileSidebar: () => void;
  notifications: NotificationItem[];
  onMarkNotificationsRead: () => void;
  onNavigate: (tab: string) => void;
  onLogout?: () => void;
}

export const NavBar: React.FC<NavBarProps> = ({
  pageTitle = 'ADMIN DASHBOARD',
  isDarkMode,
  onToggleTheme,
  onToggleMobileSidebar,
  notifications,
  onMarkNotificationsRead,
  onNavigate,
  onLogout,
}) => {
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);

  const notificationsRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  const unreadCount = notifications.filter((n) => !n.read).length;

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (notificationsRef.current && !notificationsRef.current.contains(e.target as Node)) {
        setIsNotificationsOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
        setIsProfileOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <nav className="fixed top-0 left-0 right-0 z-40 h-16 bg-[#090d16]/85 dark:bg-[#090d16]/85 light:bg-white/85 backdrop-blur-2xl border-b border-white/10 dark:border-white/10 light:border-slate-200 px-4 md:px-6 flex items-center justify-between transition-all duration-300 shadow-[0_4px_30px_rgba(0,0,0,0.5)]">

      {/* LEFT SECTION */}
      <div className="flex items-center gap-3 md:gap-5">
        {/* Mobile Hamburger Button */}
        <button
          onClick={onToggleMobileSidebar}
          className="md:hidden p-2 rounded-xl text-slate-400 hover:text-white hover:bg-indigo-500/15 border border-transparent hover:border-indigo-500/30 transition-all duration-200 cursor-pointer active:scale-95"
          aria-label="Toggle Navigation Drawer"
        >
          <Menu size={22} />
        </button>


        {/* Vertical Divider */}
        <div className="hidden sm:block h-5 w-px bg-slate-800/80 dark:bg-slate-800/80 light:bg-slate-300"></div>

        {/* Page Title Badge */}
        <div className="hidden sm:block">
          <span className="text-[11px] font-bold uppercase tracking-widest text-indigo-300 dark:text-indigo-300 light:text-indigo-700 bg-gradient-to-r from-indigo-500/15 via-purple-500/15 to-indigo-500/10 px-3 py-1 rounded-lg border border-indigo-500/30 shadow-[0_0_15px_rgba(99,102,241,0.15)]">
            {pageTitle}
          </span>
        </div>
      </div>

      {/* RIGHT SECTION */}
      <div className="flex items-center gap-2 md:gap-3">

        {/* Notification Bell */}
        <div className="relative" ref={notificationsRef}>
          <button
            onClick={() => setIsNotificationsOpen(!isNotificationsOpen)}
            className="p-2.5 rounded-xl text-slate-400 hover:text-white hover:bg-indigo-500/15 border border-transparent hover:border-indigo-500/30 transition-all duration-200 relative cursor-pointer active:scale-95"
            aria-label="Notifications"
          >
            <Bell size={20} />
            {unreadCount > 0 && (
              <span className="absolute top-1.5 right-1.5 w-4 h-4 bg-gradient-to-r from-rose-500 to-pink-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center ring-2 ring-[#090d16] shadow-lg animate-pulse">
                {unreadCount}
              </span>
            )}
          </button>

          {/* Notifications Dropdown Panel */}
          {isNotificationsOpen && (
            <div className="absolute right-0 mt-3 w-80 md:w-96 bg-[#0c101d]/95 dark:bg-[#0c101d]/95 light:bg-white/95 backdrop-blur-2xl border border-indigo-500/20 dark:border-indigo-500/20 light:border-slate-200 rounded-2xl shadow-[0_20px_60px_rgba(0,0,0,0.7)] p-4 z-50 animate-in fade-in slide-in-from-top-2 duration-200">
              <div className="flex justify-between items-center pb-3 border-b border-slate-800/80">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-sm text-slate-100 dark:text-slate-100 light:text-slate-900">Notifications</span>
                  {unreadCount > 0 && (
                    <span className="px-2 py-0.5 text-[10px] font-bold bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 rounded-full">
                      {unreadCount} new
                    </span>
                  )}
                </div>
                {unreadCount > 0 && (
                  <button
                    onClick={onMarkNotificationsRead}
                    className="text-xs text-indigo-400 hover:text-indigo-300 transition-colors cursor-pointer font-semibold"
                  >
                    Mark all read
                  </button>
                )}
              </div>

              <div className="space-y-2 my-3 max-h-72 overflow-y-auto pr-1">
                {notifications.map((n) => (
                  <div
                    key={n.id}
                    className={`p-3 rounded-xl transition-all cursor-pointer border ${n.read
                      ? 'bg-transparent border-transparent text-slate-400 hover:bg-slate-800/40'
                      : 'bg-slate-800/60 border-indigo-500/20 text-slate-100 hover:bg-slate-800/90'
                      }`}
                  >
                    <div className="flex justify-between items-start gap-2">
                      <p className="text-xs font-semibold">{n.title}</p>
                      <span className="text-[10px] text-slate-500 shrink-0 font-mono">{n.time}</span>
                    </div>
                    {n.description && (
                      <p className="text-[11px] text-slate-400 mt-1 leading-snug">{n.description}</p>
                    )}
                  </div>
                ))}
              </div>

              <div className="pt-2 border-t border-slate-800/80 text-center">
                <button
                  onClick={() => { setIsNotificationsOpen(false); onNavigate('settings'); }}
                  className="text-xs text-slate-400 hover:text-indigo-400 transition-colors font-semibold cursor-pointer"
                >
                  Manage notification preferences →
                </button>
              </div>
            </div>
          )}
        </div>



        {/* Divider */}
        <div className="h-5 w-px bg-slate-800/80 dark:bg-slate-800/80 light:bg-slate-300 mx-1"></div>

        {/* Admin Profile Dropdown */}
        <div className="relative" ref={profileRef}>
          <button
            onClick={() => setIsProfileOpen(!isProfileOpen)}
            className="flex items-center gap-3 pl-1.5 pr-3 py-1.5 rounded-full hover:bg-indigo-500/15 transition-all border border-white/10 dark:border-white/10 light:border-slate-300 hover:border-indigo-500/30 cursor-pointer active:scale-95 shadow-sm"
            aria-label="Admin Profile"
          >
            <div className="w-8 h-8 rounded-full overflow-hidden border-2 border-indigo-500/60 shadow-[0_0_10px_rgba(99,102,241,0.4)] shrink-0">
              <img
                src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=256"
                alt="Mohamed Isthikan"
                className="w-full h-full object-cover"
              />
            </div>

            <div className="hidden lg:block text-left">
              <p className="text-xs font-bold text-slate-100 dark:text-slate-100 light:text-slate-900 leading-tight">
                Mohamed Isthikan
              </p>
              <p className="text-[10px] font-semibold text-indigo-400 leading-tight">
                Super Admin
              </p>
            </div>

            <ChevronDown size={14} className="text-slate-400" />
          </button>

          {/* Profile Menu Dropdown */}
          {isProfileOpen && (
            <div className="absolute right-0 mt-3 w-60 bg-[#0c101d]/95 dark:bg-[#0c101d]/95 light:bg-white/95 backdrop-blur-2xl border border-indigo-500/20 dark:border-indigo-500/20 light:border-slate-200 rounded-2xl shadow-[0_20px_60px_rgba(0,0,0,0.7)] py-2 z-50 text-xs text-slate-300 animate-in fade-in slide-in-from-top-2 duration-200">
              <div className="px-4 py-2.5 border-b border-slate-800/80 mb-1">
                <p className="font-bold text-slate-100 dark:text-slate-100 light:text-slate-900">Mohamed Isthikan</p>
                <p className="text-[10px] text-indigo-400 font-mono mt-0.5">mmisthikan2002@gmail.com</p>
              </div>

              <button
                onClick={() => { setIsProfileOpen(false); onNavigate('settings'); }}
                className="w-full flex items-center gap-3 px-4 py-2.5 text-left hover:bg-indigo-500/10 hover:text-white transition-colors cursor-pointer"
              >
                <UserCheck size={16} className="text-indigo-400" />
                <span>My Profile</span>
              </button>

              <button
                onClick={() => { setIsProfileOpen(false); onNavigate('settings'); }}
                className="w-full flex items-center gap-3 px-4 py-2.5 text-left hover:bg-indigo-500/10 hover:text-white transition-colors cursor-pointer"
              >
                <SettingsIcon size={16} className="text-indigo-400" />
                <span>Account Settings</span>
              </button>

              <div className="my-1.5 border-t border-slate-800/80"></div>

              <button
                onClick={() => {
                  setIsProfileOpen(false);
                  if (onLogout) onLogout();
                }}
                className="w-full flex items-center gap-3 px-4 py-2.5 text-left hover:bg-rose-500/10 text-rose-400 transition-colors font-semibold cursor-pointer"
              >
                <LogOut size={16} className="text-rose-400" />
                <span>Logout</span>
              </button>
            </div>
          )}
        </div>

      </div>

    </nav>
  );
};

export default NavBar;