import React from 'react';
import { Handle, Position } from '@xyflow/react';
import { motion } from 'motion/react';
import { Sliders, ShieldAlert, CheckCircle2 } from 'lucide-react';
import { useSelectivityStore } from '../../store/useSelectivityStore.js';

export default function SeriesMccbNode({ data, isConnectable }) {
  const mccb = useSelectivityStore((s) => s.mccb);
  const deviceStates = useSelectivityStore((s) => s.deviceStates);
  const isSimulating = useSelectivityStore((s) => s.isSimulating);
  const evaluation = useSelectivityStore((s) => s.evaluation);
  const activeSection = useSelectivityStore((s) => s.activeSection);
  const setActiveSection = useSelectivityStore((s) => s.setActiveSection);

  const isTripped = deviceStates.mccb === 'TRIPPED';
  const mccbEval = evaluation?.devices?.find(d => d.id === 'mccb');
  const isSelected = activeSection === 'mccb';

  return (
    <div 
      onClick={() => setActiveSection('mccb')}
      className={`relative px-4 py-3 rounded-2xl border transition-all duration-300 shadow-xl min-w-[190px] select-none cursor-pointer ${
        isTripped
          ? 'bg-[#1a0f12] border-amber-500/90 shadow-amber-950/60 ring-1 ring-amber-500/40'
          : isSelected
          ? 'bg-[#1f1910] border-amber-400 ring-2 ring-amber-500/50 shadow-amber-950/50'
          : isSimulating
          ? 'bg-[#1e1710] border-amber-400 shadow-amber-500/40 ring-1 ring-amber-400/60'
          : 'bg-[#12151E] border-[#1E2538] hover:border-amber-500/50'
      }`}
    >
      <Handle 
        type="target" 
        position={Position.Left} 
        isConnectable={isConnectable} 
        className="!w-3.5 !h-6 !rounded-sm !bg-amber-600 !border-2 !border-slate-400" 
      />

      <div className="flex items-center justify-between gap-1 mb-1.5">
        <div className="flex items-center gap-1.5">
          <div className={`w-2.5 h-2.5 rounded-full ${
            isTripped ? 'bg-red-400' : isSimulating ? 'bg-amber-400 animate-pulse' : 'bg-emerald-400'
          }`} />
          <span className="text-xs font-mono text-amber-400 font-bold uppercase tracking-wider">
            FEEDER MCCB
          </span>
        </div>

        <span className="text-xs font-mono px-1.5 py-0.5 rounded bg-amber-950/80 text-amber-300 border border-amber-800/60 font-bold">
          {mccb.ratingA}A (LSI)
        </span>
      </div>

      <div className="flex items-center justify-between text-xs font-sans font-bold text-slate-100 mb-1 gap-2">
        {/* IEC 60617 S00242 MCCB Symbol */}
        <svg viewBox="0 0 36 18" className="w-9 h-4.5 shrink-0" fill="none" stroke={isTripped ? '#EF4444' : '#F59E0B'} strokeWidth="1.8" strokeLinecap="round">
          <line x1="2" y1="9" x2="11" y2="9" />
          <line x1="9.5" y1="7" x2="13" y2="11" />
          <line x1="13" y1="7" x2="9.5" y2="11" />
          <line x1="11" y1="9" x2={isTripped ? '22' : '25'} y2={isTripped ? '3' : '9'} />
          <line x1="25" y1="9" x2="34" y2="9" />
        </svg>
        <span>IEC 60947-2</span>
        <span className={`text-xs font-mono font-bold ${
          isTripped ? 'text-amber-400' : 'text-slate-400'
        }`}>
          {isTripped ? 'TRIPPED' : 'CLOSED'}
        </span>
      </div>

      {/* Delay & Trip Speed */}
      <div className="flex items-center justify-between text-xs font-mono pt-1.5 border-t border-[#1E2538]">
        <span className="text-slate-400">Delay ({mccb.tsd}s):</span>
        <span className={`font-bold ${isFinite(mccbEval?.tripTimeSec) ? 'text-amber-300' : 'text-slate-500'}`}>
          {isFinite(mccbEval?.tripTimeSec) ? `${mccbEval.tripTimeSec.toFixed(3)}s` : '∞ (Hold)'}
        </span>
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
