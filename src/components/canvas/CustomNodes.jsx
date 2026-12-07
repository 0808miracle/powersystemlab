import React from 'react';
import { Handle, Position } from '@xyflow/react';
import { Power, Activity, Server, Radio, Zap } from 'lucide-react';
import { useLabStore } from '../../store/useLabStore.js';

export function SourceNode({ data, isConnectable }) {
  const systemVoltageV = useLabStore((s) => s.systemVoltageV) || 400;
  const systemMVAsc = useLabStore((s) => s.systemMVAsc) || 50;
  const sourceXR = useLabStore((s) => s.sourceXR) || 7;
  const gridFreqHz = useLabStore((s) => s.gridFreqHz) || 50;

  return (
    <div className="px-4 py-3 rounded-2xl border border-[#24304A] bg-linear-to-b from-[#151A28] to-[#0E121D] hover:border-[#5B8DEF]/70 min-w-[265px] shadow-2xl">
      <div className="flex items-center justify-between gap-2 mb-2">
        <div>
          <div className="text-sm font-bold text-slate-100 tracking-tight">Grid Incomer (Δ/Y₀)</div>
          <div className="text-[11px] font-mono text-slate-400">IEC 60617 Infinite Bus • {gridFreqHz} Hz</div>
        </div>
        <span className="px-2 py-0.5 rounded-md bg-blue-500/15 border border-blue-500/30 text-[11px] font-mono font-bold text-blue-300">
          X/R {sourceXR}
        </span>
      </div>

      {/* Realistic Substation AC Source + Delta-Wye Transformer + Grounded Neutral + Cu Lug */}
      <div className="my-2 p-2 rounded-xl bg-[#070A11] border border-[#1E273B] shadow-inner">
        <svg viewBox="0 0 240 76" className="w-full h-20 select-none" fill="none">
          <defs>
            <linearGradient id="cuLugSrc" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#B45309" />
              <stop offset="50%" stopColor="#F59E0B" />
              <stop offset="100%" stopColor="#D97706" />
            </linearGradient>
          </defs>
          {/* Substation Frame Grid */}
          <rect x="4" y="4" width="232" height="68" rx="6" fill="#0B101B" stroke="#1E293B" strokeWidth="1" />

          {/* IEC 60617 AC Generator Circle */}
          <circle cx="38" cy="36" r="18" fill="#0F172A" stroke="#38BDF8" strokeWidth="2.2" />
          <path d="M 27 36 C 31 28, 35 28, 38 36 C 41 44, 45 44, 49 36" stroke="#38BDF8" strokeWidth="2.2" strokeLinecap="round" />
          <text x="38" y="64" textAnchor="middle" fill="#64748B" fontSize="8" fontFamily="IBM Plex Mono, monospace">G 3~</text>

          {/* Primary Feed Line */}
          <line x1="56" y1="36" x2="86" y2="36" stroke="#60A5FA" strokeWidth="2.5" />

          {/* Step-Down Transformer Coils + Iron Core */}
          <circle cx="102" cy="36" r="15" stroke="#60A5FA" strokeWidth="2.2" fill="#0B1324" />
          <line x1="119" y1="22" x2="119" y2="50" stroke="#94A3B8" strokeWidth="1.5" />
          <line x1="123" y1="22" x2="123" y2="50" stroke="#94A3B8" strokeWidth="1.5" />
          <circle cx="140" cy="36" r="15" stroke="#F59E0B" strokeWidth="2.2" fill="#171209" />

          {/* Neutral Earth Ground (Y0) */}
          <line x1="140" y1="51" x2="140" y2="60" stroke="#10B981" strokeWidth="1.6" />
          <line x1="132" y1="60" x2="148" y2="60" stroke="#10B981" strokeWidth="1.6" />
          <line x1="135" y1="63.5" x2="145" y2="63.5" stroke="#10B981" strokeWidth="1.4" />
          <line x1="138" y1="67" x2="142" y2="67" stroke="#10B981" strokeWidth="1.2" />

          {/* Secondary Copper Busbar Output + Bolted Termination Lug */}
          <line x1="155" y1="36" x2="210" y2="36" stroke="url(#cuLugSrc)" strokeWidth="5" strokeLinecap="round" />
          <rect x="206" y="27" width="22" height="18" rx="3" fill="url(#cuLugSrc)" stroke="#FBBF24" strokeWidth="1" />
          <circle cx="217" cy="36" r="3" fill="#0B101B" stroke="#FDE68A" strokeWidth="1" />
          <text x="182" y="25" textAnchor="middle" fill="#FBBF24" fontSize="8" fontFamily="IBM Plex Mono, monospace" fontWeight="bold">Cu Bus</text>
        </svg>
      </div>

      <div className="flex justify-between items-center text-sm font-mono bg-[#070A11] px-3 py-2 rounded-lg border border-[#1E273B]">
        <span className="text-slate-200 font-bold">{systemVoltageV >= 1000 ? `${systemVoltageV / 1000} kV` : `${systemVoltageV} V L-L`}</span>
        <span className="text-blue-400 font-bold">{systemMVAsc} MVAsc</span>
      </div>
      <Handle type="source" position={Position.Right} isConnectable={isConnectable} className="w-3.5 h-3.5 bg-[#F59E0B] border-2 border-[#080A0F]" />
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
        <div className="flex items-center gap-2">
          {/* IEC 60617 Circuit Breaker Symbol (S00242) */}
          <div className={`w-7 h-7 rounded-lg border flex items-center justify-center shrink-0 ${isClosed ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400' : 'bg-amber-500/10 border-amber-500/30 text-amber-400'}`}>
            <svg viewBox="0 0 32 24" className="w-6 h-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <line x1="2" y1="12" x2="10" y2="12" />
              <line x1="22" y1="12" x2="30" y2="12" />
              {/* Cross (x) at fixed contact per IEC 60617 CB */}
              <line x1="8.5" y1="9.5" x2="12.5" y2="14.5" />
              <line x1="12.5" y1="9.5" x2="8.5" y2="14.5" />
              {/* Moving blade */}
              <line x1="10.5" y1="12" x2={isClosed ? '22' : '20'} y2={isClosed ? '12' : '4'} />
            </svg>
          </div>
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
  const systemVoltageV = useLabStore((s) => s.systemVoltageV) || 400;
  const triggerFault = useLabStore((s) => s.triggerFault);
  const fuseState = useLabStore((s) => s.fuseState);
  const isSimulating = useLabStore((s) => s.isSimulating);

  const isDeEnergized = fuseState === 'CLEARED';
  const activeKw = isDeEnergized
    ? '0.0'
    : ((Math.sqrt(3) * systemVoltageV * loadCurrentA * 0.9) / 1000).toFixed(1);

  return (
    <div className={`px-4 py-3 rounded-2xl border transition-all min-w-[265px] shadow-2xl ${
      isDeEnergized ? 'border-slate-800 bg-[#0d0f15] opacity-75' : 'border-[#24304A] bg-linear-to-b from-[#151A28] to-[#0E121D]'
    }`}>
      <Handle type="target" position={Position.Left} isConnectable={isConnectable} className="w-3.5 h-3.5 bg-[#3B82F6] border-2 border-[#080A0F]" />

      <div className="flex items-center justify-between gap-2 mb-2">
        <div>
          <div className="text-sm font-bold text-slate-100 tracking-tight">{data.label || 'Feeder Load'}</div>
          <div className="text-[11px] font-mono text-slate-400">3-Phase • cos φ = 0.90</div>
        </div>
        <span className={`px-2 py-0.5 rounded-md text-[11px] font-mono font-bold border ${
          isDeEnergized
            ? 'bg-slate-900 text-slate-400 border-slate-700'
            : 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
        }`}>
          {activeKw} kW
        </span>
      </div>

      {/* Realistic XLPE Cable Gland + Copper Lug + 3-Phase Industrial Motor / Feeder Load */}
      <div className="my-2 p-2 rounded-xl bg-[#070A11] border border-[#1E273B] shadow-inner">
        <svg viewBox="0 0 240 76" className="w-full h-20 select-none" fill="none">
          <rect x="4" y="4" width="232" height="68" rx="6" fill="#0B101B" stroke="#1E293B" strokeWidth="1" />

          {/* XLPE Cable Gland & Copper Termination Lug */}
          <rect x="12" y="27" width="22" height="18" rx="3" fill={isDeEnergized ? '#334155' : '#D97706'} stroke={isDeEnergized ? '#475569' : '#FBBF24'} strokeWidth="1" />
          <circle cx="23" cy="36" r="3" fill="#0B101B" stroke="#94A3B8" strokeWidth="1" />
          <line x1="34" y1="36" x2="74" y2="36" stroke={isDeEnergized ? '#475569' : '#3B82F6'} strokeWidth="4.5" strokeLinecap="round" />

          {/* 3-Phase Motor / Load Enclosure */}
          <rect x="74" y="14" width="84" height="44" rx="8" fill="#0F172A" stroke={isDeEnergized ? '#334155' : '#3B82F6'} strokeWidth="2" />
          {/* Cooling Fins */}
          {[22, 30, 38, 46].map((y) => (
            <line key={y} x1="80" y1={y} x2="94" y2={y} stroke="#1E293B" strokeWidth="2" strokeLinecap="round" />
          ))}
          {/* IEC 60617 3~ Motor Circle */}
          <circle cx="122" cy="36" r="15" fill="#090D16" stroke={isDeEnergized ? '#475569' : '#38BDF8'} strokeWidth="2" />
          <text x="122" y="39" textAnchor="middle" fill={isDeEnergized ? '#64748B' : '#38BDF8'} fontSize="11" fontFamily="IBM Plex Mono, monospace" fontWeight="bold">M3~</text>

          {/* Chassis Earth Ground */}
          <line x1="158" y1="36" x2="178" y2="36" stroke="#10B981" strokeWidth="1.6" />
          <line x1="178" y1="36" x2="178" y2="54" stroke="#10B981" strokeWidth="1.6" />
          <line x1="170" y1="54" x2="186" y2="54" stroke="#10B981" strokeWidth="1.6" />
          <line x1="173" y1="57.5" x2="183" y2="57.5" stroke="#10B981" strokeWidth="1.4" />
          <line x1="176" y1="61" x2="180" y2="61" stroke="#10B981" strokeWidth="1.2" />

          {/* Status Lamp */}
          <circle cx="208" cy="30" r="6" fill={isDeEnergized ? '#1E293B' : '#10B981'} stroke="#334155" strokeWidth="1.2" />
          <text x="208" y="50" textAnchor="middle" fill={isDeEnergized ? '#64748B' : '#34D399'} fontSize="8" fontFamily="IBM Plex Mono, monospace" fontWeight="bold">
            {isDeEnergized ? '0V OFF' : 'LIVE'}
          </text>
        </svg>
      </div>

      <div className="flex justify-between items-center text-sm font-mono bg-[#070A11] px-3 py-2 rounded-lg border border-[#1E273B]">
        <span className="text-slate-400">Load I:</span>
        <span className={isDeEnergized ? 'text-slate-500 font-bold' : 'text-emerald-400 font-bold'}>
          {isDeEnergized ? '0.0 A (Isolated)' : `${loadCurrentA} A RMS`}
        </span>
      </div>
    </div>
  );
}
