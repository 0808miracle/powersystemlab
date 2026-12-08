import React from 'react';
import { Handle, Position } from '@xyflow/react';
import { motion } from 'motion/react';
import { Power, RotateCcw, Zap, AlertTriangle, CheckCircle2, ShieldCheck, Flame } from 'lucide-react';
import { useMcbStore } from '../../store/useMcbStore.js';

export default function McbNode({ data, isConnectable }) {
  const mcbState = useMcbStore((s) => s.mcbState);
  const curve = useMcbStore((s) => s.curve);
  const ratingA = useMcbStore((s) => s.ratingA);
  const icukA = useMcbStore((s) => s.icukA);
  const systemVoltageV = useMcbStore((s) => s.systemVoltageV);
  const tripMechanism = useMcbStore((s) => s.tripMechanism);
  const bimetalTempC = useMcbStore((s) => s.bimetalTempC);
  const isSimulating = useMcbStore((s) => s.isSimulating);
  const toggleMcbLever = useMcbStore((s) => s.toggleMcbLever);
  const triggerFault = useMcbStore((s) => s.triggerFault);
  const resetMcb = useMcbStore((s) => s.resetMcb);

  const isExploded = mcbState === 'FAILED_EXPLODED';
  const isTripped = mcbState === 'TRIPPED' || isExploded;
  const isThermalTrip = tripMechanism === 'THERMAL';
  const isMagneticTrip = tripMechanism === 'MAGNETIC';
  const isIcuExploded = tripMechanism === 'ICU_EXCEEDED' || isExploded;

  const curveColors = {
    B: 'bg-emerald-950/80 text-emerald-300 border-emerald-700/60',
    C: 'bg-blue-950/80 text-blue-300 border-blue-700/60',
    D: 'bg-amber-950/80 text-amber-300 border-amber-700/60'
  };

  return (
    <div 
      className={`relative px-4 py-3 rounded-2xl border transition-all duration-300 shadow-2xl min-w-[240px] ${
        isExploded
          ? 'bg-[#29080d] border-rose-500 shadow-rose-950/90 ring-2 ring-rose-500 animate-pulse'
          : isTripped
          ? 'bg-[#1a0f12] border-red-500/80 shadow-red-950/60 ring-1 ring-red-500/40'
          : isSimulating
          ? 'bg-[#1e1710] border-amber-400 shadow-amber-500/50 ring-2 ring-amber-400/60'
          : 'bg-[#12151E] border-[#1E2538] hover:border-[#5B8DEF]/60'
      }`}
    >
      <Handle 
        type="target" 
        position={Position.Left} 
        isConnectable={isConnectable} 
        className="!w-3.5 !h-6 !rounded-sm !bg-amber-600 !border-2 !border-slate-400" 
      />

      {/* Header Info: IEC 60898 + Curve + Rating */}
      <div className="flex items-center justify-between gap-2 mb-2">
        <div className="flex items-center gap-1.5">
          <div className={`w-2.5 h-2.5 rounded-full ${
            isExploded
              ? 'bg-rose-500 animate-ping'
              : isTripped 
              ? 'bg-red-400' 
              : isSimulating 
              ? 'bg-amber-400 animate-pulse' 
              : 'bg-emerald-400'
          }`} />
          <span className="text-xs font-bold tracking-wider text-slate-200 uppercase font-mono">
            MCB • Type {curve}
          </span>
        </div>

        <div className="flex items-center gap-1">
          <span className={`text-sm font-mono px-2 py-0.5 rounded-md font-bold border ${curveColors[curve] || curveColors.C}`}>
            {curve}{ratingA} • {icukA}kA
          </span>
          <span className={`text-xs font-mono px-1.5 py-0.5 rounded border ${
            bimetalTempC >= 90 ? 'text-red-400 bg-red-950 border-red-800' : 'text-slate-400 bg-[#080A0F] border-[#1E2538]'
          }`}>
            {bimetalTempC}°C
          </span>
        </div>
      </div>

      {/* MCB Front Body SVG Graphic with Flipping Snap Lever */}
      <div className="relative my-2 py-1.5 px-3 flex items-center justify-between bg-[#07090e] rounded-xl border border-[#1e2538] overflow-hidden shadow-inner">
        
        {/* DIN Rail Enclosure Markings */}
        <div className="flex flex-col space-y-0.5">
          <div className="text-xs font-mono font-bold text-slate-300">{curve}{ratingA}</div>
          <div className="text-xs font-mono text-slate-500">{systemVoltageV}V ~</div>
          <div className="text-xs font-mono text-slate-400 px-1 py-0.2 rounded border border-slate-700 bg-slate-900 inline-block w-fit">
            {icukA * 1000}
          </div>
        </div>

        {/* OEM DIN-Rail MCB Internal Cutaway: Bimetal Strip + Magnetic Solenoid + De-Ion Arc Chute */}
        <svg viewBox="0 0 180 68" className="w-44 h-18 select-none">
          <defs>
            <linearGradient id="mcbCuTerm" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#B45309" />
              <stop offset="50%" stopColor="#F59E0B" />
              <stop offset="100%" stopColor="#D97706" />
            </linearGradient>
          </defs>
          {/* Left & Right Copper Cage-Clamp Terminals */}
          <rect x="2" y="26" width="16" height="16" rx="2" fill="url(#mcbCuTerm)" stroke="#FDE68A" strokeWidth="0.8" />
          <circle cx="10" cy="34" r="3" fill="#0F172A" stroke="#FDE68A" strokeWidth="0.7" />
          <rect x="162" y="26" width="16" height="16" rx="2" fill="url(#mcbCuTerm)" stroke="#FDE68A" strokeWidth="0.8" />
          <circle cx="170" cy="34" r="3" fill="#0F172A" stroke="#FDE68A" strokeWidth="0.7" />

          {/* Incoming Copper Bus */}
          <line x1="18" y1="34" x2="34" y2="34" stroke="#F59E0B" strokeWidth="3" strokeLinecap="round" />

          {/* Bimetallic Thermal Strip (Bends dynamically with bimetalTempC) */}
          <motion.path
            d={`M 34 34 Q 50 ${34 - Math.min(10, Math.max(0, ((bimetalTempC - 30) / 100) * 10))} 66 34`}
            fill="none"
            stroke={bimetalTempC >= 85 ? '#EF4444' : isSimulating ? '#F59E0B' : '#94A3B8'}
            strokeWidth="3.2"
            strokeLinecap="round"
          />
          <text x="50" y="54" textAnchor="middle" fill="#64748B" fontSize="6.5" fontFamily="monospace">BIMETAL</text>

          {/* Copper Magnetic Solenoid Coil + Sliding Plunger */}
          <line x1="66" y1="34" x2="74" y2="34" stroke="#94A3B8" strokeWidth="2.5" />
          <rect x="74" y="23" width="26" height="22" rx="3" fill="#0F172A" stroke={isMagneticTrip ? '#EF4444' : '#38BDF8'} strokeWidth="1.5" />
          {[79, 84, 89, 94].map((cx) => (
            <line key={cx} x1={cx} y1="25" x2={cx} y2="43" stroke={isMagneticTrip ? '#F87171' : '#D97706'} strokeWidth="2" />
          ))}
          <motion.rect
            x={isMagneticTrip ? 102 : 96}
            y="31"
            width="8"
            height="6"
            rx="1"
            fill={isMagneticTrip ? '#EF4444' : '#E2E8F0'}
            animate={{ x: isMagneticTrip ? 103 : 96 }}
            transition={{ type: 'spring', stiffness: 700, damping: 20 }}
          />
          <text x="87" y="54" textAnchor="middle" fill="#64748B" fontSize="6.5" fontFamily="monospace">COIL</text>

          {/* De-Ion Arc Chute Splitter Plates (Top Right) */}
          <g opacity={isTripped || isSimulating ? 1 : 0.45}>
            {[8, 13, 18, 23].map((py) => (
              <line key={py} x1="126" y1={py} x2="152" y2={py} stroke={isMagneticTrip ? '#FACC15' : '#475569'} strokeWidth="1.6" strokeLinecap="round" />
            ))}
          </g>

          {/* Moving Contact Blade that Snaps Open on Trip */}
          <motion.line
            x1="112"
            y1="34"
            x2={isTripped ? 142 : 150}
            y2={isTripped ? 16 : 34}
            animate={{ x2: isTripped ? 142 : 150, y2: isTripped ? 16 : 34 }}
            transition={{ type: 'spring', stiffness: 550, damping: 18 }}
            stroke={isTripped ? '#EF4444' : '#22C55E'}
            strokeWidth="3.2"
            strokeLinecap="round"
          />
          <circle cx="112" cy="34" r="2.5" fill="#94A3B8" />
          <circle cx="150" cy="34" r="2.5" fill="#F59E0B" />
          <line x1="150" y1="34" x2="162" y2="34" stroke="#F59E0B" strokeWidth="3" strokeLinecap="round" />
        </svg>

        {/* Mechanical Toggle Lever with Spring Snap Animation */}
        <div className="flex flex-col items-center">
          <button
            type="button"
            onClick={toggleMcbLever}
            className="group cursor-pointer focus:outline-none"
            title={isTripped ? 'Click to reset MCB lever' : 'Click to manually trip MCB'}
          >
            <div className="w-12 h-14 bg-[#151926] rounded-lg border border-[#2B354F] p-1 flex flex-col items-center justify-between shadow-md relative overflow-hidden">
              <span className="text-xs font-bold text-slate-500 uppercase tracking-tighter">I (ON)</span>
              
              {/* Dynamic Snapping Lever Handle */}
              <motion.div
                layout
                initial={false}
                animate={{
                  y: isTripped ? 14 : -2,
                  rotate: isTripped ? 25 : 0,
                  backgroundColor: isExploded ? '#BE123C' : isTripped ? '#DC2626' : '#16A34A'
                }}
                transition={{ type: 'spring', stiffness: 600, damping: 22 }}
                className="w-8 h-6 rounded-md shadow-lg border border-black/40 flex items-center justify-center cursor-pointer group-hover:brightness-110"
              >
                <div className="w-4 h-1 bg-white/40 rounded-full" />
              </motion.div>

              <span className="text-xs font-bold text-slate-500 uppercase tracking-tighter">O (OFF)</span>
            </div>
          </button>
        </div>
      </div>

      {/* Live Status & Actions */}
      <div className="flex items-center justify-between text-xs pt-1">
        <div>
          {isExploded ? (
            <span className="text-rose-400 font-bold flex items-center gap-1 text-sm">
              <AlertTriangle className="w-3.5 h-3.5 text-rose-500 animate-bounce" />
              💥 ICU EXCEEDED (EXPLODED)
            </span>
          ) : isTripped ? (
            <span className="text-red-400 font-bold flex items-center gap-1 text-sm">
              <AlertTriangle className="w-3.5 h-3.5 text-red-500" />
              {isMagneticTrip ? 'TRIPPED (Magnetic)' : isThermalTrip ? 'TRIPPED (Thermal)' : 'OPEN (Manual)'}
            </span>
          ) : isSimulating ? (
            <span className="text-amber-400 font-bold flex items-center gap-1 text-sm animate-pulse">
              <Zap className="w-3.5 h-3.5" /> Overload Heating...
            </span>
          ) : (
            <span className="text-emerald-400 font-semibold flex items-center gap-1 text-sm">
              <CheckCircle2 className="w-3.5 h-3.5" /> Closed (I)
            </span>
          )}
        </div>

        {isTripped && (
          <button
            onClick={resetMcb}
            className="flex items-center gap-1 px-2.5 py-1 text-sm font-bold bg-emerald-950 hover:bg-emerald-900 text-emerald-200 rounded-lg border border-emerald-700/60 cursor-pointer shadow-md active:scale-95 transition-all"
            title="Reset MCB lever to ON"
          >
            <RotateCcw className="w-3 h-3" /> Reset MCB
          </button>
        )}
      </div>

      <Handle 
        type="source" 
        position={Position.Right} 
        isConnectable={isConnectable} 
        className="!w-3.5 !h-6 !rounded-sm !bg-amber-600 !border-2 !border-slate-400" 
      />
    </div>
  );
}
