/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import { useMotorStore } from '../../store/useMotorStore.js';
import { useLabStore } from '../../store/useLabStore.js';
import {
  ResponsiveContainer,
  ComposedChart,
  LineChart,
  Line,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
  ReferenceDot
} from 'recharts';
import { Activity, TrendingUp, ShieldCheck, BookOpen } from 'lucide-react';
import ExportReportButton from '../ui/ExportReportButton.jsx';
import PlotWrapper from '../charts/PlotWrapper.jsx';

export default function MotorRightPanel() {
  const motorKw = useMotorStore((s) => s.motorKw);
  const startMethod = useMotorStore((s) => s.startMethod);
  const loadProfile = useMotorStore((s) => s.loadProfile);
  const loadTorquePercent = useMotorStore((s) => s.loadTorquePercent);
  const simTimeSec = useMotorStore((s) => s.simTimeSec);
  const cableSizeMm2 = useMotorStore((s) => s.cableSizeMm2);
  const cableLengthM = useMotorStore((s) => s.cableLengthM);
  const txKva = useMotorStore((s) => s.txKva);
  const olrClass = useMotorStore((s) => s.olrClass);
  const starDeltaTimerSec = useMotorStore((s) => s.starDeltaTimerSec);
  const singlePhaseLoss = useMotorStore((s) => s.singlePhaseLoss);
  const breakerRatingA = useMotorStore((s) => s.breakerRatingA);
  const mcbCurve = useMotorStore((s) => s.mcbCurve);
  const activeTab = useMotorStore((s) => s.activeTab);
  const setActiveTab = useMotorStore((s) => s.setActiveTab);
  const getMotorResult = useMotorStore((s) => s.getMotorResult);
  const getTorqueSpeedData = useMotorStore((s) => s.getTorqueSpeedData);
  const getComparisonData = useMotorStore((s) => s.getComparisonData);

  const gridFreqHz = useLabStore((s) => s.gridFreqHz) || 50;

  const [scopeMode, setScopeMode] = useState('envelope'); // 'envelope' | 'ac_cycle'
  const [traces, setTraces] = useState({ current: true, rpm: true, torque: false, dv: false });

  const result = useMemo(
    () => getMotorResult(),
    [getMotorResult, motorKw, startMethod, loadProfile, loadTorquePercent, simTimeSec, cableSizeMm2, cableLengthM, txKva, breakerRatingA, mcbCurve, olrClass, starDeltaTimerSec, singlePhaseLoss]
  );

  const torqueSpeedData = useMemo(
    () => getTorqueSpeedData(),
    [getTorqueSpeedData, motorKw, startMethod, loadProfile, loadTorquePercent, singlePhaseLoss, gridFreqHz]
  );

  const comparison = useMemo(
    () => getComparisonData(),
    [getComparisonData, motorKw, loadTorquePercent, gridFreqHz]
  );

  // High-Resolution 0-150ms 3-Phase AC Waveforms (Cycle Zoom)
  const acCycleData = useMemo(() => {
    const pts = [];
    const In = result.motor.fullLoadCurrentA;
    const iRmsRef = Math.max(In, result.peakInrushA * 0.85);
    const tauMs = (result.motor.steinmetz?.tauDcSec || 0.025) * 1000;
    const omegaMs = 2 * Math.PI * (gridFreqHz / 1000);
    for (let tMs = 0; tMs <= 150; tMs += 1.5) {
      const dc = startMethod === 'vfd' ? 0 : Math.exp(-tMs / Math.max(8, tauMs)) * 0.72;
      const env = iRmsRef * Math.SQRT2;
      const pwmMod = startMethod === 'vfd' ? 1 + 0.14 * Math.sin(tMs * 2.4) : 1;
      let iA = env * (Math.sin(omegaMs * tMs) + dc) * pwmMod;
      let iB = env * (Math.sin(omegaMs * tMs - (2 * Math.PI) / 3) - dc * 0.5) * pwmMod;
      let iC = singlePhaseLoss ? 0 : env * (Math.sin(omegaMs * tMs + (2 * Math.PI) / 3) - dc * 0.5) * pwmMod;

      // SCR Thyristor phase-cut notch for Soft Starter
      if (startMethod === 'soft_starter') {
        if (Math.abs(Math.sin(omegaMs * tMs)) < 0.45) iA *= 0.12;
        if (Math.abs(Math.sin(omegaMs * tMs - (2 * Math.PI) / 3)) < 0.45) iB *= 0.12;
        if (Math.abs(Math.sin(omegaMs * tMs + (2 * Math.PI) / 3)) < 0.45) iC *= 0.12;
      }
      pts.push({ tMs: +tMs.toFixed(1), iA: Math.round(iA), iB: Math.round(iB), iC: Math.round(iC) });
    }
    return pts;
  }, [result.motor, result.peakInrushA, gridFreqHz, startMethod, singlePhaseLoss]);

  // True Log-Log Time-Current Characteristic (TCC) Plotly Data (1x to 20x FLC, 0.01s to 1000s)
  const tccPlot = useMemo(() => {
    const mults = [];
    for (let m = 1.05; m <= 20; m += 0.35) mults.push(+m.toFixed(2));

    const curve = result.selectedCurve;
    const bMin = mults.map((m) => (m >= curve.magTripMin ? 0.015 : Math.min(1000, 12 / Math.max(0.05, m * m - 1.1))));
    const bMax = mults.map((m) => (m >= curve.magTripMax ? 0.03 : Math.min(1000, 28 / Math.max(0.05, m * m - 1.05))));

    const olrCold = result.olrMeta.coldTripAt6xSec;
    const olrY = mults.map((m) => Math.min(1000, Math.max(0.05, (olrCold * 35) / Math.max(0.05, m * m - 1.05))));
    const motorLimitY = mults.map((m) => Math.min(1000, Math.max(0.1, (10 * 36) / Math.max(0.1, m * m))));

    // Live Motor Starting Trajectory up to simTimeSec
    const activePts = result.curvePoints.filter((p) => p.tSec <= Math.max(0.05, simTimeSec) && p.currentMultiple >= 1.0);
    const trajX = activePts.map((p) => p.currentMultiple);
    const trajY = activePts.map((p) => Math.max(0.02, p.tSec));

    const data = [
      {
        x: [...mults, ...[...mults].reverse()],
        y: [...bMax, ...[...bMin].reverse()],
        fill: 'toself',
        fillcolor: 'rgba(59, 130, 246, 0.18)',
        line: { color: '#3B82F6', width: 1.5 },
        name: `${curve.name} Band`,
        type: 'scatter'
      },
      {
        x: mults,
        y: olrY,
        type: 'scatter',
        mode: 'lines',
        name: `OLR ${result.olrMeta.label}`,
        line: { color: '#F59E0B', width: 2.5 }
      },
      {
        x: mults,
        y: motorLimitY,
        type: 'scatter',
        mode: 'lines',
        name: 'Motor Stall Limit',
        line: { color: '#EF4444', width: 2, dash: 'dash' }
      }
    ];

    if (trajX.length > 0) {
      data.push({
        x: trajX,
        y: trajY,
        type: 'scatter',
        mode: 'lines+markers',
        name: 'Motor Start Trajectory',
        line: { color: '#10B981', width: 3 },
        marker: { size: 4, color: '#34D399' }
      });
    }

    if (result.isBreakerTripped && result.tripTimeSec) {
      data.push({
        x: [Math.max(1.1, result.peakInrushMultiple)],
        y: [Math.max(0.015, result.tripTimeSec)],
        type: 'scatter',
        mode: 'markers',
        name: 'Trip Point',
        marker: { size: 12, color: '#EF4444', symbol: 'x', line: { color: '#FFF', width: 1.5 } }
      });
    }

    const layout = {
      margin: { t: 24, r: 12, l: 48, b: 42 },
      paper_bgcolor: '#090C13',
      plot_bgcolor: '#060911',
      showlegend: true,
      legend: { orientation: 'h', x: 0, y: -0.22, font: { size: 9, color: '#94A3B8' } },
      xaxis: {
        type: 'log',
        title: { text: 'Multiple of FLC (× In)', font: { size: 10, color: '#94A3B8' } },
        range: [0, Math.log10(22)],
        gridcolor: '#1E2538',
        tickfont: { size: 9, color: '#94A3B8' }
      },
      yaxis: {
        type: 'log',
        title: { text: 'Time (s)', font: { size: 10, color: '#94A3B8' } },
        range: [-2, 3],
        gridcolor: '#1E2538',
        tickfont: { size: 9, color: '#94A3B8' }
      }
    };

    return { data, layout };
  }, [result, simTimeSec]);

  const getMotorReportData = () => ({
    labId: 'Motor_Starting_Protection_Lab',
    labTitle: '3-Phase Induction Motor Starting & Protection Report (IEC 60034 / 60947)',
    standard: 'IEC 60034-1, IEC 60947-2, IEC 60947-4-1, IEC 60364-5-52',
    isSelectivityLab: false,
    parameters: [
      { label: 'Motor Power', value: `${motorKw} kW (${result.motor.poles}-Pole, ${gridFreqHz}Hz)` },
      { label: 'Rated FLC / Speed', value: `${result.motor.fullLoadCurrentA} A • ${result.motor.ratedRpm} RPM` },
      { label: 'Starting Topology', value: `${startMethod.toUpperCase()}` },
      { label: 'Feeder Cable', value: `${result.cable.sizeMm2} mm² Cu XLPE (${cableLengthM}m, Iz=${result.cable.izA}A)` },
      { label: 'Switchgear & OLR', value: `${result.breakerA}A ${result.selectedCurve.name} + OLR ${result.olrMeta.label}` }
    ],
    results: [
      { label: 'Peak RMS Inrush', value: `${result.peakInrushA} A (${result.peakInrushMultiple}× In)` },
      { label: 'Asymmetrical Cycle-1 Peak', value: `${result.peakAsymA} A` },
      { label: 'Max Bus Voltage Dip', value: `${result.approximateVoltageDipPercent}%` },
      { label: 'Acceleration Time', value: `${result.totalStartingDurationSec} s` },
      { label: 'Protection Verdict', value: result.willMcbTripOnStart ? `TRIPPED (${result.tripReason})` : 'PASS — Coordinated' }
    ],
    summaryVerdict: result.willMcbTripOnStart
      ? `FAIL: ${result.tripReason}`
      : `PASS: Motor accelerated to ${result.motor.ratedRpm} RPM in ${result.totalStartingDurationSec}s with ${result.approximateVoltageDipPercent}% max bus dip.`,
    comparisonTable: comparison?.summaries
  });

  const tabs = [
    { id: 'current_chart', label: 'Oscilloscope', icon: Activity },
    { id: 'speed_torque', label: 'Torque-Speed', icon: TrendingUp },
    { id: 'protection', label: 'TCC Protection', icon: ShieldCheck },
    { id: 'learn', label: 'Learn', icon: BookOpen }
  ];

  return (
    <div className="w-full h-full bg-[#0D111A] text-slate-200 border-l border-[#1E2538] flex flex-col overflow-hidden select-none">
      {/* Compact Header + Tabs (Immediately Above the Fold) */}
      <div className="p-2.5 border-b border-[#1E2538] bg-[#0A0D15] space-y-2 shrink-0">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <Activity className="w-4 h-4 text-cyan-400" />
            <h2 className="text-xs font-black text-white tracking-tight uppercase font-mono">
              Starting Analysis
            </h2>
          </div>
          <ExportReportButton getReportData={getMotorReportData} />
        </div>

        <div className="grid grid-cols-4 gap-1 text-[10.5px] font-mono">
          {tabs.map((t) => {
            const Icon = t.icon;
            const active = activeTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveTab(t.id)}
                className={`py-1.5 px-1 rounded-lg font-bold border flex items-center justify-center gap-1 cursor-pointer transition-all whitespace-nowrap ${
                  active
                    ? 'bg-cyan-600 text-white border-cyan-400 shadow-sm'
                    : 'bg-[#131826] text-slate-400 border-[#1E2538] hover:text-slate-200'
                }`}
              >
                <Icon className="w-3 h-3 shrink-0" />
                <span className="truncate">{t.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Full-Height Tab Workspace */}
      <div className="flex-1 min-h-0 p-2.5 overflow-y-auto custom-scrollbar space-y-2.5">
        {/* TAB 1: MULTI-CHANNEL OSCILLOSCOPE */}
        {activeTab === 'current_chart' && (
          <div className="space-y-2.5 font-mono">
            {/* Mode & Trace Toggles */}
            <div className="flex flex-wrap items-center justify-between gap-1.5 text-[10.5px]">
              <div className="flex items-center gap-1 bg-[#121622] p-0.5 rounded-lg border border-[#1E2538]">
                <button
                  type="button"
                  onClick={() => setScopeMode('envelope')}
                  className={`px-2 py-1 rounded font-bold cursor-pointer ${
                    scopeMode === 'envelope' ? 'bg-blue-600 text-white' : 'text-slate-400'
                  }`}
                >
                  Transient Envelope
                </button>
                <button
                  type="button"
                  onClick={() => setScopeMode('ac_cycle')}
                  className={`px-2 py-1 rounded font-bold cursor-pointer ${
                    scopeMode === 'ac_cycle' ? 'bg-cyan-600 text-white' : 'text-slate-400'
                  }`}
                >
                  3-Phase AC (150ms)
                </button>
              </div>

              {scopeMode === 'envelope' && (
                <div className="flex items-center gap-1 flex-wrap">
                  {[
                    { k: 'current', label: 'I (A)', color: 'text-rose-400' },
                    { k: 'rpm', label: 'RPM', color: 'text-cyan-400' },
                    { k: 'torque', label: 'Nm', color: 'text-purple-400' },
                    { k: 'dv', label: 'ΔV%', color: 'text-amber-400' }
                  ].map((tr) => (
                    <button
                      key={tr.k}
                      type="button"
                      onClick={() => setTraces((s) => ({ ...s, [tr.k]: !s[tr.k] }))}
                      className={`px-1.5 py-0.5 rounded border text-[10px] font-bold cursor-pointer ${
                        traces[tr.k]
                          ? `bg-[#182136] border-slate-500 ${tr.color}`
                          : 'bg-[#0B0F18] border-[#1E2538] text-slate-600'
                      }`}
                    >
                      {tr.label}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {scopeMode === 'envelope' ? (
              <div className="p-2.5 rounded-2xl bg-[#090C13] border border-[#1E2538] space-y-2">
                <div className="flex justify-between items-center text-[11px]">
                  <span className="font-bold text-slate-200">0–10s Electromechanical Transient</span>
                  <span className="text-cyan-300 tabular-nums font-bold">t = {simTimeSec.toFixed(2)}s</span>
                </div>
                <div className="w-full h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <ComposedChart data={result.curvePoints} margin={{ top: 8, right: 8, left: -12, bottom: 4 }}>
                      <CartesianGrid stroke="#1E2538" strokeDasharray="3 3" />
                      <XAxis
                        dataKey="tSec"
                        type="number"
                        domain={[0, 10]}
                        ticks={[0, 2, 4, 6, 8, 10]}
                        tickFormatter={(v) => `${v.toFixed(0)}s`}
                        stroke="#64748B"
                        tick={{ fontSize: 10 }}
                      />
                      <YAxis yAxisId="left" stroke="#94A3B8" tick={{ fontSize: 10 }} />
                      <YAxis yAxisId="right" orientation="right" stroke="#38BDF8" tick={{ fontSize: 10 }} domain={[0, 1800]} hide={!traces.rpm} />
                      <Tooltip
                        contentStyle={{ backgroundColor: '#0B101D', borderColor: '#334155', fontSize: '11px' }}
                        labelFormatter={(v) => `Time: ${Number(v).toFixed(2)}s`}
                      />
                      <ReferenceLine yAxisId="left" x={+simTimeSec.toFixed(2)} stroke="#FBBF24" strokeWidth={2} />
                      {traces.current && <Line yAxisId="left" type="monotone" dataKey="currentA" name="Current (A)" stroke="#EF4444" strokeWidth={2.2} dot={false} />}
                      {traces.torque && <Line yAxisId="left" type="monotone" dataKey="torqueNm" name="Torque (Nm)" stroke="#A855F7" strokeWidth={1.8} dot={false} />}
                      {traces.dv && <Line yAxisId="left" type="monotone" dataKey="dvPct" name="Bus Dip (%)" stroke="#F59E0B" strokeWidth={1.8} dot={false} />}
                      {traces.rpm && <Line yAxisId="right" type="monotone" dataKey="rpm" name="Speed (RPM)" stroke="#38BDF8" strokeWidth={2} dot={false} />}
                    </ComposedChart>
                  </ResponsiveContainer>
                </div>
              </div>
            ) : (
              <div className="p-2.5 rounded-2xl bg-[#090C13] border border-[#1E2538] space-y-2">
                <div className="flex justify-between items-center text-[11px]">
                  <span className="font-bold text-slate-200">3-Phase AC Cycle Zoom (0–150ms • {gridFreqHz}Hz)</span>
                  <span className="text-amber-300 font-bold">
                    {singlePhaseLoss ? 'PHASE C LOST!' : `Peak ${result.peakAsymA}A`}
                  </span>
                </div>
                <div className="w-full h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={acCycleData} margin={{ top: 8, right: 8, left: -12, bottom: 4 }}>
                      <CartesianGrid stroke="#1E2538" strokeDasharray="3 3" />
                      <XAxis dataKey="tMs" tickFormatter={(v) => `${v}ms`} stroke="#64748B" tick={{ fontSize: 10 }} />
                      <YAxis stroke="#94A3B8" tick={{ fontSize: 10 }} />
                      <Tooltip contentStyle={{ backgroundColor: '#0B101D', borderColor: '#334155', fontSize: '11px' }} />
                      <ReferenceLine y={0} stroke="#334155" />
                      <Line type="monotone" dataKey="iA" name="i_A (A)" stroke="#EF4444" strokeWidth={2} dot={false} />
                      <Line type="monotone" dataKey="iB" name="i_B (A)" stroke="#F59E0B" strokeWidth={2} dot={false} />
                      <Line type="monotone" dataKey="iC" name="i_C (A)" stroke="#3B82F6" strokeWidth={2} dot={false} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>
            )}

            {/* Concise Live Verdict Strip */}
            <div className={`p-2.5 rounded-xl border text-[11px] flex items-center justify-between ${
              result.willMcbTripOnStart
                ? 'bg-red-950/60 border-red-700 text-red-200'
                : 'bg-emerald-950/50 border-emerald-800 text-emerald-200'
            }`}>
              <span className="font-bold truncate">
                {result.willMcbTripOnStart ? result.tripReason : `Healthy: Peaks ${result.peakInrushMultiple}× In • Accel ${result.totalStartingDurationSec}s`}
              </span>
            </div>
          </div>
        )}

        {/* TAB 2: TORQUE vs SPEED (T-N) CURVE */}
        {activeTab === 'speed_torque' && (
          <div className="p-2.5 rounded-2xl bg-[#090C13] border border-[#1E2538] space-y-2 font-mono">
            <div className="flex justify-between items-center text-[11px]">
              <span className="font-bold text-slate-200">Torque-Speed (T-N): Motor T_em vs Load T_L</span>
              <span className="text-purple-300 font-bold tabular-nums">{result.currentTorqueNm} Nm</span>
            </div>
            <div className="w-full h-72">
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={torqueSpeedData} margin={{ top: 10, right: 10, left: -12, bottom: 5 }}>
                  <CartesianGrid stroke="#1E2538" strokeDasharray="3 3" />
                  <XAxis dataKey="rpm" type="number" domain={[0, result.motor.syncRpm]} stroke="#64748B" tick={{ fontSize: 10 }} />
                  <YAxis stroke="#94A3B8" tick={{ fontSize: 10 }} />
                  <Tooltip contentStyle={{ backgroundColor: '#0B101D', borderColor: '#334155', fontSize: '11px' }} />
                  <Area type="monotone" dataKey="motorTorqueNm" name="Motor T_em (Nm)" stroke="#10B981" fill="rgba(16,185,129,0.18)" strokeWidth={2.5} />
                  <Area type="monotone" dataKey="loadTorqueNm" name="Load T_L (Nm)" stroke="#F59E0B" fill="rgba(239,68,68,0.12)" strokeWidth={2.2} />
                  <ReferenceDot x={result.currentRpm} y={result.currentTorqueNm} r={6} fill="#38BDF8" stroke="#FFFFFF" strokeWidth={2} />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
            <p className="text-[10.5px] text-slate-400">
              Blue dot = live operating point ({result.currentRpm} RPM, {result.currentTorqueNm} Nm). If Load T_L exceeds Motor T_em (e.g., Star-Delta at 140% load), motor stalls.
            </p>
          </div>
        )}

        {/* TAB 3: LOG-LOG TIME-CURRENT CHARACTERISTIC (TCC) PROTECTION PLOT */}
        {activeTab === 'protection' && (
          <div className="p-2.5 rounded-2xl bg-[#090C13] border border-[#1E2538] space-y-2 font-mono">
            <div className="flex justify-between items-center text-[11px]">
              <span className="font-bold text-slate-200">Log-Log TCC Coordination (IEC 60947-4-1)</span>
              <span className="text-cyan-300 font-bold">{result.breakerA}A {result.selectedCurve.id}</span>
            </div>
            <div className="w-full h-80 rounded-xl overflow-hidden border border-[#1E2538]">
              <PlotWrapper data={tccPlot.data} layout={tccPlot.layout} className="w-full h-full" />
            </div>
          </div>
        )}

        {/* TAB 4: ENGINEERING REFERENCE */}
        {activeTab === 'learn' && (
          <div className="space-y-2.5 font-mono text-xs text-slate-300">
            <div className="p-3 rounded-2xl bg-amber-950/60 border border-amber-700 space-y-1.5">
              <div className="font-extrabold text-amber-300 text-xs">
                Why Star-Delta Cuts Torque &amp; Current to 1/3 DOL
              </div>
              <p className="text-[11px] leading-relaxed">
                In Star (Y), phase winding voltage drops to 400V / √3 = 230V. Phase current drops by √3, and line current equals phase current (instead of √3 × I_phase in Delta), yielding I_star = 1/3 I_DOL and T_star = 1/3 T_DOL.
              </p>
            </div>

            <div className="p-3 rounded-2xl bg-[#090C13] border border-[#1E2538] space-y-1.5 text-[11px]">
              <div className="font-bold text-cyan-300">IEC 60898-1 vs IEC 60947-2 Switchgear Rules</div>
              <p className="text-slate-400">
                • <strong>MCB (B/C/D):</strong> Standard up to 63A. B-Curve (3–5×) &amp; C-Curve (5–10×) trip magnetically on DOL Cycle-1 asymmetrical inrush.
              </p>
              <p className="text-slate-400">
                • <strong>MCCB / MPCB (&gt;63A):</strong> Mandatory above 63A with 10–14× magnetic pickup + paired OLR Class 10A/10/20/30 I²t protection.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
