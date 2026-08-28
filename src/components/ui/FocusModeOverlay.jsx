/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useFocusModeStore } from '../../store/useFocusModeStore.js';
import { 
  Zap, 
  RotateCcw, 
  ChevronDown, 
  Flame, 
  ShieldCheck, 
  Activity, 
  Sparkles,
  Layers,
  ArrowDown
} from 'lucide-react';

export default function FocusModeOverlay({ onExpandResults }) {
  const isFocusActive = useFocusModeStore((s) => s.isFocusActive);
  const focusLabId = useFocusModeStore((s) => s.focusLabId);
  const faultText = useFocusModeStore((s) => s.faultText);
  const phase = useFocusModeStore((s) => s.phase);
  const tripTitle = useFocusModeStore((s) => s.tripTitle);
  const tripMechanism = useFocusModeStore((s) => s.tripMechanism);
  const tripSubtitle = useFocusModeStore((s) => s.tripSubtitle);
  const badges = useFocusModeStore((s) => s.badges) || [];
  const subtransientText = useFocusModeStore((s) => s.subtransientText);
  const peakText = useFocusModeStore((s) => s.peakText);
  const shakeActive = useFocusModeStore((s) => s.shakeActive);
  const replay = useFocusModeStore((s) => s.replay);
  const dismissFocus = useFocusModeStore((s) => s.dismissFocus);

  if (!isFocusActive) return null;

  const handleSeeResults = () => {
    try {
      if (typeof navigator !== 'undefined' && navigator.vibrate) {
        navigator.vibrate(10);
      }
    } catch (e) {}
    dismissFocus(onExpandResults);
  };

  const handleReplay = () => {
    try {
      if (typeof navigator !== 'undefined' && navigator.vibrate) {
        navigator.vibrate(15);
      }
    } catch (e) {}
    replay();
  };

  const isShortCircuit = focusLabId === 'shortcircuit_lab' || focusLabId === 'shortcircuit';

  return (
    <AnimatePresence>
      <motion.div
        key="focus-overlay"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.2 }}
        className="absolute inset-0 z-30 pointer-events-auto flex items-center justify-center p-3 bg-black/40 backdrop-blur-[2px]"
      >
        {/* Screen Shake Wrapper */}
        <motion.div
          animate={
            shakeActive
              ? { x: [0, -8, 8, -6, 6, -3, 3, 0], y: [0, -4, 4, -2, 2, 0] }
              : { x: 0, y: 0 }
          }
          transition={{ duration: 0.15 }}
          className="w-full max-w-md mx-auto flex flex-col items-center"
        >
          {phase === 'injecting' ? (
            /* ========================================================================= */
            /* 1. INJECTING PHASE (Active current surge)                                  */
            /* ========================================================================= */
            <motion.div
              initial={{ scale: 0.85, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="p-5 rounded-3xl bg-[#0F1422]/95 border border-red-500/50 shadow-2xl shadow-red-950/80 flex flex-col items-center text-center space-y-3.5 backdrop-blur-md max-w-xs sm:max-w-sm w-full"
            >
              {/* Pulsating current surge ring */}
              <div className="relative flex items-center justify-center">
                <motion.div
                  animate={{ scale: [1, 1.4, 1], opacity: [0.6, 0.1, 0.6] }}
                  transition={{ duration: 0.8, repeat: Infinity, ease: 'easeInOut' }}
                  className="absolute w-16 h-16 rounded-full bg-red-600/30"
                />
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-red-600 to-amber-500 flex items-center justify-center text-white shadow-lg shadow-red-600/50 z-10">
                  <Zap className="w-6 h-6 animate-bounce text-yellow-200 fill-yellow-200" />
                </div>
              </div>

              <div>
                <span className="text-[10px] font-mono text-amber-400 font-bold uppercase tracking-widest block">
                  Simulating Dynamic Arc &amp; Fault
                </span>
                <h3 className="text-base sm:text-lg font-black text-white font-mono mt-0.5">
                  {faultText}
                </h3>
              </div>

              <div className="w-full bg-slate-800/80 h-1.5 rounded-full overflow-hidden">
                <motion.div
                  initial={{ x: '-100%' }}
                  animate={{ x: '100%' }}
                  transition={{ repeat: Infinity, duration: 0.7, ease: 'linear' }}
                  className="w-1/2 h-full bg-gradient-to-r from-transparent via-amber-400 to-transparent"
                />
              </div>
            </motion.div>
          ) : (
            /* ========================================================================= */
            /* 2. TRIPPED / CLEARED PHASE                                                */
            /* ========================================================================= */
            <motion.div
              initial={{ scale: 0.8, opacity: 0, y: 15 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              transition={{ type: 'spring', damping: 20, stiffness: 300 }}
              className="w-full p-4 sm:p-5 rounded-3xl bg-gradient-to-b from-[#13192B]/95 via-[#0F1424]/95 to-[#0B0E1A]/95 border-2 border-amber-500/50 shadow-2xl shadow-black/90 flex flex-col items-center text-center space-y-3.5 backdrop-blur-xl"
            >
              {/* Status Header Badge with Icon */}
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-red-600 via-amber-500 to-yellow-400 flex items-center justify-center text-white shadow-lg shadow-amber-500/30">
                  {isShortCircuit ? (
                    <Flame className="w-4 h-4 text-white animate-pulse" />
                  ) : (
                    <Zap className="w-4 h-4 text-white fill-white" />
                  )}
                </div>
                <div className="text-left">
                  <span className="text-[10px] font-mono text-amber-300 font-extrabold uppercase tracking-wider block">
                    {tripMechanism || 'PROTECTION TRIPPED'}
                  </span>
                  <span className="text-xs text-slate-400 font-mono">
                    High-Speed Clearance
                  </span>
                </div>
              </div>

              {/* Main Headline Badge */}
              <div className="p-3 rounded-2xl bg-black/60 border border-amber-500/30 w-full shadow-inner">
                <h2 className="text-base sm:text-lg font-black text-transparent bg-clip-text bg-gradient-to-r from-yellow-200 via-amber-300 to-rose-300 font-mono tracking-tight leading-tight">
                  {tripTitle}
                </h2>
                {tripSubtitle && (
                  <p className="text-[11px] font-mono text-slate-300 mt-1">
                    {tripSubtitle}
                  </p>
                )}
              </div>

              {/* Special Short-Circuit Lab 3x Pulse Badges */}
              {isShortCircuit && (
                <div className="grid grid-cols-2 gap-2 w-full font-mono">
                  {/* Ik'' Subtransient Bubble with 3x Pulse */}
                  <motion.div
                    animate={{ scale: [1, 1.06, 1], borderColor: ['#38BDF8', '#F59E0B', '#38BDF8'] }}
                    transition={{ duration: 0.6, repeat: 3 }}
                    className="p-2.5 rounded-xl bg-cyan-950/70 border border-cyan-500/60 flex flex-col items-center justify-center shadow-lg"
                  >
                    <span className="text-[9px] text-cyan-300 font-bold uppercase">Ik'' (Subtransient)</span>
                    <span className="text-sm sm:text-base font-black text-cyan-200 mt-0.5">
                      {subtransientText || '2.04 kA'}
                    </span>
                  </motion.div>

                  {/* Ip Peak Current Label */}
                  <motion.div
                    animate={{ scale: [1, 1.06, 1], borderColor: ['#FB7185', '#F59E0B', '#FB7185'] }}
                    transition={{ duration: 0.6, repeat: 3, delay: 0.1 }}
                    className="p-2.5 rounded-xl bg-rose-950/70 border border-rose-500/60 flex flex-col items-center justify-center shadow-lg"
                  >
                    <span className="text-[9px] text-rose-300 font-bold uppercase">Ip (Peak Current)</span>
                    <span className="text-sm sm:text-base font-black text-rose-200 mt-0.5">
                      {peakText || '4.46 kA'}
                    </span>
                  </motion.div>
                </div>
              )}

              {/* Badges Matrix (if available and not short-circuit) */}
              {!isShortCircuit && badges.length > 0 && (
                <div className="grid grid-cols-2 gap-2 w-full font-mono text-left">
                  {badges.slice(0, 4).map((b, idx) => (
                    <div key={idx} className="p-2 rounded-xl bg-black/40 border border-[#1E2538]">
                      <span className="text-[9px] text-slate-400 block truncate">{b.label}</span>
                      <span className="text-xs font-bold text-slate-100 truncate block mt-0.5">{b.val}</span>
                    </div>
                  ))}
                </div>
              )}

              {/* Dual Action Buttons: Replay & See Results */}
              <div className="grid grid-cols-2 gap-2.5 w-full pt-1">
                {/* 1. Replay Animation */}
                <button
                  type="button"
                  onClick={handleReplay}
                  className="py-2.5 px-3 rounded-2xl bg-[#1A2236] hover:bg-[#232E48] active:scale-95 text-slate-200 hover:text-white border border-[#2F3C5E] text-xs font-bold font-mono flex items-center justify-center gap-1.5 cursor-pointer transition-all shadow-md"
                >
                  <RotateCcw className="w-3.5 h-3.5 text-blue-400" />
                  <span>Replay</span>
                </button>

                {/* 2. See Results */}
                <button
                  type="button"
                  onClick={handleSeeResults}
                  className="py-2.5 px-3 rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 active:scale-95 text-white border border-blue-400/50 text-xs font-bold font-mono flex items-center justify-center gap-1.5 cursor-pointer transition-all shadow-lg shadow-blue-950/60"
                >
                  <span>See Results</span>
                  <ArrowDown className="w-3.5 h-3.5 text-yellow-300 animate-bounce" />
                </button>
              </div>

              {/* Auto-advance progress indicator */}
              <div className="w-full flex items-center justify-between text-[10px] font-mono text-slate-400 pt-0.5">
                <span>Opening Results in 2.5s</span>
                <span className="text-amber-400 font-bold">Auto-expand ↓</span>
              </div>
            </motion.div>
          )}
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
