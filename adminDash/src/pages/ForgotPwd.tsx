import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Mail, Key, Shield, ChevronLeft } from '../components/Icons';

interface ForgotPwdProps {
  onConfirmRecovery?: (email: string) => void;
  onNavigateToLogin?: () => void;
}

const ForgotPwd: React.FC<ForgotPwdProps> = ({ onConfirmRecovery, onNavigateToLogin }) => {
  const navigate = useNavigate();

  const [email, setEmail] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const handleConfirmSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const normalizedEmail = email.trim().toLowerCase();

    // Validate email
    if (!normalizedEmail || !normalizedEmail.includes('@')) {
      setError('Please enter a valid registered email address.');
      return;
    }

    setIsLoading(true);

    try {
      const res = await fetch('http://localhost:5000/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: normalizedEmail, role: 'ADMIN' }),
      });

      const data = await res.json();
      setIsLoading(false);

      if (res.ok && data.success) {
        // Save email for OTP step
        sessionStorage.setItem('resetEmail', normalizedEmail);

        if (onConfirmRecovery) {
          onConfirmRecovery(normalizedEmail);
        }

        // Redirect to OTP page
        navigate('/otp', { state: { email: normalizedEmail } });
      } else {
        setError(data.message || 'No account found with this email address.');
      }
    } catch {
      setIsLoading(false);
      setError('Unable to connect to server. Please check backend server.');
    }
  };

  const handleBackToLoginClick = (e: React.MouseEvent) => {
    if (onNavigateToLogin) {
      onNavigateToLogin();
    }
    try {
      navigate('/login');
    } catch {
      window.location.href = '/login';
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#090d16] text-slate-100 px-4 py-12 relative overflow-hidden">
      {/* Background Glows */}
      <div className="absolute top-1/3 right-1/2 translate-x-1/2 -translate-y-1/2 w-[450px] h-[450px] bg-purple-600/15 blur-[120px] rounded-full pointer-events-none" />
      <div className="absolute bottom-1/3 left-1/4 w-[350px] h-[350px] bg-indigo-600/15 blur-[100px] rounded-full pointer-events-none" />

      {/* Main Container Card */}
      <div className="w-full max-w-md glass-panel p-8 rounded-2xl border border-white/10 shadow-2xl relative z-10 ai-glow-purple">
        {/* Header Icon & Title */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-gradient-to-tr from-purple-600 to-indigo-600 shadow-lg shadow-purple-500/30 mb-4 animate-float">
            <Key size={28} className="text-white" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-white mb-2">
            Forgot Password
          </h1>
          <p className="text-sm text-slate-400">
            Enter your admin email address to receive a verification OTP code.
          </p>
        </div>

        {/* Recovery Request Form */}
        <form onSubmit={handleConfirmSubmit} className="space-y-6">
          {/* Error Alert */}
          {error && (
            <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-sm flex items-center gap-3">
              <Shield size={20} className="shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Email Input Field */}
          <div>
            <label htmlFor="recovery-email" className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-2">
              Registered Email Address
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                <Mail size={18} />
              </div>
              <input
                id="recovery-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="example@gmail.com"
                className="w-full pl-10 pr-4 py-3 bg-slate-900/60 border border-white/10 rounded-xl text-sm text-white placeholder-slate-500 focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500 transition duration-200"
              />
            </div>
          </div>

          {/* Confirm Action Button */}
          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-3.5 px-4 rounded-xl font-semibold text-sm text-white bg-gradient-to-r from-purple-600 via-indigo-600 to-indigo-500 hover:from-purple-500 hover:to-indigo-500 active:scale-[0.99] transition duration-200 shadow-lg shadow-purple-600/30 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isLoading ? (
              <>
                <svg className="animate-spin h-5 w-5 text-white" viewBox="0 0 24 24" fill="none">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
                <span>Sending OTP...</span>
              </>
            ) : (
              <span>Confirm</span>
            )}
          </button>

          {/* Back to Login Link */}
          <div className="text-center pt-2">
            <Link
              to="/login"
              onClick={handleBackToLoginClick}
              className="inline-flex items-center text-xs font-medium text-slate-400 hover:text-white transition duration-150 gap-1.5"
            >
              <ChevronLeft size={16} />
              <span>Back to Login</span>
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ForgotPwd;