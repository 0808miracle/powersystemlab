import React from 'react';
import { useSelectivityStore } from '../../store/useSelectivityStore.js';
import { 
  CheckCircle2, 
  AlertTriangle, 
  ShieldAlert, 
  Clock, 
  ArrowRight, 
  ArrowDown, 
  Sparkles,
  Zap
} from 'lucide-react';

export default function SelectivityTimelineChart() {
  const evaluation = useSelectivityStore((s) => s.evaluation);
  const faultCurrentA = useSelectivityStore((s) => s.faultCurrentA);
  const faultLocation = useSelectivityStore((s) => s.faultLocation);

  if (!evaluation) return null;

  const {
    devices,
    trippingDevices,
    fastestDevice,
    ctiMccbMcb,
    ctiFuseMccb,
    isSelective,
    verdictSeverity
  } = evaluation;

  // Max time for scaling the horizontal bar
  const validTimes = devices.filter(d => isFinite(d.tripTimeSec)).map(d => d.tripTimeSec);
  const maxTime = validTimes.length > 0 ? Math.max(...validTimes, 0.5) : 2.0;

  return (
    <div className="flex flex-col h-full space-y-4">
      {/* 1. Header Summary Card */}
      <div className={`p-4 rounded-2xl border transition-all shadow-lg ${
        isSelective
          ? 'bg-[#0b1713] border-emerald-700/80 shadow-emerald-950/40'
          : 'bg-[#1a0f12] border-red-700/80 shadow-red-950/40'
      }`}>
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            {isSelective ? (
              <CheckCircle2 className="w-5 h-5 text-emerald-400" />
            ) : (
              <ShieldAlert className="w-5 h-5 text-red-400 animate-pulse" />
            )}
            <h4 className="text-xs font-bold font-mono uppercase tracking-wider text-slate-100">
              Trip Sequence & Timing @ {faultCurrentA}A
            </h4>
          </div>

          <span className={`text-[11px] font-bold font-mono px-2.5 py-1 rounded-lg border ${
            isSelective
              ? 'bg-emerald-950 text-emerald-400 border-emerald-800'
              : 'bg-red-950 text-red-400 border-red-800'
          }`}>
            {isSelective ? '✓ SELECTIVE' : '⚠ MISCOORDINATED'}
          </span>
        </div>

        <p className="text-xs text-slate-300 font-sans leading-relaxed">
          {evaluation.verdictMessage}
        </p>
      </div>

      {/* 2. DESKTOP TIMELINE (Horizontal Progressive Bars) */}
      <div className="hidden md:flex flex-col bg-[#0a0d14] rounded-2xl border border-[#1E2538] p-4 shadow-lg space-y-4">
        <div className="flex items-center justify-between border-b border-[#1E2538] pb-2">
          <span className="text-[11px] font-mono font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-[#5B8DEF]" />
            Series Operating Timeline ($t_{'{trip}'}$)
          </span>
          <span className="text-[10px] font-mono text-slate-500">Grading Margin CTI &ge; 0.25s</span>
        </div>

        <div className="space-y-4 font-mono text-xs">
          {devices.map((device, idx) => {
            const isFiniteTime = isFinite(device.tripTimeSec);
            const timeSec = isFiniteTime ? device.tripTimeSec : null;
            const timeMs = isFiniteTime ? (timeSec * 1000).toFixed(0) : '∞';
            const isDeviceFastest = fastestDevice?.id === device.id;
            const barWidthPercent = isFiniteTime 
              ? Math.min(100, Math.max(12, (timeSec / maxTime) * 100))
              : 0;

            return (
              <div key={device.id} className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span 
                      className="w-2.5 h-2.5 rounded-full" 
                      style={{ backgroundColor: device.color }} 
                    />
                    <span className="font-bold text-slate-200">{device.name}</span>
                    <span className="text-[10px] text-slate-500">({device.standard})</span>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className={`font-bold px-2 py-0.5 rounded text-[11px] ${
                      isDeviceFastest
                        ? 'bg-emerald-950 text-emerald-300 border border-emerald-700'
                        : isFiniteTime
                        ? 'bg-[#12151E] text-slate-300 border border-[#1E2538]'
                        : 'bg-[#12151E] text-slate-500 border border-[#1E2538]'
                    }`}>
                      {isFiniteTime ? `${timeSec.toFixed(3)} s (${timeMs} ms)` : 'Hold (No Trip)'}
                    </span>
                    {isDeviceFastest && (
                      <span className="text-[9px] font-bold uppercase tracking-wider text-emerald-400 bg-emerald-950/80 px-1.5 py-0.5 rounded border border-emerald-800">
                        1st To Clear
                      </span>
                    )}
                  </div>
                </div>

                {/* Progress bar container */}
                <div className="w-full h-4 bg-[#12151E] rounded-lg border border-[#1E2538] overflow-hidden relative">
                  {isFiniteTime ? (
                    <div
                      className="h-full rounded-md transition-all duration-500 flex items-center justify-end px-2"
                      style={{
                        width: `${barWidthPercent}%`,
                        backgroundColor: device.color,
                        boxShadow: `0 0 10px ${device.color}50`
                      }}
                    >
                      <span className="text-[9px] font-bold text-slate-900 drop-shadow">
                        {timeSec.toFixed(3)}s
                      </span>
                    </div>
                  ) : (
                    <div className="h-full flex items-center px-3 text-[10px] text-slate-500 italic">
                      Continuous Hold (Current below pickup)
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* CTI Margin Evaluation Box */}
        <div className="grid grid-cols-2 gap-2 pt-2 border-t border-[#1E2538] text-[11px] font-mono">
          <div className="p-2.5 rounded-xl bg-[#12151E] border border-[#1E2538]">
            <div className="text-slate-400 text-[10px]">MCCB vs MCB Margin (CTI):</div>
            <div className={`font-bold text-sm ${
              ctiMccbMcb !== null && ctiMccbMcb >= 0.25 ? 'text-emerald-400' : 'text-red-400'
            }`}>
              {ctiMccbMcb !== null ? `+${ctiMccbMcb.toFixed(3)} s` : 'N/A'}
            </div>
            <span className="text-[9px] text-slate-500">Threshold: &ge; 0.25s</span>
          </div>

          <div className="p-2.5 rounded-xl bg-[#12151E] border border-[#1E2538]">
            <div className="text-slate-400 text-[10px]">Fuse vs MCCB Margin (CTI):</div>
            <div className={`font-bold text-sm ${
              ctiFuseMccb !== null && ctiFuseMccb >= 0.25 ? 'text-emerald-400' : 'text-red-400'
            }`}>
              {ctiFuseMccb !== null ? `+${ctiFuseMccb.toFixed(3)} s` : 'N/A'}
            </div>
            <span className="text-[9px] text-slate-500">Threshold: &ge; 0.25s</span>
          </div>
        </div>
      </div>

      {/* 3. MOBILE VERTICAL LIST (Optimized for Readability) */}
      <div className="flex md:hidden flex-col bg-[#0a0d14] rounded-2xl border border-[#1E2538] p-3.5 shadow-lg space-y-3 font-mono">
        <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5 pb-2 border-b border-[#1E2538]">
          <Clock className="w-3.5 h-3.5 text-[#5B8DEF]" />
          Trip Sequence Sequence
        </span>

        <div className="space-y-2">
          {devices.map((d, index) => {
            const isFiniteTime = isFinite(d.tripTimeSec);
            const isFirst = fastestDevice?.id === d.id;
            return (
              <div 
                key={d.id}
                className={`p-3 rounded-xl border flex items-center justify-between ${
                  isFirst 
                    ? 'bg-emerald-950/40 border-emerald-600/80 ring-1 ring-emerald-500/40' 
                    : 'bg-[#12151E] border-[#1E2538]'
                }`}
              >
                <div>
                  <div className="flex items-center gap-1.5 mb-0.5">
                    <span className="w-2 h-2 rounded-full" style={{ backgroundColor: d.color }} />
                    <span className="text-xs font-bold text-slate-100">{d.shortName}</span>
                  </div>
                  <span className="text-[10px] text-slate-400">{d.standard}</span>
                </div>

                <div className="text-right">
                  <div className={`text-xs font-bold ${isFirst ? 'text-emerald-400' : isFiniteTime ? 'text-slate-300' : 'text-slate-500'}`}>
                    {isFiniteTime ? `${d.tripTimeSec.toFixed(3)}s` : '∞ (Hold)'}
                  </div>
                  {isFirst && (
                    <span className="text-[9px] font-bold text-emerald-400 uppercase">
                      ✓ Trips 1st
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Mobile CTI */}
        <div className="p-2.5 rounded-xl bg-[#12151E] border border-[#1E2538] text-[10px] space-y-1">
          <div className="flex justify-between">
            <span className="text-slate-400">MCCB-MCB Grading Margin:</span>
            <span className={ctiMccbMcb >= 0.25 ? 'text-emerald-400 font-bold' : 'text-red-400 font-bold'}>
              {ctiMccbMcb !== null ? `${ctiMccbMcb.toFixed(3)}s` : 'N/A'}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-400">Fuse-MCCB Grading Margin:</span>
            <span className={ctiFuseMccb >= 0.25 ? 'text-emerald-400 font-bold' : 'text-red-400 font-bold'}>
              {ctiFuseMccb !== null ? `${ctiFuseMccb.toFixed(3)}s` : 'N/A'}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
