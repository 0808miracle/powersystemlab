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
      {/* Target Input Handle (Epoxy Bushing + Copper Stab) */}
      <Handle
        type="target"
        position={Position.Left}
        isConnectable={isConnectable}
        className="!w-3.5 !h-7 !rounded-sm !bg-amber-600 !border-2 !border-slate-400 z-30"
      />

      {/* Main Horizontal Industrial Draw-Out ACB Switchgear Enclosure */}
      <div className={`w-[460px] rounded-2xl border-2 transition-all duration-300 shadow-2xl p-3.5 flex flex-col gap-2.5 relative overflow-hidden backdrop-blur-xl ${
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
            <div className="px-1.5 py-1 rounded-xl bg-blue-950/70 border border-blue-700/50 flex items-center justify-center shrink-0">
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
                <span className="text-xs font-bold px-1.5 py-0.5 rounded bg-blue-950/90 text-blue-300 border border-blue-700/60">
                  Cat B
                </span>
              </div>
              <span className="text-xs text-slate-400 font-mono">
                {ratingA}A Frame • Icu {icukA}kA • Icw 50kA ({icwDurationSec}s)
              </span>
            </div>
          </div>

          <span className={`px-2.5 py-1 rounded-lg text-xs font-bold font-mono uppercase tracking-wider border ${
            isConnected
              ? 'bg-emerald-950/80 text-emerald-300 border-emerald-700/80'
              : isTest
              ? 'bg-amber-950/80 text-amber-300 border-amber-700/80'
              : 'bg-slate-900 text-slate-400 border-slate-700'
          }`}>
            {drawoutPosition}
          </span>
        </div>

        {/* REALISTIC OEM DRAW-OUT AIR CIRCUIT BREAKER CAD CROSS-SECTION */}
        <div className="relative p-2 rounded-xl bg-[#060911] border border-[#1E273B] shadow-inner overflow-hidden">
          {/* Dynamic Plasma Arc Flash Overlay inside Chute */}
          <AnimatePresence>
            {(isTripped || isFaultActive) && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: [0.85, 1, 0.35, 0.9, 0] }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.65, repeat: isFaultActive ? Infinity : 0 }}
                className="absolute inset-x-28 top-2 h-16 rounded-full bg-amber-400/25 blur-md pointer-events-none z-20"
              />
            )}
          </AnimatePresence>

          <svg viewBox="0 0 440 138" className="w-full h-36 select-none" fill="none">
            <defs>
              <linearGradient id="acbCuBus" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#B45309" />
                <stop offset="50%" stopColor="#F59E0B" />
                <stop offset="100%" stopColor="#D97706" />
              </linearGradient>
              <linearGradient id="acbSteel" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#475569" />
                <stop offset="100%" stopColor="#1E293B" />
              </linearGradient>
            </defs>

            {/* Fixed Cassette Frame */}
            <rect x="6" y="8" width="428" height="122" rx="8" fill="#0A0F1A" stroke="#1E293B" strokeWidth="1.5" />

            {/* Left Fixed Primary Copper Cluster Stabs + Epoxy Wall Bushing */}
            <rect x="0" y="62" width="50" height="24" rx="2" fill="url(#acbCuBus)" stroke="#FBBF24" strokeWidth="1" />
            <rect x="2" y="57" width="12" height="34" rx="2" fill="#1E293B" stroke="#64748B" strokeWidth="1.2" />
            <rect x="50" y="66" width="14" height="6" rx="1" fill="#FDE68A" />
            <rect x="50" y="76" width="14" height="6" rx="1" fill="#FDE68A" />
            <text x="34" y="52" textAnchor="middle" fill="#FBBF24" fontSize="13" fontFamily="IBM Plex Mono, monospace" fontWeight="bold">LINE STAB</text>

            {/* Right Fixed Primary Copper Cluster Stabs + Epoxy Wall Bushing */}
            <rect x="390" y="62" width="50" height="24" rx="2" fill="url(#acbCuBus)" stroke="#FBBF24" strokeWidth="1" />
            <rect x="426" y="57" width="12" height="34" rx="2" fill="#1E293B" stroke="#64748B" strokeWidth="1.2" />
            <rect x="376" y="66" width="14" height="6" rx="1" fill="#FDE68A" />
            <rect x="376" y="76" width="14" height="6" rx="1" fill="#FDE68A" />
            <text x="406" y="52" textAnchor="middle" fill="#FBBF24" fontSize="13" fontFamily="IBM Plex Mono, monospace" fontWeight="bold">LOAD STAB</text>

            {/* Animated Draw-Out Breaker Carriage (slides inward on TEST / DISCONNECTED) */}
            <motion.g
              animate={{ y: isConnected ? 0 : isTest ? 14 : 26 }}
              transition={{ type: 'spring', stiffness: 220, damping: 22 }}
            >
              {/* Telescopic Racking Chassis Box */}
              <rect x="74" y="16" width="292" height="96" rx="6" fill="#0F172A" stroke={isConnected ? '#10B981' : isTest ? '#F59E0B' : '#475569'} strokeWidth="1.8" />

              {/* Carriage Jaw Fingers engaging Line & Load Stabs */}
              <rect x="64" y="64" width="22" height="20" rx="2" fill="#94A3B8" stroke="#E2E8F0" strokeWidth="1" />
              <rect x="354" y="64" width="22" height="20" rx="2" fill="#94A3B8" stroke="#E2E8F0" strokeWidth="1" />

              {/* 10-Plate Metallic De-Ion Arc Chute Chamber (Top Center) */}
              <rect x="152" y="20" width="136" height="36" rx="4" fill="#070B14" stroke="#334155" strokeWidth="1.2" />
              {[164, 177, 190, 203, 216, 229, 242, 255, 268, 281].map((px) => (
                <line
                  key={px}
                  x1={px}
                  y1="24"
                  x2={px}
                  y2="52"
                  stroke={isTripped || isFaultActive ? '#FACC15' : '#64748B'}
                  strokeWidth="2.4"
                  strokeLinecap="round"
                />
              ))}
              <text x="220" y="18" textAnchor="middle" fill="#94A3B8" fontSize="13" fontFamily="IBM Plex Mono, monospace">DE-ION ARC CHUTE</text>

              {/* Fixed Copper Main Contact Block */}
              <line x1="86" y1="74" x2="174" y2="74" stroke="url(#acbCuBus)" strokeWidth="6" strokeLinecap="round" />
              <rect x="170" y="65" width="14" height="18" rx="2" fill="#E2E8F0" stroke="#94A3B8" strokeWidth="1" />

              {/* Pivoting Silver-Tungsten Moving Contact Arm */}
              <motion.line
                x1="268"
                y1="74"
                x2={isClosed ? 182 : 206}
                y2={isClosed ? 74 : 46}
                animate={{ x2: isClosed ? 182 : 206, y2: isClosed ? 74 : 46 }}
                transition={{ type: 'spring', stiffness: 320, damping: 18 }}
                stroke={isClosed ? '#10B981' : '#EF4444'}
                strokeWidth="6.5"
                strokeLinecap="round"
              />
              <circle cx="268" cy="74" r="5" fill="#CBD5E1" stroke="#0F172A" strokeWidth="1.5" />
              <line x1="268" y1="74" x2="354" y2="74" stroke="url(#acbCuBus)" strokeWidth="6" strokeLinecap="round" />

              {/* Operating Mechanism Label */}
              <text x="220" y="102" textAnchor="middle" fill={isTripped ? '#F87171' : isClosed ? '#34D399' : '#94A3B8'} fontSize="13" fontFamily="IBM Plex Mono, monospace" fontWeight="bold">
                {isTripped ? 'TRIPPED OPEN — ARC QUENCHED (50kA Icw)' : isClosed ? 'MAIN CONTACTS LATCHED (450N)' : 'OPEN ISOLATED GAP'}
              </text>
            </motion.g>
          </svg>
        </div>

        {/* Compact MicroLogic 6.0A Digital Trip Unit Bar */}
        <div className="px-3 py-2 rounded-xl bg-[#0a0d14] border border-[#1E2538] flex items-center justify-between text-xs font-mono">
          <div>
            <span className="text-[9.5px] text-slate-400 block">MicroLogic 6.0A Trip Unit</span>
            <div className="flex items-center gap-1.5 text-slate-200 font-bold text-sm">
              <span>Ir={Ir}A</span>
              <span className="text-slate-500">•</span>
              <span>Isd={Isd}A</span>
              <span className="text-slate-500">•</span>
              <span>tsd={tsdSec}s</span>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <span className={`px-2 py-0.5 rounded text-xs font-bold border ${
              springCharged ? 'bg-emerald-950 text-emerald-300 border-emerald-700' : 'bg-slate-800 text-slate-400 border-slate-700'
            }`}>
              {springCharged ? 'SPRING OK' : 'DISCHARGED'}
            </span>
            <span className={`px-2 py-0.5 rounded text-xs font-bold border ${
              controlVoltagePercent >= 70 && uvCoilEnergized ? 'bg-blue-950 text-blue-300 border-blue-700' : 'bg-red-950 text-red-300 border-red-700 animate-pulse'
            }`}>
              UV {controlVoltageV}V
            </span>
          </div>
        </div>
      </div>

      {/* Source Output Handle (Epoxy Bushing + Copper Stab to Load Busway) */}
      <Handle
        type="source"
        position={Position.Right}
        isConnectable={isConnectable}
        className="!w-3.5 !h-7 !rounded-sm !bg-amber-600 !border-2 !border-slate-400 z-30"
      />
    </div>
  );
}

