import React from 'react';
import { useRelayStore } from '../../store/useRelayStore.js';
import { RELAY_CURVES } from '../../core/relay/relayPhysics.js';
import RelayTccChart from '../charts/RelayTccChart.jsx';
import RelayWaveformCharts from '../charts/RelayWaveformCharts.jsx';
import ExportReportButton from '../ui/ExportReportButton.jsx';
import { WhyLink } from '../ui/WhyButton.jsx';
import { 
  Activity, 
  TrendingUp, 
  CheckCircle2, 
  AlertTriangle, 
  BookOpen, 
  Zap, 
  Clock, 
  Flame, 
  ShieldCheck, 
  ShieldAlert, 
  Sliders, 
  Layers,
  Sparkles,
  Info,
  ArrowRight,
  Cpu,
  Power
} from 'lucide-react';

export default function RelayRightPanel() {
  const activeTab = useRelayStore((s) => s.activeRightTab);
  const setActiveTab = useRelayStore((s) => s.setActiveRightTab);
  const ctRatioId = useRelayStore((s) => s.ctRatioId);
  const ctPrimaryA = useRelayStore((s) => s.ctPrimaryA);
  const ctSecondaryA = useRelayStore((s) => s.ctSecondaryA);
  const ctRatio = useRelayStore((s) => s.ctRatio);
  const pickupMultiplier = useRelayStore((s) => s.pickupMultiplier);
  const tms = useRelayStore((s) => s.tms);
  const curveId = useRelayStore((s) => s.curveId);
  const faultCurrentA = useRelayStore((s) => s.faultCurrentA);
  const relayState = useRelayStore((s) => s.relayState);
  const cbState = useRelayStore((s) => s.cbState);
  const psm = useRelayStore((s) => s.psm);
  const tripTimeSec = useRelayStore((s) => s.tripTimeSec);
  const isFaultActive = useRelayStore((s) => s.isFaultActive);
  const isSimulating = useRelayStore((s) => s.isSimulating);
  const discTravelPercent = useRelayStore((s) => s.discTravelPercent);
  const overlayCurves = useRelayStore((s) => s.overlayCurves);
  const toggleOverlayCurves = useRelayStore((s) => s.toggleOverlayCurves);

  const isTripped = relayState === 'TRIPPED';
  const isPickup = relayState === 'PICKUP';
  const isCbOpen = cbState === 'OPEN';
  const currentCurve = RELAY_CURVES[curveId] || RELAY_CURVES.SI;

  const pickupPrimaryA = (ctPrimaryA * pickupMultiplier).toFixed(0);
  const pickupSecA = (5 * pickupMultiplier).toFixed(2);
  const secondaryFaultA = (faultCurrentA / ctRatio).toFixed(2);
  const totalClearingTimeSec = tripTimeSec ? parseFloat((tripTimeSec + 0.05).toFixed(3)) : null; // + 50ms CB opening time
  const totalI2t = tripTimeSec ? Math.round(Math.pow(faultCurrentA, 2) * (tripTimeSec + 0.05)) : 0;

  // CT Saturation Check: Fault current > 20x CT Primary Rating
  const isCtSaturated = faultCurrentA > (20 * ctPrimaryA);
  const ctMultiple = (faultCurrentA / ctPrimaryA).toFixed(1);

  const getRelayReportData = () => {
    return {
      labId: 'IDMT_Relay_Protection_Lab',
      labTitle: 'Numerical IDMT Overcurrent Relay (51/50) Protection Report',
      standard: 'IEC 60255-151 / IEEE C37.112 (Standard Inverse IDMT Curves)',
      isSelectivityLab: false,
      faultCurrentA: faultCurrentA,
      systemParams: [
        { label: 'CT Ratio', value: `${ctPrimaryA}/${ctSecondaryA} A (Ratio: ${ctRatio}:1)` },
        { label: 'Relay Characteristic', value: currentCurve.name },
        { label: 'Pickup Current (Is)', value: `${pickupPrimaryA} A (PSM = ${psm.toFixed(2)}x)` },
        { label: 'Time Multiplier (TMS)', value: `${tms.toFixed(2)}` }
      ],
      devices: [
        {
          device: `IDMT Relay 51 (${currentCurve.name})`,
          rating: `CT ${ctPrimaryA}/5A, Is=${pickupPrimaryA}A, TMS=${tms.toFixed(2)}`,
          faultCurrent: `${faultCurrentA} A (${secondaryFaultA} A sec)`,
          tripTime: isFaultActive && tripTimeSec ? `${tripTimeSec.toFixed(3)} s (Total: ${totalClearingTimeSec}s)` : 'Hold (Below Pickup)',
          result: isCtSaturated ? 'CT SATURATED (WARN)' : isTripped ? '51 TRIP EXECUTED (PASS)' : psm > 1.0 ? 'TIMING (PICKUP)' : 'HOLDING (NORMAL)'
        }
      ],
      engineeringNotes: [
        `â€¢ IEC 60255-151 Formula: t = TMS Ã— [ ${currentCurve.alpha} / ( (I/Is)^${currentCurve.beta} - 1 ) + ${currentCurve.c || 0} ].`,
        `â€¢ Total Fault Clearing Time: Relay Disconnection (${tripTimeSec ? tripTimeSec.toFixed(3) : 'â€”'}s) + Vacuum CB opening time (0.050s) = ${totalClearingTimeSec || 'â€”'}s.`,
        `â€¢ CT Linearity Check: Fault current is ${ctMultiple}x CT primary rating (Linear limit: 20x). ${isCtSaturated ? 'CT SATURATION WARNING - Saturated core distorts secondary waveform.' : 'CT linear region verified.'}`
      ]
    };
  };

  // Curve equation string
  const getCurveEquation = () => {
    if (curveId === 'SI') return `t = ${tms.toFixed(2)} Ã— [ 0.14 / ( PSM^0.02 - 1 ) ] + 0.03s`;
    if (curveId === 'VI') return `t = ${tms.toFixed(2)} Ã— [ 13.5 / ( PSM^1.00 - 1 ) ] + 0.03s`;
    if (curveId === 'EI') return `t = ${tms.toFixed(2)} Ã— [ 80.0 / ( PSM^2.00 - 1 ) ] + 0.03s`;
    if (curveId === 'LTI') return `t = ${tms.toFixed(2)} Ã— [ 120.0 / ( PSM^1.00 - 1 ) ] + 0.03s`;
    if (curveId === 'IEEE_MI') return `t = ${tms.toFixed(2)} Ã— [ 0.0515 / ( PSM^0.02 - 1 ) + 0.114 ] + 0.03s`;
    if (curveId === 'IEEE_VI') return `t = ${tms.toFixed(2)} Ã— [ 19.61 / ( PSM^2.00 - 1 ) + 0.491 ] + 0.03s`;
    if (curveId === 'IEEE_EI') return `t = ${tms.toFixed(2)} Ã— [ 28.2 / ( PSM^2.00 - 1 ) + 0.1217 ] + 0.03s`;
    return `t = ${tms.toFixed(2)} Ã— [ k / ( PSM^Î± - 1 ) ] + 0.03s`;
  };

  return (
    <div className="flex flex-col h-full bg-[#12151E] border-l border-[#1E2538] overflow-hidden select-none">
      {/* Top 4-Tab Switcher - 48px Height for Mobile Touch Targets */}
      <div className="flex items-center border-b border-[#1E2538] bg-[#0c0f17] p-1.5 gap-1 shrink-0 overflow-x-auto">
        <button
          type="button"
          onClick={() => setActiveTab('tcc')}
          className={`flex-1 min-h-12 py-2.5 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap active:scale-95 ${
            activeTab === 'tcc'
              ? 'bg-[#1E2538] text-white shadow-md border border-[#2B354F]'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <TrendingUp className="w-4 h-4 text-blue-400" />
          <span>TCC Curve</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('waveform')}
          className={`flex-1 min-h-12 py-2.5 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap active:scale-95 ${
            activeTab === 'waveform'
              ? 'bg-[#1E2538] text-white shadow-md border border-[#2B354F]'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Activity className="w-4 h-4 text-emerald-400" />
          <span>Waveform</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('results')}
          className={`flex-1 min-h-12 py-2.5 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap active:scale-95 ${
            activeTab === 'results'
              ? 'bg-[#1E2538] text-white shadow-md border border-[#2B354F]'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <CheckCircle2 className="w-4 h-4 text-purple-400" />
          <span>Results</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('learn')}
          className={`flex-1 min-h-12 py-2.5 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap active:scale-95 ${
            activeTab === 'learn'
              ? 'bg-[#1E2538] text-white shadow-md border border-[#2B354F]'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <BookOpen className="w-4 h-4 text-amber-400" />
          <span>Learn</span>
        </button>
      </div>

      {/* Main Tab Content Area */}
      <div className="flex-1 overflow-y-auto p-3 sm:p-4 space-y-4">
        {/* Warning Banner: Current Below Pickup */}
        {psm <= 1.0 && (
          <div className="p-3 rounded-2xl bg-slate-900 border border-slate-700 shadow-md flex items-center gap-3">
            <div className="p-2 rounded-xl bg-slate-800 text-slate-400 shrink-0">
              <Info className="w-4 h-4" />
            </div>
            <div>
              <div className="text-xs font-bold text-slate-200">
                Operating Current Below Pickup (PSM = {psm.toFixed(2)} &le; 1.0)
              </div>
              <p className="text-[11px] text-slate-400">
                Fault current ({faultCurrentA}A) does not exceed pickup threshold ({pickupPrimaryA}A). Relay induction disc remains stationary.
              </p>
            </div>
          </div>
        )}

        {/* Status Banner: Relay Tripped */}
        {isTripped && (
          <div className="p-3.5 rounded-2xl bg-red-950/80 border-2 border-red-600 shadow-xl flex items-center gap-3 animate-pulse">
            <div className="p-2 rounded-xl bg-red-600 text-white shrink-0">
              <ShieldAlert className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xs font-black text-red-200 uppercase tracking-wide">
                ANSI 51 OVERCURRENT TRIP EXECUTED!
              </div>
              <p className="text-[11px] text-red-300">
                Relay timed out in {tripTimeSec?.toFixed(3)}s. Output contact 86/94 energized 52TC trip coil. Feeder circuit breaker opened and isolated fault.
              </p>
            </div>
          </div>
        )}

        {/* TAB 1: TCC Curve Chart */}
        {activeTab === 'tcc' && (
          <div className="space-y-3">
            <RelayTccChart />
          </div>
        )}

        {/* TAB 2: Waveform Simulation */}
        {activeTab === 'waveform' && (
          <div className="space-y-3">
            <RelayWaveformCharts />
          </div>
        )}

        {/* TAB 3: Results Breakdown */}
        {activeTab === 'results' && (
          <div className="space-y-3">
            {/* Export Report Action */}
            <div className="flex items-center justify-between gap-2 p-2.5 rounded-2xl bg-[#0a0d14] border border-[#1E2538] shadow-md">
              <div>
                <span className="text-[11px] font-bold text-slate-200 block font-mono">
                  1-Page IEC 60255 Report
                </span>
                <span className="text-[9.5px] text-slate-400 font-sans">
                  Export IDMT trip time, PSM &amp; CT saturation audit
                </span>
              </div>
              <ExportReportButton onGetReportData={getRelayReportData} className="w-auto shrink-0" />
            </div>

            {/* CT Saturation Alert Check */}
            {isCtSaturated ? (
              <div className="p-4 rounded-2xl bg-linear-to-br from-red-950 via-rose-950 to-red-900 border-2 border-red-500 shadow-xl space-y-2 animate-pulse">
                <div className="flex items-center gap-2 text-xs font-black text-red-200 uppercase tracking-wider">
                  <AlertTriangle className="w-5 h-5 text-red-400 shrink-0" />
                  <span>CT saturates - relay under-reaches</span>
                </div>
                <div className="p-2.5 rounded-xl bg-black/60 border border-red-500/40 text-xs font-mono text-red-200 leading-relaxed">
                  Fault current <strong className="text-amber-300">{faultCurrentA}A</strong> exceeds <strong>20Ã— CT rating</strong> ({20 * ctPrimaryA}A for CT {ctRatioId}) &rarr; <span className="text-red-300 font-bold">{ctMultiple}Ã— In</span>.
                </div>
                <p className="text-[11px] text-red-200/90 leading-relaxed">
                  <strong>Physics:</strong> Secondary current waveform severely clips due to core saturation, lowering the relay&apos;s calculated RMS current and delaying trip time.
                </p>
              </div>
            ) : (
              <div className="p-3 rounded-2xl bg-emerald-950/40 border border-emerald-800/60 text-xs font-mono flex items-center justify-between text-emerald-300">
                <span className="flex items-center gap-2 font-bold">
                  <ShieldCheck className="w-4 h-4 text-emerald-400" />
                  CT Rating Check
                </span>
                <span className="text-emerald-400 font-bold">
                  {ctMultiple}Ã— &le; 20Ã— CT Rating (Linear Operation)
                </span>
              </div>
            )}

            {/* Core Results Matrix: PSM, Is actual primary, Trip Time, Curve equation */}
            <div className="p-4 rounded-2xl bg-[#0a0d14] border border-[#1E2538] space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-blue-400" />
                  Protection Operating Results
                </span>
                <span className={`px-2.5 py-0.5 rounded-full text-xs font-mono font-bold border ${
                  psm > 1.0 
                    ? 'bg-amber-950 text-amber-300 border-amber-800' 
                    : 'bg-slate-900 text-slate-400 border-slate-700'
                }`}>
                  {psm > 1.0 ? 'PICKUP EXCEEDED' : 'RESTRAINED'}
                </span>
              </div>

              {/* 3 Metric Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs font-mono">
                {/* 1. PSM */}
                <div className="p-3 rounded-xl bg-[#121622] border border-[#1e2538] flex flex-col justify-between">
                  <span className="text-[10px] text-slate-400 block font-bold">Plug Setting Multiplier</span>
                  <span className="text-lg font-black text-amber-400 my-1">{psm.toFixed(2)} Ã—</span>
                  <span className="text-[9px] text-slate-500">PSM = I_fault / Is</span>
                </div>

                {/* 2. Is Actual Primary */}
                <div className="p-3 rounded-xl bg-[#121622] border border-[#1e2538] flex flex-col justify-between">
                  <span className="text-[10px] text-slate-400 block font-bold">Is Actual Primary</span>
                  <span className="text-lg font-black text-emerald-400 my-1">{pickupPrimaryA} A</span>
                  <span className="text-[9px] text-slate-500">{pickupMultiplier.toFixed(2)} Ã— {ctPrimaryA}A CT</span>
                </div>

                {/* 3. Trip Time */}
                <div className="p-3 rounded-xl bg-[#121622] border border-[#1e2538] flex flex-col justify-between">
                  <span className="text-[10px] text-slate-400 block font-bold">Relay Trip Time</span>
                  <span className={`text-lg font-black my-1 ${tripTimeSec ? 'text-cyan-400' : 'text-slate-500'}`}>
                    {tripTimeSec ? `${tripTimeSec.toFixed(3)} s` : 'âˆž (No Trip)'}
                  </span>
                  <span className="text-[9px] text-slate-500">TDS = {tms.toFixed(2)}</span>
                </div>
              </div>

              {/* 4. Curve Equation */}
              <div className="p-3.5 rounded-xl bg-[#121622] border border-[#1e2538] space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-400 font-bold">Curve Equation:</span>
                  <span className="text-amber-400 font-mono font-bold text-xs">{currentCurve.name}</span>
                </div>
                <div className="p-2.5 rounded-lg bg-[#080b12] border border-blue-900/40 text-cyan-300 font-mono text-xs overflow-x-auto select-all">
                  {getCurveEquation()}
                </div>
                <div className="flex justify-between text-[10px] text-slate-500 font-mono pt-0.5">
                  <span>Standard: {currentCurve.standard}</span>
                  <span>Additive Offset: +0.03s</span>
                </div>
              </div>

              {/* Why Link for IDMT Relay Operating Physics */}
              <WhyLink 
                title={`Why did the relay ${tripTimeSec ? `trip in ${tripTimeSec.toFixed(3)}s (PSM = ${psm.toFixed(2)}x)` : `remain in hold state at ${faultCurrentA}A`}?`}
                explanation={
                  isCtSaturated
                    ? `The primary fault current (${faultCurrentA}A) is ${ctMultiple}x the CT primary rating (${ctPrimaryA}A), exceeding the 20x linear accuracy limit. The CT core saturates, severely clipping secondary AC waveform peaks and distorting RMS relay timing.`
                    : psm < 1.0
                    ? `The primary current (${faultCurrentA}A) is below the relay pickup threshold Is (${pickupPrimaryA}A = ${pickupMultiplier.toFixed(2)}Ã— In). The induction disc / microprocessor timer remains restrained.`
                    : `The current exceeds pickup (PSM = ${psm.toFixed(2)}x > 1.0). Under the ${currentCurve.name} inverse equation, higher PSM spins the timing accumulator faster. Time Dial TMS (${tms.toFixed(2)}) scales the overall trip curve vertically.`
                }
              />
            </div>

            {/* CT & Current Parameters Grid */}
            <div className="p-4 rounded-2xl bg-[#0a0d14] border border-[#1E2538] space-y-3">
              <div className="flex items-center justify-between text-xs font-bold text-slate-300">
                <span className="flex items-center gap-1.5">
                  <Sliders className="w-4 h-4 text-purple-400" />
                  Secondary & Circuit Breaker Coordination
                </span>
                <span className="text-[10px] font-mono text-purple-400 font-bold">
                  CT {ctRatioId} (Ratio {ctRatio}:1)
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs font-mono">
                {/* Secondary Pickup */}
                <div className="p-2.5 rounded-xl bg-[#121622] border border-[#1e2538]">
                  <span className="text-[10px] text-slate-400 block">Secondary Pickup (Is_sec)</span>
                  <span className="text-sm font-bold text-cyan-400">{pickupSecA} A</span>
                  <span className="text-[9px] text-slate-500 block">{pickupMultiplier.toFixed(2)} Ã— 5A CT Sec</span>
                </div>

                {/* Secondary Fault Current */}
                <div className="p-2.5 rounded-xl bg-[#121622] border border-[#1e2538]">
                  <span className="text-[10px] text-slate-400 block">Secondary Fault (If_sec)</span>
                  <span className="text-sm font-bold text-orange-400">{secondaryFaultA} A</span>
                  <span className="text-[9px] text-slate-500 block">Entering Relay Coils</span>
                </div>

                {/* Total Clearing Time (top + CB opening) */}
                <div className="p-2.5 rounded-xl bg-[#121622] border border-[#1e2538]">
                  <span className="text-[10px] text-slate-400 block">Total Fault Clearing Time</span>
                  <span className="text-sm font-bold text-rose-400">
                    {totalClearingTimeSec ? `${totalClearingTimeSec} s` : 'âˆž'}
                  </span>
                  <span className="text-[9px] text-slate-500 block">top + 50ms Breaker Time</span>
                </div>

                {/* Disc Travel Progress */}
                <div className="p-2.5 rounded-xl bg-[#121622] border border-[#1e2538]">
                  <span className="text-[10px] text-slate-400 block">Disc Travel Progress</span>
                  <span className={discTravelPercent >= 100 ? 'text-sm text-red-400 font-bold' : 'text-sm text-emerald-400 font-bold'}>
                    {discTravelPercent.toFixed(1)}%
                  </span>
                  <span className="text-[9px] text-slate-500 block">52TC Trip Contact Contact</span>
                </div>
              </div>
            </div>

            {/* Total Thermal Stress Let-Through IÂ²t */}
            <div className="p-3.5 rounded-2xl bg-[#0a0d14] border border-[#1E2538] space-y-2 text-xs font-mono">
              <div className="text-slate-300 font-bold text-[11px]">System Interruption & Let-Through Energy</div>
              <div className="flex justify-between items-center py-1 border-b border-[#1e2538]">
                <span className="text-slate-400">Thermal Joule Integral (IÂ²t):</span>
                <span className="text-amber-400 font-bold">
                  {totalI2t > 0 ? `${(totalI2t / 1e6).toFixed(2)} MAÂ²s` : '0 AÂ²s'}
                </span>
              </div>
              <div className="flex justify-between items-center py-1">
                <span className="text-slate-400">Circuit Breaker 52 Status:</span>
                <span className={isCbOpen ? 'text-red-400 font-bold' : 'text-emerald-400 font-bold'}>
                  {isCbOpen ? 'OPEN (52b Closed)' : 'CLOSED (52a Closed)'}
                </span>
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: Learn Dynamic Theory & Relay Grading Guide */}
        {activeTab === 'learn' && (
          <div className="space-y-4">
            {/* Dynamic Curve Guidance Box */}
            <div className="p-4 rounded-2xl bg-linear-to-br from-[#13192b] via-[#0e1424] to-[#151b30] border-2 border-indigo-500/60 shadow-xl space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold text-indigo-300 uppercase tracking-wide flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-yellow-400" />
                  Dynamic Characteristic Guidance
                </span>
                <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-indigo-900/60 text-indigo-300 border border-indigo-700">
                  Selected: {currentCurve.name}
                </span>
              </div>

              {/* Dynamic Curve Insights matching requested prompts */}
              {curveId === 'VI' && (
                <div className="p-3.5 rounded-xl bg-emerald-950/70 border border-emerald-500/60 text-emerald-200 text-xs leading-relaxed space-y-1.5">
                  <div className="font-extrabold text-sm text-emerald-300 flex items-center gap-1.5">
                    <TrendingUp className="w-4 h-4 text-emerald-400" />
                    &ldquo;VI better for fuse coordination - steeper&rdquo;
                  </div>
                  <p className="text-[11px] text-emerald-200/90">
                    Very Inverse ($k=13.5, \alpha=1.0$) has a steep inverse slope that coordinates exceptionally well with downstream high-voltage fuses, reducing trip times substantially at severe fault levels.
                  </p>
                </div>
              )}

              {curveId === 'EI' && (
                <div className="p-3.5 rounded-xl bg-pink-950/70 border border-pink-500/60 text-pink-200 text-xs leading-relaxed space-y-1.5">
                  <div className="font-extrabold text-sm text-pink-300 flex items-center gap-1.5">
                    <Flame className="w-4 h-4 text-pink-400" />
                    &ldquo;EI used where inrush high&rdquo;
                  </div>
                  <p className="text-[11px] text-pink-200/90">
                    Extremely Inverse ($k=80.0, \alpha=2.0$) mirrors $I^2t$ thermal heating. It rides through heavy transformer magnetizing inrush and motor starting currents while providing lightning-fast clearing for high close-in short circuits.
                  </p>
                </div>
              )}

              {curveId === 'SI' && (
                <div className="p-3.5 rounded-xl bg-blue-950/70 border border-blue-500/60 text-blue-200 text-xs leading-relaxed space-y-1.5">
                  <div className="font-extrabold text-sm text-blue-300 flex items-center gap-1.5">
                    <Activity className="w-4 h-4 text-blue-400" />
                    &ldquo;SI standard distribution curve - moderate grading slope&rdquo;
                  </div>
                  <p className="text-[11px] text-blue-200/90">
                    Standard Inverse ($k=0.14, \alpha=0.02$) is standard for general utility distribution feeders where fault impedance doesn&apos;t decay drastically with distance.
                  </p>
                </div>
              )}

              {curveId === 'LTI' && (
                <div className="p-3.5 rounded-xl bg-amber-950/70 border border-amber-500/60 text-amber-200 text-xs leading-relaxed space-y-1.5">
                  <div className="font-extrabold text-sm text-amber-300 flex items-center gap-1.5">
                    <Clock className="w-4 h-4 text-amber-400" />
                    &ldquo;LTI for generator standby earth fault & transformer neutral&rdquo;
                  </div>
                  <p className="text-[11px] text-amber-200/90">
                    Long Time Inverse ($k=120.0, \alpha=1.0$) provides delayed response for neutral grounding resistors (NGR) and generator backup protection.
                  </p>
                </div>
              )}

              {/* Comparison Overlay Button */}
              <div className="pt-1">
                <button
                  type="button"
                  onClick={() => {
                    toggleOverlayCurves();
                    setActiveTab('tcc');
                  }}
                  className={`w-full min-h-12 py-2.5 px-4 rounded-xl text-xs font-mono font-bold transition-all flex items-center justify-center gap-2 cursor-pointer shadow-lg active:scale-98 ${
                    overlayCurves
                      ? 'bg-linear-to-r from-blue-600 via-emerald-600 to-pink-600 text-white border-2 border-white ring-2 ring-purple-500'
                      : 'bg-[#181f33] hover:bg-[#202942] text-slate-200 border border-indigo-500/50 hover:border-indigo-400'
                  }`}
                >
                  <Layers className="w-4 h-4 text-cyan-300" />
                  <span>{overlayCurves ? 'âœ“ Overlay SI / VI / EI (Plotting 3 Curves)' : 'Overlay SI / VI / EI (Plot 3 Curves Together)'}</span>
                </button>
              </div>
            </div>

            {/* IEC 60255 Standard Formula Explained */}
            <div className="p-4 rounded-2xl bg-[#0a0d14] border border-[#1E2538] space-y-2.5">
              <div className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-yellow-400" />
                IEC 60255-151 Curve Equations
              </div>
              <div className="p-3 rounded-xl bg-[#121622] border border-[#1e2538] font-mono text-xs text-cyan-300">
                t = TMS Ã— [ k / ( PSM^Î± - 1 ) ] + 0.03
              </div>
              <ul className="text-[11px] text-slate-300 space-y-2 pl-4 list-disc marker:text-cyan-400">
                <li>
                  <strong className="text-blue-400">Standard Inverse (SI):</strong> $k=0.14, \alpha=0.02$.
                </li>
                <li>
                  <strong className="text-emerald-400">Very Inverse (VI):</strong> $k=13.5, \alpha=1.00$.
                </li>
                <li>
                  <strong className="text-pink-400">Extremely Inverse (EI):</strong> $k=80.0, \alpha=2.00$.
                </li>
                <li>
                  <strong className="text-amber-400">Long Time Inverse (LTI):</strong> $k=120.0, \alpha=1.00$.
                </li>
              </ul>
            </div>

            {/* CT Saturation Theory */}
            <div className="p-4 rounded-2xl bg-[#0a0d14] border border-[#1E2538] space-y-2">
              <div className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                <AlertTriangle className="w-4 h-4 text-amber-400" />
                CT Saturation & Relay Under-Reaching (&gt; 20Ã— CT Rating)
              </div>
              <p className="text-[11px] text-slate-300 leading-relaxed">
                When fault currents exceed 20Ã— the CT rating, magnetic core saturation occurs. Secondary output current clips, resulting in lower apparent RMS current measured by the relay. Consequently, the relay trips slower than designed, causing the protection to <strong>under-reach</strong>.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

