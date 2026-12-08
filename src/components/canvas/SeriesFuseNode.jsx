import React from 'react';
import { Handle, Position } from '@xyflow/react';
import { motion } from 'motion/react';
import { ShieldCheck, Flame, ShieldAlert, CheckCircle2 } from 'lucide-react';
import { useSelectivityStore } from '../../store/useSelectivityStore.js';

export default function SeriesFuseNode({ data, isConnectable }) {
  const mainFuse = useSelectivityStore((s) => s.mainFuse);
  const deviceStates = useSelectivityStore((s) => s.deviceStates);
  const isSimulating = useSelectivityStore((s) => s.isSimulating);
  const evaluation = useSelectivityStore((s) => s.evaluation);
  const activeSection = useSelectivityStore((s) => s.activeSection);
  const setActiveSection = useSelectivityStore((s) => s.setActiveSection);

  const isBlown = deviceStates.fuse === 'BLOWN';
  const isFastest = evaluation?.fastestDevice?.id === 'fuse';
  const fuseEval = evaluation?.devices?.find(d => d.id === 'fuse');
  const isSelected = activeSection === 'fuse';

  return (
    <div 
      onClick={() => setActiveSection('fuse')}
      className={`relative px-4 py-3 rounded-2xl border transition-all duration-300 shadow-xl min-w-[190px] select-none cursor-pointer ${
        isBlown
          ? 'bg-[#1a0f12] border-red-500/90 shadow-red-950/60 ring-1 ring-red-500/40'
          : isSelected
          ? 'bg-[#121f1a] border-emerald-400 ring-2 ring-emerald-500/50 shadow-emerald-950/50'
          : isSimulating
          ? 'bg-[#1e1710] border-amber-400 shadow-amber-500/40 ring-1 ring-amber-400/60'
          : 'bg-[#12151E] border-[#1E2538] hover:border-emerald-500/50'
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
            isBlown ? 'bg-red-400' : isSimulating ? 'bg-amber-400 animate-pulse' : 'bg-emerald-400'
          }`} />
          <span className="text-xs font-mono text-emerald-400 font-bold uppercase tracking-wider">
            MAIN FUSE (NH)
          </span>
        </div>

        <span className="text-xs font-mono px-1.5 py-0.5 rounded bg-emerald-950/80 text-emerald-300 border border-emerald-800/60 font-bold">
          {mainFuse.ratingA}A {mainFuse.type}
        </span>
      </div>

      <div className="flex items-center justify-between text-xs font-sans font-bold text-slate-100 mb-1 gap-2">
        {/* IEC 60617 S00419 Fuse Symbol */}
        <svg viewBox="0 0 36 16" className="w-9 h-4 shrink-0" fill="none" stroke={isBlown ? '#EF4444' : '#10B981'} strokeWidth="1.8">
          <line x1="2" y1="8" x2="34" y2="8" strokeDasharray={isBlown ? '4 4' : 'none'} />
          <rect x="9" y="2.5" width="18" height="11" rx="1.2" fill="#0B1218" />
          {!isBlown && <line x1="9" y1="8" x2="27" y2="8" />}
        </svg>
        <span>IEC 60269-2</span>
        <span className={`text-xs font-mono font-bold ${
          isBlown ? 'text-red-400' : 'text-slate-400'
        }`}>
          {isBlown ? 'BLOWN' : 'CLOSED'}
        </span>
      </div>

      {/* Trip speed if calculated */}
      <div className="flex items-center justify-between text-xs font-mono pt-1.5 border-t border-[#1E2538]">
        <span className="text-slate-400">Pre-Arc Time:</span>
        <span className={`font-bold ${isFinite(fuseEval?.tripTimeSec) ? 'text-emerald-300' : 'text-slate-500'}`}>
          {isFinite(fuseEval?.tripTimeSec) ? `${fuseEval.tripTimeSec.toFixed(3)}s` : '∞ (Hold)'}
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
