import React, { useState } from 'react';
import { useCableStore } from '../../store/useCableStore.js';
import { calculateCableSizing } from '../../core/cable/sizing.js';
import { BarChart3, AlertTriangle, CheckCircle2, TrendingUp, Sparkles } from 'lucide-react';

export default function CableVdBarChart() {
  const lengthM = useCableStore((s) => s.lengthM);
  const setLengthM = useCableStore((s) => s.setLengthM);
  const areaSqmm = useCableStore((s) => s.areaSqmm);
  const currentA = useCableStore((s) => s.currentA);
  const voltageV = useCableStore((s) => s.voltageV);
  const systemType = useCableStore((s) => s.systemType);
  const isBunched = useCableStore((s) => s.isBunched);
  const powerFactor = useCableStore((s) => s.powerFactor);
  const rho = useCableStore((s) => s.rho);

  const [unitMode, setUnitMode] = useState('percent'); // 'percent' (%Vd) or 'volts' (Vd in Volts)

  // Calculate standard step bars: 10m, 20m, 30m, 40m, 50m, 60m, 70m, 80m, 90m, 100m, 110m, 120m
  const standardSteps = [10, 20, 30, 40, 50, 60, 70, 80, 90, 100, 110, 120];
  
  // Calculate current live point
  const currentResult = calculateCableSizing({
    currentA,
    lengthM,
    areaSqmm,
    voltageV,
    powerFactor,
    systemType,
    rho,
    isBunched
  });

  const barData = standardSteps.map((l) => {
    const res = calculateCableSizing({
      currentA,
      lengthM: l,
      areaSqmm,
      voltageV,
      powerFactor,
      systemType,
      rho,
      isBunched
    });
    return {
      length: l,
      vdVolts: res.vdVolts,
      percentVd: res.percentVd,
      isExceeded: res.isVdExceeded3Percent,
      isExactMatch: l === lengthM
    };
  });

  // Determine max scale for Y-axis
  const maxPercent = Math.max(6, ...barData.map((d) => d.percentVd), currentResult.percentVd);
  const maxVolts = Math.max(15, ...barData.map((d) => d.vdVolts), currentResult.vdVolts);
  const maxY = unitMode === 'percent' ? Math.ceil(maxPercent * 1.15) : Math.ceil(maxVolts * 1.15);

  const thresholdValue = unitMode === 'percent' ? 3.0 : (3.0 / 100) * voltageV;
  const thresholdYPercent = (thresholdValue / maxY) * 100;

  return (
    <div className="flex flex-col h-full bg-[#0a0d14] rounded-2xl border border-[#1e2538] p-3.5 sm:p-4 text-white select-none space-y-3">
      {/* Chart Header & Controls */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#1e2538] pb-3">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-xl bg-blue-950/80 border border-blue-800/60 text-blue-400">
            <BarChart3 className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-xs sm:text-sm font-bold text-slate-100 flex items-center gap-1.5">
              Voltage Drop vs Cable Length
              <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-blue-950 text-blue-300 border border-blue-800">
                {areaSqmm} mm² @ {currentA}A
              </span>
            </h3>
            <p className="text-[11px] text-slate-400">
              Live proportional voltage drop scaling as route length increases
            </p>
          </div>
        </div>

        {/* Unit Mode Selector */}
        <div className="flex items-center bg-[#121622] rounded-xl p-1 border border-[#1e2538]">
          <button
            type="button"
            onClick={() => setUnitMode('percent')}
            className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold transition-all cursor-pointer ${
              unitMode === 'percent'
                ? 'bg-blue-600 text-white shadow-md'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            % Vd (IEC 3%)
          </button>
          <button
            type="button"
            onClick={() => setUnitMode('volts')}
            className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold transition-all cursor-pointer ${
              unitMode === 'volts'
                ? 'bg-blue-600 text-white shadow-md'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Vd (Volts)
          </button>
        </div>
      </div>

      {/* Live Status Callout Pill */}
      <div className={`p-2.5 rounded-xl border flex items-center justify-between text-xs font-mono transition-all ${
        currentResult.isVdExceeded3Percent
          ? 'bg-red-950/70 border-red-500/80 text-red-200 animate-pulse'
          : 'bg-emerald-950/50 border-emerald-500/60 text-emerald-200'
      }`}>
        <div className="flex items-center gap-2">
          {currentResult.isVdExceeded3Percent ? (
            <AlertTriangle className="w-4 h-4 text-red-400 shrink-0" />
          ) : (
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          )}
          <span>
            Current Active Length: <strong className="text-white">{lengthM}m</strong> &rarr;{' '}
            <strong className={currentResult.isVdExceeded3Percent ? 'text-red-300' : 'text-emerald-300'}>
              {currentResult.percentVd.toFixed(2)}% ({currentResult.vdVolts.toFixed(2)} V)
            </strong>
          </span>
        </div>
        <span className={`px-2 py-0.5 rounded-md font-bold text-[10px] ${
          currentResult.isVdExceeded3Percent ? 'bg-red-600 text-white' : 'bg-emerald-600 text-white'
        }`}>
          {currentResult.isVdExceeded3Percent ? 'FAIL (> 3%)' : 'PASS (≤ 3%)'}
        </span>
      </div>

      {/* Interactive Bar Chart Canvas Area */}
      <div className="relative flex-1 min-h-[220px] sm:min-h-[260px] bg-[#0c101a] rounded-xl border border-[#1e2538] p-3 flex flex-col justify-end pt-8">
        {/* IEC 3% Limit Reference Line */}
        <div 
          className="absolute left-8 right-3 border-b-2 border-dashed border-red-500 z-10 pointer-events-none transition-all duration-300 flex items-center justify-end"
          style={{ bottom: `${Math.min(94, Math.max(6, thresholdYPercent))}%` }}
        >
          <span className="bg-red-950/90 text-red-300 border border-red-600/80 px-2 py-0.5 rounded text-[10px] font-mono font-bold shadow-md -translate-y-1/2">
            IEC 60364-5-52 Limit: {unitMode === 'percent' ? '3.00%' : `${thresholdValue.toFixed(1)}V`}
          </span>
        </div>

        {/* Y Axis Grid Lines */}
        <div className="absolute inset-x-8 top-6 bottom-8 pointer-events-none flex flex-col justify-between opacity-15">
          <div className="border-b border-slate-500 w-full" />
          <div className="border-b border-slate-500 w-full" />
          <div className="border-b border-slate-500 w-full" />
          <div className="border-b border-slate-500 w-full" />
        </div>

        {/* Dynamic Bar Columns */}
        <div className="flex items-end justify-between gap-1.5 sm:gap-2 h-full z-0 pl-7 pr-2">
          {barData.map((item) => {
            const val = unitMode === 'percent' ? item.percentVd : item.vdVolts;
            const barHeightPercent = Math.min(96, Math.max(4, (val / maxY) * 100));
            const isCurrentLength = Math.abs(lengthM - item.length) <= 4;
            const isRed = item.percentVd > 3.0;

            return (
              <div
                key={item.length}
                onClick={() => setLengthM(item.length)}
                className="flex-1 flex flex-col items-center h-full justify-end group cursor-pointer"
              >
                {/* Value Label on Top of Bar */}
                <span className={`text-[9px] sm:text-[10px] font-mono font-bold mb-1 transition-all ${
                  isCurrentLength
                    ? 'text-yellow-300 scale-110'
                    : isRed
                    ? 'text-red-400 group-hover:text-red-300'
                    : 'text-slate-400 group-hover:text-cyan-300'
                }`}>
                  {unitMode === 'percent' ? `${item.percentVd.toFixed(1)}%` : `${item.vdVolts.toFixed(1)}V`}
                </span>

                {/* Vertical Bar */}
                <div 
                  className={`w-full max-w-[28px] rounded-t-lg transition-all duration-300 relative ${
                    isCurrentLength
                      ? isRed 
                        ? 'bg-gradient-to-t from-red-600 via-rose-500 to-amber-400 ring-2 ring-yellow-400 shadow-lg shadow-red-900/50'
                        : 'bg-gradient-to-t from-blue-600 via-cyan-500 to-emerald-400 ring-2 ring-yellow-400 shadow-lg shadow-cyan-900/50'
                      : isRed
                      ? 'bg-gradient-to-t from-red-950 to-red-600/80 hover:brightness-125'
                      : 'bg-gradient-to-t from-slate-800 to-blue-600/80 hover:brightness-125'
                  }`}
                  style={{ height: `${barHeightPercent}%` }}
                >
                  {/* Current Active indicator dot */}
                  {isCurrentLength && (
                    <div className="absolute -top-2 left-1/2 -translate-x-1/2 w-2.5 h-2.5 rounded-full bg-yellow-400 ring-2 ring-black shadow animate-bounce" />
                  )}
                </div>

                {/* X Axis Label */}
                <span className={`text-[9px] sm:text-[10px] font-mono mt-1.5 transition-colors ${
                  isCurrentLength ? 'text-yellow-400 font-extrabold' : 'text-slate-500 group-hover:text-slate-300'
                }`}>
                  {item.length}m
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Bottom Chart Footer Legend */}
      <div className="flex flex-wrap items-center justify-between text-[11px] text-slate-400 font-mono pt-1">
        <div className="flex items-center gap-3">
          <span className="flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-sm bg-blue-500" /> &le; 3% Compliant
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-sm bg-red-500" /> &gt; 3% Over Limit
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-full bg-yellow-400" /> Active Slider ({lengthM}m)
          </span>
        </div>
        <span className="text-slate-500 hidden sm:inline">Click any bar to instantly set length</span>
      </div>
    </div>
  );
}
