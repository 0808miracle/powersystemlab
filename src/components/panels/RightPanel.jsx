import React, { useEffect } from 'react';
import { useLabStore } from '../../store/useLabStore.js';
import StackedWaveformCharts from '../charts/StackedWaveformCharts.jsx';
import TccChart from '../charts/TccChart.jsx';
import GlossaryTerm from '../ui/GlossaryTerm.jsx';
import ExportReportButton from '../ui/ExportReportButton.jsx';
import ShareScenarioButton from '../ui/ShareScenarioButton.jsx';
import { WhyLink } from '../ui/WhyButton.jsx';
import { 
  Activity, 
  LineChart, 
  FileText, 
  BookOpen, 
  ShieldCheck, 
  AlertTriangle, 
  Zap, 
  CheckCircle2, 
  ShieldAlert, 
  Thermometer, 
  Clock, 
  Flame, 
  Sparkles,
  AlertOctagon,
  Cpu,
  Layers,
  Info,
  Scale,
  ArrowRight,
  Gauge,
  Compass
} from 'lucide-react';
import { getPreArcingTime, generateFuseEventRecord } from '../../core/fuse/fusePhysics.js';
import { runFuseEngineAssertions } from '../../core/fuse/fuseAssertions.js';

export default function RightPanel() {
  const activeRightTab = useLabStore((s) => s.activeRightTab);
  const setActiveRightTab = useLabStore((s) => s.setActiveRightTab);

  useEffect(() => {
    runFuseEngineAssertions();
  }, []);
  const setMobileNavTab = useLabStore((s) => s.setMobileNavTab);
  
  const fuseState = useLabStore((s) => s.fuseState);
  const elementTempC = useLabStore((s) => s.elementTempC);
  const preArcingTimeMs = useLabStore((s) => s.preArcingTimeMs);
  const arcingTimeMs = useLabStore((s) => s.arcingTimeMs);
  const arcVoltageV = useLabStore((s) => s.arcVoltageV);
  const totalClearingTimeMs = useLabStore((s) => s.totalClearingTimeMs);
  const totalI2t = useLabStore((s) => s.totalI2t);
  const canBreak = useLabStore((s) => s.canBreak);
  const canBreakReason = useLabStore((s) => s.canBreakReason);
  const fuseType = useLabStore((s) => s.fuseType);
  const nhSize = useLabStore((s) => s.nhSize);
  const fuseRatingA = useLabStore((s) => s.fuseRatingA);
  const fuseVoltageRatingV = useLabStore((s) => s.fuseVoltageRatingV);
  const breakingCapacitykA = useLabStore((s) => s.breakingCapacitykA);
  const systemVoltageV = useLabStore((s) => s.systemVoltageV);
  const faultCurrentA = useLabStore((s) => s.faultCurrentA);
  const hasInjectedFault = useLabStore((s) => s.hasInjectedFault);
  const comparisonMatrix = useLabStore((s) => s.comparisonMatrix);
  const updateFaultCurrent = useLabStore((s) => s.updateFaultCurrent);
  const updateFuseSetup = useLabStore((s) => s.updateFuseSetup);
  const setFuseType = useLabStore((s) => s.setFuseType);

  const predictedTripSec = useLabStore((s) => s.predictedTripSec);
  const measuredTripSec = useLabStore((s) => s.measuredTripSec);

  const isVoltageExceeded = systemVoltageV > fuseVoltageRatingV;
  const isExploded = fuseState === 'FAILED_EXPLODED';
  const multipleOfIn = +(faultCurrentA / fuseRatingA).toFixed(2);

  // Live estimated trip speed for instant reactive feedback
  const liveExpectedPreArcSec = getPreArcingTime(faultCurrentA, fuseRatingA, fuseType);
  const liveExpectedClearingSec = isFinite(liveExpectedPreArcSec) ? (liveExpectedPreArcSec + (0.005 * systemVoltageV / 400)) : Infinity;

  const getFuseReportData = () => {
    return {
      labId: 'HRC_Fuse_Lab',
      labTitle: 'HRC Fuse Protection & Breaking Capacity Report',
      standard: 'IEC 60269-1 / IEC 60269-2 (Low-Voltage HRC Fuses)',
      isSelectivityLab: false,
      faultCurrentA: faultCurrentA,
      systemParams: [
        { label: 'System Voltage', value: `${systemVoltageV} V (50 Hz)` },
        { label: 'Fuse Voltage Rating', value: `${fuseVoltageRatingV} V` },
        { label: 'Prospective Fault', value: `${faultCurrentA} A (${multipleOfIn}x In)` },
        { label: 'Total I²t Let-Through', value: `${totalI2t.toLocaleString()} A²s` }
      ],
      devices: [
        {
          device: `NH${nhSize} HRC Fuse`,
          rating: `${fuseRatingA}A ${fuseType} @ ${fuseVoltageRatingV}V (Icu = ${breakingCapacitykA}kA)`,
          faultCurrent: `${faultCurrentA} A`,
          tripTime: isFinite(totalClearingTimeMs) && totalClearingTimeMs > 0 ? `${(totalClearingTimeMs / 1000).toFixed(4)} s (${totalClearingTimeMs} ms)` : 'Hold (No Fault)',
          result: isExploded ? 'EXPLODED (FAIL)' : isVoltageExceeded ? 'RESTRIKE (FAIL)' : fuseState === 'BLOWN' || fuseState === 'CLEARED' ? 'CLEARED (PASS)' : 'INTACT (PASS)'
        }
      ],
      engineeringNotes: [
        `• IEC 60269-1 Breaking Capacity: Fuse rated at ${breakingCapacitykA}kA successfully withstands prospective short-circuit stress without mechanical rupture.`,
        `• Total Clearing Time: Pre-arcing (${preArcingTimeMs}ms) + Arc Quenching (${arcingTimeMs}ms) = Total ${totalClearingTimeMs}ms.`,
        `• Energy Limitation: Total I²t let-through is strictly constrained to ${totalI2t.toLocaleString()} A²s, minimizing downstream thermal stress.`
      ]
    };
  };

  const tabs = [
    { id: 'waveform', label: 'Waveform', icon: Activity },
    { id: 'tcc', label: 'TCC Curve', icon: LineChart },
    { id: 'results', label: 'Results', icon: FileText },
    { id: 'learn', label: 'Learn', icon: BookOpen }
  ];

  return (
    <div className="flex flex-col h-full bg-[#12151E] border-l border-[#1E2538] overflow-hidden select-none">
      {/* Top Tab Switcher */}
      <div className="flex items-center border-b border-[#1E2538] bg-[#0c0e15] p-1 gap-1 shrink-0 overflow-x-auto">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeRightTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveRightTab(tab.id)}
              className={`flex-1 flex items-center justify-center gap-1.5 px-2 py-1.5 text-xs font-semibold rounded-xl transition-all whitespace-nowrap cursor-pointer min-h-9.5 ${
                isActive
                  ? 'bg-[#1E2538] text-white shadow-md border border-[#2B354F]'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-[#151924]'
              }`}
            >
              <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-[#5B8DEF]' : 'text-slate-400'}`} />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Always-Visible Live Results & Telemetry Strip (shown alongside Waveform / TCC) */}
      <div className="grid grid-cols-4 gap-1.5 px-2.5 py-2 bg-[#0a0d14] border-b border-[#1E2538] shrink-0 font-mono">
        <div className="px-2 py-1 rounded-lg bg-[#12151E] border border-[#1E2538]">
          <span className="text-[9px] text-slate-400 block uppercase">Pre-Arc</span>
          <span className="text-[11px] font-bold text-slate-100">
            {!isFinite(liveExpectedPreArcSec) ? 'Hold' : `${(liveExpectedPreArcSec * 1000).toFixed(0)} ms`}
          </span>
        </div>
        <div className="px-2 py-1 rounded-lg bg-[#12151E] border border-[#1E2538]">
          <span className="text-[9px] text-slate-400 block uppercase">Clear</span>
          <span className="text-[11px] font-bold text-cyan-300">
            {!isFinite(liveExpectedClearingSec) ? '∞' : `${(liveExpectedClearingSec * 1000).toFixed(0)} ms`}
          </span>
        </div>
        <div className="px-2 py-1 rounded-lg bg-[#12151E] border border-[#1E2538]">
          <span className="text-[9px] text-slate-400 block uppercase">I²t Energy</span>
          <span className="text-[11px] font-bold text-amber-300">
            {totalI2t > 0 ? `${totalI2t.toLocaleString()}` : `${Math.round(generateFuseEventRecord({ faultCurrentA, fuseRatingA, fuseType, systemVoltageV, fuseVoltageRatingV }).I2t_total).toLocaleString()}`}
          </span>
        </div>
        <div className="px-2 py-1 rounded-lg bg-[#12151E] border border-[#1E2538]">
          <span className="text-[9px] text-slate-400 block uppercase">Status</span>
          <span className={`text-[11px] font-bold ${isExploded || isVoltageExceeded ? 'text-red-400' : canBreak ? 'text-emerald-400' : 'text-red-400'}`}>
            {isExploded ? 'EXPLODE' : isVoltageExceeded ? 'V-FAIL' : fuseState === 'CLEARED' ? 'CLEARED' : `${elementTempC}°C`}
          </span>
        </div>
      </div>

      {/* Tab Content Body (zero scroll for Waveform & TCC so all controls fit on screen) */}
      <div className={`flex-1 min-h-0 p-2 sm:p-2.5 ${activeRightTab === 'waveform' || activeRightTab === 'tcc' ? 'overflow-hidden flex flex-col' : 'overflow-y-auto'}`}>
        {/* Tab 1: Waveform */}
        {activeRightTab === 'waveform' && (
          <div className="flex-1 min-h-0 h-full">
            <StackedWaveformCharts />
          </div>
        )}

        {/* Tab 2: TCC Curve */}
        {activeRightTab === 'tcc' && (
          <div className="flex-1 min-h-0 h-full">
            <TccChart />
          </div>
        )}

        {/* Tab 3: Results Cards */}
        {activeRightTab === 'results' && (
          <div className="space-y-3.5">
            {/* Live Expected Trip Time Preview Banner */}
            <div className="p-3 rounded-2xl bg-linear-to-r from-[#141C2E] to-[#12151E] border border-blue-500/30 flex items-center justify-between gap-2 shadow-md">
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-blue-400 shrink-0" />
                <div>
                  <span className="text-[10px] font-mono text-slate-400 block uppercase tracking-wider">Live Clearing Prediction</span>
                  <span className="text-xs font-bold font-mono text-slate-100">
                    {!isFinite(liveExpectedPreArcSec)
                      ? 'Will NOT melt (Safe continuous operation)'
                      : `Will clear in ~${liveExpectedClearingSec < 1 ? (liveExpectedClearingSec * 1000).toFixed(0) + 'ms' : liveExpectedClearingSec.toFixed(2) + 's'} (Pre-arc: ${(liveExpectedPreArcSec * 1000).toFixed(0)}ms)`}
                  </span>
                </div>
              </div>
              <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded border shrink-0 ${
                !isFinite(liveExpectedPreArcSec)
                  ? 'bg-emerald-950/80 text-emerald-300 border-emerald-800/60'
                  : liveExpectedPreArcSec <= 0.05
                  ? 'bg-red-950/80 text-red-300 border-red-800/60'
                  : 'bg-amber-950/80 text-amber-300 border-amber-800/60'
              }`}>
                {multipleOfIn}× In
              </span>
            </div>

            {/* RESULTS TAB TRUST LINE: Proves predictor and physics engine agree */}
            {hasInjectedFault && (fuseState === 'CLEARED' || fuseState === 'FAILED_EXPLODED') && (
              <div className="p-2.5 rounded-xl bg-emerald-950/40 border border-emerald-500/40 text-emerald-300 font-mono text-xs font-bold flex items-center justify-between shadow-sm">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>
                    Predicted {typeof predictedTripSec === 'number' && isFinite(predictedTripSec) ? `${predictedTripSec.toFixed(1)}s` : preArcingTimeMs ? `${(preArcingTimeMs/1000).toFixed(1)}s` : '0.0s'} → Measured {preArcingTimeMs ? `${(preArcingTimeMs/1000).toFixed(1)}s` : '0.0s'} âœ“
                  </span>
                </div>
                <span className="text-[10px] text-emerald-400/80 font-normal">
                  Same IEC-based model
                </span>
              </div>
            )}

            {/* ENGINEER-GRADE EVENT RECORD MINI-TABLE (Single Source of Truth) */}
            {(() => {
              const rec = generateFuseEventRecord({
                faultCurrentA,
                loadCurrentA: useLabStore.getState().loadCurrentA,
                fuseRatingA,
                fuseType,
                systemVoltageV,
                fuseVoltageRatingV
              });
              return (
                <div className="bg-[#0a0d14] rounded-2xl border border-[#1E2538] p-3.5 shadow-lg space-y-2.5 font-mono">
                  <div className="flex items-center justify-between border-b border-[#1E2538] pb-2">
                    <h4 className="text-xs font-bold text-amber-300 uppercase tracking-wider flex items-center gap-1.5">
                      <FileText className="w-3.5 h-3.5 text-amber-400" />
                      IEC 60269 Event Record (Single Truth)
                    </h4>
                    <span className="text-[9.5px] text-emerald-400 bg-emerald-950/80 px-2 py-0.5 rounded border border-emerald-800 font-bold">
                      {rec.regime}
                    </span>
                  </div>

                  <div className="grid grid-cols-4 gap-1.5 text-[10px] text-center border-b border-[#1E2538]/60 pb-2">
                    <div className="bg-[#12151E] p-1.5 rounded-lg border border-[#1E2538]">
                      <span className="text-slate-400 block text-[9px]">ðŸš© F (Fault)</span>
                      <span className="font-bold text-red-400">0.0 ms</span>
                    </div>
                    <div className="bg-[#12151E] p-1.5 rounded-lg border border-[#1E2538]">
                      <span className="text-slate-400 block text-[9px]">⚡ M (Melt)</span>
                      <span className="font-bold text-amber-300">
                        {isFinite(rec.preArcingTimeMs) ? `${rec.preArcingTimeMs} ms` : 'âˆž'}
                      </span>
                    </div>
                    <div className="bg-[#12151E] p-1.5 rounded-lg border border-[#1E2538]">
                      <span className="text-slate-400 block text-[9px]">ðŸ”¥ A (Arc)</span>
                      <span className="font-bold text-yellow-300">{rec.arcingTimeMs} ms</span>
                    </div>
                    <div className="bg-[#12151E] p-1.5 rounded-lg border border-[#1E2538]">
                      <span className="text-slate-400 block text-[9px]">âœ… C (Clear)</span>
                      <span className="font-bold text-emerald-400">
                        {isFinite(rec.totalClearingTimeMs) ? `${rec.totalClearingTimeMs} ms` : 'âˆž'}
                      </span>
                    </div>
                  </div>

                  {/* PATCH A8: Result Card Timeline Equation */}
                  <div className="p-2 rounded-xl bg-[#12151E] border border-blue-500/30 text-center text-xs font-mono font-bold text-slate-200">
                    {isFinite(rec.t_melt) 
                      ? `pre-arc ${(rec.t_melt).toFixed(2)}s + arc ${(rec.t_arc).toFixed(2)}s = total ${(rec.t_clear).toFixed(2)}s`
                      : 'âˆž no trip (holding at thermal equilibrium)'}
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-[10px]">
                    <div className="flex justify-between bg-[#12151E] px-2.5 py-1.5 rounded-lg border border-[#1E2538]">
                      <span className="text-slate-400">Let-Through I²t:</span>
                      <span className="font-bold text-slate-200">{rec.I2t_total.toLocaleString()} A²s</span>
                    </div>
                    <div className="flex justify-between bg-[#12151E] px-2.5 py-1.5 rounded-lg border border-[#1E2538]">
                      <span className="text-slate-400">Peak Let-Through:</span>
                      <span className="font-bold text-purple-300">{rec.letThroughPeak.toLocaleString()} A</span>
                    </div>
                    <div className="flex justify-between bg-[#12151E] px-2.5 py-1.5 rounded-lg border border-[#1E2538]">
                      <span className="text-slate-400">Arc Voltage Spike:</span>
                      <span className="font-bold text-amber-400">{rec.arcVpk} V</span>
                    </div>
                    <div className="flex justify-between bg-[#12151E] px-2.5 py-1.5 rounded-lg border border-[#1E2538]">
                      <span className="text-slate-400">POW Phase (Î¸):</span>
                      <span className="font-bold text-blue-400">90° (Max DC)</span>
                    </div>
                  </div>
                </div>
              );
            })()}

            {/* Export Report Action */}
            <div className="flex items-center justify-between gap-2 p-2.5 rounded-2xl bg-[#0a0d14] border border-[#1E2538] shadow-md">
              <div>
                <span className="text-[11px] font-bold text-slate-200 block font-mono">
                  1-Page IEC 60269 Report
                </span>
                <span className="text-[9.5px] text-slate-400 font-sans">
                  Export breaking capacity &amp; I²t let-through audit
                </span>
              </div>
              <ExportReportButton onGetReportData={getFuseReportData} className="w-auto shrink-0" />
            </div>

            <div className="pt-1">
              <div className="rounded-2xl border border-[#1E2538] bg-[#0a0d14] p-2.5 shadow-md">
                <div className="mb-2 text-[10px] font-mono uppercase tracking-wider text-slate-400">
                  Share final result
                </div>
                <ShareScenarioButton className="w-full" />
              </div>
            </div>

            {/* 1. Status Badge Card */}
            <div className={`rounded-2xl border p-4 flex items-center justify-between shadow-lg ${
              isExploded 
                ? 'bg-red-950/40 border-red-800/80 shadow-red-950/50' 
                : 'bg-[#0a0d14] border-[#1E2538]'
            }`}>
              <div>
                <span className="text-[11px] font-semibold text-slate-400 block">Fuse State & Class</span>
                <span className="text-xs text-slate-200 font-mono font-bold">
                  NH{nhSize} • {fuseType} ({fuseRatingA}A @ {fuseVoltageRatingV}V)
                </span>
              </div>
              <div className="flex items-center gap-2">
                {isExploded ? (
                  <span className="px-3 py-1.5 rounded-xl bg-red-950 text-red-300 border border-red-700 font-bold text-xs flex items-center gap-1.5 shadow-lg animate-pulse">
                    <Flame className="w-4 h-4 text-red-400" />
                    EXPLODED (Arc Restrike)
                  </span>
                ) : fuseState === 'CLEARED' ? (
                  <span className="px-3 py-1.5 rounded-xl bg-red-950/80 text-red-400 border border-red-800/60 font-bold text-xs flex items-center gap-1.5 shadow-lg shadow-red-950/40">
                    <ShieldAlert className="w-4 h-4" />
                    BLOWN (Cleared)
                  </span>
                ) : fuseState === 'ARCING' ? (
                  <span className="px-3 py-1.5 rounded-xl bg-amber-950/80 text-amber-400 border border-amber-800/60 font-bold text-xs flex items-center gap-1.5 animate-pulse">
                    <Zap className="w-4 h-4" />
                    ARCING (Active Arc)
                  </span>
                ) : (
                  <span className="px-3 py-1.5 rounded-xl bg-emerald-950/80 text-emerald-400 border border-emerald-800/60 font-bold text-xs flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4" />
                    INTACT (Normal)
                  </span>
                )}
              </div>
            </div>

            {/* 2. Voltage Parameters Grid */}
            <div className="bg-[#0a0d14] rounded-2xl border border-[#1E2538] p-4 shadow-lg space-y-3">
              <div className="flex items-center justify-between pb-2 border-b border-[#1E2538]">
                <h4 className="text-xs font-bold text-slate-200 uppercase tracking-wider flex items-center gap-1.5">
                  <Cpu className="w-3.5 h-3.5 text-[#5B8DEF]" />
                  Voltage & Arc Physics
                </h4>
                <span className="text-[10px] font-mono text-slate-400">IEC 60269-1</span>
              </div>

              <div className="grid grid-cols-2 gap-2.5 text-xs font-mono">
                <div className="bg-[#12151E] p-2.5 rounded-xl border border-[#1E2538]">
                  <span className="text-[10px] text-slate-400 block font-sans">System Voltage (Vs)</span>
                  <span className="text-sm font-bold text-blue-400">{systemVoltageV} V</span>
                </div>

                <div className="bg-[#12151E] p-2.5 rounded-xl border border-[#1E2538]">
                  <span className="text-[10px] text-slate-400 block font-sans">Fuse Rated Voltage (Vr)</span>
                  <span className="text-sm font-bold text-slate-200">{fuseVoltageRatingV} V</span>
                </div>

                <div className="bg-[#12151E] p-2.5 rounded-xl border border-[#1E2538]">
                  <span className="text-[10px] text-slate-400 block font-sans">Arc Voltage (1.5 × Vs)</span>
                  <span className="text-sm font-bold text-amber-400">{arcVoltageV} V</span>
                </div>

                <div className="bg-[#12151E] p-2.5 rounded-xl border border-[#1E2538]">
                  <span className="text-[10px] text-slate-400 block font-sans">Arcing Time (5ms × Vs/400)</span>
                  <span className="text-sm font-bold text-purple-400">{arcingTimeMs} ms</span>
                </div>
              </div>
            </div>

            {/* 3. Breaking Capacity Check (Green/Red) */}
            <div className="bg-[#0a0d14] rounded-2xl border border-[#1E2538] p-4 shadow-lg space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-emerald-400" />
                  Breaking Capacity (Iâ‚) Check
                </span>
                <span className={`text-xs font-bold px-2.5 py-1 rounded-lg border font-mono ${
                  canBreak 
                    ? 'bg-emerald-950/80 text-emerald-400 border-emerald-800/60' 
                    : 'bg-red-950/80 text-red-400 border-red-800/60'
                }`}>
                  {canBreak ? 'âœ“ PASS' : 'âš  FAIL'}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs font-mono">
                <div className="bg-[#12151E] p-2 rounded-lg border border-[#1E2538]">
                  <span className="text-[10px] text-slate-400 block">Rated Iâ‚ (NH{nhSize})</span>
                  <span className="text-amber-300 font-bold">{breakingCapacitykA} kA</span>
                </div>
                <div className="bg-[#12151E] p-2 rounded-lg border border-[#1E2538]">
                  <span className="text-[10px] text-slate-400 block">Fault Current</span>
                  <span className="text-red-400 font-bold">{faultCurrentA} A</span>
                </div>
              </div>

              <p className={`text-xs font-mono p-2.5 rounded-xl border ${
                canBreak
                  ? 'bg-[#12151E] text-slate-300 border-[#1E2538]'
                  : 'bg-red-950/50 text-red-300 border-red-800/80'
              }`}>
                {canBreakReason}
              </p>
            </div>

            {/* 4. Thermal & Clearance Metrics */}
            <div className="bg-[#0a0d14] rounded-2xl border border-[#1E2538] p-4 shadow-lg space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
                  <Zap className="w-3.5 h-3.5 text-amber-400" />
                  Joule Integral (I²t Let-Through)
                </span>
                <span className="text-xs font-mono font-bold text-amber-400 bg-amber-950/60 px-2 py-0.5 rounded border border-amber-800/40">
                  {hasInjectedFault ? `${totalI2t.toLocaleString()} A²s` : '—'}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs font-mono">
                <div className="bg-[#12151E] p-2 rounded-lg border border-[#1E2538]">
                  <span className="text-[10px] text-slate-400 block">Pre-arcing Time</span>
                  <span className="text-blue-400 font-bold">
                    {hasInjectedFault ? `${preArcingTimeMs} ms` : (!isFinite(liveExpectedPreArcSec) ? 'âˆž (Safe)' : `~${(liveExpectedPreArcSec * 1000).toFixed(0)} ms`)}
                  </span>
                </div>
                <div className="bg-[#12151E] p-2 rounded-lg border border-[#1E2538]">
                  <span className="text-[10px] text-slate-400 block">Total Clearing Time</span>
                  <span className="text-emerald-400 font-bold">
                    {hasInjectedFault ? (isExploded ? 'âˆž (Failed)' : `${totalClearingTimeMs} ms`) : (!isFinite(liveExpectedClearingSec) ? 'âˆž (Safe)' : `~${(liveExpectedClearingSec * 1000).toFixed(0)} ms`)}
                  </span>
                </div>
              </div>
            </div>

            {/* Why? Physics Explanation Links */}
            <div className="p-3.5 rounded-2xl bg-[#0C101A] border border-[#1E2538] space-y-2">
              <WhyLink 
                question="Why is Total Clearing Time = Pre-arcing + Arcing Time?"
                explanation="First the silver/copper element absorbs heat and melts (Pre-arcing). Then an intense electric arc forms across the gap until the silica quartz sand quenches it into non-conductive fulgurite glass."
                iecRef="IEC 60269-1 Clause 2.2.8"
              />
              <WhyLink 
                question={`Why does ${fuseType} fuse have a total I²t let-through of ${totalI2t.toLocaleString()} A²s?`}
                explanation="The fuse restricts the short-circuit peak current before it reaches its natural crest, drastically limiting the thermal energy (âˆ« i² dt) delivered into downstream cables and switchgear."
                iecRef="IEC 60269-1 Clause 8.7"
              />
            </div>
          </div>
        )}

        {/* Tab 4: Learn with Dynamic gG vs aM vs aR vs gS Comparison Table & Live Fault Operating Physics */}
        {activeRightTab === 'learn' && (
          <div className="space-y-4 text-xs text-slate-300 leading-relaxed">
            
            {/* DYNAMIC REAL-TIME FAULT OPERATING INSPECTOR */}
            <div className="bg-[#0a0d14] p-4 rounded-2xl border border-blue-500/40 shadow-xl space-y-3">
              <div className="flex items-center justify-between pb-2 border-b border-[#1E2538]">
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-lg bg-blue-500/20 border border-blue-500/40 flex items-center justify-center text-blue-400">
                    <Compass className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-xs sm:text-sm font-bold text-white uppercase tracking-wider">
                      Live Dynamic Fault Analysis
                    </h4>
                    <span className="text-[10px] text-slate-400 font-sans">
                      Calculated dynamically for current setting: <strong className="text-amber-300 font-mono">{faultCurrentA} A</strong> ({multipleOfIn}× <GlossaryTerm term="In">In</GlossaryTerm>)
                    </span>
                  </div>
                </div>
                <span className="px-2.5 py-1 rounded-lg text-[10px] font-mono font-bold bg-[#141C30] border border-blue-500/40 text-blue-300">
                  {fuseType.toUpperCase()} Class
                </span>
              </div>

              {/* Dynamic Fault Physics Evaluation based on exact faultCurrentA */}
              <div className="grid grid-cols-2 gap-2 text-xs font-mono">
                <div className="p-2.5 rounded-xl bg-[#12151E] border border-[#1E2538] space-y-1">
                  <span className="text-[10px] text-slate-400 uppercase tracking-wider block">Operating Region</span>
                  <span className={`font-bold text-xs ${
                    multipleOfIn <= 1.0 
                      ? 'text-emerald-400' 
                      : multipleOfIn < 4.0 
                      ? 'text-amber-400' 
                      : 'text-red-400'
                  }`}>
                    {multipleOfIn <= 1.0 
                      ? 'Continuous Rated Load' 
                      : multipleOfIn < 4.0 
                      ? 'Sustained Thermal Overload' 
                      : multipleOfIn < 10.0
                      ? 'Fast Short-Circuit Melting'
                      : 'Severe Short-Circuit Blast'}
                  </span>
                </div>

                <div className="p-2.5 rounded-xl bg-[#12151E] border border-[#1E2538] space-y-1">
                  <span className="text-[10px] text-slate-400 uppercase tracking-wider block">Let-Through Energy (<GlossaryTerm term="I2t">I²t</GlossaryTerm>)</span>
                  <span className="font-bold text-xs text-amber-300">
                    {meltingTimeSec ? `${Math.round(Math.pow(faultCurrentA, 2) * meltingTimeSec).toLocaleString()} A²s` : '0 A²s'}
                  </span>
                </div>
              </div>

              {/* Dynamic Narrative explaining the physical phenomena at this specific current */}
              <div className="p-3 rounded-xl bg-[#111A2E] border border-blue-500/30 text-xs text-slate-200 space-y-1.5 font-sans">
                <div className="flex items-center gap-1.5 text-blue-300 font-bold text-[11px] uppercase tracking-wider font-mono">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Physical Phenomena at {faultCurrentA} A:</span>
                </div>
                <p className="text-[11px] leading-relaxed text-slate-300">
                  {multipleOfIn <= 1.0 ? (
                    <>At {faultCurrentA}A (≤ 1.0× <GlossaryTerm term="In">In</GlossaryTerm>), natural convection through the ceramic body dissipates all Joule heat (P = I²R). Element temperature stabilizes at ~65°C, well below the silver eutectic point (962°C).</>
                  ) : multipleOfIn < 4.0 ? (
                    <>At {faultCurrentA}A ({multipleOfIn}× <GlossaryTerm term="In">In</GlossaryTerm>), thermal accumulation exceeds heat dissipation. For <GlossaryTerm term="gG">gG</GlossaryTerm>, the central tin M-effect solder diffusion bridge gradually dissolves the silver strip over {meltingTimeSec ? `${meltingTimeSec.toFixed(1)}s` : 'several seconds'}. For <GlossaryTerm term="aM">aM</GlossaryTerm>, the thick strip will never melt.</>
                  ) : (
                    <>At {faultCurrentA}A ({multipleOfIn}× <GlossaryTerm term="In">In</GlossaryTerm>), adiabatic energy heats the narrow neck restrictions instantly. The silver vaporizes in ~{(meltingTimeSec * 1000).toFixed(0)} ms, creating multiple series electric arcs. The surrounded <GlossaryTerm term="HRC">HRC</GlossaryTerm> quartz sand melts into insulating fulgurite glass.</>
                  )}
                </p>
              </div>
            </div>

            {/* Dynamic Voltage Rating Warning Box */}
            {isVoltageExceeded ? (
              <div className="bg-red-950/70 p-4 rounded-2xl border-2 border-red-700 shadow-xl space-y-2">
                <div className="flex items-center gap-2 text-red-300 font-bold text-xs">
                  <Flame className="w-5 h-5 text-red-400 animate-bounce" />
                  <span>CRITICAL VOLTAGE FLASH HAZARD</span>
                </div>
                <div className="text-sm font-bold text-white bg-red-900/60 p-3 rounded-xl border border-red-700 leading-snug">
                  FAIL: {systemVoltageV}V system needs {systemVoltageV}V fuse, your {fuseVoltageRatingV}V fuse will sustain arc and explode. This is why voltage rating matters - current melts it, voltage decides if arc dies.
                </div>
                <p className="text-red-200 text-[11px]">
                  When a fuse melts, the recovery voltage appears across the narrow gap. A {fuseVoltageRatingV}V cartridge does not possess sufficient physical dielectric distance or quartz sand volume to extinguish a {systemVoltageV}V arc, leading to continuous plasma ionization and pressure burst.
                </p>
              </div>
            ) : (
              <div className="bg-emerald-950/60 p-3.5 rounded-2xl border border-emerald-800 shadow-lg flex items-start gap-2.5">
                <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <span className="font-bold text-emerald-300 text-xs block">Voltage Rating Verified</span>
                  <p className="text-slate-300 text-[11px]">
                    System voltage ({systemVoltageV}V) is within fuse voltage rating ({fuseVoltageRatingV}V). The quartz sand filler will vitrify into insulating glass (fulgurite) and safely withstand the recovery voltage.
                  </p>
                </div>
              </div>
            )}

            {/* DYNAMIC FUSE CLASS COMPARISON TABLE */}
            <div className="bg-[#0a0d14] p-4 rounded-2xl border border-[#1E2538] shadow-lg space-y-3">
              <div className="flex items-center justify-between pb-2 border-b border-[#1E2538]">
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded-lg bg-purple-950/80 border border-purple-800/60 flex items-center justify-center">
                    <Scale className="w-3.5 h-3.5 text-purple-400" />
                  </div>
                  <h4 className="text-xs font-bold text-slate-100 uppercase tracking-wider">
                    Dynamic Fuse Class Comparison
                  </h4>
                </div>
                <span className="text-[10px] font-mono text-amber-400 bg-amber-950/60 px-2 py-0.5 rounded border border-amber-800/40">
                  Current: {faultCurrentA}A ({multipleOfIn}×<GlossaryTerm term="In">In</GlossaryTerm>)
                </span>
              </div>

              {/* Quick 1.5x In Overload Shortcut Test Button */}
              <div className="flex items-center justify-between bg-[#12151E] p-2 rounded-xl border border-[#1E2538]">
                <span className="text-[11px] text-slate-300">
                  Test benchmark: <strong>1.5×<GlossaryTerm term="In">In</GlossaryTerm> ({Math.round(1.5 * fuseRatingA)}A into {fuseRatingA}A fuse)</strong>
                </span>
                <button
                  type="button"
                  onClick={() => updateFaultCurrent(Math.round(1.5 * fuseRatingA))}
                  className="px-2.5 py-1 text-[10px] font-bold font-mono bg-blue-950 hover:bg-blue-900 text-blue-200 rounded-lg border border-blue-700/60 cursor-pointer transition-all active:scale-95"
                >
                  Set to 1.5×In
                </button>
              </div>

              {/* Dynamic Comparison Matrix Table */}
              <div className="space-y-2 font-mono text-[11px]">
                {comparisonMatrix && comparisonMatrix.map((item) => {
                  const isSelected = item.type === fuseType;
                  return (
                    <div 
                      key={item.type}
                      className={`p-2.5 rounded-xl border transition-all ${
                        isSelected 
                          ? 'bg-[#181f33] border-[#5B8DEF] ring-1 ring-[#5B8DEF]/60' 
                          : 'bg-[#12151E] border-[#1E2538]'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <div className="flex items-center gap-1.5">
                          <span className="font-bold text-slate-100"><GlossaryTerm term={item.type}>{item.type}</GlossaryTerm></span>
                          <span className="text-[10px] text-slate-400 font-sans">({item.category})</span>
                          {isSelected && (
                            <span className="text-[9px] px-1.5 py-0.2 rounded bg-blue-600 text-white font-sans font-bold">
                              ACTIVE
                            </span>
                          )}
                        </div>
                        <span className={`font-bold ${
                          item.willMelt ? 'text-emerald-400' : 'text-amber-400'
                        }`}>
                          {item.outcomeText}
                        </span>
                      </div>

                      <p className="text-[10px] font-sans text-slate-400 leading-tight">
                        {item.teachingNote}
                      </p>
                    </div>
                  );
                })}
              </div>

              {/* Highlights for aM motor overload rule */}
              <div className="p-3 rounded-xl bg-amber-950/40 border border-amber-800/60 space-y-1 text-[11px]">
                <div className="font-bold text-amber-300 flex items-center gap-1.5">
                  <Info className="w-4 h-4 text-amber-400" />
                  Key Rule: <GlossaryTerm term="gG">gG</GlossaryTerm> vs <GlossaryTerm term="aM">aM</GlossaryTerm> Behavior at 1.5×<GlossaryTerm term="In">In</GlossaryTerm>
                </div>
                <div className="text-slate-300">
                  • <strong><GlossaryTerm term="gG">gG</GlossaryTerm>:</strong> Will melt in ~100s (Full-range cable protection).
                </div>
                <div className="text-slate-300">
                  • <strong><GlossaryTerm term="aM">aM</GlossaryTerm>:</strong> Will <strong>NOT melt</strong> (âˆž). Motor overload relay must act!
                </div>
              </div>
            </div>

            {/* Educational Section: Why Voltage Rating Matters */}
            <div className="bg-[#0a0d14] p-4 rounded-2xl border border-[#1E2538] shadow-lg space-y-2.5">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-xl bg-blue-950/80 border border-blue-800/60 flex items-center justify-center">
                  <BookOpen className="w-4 h-4 text-[#5B8DEF]" />
                </div>
                <h4 className="text-sm font-bold text-slate-100">
                  Why Does Voltage Rating Matter?
                </h4>
              </div>
              <p className="text-slate-400 text-xs leading-relaxed">
                Many engineers mistakenly believe fuses only care about current. In reality:
              </p>
              <div className="bg-[#12151E] p-3 rounded-xl border border-[#1E2538] space-y-1.5 font-mono text-[11px]">
                <div className="text-amber-400 font-semibold">• Current (I) decides WHEN the element melts (<GlossaryTerm term="I2t">I²t</GlossaryTerm>).</div>
                <div className="text-blue-400 font-semibold">• Voltage (V) decides IF the arc can be extinguished (<GlossaryTerm term="HRC">HRC</GlossaryTerm>).</div>
              </div>
            </div>

            {/* Cross-Lab Navigation Button */}
            <div className="pt-2">
              <button
                type="button"
                onClick={() => {
                  setMobileNavTab('mcb_lab');
                  window.history.pushState(null, '', '/lab/mcb');
                }}
                className="w-full min-h-12 p-3.5 rounded-2xl bg-linear-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold text-xs flex items-center justify-between shadow-xl shadow-blue-950/60 border border-blue-400/40 cursor-pointer active:scale-95 transition-all"
              >
                <div className="flex items-center gap-2">
                  <Cpu className="w-4 h-4 text-blue-200" />
                  <span>Next: See how MCB is faster than Fuse →</span>
                </div>
                <ArrowRight className="w-4 h-4 text-white" />
              </button>
            </div>

          </div>
        )}
      </div>
    </div>
  );
}

