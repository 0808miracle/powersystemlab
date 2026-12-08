import React from 'react';
import { Handle, Position } from '@xyflow/react';
import { Activity, Power, Zap } from 'lucide-react';
import { useSelectivityStore } from '../../store/useSelectivityStore.js';

export default function SeriesLoadNode({ data, isConnectable }) {
  const deviceStates = useSelectivityStore((s) => s.deviceStates);
  const isFaultActive = useSelectivityStore((s) => s.isFaultActive);
  const faultLocation = useSelectivityStore((s) => s.faultLocation);
  const loadCurrentA = useSelectivityStore((s) => s.loadCurrentA);

  const isPowerLost = deviceStates.fuse === 'BLOWN' || deviceStates.mccb === 'TRIPPED' || deviceStates.mcb === 'TRIPPED';

  return (
    <div 
      className={`relative px-4 py-3 rounded-2xl border transition-all duration-300 shadow-xl min-w-[150px] select-none ${
        isPowerLost
          ? 'bg-[#151821] border-[#222838] opacity-75'
          : 'bg-[#12151E] border-[#1E2538]'
      }`}
    >
      <Handle 
        type="target" 
        position={Position.Left} 
        isConnectable={isConnectable} 
        className="!w-3.5 !h-6 !rounded-sm !bg-amber-600 !border-2 !border-slate-400" 
      />

      <div className="flex items-center gap-2 mb-1.5">
        {/* IEC 60617 Feeder Load Symbol */}
        <div className={`w-8 h-7 rounded-lg flex items-center justify-center border shrink-0 ${
          isPowerLost 
            ? 'bg-slate-800/40 border-slate-700 text-slate-500' 
            : 'bg-emerald-500/15 border-emerald-500/40 text-emerald-400'
        }`}>
          <svg viewBox="0 0 28 20" className="w-6 h-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <line x1="2" y1="10" x2="9" y2="10" />
            <rect x="9" y="5" width="10" height="10" rx="1.2" />
            <path d="M 19 10 H 26 M 23 7 L 26 10 L 23 13" />
          </svg>
        </div>
        <div>
          <span className="text-xs font-mono text-slate-400 block leading-tight">IEC 60617 LOAD</span>
          <span className="text-xs font-bold text-slate-100 font-sans">Consumer Circuit</span>
        </div>
      </div>

      <div className="flex items-center justify-between text-xs font-mono pt-1.5 border-t border-[#1E2538]">
        <span className="text-slate-400">Status:</span>
        <span className={`font-bold ${isPowerLost ? 'text-red-400' : 'text-emerald-400'}`}>
          {isPowerLost ? 'BLACKOUT (0A)' : `${loadCurrentA}A ACTIVE`}
        </span>
      </div>
    </div>
  );
}
