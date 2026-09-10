import React, { useState, useEffect } from 'react';
import { ShieldAlert, X } from 'lucide-react';

export default function FirstVisitBanner({ onViewTerms }) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    try {
      const accepted = localStorage.getItem('psl_consent_accepted');
      if (!accepted) {
        setVisible(true);
      }
    } catch (e) {
      setVisible(true);
    }
  }, []);

  const handleAccept = () => {
    try {
      localStorage.setItem('psl_consent_accepted', 'true');
    } catch (e) {
      // Ignore quota errors
    }
    setVisible(false);
  };

  if (!visible) return null;

  return (
    <div className="fixed bottom-0 inset-x-0 z-50 p-3 bg-[#0C101A]/95 backdrop-blur-md border-t border-amber-500/30 text-slate-200 shadow-2xl animate-slide-up">
      <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-2.5 text-slate-300">
          <ShieldAlert className="w-4 h-4 text-amber-400 shrink-0" />
          <span>
            Educational simulator â€” results are approximations, not for real design. By continuing you accept the Terms.
          </span>
        </div>
        <div className="flex items-center gap-2 shrink-0 w-full sm:w-auto justify-end">
          <button
            type="button"
            onClick={() => {
              if (onViewTerms) onViewTerms();
            }}
            className="px-3 py-1.5 rounded-lg bg-[#182032] hover:bg-[#202B44] text-slate-300 hover:text-white border border-[#2B3857] text-xs font-semibold cursor-pointer transition-all"
          >
            View Terms
          </button>
          <button
            type="button"
            onClick={handleAccept}
            className="px-4 py-1.5 rounded-lg bg-linear-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white text-xs font-bold shadow-md cursor-pointer transition-all active:scale-95"
          >
            Accept
          </button>
        </div>
      </div>
    </div>
  );
}

