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
        initial={{ opacity: 0, y: -10, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: -10, scale: 0.95 }}
        transition={{ duration: 0.2 }}
        className="absolute top-14 right-3 sm:top-16 sm:right-4 z-30 pointer-events-none flex flex-col items-end max-w-[280px] sm:max-w-xs w-full"
      >
        {/* Screen Shake Wrapper */}
        <motion.div
          animate={
            shakeActive
              ? { x: [0, -6, 6, -4, 4, 0], y: [0, -3, 3, 0] }
              : { x: 0, y: 0 }
          }
          transition={{ duration: 0.15 }}
          className="w-full pointer-events-auto"
        >
          {phase === 'injecting' ? (
            /* ========================================================================= */
            /* 1. INJECTING PHASE (Compact Non-Blocking Top-Right Floating Banner)        */
            /* ========================================================================= */
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="p-3 rounded-2xl bg-[#0F1422]/95 border border-red-500/60 shadow-2xl shadow-red-950/80 flex items-center gap-3 backdrop-blur-md w-full"
            >
              {/* Pulsating current surge ring */}
              <div className="relative flex items-center justify-center shrink-0">
                <motion.div
                  animate={{ scale: [1, 1.4, 1], opacity: [0.6, 0.1, 0.6] }}
                  transition={{ duration: 0.8, repeat: Infinity, ease: 'easeInOut' }}
                  className="absolute w-10 h-10 rounded-full bg-red-600/30"
                />
                <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-red-600 to-amber-500 flex items-center justify-center text-white shadow-md shadow-red-600/50 z-10">
                  <Zap className="w-4 h-4 animate-bounce text-yellow-200 fill-yellow-200" />
                </div>
              </div>

              <div className="flex-1 min-w-0 text-left">
                <span className="text-[9px] font-mono text-amber-400 font-bold uppercase tracking-wider block truncate">
                  Simulating Fault...
                </span>
                <h3 className="text-xs font-black text-white font-mono truncate mt-0.5">
                  {faultText}
                </h3>
                <div className="w-full bg-slate-800 h-1 rounded-full overflow-hidden mt-1.5">
                  <motion.div
                    initial={{ x: '-100%' }}
                    animate={{ x: '100%' }}
                    transition={{ repeat: Infinity, duration: 0.7, ease: 'linear' }}
                    className="w-1/2 h-full bg-gradient-to-r from-transparent via-amber-400 to-transparent"
                  />
                </div>
              </div>
            </motion.div>
          ) : (
            /* ========================================================================= */
            /* 2. TRIPPED / CLEARED PHASE (Compact Top-Right Results Floating Card)      */
            /* ========================================================================= */
            <motion.div
              initial={{ scale: 0.9, opacity: 0, y: 10 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              transition={{ type: 'spring', damping: 22, stiffness: 320 }}
              className="w-full p-3.5 rounded-2xl bg-gradient-to-b from-[#13192B]/95 via-[#0F1424]/95 to-[#0B0E1A]/95 border border-amber-500/60 shadow-2xl shadow-black/90 flex flex-col items-stretch text-left space-y-2.5 backdrop-blur-xl"
            >
              {/* Header Badge */}
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <div className="w-6 h-6 rounded-lg bg-gradient-to-tr from-red-600 via-amber-500 to-yellow-400 flex items-center justify-center text-white shadow-md shrink-0">
                    {isShortCircuit ? (
                      <Flame className="w-3.5 h-3.5 text-white animate-pulse" />
                    ) : (
                      <Zap className="w-3.5 h-3.5 text-white fill-white" />
                    )}
                  </div>
                  <span className="text-[10px] font-mono text-amber-300 font-extrabold uppercase tracking-wider truncate">
                    {tripMechanism || 'PROTECTION TRIPPED'}
                  </span>
                </div>
                <span className="text-[9px] font-mono text-slate-400 bg-black/40 px-1.5 py-0.5 rounded border border-white/10 shrink-0">
                  High-Speed
                </span>
              </div>

              {/* Main Headline */}
              <div className="p-2 rounded-xl bg-black/60 border border-amber-500/30 w-full shadow-inner">
                <h2 className="text-xs font-black text-transparent bg-clip-text bg-gradient-to-r from-yellow-200 via-amber-300 to-rose-300 font-mono tracking-tight leading-snug">
                  {tripTitle}
                </h2>
                {tripSubtitle && (
                  <p className="text-[10px] font-mono text-slate-300 mt-0.5 truncate">
                    {tripSubtitle}
                  </p>
                )}
              </div>

              {/* Special Short-Circuit Lab 2x Bubbles */}
              {isShortCircuit && (
                <div className="grid grid-cols-2 gap-1.5 w-full font-mono text-center">
                  <div className="p-1.5 rounded-lg bg-cyan-950/70 border border-cyan-500/60">
                    <span className="text-[8px] text-cyan-300 font-bold uppercase block">Ik''</span>
                    <span className="text-xs font-black text-cyan-200 block truncate">
                      {subtransientText || '2.04 kA'}
                    </span>
                  </div>
                  <div className="p-1.5 rounded-lg bg-rose-950/70 border border-rose-500/60">
                    <span className="text-[8px] text-rose-300 font-bold uppercase block">Ip Peak</span>
                    <span className="text-xs font-black text-rose-200 block truncate">
                      {peakText || '4.46 kA'}
                    </span>
                  </div>
                </div>
              )}

              {/* Action Buttons: Replay & See Results */}
              <div className="grid grid-cols-2 gap-2 w-full pt-0.5">
                <button
                  type="button"
                  onClick={handleReplay}
                  className="py-1.5 px-2 rounded-xl bg-[#1A2236] hover:bg-[#232E48] active:scale-95 text-slate-200 hover:text-white border border-[#2F3C5E] text-[11px] font-bold font-mono flex items-center justify-center gap-1 cursor-pointer transition-all shadow-sm"
                >
                  <RotateCcw className="w-3 h-3 text-blue-400" />
                  <span>Replay</span>
                </button>

                <button
                  type="button"
                  onClick={handleSeeResults}
                  className="py-1.5 px-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 active:scale-95 text-white border border-blue-400/50 text-[11px] font-bold font-mono flex items-center justify-center gap-1 cursor-pointer transition-all shadow-md shadow-blue-950/60"
                >
                  <span>Results</span>
                  <ArrowDown className="w-3 h-3 text-yellow-300 animate-bounce" />
                </button>
              </div>
            </motion.div>
          )}
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
