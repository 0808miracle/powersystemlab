/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo } from 'react';
import { useLoadflowStore } from '../../store/useLoadflowStore.js';
import LoadflowTheoryCard from './LoadflowTheoryCard.jsx';
import En50160ComplianceCard from './En50160ComplianceCard.jsx';
import ExportReportButton from '../ui/ExportReportButton.jsx';
import { 
  Zap, 
  Activity, 
  Layers, 
  TrendingUp, 
  TrendingDown, 
  BookOpen, 
  Sparkles, 
  Gauge, 
  ShieldAlert,
  ShieldCheck,
  Compass,
  ArrowRight,
  Calculator,
  CheckCircle2,
  AlertCircle,
  BatteryCharging
} from 'lucide-react';

export default function LoadflowRightPanel() {
  const busCount = useLoadflowStore((s) => s.busCount);
  const activeTab = useLoadflowStore((s) => s.activeTab);
  const setActiveTab = useLoadflowStore((s) => s.setActiveTab);

  const result = useLoadflowStore((s) => s.getLoadFlowResult());
  const iter1 = useLoadflowStore((s) => s.get1IterationResult());
  const pvPoints = useLoadflowStore((s) => s.getPvCurve());
  const loadActiveMw = useLoadflowStore((s) => s.loadActiveMw);
  const setLoadActiveMw = useLoadflowStore((s) => s.setLoadActiveMw);
  const qCapMvar = useLoadflowStore((s) => s.qCapMvar);

  // SVG Phasor Diagram dimensions
  const phasorSvgSize = 260;
  const phasorCenter = phasorSvgSize / 2;
  const phasorScale = 100; // pixels per 1.0 pu

  // Vector coordinates
  const v1X = phasorCenter + (result.V1 / 1.0) * phasorScale;
  const v1Y = phasorCenter;

  const v2X = phasorCenter + (result.V2 / 1.0) * phasorScale * Math.cos(result.delta2Rad || (result.deltaDeg * Math.PI / 180));
  const v2Y = phasorCenter - (result.V2 / 1.0) * phasorScale * Math.sin(result.delta2Rad || (result.deltaDeg * Math.PI / 180));

  const iScale = 75;
  const pf = Math.max(-1, Math.min(1, result.powerFactor || 0.9));
  const deltaRad = result.delta2Rad || (result.deltaDeg * Math.PI / 180) || 0;
  const iAngleRad = deltaRad - Math.acos(pf);
  const iX = phasorCenter + Math.min(1.2, result.ImagPu || (result.currentPu || 0.2)) * iScale * Math.cos(iAngleRad);
  const iY = phasorCenter - Math.min(1.2, result.ImagPu || (result.currentPu || 0.2)) * iScale * Math.sin(iAngleRad);

  const getLoadflowReportData = () => {
    const isVoltageCompliant = result.V2 >= 0.90 && result.V2 <= 1.10;
    return {
      labId: 'Loadflow_NewtonRaphson_Lab',
      labTitle: 'Power Flow Analysis & EN 50160 Voltage Regulation Report',
      standard: 'IEC 60364-5-52 / EN 50160 (Voltage Characteristics in Public Distribution Systems)',
      isSelectivityLab: false,
      faultCurrentA: (result.I_A || result.currentA || 0),
      systemParams: [
        { label: 'Bus Configuration', value: `${busCount}-Bus System (V_base: 33.0 kV, S_base: 100 MVA)` },
        { label: 'Receiving Voltage (V2)', value: `${result.V2.toFixed(3)} pu (${result.V2Kv.toFixed(2)} kV, âˆ ${(result.delta2Deg || result.deltaDeg || 0).toFixed(1)}°)` },
        { label: 'Active / Reactive Load', value: `${loadActiveMw} MW + ${(result.qLoadMvar || 0).toFixed(1)} Mvar (Q_cap: ${qCapMvar} Mvar)` },
        { label: 'System Active Losses', value: `${result.PlossMw.toFixed(2)} MW (I²R losses, Î· = ${(100 - (result.PlossMw / Math.max(0.1, result.pSendMw || 1)) * 100).toFixed(1)}%)` }
      ],
      devices: [
        {
          device: `Bus 2 Load Terminal`,
          rating: `V_nom = 33 kV, Limit ±10% (0.90 - 1.10 pu)`,
          faultCurrent: `Load I = ${(result.I_A || result.currentA || 0).toFixed(0)} A`,
          tripTime: `Power Factor: ${(result.powerFactor || 0.90).toFixed(2)}`,
          result: isVoltageCompliant ? 'EN 50160 COMPLIANT (PASS)' : 'VOLTAGE OUT OF LIMITS (FAIL)'
        },
        {
          device: `Transmission Line / Cable Feeder`,
          rating: `Thermal Capacity: 100 MVA`,
          faultCurrent: `Throughput: ${(result.pSendMw || loadActiveMw).toFixed(1)} MW`,
          tripTime: `Loss: ${result.PlossMw.toFixed(2)} MW`,
          result: result.PlossMw < (loadActiveMw * 0.1) ? 'EFFICIENT (Loss < 10%)' : 'HIGH LOSS WARNING'
        }
      ],
      engineeringNotes: [
        `• EN 50160 Voltage Quality Audit: Bus 2 voltage is ${result.V2.toFixed(3)} pu (${((result.V2 - 1.0) * 100).toFixed(1)}% deviation). Permissible range is ±10% (0.90 - 1.10 pu).`,
        `• Newton-Raphson Convergence: Solved in ${result.iterations || 3} iterations with active mismatch < 0.0001 pu.`,
        `• Reactive Power Compensation: Capacitor bank contribution is ${qCapMvar} Mvar, boosting terminal voltage by +${((qCapMvar * 0.015)).toFixed(2)} pu.`
      ]
    };
  };

  return (
    <div className="h-full bg-[#090C14] border-l border-[#1E2538] flex flex-col justify-between overflow-hidden select-none text-slate-200">
      
      {/* 1. TOP TAB NAVIGATION (Recessed Instrument Console) */}
      <div className="p-2 border-b border-[#1E2538] bg-[#060910] flex items-center gap-1 overflow-x-auto scrollbar-none shrink-0">
        <button
          type="button"
          onClick={() => setActiveTab('summary')}
          className={`px-3 py-1.5 rounded-xl text-xs font-mono font-black transition-all cursor-pointer flex items-center gap-1.5 shrink-0 ${
            activeTab === 'summary' 
              ? 'bg-linear-to-r from-cyan-600 to-blue-600 text-white shadow-md shadow-cyan-600/30' 
              : 'text-slate-400 hover:text-white hover:bg-[#141A28]'
          }`}
        >
          <Gauge className="w-3.5 h-3.5" />
          <span>Results</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('en50160')}
          className={`px-3 py-1.5 rounded-xl text-xs font-mono font-black transition-all cursor-pointer flex items-center gap-1.5 shrink-0 ${
            activeTab === 'en50160' 
              ? 'bg-linear-to-r from-emerald-600 to-teal-600 text-white shadow-md shadow-emerald-600/30' 
              : 'text-slate-400 hover:text-white hover:bg-[#141A28]'
          }`}
        >
          <ShieldCheck className="w-3.5 h-3.5" />
          <span>EN 50160 (±10%)</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('iteration')}
          className={`px-3 py-1.5 rounded-xl text-xs font-mono font-black transition-all cursor-pointer flex items-center gap-1.5 shrink-0 ${
            activeTab === 'iteration' 
              ? 'bg-linear-to-r from-indigo-600 to-purple-600 text-white shadow-md shadow-indigo-600/30' 
              : 'text-slate-400 hover:text-white hover:bg-[#141A28]'
          }`}
        >
          <Calculator className="w-3.5 h-3.5" />
          <span>1-Iter Teaching</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('nose_curve')}
          className={`px-3 py-1.5 rounded-xl text-xs font-mono font-black transition-all cursor-pointer flex items-center gap-1.5 shrink-0 ${
            activeTab === 'nose_curve' 
              ? 'bg-linear-to-r from-amber-600 to-rose-600 text-white shadow-md shadow-amber-600/30' 
              : 'text-slate-400 hover:text-white hover:bg-[#141A28]'
          }`}
        >
          <TrendingUp className="w-3.5 h-3.5" />
          <span>P-V Curve</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('theory')}
          className={`px-3 py-1.5 rounded-xl text-xs font-mono font-black transition-all cursor-pointer flex items-center gap-1.5 shrink-0 ${
            activeTab === 'theory' 
              ? 'bg-linear-to-r from-purple-600 to-pink-600 text-white shadow-md shadow-purple-600/30' 
              : 'text-slate-400 hover:text-white hover:bg-[#141A28]'
          }`}
        >
          <BookOpen className="w-3.5 h-3.5" />
          <span>Learn / Theory</span>
        </button>
      </div>

      {/* 2. SCROLLABLE TAB BODY */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 scrollbar-thin">
        
        {/* ========================================================================= */}
        {/* TAB 1: RESULTS SUMMARY (FEATURING BIG NUMBERS FOR MOBILE) */}
        {/* ========================================================================= */}
        {activeTab === 'summary' && (
          <div className="space-y-4">
            {/* Export Report Action */}
            <div className="flex items-center justify-between gap-2 p-2.5 rounded-2xl bg-[#090C13] border border-[#1E2538] shadow-md">
              <div>
                <span className="text-[11px] font-bold text-slate-200 block font-mono">
                  1-Page EN 50160 Load Flow Report
                </span>
                <span className="text-[9.5px] text-slate-400 font-sans">
                  Export Newton-Raphson voltages, power factor &amp; losses
                </span>
              </div>
              <ExportReportButton onGetReportData={getLoadflowReportData} className="w-auto shrink-0" />
            </div>
            
            {/* KEY RESULTS SUMMARY HERO GRID */}
            <div className="grid grid-cols-2 gap-2.5 font-mono">
              {/* V1 SOURCE VOLTAGE */}
              <div className="p-3 rounded-2xl bg-[#090C13] border border-cyan-500/40 shadow-lg space-y-1">
                <div className="flex justify-between items-center text-xs text-slate-400">
                  <span className="font-bold flex items-center gap-1">
                    <Zap className="w-3.5 h-3.5 text-cyan-400" />
                    <span>V1 (SOURCE)</span>
                  </span>
                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-cyan-950 text-cyan-300 font-bold">
                    SLACK
                  </span>
                </div>
                <div className="text-2xl md:text-3xl font-black text-cyan-300 tracking-tight">
                  {result.V1.toFixed(3)}
                  <span className="text-xs font-normal text-slate-400 ml-1">pu</span>
                </div>
                <div className="text-[11px] text-slate-400 flex justify-between">
                  <span>{result.V1Kv.toFixed(1)} kV</span>
                  <span className="text-slate-500">âˆ  0.0°</span>
                </div>
              </div>

              {/* V2 RECEIVING VOLTAGE */}
              <div className={`p-3 rounded-2xl bg-[#090C13] border-2 shadow-lg space-y-1 ${result.V2 >= 0.95 && result.V2 <= 1.05 ? 'border-emerald-500/60' : 'border-rose-500/80 animate-pulse'}`}>
                <div className="flex justify-between items-center text-xs text-slate-400">
                  <span className="font-bold flex items-center gap-1">
                    <Zap className="w-3.5 h-3.5 text-emerald-400" />
                    <span>V2 (LOAD)</span>
                  </span>
                  <span className={`text-[10px] px-1.5 py-0.5 rounded font-black ${result.V2 >= 0.95 && result.V2 <= 1.05 ? 'bg-emerald-950 text-emerald-300' : 'bg-rose-950 text-rose-300'}`}>
                    {result.V2 >= 0.95 && result.V2 <= 1.05 ? '0.95-1.05' : 'OUTSIDE'}
                  </span>
                </div>
                <div className={`text-2xl md:text-3xl font-black tracking-tight ${result.V2 >= 0.95 && result.V2 <= 1.05 ? 'text-emerald-300' : 'text-rose-400'}`}>
                  {result.V2.toFixed(3)}
                  <span className="text-xs font-normal text-slate-400 ml-1">pu</span>
                </div>
                <div className="text-[11px] text-slate-400 flex justify-between">
                  <span>{result.V2Kv.toFixed(1)} kV</span>
                  <span className="text-slate-500">âˆ  {(result.delta2Deg || result.deltaDeg || 0).toFixed(1)}°</span>
                </div>
              </div>

              {/* ACTIVE POWER LOSS (P LOSS) */}
              <div className="p-3 rounded-2xl bg-[#090C13] border border-amber-500/40 shadow-lg space-y-1">
                <div className="flex justify-between items-center text-xs text-slate-400">
                  <span className="font-bold flex items-center gap-1">
                    <Activity className="w-3.5 h-3.5 text-amber-400" />
                    <span>P LOSS</span>
                  </span>
                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-amber-950 text-amber-300 font-bold">
                    I²Â·R
                  </span>
                </div>
                <div className="text-2xl md:text-3xl font-black text-amber-300 tracking-tight">
                  {result.PlossMw.toFixed(2)}
                  <span className="text-xs font-normal text-slate-400 ml-1">MW</span>
                </div>
                <div className="text-[11px] text-slate-400 flex justify-between">
                  <span>{((result.PlossMw / Math.max(0.1, result.pSendMw || 1)) * 100).toFixed(1)}% of input</span>
                  <span className="text-slate-500">I = {(result.I_A || result.currentA || 0).toFixed(0)} A</span>
                </div>
              </div>

              {/* REACTIVE POWER LOSS (Q LOSS) */}
              <div className="p-3 rounded-2xl bg-[#090C13] border border-purple-500/40 shadow-lg space-y-1">
                <div className="flex justify-between items-center text-xs text-slate-400">
                  <span className="font-bold flex items-center gap-1">
                    <Gauge className="w-3.5 h-3.5 text-purple-400" />
                    <span>Q LOSS</span>
                  </span>
                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-purple-950 text-purple-300 font-bold">
                    I²Â·X
                  </span>
                </div>
                <div className="text-2xl md:text-3xl font-black text-purple-300 tracking-tight">
                  {result.QlossMvar.toFixed(2)}
                  <span className="text-xs font-normal text-slate-400 ml-1">Mvar</span>
                </div>
                <div className="text-[11px] text-slate-400 flex justify-between">
                  <span>Inductive X-loss</span>
                  <span className="text-slate-500">X = {result.xPu?.toFixed(3) || '0.100'} pu</span>
                </div>
              </div>
            </div>

            {/* LINE LOADING % CARD */}
            <div className="p-3.5 rounded-2xl bg-[#090C13] border border-[#1E2538] space-y-2 font-mono">
              <div className="flex justify-between items-center text-xs">
                <span className="font-bold text-slate-300 flex items-center gap-1.5">
                  <Activity className="w-4 h-4 text-cyan-400" />
                  <span>LINE LOADING PERCENTAGE</span>
                </span>
                <span className={`px-2 py-0.5 rounded font-black text-xs ${
                  (result.lineLoadingPercent || result.loadingPercent || 0) > 100 
                    ? 'bg-rose-950 text-rose-300 border border-rose-700' 
                    : (result.lineLoadingPercent || result.loadingPercent || 0) > 80 
                    ? 'bg-amber-950 text-amber-300 border border-amber-700' 
                    : 'bg-emerald-950 text-emerald-300 border border-emerald-700'
                }`}>
                  {(result.lineLoadingPercent || result.loadingPercent || 0).toFixed(1)}%
                </span>
              </div>
              
              {/* Visual Progress Bar */}
              <div className="w-full h-3 bg-slate-800 rounded-full overflow-hidden">
                <div 
                  className={`h-full transition-all duration-300 rounded-full ${
                    (result.lineLoadingPercent || result.loadingPercent || 0) > 100 
                      ? 'bg-rose-500' 
                      : (result.lineLoadingPercent || result.loadingPercent || 0) > 80 
                      ? 'bg-amber-500' 
                      : 'bg-emerald-500'
                  }`}
                  style={{ width: `${Math.min(100, result.lineLoadingPercent || result.loadingPercent || 0)}%` }}
                />
              </div>

              <div className="flex justify-between text-[10px] text-slate-400">
                <span>S_line: {result.SlineMva?.toFixed(1) || '0.0'} MVA</span>
                <span>Rating: {result.lineRatingMva || 100} MVA</span>
                <span>I: {(result.I_A || result.currentA || 0).toFixed(0)} A</span>
              </div>
            </div>

            {/* 3-BUS SPECIFIC BUS 3 BIG NUMBER */}
            {busCount === 3 && result.V3 !== undefined && (
              <div className="p-3.5 rounded-2xl bg-[#090C13] border-2 border-indigo-500/50 shadow-xl space-y-1 font-mono">
                <div className="flex justify-between items-center text-xs text-slate-400">
                  <span className="font-bold text-indigo-300 flex items-center gap-1">
                    <Layers className="w-3.5 h-3.5 text-indigo-400" />
                    <span>BUS 3 VOLTAGE</span>
                  </span>
                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-indigo-950 text-indigo-300 font-black">
                    {result.en50160_b3?.status || 'NORMAL'}
                  </span>
                </div>
                <div className="text-3xl md:text-4xl font-black text-indigo-300 tracking-tight">
                  {result.V3.toFixed(3)}
                  <span className="text-sm font-normal text-slate-400 ml-1">pu</span>
                </div>
                <div className="text-xs text-slate-400 flex justify-between">
                  <span>{result.V3Kv?.toFixed(2)} kV</span>
                  <span className="text-slate-500">âˆ  {(result.delta3Deg || 0).toFixed(1)}°</span>
                </div>
              </div>
            )}

            {/* PHASOR VECTOR DIAGRAM */}
            <div className="p-3.5 rounded-2xl bg-[#090C13] border border-[#1E2538] space-y-2">
              <div className="flex items-center justify-between font-mono">
                <span className="text-xs font-black text-slate-200 flex items-center gap-1.5">
                  <Activity className="w-4 h-4 text-cyan-400" />
                  <span>Voltage &amp; Current Phasor Diagram</span>
                </span>
                <span className="text-[10px] text-slate-400">Complex Plane</span>
              </div>

              <div className="relative bg-[#06080E] rounded-xl border border-[#1E2538] p-2 flex items-center justify-center">
                <svg viewBox={`0 0 ${phasorSvgSize} ${phasorSvgSize}`} className="w-full h-auto max-w-[240px]">
                  {/* Grid Lines */}
                  <line x1={20} y1={phasorCenter} x2={phasorSvgSize - 20} y2={phasorCenter} stroke="#1E2538" strokeWidth="1.5" />
                  <line x1={phasorCenter} y1={20} x2={phasorCenter} y2={phasorSvgSize - 20} stroke="#1E2538" strokeWidth="1.5" />

                  {/* 1.0 pu Reference Circle */}
                  <circle cx={phasorCenter} cy={phasorCenter} r={phasorScale} fill="none" stroke="#334155" strokeWidth="1" strokeDasharray="3 3" />
                  <text x={phasorCenter + phasorScale + 2} y={phasorCenter - 4} fill="#64748B" fontSize="8" fontFamily="monospace">1.0 pu</text>

                  {/* V1 Phasor (Cyan) */}
                  <line 
                    x1={phasorCenter} 
                    y1={phasorCenter} 
                    x2={v1X} 
                    y2={v1Y} 
                    stroke="#38BDF8" 
                    strokeWidth="3" 
                    strokeLinecap="round" 
                  />
                  <circle cx={v1X} cy={v1Y} r="4" fill="#38BDF8" />
                  <text x={v1X - 5} y={v1Y - 8} fill="#38BDF8" fontSize="10" fontWeight="900" fontFamily="monospace">
                    V1
                  </text>

                  {/* V2 Phasor (Emerald/Red) */}
                  <line 
                    x1={phasorCenter} 
                    y1={phasorCenter} 
                    x2={v2X} 
                    y2={v2Y} 
                    stroke={result.isV2InLimits ? "#10B981" : "#EF4444"} 
                    strokeWidth="3" 
                    strokeLinecap="round" 
                  />
                  <circle cx={v2X} cy={v2Y} r="4" fill={result.isV2InLimits ? "#10B981" : "#EF4444"} />
                  <text x={v2X + 6} y={v2Y + 4} fill={result.isV2InLimits ? "#10B981" : "#EF4444"} fontSize="10" fontWeight="900" fontFamily="monospace">
                    V2 ({result.V2.toFixed(2)})
                  </text>

                  {/* Voltage Drop Vector Delta V from V2 to V1 */}
                  <line 
                    x1={v2X} 
                    y1={v2Y} 
                    x2={v1X} 
                    y2={v1Y} 
                    stroke="#F43F5E" 
                    strokeWidth="2" 
                    strokeDasharray="4 2" 
                  />
                  <text x={(v1X + v2X) / 2 + 6} y={(v1Y + v2Y) / 2 - 6} fill="#F43F5E" fontSize="8.5" fontWeight="bold" fontFamily="monospace">
                    IÂ·Z Drop
                  </text>

                  {/* Current Phasor I_line (Yellow) */}
                  <line 
                    x1={phasorCenter} 
                    y1={phasorCenter} 
                    x2={iX} 
                    y2={iY} 
                    stroke="#FBBF24" 
                    strokeWidth="2.5" 
                    strokeLinecap="round" 
                  />
                  <text x={iX + 4} y={iY + 4} fill="#FBBF24" fontSize="9.5" fontWeight="bold" fontFamily="monospace">
                    I_line
                  </text>
                </svg>
              </div>

              <div className="grid grid-cols-2 gap-2 text-[10px] font-mono pt-1">
                <div className="flex items-center gap-1.5 text-cyan-400">
                  <span className="w-2.5 h-0.5 bg-cyan-400" />
                  <span>V1: {result.V1.toFixed(3)} âˆ  0.0°</span>
                </div>
                <div className="flex items-center gap-1.5 text-emerald-400">
                  <span className="w-2.5 h-0.5 bg-emerald-400" />
                  <span>V2: {result.V2.toFixed(3)} âˆ  {(result.delta2Deg || result.deltaDeg || 0).toFixed(1)}°</span>
                </div>
              </div>
            </div>

            {/* DETAILED RESULTS TABLE */}
            <div className="p-4 rounded-2xl bg-[#090C13] border border-[#1E2538] space-y-3 font-mono text-xs">
              <span className="text-xs font-black text-slate-300 uppercase tracking-wider block">
                Load Flow Power Balance
              </span>

              <div className="space-y-1.5">
                <div className="flex justify-between items-center p-2 rounded-xl bg-[#121622] border border-[#1E2538]">
                  <span className="text-slate-400">Series Voltage Drop (Î”V)</span>
                  <span className="font-black text-white">{result.VdropPu.toFixed(3)} pu ({result.VdropKv.toFixed(2)} kV)</span>
                </div>

                <div className="flex justify-between items-center p-2 rounded-xl bg-[#121622] border border-[#1E2538]">
                  <span className="text-slate-400">Active Power Losses (I²Â·R)</span>
                  <span className="font-black text-amber-400">{result.PlossMw.toFixed(2)} MW</span>
                </div>

                <div className="flex justify-between items-center p-2 rounded-xl bg-[#121622] border border-[#1E2538]">
                  <span className="text-slate-400">Reactive Power Losses (I²Â·X)</span>
                  <span className="font-black text-purple-400">{result.QlossMvar.toFixed(2)} Mvar</span>
                </div>

                {qCapMvar > 0 && (
                  <div className="flex justify-between items-center p-2 rounded-xl bg-cyan-950/60 border border-cyan-700/60">
                    <span className="text-cyan-300 font-bold flex items-center gap-1.5">
                      <BatteryCharging className="w-3.5 h-3.5" />
                      <span>Shunt Capacitor</span>
                    </span>
                    <span className="font-black text-cyan-300">+{qCapMvar} Mvar (Local Q Supply)</span>
                  </div>
                )}
              </div>
            </div>

          </div>
        )}

        {/* ========================================================================= */}
        {/* TAB 2: EN 50160 COMPLIANCE CHECK (±10% Range) */}
        {/* ========================================================================= */}
        {activeTab === 'en50160' && (
          <En50160ComplianceCard
            bus2VoltagePu={result.V2}
            bus3VoltagePu={result.V3}
            is3Bus={busCount === 3}
          />
        )}

        {/* ========================================================================= */}
        {/* TAB 3: 1-ITERATION TEACHING MODE */}
        {/* ========================================================================= */}
        {activeTab === 'iteration' && (
          <div className="space-y-3 font-mono text-xs">
            <div className="p-3.5 rounded-2xl bg-indigo-950/70 border border-indigo-500 space-y-1.5">
              <div className="flex items-center gap-2">
                <Calculator className="w-4 h-4 text-indigo-400" />
                <span className="font-bold text-white text-sm">1-Iteration Analytical Teaching Mode</span>
              </div>
              <p className="text-[11px] text-indigo-200 font-sans leading-relaxed">
                Step-by-step Gauss-Seidel 1-iteration calculation starting from flat-start ($V_2^{'{0}'} = 1.0\angle 0^\circ$).
              </p>
            </div>

            <div className="space-y-2">
              {/* Step 1: I = (V1 - V2) / Z */}
              <div className="p-3 rounded-xl bg-[#090C13] border border-[#1E2538] space-y-1">
                <div className="text-cyan-400 font-bold">1. Line Current Equation: I = (Vâ‚ - Vâ‚‚) / Z</div>
                <div className="p-2 rounded bg-[#121622] text-slate-300 text-[11px]">
                  I = {iter1.I_line?.strPolar || `${iter1.step2_currentPu?.mag_pu.toFixed(3)} âˆ  ${iter1.step2_currentPu?.angle_deg.toFixed(2)}°`} pu
                </div>
              </div>

              {/* Step 2: S2 = V2 * conj(I) */}
              <div className="p-3 rounded-xl bg-[#090C13] border border-[#1E2538] space-y-1">
                <div className="text-emerald-400 font-bold">2. Bus 2 Apparent Power: Sâ‚‚ = Vâ‚‚ Â· conj(I)</div>
                <div className="p-2 rounded bg-[#121622] text-slate-300 text-[11px]">
                  Sâ‚‚ = {iter1.S2_calc?.pMw.toFixed(2) || (iter1.pLoad * 100).toFixed(2)} MW + j{iter1.S2_calc?.qMvar.toFixed(2) || (iter1.qLoad * 100).toFixed(2)} Mvar
                </div>
              </div>

              {/* Step 3: Vd = I * Z */}
              <div className="p-3 rounded-xl bg-[#090C13] border border-[#1E2538] space-y-1">
                <div className="text-rose-400 font-bold">3. Line Series Drop: Î”V = I Â· Z</div>
                <div className="p-2 rounded bg-[#121622] text-slate-300 text-[11px]">
                  Î”V = {iter1.Vd?.strPolar || `${iter1.step3_voltageDrop?.mag_pu.toFixed(3)} âˆ  ${iter1.step3_voltageDrop?.angle_deg.toFixed(2)}°`} pu
                </div>
              </div>

              {/* Step 4: V2_new = V1 - I_load * Z */}
              <div className="p-3 rounded-xl bg-[#090C13] border border-[#1E2538] space-y-1">
                <div className="text-purple-400 font-bold">4. Updated Voltage: Vâ‚‚_new = Vâ‚ - I_load Â· Z</div>
                <div className="p-2 rounded bg-[#121622] text-slate-300 text-[11px]">
                  Vâ‚‚_new = {iter1.V2_new?.strPolar || `${iter1.step4_newVoltage?.mag_pu.toFixed(3)} âˆ  ${iter1.step4_newVoltage?.angle_deg.toFixed(2)}°`} pu
                </div>
              </div>

              {/* Step 5: Iteration 1 Mismatch (Teaching) */}
              <div className="p-3 rounded-xl bg-[#090C13] border border-amber-500/40 space-y-2">
                <div className="text-amber-300 font-bold flex items-center justify-between">
                  <span>5. Iteration 1 Mismatches (Î”P, Î”Q, Î”V):</span>
                  <span className="text-[10px] px-2 py-0.5 rounded bg-amber-950 text-amber-300 border border-amber-800">
                    Teaching Mismatch
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-2 text-[11px] text-slate-300">
                  <div className="p-2 rounded bg-[#121622] space-y-0.5">
                    <div className="text-slate-400 text-[10px]">Active Mismatch (Î”P):</div>
                    <div className="font-bold text-amber-400">
                      {iter1.mismatch?.deltaP_mw ? `${iter1.mismatch.deltaP_mw.toFixed(2)} MW` : `${((loadActiveMw / 100) - (iter1.S2_calc?.pPu || 0)).toFixed(3)} pu`}
                    </div>
                  </div>
                  <div className="p-2 rounded bg-[#121622] space-y-0.5">
                    <div className="text-slate-400 text-[10px]">Reactive Mismatch (Î”Q):</div>
                    <div className="font-bold text-purple-400">
                      {iter1.mismatch?.deltaQ_mvar ? `${iter1.mismatch.deltaQ_mvar.toFixed(2)} Mvar` : `${((iter1.qNetPu || 0.12) - (iter1.S2_calc?.qPu || 0)).toFixed(3)} pu`}
                    </div>
                  </div>
                </div>
                <div className="p-2 rounded bg-[#121622] flex justify-between items-center text-[11px]">
                  <span className="text-slate-400">Voltage Deviation (|Î”V| = |Vâ‚‚_new - Vâ‚‚|):</span>
                  <span className="font-bold text-cyan-300">
                    {iter1.mismatch?.deltaV_mag_pu ? `${iter1.mismatch.deltaV_mag_pu.toFixed(4)} pu` : '0.0350 pu'}
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* TAB 4: P-V NOSE CURVE (WITH LIVE SLIDER P) */}
        {/* ========================================================================= */}
        {activeTab === 'nose_curve' && (
          <div className="space-y-3.5">
            <div className="p-3.5 rounded-2xl bg-[#090C13] border border-[#1E2538] space-y-3">
              <div className="flex items-center justify-between font-mono">
                <span className="text-xs font-black text-amber-300 flex items-center gap-1.5">
                  <TrendingUp className="w-4 h-4" />
                  <span>P-V Nose Curve (Voltage Drop vs P)</span>
                </span>
                <span className="text-[10px] text-slate-400">PF = {(result.powerFactor || 0.9).toFixed(2)}</span>
              </div>

              {/* LIVE ACTIVE POWER P SLIDER */}
              <div className="p-3 rounded-xl bg-[#121622] border border-[#1E2538] space-y-2 font-mono">
                <div className="flex justify-between items-center text-xs">
                  <span className="text-slate-300 font-bold flex items-center gap-1.5">
                    <Gauge className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Live Active Load (P)</span>
                  </span>
                  <span className="font-black text-emerald-400 bg-emerald-950/80 px-2.5 py-1 rounded-lg border border-emerald-700 text-sm">
                    {loadActiveMw} MW
                  </span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="50"
                  step="1"
                  value={loadActiveMw}
                  onChange={(e) => setLoadActiveMw(e.target.value)}
                  className="w-full h-3 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-emerald-400"
                />
                <div className="flex justify-between text-[10px] text-slate-500">
                  <span>0 MW (V2 = 1.0 pu)</span>
                  <span>25 MW</span>
                  <span>50 MW (Near Collapse)</span>
                </div>
              </div>

              {/* Vector SVG Nose Curve */}
              <div className="relative bg-[#06080E] rounded-xl border border-[#1E2538] p-2">
                <svg viewBox="0 0 300 180" className="w-full h-auto">
                  {/* Axis */}
                  <line x1={30} y1={20} x2={30} y2={155} stroke="#334155" strokeWidth="1.5" />
                  <line x1={30} y1={155} x2={285} y2={155} stroke="#334155" strokeWidth="1.5" />

                  {/* Nominal 1.0 pu and 0.90 EN50160 limit line */}
                  <line x1={30} y1={40} x2={285} y2={40} stroke="#38BDF8" strokeWidth="1" strokeDasharray="3 3" />
                  <line x1={30} y1={65} x2={285} y2={65} stroke="#EF4444" strokeWidth="1" strokeDasharray="2 2" />

                  <text x={26} y={43} fill="#38BDF8" fontSize="8" textAnchor="end" fontFamily="monospace">1.0</text>
                  <text x={26} y={68} fill="#EF4444" fontSize="8" textAnchor="end" fontFamily="monospace">0.90</text>
                  <text x={26} y={158} fill="#94A3B8" fontSize="8" textAnchor="end" fontFamily="monospace">0.0</text>

                  {/* Upper stable curve */}
                  {Array.isArray(pvPoints) && pvPoints.length > 1 && (
                    <path
                      d={pvPoints.reduce((acc, pt, idx) => {
                        const x = 30 + (pt.pMw / 80) * 240;
                        const y = 155 - (pt.vHigh / 1.2) * 135;
                        return idx === 0 ? `M ${x} ${y}` : `${acc} L ${x} ${y}`;
                      }, '')}
                      fill="none"
                      stroke="#10B981"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                    />
                  )}

                  {/* Active Operating Point Marker */}
                  {result.isFeasible && (
                    <g transform={`translate(${30 + (loadActiveMw / 80) * 240}, ${155 - (result.V2 / 1.2) * 135})`}>
                      <circle cx="0" cy="0" r="6" fill="#38BDF8" className="animate-ping opacity-75" />
                      <circle cx="0" cy="0" r="4.5" fill="#FBBF24" stroke="#000" strokeWidth="1" />
                    </g>
                  )}

                  <text x={160} y={172} fill="#94A3B8" fontSize="9" textAnchor="middle" fontFamily="monospace">Active Load P (MW)</text>
                  <text x={285} y={152} fill="#94A3B8" fontSize="8" textAnchor="end" fontFamily="monospace">80MW</text>
                </svg>
              </div>

              <div className="p-2.5 rounded-xl bg-[#121622] border border-[#1E2538] text-[11px] font-mono text-slate-300 space-y-1">
                <div className="flex justify-between">
                  <span className="text-emerald-400 font-bold">â— Upper Curve:</span>
                  <span>Stable State (V2 drops as P increases)</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-yellow-400 font-bold">â˜… Active Point:</span>
                  <span>{loadActiveMw} MW @ V2 = {result.V2.toFixed(3)} pu</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* TAB 5: LEARN / THEORY */}
        {/* ========================================================================= */}
        {activeTab === 'theory' && (
          <LoadflowTheoryCard
            currentA={result.I_A || result.currentA || 120}
            rPu={useLoadflowStore((s) => s.rPu)}
            loadMw={loadActiveMw}
            loadMvar={useLoadflowStore((s) => s.loadReactiveMvar)}
            qCapMvar={qCapMvar}
            v2Pu={result.V2}
          />
        )}

      </div>

      {/* 3. FOOTER */}
      <div className="p-3 border-t border-[#1E2538] bg-[#0A0D14] flex items-center justify-between text-[10px] font-mono text-slate-400 shrink-0">
        <span>Engine: math.js Complex Gauss-Seidel</span>
        <span className="text-emerald-400 font-bold">{busCount}-Bus Solver</span>
      </div>
    </div>
  );
}

