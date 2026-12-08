import React from 'react';
import { Handle, Position } from '@xyflow/react';
import { Cpu, ShieldAlert, CheckCircle2 } from 'lucide-react';
import { useSelectivityStore } from '../../store/useSelectivityStore.js';

export default function SeriesMcbNode({ data, isConnectable }) {
  const branchMcb = useSelectivityStore((s) => s.branchMcb);
  const deviceStates = useSelectivityStore((s) => s.deviceStates);
  const isSimulating = useSelectivityStore((s) => s.isSimulating);
  const evaluation = useSelectivityStore((s) => s.evaluation);
  const activeSection = useSelectivityStore((s) => s.activeSection);
  const setActiveSection = useSelectivityStore((s) => s.setActiveSection);

  const isTripped = deviceStates.mcb === 'TRIPPED';
  const mcbEval = evaluation?.devices?.find(d => d.id === 'mcb');
  const isSelected = activeSection === 'mcb';

  return (
    <div 
      onClick={() => setActiveSection('mcb')}
      className={`relative px-4 py-3 rounded-2xl border transition-all duration-300 shadow-xl min-w-[190px] select-none cursor-pointer ${
        isTripped
          ? 'bg-[#1a0f12] border-blue-500/90 shadow-blue-950/60 ring-1 ring-blue-500/40'
          : isSelected
          ? 'bg-[#121a2d] border-blue-400 ring-2 ring-blue-500/50 shadow-blue-950/50'
          : isSimulating
          ? 'bg-[#1e1710] border-amber-400 shadow-amber-500/40 ring-1 ring-amber-400/60'
          : 'bg-[#12151E] border-[#1E2538] hover:border-blue-500/50'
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
          <span className="text-xs font-mono text-blue-400 font-bold uppercase tracking-wider">
            BRANCH MCB
          </span>
        </div>

        <span className="text-xs font-mono px-1.5 py-0.5 rounded bg-blue-950/80 text-blue-300 border border-blue-800/60 font-bold">
          Type {branchMcb.curve}{branchMcb.ratingA}
        </span>
      </div>

      <div className="flex items-center justify-between text-xs font-sans font-bold text-slate-100 mb-1 gap-2">
        {/* IEC 60617 MCB Symbol */}
        <svg viewBox="0 0 36 18" className="w-9 h-4.5 shrink-0" fill="none" stroke={isTripped ? '#EF4444' : '#3B82F6'} strokeWidth="1.8" strokeLinecap="round">
          <line x1="2" y1="9" x2="11" y2="9" />
          <line x1="9.5" y1="7" x2="13" y2="11" />
          <line x1="13" y1="7" x2="9.5" y2="11" />
          <line x1="11" y1="9" x2={isTripped ? '22' : '25'} y2={isTripped ? '3' : '9'} />
          <line x1="25" y1="9" x2="34" y2="9" />
        </svg>
        <span>IEC 60898-1</span>
        <span className={`text-xs font-mono font-bold ${
          isTripped ? 'text-blue-400' : 'text-slate-400'
        }`}>
          {isTripped ? 'TRIPPED' : 'CLOSED'}
        </span>
      </div>

      {/* Tripping Time */}
      <div className="flex items-center justify-between text-xs font-mono pt-1.5 border-t border-[#1E2538]">
        <span className="text-slate-400">Trip Speed:</span>
        <span className={`font-bold ${isFinite(mcbEval?.tripTimeSec) ? 'text-blue-300' : 'text-slate-500'}`}>
          {isFinite(mcbEval?.tripTimeSec) ? `${(mcbEval.tripTimeSec * 1000).toFixed(0)} ms` : '∞ (Hold)'}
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
