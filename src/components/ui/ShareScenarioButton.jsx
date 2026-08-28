import React, { useState } from 'react';
import { Share2, Check, Link } from 'lucide-react';
import { useToastStore } from '../../store/useToastStore.js';
import { getShareableScenarioUrl } from '../../utils/deepLink.js';

export default function ShareScenarioButton({ 
  variant = 'default', // 'default' | 'compact' | 'header'
  className = '' 
}) {
  const [copied, setCopied] = useState(false);
  const showToast = useToastStore((s) => s.showToast);

  const handleShareScenario = async () => {
    const url = getShareableScenarioUrl() || window.location.href;
    
    if (typeof navigator !== 'undefined' && navigator.vibrate) {
      try { navigator.vibrate(10); } catch (e) {}
    }

    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(url);
      } else {
        const input = document.createElement('input');
        input.value = url;
        document.body.appendChild(input);
        input.select();
        document.execCommand('copy');
        document.body.removeChild(input);
      }
      setCopied(true);
      showToast("Link copied! Send this to a colleague to test their coordination skills.");
      setTimeout(() => setCopied(false), 2500);
    } catch (err) {
      showToast("Link copied! Send this to a colleague to test their coordination skills.");
    }
  };

  if (variant === 'compact') {
    return (
      <button
        type="button"
        onClick={handleShareScenario}
        className={`p-2 rounded-xl bg-[#181D2C] hover:bg-[#22293E] text-blue-300 border border-blue-900/50 cursor-pointer transition-all active:scale-95 flex items-center justify-center ${className}`}
        title="Share Scenario Link"
        aria-label="Share Scenario"
      >
        {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Share2 className="w-4 h-4 text-blue-400" />}
      </button>
    );
  }

  if (variant === 'header') {
    return (
      <button
        type="button"
        onClick={handleShareScenario}
        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-blue-950/80 hover:bg-blue-900/80 text-blue-300 border border-blue-700/50 text-xs font-bold transition-all cursor-pointer active:scale-95 shadow-sm ${className}`}
        title="Share Scenario Link"
      >
        {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Share2 className="w-3.5 h-3.5 text-blue-400" />}
        <span>{copied ? 'Copied!' : 'Share Scenario'}</span>
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={handleShareScenario}
      className={`px-3.5 py-2 rounded-xl bg-[#181D2C] hover:bg-[#22293E] text-blue-300 border border-blue-900/60 font-semibold text-xs flex items-center justify-center gap-2 cursor-pointer transition-all active:scale-95 shadow-sm min-h-[38px] ${className}`}
      title="Share link with customized lab settings"
    >
      {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Link className="w-4 h-4 text-blue-400" />}
      <span>{copied ? 'Link Copied!' : 'Share Scenario'}</span>
    </button>
  );
}
