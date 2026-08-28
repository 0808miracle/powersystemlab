import React from 'react';
import { useToastStore } from '../../store/useToastStore.js';
import { CheckCircle2, Share2, X } from 'lucide-react';

export default function ToastNotification() {
  const toast = useToastStore((s) => s.toast);
  const hideToast = useToastStore((s) => s.hideToast);

  if (!toast) return null;

  return (
    <div className="fixed bottom-6 right-6 z-50 max-w-md w-[90vw] sm:w-auto animate-in slide-in-from-bottom-5 fade-in duration-200">
      <div className="bg-[#12151E] border border-blue-500/50 text-slate-100 px-4 py-3 rounded-2xl shadow-2xl flex items-center justify-between gap-3 border-l-4 border-l-blue-500 backdrop-blur-md">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-xl bg-blue-500/20 text-blue-400 flex items-center justify-center shrink-0">
            <Share2 className="w-4 h-4" />
          </div>
          <div className="text-xs sm:text-sm font-medium leading-snug">
            {toast.message}
          </div>
        </div>
        <button
          type="button"
          onClick={hideToast}
          className="p-1 text-slate-400 hover:text-white rounded-lg transition-colors cursor-pointer shrink-0"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
