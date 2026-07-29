import React, { useState, useEffect } from 'react';
import { Routes, Route, useNavigate } from 'react-router-dom';
import NavBar from './components/NavBar';
import SideBar from './components/SideBar';
import Dashboard from './pages/Dashboard';
import UserMangement from './pages/UserMangement';
import Analytics from './pages/Analytics';
import Setting from './pages/Setting';
import Login from './pages/Login';
import ForgotPwd from './pages/ForgotPwd';
import Otp from './pages/Otp';
import ResetPwd from './pages/ResetPwd';
import { UserDetailsModal, AddUserModal, ConfirmationModal } from './components/Modals';
import { ToastContainer } from './components/Toast';
import { initialUsers, initialNotifications } from './data/mockData';
import type { User, NotificationItem, ToastMessage } from './types';

const App: React.FC = () => {
  const navigate = useNavigate();

  // Theme state
  const [isDarkMode, setIsDarkMode] = useState<boolean>(true);

  // Active navigation tab
  const [activeTab, setActiveTab] = useState<string>('dashboard');

  // Application Data States
  const [users, setUsers] = useState<User[]>(initialUsers);
  const [notifications, setNotifications] = useState<NotificationItem[]>(initialNotifications);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  // Layout States
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState<boolean>(false);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState<boolean>(false);

  // Modal States
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [isAddUserModalOpen, setIsAddUserModalOpen] = useState<boolean>(false);
  const [confirmModal, setConfirmModal] = useState<{
    isOpen: boolean;
    title: string;
    message: string;
    confirmText?: string;
    onConfirm: () => void;
  }>({
    isOpen: false,
    title: '',
    message: '',
    confirmText: 'Confirm',
    onConfirm: () => { },
  });

  // Sync Dark Mode with Document Element
  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
      document.documentElement.classList.remove('light');
    } else {
      document.documentElement.classList.remove('dark');
      document.documentElement.classList.add('light');
    }
  }, [isDarkMode]);

  // Toast Helper
  const showToast = (message: string, type: 'success' | 'error' | 'info' = 'success') => {
    const id = Date.now().toString();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  };

  const dismissToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  // Fetch real users from backend API
  const fetchRealUsers = async () => {
    try {
      const res = await fetch('http://localhost:5000/api/auth/admin/users');
      const data = await res.json();
      if (res.ok && data.success && Array.isArray(data.users)) {
        const mappedUsers: User[] = data.users.map((dbUser: any) => ({
          id: String(dbUser.id),
          name: `${dbUser.firstName} ${dbUser.lastName}`,
          email: dbUser.email,
          plan: 'Free',
          status: dbUser.status === 'ACTIVE' ? 'Active' : 'Suspended',
          avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(dbUser.email)}`,
          joinDate: new Date(dbUser.createdAt).toISOString().split('T')[0],
          lastActive: 'Recently',
          totalRequests: (dbUser._count?.chats || 0) * 5 + (dbUser._count?.tasks || 0) * 3,
          totalConversations: dbUser._count?.chats || 0,
        }));
        setUsers(mappedUsers);
      }
    } catch (err) {
      console.error('Failed to fetch real users from backend:', err);
    }
  };

  useEffect(() => {
    fetchRealUsers();
  }, [activeTab]);

  // User Actions connected to Backend API
  const handleAddUser = (newUser: Partial<User>) => {
    const created: User = {
      id: `usr_${Date.now()}`,
      name: newUser.name || 'New User',
      email: newUser.email || 'user@example.com',
      plan: newUser.plan || 'Free',
      status: newUser.status || 'Active',
      avatar: newUser.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=256',
      joinDate: new Date().toISOString().split('T')[0],
      lastActive: 'Just now',
      totalRequests: 0,
      totalConversations: 0,
    };

    setUsers((prev) => [created, ...prev]);
    showToast(`User "${created.name}" created successfully.`, 'success');
  };

  const handleSuspendUser = async (id: string) => {
    try {
      const res = await fetch('http://localhost:5000/api/auth/admin/user-status', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: id, status: 'SUSPENDED' }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setUsers((prev) =>
          prev.map((u) => (u.id === id ? { ...u, status: 'Suspended' as const } : u))
        );
        if (selectedUser?.id === id) {
          setSelectedUser((prev) => (prev ? { ...prev, status: 'Suspended' } : null));
        }
        showToast('User suspended successfully. Notification email sent!', 'info');
      } else {
        showToast(data.message || 'Failed to suspend user', 'error');
      }
    } catch {
      showToast('Network error updating status', 'error');
    }
  };

  const handleActivateUser = async (id: string) => {
    try {
      const res = await fetch('http://localhost:5000/api/auth/admin/user-status', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: id, status: 'ACTIVE' }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setUsers((prev) =>
          prev.map((u) => (u.id === id ? { ...u, status: 'Active' as const } : u))
        );
        if (selectedUser?.id === id) {
          setSelectedUser((prev) => (prev ? { ...prev, status: 'Active' } : null));
        }
        showToast('User account activated successfully. Notification email sent!', 'success');
      } else {
        showToast(data.message || 'Failed to activate user', 'error');
      }
    } catch {
      showToast('Network error updating status', 'error');
    }
  };

  const promptDeleteUser = (id: string) => {
    const targetUser = users.find((u) => u.id === id);
    if (!targetUser) return;

    setConfirmModal({
      isOpen: true,
      title: `Delete ${targetUser.name}?`,
      message: `Are you sure you want to delete "${targetUser.name}"? This action permanently removes the user from the database.`,
      confirmText: 'Delete User',
      onConfirm: async () => {
        try {
          const res = await fetch(`http://localhost:5000/api/auth/admin/users/${id}`, {
            method: 'DELETE',
          });
          const data = await res.json();
          if (res.ok && data.success) {
            setUsers((prev) => prev.filter((u) => u.id !== id));
            if (selectedUser?.id === id) setSelectedUser(null);
            setConfirmModal((prev) => ({ ...prev, isOpen: false }));
            showToast('User account successfully deleted from database.', 'error');
          } else {
            showToast(data.message || 'Failed to delete user', 'error');
          }
        } catch {
          showToast('Network error deleting user', 'error');
        }
      },
    });
  };

  const handleBulkSuspend = (ids: string[]) => {
    ids.forEach((id) => handleSuspendUser(id));
  };

  const handleBulkDelete = (ids: string[]) => {
    setConfirmModal({
      isOpen: true,
      title: `Delete ${ids.length} Selected Users?`,
      message: `Are you sure you want to delete ${ids.length} selected user accounts? This action cannot be undone.`,
      confirmText: 'Delete Users',
      onConfirm: () => {
        ids.forEach(async (id) => {
          try {
            await fetch(`http://localhost:5000/api/auth/admin/users/${id}`, { method: 'DELETE' });
          } catch { }
        });
        setUsers((prev) => prev.filter((u) => !ids.includes(u.id)));
        setConfirmModal((prev) => ({ ...prev, isOpen: false }));
        showToast(`${ids.length} user accounts deleted from database.`, 'error');
      },
    });
  };

  const handleMarkNotificationsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    showToast('All notifications marked as read.', 'info');
  };

  const promptLogout = () => {
    setConfirmModal({
      isOpen: true,
      title: 'Confirm Logout',
      message: 'Are you sure you want to log out of your account?',
      confirmText: 'Logout',
      onConfirm: () => {
        setConfirmModal((prev) => ({ ...prev, isOpen: false }));
        showToast('Logged out successfully.', 'info');
        navigate('/login');
      },
    });
  };

  const getPageTitle = () => {
    switch (activeTab) {
      case 'dashboard':
        return 'ADMIN DASHBOARD';
      case 'users':
        return 'USER MANAGEMENT';
      case 'analytics':
        return 'ANALYTICS';
      case 'settings':
        return 'SETTINGS';
      default:
        return 'ADMIN DASHBOARD';
    }
  };

  return (
    <Routes>
      <Route
        path="/login"
        element={
          <Login
            onLoginSuccess={(email) => {
              showToast(`Welcome back, ${email}!`, 'success');
              navigate('/');
            }}
            onNavigateToForgotPwd={() => navigate('/forgot-pwd')}
          />
        }
      />
      <Route
        path="/forgot-pwd"
        element={
          <ForgotPwd
            onConfirmRecovery={(email) => {
              showToast(`Recovery details sent to ${email}`, 'success');
            }}
            onNavigateToLogin={() => navigate('/login')}
          />
        }
      />
      <Route
        path="/forgot-password"
        element={
          <ForgotPwd
            onConfirmRecovery={(email) => {
              showToast(`OTP sent to ${email}`, 'success');
            }}
            onNavigateToLogin={() => navigate('/login')}
          />
        }
      />
      <Route
        path="/otp"
        element={
          <Otp
            onOtpVerified={(email) => {
              showToast('OTP verified successfully!', 'success');
            }}
          />
        }
      />
      <Route
        path="/reset-pwd"
        element={
          <ResetPwd
            onPasswordResetSuccess={() => {
              showToast('Password reset successfully! Please log in.', 'success');
            }}
          />
        }
      />
      <Route
        path="*"
        element={
          <div className="min-h-screen bg-[#090d16] dark:bg-[#090d16] light:bg-slate-50 text-slate-100 dark:text-slate-100 light:text-slate-900 transition-colors duration-200">
            {/* 1. TOP NAVBAR */}
            <NavBar
              pageTitle={getPageTitle()}
              isDarkMode={isDarkMode}
              onToggleTheme={() => setIsDarkMode(!isDarkMode)}
              onToggleMobileSidebar={() => setIsMobileSidebarOpen(!isMobileSidebarOpen)}
              notifications={notifications}
              onMarkNotificationsRead={handleMarkNotificationsRead}
              onNavigate={(tab) => setActiveTab(tab)}
              onLogout={promptLogout}
            />

            {/* 2. LEFT SIDEBAR */}
            <SideBar
              activeTab={activeTab}
              onSelectTab={(tab) => setActiveTab(tab)}
              isCollapsed={isSidebarCollapsed}
              onToggleCollapse={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
              isMobileOpen={isMobileSidebarOpen}
              onCloseMobile={() => setIsMobileSidebarOpen(false)}
              onLogout={promptLogout}
            />

            {/* 3. MAIN CONTENT CANVAS */}
            <main
              className={`pt-20 px-4 md:px-8 max-w-7xl mx-auto transition-all duration-300 ${isSidebarCollapsed ? 'md:pl-24' : 'md:pl-72'
                }`}
            >
              {activeTab === 'dashboard' && (
                <Dashboard
                  users={users}
                  onSelectUser={(u) => setSelectedUser(u)}
                  onNavigateToUsers={() => setActiveTab('users')}
                  onSuspendUser={handleSuspendUser}
                  onDeleteUser={promptDeleteUser}
                />
              )}

              {activeTab === 'users' && (
                <UserMangement
                  users={users}
                  onSelectUser={(u) => setSelectedUser(u)}
                  onOpenAddModal={() => setIsAddUserModalOpen(true)}
                  onSuspendUser={handleSuspendUser}
                  onActivateUser={handleActivateUser}
                  onDeleteUser={promptDeleteUser}
                  onBulkSuspend={handleBulkSuspend}
                  onBulkDelete={handleBulkDelete}
                />
              )}

              {activeTab === 'analytics' && <Analytics />}

              {activeTab === 'settings' && (
                <Setting
                  onShowToast={showToast}
                  isDarkMode={isDarkMode}
                  onToggleTheme={() => setIsDarkMode(!isDarkMode)}
                />
              )}
            </main>

            {/* 4. MODALS & TOAST NOTIFICATIONS */}
            <UserDetailsModal
              user={selectedUser}
              onClose={() => setSelectedUser(null)}
              onSuspend={handleSuspendUser}
              onActivate={handleActivateUser}
              onDelete={promptDeleteUser}
            />

            <AddUserModal
              isOpen={isAddUserModalOpen}
              onClose={() => setIsAddUserModalOpen(false)}
              onAddUser={handleAddUser}
            />

            <ConfirmationModal
              isOpen={confirmModal.isOpen}
              title={confirmModal.title}
              message={confirmModal.message}
              confirmText={confirmModal.confirmText}
              onConfirm={confirmModal.onConfirm}
              onCancel={() => setConfirmModal((prev) => ({ ...prev, isOpen: false }))}
            />

            <ToastContainer toasts={toasts} onDismiss={dismissToast} />
          </div>
        }
      />
    </Routes>
  );
};

export default App;