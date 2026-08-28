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
        className="w-3.5 h-3.5 bg-[#5B8DEF] border-2 border-[#080A0F]" 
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
          <span className={`text-[11px] font-mono px-2 py-0.5 rounded-md font-bold border ${curveColors[curve] || curveColors.C}`}>
            {curve}{ratingA} • {icukA}kA
          </span>
          <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded border ${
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
          <div className="text-[10px] font-mono font-bold text-slate-300">{curve}{ratingA}</div>
          <div className="text-[9px] font-mono text-slate-500">{systemVoltageV}V ~</div>
          <div className="text-[9px] font-mono text-slate-400 px-1 py-0.2 rounded border border-slate-700 bg-slate-900 inline-block w-fit">
            {icukA * 1000}
          </div>
        </div>

        {/* Center Circuit Symbol with Contacts */}
        <svg viewBox="0 0 70 40" className="w-16 h-10 select-none">
          {/* Left Incoming Line */}
          <line x1="4" y1="20" x2="22" y2="20" stroke="#94A3B8" strokeWidth="2.5" strokeLinecap="round" />
          
          {/* Bimetal Thermal Curve Symbol */}
          <path d="M 22 20 C 26 14, 30 26, 34 20" fill="none" stroke={isThermalTrip ? '#EF4444' : '#64748B'} strokeWidth="2" />
          
          {/* Electromagnetic Coil Symbol */}
          <path d="M 34 20 L 40 20" fill="none" stroke={isMagneticTrip ? '#EF4444' : '#64748B'} strokeWidth="2" />
          <rect x="36" y="15" width="8" height="10" rx="1.5" fill="none" stroke={isMagneticTrip ? '#EF4444' : '#64748B'} strokeWidth="1.5" />

          {/* Switch Contact Blade that Snaps */}
          {isTripped ? (
            <motion.line
              initial={{ x1: 44, y1: 20, x2: 60, y2: 20 }}
              animate={{ x1: 44, y1: 20, x2: 56, y2: 8 }}
              transition={{ type: 'spring', stiffness: 500, damping: 18 }}
              stroke="#EF4444"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
          ) : (
            <motion.line
              initial={{ x1: 44, y1: 20, x2: 56, y2: 8 }}
              animate={{ x1: 44, y1: 20, x2: 60, y2: 20 }}
              transition={{ type: 'spring', stiffness: 500, damping: 18 }}
              stroke="#22C55E"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
          )}

          {/* Right Outgoing Line */}
          <line x1="60" y1="20" x2="66" y2="20" stroke="#94A3B8" strokeWidth="2.5" strokeLinecap="round" />
          <circle cx="60" cy="20" r="2" fill="#94A3B8" />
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
              <span className="text-[8px] font-bold text-slate-500 uppercase tracking-tighter">I (ON)</span>
              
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

              <span className="text-[8px] font-bold text-slate-500 uppercase tracking-tighter">O (OFF)</span>
            </div>
          </button>
        </div>
      </div>

      {/* Live Status & Actions */}
      <div className="flex items-center justify-between text-xs pt-1">
        <div>
          {isExploded ? (
            <span className="text-rose-400 font-bold flex items-center gap-1 text-[11px]">
              <AlertTriangle className="w-3.5 h-3.5 text-rose-500 animate-bounce" />
              💥 ICU EXCEEDED (EXPLODED)
            </span>
          ) : isTripped ? (
            <span className="text-red-400 font-bold flex items-center gap-1 text-[11px]">
              <AlertTriangle className="w-3.5 h-3.5 text-red-500" />
              {isMagneticTrip ? 'TRIPPED (Magnetic)' : isThermalTrip ? 'TRIPPED (Thermal)' : 'OPEN (Manual)'}
            </span>
          ) : isSimulating ? (
            <span className="text-amber-400 font-bold flex items-center gap-1 text-[11px] animate-pulse">
              <Zap className="w-3.5 h-3.5" /> Overload Heating...
            </span>
          ) : (
            <span className="text-emerald-400 font-semibold flex items-center gap-1 text-[11px]">
              <CheckCircle2 className="w-3.5 h-3.5" /> Closed (I)
            </span>
          )}
        </div>

        {isTripped ? (
          <button
            onClick={resetMcb}
            className="flex items-center gap-1 px-2.5 py-1 text-[11px] font-bold bg-emerald-950 hover:bg-emerald-900 text-emerald-200 rounded-lg border border-emerald-700/60 cursor-pointer shadow-md active:scale-95 transition-all"
            title="Reset MCB lever to ON"
          >
            <RotateCcw className="w-3 h-3" /> Reset MCB
          </button>
        ) : (
          <button
            onClick={triggerFault}
            disabled={isSimulating}
            className={`px-2.5 py-1 text-[10px] font-bold rounded-lg border cursor-pointer transition-all active:scale-95 ${
              isSimulating 
                ? 'bg-amber-950/60 text-amber-300 border-amber-800/50' 
                : 'bg-[#1E2538] hover:bg-red-950/80 text-slate-300 hover:text-red-300 border-[#2B354F]'
            }`}
          >
            {isSimulating ? 'Testing...' : 'Inject Fault'}
          </button>
        )}
      </div>

      <Handle 
        type="source" 
        position={Position.Right} 
        isConnectable={isConnectable} 
        className="w-3.5 h-3.5 bg-[#5B8DEF] border-2 border-[#080A0F]" 
      />
    </div>
  );
}
