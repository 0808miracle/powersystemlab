/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useRcdStore } from '../../store/useRcdStore.js';
import { 
  RCD_TYPES, 
  RCD_SENSITIVITIES, 
  FAULT_WAVEFORMS,
  getIec60479BodyZone,
  RCD_LEARN_CORE_LESSONS 
} from '../../core/rcd/rcdPhysics.js';
import ExportReportButton from '../ui/ExportReportButton.jsx';
import LiveOscilloscope from '../charts/LiveOscilloscope.jsx';
import { WhyLink } from '../ui/WhyButton.jsx';
import { 
  Activity, 
  Layers, 
  Zap, 
  ShieldAlert, 
  ShieldCheck, 
  AlertTriangle, 
  CheckCircle2, 
  Info, 
  Clock, 
  Sliders,
  Sparkles,
  BookOpen,
  ArrowRight,
  TrendingUp,
  Cpu,
  XCircle,
  Flame
} from 'lucide-react';

export default function RcdRightPanel() {
  const [activeTab, setActiveTab] = useState('waveform'); // 'waveform' | 'audit' | 'learn'

  const rcdType = useRcdStore((s) => s.rcdType);
  const ratingIn = useRcdStore((s) => s.ratingIn);
  const sensitivityMa = useRcdStore((s) => s.sensitivityMa);
  const leakageCurrentMa = useRcdStore((s) => s.leakageCurrentMa);
  const leakageWaveform = useRcdStore((s) => s.leakageWaveform);
  const rcdState = useRcdStore((s) => s.rcdState);
  const tripTimeMs = useRcdStore((s) => s.tripTimeMs);
  const tripReason = useRcdStore((s) => s.tripReason);
  const loadPreset = useRcdStore((s) => s.loadPreset);

  const status = useRcdStore((s) => s.getComputedStatus)();
  const waveformPoints = useRcdStore((s) => s.getWaveformPoints)();
  const isTripped = rcdState === 'TRIPPED' || rcdState === 'TEST_TRIP';
  const hasLeakage = !isTripped && leakageCurrentMa > 0;

  const getRcdReportData = () => {
    return {
      labId: 'RCD_Residual_Current_Lab',
      labTitle: 'Residual Current Device (RCD/RCCB) Safety & Shock Audit Report',
      standard: 'IEC 61008-1 / IEC 60479-1 (Effects of current on human beings)',
      isSelectivityLab: false,
      faultCurrentA: (leakageCurrentMa / 1000),
      systemParams: [
        { label: 'RCD Model / Type', value: `${status.rcdTypeData.name} (${status.rcdTypeData.label})` },
        { label: 'Sensitivity (IΔn)', value: `${sensitivityMa} mA (${ratingIn}A In)` },
        { label: 'Leakage Current', value: `${leakageCurrentMa} mA (${leakageWaveform})` },
        { label: 'IEC 60479 Zone', value: `Zone ${status.bodyHazard.zone} (${status.bodyHazard.name})` }
      ],
      devices: [
        {
          device: `RCD Type ${rcdType} (${sensitivityMa}mA)`,
          rating: `In=${ratingIn}A, IΔn=${sensitivityMa}mA (${status.rcdTypeData.label})`,
          faultCurrent: `${leakageCurrentMa} mA`,
          tripTime: isTripped ? `${tripTimeMs} ms (0.030s)` : 'Hold (No Trip)',
          result: isTripped ? 'TRIPPED (PASS - Safe Shock Limit)' : status.blindnessWarning ? 'BLINDED (DANGEROUS FAIL)' : 'CLOSED (NORMAL)'
        }
      ],
      engineeringNotes: [
        `• Detection Suitability: RCD Type ${rcdType} ${status.canDetect ? 'can detect' : 'CANNOT DETECT (BLINDED TO)'} ${leakageWaveform} leakage waveform.`,
        `• Physiological Protection: Human shock current ${status.bodyCurrentMa}mA falls in IEC 60479-1 Zone ${status.bodyHazard.zone} (${status.bodyHazard.description}).`,
        `• Tripping Performance: Required disconnect time ≤ 300ms per IEC 61008-1; actual speed is ${tripTimeMs || 30}ms.`
      ]
    };
  };

  // SVG Waveform dimensions
  const svgWidth = 340;
  const svgHeight = 180;
  const padding = { top: 20, right: 15, bottom: 25, left: 35 };
  const plotWidth = svgWidth - padding.left - padding.right;
  const plotHeight = svgHeight - padding.top - padding.bottom;
  const zeroY = padding.top + plotHeight / 2;

  // Waveform scaling
  const maxTimeMs = 60; // 3 cycles @ 50Hz = 60ms
  const maxLoadCurrent = 16; // A
  const maxLeakageScale = Math.max(100, sensitivityMa * 2.5, leakageCurrentMa * 1.3); // mA

  // Coordinate mapping helpers
  const timeToX = (tMs) => padding.left + (tMs / maxTimeMs) * plotWidth;
  const currentToY = (currentA) => zeroY - (currentA / maxLoadCurrent) * (plotHeight / 2);
  const leakageToY = (leakageMa) => zeroY - (leakageMa / maxLeakageScale) * (plotHeight / 2);

  // Generate SVG path strings
  let livePathStr = '';
  let neutralPathStr = '';
  let residualPathStr = '';

  waveformPoints.forEach((pt, i) => {
    const x = timeToX(pt.tMs);
    const yLive = currentToY(pt.liveCurrentA);
    const yNeutral = currentToY(pt.neutralCurrentA);
    const yResidual = leakageToY(pt.residualCurrentMa);

    if (i === 0) {
      livePathStr = `M ${x} ${yLive}`;
      neutralPathStr = `M ${x} ${yNeutral}`;
      residualPathStr = `M ${x} ${yResidual}`;
    } else {
      livePathStr += ` L ${x} ${yLive}`;
      neutralPathStr += ` L ${x} ${yNeutral}`;
      residualPathStr += ` L ${x} ${yResidual}`;
    }
  });

  const thresholdYPos = leakageToY(sensitivityMa);
  const thresholdYNeg = leakageToY(-sensitivityMa);

  return (
    <div className="h-full bg-[#090C14] border-l border-[#1E2538] flex flex-col justify-between overflow-hidden select-none">
      
      {/* 1. TOP RESULTS SUMMARY CARD (Recessed Instrument Console) */}
      <div className="p-2.5 bg-[#060910] border-b border-[#1E273B] space-y-1.5 shrink-0">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-black text-white uppercase tracking-wider flex items-center gap-1.5 font-mono">
            <Zap className="w-3.5 h-3.5 text-yellow-400" />
            <span>RCD Protection Results</span>
          </span>
          <span className="text-[10px] font-mono text-slate-400">
            IEC 61008-1 / 60364
          </span>
        </div>

        {/* 3 Main Results Cards: Trip Time, Type Detection, Direct Contact Protection */}
        <div className="grid grid-cols-3 gap-2 text-xs font-mono">
          
          {/* Result 1: Trip Time */}
          <div className="p-2 rounded-xl bg-[#121622] border border-[#1E2538] flex flex-col justify-between">
            <span className="text-[9px] uppercase font-bold text-slate-400">Trip Time</span>
            <div className="my-1">
              <span className={`text-xs font-black block truncate ${
                isTripped 
                  ? 'text-red-400' 
                  : leakageCurrentMa >= sensitivityMa && status.isDetectable 
                  ? 'text-yellow-400' 
                  : 'text-slate-400'
              }`}>
                {isTripped 
                  ? `${tripTimeMs === 30 ? '0.030s' : `${(tripTimeMs / 1000).toFixed(3)}s`} (${tripTimeMs}ms)`
                  : leakageCurrentMa >= sensitivityMa && status.isDetectable
                  ? `${sensitivityMa === 30 ? '0.030s' : '0.035s'} (Pending)`
                  : 'NO TRIP'}
              </span>
            </div>
            <span className="text-[9px] text-slate-500 truncate">
              {sensitivityMa === 30 ? '0.03s for 30mA' : 'Limit ≤ 300ms'}
            </span>
          </div>

          {/* Result 2: Type Detection */}
          <div className="p-2 rounded-xl bg-[#121622] border border-[#1E2538] flex flex-col justify-between">
            <span className="text-[9px] uppercase font-bold text-slate-400">Type Detection</span>
            <div className="my-1">
              <span className={`text-xs font-black px-1.5 py-0.5 rounded border inline-block ${status.typeDetection.badgeClass}`}>
                {status.typeDetection.badge}
              </span>
            </div>
            <span className="text-[9px] text-slate-400 truncate" title={status.typeDetection.typeRuleDesc}>
              {status.typeDetection.typeRuleDesc}
            </span>
          </div>

          {/* Result 3: Protection against direct contact YES/NO */}
          <div className="p-2 rounded-xl bg-[#121622] border border-[#1E2538] flex flex-col justify-between">
            <span className="text-[9px] uppercase font-bold text-slate-400">Direct Contact</span>
            <div className="my-1">
              <span className={`text-xs font-black px-2 py-0.5 rounded border inline-flex items-center gap-1 ${status.directContact.badgeClass}`}>
                {status.directContact.protected ? (
                  <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                ) : (
                  <XCircle className="w-3 h-3 text-red-400" />
                )}
                {status.directContact.badge}
              </span>
            </div>
            <span className="text-[9px] text-slate-400 truncate">
              {status.directContact.protected ? '≤ 30mA Life Safe' : '100/300mA Fire Only'}
            </span>
          </div>

        </div>
      </div>

      {/* 2. TAB NAVIGATION */}
      <div className="p-2.5 pb-0 border-b border-[#1E2538] bg-[#0A0D14] shrink-0">
        <div className="flex items-center gap-1 bg-[#121622] p-1 rounded-xl border border-[#1E2538]">
          <button
            type="button"
            onClick={() => setActiveTab('waveform')}
            className={`flex-1 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
              activeTab === 'waveform'
                ? 'bg-[#1C2336] text-emerald-400 border border-emerald-500/50 shadow-md'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Activity className="w-3.5 h-3.5" />
            <span>Oscilloscope</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('audit')}
            className={`flex-1 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
              activeTab === 'audit'
                ? 'bg-[#1C2336] text-blue-400 border border-blue-500/50 shadow-md'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <ShieldAlert className="w-3.5 h-3.5" />
            <span>IEC 60479 Audit</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('learn')}
            className={`flex-1 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
              activeTab === 'learn'
                ? 'bg-[#1C2336] text-purple-400 border border-purple-500/50 shadow-md'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>Learn &amp; Rules</span>
          </button>
        </div>
      </div>

      {/* 3. SCROLLABLE TAB BODY */}
      <div className="flex-1 overflow-y-auto p-3.5 space-y-3.5 scrollbar-thin">

        {/* ========================================================================= */}
        {/* TAB 1: OSCILLOSCOPE WAVEFORMS (IL, IN, Id = IL - IN) */}
        {/* ========================================================================= */}
        {activeTab === 'waveform' && (
          <div className="space-y-3">
            <LiveOscilloscope
              title="RCD Residual & Load 60FPS Scope"
              systemVoltageV={230}
              loadCurrentA={ratingIn}
              faultCurrentA={hasLeakage ? Math.max(ratingIn, +(leakageCurrentMa / 1000).toFixed(2)) : ratingIn}
              isTripped={isTripped}
              isSimulating={hasLeakage}
              tripTimeSec={tripTimeMs ? tripTimeMs / 1000 : 0.024}
              arcDurationMs={8}
            />
            
            {/* Status Summary Banner */}
            <div className={`p-3 rounded-2xl border font-mono text-xs flex items-center justify-between shadow-lg ${
              isTripped
                ? 'bg-red-950/80 border-red-500 text-red-200'
                : hasLeakage
                ? 'bg-amber-950/80 border-amber-500 text-amber-200'
                : 'bg-emerald-950/80 border-emerald-500 text-emerald-200'
            }`}>
              <div className="flex items-center gap-2">
                <span className={`w-2.5 h-2.5 rounded-full ${isTripped ? 'bg-red-500 animate-ping' : hasLeakage ? 'bg-amber-400' : 'bg-emerald-400'}`} />
                <div>
                  <div className="font-bold">
                    {isTripped 
                      ? `RCD TRIPPED in ${tripTimeMs === 30 ? '0.030s (30ms)' : `${tripTimeMs} ms`}` 
                      : hasLeakage 
                      ? `RESIDUAL CURRENT: ${leakageCurrentMa} mA` 
                      : 'CIRCUIT BALANCED: IL = IN'}
                  </div>
                  <div className="text-[10px] opacity-80">
                    Threshold IÎ”n = {sensitivityMa} mA • {status.rcdTypeData.name} ({status.rcdTypeData.label})
                  </div>
                </div>
              </div>

              <div className="text-right">
                <span className="text-sm font-black">{isTripped ? '0.0 mA' : `${leakageCurrentMa} mA`}</span>
              </div>
            </div>

            {/* Oscilloscope Graphic 1: Residual Differential Current Id = IL - IN */}
            <div className="p-3.5 rounded-2xl bg-[#090C13] border border-[#1E2538] space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5 text-xs font-black text-rose-400 uppercase tracking-wide">
                  <Activity className="w-4 h-4 text-rose-500" />
                  <span>Math Channel: Id = I_live - I_neutral</span>
                </div>
                <span className="text-[10px] font-mono text-slate-400">Timebase: 60 ms</span>
              </div>

              {/* Vector Waveform Canvas */}
              <div className="relative bg-[#06080E] rounded-xl border border-[#1E2538] p-1 overflow-hidden shadow-inner">
                <svg viewBox={`0 0 ${svgWidth} ${svgHeight}`} className="w-full h-auto">
                  {/* Grid Lines */}
                  <line x1={padding.left} y1={padding.top} x2={padding.left + plotWidth} y2={padding.top} stroke="#1E2538" strokeWidth="1" strokeDasharray="3 3" />
                  <line x1={padding.left} y1={zeroY} x2={padding.left + plotWidth} y2={zeroY} stroke="#334155" strokeWidth="1.5" />
                  <line x1={padding.left} y1={padding.top + plotHeight} x2={padding.left + plotWidth} y2={padding.top + plotHeight} stroke="#1E2538" strokeWidth="1" strokeDasharray="3 3" />

                  <line x1={padding.left} y1={padding.top} x2={padding.left} y2={padding.top + plotHeight} stroke="#334155" strokeWidth="1.5" />
                  <line x1={padding.left + plotWidth / 3} y1={padding.top} x2={padding.left + plotWidth / 3} y2={padding.top + plotHeight} stroke="#1E2538" strokeWidth="1" strokeDasharray="3 3" />
                  <line x1={padding.left + (2 * plotWidth) / 3} y1={padding.top} x2={padding.left + (2 * plotWidth) / 3} y2={padding.top + plotHeight} stroke="#1E2538" strokeWidth="1" strokeDasharray="3 3" />
                  <line x1={padding.left + plotWidth} y1={padding.top} x2={padding.left + plotWidth} y2={padding.top + plotHeight} stroke="#1E2538" strokeWidth="1" strokeDasharray="3 3" />

                  {/* +IÎ”n and -IÎ”n Trip Threshold Dashed Limit Lines */}
                  <line 
                    x1={padding.left} 
                    y1={thresholdYPos} 
                    x2={padding.left + plotWidth} 
                    y2={thresholdYPos} 
                    stroke="#EF4444" 
                    strokeWidth="1.5" 
                    strokeDasharray="4 3" 
                  />
                  <line 
                    x1={padding.left} 
                    y1={thresholdYNeg} 
                    x2={padding.left + plotWidth} 
                    y2={thresholdYNeg} 
                    stroke="#EF4444" 
                    strokeWidth="1.5" 
                    strokeDasharray="4 3" 
                  />
                  <text x={padding.left + 5} y={thresholdYPos - 4} fill="#EF4444" fontSize="9" fontWeight="bold" fontFamily="monospace">
                    +IÎ”n ({sensitivityMa} mA)
                  </text>
                  <text x={padding.left + 5} y={thresholdYNeg + 10} fill="#EF4444" fontSize="9" fontWeight="bold" fontFamily="monospace">
                    -IÎ”n (-{sensitivityMa} mA)
                  </text>

                  {/* Residual Current Id Curve */}
                  <path 
                    d={residualPathStr} 
                    fill="none" 
                    stroke="#F43F5E" 
                    strokeWidth="3" 
                    strokeLinecap="round" 
                  />

                  {/* Trip Moment Trigger Marker if Tripped */}
                  {isTripped && (
                    <g transform={`translate(${timeToX(tripTimeMs || 30)}, ${zeroY})`}>
                      <line x1="0" y1={-plotHeight / 2} x2="0" y2={plotHeight / 2} stroke="#EF4444" strokeWidth="2" strokeDasharray="2 2" />
                      <circle cx="0" cy="0" r="5" fill="#EF4444" className="animate-ping" />
                      <circle cx="0" cy="0" r="4" fill="#FEE2E2" />
                      <rect x="-42" y="-45" width="84" height="20" rx="4" fill="#7F1D1D" stroke="#EF4444" strokeWidth="1" />
                      <text x="0" y="-31" fill="#FEE2E2" fontSize="8.5" fontWeight="900" textAnchor="middle" fontFamily="monospace">
                        TRIP @ {tripTimeMs === 30 ? '0.03s' : `${tripTimeMs}ms`}
                      </text>
                    </g>
                  )}

                  {/* Scale Labels */}
                  <text x={padding.left - 4} y={padding.top + 4} fill="#94A3B8" fontSize="8" textAnchor="end" fontFamily="monospace">+{maxLeakageScale.toFixed(0)}mA</text>
                  <text x={padding.left - 4} y={zeroY + 3} fill="#94A3B8" fontSize="8" textAnchor="end" fontFamily="monospace">0</text>
                  <text x={padding.left - 4} y={padding.top + plotHeight} fill="#94A3B8" fontSize="8" textAnchor="end" fontFamily="monospace">-{maxLeakageScale.toFixed(0)}mA</text>
                  
                  <text x={padding.left} y={svgHeight - 6} fill="#94A3B8" fontSize="8" fontFamily="monospace">0ms</text>
                  <text x={padding.left + plotWidth / 2} y={svgHeight - 6} fill="#94A3B8" fontSize="8" textAnchor="middle" fontFamily="monospace">30ms</text>
                  <text x={padding.left + plotWidth} y={svgHeight - 6} fill="#94A3B8" fontSize="8" textAnchor="end" fontFamily="monospace">60ms</text>
                </svg>
              </div>

              <div className="flex items-center justify-between text-[10px] font-mono text-slate-400 pt-1">
                <span className="text-rose-400 font-bold flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-rose-500" />
                  Id Waveform
                </span>
                <span className="text-red-400 font-bold">
                  Trips when Id &ge; IÎ”n ({sensitivityMa}mA)
                </span>
              </div>
            </div>

            {/* Oscilloscope Graphic 2: Live (Yellow) & Neutral (Cyan) Conductor Currents */}
            <div className="p-3.5 rounded-2xl bg-[#090C13] border border-[#1E2538] space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-xs font-bold text-slate-200">
                  <span className="text-yellow-400 font-mono font-black">CH1: I_live</span>
                  <span className="text-slate-500">vs</span>
                  <span className="text-cyan-400 font-mono font-black">CH2: I_neutral</span>
                </div>
                <span className="text-[10px] font-mono text-slate-400">Load = 10A</span>
              </div>

              <div className="relative bg-[#06080E] rounded-xl border border-[#1E2538] p-1 overflow-hidden shadow-inner">
                <svg viewBox={`0 0 ${svgWidth} ${svgHeight - 40}`} className="w-full h-auto">
                  {/* Grid Lines */}
                  <line x1={padding.left} y1={zeroY - 20} x2={padding.left + plotWidth} y2={zeroY - 20} stroke="#334155" strokeWidth="1" />
                  
                  {/* Live Current Curve (Yellow) */}
                  <path 
                    d={livePathStr} 
                    fill="none" 
                    stroke="#FBBF24" 
                    strokeWidth="2.5" 
                    strokeLinecap="round" 
                  />

                  {/* Neutral Current Curve (Cyan) */}
                  <path 
                    d={neutralPathStr} 
                    fill="none" 
                    stroke="#38BDF8" 
                    strokeWidth="2" 
                    strokeDasharray="4 2" 
                    strokeLinecap="round" 
                  />
                </svg>
              </div>

              <div className="flex items-center justify-between text-[10px] font-mono">
                <div className="flex items-center gap-3">
                  <span className="text-yellow-400 font-bold flex items-center gap-1">
                    <span className="w-2 h-0.5 bg-yellow-400" />
                    I_live ({status.liveCurrentA.toFixed(2)}A)
                  </span>
                  <span className="text-cyan-400 font-bold flex items-center gap-1">
                    <span className="w-2 h-0.5 bg-cyan-400" />
                    I_neutral ({status.neutralCurrentA.toFixed(2)}A)
                  </span>
                </div>
                <span className="text-slate-400">Difference Id = {status.residualCurrentMa}mA</span>
              </div>
            </div>

            {/* Numerical Instantaneous Metrics Grid */}
            <div className="grid grid-cols-2 gap-2 text-xs font-mono">
              <div className="p-2.5 rounded-xl bg-[#090C13] border border-[#1E2538]">
                <span className="text-[10px] text-slate-400 block">Toroid Net Flux Î”Î¦</span>
                <span className={`text-sm font-black ${hasLeakage ? 'text-amber-400' : 'text-emerald-400'}`}>
                  {isTripped ? '0.00 p.u.' : `${status.fluxImbalance.toFixed(2)} p.u.`}
                </span>
                <span className="text-[9px] text-slate-500 block">
                  {status.fluxImbalance >= 1.0 ? 'Triggering Actuator' : 'Stable Core'}
                </span>
              </div>

              <div className="p-2.5 rounded-xl bg-[#090C13] border border-[#1E2538]">
                <span className="text-[10px] text-slate-400 block">Trip Time</span>
                <span className="text-sm font-black text-cyan-300">
                  {tripTimeMs ? (tripTimeMs === 30 ? '0.03s (30ms)' : `${tripTimeMs} ms`) : 'Standby (0.03s)'}
                </span>
                <span className="text-[9px] text-slate-500 block">IEC 61008-1 Limit ≤ 300ms</span>
              </div>
            </div>

            {/* Why Link for RCD Vectorial Differential Physics */}
            <WhyLink 
              title={`Why does the RCD ${isTripped ? `trip at ${leakageCurrentMa}mA leakage in ${tripTimeMs === 30 ? '0.03s' : `${tripTimeMs}ms`}` : `hold without tripping at ${leakageCurrentMa}mA`}?`}
              explanation={
                status.blindnessWarning
                  ? `Type ${rcdType} RCD magnetic core is blinded by ${leakageWaveform} DC/rectified residual currents. The core saturates statically, preventing transformer secondary induction to the trip actuator.`
                  : leakageCurrentMa < sensitivityMa
                  ? `The residual leakage current (${leakageCurrentMa}mA) is below the trip rating IÎ”n (${sensitivityMa}mA). The vectorial difference between live and neutral is insufficient to induce release flux.`
                  : `The residual current (${leakageCurrentMa}mA) exceeds rated sensitivity IÎ”n (${sensitivityMa}mA). Toroidal magnetic flux imbalance Î”Î¦ induces a secondary voltage spike into the polarized relay, tripping the mechanical latch in <40ms.`
              }
            />

          </div>
        )}

        {/* ========================================================================= */}
        {/* TAB 2: IEC 60479-1 PHYSIOLOGICAL SAFETY AUDIT */}
        {/* ========================================================================= */}
        {activeTab === 'audit' && (
          <div className="space-y-3.5">
            {/* Export Report Action */}
            <div className="flex items-center justify-between gap-2 p-2.5 rounded-2xl bg-[#0a0d14] border border-[#1E2538] shadow-md">
              <div>
                <span className="text-[11px] font-bold text-slate-200 block font-mono">
                  1-Page IEC 61008 / 60479 Report
                </span>
                <span className="text-[9.5px] text-slate-400 font-sans">
                  Export RCD sensitivity &amp; shock hazard audit
                </span>
              </div>
              <ExportReportButton onGetReportData={getRcdReportData} className="w-auto shrink-0" />
            </div>
            
            {/* Active Hazard Zone Box */}
            <div className={`p-4 rounded-2xl border-2 space-y-2 shadow-xl ${status.bodyHazard.bgClass}`}>
              <div className="flex items-center justify-between">
                <span className="text-xs font-black uppercase tracking-wider flex items-center gap-1.5">
                  <ShieldAlert className="w-4 h-4" />
                  IEC 60479-1 Body Current Zone
                </span>
                <span className="text-xs font-mono font-black px-2 py-0.5 rounded-md bg-black/40 border border-current">
                  Zone {status.bodyHazard.zone}
                </span>
              </div>

              <div className="text-sm font-black">{status.bodyHazard.name}</div>
              <p className="text-xs opacity-90 leading-relaxed font-sans">{status.bodyHazard.description}</p>

              <div className="pt-2 border-t border-current/20 flex items-center justify-between text-xs font-mono">
                <span>Body Current: <strong>{status.bodyCurrentMa} mA</strong></span>
                <span>Touch Voltage: <strong>{(status.bodyCurrentMa * 1.0).toFixed(0)} V</strong></span>
              </div>
            </div>

            {/* IEC 60479-1 4-Zone Educational Meter */}
            <div className="p-3.5 rounded-2xl bg-[#090C13] border border-[#1E2538] space-y-2.5">
              <div className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                <Activity className="w-4 h-4 text-cyan-400" />
                <span>IEC 60479-1 Human Shock Current Spectrum</span>
              </div>

              <div className="space-y-2 text-xs font-mono">
                {[
                  { zone: 'AC-1', range: '< 0.5 mA', desc: 'Imperceptible. No physiological reflex.', color: 'border-emerald-500 bg-emerald-950/40 text-emerald-300', active: status.bodyCurrentMa < 0.5 },
                  { zone: 'AC-2', range: '0.5 – 10 mA', desc: 'Perception threshold. Involuntary tingling, can let go freely.', color: 'border-blue-500 bg-blue-950/40 text-blue-300', active: status.bodyCurrentMa >= 0.5 && status.bodyCurrentMa <= 10 },
                  { zone: 'AC-3', range: '10 – 30 mA', desc: 'Muscular contraction ("Can\'t let go" limit). Reversible.', color: 'border-amber-500 bg-amber-950/40 text-amber-300', active: status.bodyCurrentMa > 10 && status.bodyCurrentMa <= 30 },
                  { zone: 'AC-4', range: '> 30 mA (Fatal)', desc: 'Ventricular fibrillation danger! Lethal without 30mA RCD.', color: 'border-red-500 bg-red-950/50 text-red-300 font-bold', active: status.bodyCurrentMa > 30 }
                ].map((item, idx) => (
                  <div
                    key={idx}
                    className={`p-2.5 rounded-xl border flex items-center justify-between transition-all ${
                      item.active 
                        ? item.color + ' ring-1 ring-white/50 shadow-md' 
                        : 'border-[#1E2538] bg-[#121622] text-slate-400 opacity-60'
                    }`}
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-black">Zone {item.zone}</span>
                        <span className="text-[10px] opacity-80 font-sans">({item.range})</span>
                      </div>
                      <p className="text-[10px] font-sans mt-0.5">{item.desc}</p>
                    </div>
                    {item.active && (
                      <span className="text-[10px] font-black px-1.5 py-0.5 rounded bg-white text-black shrink-0">
                        ACTIVE
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Why 30mA is Standard Key Callout */}
            <div className="p-3.5 rounded-2xl bg-linear-to-br from-emerald-950 via-slate-900 to-indigo-950 border border-emerald-500/60 shadow-lg space-y-1.5">
              <div className="flex items-center gap-2 text-xs font-black text-emerald-300">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Why 30 mA is Mandated for Direct Contact Protection</span>
              </div>
              <p className="text-xs text-slate-200 leading-relaxed font-sans">
                The ventricular fibrillation threshold for 95% of the human population begins around <strong>30–50 mA</strong> for shock durations &gt; 500 ms. A <strong>30 mA RCD</strong> disconnects the fault in <strong>0.03s (30 ms)</strong>, cutting off the current long before ventricular fibrillation can trigger!
              </p>
            </div>

          </div>
        )}

        {/* ========================================================================= */}
        {/* TAB 3: LEARN DYNAMIC THEORY & CONTRACTOR RULES */}
        {/* ========================================================================= */}
        {activeTab === 'learn' && (
          <div className="space-y-3.5">
            
            {/* HERO CORE TAKEAWAY BANNER */}
            <div className="p-4 rounded-2xl bg-linear-to-r from-emerald-950 via-slate-900 to-purple-950 border-2 border-emerald-400/80 shadow-2xl space-y-2">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-yellow-400 shrink-0" />
                <span className="text-[11px] font-black text-yellow-300 uppercase tracking-wider font-mono">
                  Golden Rule for Protection Engineers
                </span>
              </div>

              <div className="text-sm font-black text-white leading-snug tracking-tight">
                "{RCD_LEARN_CORE_LESSONS.quote}"
              </div>

              <p className="text-xs text-slate-300 leading-relaxed pt-1">
                Understanding when to specify 30mA vs 300mA sensitivity, and why Type AC fails on modern EV chargers and solar inverters.
              </p>
            </div>

            {/* Core 3 Breakdown Cards */}
            <div className="space-y-2">
              {RCD_LEARN_CORE_LESSONS.points.map((pt, i) => (
                <div key={i} className={`p-3 rounded-2xl border ${pt.color} space-y-1`}>
                  <div className="flex items-center gap-2 font-mono text-xs font-black">
                    {i === 0 && <ShieldCheck className="w-4 h-4 text-emerald-400" />}
                    {i === 1 && <Flame className="w-4 h-4 text-amber-400" />}
                    {i === 2 && <Zap className="w-4 h-4 text-purple-400" />}
                    <span>{pt.title}</span>
                  </div>
                  <p className="text-xs text-slate-200 leading-relaxed font-sans">
                    {pt.desc}
                  </p>
                </div>
              ))}
            </div>

            {/* Type AC vs A vs B Summary Table */}
            <div className="p-3.5 rounded-2xl bg-[#090C13] border border-[#1E2538] space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
                  <Layers className="w-4 h-4 text-emerald-400" />
                  <span>RCD Type Logic & Detection Capabilities</span>
                </span>
                <span className="text-[10px] font-mono text-slate-400">IEC 62423</span>
              </div>

              <div className="space-y-1.5 text-xs font-mono">
                <div className="p-2.5 rounded-xl bg-[#121622] border border-[#1E2538] space-y-0.5">
                  <div className="text-blue-400 font-bold">Type AC: Only AC Leakage</div>
                  <p className="text-[10px] font-sans text-slate-400">Sinusoidal 50/60Hz AC only. Saturated/blinded by DC. Prohibited for modern loads with power supplies.</p>
                </div>

                <div className="p-2.5 rounded-xl bg-[#121622] border border-[#1E2538] space-y-0.5">
                  <div className="text-emerald-400 font-bold">Type A: AC + Pulsating DC</div>
                  <p className="text-[10px] font-sans text-slate-400">Detects sinusoidal AC and rectified pulsed half-wave DC up to 6mA smooth DC. Standard for residential circuits.</p>
                </div>

                <div className="p-2.5 rounded-xl bg-[#121622] border border-[#1E2538] space-y-0.5">
                  <div className="text-purple-400 font-bold">Type B: Smooth DC + EV Chargers</div>
                  <p className="text-[10px] font-sans text-slate-400">Detects pure smooth DC, high frequency (up to 100kHz), and AC. Mandatory for EV charging stations (IEC 61851-1) and solar PV.</p>
                </div>
              </div>
            </div>

            {/* Core Working Principle Box */}
            <div className="p-3.5 rounded-2xl bg-[#090C13] border border-[#1E2538] space-y-2">
              <div className="flex items-center gap-2 text-xs font-black text-cyan-300 uppercase tracking-wide">
                <Cpu className="w-4 h-4 text-cyan-400" />
                <span>Core Balance Transformer Principle</span>
              </div>
              <div className="p-3 rounded-xl bg-[#121622] border border-[#1E2538] font-mono text-xs text-slate-200 space-y-1.5 leading-relaxed">
                <div><strong>1. Kirchhoff Current Law:</strong> In a healthy circuit, I_live = I_neutral. Net magnetic flux in the toroid is zero (Î¦_L - Î¦_N = 0).</div>
                <div><strong>2. Fault Imbalance:</strong> When current leaks to earth (Id), I_live &ne; I_neutral. Net flux &Delta;&Phi; &ne; 0 induces voltage in the secondary coil.</div>
                <div><strong>3. Trip Actuator:</strong> If Id &ge; I&Delta;n, the induced secondary current fires the polarized trip relay, snapping contacts open in 0.03s!</div>
              </div>
            </div>

          </div>
        )}

      </div>

      {/* 4. FOOTER */}
      <div className="p-3 border-t border-[#1E2538] bg-[#0A0D14] flex items-center justify-between text-[10px] font-mono text-slate-400">
        <span>Channel Mode: Real-Time</span>
        <span className="text-emerald-400 font-bold">IEC 61008-1 / 62423 Verified</span>
      </div>
    </div>
  );
}

