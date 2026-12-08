import React from 'react';
import { Handle, Position } from '@xyflow/react';
import { motion } from 'motion/react';
import { Power, RotateCcw, Zap, AlertTriangle, CheckCircle2, ShieldCheck, Flame, Sliders, Cpu } from 'lucide-react';
import { useMccbStore } from '../../store/useMccbStore.js';

export default function MccbNode({ data, isConnectable }) {
  const mccbState = useMccbStore((s) => s.mccbState);
  const ratingA = useMccbStore((s) => s.ratingA);
  const tripUnitType = useMccbStore((s) => s.tripUnitType);
  const irMultiplier = useMccbStore((s) => s.irMultiplier);
  const isdMultiplier = useMccbStore((s) => s.isdMultiplier);
  const tsdSec = useMccbStore((s) => s.tsdSec);
  const iiMultiplier = useMccbStore((s) => s.iiMultiplier);
  const icukA = useMccbStore((s) => s.icukA);
  const icsPercent = useMccbStore((s) => s.icsPercent);
  const systemVoltageV = useMccbStore((s) => s.systemVoltageV);
  const tripMechanism = useMccbStore((s) => s.tripMechanism);
  const tripZone = useMccbStore((s) => s.tripZone);
  const isSimulating = useMccbStore((s) => s.isSimulating);
  const injectFault = useMccbStore((s) => s.injectFault);
  const resetMccb = useMccbStore((s) => s.resetMccb);

  const isTripped = mccbState === 'TRIPPED';
  const Ir = (ratingA * irMultiplier).toFixed(0);
  const Isd = (ratingA * irMultiplier * isdMultiplier).toFixed(0);
  const Ii = (ratingA * irMultiplier * iiMultiplier).toFixed(0);

  return (
    <div 
      className={`relative px-4 py-3.5 rounded-2xl border transition-all duration-300 shadow-2xl min-w-[300px] ${
        isTripped
          ? 'bg-[#1a0f12] border-red-500/90 shadow-red-950/70 ring-2 ring-red-500/40'
          : isSimulating
          ? 'bg-[#1e1710] border-amber-400 shadow-amber-500/50 ring-2 ring-amber-400/60'
          : 'bg-[#0E121B] border-[#222B3F] hover:border-[#10B981]/60'
      }`}
    >
      <Handle 
        type="target" 
        position={Position.Left} 
        isConnectable={isConnectable} 
        className="!w-3.5 !h-6 !rounded-sm !bg-amber-600 !border-2 !border-slate-400" 
      />

      {/* Header Info: IEC 60947-2 + Frame Rating + Trip Unit */}
      <div className="flex items-center justify-between gap-2 mb-2.5">
        <div className="flex items-center gap-1.5">
          <div className={`w-2.5 h-2.5 rounded-full ${
            isTripped 
              ? 'bg-red-500 animate-pulse' 
              : isSimulating 
              ? 'bg-amber-400 animate-ping' 
              : 'bg-emerald-400'
          }`} />
          {/* IEC 60617 S00242 Molded Case Circuit Breaker Symbol */}
          <svg viewBox="0 0 32 18" className="w-7 h-4 shrink-0" fill="none" stroke={isTripped ? '#EF4444' : '#10B981'} strokeWidth="1.8" strokeLinecap="round">
            <line x1="2" y1="9" x2="10" y2="9" />
            <line x1="8.5" y1="7" x2="12" y2="11" />
            <line x1="12" y1="7" x2="8.5" y2="11" />
            <line x1="10" y1="9" x2={isTripped ? '20' : '22'} y2={isTripped ? '3' : '9'} />
            <line x1="22" y1="9" x2="30" y2="9" />
          </svg>
          <span className="text-xs font-bold tracking-wider text-slate-100 uppercase font-mono">
            MCCB • IEC 60947-2
          </span>
        </div>

        <div className="flex items-center gap-1">
          <span className="text-sm font-mono px-2 py-0.5 rounded-md font-bold border bg-emerald-950/80 text-emerald-300 border-emerald-700/60 shadow-sm">
            {ratingA}A Frame • {icukA}kA
          </span>
        </div>
      </div>

      {/* Industrial Molded Case Body with LSI Dials & Heavy Lever */}
      <div className="relative my-2 py-2.5 px-3 bg-[#07090e] rounded-xl border border-[#1e2538] overflow-hidden shadow-inner flex flex-col gap-2.5">
        
        {/* Top Row: Device Nameplate & Lever */}
        <div className="flex items-center justify-between">
          <div className="space-y-0.5">
            <div className="text-sm font-mono font-black text-white flex items-center gap-1">
              <span>Compact NSX{ratingA}</span>
              <span className="text-xs px-1 py-0.2 rounded bg-blue-950 text-blue-300 border border-blue-800">
                {tripUnitType === 'ELECTRONIC_LSI' ? 'MicroLogic LSI' : 'TMD'}
              </span>
            </div>
            <div className="text-xs font-mono text-slate-400">
              Ue: {systemVoltageV}V ~ | Ics = {icsPercent}% Icu ({((icukA * icsPercent) / 100).toFixed(0)}kA)
            </div>
            <div className="text-xs font-mono text-slate-500">
              Cat A (Current-Limiting) | 50/60Hz
            </div>
          </div>

          {/* Heavy-Duty Molded Case Toggle Lever */}
          <div className="flex flex-col items-center">
            <div 
              onClick={() => isTripped ? resetMccb() : injectFault()}
              className="group cursor-pointer focus:outline-none"
              title={isTripped ? 'Click to reset MCCB' : 'Click to test / trip'}
            >
              <div className="w-14 h-14 bg-[#141824] rounded-xl border border-[#2B354F] p-1 flex flex-col items-center justify-between shadow-md relative overflow-hidden">
                <span className="text-xs font-mono font-bold text-slate-500 uppercase tracking-tighter">I (ON)</span>
                
                {/* Snapping Industrial Lever Handle with 3 positions: ON (Top), TRIPPED (Middle/Angle), OFF (Bottom) */}
                <motion.div
                  layout
                  initial={false}
                  animate={{
                    y: isTripped ? 11 : -1,
                    rotate: isTripped ? 30 : 0,
                    backgroundColor: isTripped ? '#DC2626' : '#16A34A'
                  }}
                  transition={{ type: 'spring', stiffness: 500, damping: 20 }}
                  className="w-9 h-6 rounded-md shadow-xl border border-black/50 flex items-center justify-center cursor-pointer group-hover:brightness-110"
                >
                  <div className="w-5 h-1 bg-white/40 rounded-full" />
                </motion.div>

                <span className="text-xs font-mono font-bold text-slate-500 uppercase tracking-tighter">
                  {isTripped ? 'TRIP' : 'O (OFF)'}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* OEM Molded Case Contact & De-Ion Arc Chute Cutaway */}
        <div className="bg-[#05080F] rounded-xl border border-[#1A2236] px-2 py-1.5">
          <svg viewBox="0 0 280 54" className="w-full h-14 select-none" fill="none">
            <rect x="6" y="16" width="32" height="22" rx="3" fill="#B45309" stroke="#FBBF24" strokeWidth="1" />
            <rect x="242" y="16" width="32" height="22" rx="3" fill="#B45309" stroke="#FBBF24" strokeWidth="1" />
            <line x1="38" y1="27" x2="96" y2="27" stroke="#F59E0B" strokeWidth="4.5" strokeLinecap="round" />
            {/* De-Ion Arc Chute Splitter Plates */}
            {[8, 13, 18, 23].map((py) => (
              <line key={py} x1="138" y1={py} x2="184" y2={py} stroke={isTripped ? '#FACC15' : '#475569'} strokeWidth="2" strokeLinecap="round" />
            ))}
            {/* Rotary Moving Contact Arm */}
            <motion.line
              x1="96"
              y1="27"
              x2={isTripped ? 174 : 186}
              y2={isTripped ? 9 : 27}
              animate={{ x2: isTripped ? 174 : 186, y2: isTripped ? 9 : 27 }}
              transition={{ type: 'spring', stiffness: 520, damping: 18 }}
              stroke={isTripped ? '#EF4444' : '#10B981'}
              strokeWidth="4.5"
              strokeLinecap="round"
            />
            <circle cx="96" cy="27" r="3.5" fill="#94A3B8" />
            <circle cx="186" cy="27" r="3.5" fill="#F59E0B" />
            <line x1="186" y1="27" x2="242" y2="27" stroke="#F59E0B" strokeWidth="4.5" strokeLinecap="round" />
            <text x="140" y="48" textAnchor="middle" fill="#64748B" fontSize="13" fontFamily="IBM Plex Mono, monospace">
              3-POLE ROTARY CONTACT &amp; DE-ION ARC CHUTE
            </text>
          </svg>
        </div>

        {/* Bottom Row: Visible LSI Trip Unit Dials */}
        {tripUnitType === 'ELECTRONIC_LSI' ? (
          <div className="pt-2 border-t border-[#1a202c] grid grid-cols-4 gap-1.5 text-center">
            {/* Dial 1: Ir (Long Time) */}
            <div className="bg-[#10141f] p-1.5 rounded-lg border border-[#1e2538] flex flex-col items-center">
              <span className="text-xs font-mono font-bold text-emerald-400">Ir (L)</span>
              <div className="w-6 h-6 rounded-full border border-emerald-500/50 bg-[#161c2b] flex items-center justify-center text-xs font-mono font-black text-white shadow-inner my-0.5">
                {irMultiplier}
              </div>
              <span className="text-xs font-mono text-slate-400">{Ir}A</span>
            </div>

            {/* Dial 2: Isd (Short Time) */}
            <div className="bg-[#10141f] p-1.5 rounded-lg border border-[#1e2538] flex flex-col items-center">
              <span className="text-xs font-mono font-bold text-blue-400">Isd (S)</span>
              <div className="w-6 h-6 rounded-full border border-blue-500/50 bg-[#161c2b] flex items-center justify-center text-xs font-mono font-black text-white shadow-inner my-0.5">
                {isdMultiplier}×
              </div>
              <span className="text-xs font-mono text-slate-400">{Isd}A</span>
            </div>

            {/* Dial 3: tsd (Time Delay) */}
            <div className="bg-[#10141f] p-1.5 rounded-lg border border-[#1e2538] flex flex-col items-center">
              <span className="text-xs font-mono font-bold text-amber-400">tsd</span>
              <div className="w-6 h-6 rounded-full border border-amber-500/50 bg-[#161c2b] flex items-center justify-center text-xs font-mono font-black text-white shadow-inner my-0.5">
                {tsdSec}s
              </div>
              <span className="text-xs font-mono text-slate-400">Delay</span>
            </div>

            {/* Dial 4: Ii (Instantaneous) */}
            <div className="bg-[#10141f] p-1.5 rounded-lg border border-[#1e2538] flex flex-col items-center">
              <span className="text-xs font-mono font-bold text-purple-400">Ii (I)</span>
              <div className="w-6 h-6 rounded-full border border-purple-500/50 bg-[#161c2b] flex items-center justify-center text-xs font-mono font-black text-white shadow-inner my-0.5">
                {iiMultiplier}×
              </div>
              <span className="text-xs font-mono text-slate-400">{Ii}A</span>
            </div>
          </div>
        ) : (
          <div className="pt-1.5 border-t border-[#1a202c] flex items-center justify-between text-xs font-mono px-1">
            <span className="text-slate-400">Thermal setting: <strong className="text-emerald-400">{Ir}A</strong></span>
            <span className="text-slate-400">Magnetic pickup: <strong className="text-purple-400">{Ii}A</strong></span>
          </div>
        )}
      </div>

      {/* Live Status & Quick Action */}
      <div className="flex items-center justify-between text-xs pt-1">
        <div>
          {isTripped ? (
            <span className="text-red-400 font-bold flex items-center gap-1 text-sm">
              <AlertTriangle className="w-3.5 h-3.5 text-red-500" />
              <span>TRIPPED: {tripZone || tripMechanism}</span>
            </span>
          ) : isSimulating ? (
            <span className="text-amber-400 font-bold flex items-center gap-1 text-sm animate-pulse">
              <Zap className="w-3.5 h-3.5" /> Clearing Fault...
            </span>
          ) : (
            <span className="text-emerald-400 font-semibold flex items-center gap-1 text-sm">
              <CheckCircle2 className="w-3.5 h-3.5" /> Closed & Latched (I)
            </span>
          )}
        </div>

        {isTripped && (
          <button
            onClick={resetMccb}
            className="flex items-center gap-1 px-2.5 py-1 text-sm font-bold bg-emerald-950 hover:bg-emerald-900 text-emerald-200 rounded-lg border border-emerald-700/60 cursor-pointer shadow-md active:scale-95 transition-all"
            title="Reset MCCB mechanism"
          >
            <RotateCcw className="w-3 h-3" /> Reset MCCB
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
