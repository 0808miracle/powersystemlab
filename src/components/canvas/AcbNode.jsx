import React, { useMemo } from 'react';
import { Handle, Position } from '@xyflow/react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Zap, 
  RotateCcw, 
  Layers, 
  Activity, 
  Flame, 
  ShieldAlert, 
  ShieldCheck, 
  ChevronRight, 
  ArrowLeftRight,
  Maximize2,
  Sliders,
  Power
} from 'lucide-react';
import { useAcbStore } from '../../store/useAcbStore.js';

export default function AcbNode({ isConnectable }) {
  const ratingA = useAcbStore((s) => s.ratingA);
  const irMultiplier = useAcbStore((s) => s.irMultiplier);
  const isdMultiplier = useAcbStore((s) => s.isdMultiplier);
  const tsdSec = useAcbStore((s) => s.tsdSec);
  const iiMultiplier = useAcbStore((s) => s.iiMultiplier);
  const icukA = useAcbStore((s) => s.icukA);
  const icwkA = useAcbStore((s) => s.icwkA);
  const icwDurationSec = useAcbStore((s) => s.icwDurationSec);
  const uvCoilEnergized = useAcbStore((s) => s.uvCoilEnergized);
  const controlVoltagePercent = useAcbStore((s) => s.controlVoltagePercent);
  const controlVoltageV = useAcbStore((s) => s.controlVoltageV);
  const drawoutPosition = useAcbStore((s) => s.drawoutPosition);
  const setDrawoutPosition = useAcbStore((s) => s.setDrawoutPosition);
  const springCharged = useAcbStore((s) => s.springCharged);
  const chargeSpring = useAcbStore((s) => s.chargeSpring);
  const closeAcb = useAcbStore((s) => s.closeAcb);
  const openAcb = useAcbStore((s) => s.openAcb);
  const acbState = useAcbStore((s) => s.acbState);
  const tripMechanism = useAcbStore((s) => s.tripMechanism);
  const tripZone = useAcbStore((s) => s.tripZone);
  const isFaultActive = useAcbStore((s) => s.isFaultActive);
  const faultCurrentA = useAcbStore((s) => s.faultCurrentA);
  const loadCurrentA = useAcbStore((s) => s.loadCurrentA);
  const resetAcb = useAcbStore((s) => s.resetAcb);
  const injectFault = useAcbStore((s) => s.injectFault);

  const isTripped = acbState === 'TRIPPED';
  const isClosed = acbState === 'ON';
  const isConnected = drawoutPosition === 'CONNECTED';
  const isTest = drawoutPosition === 'TEST';
  const isDisconnected = drawoutPosition === 'DISCONNECTED';

  const Ir = (ratingA * irMultiplier).toFixed(0);
  const Isd = (ratingA * irMultiplier * isdMultiplier).toFixed(0);
  const Ii = (ratingA * irMultiplier * iiMultiplier).toFixed(0);

  // Racking rail horizontal translation based on drawout position
  const carriageOffset = isConnected ? 0 : isTest ? 24 : 52;

  return (
    <div className="relative select-none">
      {/* Target Input Handle (Source Busbar Stabs) */}
      <Handle
        type="target"
        position={Position.Left}
        isConnectable={isConnectable}
        className="w-4 h-4 bg-amber-400 border-2 border-[#080A0F] z-30"
      />

      {/* Main Rugged Industrial ACB Switchgear Enclosure (Bigger Size: 380px wide) */}
      <div className={`w-[360px] sm:w-[390px] rounded-3xl border-2 transition-all duration-300 shadow-2xl p-4 flex flex-col gap-3 relative overflow-hidden backdrop-blur-xl ${
        isTripped 
          ? 'bg-linear-to-b from-[#1c1214] via-[#12151e] to-[#0a0d14] border-red-600/90 shadow-red-950/60 ring-2 ring-red-500/30' 
          : isFaultActive 
          ? 'bg-linear-to-b from-[#241315] via-[#12151e] to-[#0a0d14] border-yellow-500 shadow-yellow-950/80 animate-pulse'
          : 'bg-linear-to-b from-[#141824] via-[#10131c] to-[#0a0c12] border-[#2B354F] shadow-black/80'
      }`}>

        {/* Top Header: Brand, Model & Utilization Category B */}
        <div className="flex items-center justify-between pb-2 border-b border-[#232B40]">
          <div className="flex items-center gap-2">
            {/* IEC 60617 Draw-Out Air Circuit Breaker Symbol (<< >> + S00242) */}
            <div className="px-1.5 py-1.5 rounded-xl bg-blue-950/70 border border-blue-700/50 flex items-center justify-center shrink-0">
              <svg viewBox="0 0 40 20" className="w-9 h-4.5" fill="none" stroke={isTripped ? '#EF4444' : '#38BDF8'} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <path d="M 6 6 L 2 10 L 6 14 M 34 6 L 38 10 L 34 14" />
                <line x1="7" y1="10" x2="14" y2="10" />
                <line x1="12" y1="8" x2="16" y2="12" />
                <line x1="16" y1="8" x2="12" y2="12" />
                <line x1="14" y1="10" x2={isTripped ? '25' : '27'} y2={isTripped ? '3' : '10'} />
                <line x1="27" y1="10" x2="33" y2="10" />
              </svg>
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-extrabold text-sm text-slate-100 font-mono tracking-tight">
                  MasterPact MTZ{ratingA >= 1600 ? '2' : '1'}
                </span>
                <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-blue-950/90 text-blue-300 border border-blue-700/60">
                  Cat B
                </span>
              </div>
              <span className="text-[10px] text-slate-400 font-mono">
                {ratingA}A Frame • Icu {icukA}kA • Icw 50kA ({icwDurationSec}s)
              </span>
            </div>
          </div>

          {/* Drawout Position Indicator Badge */}
          <div className="flex flex-col items-end">
            <span className={`px-2.5 py-1 rounded-lg text-[10px] font-bold font-mono uppercase tracking-wider border ${
              isConnected
                ? 'bg-emerald-950/80 text-emerald-300 border-emerald-700/80 ring-1 ring-emerald-500/30'
                : isTest
                ? 'bg-amber-950/80 text-amber-300 border-amber-700/80 ring-1 ring-amber-500/30'
                : 'bg-slate-900 text-slate-400 border-slate-700'
            }`}>
              {drawoutPosition}
            </span>
            <span className="text-[9px] text-slate-500 mt-0.5">
              {isConnected ? 'Main Stabs Engaged' : isTest ? 'Control Connected' : 'Withdrawn'}
            </span>
          </div>
        </div>

        {/* SECTION 1: Drawout Telescopic Guide Rails & Visual Racking Animation */}
        <div className="p-3 rounded-2xl bg-[#0a0d14] border border-[#1E2538] space-y-2 relative overflow-hidden">
          <div className="flex items-center justify-between text-[10px] font-mono text-slate-400">
            <span className="flex items-center gap-1 text-slate-300 font-bold">
              <ArrowLeftRight className="w-3.5 h-3.5 text-blue-400" />
              Drawout Telescopic Racking Rails
            </span>
            <span className="text-slate-400">
              Pos: <strong className="text-white">{drawoutPosition}</strong>
            </span>
          </div>

          {/* Guide Rail Graphic Track */}
          <div className="relative h-11 bg-[#121622] rounded-xl border border-[#1e2538] p-1 flex items-center overflow-hidden">
            {/* Background Steel Rail Tracks */}
            <div className="absolute inset-x-2 top-1/2 -translate-y-1/2 h-2.5 bg-[#090b10] rounded-full border border-slate-700/80 flex items-center justify-between px-3">
              <div className="w-2 h-2 rounded-full bg-emerald-500/80" title="Connected" />
              <div className="w-2 h-2 rounded-full bg-amber-500/80" title="Test" />
              <div className="w-2 h-2 rounded-full bg-slate-500/80" title="Disconnected" />
            </div>

            {/* Moving Breaker Carriage on Telescopic Rails */}
            <motion.div
              animate={{ x: carriageOffset }}
              transition={{ type: 'spring', damping: 20, stiffness: 180 }}
              className="relative z-10 px-3 py-1.5 rounded-lg bg-linear-to-r from-blue-700 to-indigo-700 border border-blue-400 shadow-lg text-white text-[11px] font-bold font-mono flex items-center gap-1.5"
            >
              <div className="w-2 h-2 rounded-full bg-white animate-pulse" />
              <span>Carriage ({drawoutPosition.slice(0, 4)})</span>
            </motion.div>
          </div>

          {/* Quick Racking Selector Buttons */}
          <div className="grid grid-cols-3 gap-1.5 pt-0.5">
            <button
              type="button"
              onClick={() => setDrawoutPosition('CONNECTED')}
              className={`py-1.5 px-2 rounded-lg text-[10px] font-bold font-mono border transition-all cursor-pointer min-h-9 ${
                isConnected
                  ? 'bg-emerald-900/70 text-emerald-200 border-emerald-500 shadow-sm'
                  : 'bg-[#121622] text-slate-400 border-[#1E2538] hover:text-slate-200'
              }`}
            >
              1. CONNECTED
            </button>
            <button
              type="button"
              onClick={() => setDrawoutPosition('TEST')}
              className={`py-1.5 px-2 rounded-lg text-[10px] font-bold font-mono border transition-all cursor-pointer min-h-9 ${
                isTest
                  ? 'bg-amber-900/70 text-amber-200 border-amber-500 shadow-sm'
                  : 'bg-[#121622] text-slate-400 border-[#1E2538] hover:text-slate-200'
              }`}
            >
              2. TEST
            </button>
            <button
              type="button"
              onClick={() => setDrawoutPosition('DISCONNECTED')}
              className={`py-1.5 px-2 rounded-lg text-[10px] font-bold font-mono border transition-all cursor-pointer min-h-9 ${
                isDisconnected
                  ? 'bg-slate-800 text-slate-200 border-slate-500 shadow-sm'
                  : 'bg-[#121622] text-slate-400 border-[#1E2538] hover:text-slate-200'
              }`}
            >
              3. DISCONNECTED
            </button>
          </div>
        </div>

        {/* SECTION 2: Dynamic Contact Separation & Arc Chute Plasma Chamber */}
        <div className="p-3.5 rounded-2xl bg-[#090b10] border border-[#1E2538] space-y-2 relative overflow-hidden">
          <div className="flex items-center justify-between text-[10px] font-mono">
            <span className="text-slate-300 font-bold flex items-center gap-1.5">
              <Flame className={`w-3.5 h-3.5 ${isTripped || isFaultActive ? 'text-amber-400' : 'text-slate-500'}`} />
              De-Ion Arc Chute & Main/Arcing Contacts
            </span>
            <span className={`font-bold ${isTripped ? 'text-red-400 animate-pulse' : isClosed ? 'text-emerald-400' : 'text-slate-400'}`}>
              {isTripped ? 'CONTACTS OPEN (ARC QUENCHED)' : isClosed ? 'CONTACTS CLOSED (LATCHED)' : 'MANUAL OPEN'}
            </span>
          </div>

          {/* Realistic Graphic Contact Mechanism & Arc Splitting Chamber */}
          <div className="relative h-24 rounded-xl bg-[#050608] border border-[#1e2538] p-3 flex items-center justify-between overflow-hidden">
            {/* Left Fixed Copper Contact Block */}
            <div className="w-10 h-16 rounded bg-linear-to-b from-amber-600 to-amber-800 border border-amber-400/80 shadow-md flex flex-col justify-between items-center py-1 z-10">
              <span className="text-[8px] font-bold text-amber-200 font-mono">STAB L1</span>
              <div className="w-4 h-3 bg-slate-300 rounded-sm shadow-inner" title="Silver-Nickel Contact Pad" />
              <div className="w-2 h-2 bg-amber-400 rounded-full" />
            </div>

            {/* Center: Arc Chute De-Ion Splitter Plates */}
            <div className="flex-1 flex flex-col items-center justify-center px-4 relative h-full">
              {/* Arc Chute Metal Vane Grids */}
              <div className="w-full flex justify-between gap-1 opacity-70">
                {[1, 2, 3, 4, 5, 6, 7].map((plate) => (
                  <div 
                    key={plate} 
                    className="h-14 w-1.5 bg-linear-to-b from-slate-400 via-slate-600 to-slate-700 rounded-sm border-t border-slate-300"
                    title={`De-ion Splitter Plate #${plate}`}
                  />
                ))}
              </div>

              {/* DYNAMIC ARC PLASMA FLASH WHEN TRIPPED OR ACTIVE FAULT */}
              <AnimatePresence>
                {(isTripped || isFaultActive) && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.5 }}
                    animate={{ opacity: [0.8, 1, 0.4, 0.9, 0], scale: [0.8, 1.3, 1.1, 1.4, 0.5] }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.6, repeat: isFaultActive ? Infinity : 0 }}
                    className="absolute inset-0 flex items-center justify-center pointer-events-none z-20"
                  >
                    {/* Multi-layered Electric Arc Glow */}
                    <div className="w-28 h-12 rounded-full bg-blue-400/40 blur-md animate-pulse" />
                    <div className="absolute w-20 h-8 rounded-full bg-yellow-300/80 blur-sm" />
                    <div className="absolute flex items-center gap-1">
                      <Zap className="w-6 h-6 text-white animate-bounce drop-shadow-[0_0_8px_rgba(255,255,255,1)]" />
                      <Flame className="w-5 h-5 text-orange-400 animate-pulse" />
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Arc Current Multiplier Tag */}
              <div className="absolute bottom-1 text-[9px] font-mono text-slate-400 bg-black/60 px-2 py-0.5 rounded border border-slate-800">
                {isTripped ? 'Arc Energy Quenched (50kA Withstand)' : isClosed ? 'Closed Pressure 450N' : 'Open Air Gap 40mm'}
              </div>
            </div>

            {/* Right Moving Contact Arm (Animated Rotational Unlatching) */}
            <motion.div
              animate={{ 
                rotate: isClosed ? 0 : 38,
                x: isClosed ? 0 : 12,
                y: isClosed ? 0 : -8
              }}
              transition={{ type: 'spring', damping: 18, stiffness: 220 }}
              className="w-10 h-16 rounded bg-linear-to-b from-amber-600 to-amber-800 border border-amber-400/80 shadow-md flex flex-col justify-between items-center py-1 origin-bottom-right z-10"
            >
              <span className="text-[8px] font-bold text-amber-200 font-mono">MOVING</span>
              <div className="w-4 h-3 bg-slate-300 rounded-sm shadow-inner" title="Silver-Nickel Contact Pad" />
              <div className="w-2 h-2 bg-amber-400 rounded-full" />
            </motion.div>
          </div>
        </div>

        {/* SECTION 3: MicroLogic LSI LCD Display & Operating Status Bar */}
        <div className="p-3 rounded-2xl bg-[#0a0d14] border border-[#1E2538] flex items-center justify-between text-xs font-mono">
          <div>
            <span className="text-[10px] text-slate-400 block">Trip Unit: MicroLogic 6.0A</span>
            <div className="flex items-center gap-1 text-slate-200 font-bold">
              <span>Ir={Ir}A</span>
              <span className="text-slate-500">â€¢</span>
              <span>Isd={Isd}A</span>
              <span className="text-slate-500">â€¢</span>
              <span>tsd={tsdSec}s</span>
            </div>
          </div>

          {/* Spring Charge & UV Coil Mini Badges */}
          <div className="flex flex-col items-end gap-1">
            <span className={`px-2 py-0.5 rounded text-[9px] font-bold border ${
              springCharged 
                ? 'bg-emerald-950 text-emerald-300 border-emerald-700' 
                : 'bg-slate-800 text-slate-400 border-slate-700'
            }`}>
              Spring: {springCharged ? 'CHARGED' : 'DISCHARGED'}
            </span>
            <span className={`px-2 py-0.5 rounded text-[9px] font-bold border ${
              controlVoltagePercent >= 70 && uvCoilEnergized 
                ? 'bg-blue-950 text-blue-300 border-blue-700' 
                : 'bg-red-950 text-red-300 border-red-700 animate-pulse'
            }`}>
              UV: {controlVoltagePercent >= 70 && uvCoilEnergized ? `${controlVoltageV}V OK` : `${controlVoltageV}V DIP`}
            </span>
          </div>
        </div>

        {/* SECTION 4: Quick Action Pushbuttons on ACB Front Fascia */}
        <div className="grid grid-cols-3 gap-2 pt-1">
          {/* Spring Charge Button */}
          <button
            type="button"
            onClick={chargeSpring}
            disabled={springCharged}
            className={`py-2 px-2 rounded-xl text-xs font-bold font-mono border transition-all cursor-pointer min-h-11 flex items-center justify-center gap-1 active:scale-95 ${
              !springCharged
                ? 'bg-amber-600 hover:bg-amber-500 text-black border-amber-400 shadow-md shadow-amber-950 animate-pulse'
                : 'bg-[#121622] text-slate-500 border-[#1E2538] cursor-not-allowed'
            }`}
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Charge Spring</span>
          </button>

          {/* Close (ON) Button */}
          <button
            type="button"
            onClick={closeAcb}
            disabled={isClosed}
            className={`py-2 px-2 rounded-xl text-xs font-bold font-mono border transition-all cursor-pointer min-h-11 flex items-center justify-center gap-1 active:scale-95 ${
              isClosed
                ? 'bg-[#121622] text-slate-500 border-[#1E2538] cursor-not-allowed'
                : 'bg-emerald-600 hover:bg-emerald-500 text-white border-emerald-400 shadow-md shadow-emerald-950'
            }`}
          >
            <Power className="w-3.5 h-3.5" />
            <span>Close (I)</span>
          </button>

          {/* Open (OFF / Trip Reset) Button */}
          <button
            type="button"
            onClick={isTripped ? resetAcb : openAcb}
            className={`py-2 px-2 rounded-xl text-xs font-bold font-mono border transition-all cursor-pointer min-h-11 flex items-center justify-center gap-1 active:scale-95 ${
              isTripped
                ? 'bg-red-600 hover:bg-red-500 text-white border-red-400 shadow-md shadow-red-950 animate-pulse'
                : 'bg-slate-800 hover:bg-slate-700 text-slate-200 border-slate-600'
            }`}
          >
            <ShieldAlert className="w-3.5 h-3.5" />
            <span>{isTripped ? 'Reset Trip' : 'Open (O)'}</span>
          </button>
        </div>
      </div>

      {/* Source Output Handle (To Load Busway) */}
      <Handle
        type="source"
        position={Position.Right}
        isConnectable={isConnectable}
        className="w-4 h-4 bg-emerald-400 border-2 border-[#080A0F] z-30"
      />
    </div>
  );
}

