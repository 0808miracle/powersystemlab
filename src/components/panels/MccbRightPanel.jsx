import React from 'react';
import { useMccbStore } from '../../store/useMccbStore.js';
import { useLabStore } from '../../store/useLabStore.js';
import MccbWaveformCharts from '../charts/MccbWaveformCharts.jsx';
import MccbTccChart from '../charts/MccbTccChart.jsx';
import ExportReportButton from '../ui/ExportReportButton.jsx';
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
  Cpu, 
  Layers, 
  Scale, 
  Info,
  Sliders,
  ArrowRight,
  HelpCircle,
  Lightbulb,
  XCircle
} from 'lucide-react';

export default function MccbRightPanel() {
  const activeRightTab = useMccbStore((s) => s.activeRightTab);
  const setActiveRightTab = useMccbStore((s) => s.setActiveRightTab);
  const setMobileNavTab = useLabStore((s) => s.setMobileNavTab);
  
  const mccbState = useMccbStore((s) => s.mccbState);
  const tripUnitType = useMccbStore((s) => s.tripUnitType);
  const ratingA = useMccbStore((s) => s.ratingA);
  const irMultiplier = useMccbStore((s) => s.irMultiplier);
  const isdMultiplier = useMccbStore((s) => s.isdMultiplier);
  const tsdSec = useMccbStore((s) => s.tsdSec);
  const iiMultiplier = useMccbStore((s) => s.iiMultiplier);
  const icukA = useMccbStore((s) => s.icukA);
  const icsPercent = useMccbStore((s) => s.icsPercent);
  const systemVoltageV = useMccbStore((s) => s.systemVoltageV);
  const faultCurrentA = useMccbStore((s) => s.faultCurrentA);
  const tripMechanism = useMccbStore((s) => s.tripMechanism);
  const tripZone = useMccbStore((s) => s.tripZone);
  const tripRegion = useMccbStore((s) => s.tripRegion);
  const tripTimeSec = useMccbStore((s) => s.tripTimeSec);
  const totalI2t = useMccbStore((s) => s.totalI2t);
  const hasInjectedFault = useMccbStore((s) => s.hasInjectedFault);
  const isIcuExceeded = useMccbStore((s) => s.isIcuExceeded);
  const isIcwExceeded = useMccbStore((s) => s.isIcwExceeded);
  const canBreak = useMccbStore((s) => s.canBreak);
  const tLOnlySec = useMccbStore((s) => s.tLOnlySec);
  const sDelaySec = useMccbStore((s) => s.sDelaySec);
  const iTripSec = useMccbStore((s) => s.iTripSec);
  const IcwA = useMccbStore((s) => s.IcwA) || (ratingA * 12);

  const isTripped = mccbState === 'TRIPPED';
  const Ir = Number((ratingA * irMultiplier).toFixed(0));
  const Isd = Number((ratingA * irMultiplier * isdMultiplier).toFixed(0));
  const Ii = Number((ratingA * irMultiplier * iiMultiplier).toFixed(0));
  const IcuA = icukA * 1000;
  const IcsA = (IcuA * icsPercent) / 100;

  // Determine active zone for dynamic Learn tab
  const currentRegion = faultCurrentA < Ir 
    ? 'NORMAL' 
    : faultCurrentA < Isd 
    ? 'L' 
    : faultCurrentA < Ii 
    ? 'S' 
    : 'I';

  const getMccbReportData = () => {
    return {
      labId: 'MCCB_Molded_Case_Lab',
      labTitle: 'Molded Case Circuit Breaker (MCCB) LSIG Trip Report',
      standard: 'IEC 60947-2 (Low-Voltage Switchgear and Controlgear - Circuit-Breakers)',
      isSelectivityLab: false,
      faultCurrentA: faultCurrentA,
      systemParams: [
        { label: 'System Voltage', value: `${systemVoltageV} V (50 Hz)` },
        { label: 'MCCB Frame Rating', value: `${ratingA} A (Utilization Cat B)` },
        { label: 'Prospective Fault', value: `${faultCurrentA} A (${(faultCurrentA/ratingA).toFixed(1)}x In)` },
        { label: 'Icu / Ics / Icw', value: `${icukA}kA / ${(IcsA/1000).toFixed(0)}kA / ${(IcwA/1000).toFixed(1)}kA` }
      ],
      devices: [
        {
          device: `MCCB Frame ${ratingA}A Cat B`,
          rating: `Ir=${Ir}A, Isd=${Isd}A (tsd=${tsdSec}s), Ii=${Ii}A`,
          faultCurrent: `${faultCurrentA} A`,
          tripTime: hasInjectedFault && isFinite(tripTimeSec) ? `${(tripTimeSec).toFixed(4)} s (${(tripTimeSec * 1000).toFixed(0)} ms)` : 'Hold (No Trip)',
          result: isIcuExceeded ? 'BURST (Icu Exceeded)' : isTripped ? `TRIPPED (${tripZone || 'RELEASE'})` : 'CLOSED (PASS)'
        }
      ],
      engineeringNotes: [
        `• IEC 60947-2 Category B Selectivity: Equipped with intentional short-time withstand delay (tsd = ${tsdSec}s) up to Icw = ${(IcwA/1000).toFixed(1)}kA for full downstream discrimination.`,
        `• Breaking Capacity Audit: Rated Icu = ${icukA}kA (Service Ics = ${icsPercent}%). Fault current of ${faultCurrentA}A is ${isIcuExceeded ? 'NON-COMPLIANT - EXCEEDS ICU' : 'FULLY WITHIN BREAKING RATING (SAFE)'}.`,
        `• Active Release Zone: ${tripZone || 'Continuous Duty Zone'} with total clearing energy I²t = ${totalI2t.toLocaleString()} A²s.`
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
    <div className="flex flex-col h-full bg-[#090C14] border-l border-[#1E2538] overflow-hidden select-none">
      {/* Top Tab Switcher */}
      <div className="flex items-center border-b border-[#1E2538] bg-[#060910] p-1.5 gap-1 shrink-0 overflow-x-auto scrollbar-none">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeRightTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveRightTab(tab.id)}
              className={`flex-1 flex items-center justify-center gap-1.5 px-2.5 py-2 text-xs font-bold rounded-xl transition-all whitespace-nowrap cursor-pointer min-h-10 active:scale-95 ${
                isActive
                  ? 'bg-[#1E2538] text-white shadow-lg border border-[#384566] ring-1 ring-emerald-500/40'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-[#151924]'
              }`}
            >
              <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-emerald-400' : 'text-slate-400'}`} />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Always-Visible 4-KPI Telemetry Strip (Recessed Instrument Console) */}
      <div className="grid grid-cols-4 gap-1 px-2 py-1.5 bg-[#060910] border-b border-[#1E273B] shrink-0 font-mono">
        <div className="px-2 py-1 rounded-lg bg-[#101522] border border-[#1E2538]">
          <span className="text-[9px] text-slate-400 block uppercase">Zone</span>
          <span className="text-[11px] font-bold text-slate-100 truncate block">
            {tripZone || (tripUnitType === 'ELECTRONIC_LSI' ? 'LSI Ready' : 'TMD')}
          </span>
        </div>
        <div className="px-2 py-1 rounded-lg bg-[#101522] border border-[#1E2538]">
          <span className="text-[9px] text-slate-400 block uppercase">Trip t</span>
          <span className="text-[11px] font-bold text-cyan-300">
            {hasInjectedFault && isFinite(tripTimeSec) ? `${(tripTimeSec * 1000).toFixed(0)} ms` : 'Standby'}
          </span>
        </div>
        <div className="px-2 py-1 rounded-lg bg-[#101522] border border-[#1E2538]">
          <span className="text-[9px] text-slate-400 block uppercase">I²t Energy</span>
          <span className="text-[11px] font-bold text-amber-300">
            {totalI2t > 0 ? totalI2t.toLocaleString() : '0'} A²s
          </span>
        </div>
        <div className="px-2 py-1 rounded-lg bg-[#101522] border border-[#1E2538]">
          <span className="text-[9px] text-slate-400 block uppercase">Breaking</span>
          <span className={`text-[11px] font-bold ${isIcuExceeded ? 'text-red-400' : 'text-emerald-400'}`}>
            {isIcuExceeded ? 'Icu FAIL' : `${icukA}kA OK`}
          </span>
        </div>
      </div>

      {/* Global Breaking Check Warning Banner if fault > Icu */}
      {isIcuExceeded && (
        <div className="bg-linear-to-r from-red-600 via-rose-700 to-red-600 text-white p-3 border-b-2 border-red-400 shadow-xl flex items-center gap-2.5 shrink-0 animate-pulse">
          <AlertTriangle className="w-5 h-5 text-yellow-300 shrink-0" />
          <div className="flex-1 min-w-0">
            <span className="font-black text-xs sm:text-sm uppercase tracking-wide block">
              FAIL: Icu exceeded - MCCB will burst
            </span>
            <span className="text-[11px] text-red-100 block opacity-95">
              Fault ({faultCurrentA >= 1000 ? `${(faultCurrentA/1000).toFixed(1)} kA` : `${faultCurrentA} A`}) &gt; Icu ({icukA} kA). Breaker cannot quench arc!
            </span>
          </div>
        </div>
      )}

      {/* Global Thermal Damage Warning Banner if fault > Icw for 1s */}
      {!isIcuExceeded && isIcwExceeded && (
        <div className="bg-linear-to-r from-amber-950 via-orange-950 to-amber-950 text-amber-200 p-2.5 border-b border-amber-600/60 shadow-lg flex items-center gap-2 shrink-0">
          <Flame className="w-4 h-4 text-amber-400 shrink-0" />
          <div className="flex-1 min-w-0 text-[11px]">
            <strong>Icw Warning:</strong> Fault ({(faultCurrentA/1000).toFixed(2)} kA) &gt; Icw 1s rating ({(IcwA/1000).toFixed(2)} kA). Thermal damage if duration &ge; 1s.
          </div>
        </div>
      )}

      {/* Tab Content Body */}
      <div className="flex-1 overflow-y-auto p-3 sm:p-4">
        {/* Tab 1: Waveform */}
        {activeRightTab === 'waveform' && (
          <div className="h-full">
            <MccbWaveformCharts />
          </div>
        )}

        {/* Tab 2: TCC Curve */}
        {activeRightTab === 'tcc' && (
          <div className="h-full">
            <MccbTccChart />
          </div>
        )}

        {/* Tab 3: Results Cards */}
        {activeRightTab === 'results' && (
          <div className="space-y-3.5">
            {/* Export Report Action */}
            <div className="flex items-center justify-between gap-2 p-2.5 rounded-2xl bg-[#0a0d14] border border-[#1E2538] shadow-md">
              <div>
                <span className="text-[11px] font-bold text-slate-200 block font-mono">
                  1-Page IEC 60947-2 Report
                </span>
                <span className="text-[9.5px] text-slate-400 font-sans">
                  Export LSIG trip setting &amp; breaking capacity audit
                </span>
              </div>
              <ExportReportButton onGetReportData={getMccbReportData} className="w-auto shrink-0" />
            </div>

            {/* 1. Breaking Check & Status Banner Card */}
            <div className={`rounded-2xl border p-4 shadow-lg space-y-3 ${
              isIcuExceeded 
                ? 'bg-red-950/50 border-red-600 ring-2 ring-red-500/40 shadow-red-950/60' 
                : isTripped 
                ? 'bg-red-950/30 border-red-800/80 shadow-red-950/40' 
                : 'bg-[#0a0d14] border-[#1E2538]'
            }`}>
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-[11px] font-semibold text-slate-400 block">MCCB Operating State</span>
                  <span className="text-xs text-slate-200 font-mono font-bold">
                    Frame {ratingA}A • {icukA}kA @ {systemVoltageV}V (Cat B)
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  {isTripped ? (
                    <span className="px-3 py-1.5 rounded-xl bg-red-950/80 text-red-400 border border-red-800/60 font-bold text-xs flex items-center gap-1.5 shadow-lg shadow-red-950/40 animate-pulse min-h-9">
                      <ShieldAlert className="w-4 h-4" />
                      TRIPPED ({tripZone || tripMechanism})
                    </span>
                  ) : (
                    <span className="px-3 py-1.5 rounded-xl bg-emerald-950/80 text-emerald-400 border border-emerald-800/60 font-bold text-xs flex items-center gap-1.5 min-h-9">
                      <CheckCircle2 className="w-4 h-4" />
                      CLOSED & LATCHED
                    </span>
                  )}
                </div>
              </div>

              {/* Breaking Assessment Banner: Can Break YES/NO & Icu Exceeded Status */}
              <div className="pt-2 border-t border-[#1E2538]/80">
                {isIcuExceeded ? (
                  <div className="p-3 rounded-xl bg-red-600 text-white font-black text-xs flex items-center justify-between gap-2 shadow-lg">
                    <div className="flex items-center gap-2">
                      <XCircle className="w-5 h-5 text-white shrink-0" />
                      <span>FAIL: Icu exceeded - MCCB will burst</span>
                    </div>
                    <span className="px-2.5 py-1 rounded-lg bg-black/40 text-red-100 font-mono text-xs uppercase border border-red-300">
                      Can Break: NO
                    </span>
                  </div>
                ) : (
                  <div className="p-3 rounded-xl bg-emerald-950/70 border border-emerald-700/60 text-emerald-300 text-xs flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 font-bold">
                      <ShieldCheck className="w-5 h-5 text-emerald-400 shrink-0" />
                      <span>Breaking Capacity OK (Fault &le; {icukA} kA Icu)</span>
                    </div>
                    <span className="px-2.5 py-1 rounded-lg bg-emerald-900/90 text-emerald-200 font-mono font-bold text-xs border border-emerald-600">
                      Can Break: YES
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* 2. Comprehensive Results Grid: L trip time, S delay, I trip, Let-through I2t, Can Break, Icw check */}
            <div className="bg-[#0a0d14] rounded-2xl border border-[#1E2538] p-4 shadow-lg space-y-3.5">
              <div className="flex items-center justify-between pb-2 border-b border-[#1E2538]">
                <h4 className="text-xs font-bold text-slate-200 uppercase tracking-wider flex items-center gap-1.5">
                  <Cpu className="w-3.5 h-3.5 text-emerald-400" />
                  Trip Parameters & Clearing Metrics
                </h4>
                <span className="text-[10px] font-mono text-slate-400">IEC 60947-2</span>
              </div>

              {/* 6 Key Results Metrics in 48px min-height cards */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                {/* 1. L Trip Time */}
                <div className="p-3 rounded-xl bg-[#121622] border border-[#1e2538] flex flex-col justify-between min-h-[58px]">
                  <span className="text-[10px] text-slate-400 block font-medium">L Trip Time</span>
                  <span className="text-xs font-mono font-bold text-amber-400">
                    {tLOnlySec !== null ? `${tLOnlySec.toFixed(2)} s` : 'â€” (I &le; Ir)'}
                  </span>
                  <span className="text-[9px] font-mono text-slate-500">Ir = {Ir}A</span>
                </div>

                {/* 2. S Delay */}
                <div className="p-3 rounded-xl bg-[#121622] border border-[#1e2538] flex flex-col justify-between min-h-[58px]">
                  <span className="text-[10px] text-slate-400 block font-medium">S Delay (tsd)</span>
                  <span className="text-xs font-mono font-bold text-blue-400">
                    {sDelaySec !== null ? `${sDelaySec.toFixed(2)} s (${(sDelaySec * 1000).toFixed(0)} ms)` : 'N/A (TMD)'}
                  </span>
                  <span className="text-[9px] font-mono text-slate-500">Isd = {Isd}A</span>
                </div>

                {/* 3. I Trip */}
                <div className="p-3 rounded-xl bg-[#121622] border border-[#1e2538] flex flex-col justify-between min-h-[58px]">
                  <span className="text-[10px] text-slate-400 block font-medium">I Trip Time</span>
                  <span className="text-xs font-mono font-bold text-purple-400">
                    &le; 10 ms (0.01 s)
                  </span>
                  <span className="text-[9px] font-mono text-slate-500">Ii = {Ii}A</span>
                </div>

                {/* 4. Let-through I2t */}
                <div className="p-3 rounded-xl bg-[#121622] border border-[#1e2538] flex flex-col justify-between min-h-[58px]">
                  <span className="text-[10px] text-slate-400 block font-medium">Let-through I²t</span>
                  <span className="text-xs font-mono font-bold text-rose-400">
                    {totalI2t > 0 ? `${(totalI2t / 1000).toFixed(1)} kA²s` : `${((Math.pow(faultCurrentA, 2) * (tripTimeSec || 0.02))/1000).toFixed(1)} kA²s`}
                  </span>
                  <span className="text-[9px] font-mono text-slate-500">Thermal energy</span>
                </div>

                {/* 5. Can Break YES/NO */}
                <div className={`p-3 rounded-xl border flex flex-col justify-between min-h-[58px] ${
                  canBreak 
                    ? 'bg-emerald-950/40 border-emerald-800/80 text-emerald-300' 
                    : 'bg-red-950/60 border-red-700 text-red-300'
                }`}>
                  <span className="text-[10px] text-slate-400 block font-medium">Can Break</span>
                  <span className={`text-xs font-mono font-black flex items-center gap-1 ${canBreak ? 'text-emerald-400' : 'text-red-400'}`}>
                    {canBreak ? <CheckCircle2 className="w-3.5 h-3.5" /> : <XCircle className="w-3.5 h-3.5" />}
                    {canBreak ? 'YES' : 'NO'}
                  </span>
                  <span className="text-[9px] font-mono text-slate-400">Icu: {icukA} kA</span>
                </div>

                {/* 6. Icw Check */}
                <div className={`p-3 rounded-xl border flex flex-col justify-between min-h-[58px] ${
                  !isIcwExceeded 
                    ? 'bg-blue-950/30 border-blue-800/60 text-blue-300' 
                    : 'bg-amber-950/40 border-amber-700 text-amber-300'
                }`}>
                  <span className="text-[10px] text-slate-400 block font-medium">Icw Check (1s)</span>
                  <span className={`text-xs font-mono font-bold ${!isIcwExceeded ? 'text-blue-400' : 'text-amber-400'}`}>
                    {!isIcwExceeded ? 'PASS' : 'FAIL (Thermal)'}
                  </span>
                  <span className="text-[9px] font-mono text-slate-500">Icw = {(IcwA/1000).toFixed(2)} kA</span>
                </div>
              </div>

              {/* Why Link explaining LSIG trip timing & I2t */}
              <WhyLink 
                title={`Why did the MCCB ${isTripped ? `trip in ${(tripTimeSec).toFixed(3)}s via ${tripZone || 'LSI'}` : `hold without tripping at ${faultCurrentA}A`}?`}
                explanation={
                  isIcuExceeded
                    ? `The prospective short-circuit current (${(faultCurrentA/1000).toFixed(2)}kA) exceeds the MCCB's ultimate breaking capacity Icu (${icukA}kA). Arc chute de-ion plates cannot dissipate this plasma energy, risking explosive case rupture.`
                    : faultCurrentA < Ir
                    ? `The current (${faultCurrentA}A) is strictly below the Long-Time overload pickup Ir (${Ir}A). The breaker maintains continuous closed conduction indefinitely.`
                    : faultCurrentA < Isd
                    ? `The current is between Ir (${Ir}A) and Isd (${Isd}A). The MCCB operates on an inverse-time thermal curve (t âˆ 1/I²), giving cables time to carry temporary overloads.`
                    : faultCurrentA < Ii
                    ? `The current exceeds Short-Time pickup Isd (${Isd}A) but is below Instantaneous Ii (${Ii}A). The breaker delays tripping by exactly tsd (${tsdSec}s) so downstream MCBs clear first.`
                    : `The current exceeds Instantaneous pickup Ii (${Ii}A = ${iiMultiplier}Ã—Ir). The un-delayed magnetic latch triggers in <10ms to protect the busbar from electrodynamic stress.`
                }
              />
            </div>

            {/* 3. Detailed Breaking Capacity & Withstand Check Card */}
            <div className="bg-[#0a0d14] rounded-2xl border border-[#1E2538] p-4 shadow-lg space-y-3">
              <div className="flex items-center justify-between pb-2 border-b border-[#1E2538]">
                <h4 className="text-xs font-bold text-slate-200 uppercase tracking-wider flex items-center gap-1.5">
                  <Scale className="w-3.5 h-3.5 text-blue-400" />
                  Breaking & Withstand Compliance
                </h4>
                <span className="text-[10px] font-mono text-slate-400">IEC 60947-2</span>
              </div>

              <div className="space-y-2 text-xs font-mono">
                <div className="flex items-center justify-between p-2.5 rounded-xl bg-[#121622] border border-[#1e2538] min-h-11">
                  <span className="text-slate-400">Prospective Fault (Ik):</span>
                  <span className="font-bold text-white text-xs">{faultCurrentA >= 1000 ? `${(faultCurrentA/1000).toFixed(2)} kA` : `${faultCurrentA} A`}</span>
                </div>

                <div className="flex items-center justify-between p-2.5 rounded-xl bg-[#121622] border border-[#1e2538] min-h-11">
                  <span className="text-slate-400">Ultimate Capacity (Icu):</span>
                  <span className="font-bold text-emerald-400 text-xs">{icukA} kA RMS</span>
                </div>

                <div className="flex items-center justify-between p-2.5 rounded-xl bg-[#121622] border border-[#1e2538] min-h-11">
                  <span className="text-slate-400">1s Withstand (Icw):</span>
                  <span className="font-bold text-blue-400 text-xs">{(IcwA/1000).toFixed(2)} kA RMS (1s)</span>
                </div>

                <div className="flex items-center justify-between p-2.5 rounded-xl bg-[#121622] border border-[#1e2538] min-h-11">
                  <span className="text-slate-400">Service Capacity (Ics):</span>
                  <span className="font-bold text-purple-400 text-xs">{icsPercent}% Icu ({(IcsA/1000).toFixed(1)} kA)</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Tab 4: Learn & Engineering Theory (Dynamic Based on Region + CTI Tip) */}
        {activeRightTab === 'learn' && (
          <div className="space-y-4 text-xs text-slate-300 leading-relaxed pb-6">
            {/* 1. Dynamic Region Header Banner */}
            <div className="p-4 rounded-2xl bg-linear-to-br from-indigo-950/40 via-[#0a0d14] to-[#12151E] border border-indigo-800/40 space-y-3">
              <div className="flex items-center justify-between">
                <span className="px-2.5 py-1 rounded-lg bg-indigo-900/80 text-indigo-300 font-mono text-[10px] font-bold border border-indigo-700/60">
                  Current Operating Region
                </span>
                <span className="text-xs font-mono font-bold text-indigo-200">
                  Fault: {faultCurrentA >= 1000 ? `${(faultCurrentA/1000).toFixed(1)} kA` : `${faultCurrentA} A`}
                </span>
              </div>

              {/* Dynamic explanations based on L, S, or I region */}
              {currentRegion === 'L' && (
                <div className="p-3.5 rounded-xl bg-amber-950/60 border border-amber-700/60 space-y-1.5 shadow-md">
                  <div className="flex items-center gap-2">
                    <Thermometer className="w-4 h-4 text-amber-400 shrink-0" />
                    <h4 className="text-sm font-bold text-amber-200">
                      Overload - cable heating
                    </h4>
                  </div>
                  <p className="text-[11px] text-amber-100/90 leading-relaxed">
                    Fault current is in the Long-Time (L) inverse-time thermal zone ({Ir}A &le; I &lt; {Isd}A). Continuous excess current causes conductor heating proportional to I²R. The trip unit integrates thermal energy (I²t = constant) to isolate the circuit before cable insulation reaches its thermal degradation temperature (70°C PVC / 90°C XLPE).
                  </p>
                </div>
              )}

              {currentRegion === 'S' && (
                <div className="p-3.5 rounded-xl bg-blue-950/60 border border-blue-700/60 space-y-1.5 shadow-md">
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-blue-400 shrink-0" />
                    <h4 className="text-sm font-bold text-blue-200">
                      Short time - selectivity delay for coordination
                    </h4>
                  </div>
                  <p className="text-[11px] text-blue-100/90 leading-relaxed">
                    Fault current is in the Short-Time (S) zone ({Isd}A &le; I &lt; {Ii}A). An intentional definite delay (tsd = {tsdSec}s) holds the upstream breaker closed, allowing downstream miniature circuit breakers (MCBs) or fuses to clear localized branch faults first without interrupting the entire main switchboard.
                  </p>
                </div>
              )}

              {currentRegion === 'I' && (
                <div className="p-3.5 rounded-xl bg-purple-950/60 border border-purple-700/60 space-y-1.5 shadow-md">
                  <div className="flex items-center gap-2">
                    <Zap className="w-4 h-4 text-purple-400 shrink-0" />
                    <h4 className="text-sm font-bold text-purple-200">
                      Instantaneous - self protection
                    </h4>
                  </div>
                  <p className="text-[11px] text-purple-100/90 leading-relaxed">
                    Fault current exceeds instantaneous pickup Ii ({Ii}A). Massive electrodynamic repulsion forces and explosive arc flash hazards exist. The trip unit commands ultra-fast unlatching in &le; 10ms with zero intentional delay to minimize let-through energy (I²t) and prevent breaker self-destruction.
                  </p>
                </div>
              )}

              {currentRegion === 'NORMAL' && (
                <div className="p-3.5 rounded-xl bg-emerald-950/60 border border-emerald-700/60 space-y-1.5 shadow-md">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    <h4 className="text-sm font-bold text-emerald-200">
                      Normal Load - Continuous Operation
                    </h4>
                  </div>
                  <p className="text-[11px] text-emerald-100/90 leading-relaxed">
                    Current is within normal continuous rated current Ir ({Ir}A). Contacts remain firmly closed with minimal temperature rise.
                  </p>
                </div>
              )}
            </div>

            {/* 2. Critical Coordination Tip: Why Isd delay 0.2s? */}
            <div className="p-4 rounded-2xl bg-linear-to-r from-amber-950/50 via-[#151922] to-amber-950/50 border border-amber-500/40 shadow-lg space-y-2.5">
              <div className="flex items-center gap-2 text-amber-300">
                <Lightbulb className="w-5 h-5 text-amber-400 shrink-0" />
                <h4 className="text-xs font-bold uppercase tracking-wider">
                  Selectivity Engineering Tip
                </h4>
              </div>
              
              <div className="p-3 rounded-xl bg-[#0a0d14] border border-amber-800/40 space-y-2">
                <strong className="text-amber-300 text-xs font-bold block">
                  Why Isd delay 0.2s? To let downstream MCB clear first - CTI 0.3s
                </strong>
                <p className="text-[11px] text-slate-300 leading-relaxed">
                  A standard downstream MCB takes <strong>10â€“20 ms</strong> to extinguish a branch short-circuit arc. By setting the upstream MCCB's short-time delay to <strong>tsd = 0.2s (200 ms)</strong>, we establish a safe <strong>Coordination Time Interval (CTI &asymp; 0.2sâ€“0.3s)</strong>.
                </p>
                <p className="text-[11px] text-slate-400">
                  This margin accounts for MCB total clearing time + MCCB unlatching inertia + safety buffer, ensuring <em>only the faulted branch trips</em> while critical loads on healthy feeders stay powered.
                </p>
              </div>
            </div>

            {/* 3. LSI 4-Zone Explained */}
            <div className="p-4 rounded-2xl bg-[#0a0d14] border border-[#1E2538] space-y-2.5">
              <h4 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
                <Sliders className="w-4 h-4 text-emerald-400" />
                Understanding the 3 LSI Trip Segments
              </h4>
              <ul className="space-y-2 text-[11px] text-slate-400">
                <li className="p-2.5 rounded-xl bg-[#121622] border border-[#1e2538]">
                  <strong className="text-amber-400 block font-mono">L - Long-Time Overload (Ir, tr):</strong>
                  Inverse-time (I²t = const) overload protection. Adjustable pickup from 0.4â€“1.0 &times; In. Protects feeder cables from thermal degradation.
                </li>
                <li className="p-2.5 rounded-xl bg-[#121622] border border-[#1e2538]">
                  <strong className="text-blue-400 block font-mono">S - Short-Time Delay (Isd, tsd):</strong>
                  Definite-time delay (2â€“10 &times; Ir, delay 0.1â€“0.5s). Allows downstream breakers to clear faults first without tripping the main upstream supply.
                </li>
                <li className="p-2.5 rounded-xl bg-[#121622] border border-[#1e2538]">
                  <strong className="text-purple-400 block font-mono">I - Instantaneous Protection (Ii):</strong>
                  Un-delayed ultra-fast trip (2â€“12 &times; In, clearing in &le; 10ms). Operates on massive short-circuits to minimize arc flash energy.
                </li>
              </ul>
            </div>

            {/* 4. Cross-Lab Navigation Button to Selectivity Lab (48px min height) */}
            <div className="pt-2">
              <button
                type="button"
                onClick={() => {
                  setMobileNavTab('selectivity_lab');
                  window.history.pushState(null, '', '/lab/selectivity');
                }}
                className="w-full min-h-12 p-3 rounded-xl bg-linear-to-r from-purple-600 via-indigo-600 to-purple-700 hover:from-purple-500 hover:to-indigo-500 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-lg shadow-purple-950/60 cursor-pointer active:scale-98 transition-all"
              >
                <Layers className="w-4 h-4 text-purple-200" />
                <span>Next: Learn Series Selectivity &amp; Cascading</span>
                <ArrowRight className="w-4 h-4 text-purple-200" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}


