import React from 'react';
import type { ToastMessage } from '../types';
import { Check, AlertTriangle, X } from './Icons';

interface ToastProps {
  toasts: ToastMessage[];
  onDismiss: (id: string) => void;
}

export const ToastContainer: React.FC<ToastProps> = ({ toasts, onDismiss }) => {
  return (
    <div className="fixed bottom-5 right-5 z-[100] flex flex-col gap-2 pointer-events-none max-w-sm w-full px-4">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={`pointer-events-auto flex items-center justify-between gap-3 p-4 rounded-xl border shadow-2xl backdrop-blur-lg transition-all duration-300 animate-in slide-in-from-bottom-5 ${
            toast.type === 'success'
              ? 'bg-emerald-950/90 border-emerald-500/30 text-emerald-100'
              : toast.type === 'error'
              ? 'bg-rose-950/90 border-rose-500/30 text-rose-100'
              : 'bg-indigo-950/90 border-indigo-500/30 text-indigo-100'
          }`}
        >
          <div className="flex items-center gap-3">
            {toast.type === 'success' && <Check className="text-emerald-400 shrink-0" size={18} />}
            {toast.type === 'error' && <AlertTriangle className="text-rose-400 shrink-0" size={18} />}
            {toast.type === 'info' && <Check className="text-indigo-400 shrink-0" size={18} />}
            <span className="text-sm font-medium leading-snug">{toast.message}</span>
          </div>

          <button
            onClick={() => onDismiss(toast.id)}
            className="text-slate-400 hover:text-white p-1 rounded-lg transition-colors cursor-pointer"
          >
            <X size={14} />
          </button>
        </div>
      ))}
    </div>
  );
};
