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
        className="w-3 h-3 bg-[#5B8DEF] border-2 border-[#080A0F]" 
      />

      <div className="flex items-center gap-2 mb-1.5">
        <div className={`w-6 h-6 rounded-lg flex items-center justify-center border ${
          isPowerLost 
            ? 'bg-slate-800/40 border-slate-700 text-slate-500' 
            : 'bg-emerald-500/20 border-emerald-500/40 text-emerald-400'
        }`}>
          <Power className="w-3.5 h-3.5" />
        </div>
        <div>
          <span className="text-[10px] font-mono text-slate-400 block leading-tight">LOAD</span>
          <span className="text-xs font-bold text-slate-100 font-sans">Consumer Circuit</span>
        </div>
      </div>

      <div className="flex items-center justify-between text-[10px] font-mono pt-1.5 border-t border-[#1E2538]">
        <span className="text-slate-400">Status:</span>
        <span className={`font-bold ${isPowerLost ? 'text-red-400' : 'text-emerald-400'}`}>
          {isPowerLost ? 'BLACKOUT (0A)' : `${loadCurrentA}A ACTIVE`}
        </span>
      </div>
    </div>
  );
}
