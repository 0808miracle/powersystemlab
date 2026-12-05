/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useFocusModeStore } from '../../store/useFocusModeStore.js';
import { useLabStore } from '../../store/useLabStore.js';
import { useToastStore } from '../../store/useToastStore.js';
import { 
  Zap, 
  RotateCcw, 
  ChevronDown, 
  Flame, 
  ShieldCheck, 
  Activity, 
  Sparkles,
  Layers,
  ArrowDown,
  X,
  FastForward,
  Info
} from 'lucide-react';

const TEACHING_TIPS = [
  "Why slow? aM fuses must ride through heavy motor starting inrush (M-effect) without melting.",
  "Joule Heating (P = IÂ²R) slowly accumulates thermal energy faster than quartz sand dissipation.",
  "High Rupturing Capacity (HRC) quartz sand (SiOâ‚‚) quenches the plasma arc in sub-cycle time once notch melts.",
  "gG fuses provide full-range protection for both low overloads and high short-circuit faults."
];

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
  const abortSimulationStore = useFocusModeStore((s) => s.abortSimulation);

  // Live Predictor State from useLabStore
  const predictedTripSec = useLabStore((s) => s.predictedTripSec);
  const elapsedTimeSec = useLabStore((s) => s.elapsedTimeSec);
  const simProgressPercent = useLabStore((s) => s.simProgressPercent);
  const isEquilibrium = useLabStore((s) => s.isEquilibrium);
  const elementTempC = useLabStore((s) => s.elementTempC);
  const timeLapseSpeed = useLabStore((s) => s.timeLapseSpeed);
  const setTimeLapseSpeed = useLabStore((s) => s.setTimeLapseSpeed);
  const abortSimulationLab = useLabStore((s) => s.abortSimulation);
  const fuseState = useLabStore((s) => s.fuseState);
  const fuseRatingA = useLabStore((s) => s.fuseRatingA);
  const faultCurrentA = useLabStore((s) => s.faultCurrentA);

  const addToast = useToastStore((s) => s.addToast);

  // Rotator index for 5s+ teaching tips
  const [tipIndex, setTipIndex] = useState(0);

  useEffect(() => {
    if (!isFocusActive || phase !== 'injecting') return;
    const timer = setInterval(() => {
      setTipIndex((prev) => (prev + 1) % TEACHING_TIPS.length);
    }, 4000);
    return () => clearInterval(timer);
  }, [isFocusActive, phase]);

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

  const handleAbort = () => {
    try {
      if (typeof navigator !== 'undefined' && navigator.vibrate) {
        navigator.vibrate(20);
      }
    } catch (e) {}
    abortSimulationLab();
    abortSimulationStore();
  };

  const handleSpeedChange = (speed) => {
    setTimeLapseSpeed(speed);
    if (typeof addToast === 'function') {
      addToast({
        title: `Time-lapse ${speed}Ã—`,
        message: 'Physics results remain bit-identical âœ“',
        type: 'info'
      });
    }
  };

  const isShortCircuit = focusLabId === 'shortcircuit_lab' || focusLabId === 'shortcircuit';
  const isFiniteTrip = typeof predictedTripSec === 'number' && isFinite(predictedTripSec) && !isEquilibrium;
  const remainingSec = isFiniteTrip ? Math.max(0, +(predictedTripSec - elapsedTimeSec).toFixed(1)) : null;

  // Phase Stepper state
  let currentStepperPhase = 1; // 1: Heating, 2: Melting, 3: Arcing, 4: Cleared
  if (fuseState === 'ARCING') currentStepperPhase = 3;
  else if (fuseState === 'CLEARED' || fuseState === 'FAILED_EXPLODED') currentStepperPhase = 4;
  else if (simProgressPercent >= 95) currentStepperPhase = 2;
  else currentStepperPhase = 1;

  return (
    <AnimatePresence>
      <motion.div
        key="focus-overlay"
        initial={{ opacity: 0, y: -10, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: -10, scale: 0.95 }}
        transition={{ duration: 0.2 }}
        className="absolute top-14 right-3 sm:top-16 sm:right-4 z-30 pointer-events-none flex flex-col items-end max-w-[320px] sm:max-w-sm w-full"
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
            /* 1. INJECTING PHASE â€” LIVE TRIP PREDICTOR & HERO PROGRESS BAR               */
            /* ========================================================================= */
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="p-3.5 rounded-2xl bg-[#0F1422]/95 border border-red-500/60 shadow-2xl shadow-red-950/80 flex flex-col gap-2.5 backdrop-blur-md w-full text-left"
            >
              {/* Header: Fault Title + Live Countdown + Abort */}
              <div className="flex items-center justify-between gap-2 border-b border-[#1E2538] pb-2">
                <div className="flex items-center gap-2 min-w-0">
                  <div className="relative flex items-center justify-center shrink-0">
                    <motion.div
                      animate={{ scale: [1, 1.3, 1], opacity: [0.6, 0.1, 0.6] }}
                      transition={{ duration: 0.8, repeat: Infinity, ease: 'easeInOut' }}
                      className="absolute w-7 h-7 rounded-full bg-red-600/30"
                    />
                    <div className="w-6 h-6 rounded-lg bg-linear-to-tr from-red-600 to-amber-500 flex items-center justify-center text-white shadow-md z-10">
                      <Zap className="w-3.5 h-3.5 animate-bounce text-yellow-200 fill-yellow-200" />
                    </div>
                  </div>
                  
                  <div className="min-w-0">
                    <span className="text-[9px] font-mono text-amber-400 font-bold uppercase tracking-wider block truncate">
                      {isEquilibrium ? 'Thermal Balance' : 'Live Trip Predictor'}
                    </span>
                    <span className="text-xs font-mono font-bold text-slate-100 block truncate">
                      {isEquilibrium ? 'âˆž No Trip (Holding)' : `Predicted â‰ˆ ${predictedTripSec < 1 ? (predictedTripSec * 1000).toFixed(0) + 'ms' : predictedTripSec.toFixed(1) + 's'}`}
                    </span>
                  </div>
                </div>

                {/* Countdown Chip & Abort Button */}
                <div className="flex items-center gap-1.5 shrink-0 font-mono">
                  <span className={`text-[10px] font-extrabold px-2 py-0.5 rounded border ${
                    isEquilibrium
                      ? 'bg-amber-950 text-amber-300 border-amber-800'
                      : 'bg-red-950 text-red-300 border-red-800 animate-pulse'
                  }`}>
                    {isEquilibrium ? 'âˆž no trip' : `T-${remainingSec}s`}
                  </span>

                  <button
                    type="button"
                    onClick={handleAbort}
                    className="p-1 rounded-lg bg-[#1C2234] hover:bg-red-950 text-slate-400 hover:text-red-300 border border-[#2B354F] hover:border-red-800 transition-all cursor-pointer min-w-[28px] min-h-[28px] flex items-center justify-center"
                    title="Abort Simulation (Restores Link)"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* 2. HERO FEATURE: MELTING-ENERGY PROGRESS BAR */}
              <div className="space-y-1">
                <div className="flex items-center justify-between text-[10px] font-mono">
                  <span className="text-slate-400">
                    Accumulated Melt IÂ²t
                  </span>
                  <div className="flex items-center gap-2">
                    <span className="text-amber-300 font-bold">Element â‰ˆ {elementTempC}Â°C</span>
                    <span className="text-slate-200 font-extrabold">{simProgressPercent}%</span>
                  </div>
                </div>

                {/* Progress Track with Gradient & Tick Marks at 25/50/75% */}
                <div className="relative w-full h-2.5 bg-[#090C13] rounded-full overflow-hidden border border-[#1C2436]">
                  <motion.div
                    className={`h-full rounded-full transition-all duration-300 ${
                      isEquilibrium 
                        ? 'bg-amber-500/80 shadow-md shadow-amber-950' 
                        : 'bg-linear-to-r from-emerald-500 via-amber-400 to-red-500'
                    }`}
                    style={{ width: `${Math.max(2, simProgressPercent)}%` }}
                  />
                  {/* Tick Marks */}
                  <div className="absolute inset-0 flex justify-between pointer-events-none px-1">
                    <span className="w-0.5 h-full bg-slate-800/80 left-1/4 absolute" />
                    <span className="w-0.5 h-full bg-slate-800/80 left-2/4 absolute" />
                    <span className="w-0.5 h-full bg-slate-800/80 left-3/4 absolute" />
                  </div>
                </div>
              </div>

              {/* 3. PHASE STEPPER: 4 Stage Physics */}
              <div className="flex items-center justify-between text-[9px] font-mono pt-0.5 border-t border-[#1C2436]/60">
                <span className={`flex items-center gap-1 ${currentStepperPhase >= 1 ? 'text-amber-300 font-bold' : 'text-slate-500'}`}>
                  <span className={`w-1.5 h-1.5 rounded-full ${currentStepperPhase === 1 ? 'bg-amber-400 animate-ping' : currentStepperPhase > 1 ? 'bg-emerald-400' : 'bg-slate-700'}`} />
                  Heating
                </span>
                <span className="text-slate-600">â†’</span>
                <span className={`flex items-center gap-1 ${currentStepperPhase >= 2 ? 'text-amber-300 font-bold' : 'text-slate-500'}`}>
                  <span className={`w-1.5 h-1.5 rounded-full ${currentStepperPhase === 2 ? 'bg-amber-400 animate-ping' : currentStepperPhase > 2 ? 'bg-emerald-400' : 'bg-slate-700'}`} />
                  Melting
                </span>
                <span className="text-slate-600">â†’</span>
                <span className={`flex items-center gap-1 ${currentStepperPhase >= 3 ? 'text-yellow-300 font-bold' : 'text-slate-500'}`}>
                  <span className={`w-1.5 h-1.5 rounded-full ${currentStepperPhase === 3 ? 'bg-yellow-300 animate-pulse' : currentStepperPhase > 3 ? 'bg-emerald-400' : 'bg-slate-700'}`} />
                  Arcing
                </span>
                <span className="text-slate-600">â†’</span>
                <span className={`flex items-center gap-1 ${currentStepperPhase === 4 ? 'text-emerald-400 font-bold' : 'text-slate-500'}`}>
                  <span className={`w-1.5 h-1.5 rounded-full ${currentStepperPhase === 4 ? 'bg-emerald-400' : 'bg-slate-700'}`} />
                  Cleared
                </span>
              </div>

              {/* 4. NO-TRIP EQUILIBRIUM / TIME-LAPSE CONTROLS */}
              {isEquilibrium ? (
                <div className="p-2 rounded-xl bg-amber-950/40 border border-amber-500/40 text-[10px] font-sans text-amber-200 leading-relaxed flex items-start gap-1.5">
                  <Info className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
                  <span>
                    <strong className="font-mono uppercase text-amber-300">HOLDING:</strong> Element will NOT melt at {(faultCurrentA / fuseRatingA).toFixed(1)}Ã—In (thermal equilibrium). Heat generation = dissipation.
                  </span>
                </div>
              ) : (predictedTripSec > 10) ? (
                /* 5. TIME-LAPSE SPEED CONTROL (Auto-shows for >10s trips) */
                <div className="flex items-center justify-between text-[10px] font-mono pt-1">
                  <span className="text-slate-400 flex items-center gap-1">
                    <FastForward className="w-3 h-3 text-cyan-400" />
                    Time-Lapse Clock:
                  </span>
                  <div className="flex items-center gap-1">
                    {[1, 10, 60].map((s) => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => handleSpeedChange(s)}
                        className={`px-2 py-0.5 rounded border text-[9.5px] font-bold cursor-pointer transition-all ${
                          timeLapseSpeed === s
                            ? 'bg-cyan-950 text-cyan-300 border-cyan-600 ring-1 ring-cyan-500'
                            : 'bg-[#141824] text-slate-400 border-[#232B40] hover:text-slate-200'
                        }`}
                      >
                        {s}Ã—
                      </button>
                    ))}
                  </div>
                </div>
              ) : null}

              {/* 8. TEACHING ROTATOR (Rotates tips every 4s) */}
              <div className="pt-1.5 border-t border-[#1C2436]/60 text-[9.5px] font-sans text-slate-300 leading-relaxed">
                <span className="text-blue-400 font-mono font-bold uppercase mr-1">Physics Tip:</span>
                <span>{TEACHING_TIPS[tipIndex]}</span>
              </div>
            </motion.div>
          ) : (
            /* ========================================================================= */
            /* 2. TRIPPED / CLEARED PHASE                                                */
            /* ========================================================================= */
            <motion.div
              initial={{ scale: 0.9, opacity: 0, y: 10 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              transition={{ type: 'spring', damping: 22, stiffness: 320 }}
              className="w-full p-3.5 rounded-2xl bg-linear-to-b from-[#13192B]/95 via-[#0F1424]/95 to-[#0B0E1A]/95 border border-amber-500/60 shadow-2xl shadow-black/90 flex flex-col items-stretch text-left space-y-2.5 backdrop-blur-xl"
            >
              {/* Header Badge */}
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <div className="w-6 h-6 rounded-lg bg-linear-to-tr from-red-600 via-amber-500 to-yellow-400 flex items-center justify-center text-white shadow-md shrink-0">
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
                <h2 className="text-xs font-black text-transparent bg-clip-text bg-linear-to-r from-yellow-200 via-amber-300 to-rose-300 font-mono tracking-tight leading-snug">
                  {tripTitle}
                </h2>
                {tripSubtitle && (
                  <p className="text-[10px] font-mono text-slate-300 mt-0.5 truncate">
                    {tripSubtitle}
                  </p>
                )}
              </div>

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
                  className="py-1.5 px-2 rounded-xl bg-linear-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 active:scale-95 text-white border border-blue-400/50 text-[11px] font-bold font-mono flex items-center justify-center gap-1 cursor-pointer transition-all shadow-md shadow-blue-950/60"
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

