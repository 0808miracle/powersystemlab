import React from 'react';
import { useMcbStore } from '../../store/useMcbStore.js';
import { useLabStore } from '../../store/useLabStore.js';
import McbWaveformCharts from '../charts/McbWaveformCharts.jsx';
import McbTccChart from '../charts/McbTccChart.jsx';
import GlossaryTerm from '../ui/GlossaryTerm.jsx';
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
  Magnet,
  ArrowRight,
  Compass,
  Sparkles
} from 'lucide-react';
import { MCB_CURVES, mcbTripTime } from '../../core/mcb/mcbPhysics.js';

export default function McbRightPanel() {
  const activeRightTab = useMcbStore((s) => s.activeRightTab);
  const setActiveRightTab = useMcbStore((s) => s.setActiveRightTab);
  const setMobileNavTab = useLabStore((s) => s.setMobileNavTab);
  
  const mcbState = useMcbStore((s) => s.mcbState);
  const curve = useMcbStore((s) => s.curve);
  const ratingA = useMcbStore((s) => s.ratingA);
  const icukA = useMcbStore((s) => s.icukA);
  const systemVoltageV = useMcbStore((s) => s.systemVoltageV);
  const faultCurrentA = useMcbStore((s) => s.faultCurrentA);
  const tripMechanism = useMcbStore((s) => s.tripMechanism);
  const tripTimeSec = useMcbStore((s) => s.tripTimeSec);
  const bimetalTempC = useMcbStore((s) => s.bimetalTempC);
  const totalI2t = useMcbStore((s) => s.totalI2t);
  const hasInjectedFault = useMcbStore((s) => s.hasInjectedFault);
  const comparisonMatrix = useMcbStore((s) => s.comparisonMatrix);
  const updateFaultCurrent = useMcbStore((s) => s.updateFaultCurrent);
  const setCurve = useMcbStore((s) => s.setCurve);

  const isTripped = mcbState === 'TRIPPED';
  const multipleOfIn = +(faultCurrentA / ratingA).toFixed(2);
  const curveData = MCB_CURVES.find(c => c.id === curve) || MCB_CURVES[1];
  const magThreshA = curveData.magneticThreshold * ratingA;

  // Live calculated trip time for real-time preview before injecting
  const liveExpectedTripSec = mcbTripTime(faultCurrentA, ratingA, curve);
  const liveExpectedMechanism = faultCurrentA >= magThreshA ? 'Magnetic' : isFinite(liveExpectedTripSec) ? 'Thermal' : 'None';

  // Icu Breaking capacity check
  const isWithinIcu = faultCurrentA <= (icukA * 1000);

  const getMcbReportData = () => {
    return {
      labId: 'MCB_Miniature_Breaker_Lab',
      labTitle: 'Miniature Circuit Breaker (MCB) Trip Characteristics Report',
      standard: 'IEC 60898-1 / EN 60898 (Domestic & Commercial Breakers)',
      isSelectivityLab: false,
      faultCurrentA: faultCurrentA,
      systemParams: [
        { label: 'System Voltage', value: `${systemVoltageV} V (50 Hz)` },
        { label: 'MCB Characteristic', value: `Type ${curve} (${curveData.name})` },
        { label: 'Prospective Fault', value: `${faultCurrentA} A (${multipleOfIn}x In)` },
        { label: 'Breaking Capacity (Icu)', value: `${icukA} kA` }
      ],
      devices: [
        {
          device: `MCB Type ${curve}${ratingA}`,
          rating: `${ratingA}A Type ${curve} (Mag: ${curveData.magneticThreshold}xIn, Icu=${icukA}kA)`,
          faultCurrent: `${faultCurrentA} A`,
          tripTime: hasInjectedFault && isFinite(tripTimeSec) ? `${(tripTimeSec).toFixed(4)} s (${(tripTimeSec * 1000).toFixed(0)} ms)` : 'Hold (No Trip)',
          result: !isWithinIcu ? 'BURST (Icu Exceeded)' : isTripped ? `TRIPPED (${tripMechanism})` : 'HOLDING (PASS)'
        }
      ],
      engineeringNotes: [
        `• IEC 60898-1 Tripping: Operating under ${tripMechanism || 'Normal'} mode with magnetic instantaneous trip point at ${magThreshA}A (${curveData.magneticThreshold}x In).`,
        `• Breaking Capacity: Rated at ${icukA}kA (Energy Limiting Class 3), prospective short-circuit fault of ${faultCurrentA}A is ${isWithinIcu ? 'within rated limit (SAFE)' : 'EXCEEDS RATED ICU (DANGEROUS)'}.`,
        `• Bimetal Thermal State: Equilibrium element temperature ${bimetalTempC}°C with total I²t let-through energy ${totalI2t.toLocaleString()} A²s.`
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
      <div className="flex items-center border-b border-[#1E2538] bg-[#0c0e15] p-1.5 gap-1 shrink-0 overflow-x-auto">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeRightTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveRightTab(tab.id)}
              className={`flex-1 flex items-center justify-center gap-1.5 px-2.5 py-2 text-xs font-semibold rounded-xl transition-all whitespace-nowrap cursor-pointer min-h-[44px] ${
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

      {/* Tab Content Body */}
      <div className="flex-1 overflow-y-auto p-3 sm:p-4">
        {/* Tab 1: Waveform */}
        {activeRightTab === 'waveform' && (
          <div className="h-full">
            <McbWaveformCharts />
          </div>
        )}

        {/* Tab 2: TCC Curve */}
        {activeRightTab === 'tcc' && (
          <div className="h-full">
            <McbTccChart />
          </div>
        )}

        {/* Tab 3: Results Cards */}
        {activeRightTab === 'results' && (
          <div className="space-y-3.5">
            {/* Export Report Action */}
            <div className="flex items-center justify-between gap-2 p-2.5 rounded-2xl bg-[#0a0d14] border border-[#1E2538] shadow-md">
              <div>
                <span className="text-[11px] font-bold text-slate-200 block font-mono">
                  1-Page IEC 60898 Report
                </span>
                <span className="text-[9.5px] text-slate-400 font-sans">
                  Export dual release trip speed &amp; breaking capacity audit
                </span>
              </div>
              <ExportReportButton onGetReportData={getMcbReportData} className="w-auto shrink-0" />
            </div>

            {/* Live Expected Trip Time Preview Banner */}
            <div className="p-3 rounded-2xl bg-gradient-to-r from-[#141C2E] to-[#12151E] border border-blue-500/30 flex items-center justify-between gap-2 shadow-md">
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-blue-400 shrink-0" />
                <div>
                  <span className="text-[10px] font-mono text-slate-400 block uppercase tracking-wider">Live Trip Prediction</span>
                  <span className="text-xs font-bold font-mono text-slate-100">
                    {!isFinite(liveExpectedTripSec) 
                      ? 'Will NOT trip (Safe continuous operation)' 
                      : liveExpectedTripSec <= 0.02
                      ? 'Will trip in ~10ms (Instantaneous Magnetic)'
                      : `Will trip in ~${liveExpectedTripSec < 1 ? (liveExpectedTripSec * 1000).toFixed(0) + 'ms' : liveExpectedTripSec.toFixed(1) + 's'} (${liveExpectedMechanism})`}
                  </span>
                </div>
              </div>
              <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded border shrink-0 ${
                !isFinite(liveExpectedTripSec)
                  ? 'bg-emerald-950/80 text-emerald-300 border-emerald-800/60'
                  : liveExpectedTripSec <= 0.02
                  ? 'bg-red-950/80 text-red-300 border-red-800/60'
                  : 'bg-amber-950/80 text-amber-300 border-amber-800/60'
              }`}>
                {multipleOfIn}× In
              </span>
            </div>

            {/* 1. Status Badge Card */}
            <div className={`rounded-2xl border p-4 flex items-center justify-between shadow-lg ${
              isTripped 
                ? 'bg-red-950/30 border-red-800/80 shadow-red-950/40' 
                : 'bg-[#0a0d14] border-[#1E2538]'
            }`}>
              <div>
                <span className="text-[11px] font-semibold text-slate-400 block">MCB Operating State</span>
                <span className="text-xs text-slate-200 font-mono font-bold">
                  Type {curve}{ratingA} • {icukA}kA @ {systemVoltageV}V
                </span>
              </div>
              <div className="flex items-center gap-2">
                {isTripped ? (
                  <span className="px-3 py-1.5 rounded-xl bg-red-950/80 text-red-400 border border-red-800/60 font-bold text-xs flex items-center gap-1.5 shadow-lg shadow-red-950/40 animate-pulse">
                    <ShieldAlert className="w-4 h-4" />
                    TRIPPED (Open)
                  </span>
                ) : (
                  <span className="px-3 py-1.5 rounded-xl bg-emerald-950/80 text-emerald-400 border border-emerald-800/60 font-bold text-xs flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4" />
                    CLOSED (ON)
                  </span>
                )}
              </div>
            </div>

            {/* 2. Tripping Mechanism & Speed */}
            <div className="bg-[#0a0d14] rounded-2xl border border-[#1E2538] p-4 shadow-lg space-y-3">
              <div className="flex items-center justify-between pb-2 border-b border-[#1E2538]">
                <h4 className="text-xs font-bold text-slate-200 uppercase tracking-wider flex items-center gap-1.5">
                  <Cpu className="w-3.5 h-3.5 text-[#5B8DEF]" />
                  Dual Release Mechanism
                </h4>
                <span className="text-[10px] font-mono text-slate-400">IEC 60898-1</span>
              </div>

              <div className="grid grid-cols-2 gap-2.5 text-xs font-mono">
                <div className="bg-[#12151E] p-2.5 rounded-xl border border-[#1E2538]">
                  <span className="text-[10px] text-slate-400 block font-sans">Active Mechanism</span>
                  <span className={`text-sm font-bold ${
                    tripMechanism === 'MAGNETIC' ? 'text-amber-400' : tripMechanism === 'THERMAL' ? 'text-red-400' : 'text-slate-400'
                  }`}>
                    {tripMechanism === 'MAGNETIC' ? '⚡ Magnetic Solenoid' : tripMechanism === 'THERMAL' ? '🔥 Bimetal Thermal' : (hasInjectedFault ? 'None (Holding)' : `Expect: ${liveExpectedMechanism}`)}
                  </span>
                </div>

                <div className="bg-[#12151E] p-2.5 rounded-xl border border-[#1E2538]">
                  <span className="text-[10px] text-slate-400 block font-sans">Tripping Time</span>
                  <span className="text-sm font-bold text-blue-400">
                    {hasInjectedFault ? (tripTimeSec ? `${(tripTimeSec * 1000).toFixed(0)} ms` : '∞ (Hold)') : (!isFinite(liveExpectedTripSec) ? '∞ (Safe)' : `~${liveExpectedTripSec < 1 ? (liveExpectedTripSec * 1000).toFixed(0) + 'ms' : liveExpectedTripSec.toFixed(1) + 's'}`)}
                  </span>
                </div>

                <div className="bg-[#12151E] p-2.5 rounded-xl border border-[#1E2538]">
                  <span className="text-[10px] text-slate-400 block font-sans">Bimetal Temp</span>
                  <span className="text-sm font-bold text-orange-400">{bimetalTempC} °C</span>
                </div>

                <div className="bg-[#12151E] p-2.5 rounded-xl border border-[#1E2538]">
                  <span className="text-[10px] text-slate-400 block font-sans">Magnetic Threshold</span>
                  <span className="text-sm font-bold text-amber-300">{magThreshA} A ({curveData.magneticThreshold}×In)</span>
                </div>
              </div>
            </div>

            {/* 3. Short Circuit Breaking Capacity (Icu) */}
            <div className="bg-[#0a0d14] rounded-2xl border border-[#1E2538] p-4 shadow-lg space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-emerald-400" />
                  Ultimate Breaking Capacity (Icu)
                </span>
                <span className={`text-xs font-bold px-2.5 py-1 rounded-lg border font-mono ${
                  isWithinIcu 
                    ? 'bg-emerald-950/80 text-emerald-400 border-emerald-800/60' 
                    : 'bg-red-950/80 text-red-400 border-red-800/60'
                }`}>
                  {isWithinIcu ? '✓ PASS' : '⚠ EXCEEDED'}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs font-mono">
                <div className="bg-[#12151E] p-2 rounded-lg border border-[#1E2538]">
                  <span className="text-[10px] text-slate-400 block">Rated Icu</span>
                  <span className="text-amber-300 font-bold">{icukA} kA ({icukA * 1000} A)</span>
                </div>
                <div className="bg-[#12151E] p-2 rounded-lg border border-[#1E2538]">
                  <span className="text-[10px] text-slate-400 block">Prospective Fault</span>
                  <span className="text-red-400 font-bold">{faultCurrentA} A</span>
                </div>
              </div>

              <p className="text-[11px] font-mono text-slate-300 p-2.5 rounded-xl border bg-[#12151E] border-[#1E2538]">
                {isWithinIcu 
                  ? `Fault current of ${faultCurrentA}A is safely below the ${icukA}kA rated breaking capacity. Arc chute will split and deionize plasma.`
                  : `WARNING: Fault current exceeds ${icukA}kA breaking capacity! MCB may weld contacts or fail to interrupt.`
                }
              </p>
            </div>

            {/* 4. Let-Through Energy */}
            <div className="bg-[#0a0d14] rounded-2xl border border-[#1E2538] p-4 shadow-lg space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
                  <Zap className="w-3.5 h-3.5 text-amber-400" />
                  Joule Integral (I²t Let-Through)
                </span>
                <span className="text-xs font-mono font-bold text-amber-400 bg-amber-950/60 px-2 py-0.5 rounded border border-amber-800/40">
                  {hasInjectedFault ? `${totalI2t.toLocaleString()} A²s` : '—'}
                </span>
              </div>
            </div>

            {/* Why? Physics Explanation Links */}
            <div className="p-3.5 rounded-2xl bg-[#0C101A] border border-[#1E2538] space-y-2">
              <WhyLink 
                question={`Why does MCB trip in ${(tripTimeSec && hasInjectedFault ? (tripTimeSec * 1000).toFixed(0) + 'ms' : (liveExpectedTripSec < 1 ? (liveExpectedTripSec * 1000).toFixed(0) + 'ms' : liveExpectedTripSec.toFixed(1) + 's'))} via ${liveExpectedMechanism}?`}
                explanation={liveExpectedMechanism === 'Magnetic' ? 'At high current (> magnetic threshold), the electromagnetic solenoid generates enough flux to throw the plunger instantly in < 10ms.' : 'At lower overloads (1.13x - 5x In), heat generated by I²R slowly deflects the bimetal strip until the mechanical latch trips.'}
                iecRef="IEC 60898-1 Clause 8.6"
              />
              <WhyLink 
                question={`Why does Type ${curve} hold up to ${curveData.multiplierRange} In without instant magnetic trip?`}
                explanation={`Type ${curve} calibrates the magnetic coil spring tension so motor/inductive inrush currents can start smoothly without nuisance tripping.`}
                iecRef={`IEC 60898-1 Characteristic Type ${curve}`}
              />
            </div>
          </div>
        )}

        {/* Tab 4: Learn tab with Curve B vs C vs D Comparison & Live Fault Evaluation */}
        {activeRightTab === 'learn' && (
          <div className="space-y-4 text-xs text-slate-300 leading-relaxed">
            
            {/* DYNAMIC REAL-TIME FAULT BEHAVIOR CARD */}
            <div className="bg-[#0a0d14] p-4 rounded-2xl border border-blue-500/40 shadow-xl space-y-3">
              <div className="flex items-center justify-between pb-2 border-b border-[#1E2538]">
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-lg bg-blue-500/20 border border-blue-500/40 flex items-center justify-center text-blue-400">
                    <Compass className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-xs sm:text-sm font-bold text-white uppercase tracking-wider">
                      Live Dynamic Fault Behavior
                    </h4>
                    <span className="text-[10px] text-slate-400 font-sans">
                      Active: <strong className="text-amber-300 font-mono">{faultCurrentA} A</strong> ({multipleOfIn}× <GlossaryTerm term="In">In</GlossaryTerm>) on <strong className="text-blue-400">Curve {curve}</strong>
                    </span>
                  </div>
                </div>
                <span className="px-2.5 py-1 rounded-lg text-[10px] font-mono font-bold bg-[#141C30] border border-blue-500/40 text-blue-300">
                  <GlossaryTerm term="IEC 60898-1">IEC 60898-1</GlossaryTerm>
                </span>
              </div>

              {/* Dynamic Fault Physics */}
              <div className="grid grid-cols-2 gap-2 text-xs font-mono">
                <div className="p-2.5 rounded-xl bg-[#12151E] border border-[#1E2538] space-y-1">
                  <span className="text-[10px] text-slate-400 uppercase tracking-wider block">Tripping Mechanism</span>
                  <span className={`font-bold text-xs ${
                    multipleOfIn < 1.13 
                      ? 'text-slate-400' 
                      : multipleOfIn < curveData.magneticThreshold 
                      ? 'text-emerald-400' 
                      : 'text-amber-400'
                  }`}>
                    {multipleOfIn < 1.13 
                      ? 'Hold (No Trip)' 
                      : multipleOfIn < curveData.magneticThreshold 
                      ? 'Thermal (Bimetal Bend)' 
                      : 'Magnetic (Solenoid Plunger)'}
                  </span>
                </div>

                <div className="p-2.5 rounded-xl bg-[#12151E] border border-[#1E2538] space-y-1">
                  <span className="text-[10px] text-slate-400 uppercase tracking-wider block">Est. Trip Duration</span>
                  <span className="font-bold text-xs text-blue-400">
                    {multipleOfIn < 1.13 
                      ? '∞ (Continuous Hold)' 
                      : multipleOfIn < curveData.magneticThreshold 
                      ? `${(100 / (Math.pow(multipleOfIn, 2) - 1)).toFixed(1)} s` 
                      : '< 10 ms (Instantaneous)'}
                  </span>
                </div>
              </div>

              {/* Dynamic Narrative explaining the physical mechanisms */}
              <div className="p-3 rounded-xl bg-[#111A2E] border border-blue-500/30 text-xs text-slate-200 space-y-1.5 font-sans">
                <div className="flex items-center gap-1.5 text-blue-300 font-bold text-[11px] uppercase tracking-wider font-mono">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Physical Mechanism at {faultCurrentA} A:</span>
                </div>
                <p className="text-[11px] leading-relaxed text-slate-300">
                  {multipleOfIn < 1.13 ? (
                    <>At {faultCurrentA}A (&lt; 1.13× <GlossaryTerm term="In">In</GlossaryTerm>), the <GlossaryTerm term="Bimetal">bimetal</GlossaryTerm> temperature remains below 70°C. Deflection is insufficient to unlatch the spring-loaded toggle mechanism.</>
                  ) : multipleOfIn < curveData.magneticThreshold ? (
                    <>At {faultCurrentA}A ({multipleOfIn}× <GlossaryTerm term="In">In</GlossaryTerm>), magnetic field in the coil is too weak (&lt; 5 N) to compress the return spring. Instead, differential thermal expansion in the <GlossaryTerm term="Bimetal">bimetal strip</GlossaryTerm> bends the trip lever over seconds.</>
                  ) : (
                    <>At {faultCurrentA}A ({multipleOfIn}× <GlossaryTerm term="In">In</GlossaryTerm> ≥ {curveData.magneticThreshold}× <GlossaryTerm term="In">In</GlossaryTerm>), electromagnetic flux in the solenoid creates high force (&gt; 25 N), propelling the moving core into the latch within 3–8 ms. Arcing gases are pushed into the <GlossaryTerm term="Arc Chute">arc chute</GlossaryTerm> splitter plates.</>
                  )}
                </p>
              </div>
            </div>

            {/* Core Educational Card */}
            <div className="bg-[#0a0d14] p-4 rounded-2xl border border-[#1E2538] shadow-lg space-y-2.5">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-xl bg-blue-950/80 border border-blue-800/60 flex items-center justify-center">
                  <BookOpen className="w-4 h-4 text-[#5B8DEF]" />
                </div>
                <h4 className="text-sm font-bold text-slate-100">
                  MCB Tripping Curves (<GlossaryTerm term="IEC 60898-1">IEC 60898-1</GlossaryTerm>)
                </h4>
              </div>

              <div className="space-y-2 text-xs">
                <div className="p-2.5 rounded-xl bg-[#12151E] border border-[#1E2538] space-y-1">
                  <div className="font-bold text-emerald-400 flex items-center gap-1.5 font-mono">
                    <span className="px-1.5 py-0.2 rounded bg-emerald-950 border border-emerald-700"><GlossaryTerm term="Type B">Type B</GlossaryTerm> (3–5 × <GlossaryTerm term="In">In</GlossaryTerm>)</span>
                    <span>For Sensitive Electronics & Resistive Loads</span>
                  </div>
                  <p className="text-[11px] text-slate-400">
                    Trips instantly at 3 to 5 times rated current. Ideal for domestic circuits with minimal inrush surges, IT equipment, and long conductor runs where fault loop impedance is higher.
                  </p>
                </div>

                <div className="p-2.5 rounded-xl bg-[#12151E] border border-[#1E2538] space-y-1">
                  <div className="font-bold text-blue-400 flex items-center gap-1.5 font-mono">
                    <span className="px-1.5 py-0.2 rounded bg-blue-950 border border-blue-700"><GlossaryTerm term="Type C">Type C</GlossaryTerm> (5–10 × <GlossaryTerm term="In">In</GlossaryTerm>)</span>
                    <span>For General Purpose & Commercial Circuits</span>
                  </div>
                  <p className="text-[11px] text-slate-400">
                    Trips instantly at 5 to 10 times rated current. The standard choice for general lighting, fluorescent fixtures, small appliances, and light motors with moderate starting currents.
                  </p>
                </div>

                <div className="p-2.5 rounded-xl bg-[#12151E] border border-[#1E2538] space-y-1">
                  <div className="font-bold text-amber-400 flex items-center gap-1.5 font-mono">
                    <span className="px-1.5 py-0.2 rounded bg-amber-950 border border-amber-700"><GlossaryTerm term="Type D">Type D</GlossaryTerm> (10–20 × <GlossaryTerm term="In">In</GlossaryTerm>)</span>
                    <span>For Transformers & High-Inrush Motors</span>
                  </div>
                  <p className="text-[11px] text-slate-400">
                    Trips instantly at 10 to 20 times rated current. Withstands huge transient magnetizing inrush peaks (e.g. toroidal transformers, industrial welding sets, X-ray machinery) without nuisance tripping.
                  </p>
                </div>
              </div>
            </div>

            {/* Why Type C trips at 5-10x */}
            <div className="bg-[#0a0d14] p-4 rounded-2xl border border-[#1E2538] shadow-lg space-y-2">
              <div className="flex items-center gap-2">
                <Magnet className="w-4 h-4 text-amber-400" />
                <h4 className="text-xs font-bold text-slate-100 uppercase tracking-wider">
                  Why Does <GlossaryTerm term="Type C">Type C</GlossaryTerm> Trip at 5–10× <GlossaryTerm term="In">In</GlossaryTerm>?
                </h4>
              </div>
              <p className="text-[11px] text-slate-300 leading-relaxed">
                MCBs contain <strong>two distinct tripping mechanisms</strong> in series:
              </p>
              <div className="p-3 rounded-xl bg-[#12151E] border border-[#1E2538] space-y-1.5 text-[11px] font-mono">
                <div className="text-orange-400">
                  1. <strong><GlossaryTerm term="Bimetal">Bimetallic Strip</GlossaryTerm> (Thermal):</strong> Slow bending for sustained small overloads (1.13 to 5 × <GlossaryTerm term="In">In</GlossaryTerm>). Formula: t = 100 / ((I/In)² - 1).
                </div>
                <div className="text-yellow-400">
                  2. <strong>Electromagnetic Solenoid (Magnetic):</strong> When current exceeds 5 × <GlossaryTerm term="In">In</GlossaryTerm>, magnetic flux in the coil creates enough mechanical pull force to instantaneously snatch the latch within 10 milliseconds, extinguishing arc inside the <GlossaryTerm term="Arc Chute">arc chute</GlossaryTerm>.
                </div>
              </div>
            </div>

            {/* DYNAMIC COMPARISON MATRIX */}
            <div className="bg-[#0a0d14] p-4 rounded-2xl border border-[#1E2538] shadow-lg space-y-3">
              <div className="flex items-center justify-between pb-2 border-b border-[#1E2538]">
                <div className="flex items-center gap-2">
                  <Scale className="w-3.5 h-3.5 text-purple-400" />
                  <h4 className="text-xs font-bold text-slate-100 uppercase tracking-wider">
                    Dynamic Curve Response (Active: {faultCurrentA}A)
                  </h4>
                </div>
                <span className="text-[10px] font-mono text-amber-400 bg-amber-950/60 px-2 py-0.5 rounded border border-amber-800/40">
                  {multipleOfIn}×<GlossaryTerm term="In">In</GlossaryTerm>
                </span>
              </div>

              {/* Matrix list */}
              <div className="space-y-2 font-mono text-[11px]">
                {comparisonMatrix && comparisonMatrix.map((item) => {
                  const isSelected = item.curve === curve;
                  return (
                    <div 
                      key={item.curve}
                      className={`p-2.5 rounded-xl border transition-all ${
                        isSelected 
                          ? 'bg-[#181f33] border-[#5B8DEF] ring-1 ring-[#5B8DEF]/60' 
                          : 'bg-[#12151E] border-[#1E2538]'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <div className="flex items-center gap-1.5">
                          <span className="font-bold text-slate-100"><GlossaryTerm term={`Type ${item.curve}`}>Type {item.curve}</GlossaryTerm></span>
                          <span className="text-[10px] text-slate-400 font-sans">(Mag: &ge;{item.magneticThreshold}×<GlossaryTerm term="In">In</GlossaryTerm>)</span>
                          {isSelected && (
                            <span className="text-[9px] px-1.5 py-0.2 rounded bg-blue-600 text-white font-sans font-bold">
                              ACTIVE
                            </span>
                          )}
                        </div>
                        <span className={`font-bold ${
                          item.mechanism === 'MAGNETIC' ? 'text-amber-400' : item.mechanism === 'THERMAL' ? 'text-emerald-400' : 'text-slate-400'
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
            </div>

            {/* Cross-Lab Navigation Button */}
            <div className="pt-2">
              <button
                type="button"
                onClick={() => {
                  setMobileNavTab('selectivity_lab');
                  window.history.pushState(null, '', '/lab/selectivity');
                }}
                className="w-full min-h-[48px] p-3.5 rounded-2xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-bold text-xs flex items-center justify-between shadow-xl shadow-purple-950/60 border border-purple-400/40 cursor-pointer active:scale-95 transition-all"
              >
                <div className="flex items-center gap-2">
                  <Layers className="w-4 h-4 text-purple-200" />
                  <span>Next: Learn Selectivity →</span>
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
