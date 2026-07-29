import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { Shield, ChevronLeft, RefreshCw, Key } from '../components/Icons';

interface OtpProps {
  onOtpVerified?: (email: string, resetToken: string) => void;
}

const Otp: React.FC<OtpProps> = ({ onOtpVerified }) => {
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState<string>('');
  const [otp, setOtp] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isResending, setIsResending] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  useEffect(() => {
    const savedEmail = (location.state as any)?.email || sessionStorage.getItem('resetEmail');
    if (savedEmail) {
      setEmail(savedEmail);
    } else {
      // If no email context, redirect back to forgot-pwd
      navigate('/forgot-pwd');
    }
  }, [location, navigate]);

  const handleOtpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMessage(null);

    const cleanOtp = otp.trim();

    if (!cleanOtp || cleanOtp.length < 4) {
      setError('Please enter the valid OTP code sent to your email.');
      return;
    }

    setIsLoading(true);

    try {
      const res = await fetch('http://localhost:5000/api/auth/verify-reset-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, otp: cleanOtp }),
      });

      const data = await res.json();
      setIsLoading(false);

      if (res.ok && data.success) {
        const resetToken = data.resetToken;
        sessionStorage.setItem('resetToken', resetToken);

        if (onOtpVerified) {
          onOtpVerified(email, resetToken);
        }

        // Redirect to Reset Password Page
        navigate('/reset-pwd', { state: { email, resetToken } });
      } else {
        setError(data.message || 'Invalid or expired OTP code.');
      }
    } catch {
      setIsLoading(false);
      setError('Unable to connect to authentication server. Please try again.');
    }
  };

  const handleResendOtp = async () => {
    if (!email) return;
    setError(null);
    setIsResending(true);

    try {
      const res = await fetch('http://localhost:5000/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });

      const data = await res.json();
      setIsResending(false);

      if (res.ok && data.success) {
        setSuccessMessage('A new OTP has been sent to your email.');
      } else {
        setError(data.message || 'Failed to resend OTP.');
      }
    } catch {
      setIsResending(false);
      setError('Unable to connect to server.');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#090d16] text-slate-100 px-4 py-12 relative overflow-hidden">
      {/* Dynamic Background Glows */}
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[450px] h-[450px] bg-indigo-600/15 blur-[120px] rounded-full pointer-events-none" />

      {/* Main Container Card */}
      <div className="w-full max-w-md glass-panel p-8 rounded-2xl border border-white/10 shadow-2xl relative z-10 ai-glow-indigo">
        {/* Header Icon & Title */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-gradient-to-tr from-indigo-600 to-purple-600 shadow-lg shadow-indigo-500/30 mb-4 animate-float">
            <Key size={28} className="text-white" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-white mb-2">
            Enter OTP Code
          </h1>
          <p className="text-sm text-slate-400">
            We sent a verification code to <span className="font-medium text-white underline">{email}</span>
          </p>
        </div>

        {/* Success Alert */}
        {successMessage && (
          <div className="mb-6 p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-sm text-center">
            {successMessage}
          </div>
        )}

        {/* Error Alert */}
        {error && (
          <div className="mb-6 p-4 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-sm flex items-center gap-3">
            <Shield size={20} className="shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* OTP Input Form */}
        <form onSubmit={handleOtpSubmit} className="space-y-6">
          <div>
            <label htmlFor="otp-input" className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-2">
              Verification Code (OTP)
            </label>
            <input
              id="otp-input"
              type="text"
              required
              maxLength={6}
              value={otp}
              onChange={(e) => setOtp(e.target.value)}
              placeholder="123456"
              className="w-full px-4 py-3.5 bg-slate-900/60 border border-white/10 rounded-xl text-center text-xl tracking-[0.5em] font-mono text-white placeholder-slate-600 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition duration-200"
            />
          </div>

          {/* Confirm Button */}
          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-3.5 px-4 rounded-xl font-semibold text-sm text-white bg-gradient-to-r from-indigo-600 via-purple-600 to-indigo-500 hover:from-indigo-500 hover:to-purple-500 active:scale-[0.99] transition duration-200 shadow-lg shadow-indigo-600/30 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isLoading ? (
              <>
                <svg className="animate-spin h-5 w-5 text-white" viewBox="0 0 24 24" fill="none">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
                <span>Verifying...</span>
              </>
            ) : (
              <span>Confirm</span>
            )}
          </button>

          {/* Resend OTP Row */}
          <div className="flex items-center justify-between pt-2 text-xs">
            <button
              type="button"
              onClick={handleResendOtp}
              disabled={isResending}
              className="inline-flex items-center gap-1.5 text-indigo-400 hover:text-indigo-300 font-medium transition duration-150 disabled:opacity-50"
            >
              <RefreshCw size={14} className={isResending ? 'animate-spin' : ''} />
              <span>{isResending ? 'Resending...' : 'Resend OTP'}</span>
            </button>

            <Link
              to="/login"
              className="inline-flex items-center text-slate-400 hover:text-white transition duration-150 gap-1"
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

export default Otp;