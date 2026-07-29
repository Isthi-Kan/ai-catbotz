import React, { useState } from 'react';
import { SettingsIcon, UserCheck, Crown, Bell, Lock, Sun, Moon, Check } from '../components/Icons';

interface SettingProps {
  onShowToast: (msg: string, type?: 'success' | 'error' | 'info') => void;
  isDarkMode: boolean;
  onToggleTheme: () => void;
}

export const Setting: React.FC<SettingProps> = ({ onShowToast, isDarkMode, onToggleTheme }) => {
  const [activeTab, setActiveTab] = useState<'general' | 'profile' | 'subscription' | 'notifications' | 'security' | 'appearance'>('general');

  // Form states
  const [appName, setAppName] = useState('CatBotz AI');
  const [supportEmail, setSupportEmail] = useState('support@catbotz.ai');
  const [websiteUrl, setWebsiteUrl] = useState('https://catbotz.ai');
  const [adminName, setAdminName] = useState('Alex Doe');
  const [adminEmail, setAdminEmail] = useState('admin@catbotz.ai');

  // Toggle states
  const [emailAlerts, setEmailAlerts] = useState(true);
  const [newSignupAlerts, setNewSignupAlerts] = useState(true);
  const [paymentAlerts, setPaymentAlerts] = useState(true);
  const [twoFactor, setTwoFactor] = useState(true);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onShowToast('Settings saved successfully.', 'success');
  };

  const tabs = [
    { id: 'general', label: 'General', icon: SettingsIcon },
    { id: 'profile', label: 'Admin Profile', icon: UserCheck },
    { id: 'subscription', label: 'Subscription', icon: Crown },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'security', label: 'Security', icon: Lock },
    { id: 'appearance', label: 'Appearance', icon: Sun },
  ];

  return (
    <div className="space-y-8 pb-12 selection:bg-indigo-500/30">
      {/* HEADER */}
      <div>
        <h1 className="text-2xl md:text-3xl font-extrabold text-slate-100 tracking-tight">
          System & Platform Settings
        </h1>
        <p className="text-xs md:text-sm text-slate-400 mt-1">
          Configure CatBotz AI mobile app configurations, subscription plans, and security preferences.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 items-start">
        {/* SETTINGS TABS SIDEBAR */}
        <div className="glass-panel p-2.5 rounded-2xl border border-slate-800/80 space-y-1">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`w-full flex items-center gap-3 px-3.5 py-3 rounded-xl text-xs font-semibold transition-all cursor-pointer ${isActive
                    ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-md'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
                  }`}
              >
                <Icon size={18} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* SETTINGS CONTENT CONTAINER */}
        <div className="lg:col-span-3 glass-panel p-6 rounded-3xl border border-slate-800/80 space-y-6">
          <form onSubmit={handleSave} className="space-y-6 text-xs">

            {/* 1. GENERAL SETTINGS */}
            {activeTab === 'general' && (
              <div className="space-y-4">
                <h3 className="text-base font-bold text-slate-100 border-b border-slate-800 pb-3">
                  General Application Settings
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-slate-300 font-semibold mb-1">App Name</label>
                    <input
                      type="text"
                      value={appName}
                      onChange={(e) => setAppName(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3.5 py-2.5 text-slate-100 focus:outline-none focus:border-indigo-500"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-300 font-semibold mb-1">Support Email</label>
                    <input
                      type="email"
                      value={supportEmail}
                      onChange={(e) => setSupportEmail(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3.5 py-2.5 text-slate-100 focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Website URL</label>
                  <input
                    type="url"
                    value={websiteUrl}
                    onChange={(e) => setWebsiteUrl(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3.5 py-2.5 text-slate-100 focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>
            )}

            {/* 2. ADMIN PROFILE */}
            {activeTab === 'profile' && (
              <div className="space-y-4">
                <h3 className="text-base font-bold text-slate-100 border-b border-slate-800 pb-3">
                  Administrator Profile
                </h3>

                <div className="flex items-center gap-4 py-2">
                  <img
                    src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=256"
                    alt="Admin Avatar"
                    className="w-16 h-16 rounded-2xl object-cover border-2 border-indigo-500/30"
                  />
                  <div>
                    <button
                      type="button"
                      onClick={() => onShowToast('Avatar update dialog opened.', 'info')}
                      className="px-3 py-1.5 rounded-xl bg-slate-800 text-slate-200 border border-slate-700 font-semibold cursor-pointer hover:bg-slate-700"
                    >
                      Change Photo
                    </button>
                    <p className="text-[10px] text-slate-400 mt-1">Allowed formats: JPG, PNG. Max 2MB.</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-slate-300 font-semibold mb-1">Admin Name</label>
                    <input
                      type="text"
                      value={adminName}
                      onChange={(e) => setAdminName(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3.5 py-2.5 text-slate-100 focus:outline-none focus:border-indigo-500"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-300 font-semibold mb-1">Admin Email</label>
                    <input
                      type="email"
                      value={adminEmail}
                      onChange={(e) => setAdminEmail(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3.5 py-2.5 text-slate-100 focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* 3. SUBSCRIPTION SETTINGS */}
            {activeTab === 'subscription' && (
              <div className="space-y-4">
                <h3 className="text-base font-bold text-slate-100 border-b border-slate-800 pb-3">
                  Subscription Tier Pricing & Features
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-2">
                    <span className="font-bold text-slate-300">Free Tier</span>
                    <p className="text-xl font-extrabold text-slate-100">$0 / mo</p>
                    <p className="text-[11px] text-slate-400">Basic AI Chat, 50 prompts/mo</p>
                  </div>

                  <div className="p-4 rounded-2xl bg-indigo-950/40 border border-indigo-500/30 space-y-2">
                    <span className="font-bold text-indigo-300">Pro Tier</span>
                    <p className="text-xl font-extrabold text-indigo-400">$19.99 / mo</p>
                    <p className="text-[11px] text-slate-400">Unlimited chat + 200 image gens</p>
                  </div>

                  <div className="p-4 rounded-2xl bg-purple-950/40 border border-purple-500/30 space-y-2">
                    <span className="font-bold text-purple-300">Premium Tier</span>
                    <p className="text-xl font-extrabold text-purple-400">$49.99 / mo</p>
                    <p className="text-[11px] text-slate-400">Priority AI processing + API access</p>
                  </div>
                </div>
              </div>
            )}

            {/* 4. NOTIFICATION PREFERENCES */}
            {activeTab === 'notifications' && (
              <div className="space-y-4">
                <h3 className="text-base font-bold text-slate-100 border-b border-slate-800 pb-3">
                  Notification Alerts & Email Preferences
                </h3>

                <div className="space-y-3">
                  <div className="flex justify-between items-center p-3 rounded-xl bg-slate-900/50 border border-slate-800">
                    <div>
                      <p className="font-bold text-slate-200">Email System Alerts</p>
                      <p className="text-slate-400 text-[11px]">Receive critical server load & error alerts</p>
                    </div>
                    <input
                      type="checkbox"
                      checked={emailAlerts}
                      onChange={(e) => setEmailAlerts(e.target.checked)}
                      className="w-4 h-4 rounded text-indigo-600 border-slate-700 cursor-pointer"
                    />
                  </div>

                  <div className="flex justify-between items-center p-3 rounded-xl bg-slate-900/50 border border-slate-800">
                    <div>
                      <p className="font-bold text-slate-200">New User Signup Notifications</p>
                      <p className="text-slate-400 text-[11px]">Get notified when new accounts register</p>
                    </div>
                    <input
                      type="checkbox"
                      checked={newSignupAlerts}
                      onChange={(e) => setNewSignupAlerts(e.target.checked)}
                      className="w-4 h-4 rounded text-indigo-600 border-slate-700 cursor-pointer"
                    />
                  </div>

                  <div className="flex justify-between items-center p-3 rounded-xl bg-slate-900/50 border border-slate-800">
                    <div>
                      <p className="font-bold text-slate-200">Payment & Renewal Receipts</p>
                      <p className="text-slate-400 text-[11px]">Notify on successful subscription renewals</p>
                    </div>
                    <input
                      type="checkbox"
                      checked={paymentAlerts}
                      onChange={(e) => setPaymentAlerts(e.target.checked)}
                      className="w-4 h-4 rounded text-indigo-600 border-slate-700 cursor-pointer"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* 5. SECURITY SETTINGS */}
            {activeTab === 'security' && (
              <div className="space-y-4">
                <h3 className="text-base font-bold text-slate-100 border-b border-slate-800 pb-3">
                  Security & Authentication
                </h3>

                <div className="p-4 rounded-2xl bg-slate-900/50 border border-slate-800 flex justify-between items-center">
                  <div>
                    <p className="font-bold text-slate-200">Two-Factor Authentication (2FA)</p>
                    <p className="text-slate-400 text-[11px]">Require authenticator app code on login</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setTwoFactor(!twoFactor);
                      onShowToast(`2FA has been ${!twoFactor ? 'enabled' : 'disabled'}.`, 'info');
                    }}
                    className={`px-3 py-1.5 rounded-xl font-bold transition-all cursor-pointer ${twoFactor ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' : 'bg-slate-800 text-slate-400'
                      }`}
                  >
                    {twoFactor ? 'Enabled' : 'Disabled'}
                  </button>
                </div>
              </div>
            )}

            {/* 6. APPEARANCE SETTINGS */}
            {activeTab === 'appearance' && (
              <div className="space-y-4">
                <h3 className="text-base font-bold text-slate-100 border-b border-slate-800 pb-3">
                  Theme Appearance & UI Controls
                </h3>

                <div className="grid grid-cols-2 gap-4">
                  <div
                    onClick={() => {
                      if (!isDarkMode) onToggleTheme();
                    }}
                    className={`p-4 rounded-2xl border cursor-pointer transition-all ${isDarkMode
                        ? 'bg-indigo-950/40 border-indigo-500 text-white shadow-lg'
                        : 'bg-slate-900/60 border-slate-800 text-slate-400'
                      }`}
                  >
                    <div className="flex items-center gap-2 font-bold mb-1">
                      <Moon size={18} /> Dark Mode (Active)
                    </div>
                    <p className="text-[11px] text-slate-400">Cool AI dark palette with indigo highlights</p>
                  </div>

                  <div
                    onClick={() => {
                      if (isDarkMode) onToggleTheme();
                    }}
                    className={`p-4 rounded-2xl border cursor-pointer transition-all ${!isDarkMode
                        ? 'bg-indigo-950/40 border-indigo-500 text-white shadow-lg'
                        : 'bg-slate-900/60 border-slate-800 text-slate-400'
                      }`}
                  >
                    <div className="flex items-center gap-2 font-bold mb-1">
                      <Sun size={18} /> Light Mode
                    </div>
                    <p className="text-[11px] text-slate-400">Clean SaaS dashboard style with high contrast</p>
                  </div>
                </div>
              </div>
            )}

            {/* SAVE BUTTON */}
            <div className="pt-4 border-t border-slate-800 flex justify-end">
              <button
                type="submit"
                className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-bold text-xs hover:from-indigo-500 hover:to-purple-500 transition-all shadow-lg shadow-indigo-500/25 cursor-pointer"
              >
                <Check size={16} />
                <span>Save Changes</span>
              </button>
            </div>

          </form>
        </div>
      </div>
    </div>
  );
};

export default Setting;