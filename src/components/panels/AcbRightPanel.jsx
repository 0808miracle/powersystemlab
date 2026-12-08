import React from 'react';
import { useAcbStore } from '../../store/useAcbStore.js';
import AcbTccChart from '../charts/AcbTccChart.jsx';
import AcbWaveformCharts from '../charts/AcbWaveformCharts.jsx';
import ExportReportButton from '../ui/ExportReportButton.jsx';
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
  ArrowLeftRight,
  Power,
  Lock,
  Unlock
} from 'lucide-react';

export default function AcbRightPanel() {
  const activeTab = useAcbStore((s) => s.activeRightTab);
  const setActiveTab = useAcbStore((s) => s.setActiveRightTab);
  const ratingA = useAcbStore((s) => s.ratingA);
  const irMultiplier = useAcbStore((s) => s.irMultiplier);
  const isdMultiplier = useAcbStore((s) => s.isdMultiplier);
  const tsdSec = useAcbStore((s) => s.tsdSec);
  const iiMultiplier = useAcbStore((s) => s.iiMultiplier);
  const icukA = useAcbStore((s) => s.icukA);
  const icwkA = useAcbStore((s) => s.icwkA);
  const icwDurationSec = useAcbStore((s) => s.icwDurationSec);
  const uvCoilEnergized = useAcbStore((s) => s.uvCoilEnergized);
  const controlVoltagePercent = useAcbStore((s) => s.controlVoltagePercent);
  const controlVoltageV = useAcbStore((s) => s.controlVoltageV);
  const drawoutPosition = useAcbStore((s) => s.drawoutPosition);
  const faultCurrentA = useAcbStore((s) => s.faultCurrentA);
  const acbState = useAcbStore((s) => s.acbState);
  const tripMechanism = useAcbStore((s) => s.tripMechanism);
  const tripZone = useAcbStore((s) => s.tripZone);
  const tripRegion = useAcbStore((s) => s.tripRegion);
  const tripTimeSec = useAcbStore((s) => s.tripTimeSec);
  const totalI2t = useAcbStore((s) => s.totalI2t);
  const isFaultActive = useAcbStore((s) => s.isFaultActive);
  const isSimulating = useAcbStore((s) => s.isSimulating);
  const isIcuExceeded = useAcbStore((s) => s.isIcuExceeded);
  const isIcwExceeded = useAcbStore((s) => s.isIcwExceeded);
  const canBreak = useAcbStore((s) => s.canBreak);
  const tLOnlySec = useAcbStore((s) => s.tLOnlySec);
  const sDelaySec = useAcbStore((s) => s.sDelaySec);
  const iTripSec = useAcbStore((s) => s.iTripSec);

  const isTripped = acbState === 'TRIPPED';
  const isClosed = acbState === 'ON';
  const Ir = (ratingA * irMultiplier).toFixed(0);
  const Isd = (ratingA * irMultiplier * isdMultiplier).toFixed(0);
  const Ii = (ratingA * irMultiplier * iiMultiplier).toFixed(0);

  const getAcbReportData = () => {
    return {
      labId: 'ACB_Air_Circuit_Breaker_Lab',
      labTitle: 'Air Circuit Breaker (ACB) Protection & Selectivity Report',
      standard: 'IEC 60947-2 (Low-Voltage Power Switchgear - Air Circuit Breakers)',
      isSelectivityLab: false,
      faultCurrentA: faultCurrentA,
      systemParams: [
        { label: 'ACB Frame Rating', value: `${ratingA} A (Cat B)` },
        { label: 'Drawout Status', value: drawoutPosition },
        { label: 'Prospective Fault', value: `${faultCurrentA} A (${(faultCurrentA/ratingA).toFixed(1)}x In)` },
        { label: 'Icu / Icw (1s)', value: `${icukA} kA / ${icwkA} kA` }
      ],
      devices: [
        {
          device: `ACB Incomer ${ratingA}A Cat B`,
          rating: `Ir=${Ir}A, Isd=${Isd}A (tsd=${tsdSec}s), Ii=${Ii}A`,
          faultCurrent: `${faultCurrentA} A`,
          tripTime: isFaultActive && isFinite(tripTimeSec) ? `${tripTimeSec.toFixed(4)} s (${(tripTimeSec * 1000).toFixed(0)} ms)` : 'Hold (No Trip)',
          result: isIcuExceeded ? 'BURST (Icu Exceeded)' : isTripped ? `TRIPPED (${tripZone || 'MICROPROCESSOR'})` : 'CLOSED (PASS)'
        }
      ],
      engineeringNotes: [
        `• IEC 60947-2 Category B Master Incomer: True short-time withstand Icw = ${icwkA}kA for ${icwDurationSec}s guarantees upstream busbar discrimination.`,
        `• Microprocessor Trip Unit: Configured with L-S-I-G protection curves (tsd = ${tsdSec}s delay for downstream substation fault isolation).`,
        `• Drawout Safety Interlock: Currently positioned in ${drawoutPosition} mode with control supply healthy (${controlVoltagePercent}% Un).`
      ]
    };
  };

  return (
    <div className="flex flex-col h-full bg-[#090C14] border-l border-[#1E2538] overflow-hidden select-none">
      {/* Top 4-Tab Switcher */}
      <div className="flex items-center border-b border-[#1E2538] bg-[#060910] p-1.5 gap-1 shrink-0 overflow-x-auto">
        <button
          type="button"
          onClick={() => setActiveTab('tcc')}
          className={`flex-1 min-h-10 py-2 px-2.5 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap active:scale-95 ${
            activeTab === 'tcc'
              ? 'bg-[#1E2538] text-white shadow-md border border-[#2B354F]'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <TrendingUp className="w-3.5 h-3.5 text-blue-400" />
          <span>TCC + Icw</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('waveform')}
          className={`flex-1 min-h-10 py-2 px-2.5 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap active:scale-95 ${
            activeTab === 'waveform'
              ? 'bg-[#1E2538] text-white shadow-md border border-[#2B354F]'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Activity className="w-3.5 h-3.5 text-emerald-400" />
          <span>Waveform</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('results')}
          className={`flex-1 min-h-10 py-2 px-2.5 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap active:scale-95 ${
            activeTab === 'results'
              ? 'bg-[#1E2538] text-white shadow-md border border-[#2B354F]'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <CheckCircle2 className="w-3.5 h-3.5 text-purple-400" />
          <span>Results</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('learn')}
          className={`flex-1 min-h-10 py-2 px-2.5 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap active:scale-95 ${
            activeTab === 'learn'
              ? 'bg-[#1E2538] text-white shadow-md border border-[#2B354F]'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <BookOpen className="w-3.5 h-3.5 text-amber-400" />
          <span>Learn</span>
        </button>
      </div>

      {/* Always-Visible 4-KPI Telemetry Strip (Recessed Instrument Console) */}
      <div className="grid grid-cols-4 gap-1 px-2 py-1.5 bg-[#060910] border-b border-[#1E273B] shrink-0 font-mono">
        <div className="px-2 py-1 rounded-lg bg-[#101522] border border-[#1E2538]">
          <span className="text-[9px] text-slate-400 block uppercase">Frame</span>
          <span className="text-[11px] font-bold text-slate-100">{ratingA}A Cat B</span>
        </div>
        <div className="px-2 py-1 rounded-lg bg-[#101522] border border-[#1E2538]">
          <span className="text-[9px] text-slate-400 block uppercase">Drawout</span>
          <span className="text-[11px] font-bold text-cyan-300 truncate block">{drawoutPosition}</span>
        </div>
        <div className="px-2 py-1 rounded-lg bg-[#101522] border border-[#1E2538]">
          <span className="text-[9px] text-slate-400 block uppercase">I²t Energy</span>
          <span className="text-[11px] font-bold text-amber-300">
            {totalI2t > 0 ? totalI2t.toLocaleString() : '0'}
          </span>
        </div>
        <div className="px-2 py-1 rounded-lg bg-[#101522] border border-[#1E2538]">
          <span className="text-[9px] text-slate-400 block uppercase">State</span>
          <span className={`text-[11px] font-bold ${acbState === 'TRIPPED' ? 'text-red-400' : 'text-emerald-400'}`}>
            {acbState}
          </span>
        </div>
      </div>

      {/* Main Tab Content Area */}
      <div className="flex-1 overflow-y-auto p-3 sm:p-4 space-y-4">
        {/* Warning Banner: Icu Exceeded */}
        {isIcuExceeded && (
          <div className="p-3.5 rounded-2xl bg-red-950/80 border-2 border-red-600 shadow-xl flex items-center gap-3 animate-pulse">
            <div className="p-2 rounded-xl bg-red-600 text-white shrink-0">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xs font-black text-red-200 uppercase tracking-wide">
                FAIL: Icu exceeded - ACB will burst!
              </div>
              <p className="text-[11px] text-red-300">
                Prospective fault current ({faultCurrentA}A) exceeds rated ultimate breaking capacity Icu ({icukA}kA). Arc chute destruction imminent!
              </p>
            </div>
          </div>
        )}

        {/* Warning Banner: Icw Exceeded */}
        {!isIcuExceeded && isIcwExceeded && (
          <div className="p-3 rounded-2xl bg-amber-950/70 border border-amber-500/80 shadow-lg flex items-center gap-3">
            <div className="p-2 rounded-xl bg-amber-500/20 text-amber-300 shrink-0">
              <Flame className="w-4 h-4" />
            </div>
            <div>
              <div className="text-xs font-bold text-amber-200">
                Icw Withstand Limit Exceeded ({faultCurrentA}A &gt; 50kA)
              </div>
              <p className="text-[11px] text-amber-300/90">
                Fault current exceeds 1-second short-time withstand rating. Thermal and electrodynamic damage will occur if not cleared sub-cycle!
              </p>
            </div>
          </div>
        )}

        {/* Voltage Dip Warning Banner */}
        {controlVoltagePercent < 70 && (
          <div className="p-3 rounded-2xl bg-rose-950/70 border border-rose-500/80 shadow-lg flex items-center gap-3 animate-pulse">
            <div className="p-2 rounded-xl bg-rose-500/20 text-rose-300 shrink-0">
              <ShieldAlert className="w-4 h-4" />
            </div>
            <div>
              <div className="text-xs font-bold text-rose-200">
                Voltage Dip Trip Active ({controlVoltagePercent}% / {controlVoltageV}V &lt; 70% Un)
              </div>
              <p className="text-[11px] text-rose-300/90">
                Control supply dropped below IEC 60947-2 threshold (70% Un). UV release coil has tripped the ACB and locked out closing.
              </p>
            </div>
          </div>
        )}

        {/* TAB 1: TCC Curve Chart */}
        {activeTab === 'tcc' && (
          <div className="space-y-3">
            <AcbTccChart />
          </div>
        )}

        {/* TAB 2: Waveform Simulation */}
        {activeTab === 'waveform' && (
          <div className="space-y-3">
            <AcbWaveformCharts />
          </div>
        )}

        {/* TAB 3: Results Breakdown */}
        {activeTab === 'results' && (
          <div className="space-y-3">
            {/* Export Report Action */}
            <div className="flex items-center justify-between gap-2 p-2.5 rounded-2xl bg-[#0a0d14] border border-[#1E2538] shadow-md">
              <div>
                <span className="text-[11px] font-bold text-slate-200 block font-mono">
                  1-Page IEC 60947-2 Report
                </span>
                <span className="text-[9.5px] text-slate-400 font-sans">
                  Export ACB withstand &amp; breaking capacity audit
                </span>
              </div>
              <ExportReportButton onGetReportData={getAcbReportData} className="w-auto shrink-0" />
            </div>

            {/* Breaking Capacity & Safety Status Box */}
            <div className="p-4 rounded-2xl bg-[#0a0d14] border border-[#1E2538] space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-blue-400" />
                  Breaking & Withstand Evaluation
                </span>
                <span className={`px-2.5 py-0.5 rounded-full text-xs font-mono font-bold border ${
                  isIcuExceeded 
                    ? 'bg-red-950 text-red-400 border-red-800' 
                    : 'bg-emerald-950 text-emerald-400 border-emerald-800'
                }`}>
                  {canBreak ? 'CAN BREAK: YES' : 'CAN BREAK: NO (FAIL)'}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs font-mono">
                <div className="p-2.5 rounded-xl bg-[#121622] border border-[#1e2538]">
                  <span className="text-[10px] text-slate-400 block">Icu Breaking Capacity</span>
                  <span className="text-sm font-bold text-slate-100">{icukA} kA</span>
                  <span className="text-[9px] text-slate-500 block">Tested at 400V 3Î¦</span>
                </div>

                <div className="p-2.5 rounded-xl bg-[#121622] border border-[#1e2538]">
                  <span className="text-[10px] text-slate-400 block">Icw Withstand Rating</span>
                  <span className={`text-sm font-bold ${isIcwExceeded ? 'text-amber-400' : 'text-emerald-400'}`}>
                    50kA / {icwDurationSec}s
                  </span>
                  <span className="text-[9px] text-slate-500 block">{isIcwExceeded ? 'Limit Exceeded!' : 'PASS (Safe)'}</span>
                </div>
              </div>
            </div>

            {/* Detailed L-S-I Trip Breakdown Matrix */}
            <div className="p-4 rounded-2xl bg-[#0a0d14] border border-[#1E2538] space-y-3">
              <div className="flex items-center justify-between text-xs font-bold text-slate-300">
                <span className="flex items-center gap-1.5">
                  <Sliders className="w-4 h-4 text-purple-400" />
                  Trip Time & LSI Breakdown
                </span>
                <span className="text-[10px] font-mono text-purple-400 font-bold">
                  {isTripped ? `${tripTimeSec} s (${tripMechanism})` : isClosed ? 'Closed (Service)' : 'Open (Latched)'}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs font-mono">
                {/* L Trip Time */}
                <div className="p-2.5 rounded-xl bg-[#121622] border border-[#1e2538]">
                  <span className="text-[10px] text-slate-400 block">L Trip Time (tL)</span>
                  <span className="text-sm font-bold text-emerald-400">
                    {tLOnlySec !== null ? `${tLOnlySec} s` : 'âˆž (Under Ir)'}
                  </span>
                  <span className="text-[9px] text-slate-500 block">Ir = {Ir} A (Overload)</span>
                </div>

                {/* S Delay tsd */}
                <div className="p-2.5 rounded-xl bg-[#121622] border border-[#1e2538]">
                  <span className="text-[10px] text-slate-400 block">S Delay (tsd)</span>
                  <span className="text-sm font-bold text-blue-400">{tsdSec} s</span>
                  <span className="text-[9px] text-slate-500 block">Isd = {Isd} A (Definite)</span>
                </div>

                {/* I Trip */}
                <div className="p-2.5 rounded-xl bg-[#121622] border border-[#1e2538]">
                  <span className="text-[10px] text-slate-400 block">I Trip (Instantaneous)</span>
                  <span className="text-sm font-bold text-purple-400">0.015 s (15 ms)</span>
                  <span className="text-[9px] text-slate-500 block">Ii = {Ii} A (Sub-cycle)</span>
                </div>

                {/* Let-Through I²t */}
                <div className="p-2.5 rounded-xl bg-[#121622] border border-[#1e2538]">
                  <span className="text-[10px] text-slate-400 block">Let-Through I²t</span>
                  <span className="text-sm font-bold text-amber-400">
                    {totalI2t > 0 ? `${(totalI2t / 1e6).toFixed(2)} MA²s` : '0 A²s'}
                  </span>
                  <span className="text-[9px] text-slate-500 block">Thermal Stress Energy</span>
                </div>
              </div>
            </div>

            {/* Interlock & Mechanism Status */}
            <div className="p-3.5 rounded-2xl bg-[#0a0d14] border border-[#1E2538] space-y-2 text-xs font-mono">
              <div className="text-slate-300 font-bold text-[11px]">Safety Interlocks & Drawout</div>
              <div className="flex justify-between items-center py-1 border-b border-[#1e2538]">
                <span className="text-slate-400">Drawout Position:</span>
                <span className={`font-bold ${
                  drawoutPosition === 'CONNECTED' ? 'text-emerald-400' : drawoutPosition === 'TEST' ? 'text-amber-400' : 'text-rose-400'
                }`}>{drawoutPosition}</span>
              </div>
              <div className="flex justify-between items-center py-1 border-b border-[#1e2538]">
                <span className="text-slate-400">UV Coil Supply (230V):</span>
                <span className={controlVoltagePercent >= 70 ? 'text-emerald-400 font-bold' : 'text-red-400 font-bold'}>
                  {controlVoltagePercent}% ({controlVoltageV}V) {controlVoltagePercent >= 70 ? 'OK' : 'DIP TRIP (<70%)'}
                </span>
              </div>
              <div className="flex justify-between items-center py-1">
                <span className="text-slate-400">IEC 60947-2 Category:</span>
                <span className="text-blue-400 font-bold">Category B (Icw Withstand Rated)</span>
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: Learn Dynamic Theory & Selectivity Guide */}
        {activeTab === 'learn' && (
          <div className="space-y-4">
            {/* Core Incomer Golden Principle - Prominently Displayed */}
            <div className="p-4 rounded-2xl bg-linear-to-br from-blue-950 via-slate-900 to-indigo-950 border-2 border-blue-500 shadow-xl space-y-2.5">
              <div className="flex items-center gap-2 text-xs font-extrabold text-blue-300 uppercase tracking-wide">
                <ShieldCheck className="w-5 h-5 text-cyan-400 shrink-0" />
                <span>Fundamental Protection Rule</span>
              </div>
              <blockquote className="p-3.5 rounded-xl bg-[#080b12]/90 border border-blue-400/40 text-xs sm:text-sm font-semibold text-white leading-relaxed italic shadow-inner">
                &ldquo;ACB is incomer - needs Icw to withstand fault while downstream clears. That&apos;s why ACB has 50kA 1s rating, MCB doesn&apos;t.&rdquo;
              </blockquote>
              <p className="text-[11px] text-slate-300 leading-relaxed">
                As the main switchboard incomer, an <strong>Air Circuit Breaker (ACB)</strong> must not trip instantaneously on a branch short circuit. Instead, its Category B heavy-duty contact assemblies withstand the thermal and magnetic electrodynamic shock of <strong>50kA for 1.0 to 3.0 seconds</strong> ($I_{cw}$), giving downstream MCCBs and MCBs the time delay ($t_{sd}$) needed to clear branch faults locally.
              </p>
            </div>

            {/* Dynamic Active Fault Region Card */}
            <div className="p-4 rounded-2xl bg-[#0a0d14] border border-[#1E2538] space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-yellow-400" />
                  Active Protection Region
                </span>
                <span className={`px-2.5 py-0.5 rounded-full text-xs font-mono font-bold uppercase ${
                  tripRegion === 'I' 
                    ? 'bg-purple-950 text-purple-300 border border-purple-800' 
                    : tripRegion === 'S' 
                    ? 'bg-blue-950 text-blue-300 border border-blue-800' 
                    : tripRegion === 'L'
                    ? 'bg-emerald-950 text-emerald-300 border border-emerald-800'
                    : tripRegion === 'UV_TRIP' || tripRegion === 'UV_DIP'
                    ? 'bg-rose-950 text-rose-300 border border-rose-800'
                    : 'bg-slate-800 text-slate-400 border border-slate-700'
                }`}>
                  Region: {tripRegion}
                </span>
              </div>

              {/* Dynamic Region Text */}
              <div className="p-3 rounded-xl bg-[#121622] border border-[#1e2538]">
                {tripRegion === 'L' && (
                  <div>
                    <span className="text-xs font-bold text-emerald-400 block mb-1">
                      Overload (L) - cable heating & transformer thermal protection
                    </span>
                    <p className="text-[11px] text-slate-300 leading-relaxed">
                      Fault current lies between <strong>Ir ({Ir}A)</strong> and <strong>Isd ({Isd}A)</strong>. Follows an inverse-time curve (I²t = constant) to prevent cable insulation degradation and transformer winding overheat while allowing motor starting inrushes.
                    </p>
                  </div>
                )}

                {tripRegion === 'S' && (
                  <div>
                    <span className="text-xs font-bold text-blue-400 block mb-1">
                      Short time (S) - selectivity delay for coordination
                    </span>
                    <p className="text-[11px] text-slate-300 leading-relaxed">
                      Fault current lies between <strong>Isd ({Isd}A)</strong> and <strong>Ii ({Ii}A)</strong>. The ACB intentionally delays tripping by <strong>{tsdSec}s</strong> to give downstream MCCBs or MCBs sufficient grading margin (CTI &ge; 0.3s) to isolate the fault.
                    </p>
                  </div>
                )}

                {tripRegion === 'I' && (
                  <div>
                    <span className="text-xs font-bold text-purple-400 block mb-1">
                      Instantaneous (I) - self protection
                    </span>
                    <p className="text-[11px] text-slate-300 leading-relaxed">
                      Fault current exceeds <strong>Ii ({Ii}A)</strong>. Clears in &le; 15ms without intentional delay to protect the ACB contacts, busbar bracing, and switchboard frame from destructive electrodynamic bursting forces.
                    </p>
                  </div>
                )}

                {(tripRegion === 'UV_TRIP' || tripRegion === 'UV_DIP') && (
                  <div>
                    <span className="text-xs font-bold text-rose-400 block mb-1">
                      Undervoltage Release / Voltage Dip (&lt; 70% Un)
                    </span>
                    <p className="text-[11px] text-slate-300 leading-relaxed">
                      Control supply voltage dropped below the 70% $U_n$ threshold ({controlVoltageV}V / 230V). Per IEC 60947-2 Clause 7.2.1.3, the undervoltage release coil de-energizes, discharging the mechanical latch to prevent high touch voltages and brownout motor stall burnout.
                    </p>
                  </div>
                )}

                {tripRegion === 'NORMAL' && (
                  <div>
                    <span className="text-xs font-bold text-slate-300 block mb-1">
                      Normal Continuous Load (I &le; Ir)
                    </span>
                    <p className="text-[11px] text-slate-400 leading-relaxed">
                      Operating current is within continuous rating limits ({Ir}A). No trip initiated.
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Voltage Dip (<70%) and Interlock Physics Card */}
            <div className="p-4 rounded-2xl bg-[#0a0d14] border border-[#1E2538] space-y-2">
              <div className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                <Zap className="w-4 h-4 text-cyan-400" />
                UV Coil & Voltage Dip Physics (IEC 60947-2)
              </div>
              <p className="text-[11px] text-slate-300 leading-relaxed">
                The Undervoltage Release (UV coil) acts as an electrical fail-safe interlock:
              </p>
              <ul className="text-[11px] text-slate-300 space-y-1.5 pl-4 list-disc marker:text-cyan-400">
                <li><strong>Tripping Range:</strong> Between <strong>70% and 35%</strong> $U_n$ (voltage dip), the UV coil drops out and trips the breaker instantly (&le; 40ms).</li>
                <li><strong>Closing Prevention:</strong> If $V &lt; 70\%$, mechanical lockouts physically block closing the ACB to avoid re-energizing faulty or brownout supply lines.</li>
                <li><strong>Pick-up Voltage:</strong> Closing is permitted only when control voltage recovers to at least <strong>85% $U_n$ (195.5V)</strong>.</li>
              </ul>
            </div>

            {/* Drawout 3-Position Safety Guide */}
            <div className="p-4 rounded-2xl bg-[#0a0d14] border border-[#1E2538] space-y-2">
              <div className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                <ArrowLeftRight className="w-4 h-4 text-blue-400" />
                Drawout 3-Position Safety Interlocks
              </div>
              <ul className="text-[11px] text-slate-300 space-y-1.5 pl-4 list-disc marker:text-blue-400">
                <li><strong className="text-emerald-400">Connected (Service):</strong> Main power disconnecting stabs &amp; auxiliary contacts fully engaged in switchboard bus. Normal power feeding.</li>
                <li><strong className="text-amber-400">Test:</strong> Main stabs separated by &gt; 50mm behind grounded automatic metal shutters. Auxiliary secondary control plugged in for testing relays and coils without load power.</li>
                <li><strong className="text-rose-400">Disconnected (Isolated):</strong> Carriage completely withdrawn on telescopic guide rails. Mechanically interlocked to prevent closing.</li>
                <li><strong className="text-yellow-300">Racking Trip Interlock:</strong> Attempting to turn the racking crank while the ACB is ON instantly trips the breaker before contacts disengage, preventing deadly drawout arcing flashovers!</li>
              </ul>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

