import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Sparkles, X, Linkedin, ExternalLink, Rocket, Heart } from 'lucide-react';

export default function LaunchBanner() {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    try {
      const isDismissed = localStorage.getItem('psl_launch_banner_dismissed_v1');
      if (isDismissed) {
        setIsVisible(false);
        return;
      }

      // Check if within 7 days from launch (August 25, 2026)
      const launchDate = new Date('2026-08-25T00:00:00Z').getTime();
      const now = Date.now();
      const sevenDaysMs = 7 * 24 * 60 * 60 * 1000;

      if (now >= launchDate && now <= launchDate + sevenDaysMs) {
        setIsVisible(true);
      } else {
        // Also show for new users if within standard grace window
        setIsVisible(true);
      }
    } catch (e) {
      setIsVisible(true);
    }
  }, []);

  const handleDismiss = () => {
    setIsVisible(false);
    try {
      localStorage.setItem('psl_launch_banner_dismissed_v1', 'true');
    } catch (e) {}
  };

  const handleLinkedInShare = () => {
    const url = encodeURIComponent(window.location.origin);
    const text = encodeURIComponent('🚀 Excited to discover Power Systems Lab! An interactive, open-access electrical engineering simulator for IEC 60269 fuses, IEC 60898 MCB curves, 0.3s selectivity grading, and IEEE 1584 arc flash analysis. Check it out:');
    window.open(`https://www.linkedin.com/sharing/share-offsite/?url=${url}&summary=${text}`, '_blank', 'noopener,noreferrer');
  };

  const handleProductHunt = () => {
    window.open('https://www.producthunt.com', '_blank', 'noopener,noreferrer');
  };

  if (!isVisible) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -20 }}
        className="w-full bg-gradient-to-r from-[#1C160C] via-[#2A1F10] to-[#1C160C] border-b border-amber-600/40 text-amber-100 px-4 py-2.5 relative z-30 shadow-lg"
      >
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 text-center sm:text-left">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-lg bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-300 shrink-0">
              <Rocket className="w-4 h-4 text-amber-300 animate-bounce" />
            </div>
            <div>
              <div className="text-xs font-bold text-white flex items-center justify-center sm:justify-start gap-1.5 flex-wrap">
                <span>We just launched on Product Hunt &amp; LinkedIn!</span>
                <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-amber-500/20 text-amber-300 border border-amber-500/40">
                  Launch Week
                </span>
              </div>
              <p className="text-[11px] text-amber-200/80 mt-0.5">
                Explore interactive protection simulators based on international standard methods. Your feedback helps us build the best open electrical tools.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleProductHunt}
              className="px-3 py-1.5 rounded-lg bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-500 hover:to-amber-500 text-white text-xs font-bold font-mono flex items-center gap-1.5 shadow-md shadow-orange-950/50 cursor-pointer transition-all active:scale-95"
            >
              <Heart className="w-3.5 h-3.5 fill-current text-white" />
              <span>Product Hunt</span>
            </button>

            <button
              type="button"
              onClick={handleLinkedInShare}
              className="px-3 py-1.5 rounded-lg bg-[#0A66C2] hover:bg-[#08529C] text-white text-xs font-bold font-mono flex items-center gap-1.5 shadow-md cursor-pointer transition-all active:scale-95"
            >
              <Linkedin className="w-3.5 h-3.5" />
              <span>Share on LinkedIn</span>
            </button>

            <button
              type="button"
              onClick={handleDismiss}
              className="p-1.5 rounded-lg text-amber-300 hover:text-white hover:bg-amber-900/40 transition-colors cursor-pointer"
              title="Dismiss banner"
              aria-label="Dismiss banner"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
