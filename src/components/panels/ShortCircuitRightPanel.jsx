/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo } from 'react';
import { useShortCircuitStore } from '../../store/useShortCircuitStore.js';
import { 
  generateFaultWaveform, 
  getKappaCurvePoints,
  STANDARD_CIRCUIT_BREAKERS 
} from '../../core/physics/shortcircuit.js';
import ExportReportButton from '../ui/ExportReportButton.jsx';
import LiveOscilloscope from '../charts/LiveOscilloscope.jsx';
import { WhyLink } from '../ui/WhyButton.jsx';
import { 
  Zap, 
  Activity, 
  Flame, 
  ShieldAlert, 
  Compass, 
  Layers, 
  CheckCircle2, 
  AlertTriangle,
  Info,
  TrendingUp,
  Cpu,
  BarChart3,
  Sliders,
  Gauge,
  Sparkles,
  ShieldCheck,
  ShieldX
} from 'lucide-react';

export default function ShortCircuitRightPanel() {
  const activeTab = useShortCircuitStore((s) => s.activeTab);
  const setActiveTab = useShortCircuitStore((s) => s.setActiveTab);
  const getShortCircuitResult = useShortCircuitStore((s) => s.getShortCircuitResult);
  const gridMvaSc = useShortCircuitStore((s) => s.gridMvaSc);
  const xrRatio = useShortCircuitStore((s) => s.xrRatio);
  const faultLocation = useShortCircuitStore((s) => s.faultLocation);
  const faultType = useShortCircuitStore((s) => s.faultType);
  const baseVoltageKv = useShortCircuitStore((s) => s.baseVoltageKv);
  const lineLengthKm = useShortCircuitStore((s) => s.lineLengthKm);
  const faultDurationSec = useShortCircuitStore((s) => s.faultDurationSec);
  const breakerIcuKa = useShortCircuitStore((s) => s.breakerIcuKa);
  const setBreakerIcuKa = useShortCircuitStore((s) => s.setBreakerIcuKa);

  const result = useMemo(() => {
    return getShortCircuitResult();
  }, [getShortCircuitResult, gridMvaSc, xrRatio, faultLocation, faultType, baseVoltageKv, lineLengthKm, faultDurationSec, breakerIcuKa]);

  // Kappa Curve Points for Chart
  const kappaPoints = useMemo(() => {
    return getKappaCurvePoints();
  }, []);

  // Time-Domain Waveform Points
  const waveformPoints = useMemo(() => {
    return generateFaultWaveform({
      ikInitialRmskA: result.ikInitialRmskA,
      netXr: result.netXr,
      cycles: 6,
      frequencyHz: 50,
      alphaDeg: 0 // Max DC offset
    });
  }, [result.ikInitialRmskA, result.netXr]);

  // Scaled SVG Path for Kappa vs X/R Chart (Width: 320, Height: 160)
  const kappaSvgPath = useMemo(() => {
    const pts = kappaPoints.map((p) => {
      const x = 30 + (Math.min(30, p.xr - 1) / 29) * 260;
      const y = 145 - ((p.kappa - 1.0) / 1.0) * 125;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    });
    return `M ${pts.join(' L ')}`;
  }, [kappaPoints]);

  const currentKappaPos = useMemo(() => {
    const x = 30 + (Math.min(30, Math.max(1, result.netXr) - 1) / 29) * 260;
    const y = 145 - ((result.kappa - 1.0) / 1.0) * 125;
    return { x, y };
  }, [result.netXr, result.kappa]);

  // Scaled SVG Path for Fault Waveform (Width: 320, Height: 160)
  const waveformSvgPaths = useMemo(() => {
    if (!waveformPoints || waveformPoints.length === 0) return { total: '', ac: '', dc: '' };
    
    const maxVal = Math.max(...waveformPoints.map(p => Math.abs(p.iTotal)), result.ipPeakkA, 1);
    const scaleY = 65 / maxVal;
    const centerY = 80;

    const totalPts = waveformPoints.map((p) => {
      const x = 25 + (p.tMs / 120) * 270;
      const y = centerY - (p.iTotal * scaleY);
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    });

    const acPts = waveformPoints.map((p) => {
      const x = 25 + (p.tMs / 120) * 270;
      const y = centerY - (p.iAc * scaleY);
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    });

    const dcPts = waveformPoints.map((p) => {
      const x = 25 + (p.tMs / 120) * 270;
      const y = centerY - (p.iDc * scaleY);
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    });

    return {
      total: `M ${totalPts.join(' L ')}`,
      ac: `M ${acPts.join(' L ')}`,
      dc: `M ${dcPts.join(' L ')}`
    };
  }, [waveformPoints, result.ipPeakkA]);

  const breakerAdequate = result.breakerCheck.isAdequate;

  const getShortCircuitReportData = () => {
    return {
      labId: 'Short_Circuit_IEC60909_Lab',
      labTitle: 'Short-Circuit Calculation & Breaker Duty Report (IEC 60909)',
      standard: 'IEC 60909-0 (Short-circuit currents in three-phase a.c. systems) / IEC 60947-2',
      isSelectivityLab: false,
      faultCurrentA: result.ikInitialRmskA * 1000,
      systemParams: [
        { label: 'Fault Type & Node', value: `${faultType.toUpperCase()} Fault at ${faultLocation === 'bus_main' ? 'Main Switchboard' : `Feeder End (${lineLengthKm}km)`}` },
        { label: 'System Voltage', value: `${baseVoltageKv} kV (c-factor: 1.05)` },
        { label: 'Grid Ssc / X/R', value: `${gridMvaSc} MVA (Net X/R: ${result.netXr.toFixed(1)}, κ: ${result.kappa.toFixed(2)})` },
        { label: 'Thevenin Impedance', value: `Zth = ${result.zTheveninMag.toFixed(3)} Ω (${result.rTotal.toFixed(3)} + j${result.xTotal.toFixed(3)} Ω)` }
      ],
      devices: [
        {
          device: `Upstream / Feeder Breaker (Icu = ${breakerIcuKa} kA)`,
          rating: `Icu = ${breakerIcuKa} kA, Icm = ${(breakerIcuKa * 2.1).toFixed(1)} kA`,
          faultCurrent: `Ik'' = ${result.ikInitialRmskA.toFixed(2)} kA (Ip = ${result.ipPeakkA.toFixed(2)} kA)`,
          tripTime: `${faultDurationSec} s (${result.thermalEnergyI2t.toFixed(1)} MA²·s)`,
          result: breakerAdequate ? 'PASS (Icu > Ik\'\' & Icm > Ip)' : 'FAIL (BREAKER UNDER-RATED)'
        }
      ],
      engineeringNotes: [
        `• IEC 60909 Initial Symmetrical Fault Ik'': Calculated as ${result.ikInitialRmskA.toFixed(2)} kA rms with initial short-circuit power Sk'' = ${result.skInitialMva.toFixed(1)} MVA.`,
        `• Peak Making Current Ip: ${result.ipPeakkA.toFixed(2)} kA peak (kappa factor κ = ${result.kappa.toFixed(2)} for X/R = ${result.netXr.toFixed(1)}).`,
        `• Thermal Joule Integral I²t: ${result.thermalEnergyI2t.toFixed(2)} MA²·s over fault clearing duration ${faultDurationSec}s. Breaker breaking capacity margin is ${result.breakerCheck.icuMarginPercent.toFixed(1)}%.`
      ]
    };
  };

  return (
    <div className="w-full h-full bg-[#090C14] text-slate-200 border-l border-[#1E2538] flex flex-col justify-between overflow-y-auto custom-scrollbar select-none">
      
      {/* Top Header & Navigation Tabs (Recessed Instrument Console) */}
      <div className="p-3 border-b border-[#1E2538] bg-[#060910] space-y-2 shrink-0">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Activity className="w-4 h-4 text-amber-400" />
            <h2 className="text-sm font-black text-white tracking-tight uppercase font-mono">
              Results & Analysis
            </h2>
          </div>
          <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-amber-950/80 border border-amber-800 text-amber-300 font-bold">
            IEC 60909-0
          </span>
        </div>

        {/* Tab Buttons */}
        <div className="flex items-center gap-1 bg-[#141A28] p-1 rounded-xl border border-[#1E2538] font-mono text-xs">
          {[
            { id: 'results', label: 'Summary', icon: Zap },
            { id: 'breaker', label: 'Breaker', icon: ShieldCheck },
            { id: 'waveform', label: 'Waveform', icon: Activity },
            { id: 'kappa_chart', label: 'κ vs X/R', icon: TrendingUp },
            { id: 'theory', label: 'Learn', icon: Info }
          ].map((tab) => {
            const Icon = tab.icon;
            const isSel = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`flex-1 py-1.5 px-1 rounded-lg font-bold flex items-center justify-center gap-1 transition-all cursor-pointer ${
                  isSel
                    ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span className="text-[10.5px]">{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Tab Body Content */}
      <div className="p-3.5 flex-1 overflow-y-auto space-y-4">
        
        {/* ========================================================================= */}
        {/* TAB 1: RESULTS SUMMARY (BIG NUMBERS & THEVENIN Zth) */}
        {/* ========================================================================= */}
        {activeTab === 'results' && (
          <div className="space-y-3.5">
            {/* Export Report Action */}
            <div className="flex items-center justify-between gap-2 p-2.5 rounded-2xl bg-[#090C13] border border-[#1E2538] shadow-md font-mono">
              <div>
                <span className="text-[11px] font-bold text-slate-200 block">
                  1-Page IEC 60909 Report
                </span>
                <span className="text-[9.5px] text-slate-400 font-sans">
                  Export short-circuit currents, kappa &amp; breaker duty
                </span>
              </div>
              <ExportReportButton onGetReportData={getShortCircuitReportData} className="w-auto shrink-0" />
            </div>
            
            {/* HERO BIG NUMBERS 2x2 GRID */}
            <div className="grid grid-cols-2 gap-2.5 font-mono">
              
              {/* 1. INITIAL SHORT-CIRCUIT CURRENT Ik'' */}
              <div className="p-3 rounded-2xl bg-[#090C13] border-2 border-amber-500/60 shadow-lg space-y-1">
                <div className="flex justify-between items-center text-xs text-slate-400">
                  <span className="font-bold flex items-center gap-1 text-amber-400">
                    <Zap className="w-3.5 h-3.5 text-amber-400" />
                    <span>Ik (RMS)</span>
                  </span>
                  <span className="text-[9.5px] px-1.5 py-0.5 rounded bg-amber-950 text-amber-300 font-bold">
                    c = {result.cFactor}
                  </span>
                </div>
                
                {/* BIG NUMBER */}
                <div className="text-2xl md:text-3xl font-black text-amber-300 tracking-tight">
                  {result.ikInitialRmskA.toFixed(2)}
                  <span className="text-xs font-normal text-slate-400 ml-1">kA</span>
                </div>
                
                <div className="text-[10.5px] text-slate-400 flex justify-between">
                  <span>{result.ikInitialRmsA.toLocaleString()} A</span>
                  <span className="text-amber-500 font-bold">Symm RMS</span>
                </div>
              </div>

              {/* 2. PEAK MAKE CURRENT Ip = kappa * sqrt(2) * Ik */}
              <div className="p-3 rounded-2xl bg-[#090C13] border-2 border-rose-500/60 shadow-lg space-y-1">
                <div className="flex justify-between items-center text-xs text-slate-400">
                  <span className="font-bold flex items-center gap-1 text-rose-400">
                    <Flame className="w-3.5 h-3.5 text-rose-400" />
                    <span>Ip (PEAK)</span>
                  </span>
                  <span className="text-[9.5px] px-1.5 py-0.5 rounded bg-rose-950 text-rose-300 font-bold">
                    t ≈ 10ms
                  </span>
                </div>

                {/* BIG NUMBER */}
                <div className="text-2xl md:text-3xl font-black text-rose-300 tracking-tight">
                  {result.ipPeakkA.toFixed(2)}
                  <span className="text-xs font-normal text-slate-400 ml-1">kA</span>
                </div>

                <div className="text-[10.5px] text-slate-400 flex justify-between">
                  <span>κ·√2·Ik</span>
                  <span className="text-rose-400 font-bold">κ = {result.kappa}</span>
                </div>
              </div>

              {/* 3. THEVENIN IMPEDANCE Zth */}
              <div className="p-3 rounded-2xl bg-[#090C13] border border-cyan-500/40 shadow-lg space-y-1">
                <div className="flex justify-between items-center text-xs text-slate-400">
                  <span className="font-bold flex items-center gap-1 text-cyan-400">
                    <Layers className="w-3.5 h-3.5 text-cyan-400" />
                    <span>Zth @ Fault</span>
                  </span>
                  <span className="text-[9.5px] px-1.5 py-0.5 rounded bg-cyan-950 text-cyan-300 font-bold">
                    THEVENIN
                  </span>
                </div>

                <div className="text-2xl md:text-3xl font-black text-cyan-300 tracking-tight">
                  {result.zTh.toFixed(3)}
                  <span className="text-xs font-normal text-slate-400 ml-1">Ω</span>
                </div>

                <div className="text-[10px] text-slate-400 flex justify-between">
                  <span>R: {result.rTh}Ω • X: {result.xTh}Ω</span>
                  <span className="text-cyan-400 font-bold">X/R: {result.netXr}</span>
                </div>
              </div>

              {/* 4. THERMAL Ith / JOULE HEAT */}
              <div className="p-3 rounded-2xl bg-[#090C13] border border-purple-500/40 shadow-lg space-y-1">
                <div className="flex justify-between items-center text-xs text-slate-400">
                  <span className="font-bold flex items-center gap-1 text-purple-400">
                    <Activity className="w-3.5 h-3.5 text-purple-400" />
                    <span>Ith ({faultDurationSec}s)</span>
                  </span>
                  <span className="text-[9.5px] px-1.5 py-0.5 rounded bg-purple-950 text-purple-300 font-bold">
                    THERMAL
                  </span>
                </div>

                <div className="text-2xl md:text-3xl font-black text-purple-300 tracking-tight">
                  {result.ithThermalkA.toFixed(2)}
                  <span className="text-xs font-normal text-slate-400 ml-1">kA</span>
                </div>

                <div className="text-[10.5px] text-slate-400 flex justify-between">
                  <span>I²t: {result.i2tKA2s} kA²s</span>
                  <span className="text-purple-400 font-bold">Ï„ = {result.tauMs}ms</span>
                </div>
              </div>

            </div>

            {/* QUICK BREAKER CHECK BANNER */}
            <div className={`p-3 rounded-2xl border font-mono text-xs transition-all ${
              breakerAdequate 
                ? 'bg-emerald-950/40 border-emerald-500/50 text-emerald-200' 
                : 'bg-rose-950/60 border-rose-500 text-rose-200 animate-pulse'
            }`}>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  {breakerAdequate ? (
                    <ShieldCheck className="w-5 h-5 text-emerald-400" />
                  ) : (
                    <ShieldX className="w-5 h-5 text-rose-400" />
                  )}
                  <div>
                    <div className="font-black text-sm">
                      Breaker Check: {breakerAdequate ? 'PASS (Icu > Ik)' : 'FAIL (Icu < Ik)'}
                    </div>
                    <div className="text-[10.5px] opacity-85">
                      Selected Icu = <span className="font-bold text-white">{breakerIcuKa} kA</span> | Fault Ik = <span className="font-bold text-white">{result.ikInitialRmskA} kA</span>
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTab('breaker')}
                  className="px-2.5 py-1 rounded-lg bg-slate-900/80 border border-slate-700 text-[10.5px] font-bold text-slate-200 hover:text-white cursor-pointer"
                >
                  Details →
                </button>
              </div>
            </div>

            {/* EQUATION BREAKDOWN CARD */}
            <div className="p-3.5 rounded-2xl bg-[#090C13] border border-[#1E2538] space-y-2.5 font-mono text-xs">
              <div className="text-amber-400 font-bold flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" />
                <span>IEC 60909 Key Equations:</span>
              </div>

              <div className="space-y-1.5 text-[11px] text-slate-300">
                <div className="p-2 rounded-xl bg-[#121622] flex justify-between items-center">
                  <span className="text-slate-400">Thevenin Zth:</span>
                  <span className="font-bold text-cyan-300">Zth = √(Rth² + Xth²) = {result.zTh} Ω</span>
                </div>

                <div className="p-2 rounded-xl bg-[#121622] flex justify-between items-center">
                  <span className="text-slate-400">Symmetrical Ik:</span>
                  <span className="font-bold text-amber-300">Ik = c·Un / (√3·Zth) = {result.ikInitialRmskA} kA</span>
                </div>

                <div className="p-2 rounded-xl bg-[#121622] flex justify-between items-center">
                  <span className="text-slate-400">Peak Factor κ:</span>
                  <span className="font-bold text-amber-300">κ = 1.02 + 0.98·e^(-3·R/X) = {result.kappa}</span>
                </div>

                <div className="p-2 rounded-xl bg-[#121622] flex justify-between items-center">
                  <span className="text-slate-400">Peak Current Ip:</span>
                  <span className="font-bold text-rose-400">Ip = κ·√2·Ik = {result.ipPeakkA} kA</span>
                </div>
              </div>
            </div>

            {/* Why? Physics Explanation Link */}
            <div className="p-3 rounded-2xl bg-[#0C101A] border border-[#1E2538] space-y-2">
              <WhyLink 
                question={`Why Ik'' dropped from 8kA to ${result.ikInitialRmskA.toFixed(2)}kA when line went 10km to ${lineLengthKm}km?`}
                explanation="Because Zline adds linearly (Zline = (r + jx) · L) to the grid Thevenin source impedance. Longer transmission line = more loop impedance = lower prospective short-circuit current."
                iecRef="IEC 60909-0 Clause 3.2 (Line Impedance Addition)"
              />
              <WhyLink 
                question="Why is Peak Current Ip larger than Ik'' (Ip = κ · √2 · Ik'')?"
                explanation={`At the moment of fault inception, the DC offset transient shifts the AC sinusoidal waveform. Depending on X/R ratio (${result.netXr}), factor κ (${result.kappa}) amplifies the first peak at t ≈ 10ms.`}
                iecRef="IEC 60909-0 Clause 4.3 (Calculation of Peak Short-Circuit Current)"
              />
            </div>

          </div>
        )}

        {/* ========================================================================= */}
        {/* TAB 2: BREAKER ADEQUACY CHECK (Does Selected Breaker Icu > Ik?) */}
        {/* ========================================================================= */}
        {activeTab === 'breaker' && (
          <div className="space-y-3.5 font-mono">
            <div className="p-3.5 rounded-2xl bg-[#090C13] border border-[#1E2538] space-y-3">
              <div className="flex justify-between items-center">
                <span className="font-bold text-slate-200 flex items-center gap-1.5 text-sm">
                  <ShieldAlert className="w-4 h-4 text-emerald-400" />
                  <span>Circuit Breaker Rating Check</span>
                </span>
                <span className={`text-[10px] px-2 py-0.5 rounded font-black border ${
                  breakerAdequate 
                    ? 'bg-emerald-950 text-emerald-300 border-emerald-700' 
                    : 'bg-rose-950 text-rose-300 border-rose-700'
                }`}>
                  {breakerAdequate ? 'ADEQUATE âœ“' : 'UNDER-RATED âœ—'}
                </span>
              </div>

              {/* Status Banner */}
              <div className={`p-3 rounded-xl border ${
                result.breakerCheck.status === 'safe'
                  ? 'bg-emerald-950/40 border-emerald-600/60 text-emerald-200'
                  : result.breakerCheck.status === 'warning'
                  ? 'bg-amber-950/40 border-amber-600/60 text-amber-200'
                  : 'bg-rose-950/60 border-rose-600 text-rose-200'
              }`}>
                <div className="text-xs font-bold mb-1 flex items-center gap-1.5">
                  {breakerAdequate ? <CheckCircle2 className="w-4 h-4 text-emerald-400" /> : <AlertTriangle className="w-4 h-4 text-rose-400" />}
                  <span>Verification Rule: Selected Breaker Icu &gt; Ik</span>
                </div>
                <p className="text-[11px] leading-relaxed">
                  {result.breakerCheck.message}
                </p>
              </div>

              {/* Select Breaker Rating */}
              <div className="space-y-1.5 pt-1">
                <label className="text-[11px] text-slate-300 font-bold flex justify-between">
                  <span>Selected Breaker Rating (Icu):</span>
                  <span className="text-amber-400 font-black">{breakerIcuKa} kA</span>
                </label>
                
                <div className="grid grid-cols-4 gap-1.5">
                  {STANDARD_CIRCUIT_BREAKERS.map((cb) => (
                    <button
                      key={cb.id}
                      type="button"
                      onClick={() => setBreakerIcuKa(cb.icuKa)}
                      className={`py-2 px-1 rounded-xl text-center border font-bold transition-all flex flex-col items-center justify-center cursor-pointer ${
                        breakerIcuKa === cb.icuKa
                          ? 'bg-amber-500 text-slate-950 border-amber-400 shadow-md'
                          : 'bg-[#141A28] text-slate-300 border-[#222C44] hover:bg-[#1C253B]'
                      }`}
                    >
                      <span className="text-xs font-black">{cb.icuKa} kA</span>
                      <span className="text-[8.5px] opacity-75 font-normal">Icm: {cb.icmKa}kA</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Utilization Meter Bar */}
              <div className="p-3 rounded-xl bg-[#121622] space-y-2">
                <div className="flex justify-between text-[11px] text-slate-300">
                  <span>Breaker Capacity Utilization (Ik / Icu):</span>
                  <span className={`font-bold ${breakerAdequate ? 'text-emerald-400' : 'text-rose-400'}`}>
                    {result.breakerCheck.utilizationPercent}%
                  </span>
                </div>

                <div className="w-full h-3 bg-slate-800 rounded-full overflow-hidden p-0.5 border border-slate-700">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${
                      result.breakerCheck.utilizationPercent > 100 
                        ? 'bg-rose-500' 
                        : result.breakerCheck.utilizationPercent > 80 
                        ? 'bg-amber-500' 
                        : 'bg-emerald-500'
                    }`}
                    style={{ width: `${Math.min(100, result.breakerCheck.utilizationPercent)}%` }}
                  />
                </div>

                <div className="flex justify-between text-[10px] text-slate-400">
                  <span>Fault Ik: <strong className="text-slate-200">{result.ikInitialRmskA} kA</strong></span>
                  <span>Margin: <strong className={result.breakerCheck.marginPercent >= 0 ? 'text-emerald-400' : 'text-rose-400'}>{result.breakerCheck.marginPercent}%</strong></span>
                  <span>Rating Icu: <strong className="text-slate-200">{breakerIcuKa} kA</strong></span>
                </div>
              </div>

              {/* Dynamic Making Withstand Check */}
              <div className="p-2.5 rounded-xl bg-[#121622] text-[11px] space-y-1">
                <div className="text-slate-300 font-bold flex justify-between">
                  <span>Peak Making Check (Icm &ge; Ip):</span>
                  <span className={breakerIcuKa * 2.5 >= result.ipPeakkA ? 'text-emerald-400 font-bold' : 'text-rose-400 font-bold'}>
                    {breakerIcuKa * 2.5 >= result.ipPeakkA ? 'PASS âœ“' : 'FAIL âœ—'}
                  </span>
                </div>
                <p className="text-[10px] text-slate-400">
                  IEC 62271-100 specifies standard making capacity Icm = 2.5 Ã— Icu = {(breakerIcuKa * 2.5).toFixed(1)} kA peak (System required Ip = {result.ipPeakkA} kA).
                </p>
              </div>

            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* TAB 3: ASYMMETRICAL FAULT WAVEFORM (Current vs time with decaying DC offset) */}
        {/* ========================================================================= */}
        {activeTab === 'waveform' && (
          <div className="space-y-3 font-mono">
            <LiveOscilloscope
              title="IEC 60909 Ik'' Asymmetrical 60FPS Scope"
              systemVoltageV={Math.round((baseVoltageKv || 11) * 1000)}
              loadCurrentA={400}
              faultCurrentA={Math.round((result?.ikInitialRmskA || 25) * 1000)}
              isTripped={false}
              isSimulating={true}
              tripTimeSec={faultDurationSec || 0.5}
              defaultXr={xrRatio || 7}
            />
            <div className="p-3 rounded-2xl bg-[#090C13] border border-[#1E2538] space-y-2">
              <div className="flex justify-between items-center text-xs">
                <span className="font-bold text-slate-200 flex items-center gap-1.5">
                  <Activity className="w-3.5 h-3.5 text-cyan-400" />
                  <span>Current vs. Time (Decaying DC Offset)</span>
                </span>
                <span className="text-[10px] px-2 py-0.5 rounded bg-cyan-950 text-cyan-300 font-bold">
                  Ï„ = {result.tauMs} ms
                </span>
              </div>

              {/* SVG WAVEFORM PLOT */}
              <div className="w-full h-48 bg-[#060911] rounded-xl p-2 border border-[#1A2234] relative">
                <svg className="w-full h-full" viewBox="0 0 320 160">
                  {/* Zero Center Line */}
                  <line x1="25" y1="80" x2="300" y2="80" stroke="#334155" strokeWidth="1" />
                  
                  {/* Grid Time Marker Lines (Every 20ms / 1 cycle) */}
                  {[0, 20, 40, 60, 80, 100].map((t) => {
                    const x = 25 + (t / 120) * 270;
                    return (
                      <line key={t} x1={x} y1="15" x2={x} y2="145" stroke="#1E293B" strokeWidth="0.8" strokeDasharray="2 2" />
                    );
                  })}

                  {/* Symmetrical AC envelope */}
                  <path d={waveformSvgPaths.ac} fill="none" stroke="#64748B" strokeWidth="1.2" strokeDasharray="3 3" opacity="0.6" />
                  
                  {/* Decaying DC component */}
                  <path d={waveformSvgPaths.dc} fill="none" stroke="#F59E0B" strokeWidth="1.5" strokeDasharray="2 2" />

                  {/* Total Instantaneous Current (Red Solid) */}
                  <path d={waveformSvgPaths.total} fill="none" stroke="#EF4444" strokeWidth="2.2" strokeLinecap="round" />

                  {/* Peak Marker (t = 10ms) */}
                  <circle cx="47.5" cy={80 - (65 * (result.ipPeakkA / (result.ipPeakkA || 1)))} r="4" fill="#FEF08A" stroke="#EF4444" strokeWidth="1.5" />
                  <text x="52" y="30" fill="#FEF08A" fontSize="9" fontWeight="bold">Peak Ip = {result.ipPeakkA} kA</text>
                </svg>
              </div>

              {/* Waveform Legend */}
              <div className="grid grid-cols-3 gap-1.5 text-[10px] text-slate-300">
                <div className="p-1.5 rounded-lg bg-[#121622] flex items-center gap-1.5">
                  <span className="w-2.5 h-0.5 bg-red-500 rounded" />
                  <span>Total i(t)</span>
                </div>
                <div className="p-1.5 rounded-lg bg-[#121622] flex items-center gap-1.5">
                  <span className="w-2.5 h-0.5 bg-amber-400 rounded" />
                  <span>Decaying DC</span>
                </div>
                <div className="p-1.5 rounded-lg bg-[#121622] flex items-center gap-1.5">
                  <span className="w-2.5 h-0.5 bg-slate-400 rounded" />
                  <span>Symm AC</span>
                </div>
              </div>

              <div className="p-2 rounded-xl bg-[#121622] text-[10.5px] text-slate-300 space-y-1">
                <p>
                  <strong>Decay Formula:</strong> <span className="text-amber-400">i_dc(t) = -√2·Ik·sin(Î± - Ï†)·e^(-t/Ï„)</span>
                </p>
                <p className="text-[10px] text-slate-400">
                  Time constant Ï„ = X/(2Ï€f·R) = {result.tauMs} ms. Higher X/R slows down decay, creating a larger initial asymmetric shock wave.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* TAB 4: KAPPA (κ) FROM X/R CHART */}
        {/* ========================================================================= */}
        {activeTab === 'kappa_chart' && (
          <div className="space-y-3 font-mono">
            <div className="p-3 rounded-2xl bg-[#090C13] border border-[#1E2538] space-y-2">
              <div className="flex justify-between items-center text-xs">
                <span className="font-bold text-slate-200 flex items-center gap-1.5">
                  <TrendingUp className="w-3.5 h-3.5 text-amber-400" />
                  <span>IEC 60909 κ vs. X/R Ratio Curve</span>
                </span>
                <span className="text-[10px] px-2 py-0.5 rounded bg-amber-950 text-amber-300 font-bold">
                  κ = {result.kappa}
                </span>
              </div>

              {/* SVG KAPPA CHART */}
              <div className="w-full h-44 bg-[#060911] rounded-xl p-2 border border-[#1A2234] relative">
                <svg className="w-full h-full" viewBox="0 0 320 160">
                  {/* Grid Lines */}
                  <line x1="30" y1="20" x2="300" y2="20" stroke="#1E293B" strokeWidth="0.8" strokeDasharray="3 3" />
                  <line x1="30" y1="80" x2="300" y2="80" stroke="#1E293B" strokeWidth="0.8" strokeDasharray="3 3" />
                  <line x1="30" y1="145" x2="300" y2="145" stroke="#334155" strokeWidth="1.5" />
                  <line x1="30" y1="10" x2="30" y2="145" stroke="#334155" strokeWidth="1.5" />

                  {/* Y Axis Labels (Kappa: 1.0 to 2.0) */}
                  <text x="24" y="24" fill="#94A3B8" fontSize="9" textAnchor="end">2.0</text>
                  <text x="24" y="84" fill="#94A3B8" fontSize="9" textAnchor="end">1.5</text>
                  <text x="24" y="148" fill="#94A3B8" fontSize="9" textAnchor="end">1.0</text>

                  {/* X Axis Labels (X/R: 1 to 30) */}
                  <text x="30" y="157" fill="#94A3B8" fontSize="9" textAnchor="middle">1</text>
                  <text x="120" y="157" fill="#94A3B8" fontSize="9" textAnchor="middle">10</text>
                  <text x="210" y="157" fill="#94A3B8" fontSize="9" textAnchor="middle">20</text>
                  <text x="290" y="157" fill="#94A3B8" fontSize="9" textAnchor="middle">30</text>

                  {/* Continuous Kappa Curve */}
                  <path
                    d={kappaSvgPath}
                    fill="none"
                    stroke="#F59E0B"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                  />

                  {/* Dynamic Operating Point Marker */}
                  <circle
                    cx={currentKappaPos.x}
                    cy={currentKappaPos.y}
                    r="6"
                    fill="#EF4444"
                    stroke="#FEF08A"
                    strokeWidth="2"
                    className="animate-pulse"
                  />

                  {/* Guide crosshairs */}
                  <line
                    x1="30"
                    y1={currentKappaPos.y}
                    x2={currentKappaPos.x}
                    y2={currentKappaPos.y}
                    stroke="#EF4444"
                    strokeWidth="1"
                    strokeDasharray="2 2"
                  />
                  <line
                    x1={currentKappaPos.x}
                    y1={currentKappaPos.y}
                    x2={currentKappaPos.x}
                    y2="145"
                    stroke="#EF4444"
                    strokeWidth="1"
                    strokeDasharray="2 2"
                  />
                </svg>
              </div>

              <div className="p-2.5 rounded-xl bg-[#121622] text-[11px] text-slate-300 space-y-1">
                <div className="flex justify-between font-bold">
                  <span className="text-amber-400">Formula:</span>
                  <span className="text-white">κ = 1.02 + 0.98·e^(-3·R/X)</span>
                </div>
                <div className="flex justify-between font-bold">
                  <span className="text-rose-400">Current κ:</span>
                  <span className="text-white">{result.kappa} (at X/R = {result.netXr})</span>
                </div>
                <p className="text-[10px] text-slate-400 pt-1">
                  When X/R &gt; 15, κ approaches 1.8 - 2.0, causing Ip to peak up to 2.5x to 2.8x of Ik!
                </p>
              </div>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* TAB 5: LEARN (PHYSICS & ENGINEERING RULES) */}
        {/* ========================================================================= */}
        {activeTab === 'theory' && (
          <div className="space-y-3 font-mono text-xs">
            <div className="p-3.5 rounded-2xl bg-[#090C13] border border-[#1E2538] space-y-3">
              <h3 className="font-bold text-amber-400 flex items-center gap-1.5 text-sm">
                <Info className="w-4 h-4" />
                <span>Short-Circuit Core Learnings</span>
              </h3>

              {/* Highlight Box: X/R decides Ip */}
              <div className="p-3 rounded-xl bg-linear-to-br from-amber-950/60 to-rose-950/60 border border-amber-500/60 space-y-1.5">
                <div className="flex items-center gap-1.5 text-amber-300 font-black text-xs">
                  <Flame className="w-4 h-4 text-amber-400" />
                  <span>X/R decides Ip. High X/R =&gt; high peak 2.5x Ik</span>
                </div>
                <p className="text-[11px] text-slate-200 leading-relaxed">
                  In highly inductive systems (large generators, HV transformers, high X/R &gt; 15), the inductive reactance slows the DC offset decay. This forces the initial peak current <strong className="text-rose-300">Ip to reach up to 2.5x - 2.8x of the RMS short-circuit current Ik</strong> (Ip = κ · √2 · Ik).
                </p>
              </div>

              <div className="space-y-2 text-[11px] text-slate-300 leading-relaxed">
                <div className="p-2.5 rounded-xl bg-[#121622]">
                  <strong className="text-cyan-300 block mb-1">1. Thevenin Impedance at Fault (Zth):</strong>
                  Zth represents the total equivalent source-plus-line impedance seen from the fault terminal: <code className="text-cyan-200 bg-slate-900 px-1 rounded">Zth = √(Rth² + Xth²)</code>.
                </div>

                <div className="p-2.5 rounded-xl bg-[#121622]">
                  <strong className="text-amber-300 block mb-1">2. Symmetrical Fault Current (Ik):</strong>
                  Calculated by IEC 60909 as <code className="text-amber-200 bg-slate-900 px-1 rounded">Ik = c · Un / (√3 · Zth)</code>, where <strong className="text-white">c = 1.10 max</strong> for maximum fault design.
                </div>

                <div className="p-2.5 rounded-xl bg-[#121622]">
                  <strong className="text-emerald-300 block mb-1">3. Breaker Sizing Rule (Icu &gt; Ik):</strong>
                  The selected switchgear rated ultimate breaking capacity must strictly satisfy <code className="text-emerald-200 bg-slate-900 px-1 rounded">Icu &gt; Ik</code>, and rated making capacity <code className="text-emerald-200 bg-slate-900 px-1 rounded">Icm &gt; Ip</code> to prevent catastrophic explosion during fault clearing.
                </div>
              </div>
            </div>
          </div>
        )}

      </div>

      {/* Bottom Footer Info */}
      <div className="p-2.5 bg-[#090D17] border-t border-[#1E2538] text-[10px] font-mono text-slate-400 flex justify-between items-center">
        <span>Standard: IEC 60909 / IEEE 551</span>
        <span className="text-amber-400 font-bold">Un = {baseVoltageKv} kV</span>
      </div>

    </div>
  );
}

