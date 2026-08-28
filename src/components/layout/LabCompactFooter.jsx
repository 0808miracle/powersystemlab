import React from 'react';

export default function LabCompactFooter() {
  return (
    <div className="w-full pt-4 pb-2 border-t border-[#1E2538]/60 mt-4 text-center">
      <p className="text-[11px] font-mono text-slate-400 leading-relaxed">
        Educational use only • Methods reference IEC/IEEE •{' '}
        <a 
          href="/terms" 
          className="text-blue-400 hover:underline font-semibold"
        >
          Terms
        </a>
      </p>
    </div>
  );
}
