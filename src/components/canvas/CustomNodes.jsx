import React from 'react';
import { Handle, Position } from '@xyflow/react';
import { Power, Activity, Server, Radio, Zap } from 'lucide-react';
import { useLabStore } from '../../store/useLabStore.js';

export function SourceNode({ data, isConnectable }) {
  const voltageKV = useLabStore((s) => s.voltageKV);
  const systemMVAsc = useLabStore((s) => s.systemMVAsc);

  return (
    <div className="px-4 py-3 rounded-xl border border-[#1E2538] bg-[#12151E] hover:border-[#5B8DEF]/60 min-w-[180px] shadow-lg">
      <div className="flex items-center gap-2 mb-2">
        <div className="p-1.5 rounded-lg bg-blue-500/10 text-blue-400">
          <Server className="w-4 h-4" />
        </div>
        <div>
          <div className="text-xs font-bold text-slate-200">Grid Source</div>
          <div className="text-[10px] text-slate-400">Infinite Bus Model</div>
        </div>
      </div>
      <div className="flex justify-between items-center text-xs font-mono bg-[#0a0d14] p-2 rounded border border-[#1e2538]">
        <span className="text-slate-400">{voltageKV >= 1 ? `${voltageKV} kV` : `${voltageKV * 1000} V`}</span>
        <span className="text-blue-400 font-semibold">{systemMVAsc} MVAsc</span>
      </div>
      <Handle type="source" position={Position.Right} isConnectable={isConnectable} className="w-3 h-3 bg-[#5B8DEF] border-2 border-[#080A0F]" />
    </div>
  );
}

export function BreakerNode({ data, isConnectable }) {
  const breakerState = useLabStore((s) => s.breakerState);
  const upstreamBreakerRatingA = useLabStore((s) => s.upstreamBreakerRatingA);
  const toggleBreaker = useLabStore((s) => s.toggleBreaker);

  const isClosed = breakerState === 'CLOSED';

  return (
    <div className={`px-4 py-3 rounded-xl border transition-all min-w-[180px] shadow-lg ${
      isClosed ? 'border-[#1E2538] bg-[#12151E]' : 'border-amber-500/80 bg-[#1e1712]'
    }`}>
      <Handle type="target" position={Position.Left} isConnectable={isConnectable} className="w-3 h-3 bg-[#5B8DEF] border-2 border-[#080A0F]" />
      
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-1.5">
          <Power className={`w-4 h-4 ${isClosed ? 'text-emerald-400' : 'text-amber-400'}`} />
          <span className="text-xs font-bold text-slate-200">{data.label || 'Breaker 52'}</span>
        </div>
        <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-800 text-slate-300">
          {upstreamBreakerRatingA}A
        </span>
      </div>

      <button
        onClick={toggleBreaker}
        className={`w-full py-1.5 px-2 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer transition-all border ${
          isClosed 
            ? 'bg-emerald-950/60 hover:bg-emerald-900/80 text-emerald-300 border-emerald-800/50' 
            : 'bg-amber-950/60 hover:bg-amber-900/80 text-amber-300 border-amber-800/50'
        }`}
      >
        <span className={`w-2 h-2 rounded-full ${isClosed ? 'bg-emerald-400' : 'bg-amber-400'}`} />
        {isClosed ? 'CLOSED (Normal)' : 'TRIPPED (Open)'}
      </button>

      <Handle type="source" position={Position.Right} isConnectable={isConnectable} className="w-3 h-3 bg-[#5B8DEF] border-2 border-[#080A0F]" />
    </div>
  );
}

export function BusNode({ data, isConnectable }) {
  const voltageKV = useLabStore((s) => s.voltageKV);

  return (
    <div className="px-3 py-2.5 rounded-lg border border-[#2B354F] bg-[#10141f] min-w-[150px] shadow-md">
      <Handle type="target" position={Position.Left} isConnectable={isConnectable} className="w-3 h-3 bg-[#5B8DEF] border-2 border-[#080A0F]" />
      
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1">
          <div className="w-1.5 h-6 bg-[#5B8DEF] rounded-full" />
          <span className="text-xs font-bold text-slate-300">{data.label || 'Bus'}</span>
        </div>
        <div className="text-[11px] font-mono text-emerald-400">
          {data.vMagPu ? `${data.vMagPu} pu` : '1.00 pu'}
        </div>
      </div>

      <Handle type="source" position={Position.Right} isConnectable={isConnectable} className="w-3 h-3 bg-[#5B8DEF] border-2 border-[#080A0F]" />
    </div>
  );
}

export function LoadNode({ data, isConnectable }) {
  const loadCurrentA = useLabStore((s) => s.loadCurrentA);
  const triggerFault = useLabStore((s) => s.triggerFault);
  const fuseState = useLabStore((s) => s.fuseState);

  const isDeEnergized = fuseState === 'CLEARED';

  return (
    <div className={`px-4 py-3 rounded-xl border transition-all min-w-[180px] shadow-lg ${
      isDeEnergized ? 'border-slate-800 bg-[#0d0f15] opacity-60' : 'border-[#1E2538] bg-[#12151E]'
    }`}>
      <Handle type="target" position={Position.Left} isConnectable={isConnectable} className="w-3 h-3 bg-[#5B8DEF] border-2 border-[#080A0F]" />
      
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-1.5">
          <Activity className={`w-4 h-4 ${isDeEnergized ? 'text-slate-500' : 'text-blue-400'}`} />
          <span className="text-xs font-bold text-slate-200">{data.label || 'Load'}</span>
        </div>
        <span className="text-[10px] font-mono text-slate-400">{data.pKW || 28} kW</span>
      </div>

      <div className="flex justify-between items-center text-xs font-mono bg-[#0a0d14] p-1.5 rounded mb-2 border border-[#1e2538]">
        <span className="text-slate-400">Current:</span>
        <span className={isDeEnergized ? 'text-slate-500' : 'text-emerald-400'}>
          {isDeEnergized ? '0.0 A' : `${loadCurrentA} A`}
        </span>
      </div>

      <button
        onClick={triggerFault}
        className="w-full py-1.5 px-2 bg-red-950/70 hover:bg-red-900 text-red-200 text-xs font-medium rounded border border-red-800/40 flex items-center justify-center gap-1.5 cursor-pointer active:scale-95 transition-all"
      >
        <Zap className="w-3.5 h-3.5 text-red-400" /> Apply Terminal Fault
      </button>
    </div>
  );
}
