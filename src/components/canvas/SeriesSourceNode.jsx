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
        <div className="w-6 h-6 rounded-lg bg-blue-500/20 border border-blue-500/40 flex items-center justify-center">
          <Zap className="w-3.5 h-3.5 text-[#5B8DEF]" />
        </div>
        <div>
          <span className="text-[10px] font-mono text-slate-400 block leading-tight">SOURCE</span>
          <span className="text-xs font-bold text-slate-100 font-sans">Main Grid Supply</span>
        </div>
      </div>

      <div className="flex items-center justify-between text-[10px] font-mono mt-2 pt-1.5 border-t border-[#1E2538]">
        <span className="text-slate-400">Voltage:</span>
        <span className="text-blue-400 font-bold">{systemVoltageV} V 3~</span>
      </div>

      <Handle 
        type="source" 
        position={Position.Right} 
        isConnectable={isConnectable} 
        className="w-3 h-3 bg-[#5B8DEF] border-2 border-[#080A0F]" 
      />
    </div>
  );
}
