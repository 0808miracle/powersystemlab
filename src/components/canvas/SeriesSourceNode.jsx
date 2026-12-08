import React from 'react';
import { Handle, Position } from '@xyflow/react';
import { Zap, ShieldCheck } from 'lucide-react';
import { useSelectivityStore } from '../../store/useSelectivityStore.js';

export default function SeriesSourceNode({ data, isConnectable }) {
  const systemVoltageV = useSelectivityStore((s) => s.systemVoltageV);
  const isFaultActive = useSelectivityStore((s) => s.isFaultActive);
  const deviceStates = useSelectivityStore((s) => s.deviceStates);

  const isMainFuseBlown = deviceStates.fuse === 'BLOWN';

  return (
    <div className="relative px-3.5 py-3 rounded-2xl border transition-all duration-300 shadow-xl bg-[#12151E] border-[#1E2538] min-w-[150px] select-none">
      <div className="flex items-center gap-2 mb-1.5">
        {/* IEC 60617 S00208 AC Grid Source Symbol */}
        <div className="w-8 h-7 rounded-lg bg-blue-500/15 border border-blue-500/40 flex items-center justify-center shrink-0">
          <svg viewBox="0 0 28 20" className="w-6 h-4 text-[#5B8DEF]" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
            <circle cx="11" cy="10" r="7.5" />
            <path d="M 7 10 C 9 6.5, 11 6.5, 11 10 C 11 13.5, 13 13.5, 15 10" />
            <line x1="18.5" y1="10" x2="26" y2="10" />
          </svg>
        </div>
        <div>
          <span className="text-xs font-mono text-slate-400 block leading-tight">IEC 60617 SOURCE</span>
          <span className="text-xs font-bold text-slate-100 font-sans">Main Grid Supply</span>
        </div>
      </div>

      <div className="flex items-center justify-between text-xs font-mono mt-2 pt-1.5 border-t border-[#1E2538]">
        <span className="text-slate-400">Voltage:</span>
        <span className="text-blue-400 font-bold">{systemVoltageV} V 3~</span>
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
