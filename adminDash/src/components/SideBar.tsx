import React from 'react';
import { LayoutDashboard, UsersIcon, BarChart3, SettingsIcon, LogOut, ChevronLeft, ChevronRight, Sparkles } from './Icons';

interface SideBarProps {
  activeTab: string;
  onSelectTab: (tab: string) => void;
  isCollapsed: boolean;
  onToggleCollapse: () => void;
  isMobileOpen: boolean;
  onCloseMobile: () => void;
  onLogout?: () => void;
}

export const SideBar: React.FC<SideBarProps> = ({
  activeTab,
  onSelectTab,
  isCollapsed,
  onToggleCollapse,
  isMobileOpen,
  onCloseMobile,
  onLogout,
}) => {
  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'users', label: 'Users', icon: UsersIcon },
    { id: 'analytics', label: 'Analytics', icon: BarChart3 },
    { id: 'settings', label: 'Settings', icon: SettingsIcon },
  ];

  const sidebarContent = (
    <div className="h-full flex flex-col justify-between p-4 selection:bg-indigo-500/30">
      {/* Top Header & Logo */}
      <div>
        <div className={`flex items-center ${isCollapsed ? 'justify-center' : 'justify-between'} mb-8 px-2`}>
          {!isCollapsed && (
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-indigo-500 via-purple-500 to-pink-500 p-[1px] shadow-[0_0_20px_rgba(99,102,241,0.4)]">
                <div className="w-full h-full bg-[#090d16] rounded-[11px] flex items-center justify-center">
                  <Sparkles size={18} className="text-indigo-400" />
                </div>
              </div>
              <span className="font-black text-base tracking-wider bg-gradient-to-r from-indigo-400 via-purple-300 to-pink-300 bg-clip-text text-transparent drop-shadow-sm">
                CATBOTZ AI
              </span>
            </div>
          )}

          {isCollapsed && (
            <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-indigo-500 via-purple-500 to-pink-500 p-[1px] shadow-[0_0_20px_rgba(99,102,241,0.4)]">
              <div className="w-full h-full bg-[#090d16] rounded-[11px] flex items-center justify-center">
                <Sparkles size={18} className="text-indigo-400" />
              </div>
            </div>
          )}

          {/* Collapse Toggle Button (Desktop) */}
          <button
            onClick={onToggleCollapse}
            className="hidden md:flex p-1.5 rounded-xl text-slate-400 hover:text-white hover:bg-indigo-500/15 border border-transparent hover:border-indigo-500/30 transition-all duration-200 cursor-pointer active:scale-95"
            title={isCollapsed ? "Expand Sidebar" : "Collapse Sidebar"}
          >
            {isCollapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
          </button>
        </div>

        {/* Navigation Items */}
        <nav className="space-y-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  onSelectTab(item.id);
                  onCloseMobile();
                }}
                title={isCollapsed ? item.label : undefined}
                className={`w-full flex items-center ${isCollapsed ? 'justify-center' : 'justify-start'
                  } gap-3.5 px-3.5 py-3 rounded-xl font-semibold text-sm transition-all duration-300 cursor-pointer relative group ${isActive
                    ? 'bg-gradient-to-r from-indigo-600 via-indigo-500 to-purple-600 text-white shadow-[0_4px_20px_rgba(79,70,229,0.4)] border border-indigo-400/30 font-bold'
                    : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/60 border border-transparent hover:border-indigo-500/20'
                  }`}
              >
                {/* Active left indicator line */}
                {isActive && (
                  <span className="absolute left-0 top-2 bottom-2 w-1 bg-white rounded-r-full shadow-[0_0_10px_#fff]" />
                )}

                <Icon size={20} className={`${isActive ? 'text-white' : 'text-slate-400 group-hover:text-indigo-400'} transition-transform duration-200 group-hover:scale-110 shrink-0`} />

                {!isCollapsed && <span>{item.label}</span>}

                {/* Hover Tooltip when collapsed */}
                {isCollapsed && (
                  <div className="absolute left-full ml-3 px-3.5 py-1.5 bg-[#0c101d] text-indigo-200 text-xs font-bold rounded-xl shadow-2xl opacity-0 group-hover:opacity-100 pointer-events-none transition-all duration-200 z-50 whitespace-nowrap border border-indigo-500/30">
                    {item.label}
                  </div>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Bottom Profile & Logout Section */}
      <div className="border-t border-slate-800/80 pt-4 space-y-3">
        {!isCollapsed && (
          <div className="flex items-center gap-3 px-3 py-2.5 rounded-2xl bg-slate-900/80 border border-indigo-500/20 backdrop-blur-md shadow-inner">
            <img
              src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=256"
              alt="Mohamed Isthikan"
              className="w-9 h-9 rounded-full object-cover border-2 border-indigo-500/40 shadow-sm"
            />
            <div className="overflow-hidden">
              <p className="text-xs font-bold text-slate-100 truncate">Mohamed Isthikan</p>
              <p className="text-[10px] text-indigo-400 font-mono truncate">mmisthikan2002@gmail.com</p>
            </div>
          </div>
        )}

        <button
          onClick={onLogout}
          title={isCollapsed ? "Logout" : undefined}
          className={`w-full flex items-center ${isCollapsed ? 'justify-center' : 'justify-start'
            } gap-3.5 px-3.5 py-2.5 rounded-xl font-semibold text-xs text-rose-400 hover:bg-rose-500/15 hover:border-rose-500/30 border border-transparent transition-all duration-200 cursor-pointer group active:scale-95`}
        >
          <LogOut size={18} className="shrink-0 group-hover:-translate-x-0.5 transition-transform duration-200" />
          {!isCollapsed && <span>Logout</span>}
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* DESKTOP SIDEBAR */}
      <aside
        className={`hidden md:block fixed top-16 left-0 bottom-0 z-30 bg-[#090d16]/95 dark:bg-[#090d16]/95 light:bg-white backdrop-blur-2xl border-r border-white/10 dark:border-white/10 light:border-slate-200 transition-all duration-300 shadow-[4px_0_30px_rgba(0,0,0,0.4)] ${isCollapsed ? 'w-20' : 'w-64'
          }`}
      >
        {sidebarContent}
      </aside>

      {/* MOBILE DRAWER */}
      {isMobileOpen && (
        <div className="md:hidden fixed inset-0 z-50 flex">
          {/* Backdrop */}
          <div
            onClick={onCloseMobile}
            className="fixed inset-0 bg-black/80 backdrop-blur-md transition-opacity"
          />

          {/* Drawer Content */}
          <aside className="relative w-64 max-w-[80%] bg-[#090d16]/95 backdrop-blur-2xl border-r border-white/10 h-full shadow-2xl z-50 animate-in slide-in-from-left duration-300">
            {sidebarContent}
          </aside>
        </div>
      )}
    </>
  );
};

export default SideBar;