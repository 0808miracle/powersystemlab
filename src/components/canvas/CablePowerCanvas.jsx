import React, { useMemo } from 'react';
import { useCableStore } from '../../store/useCableStore.js';
import { useThemeStore } from '../../store/useThemeStore.js';
import { calculateCableSizing } from '../../core/cable/sizing.js';
import { 
  Zap, 
  Layers, 
  Flame, 
  CheckCircle2, 
  AlertTriangle, 
  ShieldCheck, 
  ArrowRight,
  TrendingDown,
  Gauge
} from 'lucide-react';

export default function CablePowerCanvas() {
  const lengthM = useCableStore((s) => s.lengthM);
  const areaSqmm = useCableStore((s) => s.areaSqmm);
  const currentA = useCableStore((s) => s.currentA);
  const voltageV = useCableStore((s) => s.voltageV);
  const systemType = useCableStore((s) => s.systemType);
  const isBunched = useCableStore((s) => s.isBunched);
  const powerFactor = useCableStore((s) => s.powerFactor);
  const tempC = useCableStore((s) => s.tempC);
  const rho = useCableStore((s) => s.rho);
  const theme = useThemeStore((s) => s.theme);
  const isLight = theme === 'light';

  const results = useMemo(() => calculateCableSizing({
    currentA,
    lengthM,
    areaSqmm,
    voltageV,
    powerFactor,
    systemType,
    rho,
    isBunched
  }), [currentA, lengthM, areaSqmm, voltageV, powerFactor, systemType, rho, isBunched]);

  // Conductor visual width representation
  const conductorThicknessPx = Math.max(4, Math.min(22, Math.sqrt(areaSqmm) * 4.5));
  const currentDensity = (currentA / areaSqmm).toFixed(2); // A/mm²

  return (
    <div className={`relative w-full h-full overflow-hidden flex flex-col p-4 select-none ${
      isLight
        ? 'bg-slate-50'
        : 'bg-[radial-gradient(ellipse_at_center,_#0E172A_0%,_#070B13_72%,_#05070C_100%)]'
    }`}>
      {/* CAD Engineering Blueprint Grid */}
      <div 
        className="absolute inset-0 pointer-events-none"
        style={{
          backgroundImage: isLight
            ? 'linear-gradient(to right, rgba(148,163,184,0.22) 1px, transparent 1px), linear-gradient(to bottom, rgba(148,163,184,0.22) 1px, transparent 1px)'
            : 'linear-gradient(to right, rgba(56,189,248,0.07) 1px, transparent 1px), linear-gradient(to bottom, rgba(56,189,248,0.07) 1px, transparent 1px)',
          backgroundSize: '32px 32px'
        }}
      />

      {/* Top Feeder Status Header */}
      <div className="z-10 flex flex-wrap items-center justify-between gap-3 bg-[#0d121f]/90 border border-[#1e2538] p-3 rounded-2xl shadow-xl backdrop-blur-md">
        <div className="flex items-center gap-3">
          <div className={`p-2.5 rounded-xl border ${
            results.isVdExceeded3Percent
              ? 'bg-red-950/80 border-red-500 text-red-400 animate-pulse'
              : 'bg-emerald-950/80 border-emerald-500 text-emerald-400'
          }`}>
            <Zap className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xs font-mono font-bold text-slate-200 flex items-center gap-2">
              <span>Feeder Circuit: {systemType === '3ph' ? '3-Phase 400V' : '1-Phase 230V'}</span>
              <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                results.isOverloaded 
                  ? 'bg-red-950 text-red-300 border-red-700' 
                  : 'bg-emerald-950 text-emerald-300 border-emerald-700'
              }`}>
                {results.isOverloaded ? 'CABLE OVERLOADED' : 'CAPACITY OK'}
              </span>
            </div>
            <p className="text-[11px] text-slate-400 font-mono">
              Route: {lengthM}m Cu/PVC ({areaSqmm} mm²) | Iz = {results.iz}A | Load = {currentA}A
            </p>
          </div>
        </div>

        {/* Live Voltage Drop Badge */}
        <div className={`px-3.5 py-1.5 rounded-xl border font-mono text-xs flex items-center gap-2 ${
          results.isVdExceeded3Percent
            ? 'bg-red-950/80 border-red-500 text-red-200'
            : 'bg-blue-950/80 border-blue-600 text-cyan-200'
        }`}>
          <TrendingDown className="w-4 h-4" />
          <span>%Vd: <strong>{results.percentVd.toFixed(2)}%</strong> ({results.vdVolts.toFixed(2)}V drop)</span>
        </div>
      </div>

      {/* Main Single-Line Diagram Schematic Canvas */}
      <div className="flex-1 flex flex-col justify-center items-center my-4 z-10">
        <div className="w-full max-w-4xl bg-[#0e1322]/80 border border-[#1e2538] rounded-3xl p-6 shadow-2xl backdrop-blur-sm flex flex-col gap-6">
          
          {/* 3 Major SLD Stations: Supply Bus -> Cable Line -> Load Bus */}
          <div className="flex items-center justify-between gap-2 sm:gap-4 relative">
            
            {/* 1. Supply Substation / Distribution Board */}
            <div className="flex flex-col items-center gap-2 z-10">
              <div className="w-20 sm:w-24 p-3 rounded-2xl bg-[#121829] border-2 border-blue-500 shadow-lg text-center font-mono">
                <span className="text-[10px] text-slate-400 block font-bold">SOURCE</span>
                <span className="text-sm font-black text-cyan-300 block">{voltageV} V</span>
                <span className="text-[9px] text-slate-500 block">50 Hz AC</span>
              </div>
              <span className="text-[11px] font-mono text-slate-300 font-bold">Main Busbar</span>
            </div>

            {/* 2. Physical Animated Cable Run with Conductor Core */}
            <div className="flex-1 flex flex-col items-center justify-center px-2 relative">
              {/* Cable Info Label above the line */}
              <div className="flex items-center justify-between w-full text-[10px] font-mono text-slate-400 mb-2 px-2">
                <span className="text-emerald-400 font-bold flex items-center gap-1">
                  <ArrowRight className="w-3 h-3" /> {lengthM} Meters Length
                </span>
                <span className="text-cyan-300 font-bold">
                  {areaSqmm} mm² Copper ({results.iz}A Iz)
                </span>
              </div>

              {/* Cable Outer Insulation Sheath */}
              <div className="w-full h-10 bg-[#161c2e] rounded-xl border border-slate-700 p-1.5 flex items-center relative overflow-hidden shadow-inner">
                {/* Conductor Copper Core */}
                <div 
                  className={`w-full rounded-md transition-all duration-300 flex items-center justify-center relative ${
                    results.isOverloaded
                      ? 'bg-linear-to-r from-red-600 via-rose-500 to-amber-500 animate-pulse shadow-lg shadow-red-900'
                      : 'bg-linear-to-r from-amber-600 via-orange-500 to-amber-400'
                  }`}
                  style={{ height: `${conductorThicknessPx}px` }}
                >
                  {/* Flow Animation dashes */}
                  <div className="absolute inset-0 opacity-40 bg-[linear-gradient(90deg,transparent_0%,rgba(255,255,255,0.8)_50%,transparent_100%)] animate-[shimmer_1.5s_infinite]" />
                </div>

                {/* Overload thermal glow effect */}
                {results.isOverloaded && (
                  <div className="absolute inset-0 bg-red-500/20 pointer-events-none animate-pulse" />
                )}
              </div>

              {/* Cable Electrical Parameters below line */}
              <div className="flex items-center justify-between w-full text-[9px] font-mono text-slate-400 mt-2 px-2">
                <span>R: {(results.R * 1000).toFixed(1)} mΩ</span>
                <span>X: {(results.X * 1000).toFixed(1)} mΩ</span>
                <span>Losses: {results.lossesWatts.toFixed(0)} W</span>
              </div>
            </div>

            {/* 3. Load Terminal with Receiving-End Voltage */}
            <div className="flex flex-col items-center gap-2 z-10">
              <div className={`w-24 sm:w-28 p-3 rounded-2xl border-2 shadow-lg text-center font-mono transition-all ${
                results.isVdExceeded3Percent
                  ? 'bg-red-950/60 border-red-500 shadow-red-950'
                  : 'bg-[#121829] border-emerald-500 shadow-emerald-950'
              }`}>
                <span className="text-[10px] text-slate-400 block font-bold">LOAD BUS</span>
                <span className={`text-sm font-black block ${
                  results.isVdExceeded3Percent ? 'text-red-300' : 'text-emerald-300'
                }`}>
                  {results.receivingEndVoltageV.toFixed(1)} V
                </span>
                <span className="text-[9px] text-amber-400 block font-bold">
                  -{results.vdVolts.toFixed(1)}V ({results.percentVd.toFixed(2)}%)
                </span>
              </div>
              <span className="text-[11px] font-mono text-slate-300 font-bold">Consumer Terminals</span>
            </div>

          </div>

          {/* Bottom Live Cross-Section & Physical Analysis Box */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-3 border-t border-[#1e2538]">
            {/* Conductor Cross Section Visualizer */}
            <div className="p-3 rounded-2xl bg-[#0a0d14] border border-[#1e2538] flex items-center gap-3">
              <div className="w-12 h-12 rounded-full bg-[#1b2238] border-2 border-slate-600 flex items-center justify-center relative shrink-0 shadow-inner">
                {/* Copper Conductor Core Circle */}
                <div 
                  className={`rounded-full transition-all duration-300 ${
                    results.isOverloaded ? 'bg-red-500 shadow-md shadow-red-500' : 'bg-linear-to-br from-amber-400 to-orange-600'
                  }`}
                  style={{
                    width: `${Math.max(10, Math.min(36, Math.sqrt(areaSqmm) * 8.5))}px`,
                    height: `${Math.max(10, Math.min(36, Math.sqrt(areaSqmm) * 8.5))}px`
                  }}
                />
              </div>
              <div className="text-xs font-mono">
                <span className="text-[10px] text-slate-400 block">Conductor Core</span>
                <span className="font-bold text-white text-sm">{areaSqmm} mm²</span>
                <span className="text-[9px] text-slate-500 block">J = {currentDensity} A/mm²</span>
              </div>
            </div>

            {/* Thermal Rating Check */}
            <div className="p-3 rounded-2xl bg-[#0a0d14] border border-[#1e2538] flex items-center gap-3">
              <div className={`p-2.5 rounded-xl border shrink-0 ${
                results.isOverloaded 
                  ? 'bg-red-950 text-red-400 border-red-600' 
                  : 'bg-emerald-950 text-emerald-400 border-emerald-600'
              }`}>
                {results.isOverloaded ? <Flame className="w-5 h-5" /> : <ShieldCheck className="w-5 h-5" />}
              </div>
              <div className="text-xs font-mono">
                <span className="text-[10px] text-slate-400 block">Thermal Check (Iz)</span>
                <span className={`font-bold text-sm ${results.isOverloaded ? 'text-red-400' : 'text-emerald-400'}`}>
                  {results.isOverloaded ? 'OVERLOAD' : 'SAFE'}
                </span>
                <span className="text-[9px] text-slate-500 block">{currentA}A / {results.iz}A max</span>
              </div>
            </div>

            {/* IEC Voltage Drop Limit */}
            <div className="p-3 rounded-2xl bg-[#0a0d14] border border-[#1e2538] flex items-center gap-3">
              <div className={`p-2.5 rounded-xl border shrink-0 ${
                results.isVdExceeded3Percent 
                  ? 'bg-red-950 text-red-400 border-red-600' 
                  : 'bg-blue-950 text-cyan-400 border-blue-600'
              }`}>
                <Gauge className="w-5 h-5" />
              </div>
              <div className="text-xs font-mono">
                <span className="text-[10px] text-slate-400 block">IEC 60364-5-52</span>
                <span className={`font-bold text-sm ${results.isVdExceeded3Percent ? 'text-red-400' : 'text-cyan-400'}`}>
                  {results.isVdExceeded3Percent ? 'EXCEEDED (>3%)' : 'COMPLIANT (≤3%)'}
                </span>
                <span className="text-[9px] text-slate-500 block">Drop: {results.percentVd.toFixed(2)}%</span>
              </div>
            </div>
          </div>

        </div>
      </div>

      {/* Footer Info Banner */}
      <div className="z-10 flex items-center justify-between text-[11px] font-mono text-slate-500 border-t border-[#1e2538] pt-2">
        <span>Method B1 (Conduit in Wall) &bull; Copper ρ = {results.R ? (results.R * areaSqmm / lengthM).toFixed(4) : '0.0175'} ΩÂ·mm²/m</span>
        <span>X = 0.08 mΩ/m &bull; IEC 60364-5-52 Sec 525</span>
      </div>
    </div>
  );
}

