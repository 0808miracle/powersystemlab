/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import { useMotorStore } from '../../store/useMotorStore.js';
import { 
  ResponsiveContainer, 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ReferenceLine,
  AreaChart,
  Area
} from 'recharts';
import { 
  Activity, 
  Zap, 
  TrendingUp, 
  Clock, 
  ShieldCheck, 
  BookOpen, 
  Info, 
  Flame, 
  CheckCircle2, 
  AlertTriangle,
  Sliders,
  Layers,
  Gauge,
  Sparkles,
  XCircle,
  ShieldAlert,
  ArrowRight
} from 'lucide-react';
import ExportReportButton from '../ui/ExportReportButton.jsx';
import LiveOscilloscope from '../charts/LiveOscilloscope.jsx';
import { BREAKER_CURVES } from '../../core/physics/motor.js';

export default function MotorRightPanel() {
  const motorKw = useMotorStore((s) => s.motorKw);
  const startMethod = useMotorStore((s) => s.startMethod);
  const loadTorquePercent = useMotorStore((s) => s.loadTorquePercent);
  const simTimeSec = useMotorStore((s) => s.simTimeSec);
  const cableSizeMm2 = useMotorStore((s) => s.cableSizeMm2);
  const breakerRatingA = useMotorStore((s) => s.breakerRatingA);
  const mcbCurve = useMotorStore((s) => s.mcbCurve);
  const setMcbCurve = useMotorStore((s) => s.setMcbCurve);
  const activeTab = useMotorStore((s) => s.activeTab);
  const setActiveTab = useMotorStore((s) => s.setActiveTab);
  const showComparisonOverlay = useMotorStore((s) => s.showComparisonOverlay);
  const setShowComparisonOverlay = useMotorStore((s) => s.setShowComparisonOverlay);
  const getMotorResult = useMotorStore((s) => s.getMotorResult);
  const getComparisonData = useMotorStore((s) => s.getComparisonData);

  const result = useMemo(() => getMotorResult(), [getMotorResult, motorKw, startMethod, loadTorquePercent, simTimeSec, cableSizeMm2, breakerRatingA, mcbCurve]);
  const comparison = useMemo(() => getComparisonData(), [getComparisonData, motorKw, loadTorquePercent]);

  const {
    motor,
    peakInrushA,
    peakInrushMultiple,
    startingTorqueNm,
    startingTorqueMultiple,
    totalStartingDurationSec,
    approximateVoltageDipPercent,
    currentInstantA,
    currentMultiple,
    curvePoints,
    cable,
    breakerA,
    willMcbTripOnStart,
    mcbTripStatus,
    mcbTripReason,
    mcbSuggestion,
    peakInrushMultipleOnBreaker,
    isCableOverloaded,
    isBreakerOverloaded
  } = result;

  const getMotorReportData = () => {
    return {
      labId: 'Motor_Starting_Protection_Lab',
      labTitle: 'Induction Motor Starting Dynamics & Protection Coordination Report',
      standard: 'IEC 60947-4-1 (Motor Starters) / IEC 60898-1 / IEC 60364-5-52',
      isSelectivityLab: false,
      faultCurrentA: peakInrushA,
      systemParams: [
        { label: 'Motor Power & Rating', value: `${motorKw} kW (${motor.fla.toFixed(1)}A FLA, 415V 3Ã˜)` },
        { label: 'Starter Method', value: `${startMethod.toUpperCase()} (${approximateVoltageDipPercent.toFixed(1)}% V-Drop)` },
        { label: 'Start Current / Multiple', value: `${peakInrushA.toFixed(1)} A (${peakInrushMultiple.toFixed(1)}x FLA)` },
        { label: 'Start Time / Breaker', value: `${totalStartingDurationSec.toFixed(2)} s (${BREAKER_CURVES[mcbCurve]?.name || mcbCurve} ${breakerA}A)` }
      ],
      devices: [
        {
          device: `Feeder Breaker (${BREAKER_CURVES[mcbCurve]?.name || mcbCurve})`,
          rating: `${breakerA} A (Inrush Ratio: ${peakInrushMultipleOnBreaker.toFixed(1)}x In)`,
          faultCurrent: `${peakInrushA.toFixed(1)} A`,
          tripTime: willMcbTripOnStart ? `< 0.05 s (Nuisance Trip)` : `Holds > ${totalStartingDurationSec.toFixed(2)} s`,
          result: willMcbTripOnStart ? 'TRIP ON START (FAIL - Inrush Overload)' : 'HOLDS DURING START (PASS)'
        },
        {
          device: `Motor Feeder Cable (${cableSizeMm2} mm² Cu/XLPE)`,
          rating: `Iz = ${cable.izA} A, VD = ${cable.vdPercent.toFixed(2)}%`,
          faultCurrent: `${peakInrushA.toFixed(1)} A`,
          tripTime: `Start Duration ${totalStartingDurationSec.toFixed(2)} s`,
          result: cable.vdPercent <= 5 ? 'COMPLIANT (PASS ≤ 5% V-Drop)' : 'WARNING (V-Drop > 5%)'
        }
      ],
      engineeringNotes: [
        `• Starting Current vs Breaker Curve: Peak inrush ${peakInrushA.toFixed(1)}A is ${peakInrushMultipleOnBreaker.toFixed(1)}x breaker rating. ${willMcbTripOnStart ? 'EXCEEDS instantaneous magnetic trip — recommend upgrading to D-curve or MCCB.' : 'Safely below magnetic trip threshold.'}`,
        `• Thermal Overload & Acceleration: Total acceleration duration is ${totalStartingDurationSec.toFixed(2)}s with ${(100 - approximateVoltageDipPercent).toFixed(1)}% terminal voltage during transition.`,
        `• Cable Feeder Sizing: Cable continuous ampacity ${cable.izA}A complies with FLA ${motor.fla.toFixed(1)}A with ${cable.vdPercent.toFixed(2)}% running voltage drop.`
      ]
    };
  };

  return (
    <div className="w-full h-full bg-[#090C14] text-slate-200 border-l border-[#1E2538] flex flex-col justify-between overflow-y-auto custom-scrollbar select-none">
      
      {/* Top Header, 4-KPI Strip & Navigation Tabs */}
      <div className="p-2.5 border-b border-[#1E2538] bg-[#060910] space-y-2 shrink-0">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-lg bg-linear-to-tr from-cyan-600 to-indigo-600 flex items-center justify-center text-white shadow-md">
              <Activity className="w-3.5 h-3.5" />
            </div>
            <h2 className="text-sm font-black text-white tracking-tight uppercase font-mono">
              Starting Analysis
            </h2>
          </div>
          <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-cyan-950/80 border border-cyan-800 text-cyan-300 font-bold">
            Transient Curves
          </span>
        </div>

        {/* Always-Visible 4-KPI Telemetry Strip */}
        <div className="grid grid-cols-4 gap-1 font-mono">
          <div className="px-2 py-1 rounded-lg bg-[#101522] border border-[#1E2538]">
            <span className="text-[9px] text-slate-400 block uppercase">Inrush</span>
            <span className="text-[11px] font-bold text-amber-300">{peakInrushMultiple.toFixed(1)}× In</span>
          </div>
          <div className="px-2 py-1 rounded-lg bg-[#101522] border border-[#1E2538]">
            <span className="text-[9px] text-slate-400 block uppercase">V-Dip</span>
            <span className="text-[11px] font-bold text-cyan-300">{approximateVoltageDipPercent.toFixed(1)}%</span>
          </div>
          <div className="px-2 py-1 rounded-lg bg-[#101522] border border-[#1E2538]">
            <span className="text-[9px] text-slate-400 block uppercase">Run t</span>
            <span className="text-[11px] font-bold text-slate-100">{totalStartingDurationSec.toFixed(1)}s</span>
          </div>
          <div className="px-2 py-1 rounded-lg bg-[#101522] border border-[#1E2538]">
            <span className="text-[9px] text-slate-400 block uppercase">Breaker</span>
            <span className={`text-[11px] font-bold ${willMcbTripOnStart ? 'text-red-400' : 'text-emerald-400'}`}>
              {willMcbTripOnStart ? 'TRIPS' : 'HOLDS'}
            </span>
          </div>
        </div>

        {/* Tab Selector Buttons */}
        <div className="flex items-center gap-1 bg-[#121622] p-1 rounded-xl border border-[#20293D] text-[11px] font-mono font-bold">
          <button
            type="button"
            onClick={() => setActiveTab('current_chart')}
            className={`flex-1 py-1.5 rounded-lg text-center transition-all cursor-pointer ${
              activeTab === 'current_chart'
                ? 'bg-[#1E2538] text-white shadow-sm font-extrabold border border-[#2F3C58]'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Current (I-t)
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('speed_torque')}
            className={`flex-1 py-1.5 rounded-lg text-center transition-all cursor-pointer ${
              activeTab === 'speed_torque'
                ? 'bg-[#1E2538] text-white shadow-sm font-extrabold border border-[#2F3C58]'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            RPM &amp; Torque
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('protection')}
            className={`flex-1 py-1.5 rounded-lg text-center transition-all cursor-pointer relative ${
              activeTab === 'protection'
                ? 'bg-[#1E2538] text-white shadow-sm font-extrabold border border-[#2F3C58]'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <span>Protection</span>
            {willMcbTripOnStart && (
              <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-rose-500 animate-ping" />
            )}
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('learn')}
            className={`flex-1 py-1.5 rounded-lg text-center transition-all cursor-pointer ${
              activeTab === 'learn'
                ? 'bg-amber-600 text-white shadow-sm font-extrabold'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Learn
          </button>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="p-3.5 flex-1 overflow-y-auto space-y-3">
        
        {/* ========================================================================= */}
        {/* PROMINENT RESULTS CARD: WILL MCB TRIP ON START? YES / NO */}
        {/* ========================================================================= */}
        <div className={`p-3 rounded-2xl border font-mono transition-all shadow-lg ${
          willMcbTripOnStart
            ? 'bg-linear-to-br from-[#200A10] to-[#12050A] border-rose-600 shadow-rose-950/40'
            : 'bg-linear-to-br from-[#061C14] to-[#040F0B] border-emerald-600 shadow-emerald-950/40'
        }`}>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              {willMcbTripOnStart ? (
                <div className="w-7 h-7 rounded-xl bg-rose-600/30 border border-rose-500 flex items-center justify-center text-rose-400 animate-pulse">
                  <XCircle className="w-4 h-4" />
                </div>
              ) : (
                <div className="w-7 h-7 rounded-xl bg-emerald-600/30 border border-emerald-500 flex items-center justify-center text-emerald-400">
                  <CheckCircle2 className="w-4 h-4" />
                </div>
              )}
              <div>
                <span className="text-[10.5px] uppercase font-bold text-slate-300 block">
                  Will MCB Trip on Start?
                </span>
                <span className={`text-base font-black tracking-tight ${
                  willMcbTripOnStart ? 'text-rose-400' : 'text-emerald-400'
                }`}>
                  {willMcbTripOnStart ? 'YES — NUISANCE TRIP' : 'NO — BREAKER HOLDS'}
                </span>
              </div>
            </div>

            <div className="text-right">
              <span className="text-[10px] text-slate-400 block">Curve in Use:</span>
              <span className={`text-xs font-black px-2 py-0.5 rounded border ${
                BREAKER_CURVES[mcbCurve]?.color || 'text-white'
              }`}>
                {mcbCurve === 'MCCB' ? 'MCCB' : `${mcbCurve}-Curve`} ({breakerA}A)
              </span>
            </div>
          </div>

          <div className="mt-2.5 pt-2 border-t border-white/10 text-[11px] leading-relaxed text-slate-300 space-y-1.5">
            <p className="text-[10.5px] text-slate-300">
              {mcbTripReason}
            </p>

            <div className={`p-2 rounded-xl border flex items-center justify-between gap-2 ${
              willMcbTripOnStart 
                ? 'bg-amber-950/70 border-amber-700 text-amber-200' 
                : 'bg-emerald-950/60 border-emerald-800 text-emerald-200'
            }`}>
              <div className="flex items-center gap-1.5 text-[10.5px] font-bold">
                {willMcbTripOnStart ? (
                  <AlertTriangle className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                ) : (
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                )}
                <span>
                  {willMcbTripOnStart ? (
                    <>Recommendation: <strong className="text-amber-300 underline underline-offset-2">Suggest D-curve or MCCB</strong></>
                  ) : (
                    <>Protection Status: <strong className="text-emerald-300">D-curve / MCCB rides through 6x inrush safely</strong></>
                  )}
                </span>
              </div>

              {willMcbTripOnStart && mcbCurve !== 'D' && (
                <button
                  type="button"
                  onClick={() => setMcbCurve('D')}
                  className="px-2 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-slate-950 font-black text-[10px] flex items-center gap-1 shrink-0 cursor-pointer shadow-md"
                >
                  <span>Apply D-Curve</span>
                  <ArrowRight className="w-3 h-3" />
                </button>
              )}
            </div>
          </div>
        </div>

        {/* ========================================================================= */}
        {/* HERO KPI CARDS */}
        {/* ========================================================================= */}
        <div className="grid grid-cols-2 gap-2 font-mono">
          
          {/* Card 1: Peak Starting Inrush */}
          <div className="p-2.5 rounded-2xl bg-[#090C13] border border-[#1E2538] flex flex-col justify-between">
            <span className="text-[10px] text-slate-400 flex items-center gap-1 font-bold">
              <Zap className="w-3 h-3 text-amber-400" />
              <span>Peak Inrush (I_start)</span>
            </span>
            <div className="flex items-baseline gap-1.5 my-0.5">
              <span className="text-base sm:text-lg font-black text-amber-400">
                {peakInrushA} A
              </span>
              <span className="text-[11px] font-bold text-slate-400">
                ({peakInrushMultiple}x In)
              </span>
            </div>
            <div className="text-[9.5px] text-slate-400">
              Rated FLC: <strong className="text-slate-200">{motor.fullLoadCurrentA} A</strong>
            </div>
          </div>

          {/* Card 2: Starting Duration & Torque */}
          <div className="p-2.5 rounded-2xl bg-[#090C13] border border-[#1E2538] flex flex-col justify-between">
            <span className="text-[10px] text-slate-400 flex items-center gap-1 font-bold">
              <Clock className="w-3 h-3 text-cyan-400" />
              <span>Accel Duration (t_acc)</span>
            </span>
            <div className="flex items-baseline gap-1.5 my-0.5">
              <span className="text-base sm:text-lg font-black text-cyan-300">
                {totalStartingDurationSec} s
              </span>
              <span className="text-[11px] font-bold text-slate-400">
                ({startingTorqueMultiple}x Tn)
              </span>
            </div>
            <div className="text-[9.5px] text-slate-400">
              Starting Torque: <strong className="text-slate-200">{startingTorqueNm} Nm</strong>
            </div>
          </div>

        </div>

        {/* ========================================================================= */}
        {/* TAB 1: CURRENT VS TIME CHART */}
        {/* ========================================================================= */}
        {activeTab === 'current_chart' && (
          <div className="space-y-3 font-mono">
            <LiveOscilloscope
              title="Motor Starting Inrush 60FPS Scope"
              systemVoltageV={400}
              loadCurrentA={Math.round(result?.flcA || 45)}
              faultCurrentA={Math.round(result?.startCurrentA || 270)}
              isTripped={false}
              isSimulating={(simTimeSec || 0) < (result?.accelTimeSec || 3)}
              tripTimeSec={result?.accelTimeSec || 3}
              defaultXr={5}
            />
            
            {/* Chart Card */}
            <div className="p-3 rounded-2xl bg-[#090C13] border border-[#1E2538] space-y-2">
              <div className="flex justify-between items-center text-xs">
                <span className="font-bold text-slate-300 flex items-center gap-1.5">
                  <Activity className="w-3.5 h-3.5 text-cyan-400" />
                  <span>Current vs. Time (I-t Profile)</span>
                </span>
                
                {/* Overlay all 4 starting methods toggle */}
                <button
                  type="button"
                  onClick={() => setShowComparisonOverlay(!showComparisonOverlay)}
                  className={`text-[10px] px-2 py-0.5 rounded-lg border font-bold transition-all cursor-pointer ${
                    showComparisonOverlay
                      ? 'bg-indigo-600 text-white border-indigo-400 shadow-sm'
                      : 'bg-[#141A28] text-slate-400 border-[#222C44] hover:text-slate-200'
                  }`}
                >
                  {showComparisonOverlay ? 'âœ“ 4-Method Overlay' : '+ Compare All 4'}
                </button>
              </div>

              {/* Recharts Area / Line Chart */}
              <div className="w-full h-56 text-xs">
                <ResponsiveContainer width="100%" height="100%">
                  {showComparisonOverlay ? (
                    <LineChart data={comparison.combined} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#1E2538" />
                      <XAxis dataKey="tSec" stroke="#64748B" unit="s" />
                      <YAxis stroke="#64748B" unit="A" />
                      <Tooltip
                        contentStyle={{ backgroundColor: '#0A0E1A', borderColor: '#232C42', borderRadius: '10px', fontSize: '11px' }}
                        formatter={(val, name) => [`${val} A`, name]}
                        labelFormatter={(t) => `t = ${t} s`}
                      />
                      <Legend wrapperStyle={{ fontSize: '10px', paddingTop: '4px' }} />
                      <ReferenceLine x={simTimeSec} stroke="#F59E0B" strokeDasharray="3 3" strokeWidth={2} label={{ value: 't_sim', fill: '#F59E0B', fontSize: 10 }} />
                      <ReferenceLine y={motor.fullLoadCurrentA} stroke="#10B981" strokeDasharray="2 2" label={{ value: 'In', fill: '#10B981', fontSize: 10 }} />
                      <Line type="monotone" dataKey="dolCurrent" name="DOL (6x)" stroke="#EF4444" strokeWidth={2.5} dot={false} />
                      <Line type="monotone" dataKey="starDeltaCurrent" name="Star-Delta (2x)" stroke="#06B6D4" strokeWidth={2.5} dot={false} />
                      <Line type="monotone" dataKey="softCurrent" name="Soft Starter (1.5x)" stroke="#10B981" strokeWidth={2} dot={false} />
                      <Line type="monotone" dataKey="vfdCurrent" name="VFD (1.1x)" stroke="#8B5CF6" strokeWidth={2} dot={false} />
                    </LineChart>
                  ) : (
                    <AreaChart data={curvePoints} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                      <defs>
                        <linearGradient id="currentGradient" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor={startMethod === 'dol' ? '#EF4444' : startMethod === 'star_delta' ? '#06B6D4' : '#10B981'} stopOpacity={0.4} />
                          <stop offset="95%" stopColor={startMethod === 'dol' ? '#EF4444' : startMethod === 'star_delta' ? '#06B6D4' : '#10B981'} stopOpacity={0.0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="#1E2538" />
                      <XAxis dataKey="tSec" stroke="#64748B" unit="s" />
                      <YAxis stroke="#64748B" unit="A" />
                      <Tooltip
                        contentStyle={{ backgroundColor: '#0A0E1A', borderColor: '#232C42', borderRadius: '10px', fontSize: '11px' }}
                        formatter={(val) => [`${val} A (${((val) / motor.fullLoadCurrentA).toFixed(2)}x In)`, 'Current']}
                        labelFormatter={(t) => `t = ${t} s`}
                      />
                      <ReferenceLine x={simTimeSec} stroke="#F59E0B" strokeDasharray="3 3" strokeWidth={2} label={{ value: `${simTimeSec.toFixed(1)}s`, fill: '#F59E0B', fontSize: 10 }} />
                      <ReferenceLine y={motor.fullLoadCurrentA} stroke="#10B981" strokeDasharray="3 3" label={{ value: `In=${motor.fullLoadCurrentA}A`, fill: '#10B981', fontSize: 10 }} />
                      <Area 
                        type="monotone" 
                        dataKey="currentA" 
                        name="Motor Current"
                        stroke={startMethod === 'dol' ? '#EF4444' : startMethod === 'star_delta' ? '#06B6D4' : startMethod === 'soft_starter' ? '#10B981' : '#8B5CF6'} 
                        strokeWidth={2.5} 
                        fillOpacity={1} 
                        fill="url(#currentGradient)" 
                      />
                    </AreaChart>
                  )}
                </ResponsiveContainer>
              </div>

              {/* Curve Physics Insight */}
              <div className="p-2.5 rounded-xl bg-[#121622] border border-[#20293D] text-[11px] text-slate-300 space-y-1">
                <div className="flex items-center gap-1.5 text-amber-400 font-bold">
                  <Info className="w-3.5 h-3.5" />
                  <span>
                    {startMethod === 'dol' ? 'DOL Profile (I_start = 6*In):' : startMethod === 'star_delta' ? 'Star-Delta Dynamics (I_start = 2*In):' : startMethod === 'soft_starter' ? 'Soft Starter SCR Ramp (1.5*In):' : 'VFD / Inverter Profile (1.1*In):'}
                  </span>
                </div>
                <p className="text-[10.5px] text-slate-400 leading-relaxed">
                  {startMethod === 'dol' && 'Full line voltage produces 6.0x In locked-rotor inrush. Requires D-curve MCB (10-20x In) or MCCB to avoid nuisance magnetic tripping.'}
                  {startMethod === 'star_delta' && 'Step 1 (Star): Inrush reduced to 2.0x In (1/3 DOL). Step 2 (Delta): At t=3.8s, transition reconnection spike peaks at 3.0x In before stabilizing at full load current.'}
                  {startMethod === 'soft_starter' && 'Thyristor phase angle ramps terminal voltage smoothly, holding starting current to a strict 1.5x In ramp ceiling with zero mechanical shock.'}
                  {startMethod === 'vfd' && 'Variable Frequency Drive maintains constant V/f ratio, strictly limiting current to 1.1x In while delivering 100-150% rated torque at 0 RPM.'}
                </p>
              </div>

            </div>

          </div>
        )}

        {/* ========================================================================= */}
        {/* TAB 2: SPEED (RPM) & TORQUE (NM) VS TIME */}
        {/* ========================================================================= */}
        {activeTab === 'speed_torque' && (
          <div className="space-y-3 font-mono">
            <div className="p-3 rounded-2xl bg-[#090C13] border border-[#1E2538] space-y-2">
              <div className="flex justify-between items-center text-xs">
                <span className="font-bold text-slate-300 flex items-center gap-1.5">
                  <TrendingUp className="w-3.5 h-3.5 text-purple-400" />
                  <span>Speed (RPM) &amp; Torque Acceleration</span>
                </span>
                <span className="text-[10px] text-cyan-300 font-bold">
                  {result.currentRpm} RPM / {result.currentTorqueNm} Nm
                </span>
              </div>

              <div className="w-full h-56 text-xs">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={curvePoints} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1E2538" />
                    <XAxis dataKey="tSec" stroke="#64748B" unit="s" />
                    <YAxis yAxisId="rpm" orientation="left" stroke="#06B6D4" unit=" RPM" domain={[0, motor.syncRpm]} />
                    <YAxis yAxisId="torque" orientation="right" stroke="#A855F7" unit=" Nm" />
                    <Tooltip
                      contentStyle={{ backgroundColor: '#0A0E1A', borderColor: '#232C42', borderRadius: '10px', fontSize: '11px' }}
                      formatter={(val, name) => [val, name]}
                    />
                    <Legend wrapperStyle={{ fontSize: '10px', paddingTop: '4px' }} />
                    <ReferenceLine yAxisId="rpm" x={simTimeSec} stroke="#F59E0B" strokeDasharray="3 3" />
                    <Line yAxisId="rpm" type="monotone" dataKey="rpm" name="Speed (RPM)" stroke="#06B6D4" strokeWidth={2.5} dot={false} />
                    <Line yAxisId="torque" type="monotone" dataKey="torqueNm" name="Torque (Nm)" stroke="#A855F7" strokeWidth={2} dot={false} />
                  </LineChart>
                </ResponsiveContainer>
              </div>

              <div className="grid grid-cols-2 gap-2 text-[10.5px] pt-1">
                <div className="p-2 rounded-xl bg-[#121622] border border-[#20293D]">
                  <div className="text-slate-400">Sync Speed (Ns):</div>
                  <strong className="text-white text-xs">{motor.syncRpm} RPM</strong>
                </div>
                <div className="p-2 rounded-xl bg-[#121622] border border-[#20293D]">
                  <div className="text-slate-400">Rated Torque (Tn):</div>
                  <strong className="text-purple-300 text-xs">{motor.ratedTorqueNm} Nm</strong>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* TAB 3: UPSTREAM BREAKER & CABLE PROTECTION AUDIT */}
        {/* ========================================================================= */}
        {activeTab === 'protection' && (
          <div className="space-y-3 font-mono text-xs">
            {/* Export Report Action */}
            <div className="flex items-center justify-between gap-2 p-2.5 rounded-2xl bg-[#090C13] border border-[#1E2538] shadow-md">
              <div>
                <span className="text-[11px] font-bold text-slate-200 block font-mono">
                  1-Page IEC 60947-4-1 Report
                </span>
                <span className="text-[9.5px] text-slate-400 font-sans">
                  Export starting dynamics &amp; breaker curve audit
                </span>
              </div>
              <ExportReportButton onGetReportData={getMotorReportData} className="w-auto shrink-0" />
            </div>

            {/* Breaker Trip Discrimination Card */}
            <div className={`p-3 rounded-2xl border transition-all ${
              willMcbTripOnStart ? 'bg-rose-950/40 border-rose-700' : 'bg-[#090C13] border-[#1E2538]'
            }`}>
              <div className="flex justify-between items-center mb-2">
                <span className="font-bold text-slate-200 flex items-center gap-1.5">
                  <Flame className="w-4 h-4 text-amber-400" />
                  <span>MCB / MCCB Curve Coordination Audit</span>
                </span>
                <span className={`text-[9.5px] font-bold px-2 py-0.5 rounded border ${
                  willMcbTripOnStart ? 'bg-rose-600 text-white border-rose-500' : 'bg-emerald-950 text-emerald-300 border-emerald-800'
                }`}>
                  {willMcbTripOnStart ? 'TRIP ON START: YES' : 'TRIP ON START: NO'}
                </span>
              </div>

              {/* Curve Selection Chips inside Protection Tab */}
              <div className="grid grid-cols-4 gap-1 mb-3">
                {Object.values(BREAKER_CURVES).map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setMcbCurve(c.id)}
                    className={`py-1 px-1 rounded-lg border text-center text-[10px] font-bold transition-all cursor-pointer ${
                      mcbCurve === c.id
                        ? 'bg-cyan-600 text-white border-cyan-400 shadow-sm'
                        : 'bg-[#141A28] text-slate-400 border-[#222C44] hover:text-slate-200'
                    }`}
                  >
                    {c.name}
                  </button>
                ))}
              </div>

              <div className="space-y-1.5 text-[11px] text-slate-300">
                <div className="flex justify-between">
                  <span>Selected Breaker Curve:</span>
                  <strong className="text-white">{BREAKER_CURVES[mcbCurve]?.name} ({breakerA} A)</strong>
                </div>
                <div className="flex justify-between">
                  <span>Magnetic Trip Pickup Band:</span>
                  <strong className="text-amber-300">{BREAKER_CURVES[mcbCurve]?.magTripMin}x to {BREAKER_CURVES[mcbCurve]?.magTripMax}x In ({breakerA * BREAKER_CURVES[mcbCurve]?.magTripMin}A – {breakerA * BREAKER_CURVES[mcbCurve]?.magTripMax}A)</strong>
                </div>
                <div className="flex justify-between">
                  <span>Peak Motor Starting Inrush:</span>
                  <strong className={willMcbTripOnStart ? 'text-rose-400 font-bold' : 'text-emerald-400 font-bold'}>
                    {peakInrushA} A ({peakInrushMultipleOnBreaker}x Breaker In)
                  </strong>
                </div>
                <div className="flex justify-between">
                  <span>Audit Result:</span>
                  <strong className={willMcbTripOnStart ? 'text-rose-400' : 'text-emerald-400'}>
                    {willMcbTripOnStart ? 'Nuisance Magnetic Trip on Start' : 'Safe Withstand (No Trip)'}
                  </strong>
                </div>
              </div>

              {willMcbTripOnStart && (
                <div className="mt-3 p-2.5 rounded-xl bg-amber-950/80 border border-amber-700 text-amber-200 text-[10.5px] space-y-1">
                  <div className="font-bold flex items-center gap-1.5 text-amber-300">
                    <AlertTriangle className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                    <span>Correction Suggestion:</span>
                  </div>
                  <p className="leading-relaxed">
                    Switch to a <strong>Type D-curve MCB</strong> (which withholds up to 10-20x In) or an <strong>industrial MCCB</strong>. Alternatively, switch starting method from DOL to <strong>Star-Delta (2x In)</strong> or <strong>Soft Starter (1.5x In)</strong>.
                  </p>
                </div>
              )}
            </div>

            {/* Feeder Cable Card */}
            <div className={`p-3 rounded-2xl border transition-all ${
              isCableOverloaded ? 'bg-red-950/40 border-red-700' : 'bg-[#090C13] border-[#1E2538]'
            }`}>
              <div className="flex justify-between items-center mb-1.5">
                <span className="font-bold text-slate-200 flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-cyan-400" />
                  <span>Feeder Cable Thermal Status</span>
                </span>
                <span className={`text-[9.5px] font-bold px-2 py-0.5 rounded border ${
                  isCableOverloaded ? 'bg-red-600 text-white border-red-500' : 'bg-emerald-950 text-emerald-300 border-emerald-800'
                }`}>
                  {isCableOverloaded ? 'THERMAL OVERLOAD' : 'NORMAL WITHSTAND'}
                </span>
              </div>

              <div className="space-y-1 text-[11px] text-slate-300">
                <div className="flex justify-between">
                  <span>Selected Cable:</span>
                  <strong className="text-white">{cable.sizeMm2} mm² Cu (Iz = {cable.izA} A)</strong>
                </div>
                <div className="flex justify-between">
                  <span>Instantaneous Current:</span>
                  <strong className={isCableOverloaded ? 'text-red-400 font-bold' : 'text-slate-200'}>{currentInstantA} A ({result.cableLoadingPercent}%)</strong>
                </div>
                <div className="flex justify-between">
                  <span>Recommended Minimum:</span>
                  <strong className="text-amber-300">{result.motor.recommendedCable.sizeMm2} mm² (1.25x In = {(motor.fullLoadCurrentA * 1.25).toFixed(1)} A)</strong>
                </div>
              </div>
            </div>

          </div>
        )}

        {/* ========================================================================= */}
        {/* TAB 4: LEARN (PHYSICS & ENGINEERING PRINCIPLES) */}
        {/* ========================================================================= */}
        {activeTab === 'learn' && (
          <div className="space-y-3 font-mono text-xs text-slate-300">
            
            {/* Primary Question Callout: Why motor needs D-curve? */}
            <div className="p-3.5 rounded-2xl bg-linear-to-r from-amber-950/90 to-rose-950/70 border-2 border-amber-600 space-y-2 shadow-lg shadow-amber-950/40">
              <div className="flex items-center gap-2 text-amber-300 font-extrabold text-sm">
                <BookOpen className="w-4 h-4 text-amber-400 shrink-0" />
                <span>Why does a motor need a D-curve MCB?</span>
              </div>
              <p className="text-[11.5px] text-amber-100 font-bold leading-relaxed">
                "Why motor needs D-curve? To ride through 6x inrush without nuisance tripping."
              </p>
              <p className="text-[10.5px] text-slate-300 leading-relaxed">
                When an induction motor is energized Direct-On-Line (DOL), the stationary rotor has zero back-EMF (Eb = 0). The stator draws a massive locked-rotor current (I_start ≈ 6 * In) for 1.5 to 3.0 seconds until the rotor accelerates to rated speed.
              </p>
            </div>

            {/* MCB Curves Comparison Table */}
            <div className="p-3 rounded-2xl bg-[#090C13] border border-[#1E2538] space-y-2.5">
              <h3 className="font-bold text-white text-xs flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-cyan-400" />
                <span>IEC 60898-1 MCB Tripping Curves Comparison:</span>
              </h3>

              <div className="space-y-2 text-[10.5px]">
                <div className="p-2 rounded-xl bg-[#121622] border border-[#20293D] flex flex-col gap-0.5">
                  <div className="flex justify-between font-bold">
                    <span className="text-rose-400">B-Curve (3–5x In):</span>
                    <span className="text-rose-400 bg-rose-950/80 px-1.5 py-0.2 rounded border border-rose-800">TRIPS ON MOTOR START</span>
                  </div>
                  <p className="text-slate-400">
                    Designed for resistive loads (heaters, incandescent lamps). A 6x motor inrush instantly activates the magnetic trip coil (3-5x threshold), tripping the breaker within 10–20 ms.
                  </p>
                </div>

                <div className="p-2 rounded-xl bg-[#121622] border border-[#20293D] flex flex-col gap-0.5">
                  <div className="flex justify-between font-bold">
                    <span className="text-amber-400">C-Curve (5–10x In):</span>
                    <span className="text-amber-400 bg-amber-950/80 px-1.5 py-0.2 rounded border border-amber-800">HIGH NUISANCE TRIP RISK</span>
                  </div>
                  <p className="text-slate-400">
                    Standard commercial curve for general lighting &amp; small loads. Since 6x inrush falls directly in the 5–10x instantaneous band, DOL starting frequently causes nuisance trips during startup.
                  </p>
                </div>

                <div className="p-2 rounded-xl bg-[#121622] border border-emerald-800/80 flex flex-col gap-0.5 bg-emerald-950/20">
                  <div className="flex justify-between font-bold">
                    <span className="text-emerald-300">D-Curve (10–20x In):</span>
                    <span className="text-emerald-300 bg-emerald-950 px-1.5 py-0.2 rounded border border-emerald-600">RECOMMENDED FOR MOTORS</span>
                  </div>
                  <p className="text-slate-300">
                    Engineered with a heavy magnetic coil requiring 10–20x In for instantaneous trip. <strong>It easily rides through the 6x inrush</strong> while thermal bimetallic strip continues to protect against true sustained overload.
                  </p>
                </div>

                <div className="p-2 rounded-xl bg-[#121622] border border-[#20293D] flex flex-col gap-0.5">
                  <div className="flex justify-between font-bold">
                    <span className="text-cyan-400">MCCB / MPCB (IEC 60947-2):</span>
                    <span className="text-cyan-300 bg-cyan-950/80 px-1.5 py-0.2 rounded border border-cyan-800">HEAVY INDUSTRIAL DUTY</span>
                  </div>
                  <p className="text-slate-400">
                    Features adjustable magnetic pickup (Ii = 10 to 14x In) and customizable thermal trip class (Class 10 / 20) matching the motor's locked-rotor thermal withstand curve (tE).
                  </p>
                </div>
              </div>
            </div>

            {/* Starting Methods Rules */}
            <div className="p-3 rounded-2xl bg-[#090C13] border border-[#1E2538] space-y-2">
              <h3 className="font-bold text-white text-xs flex items-center gap-1.5">
                <Sliders className="w-3.5 h-3.5 text-amber-400" />
                <span>Starting Inrush Current Physics:</span>
              </h3>

              <div className="grid grid-cols-2 gap-1.5 text-[10.5px]">
                <div className="p-2 rounded-xl bg-[#121622] border border-[#20293D]">
                  <strong className="text-rose-400 block">DOL: I_start = 6 * In</strong>
                  <span className="text-slate-400 text-[10px]">Maximum torque (2.0x Tn), highest grid voltage drop.</span>
                </div>

                <div className="p-2 rounded-xl bg-[#121622] border border-[#20293D]">
                  <strong className="text-cyan-400 block">Star-Delta: I_start = 2 * In</strong>
                  <span className="text-slate-400 text-[10px]">1/3 of DOL inrush (2x In), reduced torque (0.67x Tn).</span>
                </div>

                <div className="p-2 rounded-xl bg-[#121622] border border-[#20293D]">
                  <strong className="text-emerald-400 block">Soft Starter: 1.5 * In Ramp</strong>
                  <span className="text-slate-400 text-[10px]">SCR phase angle voltage ramp with 1.5x In limit.</span>
                </div>

                <div className="p-2 rounded-xl bg-[#121622] border border-[#20293D]">
                  <strong className="text-purple-400 block">VFD: 1.1 * In Constant</strong>
                  <span className="text-slate-400 text-[10px]">Constant V/f magnetic flux, 100-150% torque at 0 RPM.</span>
                </div>
              </div>
            </div>

          </div>
        )}

      </div>

      {/* Bottom Summary Bar */}
      <div className="p-3 bg-[#0A0D15] border-t border-[#1E2538] text-[10.5px] font-mono text-slate-400 flex justify-between items-center">
        <span>Instantaneous State:</span>
        <span className="text-cyan-300 font-bold">
          {currentInstantA} A • {result.currentRpm} RPM • {currentMultiple.toFixed(2)}x In
        </span>
      </div>

    </div>
  );
}

