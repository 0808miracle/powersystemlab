/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo } from 'react';
import { useTransformerStore } from '../../store/useTransformerStore.js';
import ExportReportButton from '../ui/ExportReportButton.jsx';
import { 
  Zap, 
  Activity, 
  ShieldCheck, 
  Layers, 
  Sliders, 
  Clock, 
  Sparkles, 
  HelpCircle, 
  Flame, 
  Info,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  FileText
} from 'lucide-react';

export default function TransformerRightPanel() {
  const mva = useTransformerStore((s) => s.mva);
  const percentZ = useTransformerStore((s) => s.percentZ);
  const vectorGroup = useTransformerStore((s) => s.vectorGroup);
  const inrushMultiplier = useTransformerStore((s) => s.inrushMultiplier);
  const switchingAngleDeg = useTransformerStore((s) => s.switchingAngleDeg);
  const remanenceRatio = useTransformerStore((s) => s.remanenceRatio);
  const vHvKv = useTransformerStore((s) => s.vHvKv);
  const vLvV = useTransformerStore((s) => s.vLvV);
  const harmonicBlockThresholdPct = useTransformerStore((s) => s.harmonicBlockThresholdPct);
  const setHarmonicBlockThresholdPct = useTransformerStore((s) => s.setHarmonicBlockThresholdPct);
  const faultMode = useTransformerStore((s) => s.faultMode);
  const activeTab = useTransformerStore((s) => s.activeTab);
  const setActiveTab = useTransformerStore((s) => s.setActiveTab);
  const selectedHarmonic = useTransformerStore((s) => s.selectedHarmonic);
  const setSelectedHarmonic = useTransformerStore((s) => s.setSelectedHarmonic);
  const getTransformerResult = useTransformerStore((s) => s.getTransformerResult);

  const result = useMemo(() => getTransformerResult(), [
    getTransformerResult,
    mva,
    percentZ,
    vectorGroup,
    inrushMultiplier,
    switchingAngleDeg,
    remanenceRatio,
    vHvKv,
    vLvV,
    harmonicBlockThresholdPct,
    faultMode
  ]);

  const { specs, inrush, protection } = result;

  const getTransformerReportData = () => {
    return {
      labId: 'Transformer_Protection_87T_Lab',
      labTitle: 'Power Transformer Differential (87T) & Inrush Protection Report',
      standard: 'IEC 60076 / IEEE C37.91 (Guide for Protecting Power Transformers)',
      isSelectivityLab: false,
      faultCurrentA: inrush.iInrushPeakA,
      systemParams: [
        { label: 'Rating & Voltage', value: `${mva} MVA, ${vHvKv}kV / ${vLvV}V (${vectorGroup})` },
        { label: 'Impedance (%Z)', value: `${percentZ}% (%X/R: 12)` },
        { label: 'Inrush Peak / Mult', value: `${inrush.iInrushPeakA} A (${inrush.iInrushPeakMultiple}x In)` },
        { label: '2nd Harmonic Ratio', value: `${inrush.harmonic2ndRatioPercent}% (Block Thresh: ${harmonicBlockThresholdPct}%)` }
      ],
      devices: [
        {
          device: `87T Differential (${vectorGroup} Matrix Comp)`,
          rating: `HV CT ${protection.ctPrimaryHv}/1A, LV CT ${protection.ctPrimaryLv}/1A`,
          faultCurrent: `Diff: ${protection.iDiffSecondaryA.toFixed(2)}A`,
          tripTime: protection.diffTrip ? '15 ms (Instantaneous)' : 'Blocked / Restrained',
          result: protection.diffTrip ? '87T TRIP (FAULT ISOLATED)' : inrush.is87TRestrained ? '87T RESTRAINED (STABLE INRUSH)' : 'NORMAL HOLD'
        }
      ],
      engineeringNotes: [
        `• 87T Dual Slope Characteristic: Configured with 2nd harmonic restraint at ${harmonicBlockThresholdPct}% threshold. Current 2nd harmonic is ${inrush.harmonic2ndRatioPercent}% â€” ${inrush.is87TRestrained ? 'RESTRAINT APPLIED (No nuisance trip)' : 'INSTANTANEOUS TRIP ALLOWED'}.`,
        `• Vector Group Matrix Compensation: Software phase rotation (+30° for ${vectorGroup}) and zero-sequence elimination applied to prevent false differential current on external earth faults.`,
        `• Buchholz & Mechanical Tank Protection: Oil surge velocity ${protection.oilVelocityMs} m/s and gas accumulation ${protection.gasVolumeMl} ml.`
      ]
    };
  };

  // Compute SVG Points for Inrush Time-Domain Waveform Chart (0 to 100ms)
  const chartPoints = useMemo(() => {
    const pts = inrush.waveformPoints.slice(0, 200); // 100ms duration
    if (pts.length === 0) return '';
    const maxVal = Math.max(inrush.iInrushPeakA * 1.15, 100);
    const minVal = -maxVal * 0.25; // Asymmetrical offset
    const w = 320;
    const h = 130;

    return pts.map((p, idx) => {
      const x = (idx / (pts.length - 1)) * w;
      const y = h - ((p.currentA - minVal) / (maxVal - minVal)) * h;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    }).join(' ');
  }, [inrush]);

  return (
    <div className="w-full lg:w-80 xl:w-96 flex flex-col h-full bg-[#090C14] text-slate-200 border-l border-[#1E2538] shrink-0 select-none">
      
      {/* Header Tabs (Recessed Instrument Console) */}
      <div className="p-2 border-b border-[#1E2538] bg-[#060910] grid grid-cols-4 gap-1 font-mono text-[11px]">
        {[
          { id: 'inrush', label: 'Inrush & 2nd' },
          { id: 'differential', label: '87T Zone' },
          { id: 'buchholz', label: 'Buchholz' },
          { id: 'learn', label: 'IEC Theory' }
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`py-1.5 px-1 rounded-lg font-bold text-center transition-all cursor-pointer truncate ${
              activeTab === tab.id
                ? 'bg-amber-600 text-white border border-amber-400 shadow-sm'
                : 'text-slate-400 hover:text-slate-200 hover:bg-[#182032]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Always-Visible 4-KPI Telemetry Strip */}
      <div className="grid grid-cols-4 gap-1 px-2 py-1.5 bg-[#060910] border-b border-[#1E273B] shrink-0 font-mono">
        <div className="px-2 py-1 rounded-lg bg-[#101522] border border-[#1E2538]">
          <span className="text-[9px] text-slate-400 block uppercase">Vector</span>
          <span className="text-[11px] font-bold text-slate-100">{specs.vectorGroup.id}</span>
        </div>
        <div className="px-2 py-1 rounded-lg bg-[#101522] border border-[#1E2538]">
          <span className="text-[9px] text-slate-400 block uppercase">Inrush</span>
          <span className="text-[11px] font-bold text-amber-300">{inrush.iInrushPeakMultiple}× In</span>
        </div>
        <div className="px-2 py-1 rounded-lg bg-[#101522] border border-[#1E2538]">
          <span className="text-[9px] text-slate-400 block uppercase">2nd Harm</span>
          <span className="text-[11px] font-bold text-cyan-300">{protection.ratio2ndPercent}%</span>
        </div>
        <div className="px-2 py-1 rounded-lg bg-[#101522] border border-[#1E2538]">
          <span className="text-[9px] text-slate-400 block uppercase">87T</span>
          <span className={`text-[11px] font-bold ${protection.diffTrip ? 'text-red-400' : 'text-emerald-400'}`}>
            {protection.diffTrip ? 'TRIP' : protection.is2ndHarmonicRestrained ? 'BLOCK' : 'SAFE'}
          </span>
        </div>
      </div>

      {/* Panel Body */}
      <div className="flex-1 overflow-y-auto p-3.5 space-y-4 font-mono text-xs">

        {/* ========================================================================= */}
        {/* TAB 1: INRUSH WAVEFORM & 2ND HARMONIC DECOMPOSITION */}
        {/* ========================================================================= */}
        {activeTab === 'inrush' && (
          <div className="space-y-4">
            
            {/* 1. Inrush Waveform Display */}
            <div className="p-3 rounded-2xl bg-[#090C13] border border-[#1E2538] space-y-2.5">
              <div className="flex justify-between items-center">
                <span className="font-bold text-slate-300 flex items-center gap-1.5 text-xs">
                  <Activity className="w-3.5 h-3.5 text-amber-400" />
                  <span>Magnetizing Inrush Waveform i(t):</span>
                </span>
                <span className="text-[10px] px-1.5 py-0.2 rounded bg-rose-950 text-rose-300 font-bold border border-rose-800">
                  Peak: {inrush.iInrushPeakA} A ({inrush.iInrushPeakMultiple}x In)
                </span>
              </div>

              {/* Time-Domain Waveform SVG Chart */}
              <div className="w-full h-36 bg-[#0B0F19] rounded-xl border border-[#1C253B] p-2 relative overflow-hidden flex flex-col justify-between">
                {/* Zero line */}
                <div className="absolute left-2 right-2 top-[75%] border-b border-slate-700/60 border-dashed pointer-events-none"></div>
                <span className="absolute left-3 top-[70%] text-[8.5px] text-slate-500 font-mono">0 A</span>

                {/* SVG Curve */}
                <svg className="w-full h-full" viewBox="0 0 320 130" preserveAspectRatio="none">
                  {/* Positive Saturation Shaded Area */}
                  <polygon
                    points={`0,130 ${chartPoints} 320,130`}
                    fill="#F59E0B"
                    fillOpacity="0.15"
                  />
                  {/* Waveform Line */}
                  <polyline
                    fill="none"
                    stroke="#F59E0B"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    points={chartPoints}
                  />
                </svg>

                {/* Time Axis Labels */}
                <div className="flex justify-between text-[9px] text-slate-500 font-mono px-1">
                  <span>t = 0 ms</span>
                  <span>20 ms (Cycle 1)</span>
                  <span>50 ms</span>
                  <span>100 ms</span>
                </div>
              </div>

              <div className="text-[10px] text-slate-400 leading-relaxed">
                Asymmetrical unipolar pulses with DC offset. Heavy iron core saturation causes steep peaked spikes exclusively in positive half-cycles.
              </div>
            </div>

            {/* 2. FFT Harmonic Spectrum & 2nd Harmonic Dominance */}
            <div className="p-3 rounded-2xl bg-[#090C13] border border-[#1E2538] space-y-3">
              <div className="flex justify-between items-center">
                <span className="font-bold text-slate-300 flex items-center gap-1.5 text-xs">
                  <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
                  <span>FFT Harmonic Spectrum (0-250 Hz):</span>
                </span>
                <span className="text-[10.5px] font-black text-amber-300 bg-amber-950/80 px-2 py-0.5 rounded border border-amber-800">
                  2nd Harm: {inrush.ratio2ndPercent.toFixed(1)}%
                </span>
              </div>

              {/* Harmonic Bar Breakdown */}
              <div className="space-y-2">
                {inrush.harmonicComponents.map((h) => {
                  const isSecond = h.harmonic === 2;
                  return (
                    <div 
                      key={h.harmonic}
                      onClick={() => setSelectedHarmonic(h.harmonic)}
                      className={`p-2 rounded-xl border transition-all cursor-pointer ${
                        isSecond
                          ? 'bg-amber-950/50 border-amber-500/80'
                          : selectedHarmonic === h.harmonic
                          ? 'bg-[#141B2D] border-cyan-500'
                          : 'bg-[#121622] border-[#1E273E] hover:border-slate-600'
                      }`}
                    >
                      <div className="flex justify-between items-center text-[10.5px]">
                        <span className={`font-bold flex items-center gap-1.5 ${isSecond ? 'text-amber-300' : 'text-slate-300'}`}>
                          <span>{h.name} ({h.freqHz} Hz)</span>
                          {isSecond && (
                            <span className="text-[8.5px] px-1 py-0.2 bg-amber-600 text-white font-bold rounded">
                              RESTRAINT KEY
                            </span>
                          )}
                        </span>
                        <strong className={isSecond ? 'text-amber-300' : 'text-slate-200'}>
                          {h.ratioPercent.toFixed(1)}% ({h.magnitudeA} A)
                        </strong>
                      </div>

                      {/* Progress Bar */}
                      <div className="w-full bg-[#0A0D15] rounded-full h-1.5 mt-1.5 overflow-hidden">
                        <div
                          className={`h-full rounded-full ${
                            isSecond ? 'bg-amber-400' : h.harmonic === 1 ? 'bg-blue-400' : 'bg-cyan-500'
                          }`}
                          style={{ width: `${Math.min(100, h.ratioPercent)}%` }}
                        />
                      </div>

                      <span className="text-[9px] text-slate-400 block mt-1">
                        {h.description}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* 3. 87T Harmonic Restraint Decision Card */}
            <div className={`p-3 rounded-2xl border space-y-2.5 transition-all ${
              inrush.is87TRestrained
                ? 'bg-emerald-950/40 border-emerald-500/60 text-emerald-200'
                : 'bg-red-950/40 border-red-500/60 text-red-200'
            }`}>
              <div className="flex justify-between items-center">
                <span className="font-black text-xs flex items-center gap-1.5">
                  {inrush.is87TRestrained ? <ShieldCheck className="w-4 h-4 text-emerald-400" /> : <AlertTriangle className="w-4 h-4 text-red-400" />}
                  <span>87T 2nd Harmonic Restraint:</span>
                </span>
                <span className={`text-[10px] font-black px-2 py-0.5 rounded border ${
                  inrush.is87TRestrained
                    ? 'bg-emerald-800 text-white border-emerald-400'
                    : 'bg-red-800 text-white border-red-400'
                }`}>
                  {inrush.relayStatus}
                </span>
              </div>

              {/* Threshold Slider */}
              <div className="space-y-1 bg-[#090C13]/60 p-2 rounded-xl border border-[#1E2538]">
                <div className="flex justify-between text-[10px] text-slate-300">
                  <span>87T 2nd Harmonic Restraint Setting:</span>
                  <strong className="text-cyan-300">{harmonicBlockThresholdPct}%</strong>
                </div>
                <input
                  type="range"
                  min={10}
                  max={25}
                  step={1}
                  value={harmonicBlockThresholdPct}
                  onChange={(e) => setHarmonicBlockThresholdPct(Number(e.target.value))}
                  className="w-full accent-cyan-400 cursor-pointer h-1.5 bg-[#1E2538] rounded-lg"
                />
                <div className="flex justify-between text-[8.5px] text-slate-500">
                  <span>10% (More sensitive block)</span>
                  <span>15% (IEEE Std)</span>
                  <span>25% (Permissive)</span>
                </div>
              </div>

              <p className="text-[10.5px] leading-relaxed">
                {inrush.relayStatusMessage}
              </p>
            </div>

          </div>
        )}

        {/* ========================================================================= */}
        {/* TAB 2: 87T DIFFERENTIAL ZONE & CT COMPENSATION */}
        {/* ========================================================================= */}
        {activeTab === 'differential' && (
          <div className="space-y-4">
            {/* Export Report Action */}
            <div className="flex items-center justify-between gap-2 p-2.5 rounded-2xl bg-[#090C13] border border-[#1E2538] shadow-md">
              <div>
                <span className="text-[11px] font-bold text-slate-200 block font-mono">
                  1-Page IEEE C37.91 Report
                </span>
                <span className="text-[9.5px] text-slate-400 font-sans">
                  Export 87T differential balance &amp; 2nd harmonic audit
                </span>
              </div>
              <ExportReportButton onGetReportData={getTransformerReportData} className="w-auto shrink-0" />
            </div>

            {/* Differential Equation & Criterion Banner */}
            <div className="p-3 rounded-2xl bg-[#090C13] border border-amber-500/50 space-y-2 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-black text-amber-300 flex items-center gap-1.5 text-xs">
                  <ShieldCheck className="w-4 h-4 text-amber-400" />
                  <span>87T Differential Protection Logic:</span>
                </span>
                <span className="text-[10px] px-2 py-0.5 rounded bg-amber-950 text-amber-300 font-bold border border-amber-800">
                  IEC 60255 / IEEE C37.91
                </span>
              </div>

              {/* Exact Formula Box */}
              <div className="p-2.5 rounded-xl bg-[#121724] border border-[#232E47] space-y-1.5">
                <div className="font-mono text-[11px] text-cyan-300 font-black">
                  Idiff = |I_HV - I_LV × turns_ratio|
                </div>
                <div className="text-[10px] text-slate-300 leading-relaxed font-semibold">
                  Criterion: If <span className="text-amber-300 font-bold">Idiff &gt; 20%</span> of In_HV <span className="text-rose-400 font-bold">â‡’ TRIP</span>, except if <span className="text-emerald-400 font-bold">2nd Harmonic &gt; 15%</span> (Inrush Block / Restraint).
                </div>
              </div>
            </div>

            {/* Live Measurements & Differential Math */}
            <div className="p-3 rounded-2xl bg-[#090C13] border border-[#1E2538] space-y-2.5">
              <span className="font-bold text-slate-300 flex items-center gap-1.5 text-xs">
                <Activity className="w-3.5 h-3.5 text-cyan-400" />
                <span>Live Differential Current Balance:</span>
              </span>

              {/* Quantitative values breakdown */}
              <div className="space-y-2 text-[10.5px]">
                <div className="flex justify-between p-2 rounded-xl bg-[#121622] border border-[#20293D]">
                  <span className="text-slate-400">Primary Current I_HV:</span>
                  <strong className="text-white font-bold">{protection.iHvPriA} A</strong>
                </div>
                <div className="flex justify-between p-2 rounded-xl bg-[#121622] border border-[#20293D]">
                  <span className="text-slate-400">Secondary Current I_LV:</span>
                  <strong className="text-white font-bold">{protection.iLvPriA} A</strong>
                </div>
                <div className="flex justify-between p-2 rounded-xl bg-[#121622] border border-[#20293D]">
                  <span className="text-slate-400">Turns Ratio (V_LV / V_HV):</span>
                  <strong className="text-purple-300 font-mono">{protection.turnsRatio} ({specs.vLvV}V / {specs.vHvKv * 1000}V)</strong>
                </div>
                <div className="flex justify-between p-2 rounded-xl bg-[#121622] border border-[#20293D]">
                  <span className="text-slate-400">Referred I_LV (I_LV × ratio):</span>
                  <strong className="text-cyan-300 font-bold">{protection.iLvReferredA} A</strong>
                </div>
              </div>

              {/* Differential vs Threshold Card */}
              <div className="grid grid-cols-2 gap-2 text-[11px] pt-1">
                <div className={`p-2.5 rounded-xl border ${
                  protection.isExceedingDiffThreshold
                    ? 'bg-rose-950/40 border-rose-500/70 text-rose-200'
                    : 'bg-[#121622] border-[#20293D] text-slate-200'
                }`}>
                  <span className="text-slate-400 text-[9.5px] block">Idiff = |I_HV - I_LV*ratio|:</span>
                  <strong className="text-amber-300 font-bold text-sm">{protection.iDiffA} A</strong>
                  <span className="text-[10px] block mt-0.5">
                    {protection.iDiffPct}% of In ({protection.isExceedingDiffThreshold ? '> 20% Trip Zone' : '≤ 20% Safe'})
                  </span>
                </div>
                <div className={`p-2.5 rounded-xl border ${
                  protection.is2ndHarmonicRestrained
                    ? 'bg-emerald-950/40 border-emerald-500/70 text-emerald-200'
                    : 'bg-[#121622] border-[#20293D] text-slate-200'
                }`}>
                  <span className="text-slate-400 text-[9.5px] block">2nd Harmonic (100 Hz):</span>
                  <strong className="text-emerald-300 font-bold text-sm">{protection.ratio2ndPercent}%</strong>
                  <span className="text-[10px] block mt-0.5">
                    {protection.is2ndHarmonicRestrained ? '> 15% (BLOCK TRIP)' : '≤ 15% (UNBLOCKED)'}
                  </span>
                </div>
              </div>

              {/* Vector Group Phase Compensation */}
              <div className="p-2.5 rounded-xl bg-[#141A28] border border-[#222C44] space-y-1 text-[10.5px]">
                <span className="font-bold text-purple-300 block">Dyn11 Digital Matrix Compensation:</span>
                <p className="text-slate-400 leading-relaxed text-[10px]">
                  Software phase shift of +30° is applied to LV CT currents to align with HV Delta phase angles. Zero-sequence currents are digitally subtracted to prevent false tripping on external earth faults.
                </p>
              </div>

              {/* Current CT Sizing Ratio */}
              <div className="pt-2 border-t border-[#1E2538] flex justify-between text-[10.5px] text-slate-300">
                <span>HV CT: <strong>{protection.ctPrimaryHv}/1A</strong></span>
                <span>LV CT: <strong>{protection.ctPrimaryLv}/1A</strong></span>
              </div>
            </div>

            {/* Trip Decision Status */}
            <div className={`p-3.5 rounded-2xl border space-y-2 ${
              protection.diffTrip
                ? 'bg-red-950/70 border-red-500 text-red-200 shadow-lg shadow-red-950/50'
                : protection.is2ndHarmonicRestrained && protection.isExceedingDiffThreshold
                ? 'bg-amber-950/70 border-amber-500 text-amber-200 shadow-lg shadow-amber-950/50'
                : 'bg-emerald-950/70 border-emerald-500 text-emerald-200'
            }`}>
              <div className="flex justify-between items-center text-xs font-bold">
                <span className="flex items-center gap-1.5">
                  {protection.diffTrip ? (
                    <Flame className="w-4 h-4 text-red-400" />
                  ) : protection.is2ndHarmonicRestrained && protection.isExceedingDiffThreshold ? (
                    <ShieldCheck className="w-4 h-4 text-amber-400" />
                  ) : (
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  )}
                  <span>87T Protection Decision:</span>
                </span>
                <span className="px-2.5 py-0.5 rounded font-black text-[11px] bg-black/60 border border-current">
                  {protection.diffTrip 
                    ? 'TRIP (INSTANTANEOUS)' 
                    : protection.is2ndHarmonicRestrained && protection.isExceedingDiffThreshold
                    ? 'BLOCKED (INRUSH RESTRAINED)'
                    : 'HOLD (NO TRIP)'}
                </span>
              </div>
              <p className="text-[10.5px] leading-relaxed">
                {protection.tripReason87T}
              </p>
            </div>

            {/* Quick Educational Callout */}
            <div className="p-3 rounded-2xl bg-[#090C13] border border-cyan-500/40 space-y-1.5 text-[10.5px]">
              <span className="font-bold text-cyan-300 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Why differential trips on fault but not inrush?</span>
              </span>
              <p className="text-slate-300 leading-relaxed text-[10px]">
                <strong className="text-white">Inrush has 2nd harmonic (&gt;15%)</strong> due to half-cycle core saturation, triggering the restraint block. Real internal faults produce pure fundamental symmetrical current without 2nd harmonic (<strong className="text-cyan-200">&lt;5%</strong>), allowing instantaneous trip!
              </p>
            </div>

          </div>
        )}

        {/* ========================================================================= */}
        {/* TAB 3: BUCHHOLZ RELAY DIAGNOSTICS & GAS SENSING */}
        {/* ========================================================================= */}
        {activeTab === 'buchholz' && (
          <div className="space-y-4">
            
            <div className="p-3 rounded-2xl bg-[#090C13] border border-[#1E2538] space-y-3">
              <div className="flex justify-between items-center">
                <span className="font-bold text-slate-300 flex items-center gap-1.5 text-xs">
                  <Activity className="w-3.5 h-3.5 text-blue-400" />
                  <span>Buchholz Relay (IEC 60076-22-1):</span>
                </span>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded border ${
                  protection.isBuchholzTrip ? 'bg-red-950 text-red-300 border-red-800' :
                  protection.isBuchholzAlarm ? 'bg-amber-950 text-amber-300 border-amber-800' :
                  'bg-blue-950 text-blue-300 border-blue-800'
                }`}>
                  {protection.isBuchholzTrip ? 'TRIP' : protection.isBuchholzAlarm ? 'ALARM' : 'NORMAL'}
                </span>
              </div>

              {/* Dual Mechanism Status */}
              <div className="space-y-2 text-[10.5px]">
                {/* 1. Upper Float (Gas Accumulation Alarm) */}
                <div className={`p-2.5 rounded-xl border ${
                  protection.isBuchholzAlarm ? 'bg-amber-950/50 border-amber-500 text-amber-200' : 'bg-[#121622] border-[#20293D] text-slate-300'
                }`}>
                  <div className="flex justify-between items-center font-bold">
                    <span>Upper Float (Slow Gas Alarm):</span>
                    <span>{protection.gasVolumeMl} ml / 150 ml</span>
                  </div>
                  <p className="text-[9.5px] text-slate-400 mt-1">
                    Detects slow gas bubbling from winding hot spots, partial discharge, or loose core laminations.
                  </p>
                </div>

                {/* 2. Lower Flap (Oil Surge Velocity Trip) */}
                <div className={`p-2.5 rounded-xl border ${
                  protection.isBuchholzTrip ? 'bg-red-950/50 border-red-500 text-red-200' : 'bg-[#121622] border-[#20293D] text-slate-300'
                }`}>
                  <div className="flex justify-between items-center font-bold">
                    <span>Lower Flap (Oil Surge Trip):</span>
                    <span>{protection.oilVelocityMs} m/s (Threshold: &gt;1.0 m/s)</span>
                  </div>
                  <p className="text-[9.5px] text-slate-400 mt-1">
                    Trips instantaneously (&lt;50ms) on high-speed oil blast caused by internal phase-to-phase arcing.
                  </p>
                </div>
              </div>

              {/* Status Message */}
              <div className="p-2.5 rounded-xl bg-[#141A28] border border-[#222C44] text-[10px] text-slate-300 leading-relaxed">
                {protection.buchholzMessage}
              </div>
            </div>

            {/* DGA Dissolved Gas Color Analysis Table */}
            <div className="p-3 rounded-2xl bg-[#090C13] border border-[#1E2538] space-y-2 text-[10px]">
              <span className="font-bold text-slate-300 block">Gas Color &amp; Fault Classification:</span>
              <div className="space-y-1.5 text-slate-400">
                <div className="flex justify-between border-b border-[#1E2538] pb-1">
                  <span className="text-slate-200">Colorless / Air:</span>
                  <span>Mechanical air ingress / air trapped</span>
                </div>
                <div className="flex justify-between border-b border-[#1E2538] pb-1">
                  <span className="text-amber-300">White / Greyish:</span>
                  <span>Paper / Pressboard insulation burning</span>
                </div>
                <div className="flex justify-between border-b border-[#1E2538] pb-1">
                  <span className="text-yellow-400">Yellowish:</span>
                  <span>Wood structures / spacers degradation</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-red-400">Black / Dark Grey:</span>
                  <span>Heavy electric arc &amp; oil carbonization</span>
                </div>
              </div>
            </div>

          </div>
        )}

        {/* ========================================================================= */}
        {/* TAB 4: IEC STANDARDS & ENGINEERING PRINCIPLES */}
        {/* ========================================================================= */}
        {activeTab === 'learn' && (
          <div className="space-y-3.5 text-[10.5px]">
            
            {/* Primary Core Question & Explanation */}
            <div className="p-3.5 rounded-2xl bg-linear-to-br from-[#121A2B] to-[#0A0E17] border-2 border-amber-500/80 shadow-xl shadow-amber-950/30 space-y-2.5">
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 rounded bg-amber-500 text-black font-black text-[10px]">
                  CORE IEC 60076 / 60255 INSIGHT
                </span>
              </div>
              <h3 className="font-black text-amber-300 text-xs leading-snug">
                "Why differential trips on fault but not inrush? Inrush has 2nd harmonic"
              </h3>
              <p className="text-slate-200 leading-relaxed">
                A transformer differential relay (87T) monitors the difference between incoming HV current and referred outgoing LV current: <code className="text-cyan-300 font-bold bg-[#1B243B] px-1 py-0.5 rounded">Idiff = |I_HV - I_LV × turns_ratio|</code>.
              </p>
              
              {/* Comparative Analysis Cards */}
              <div className="space-y-2 pt-1">
                {/* 1. Internal Fault Behavior */}
                <div className="p-2.5 rounded-xl bg-red-950/40 border border-red-500/50 text-red-200 space-y-1">
                  <strong className="text-red-300 font-bold flex items-center gap-1.5 text-[11px]">
                    <Flame className="w-3.5 h-3.5" />
                    <span>Internal Fault (Phase-Phase / Earth):</span>
                  </strong>
                  <p className="text-slate-300 text-[10px] leading-relaxed">
                    • Huge current enters HV winding with zero or reversed LV output â‡’ <strong className="text-red-300">Idiff &gt; 20%</strong>.<br />
                    • Short-circuit current is symmetrical AC at fundamental 50/60 Hz â‡’ <strong className="text-cyan-300">2nd Harmonic is minimal (&lt; 5%)</strong>.<br />
                    • Since 2nd harmonic &le; 15%, the restraint is inactive â‡’ <strong className="text-red-400 font-bold">INSTANTANEOUS 87T TRIP (&lt; 20ms)</strong>.
                  </p>
                </div>

                {/* 2. Inrush Current Behavior */}
                <div className="p-2.5 rounded-xl bg-emerald-950/40 border border-emerald-500/50 text-emerald-200 space-y-1">
                  <strong className="text-emerald-300 font-bold flex items-center gap-1.5 text-[11px]">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    <span>Transformer Energization Inrush:</span>
                  </strong>
                  <p className="text-slate-300 text-[10px] leading-relaxed">
                    • Inrush current flows only into HV (LV open) â‡’ <strong className="text-amber-300">Idiff &gt; 20%</strong> (often 800% to 1200% In).<br />
                    • Core magnetic saturation occurs <em>only in positive half-cycles</em> (half-wave rectification waveform).<br />
                    • Fourier decomposition proves this creates massive <strong className="text-emerald-300">2nd Harmonic (100 Hz = 20% to 65% of fundamental)</strong>.<br />
                    • Relay detects <strong className="text-emerald-300">2nd harmonic &gt; 15%</strong> â‡’ <strong className="text-emerald-400 font-bold">TRIP IS BLOCKED (Restrained)</strong>, preventing nuisance blackouts.
                  </p>
                </div>
              </div>
            </div>

            {/* Core Principle 2: Dyn11 Vector Group */}
            <div className="p-3 rounded-2xl bg-[#090C13] border border-[#1E2538] space-y-2">
              <span className="font-black text-purple-300 text-xs flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5" />
                <span>Why Dyn11 is Global Standard:</span>
              </span>
              <ul className="list-disc list-inside space-y-1 text-slate-300">
                <li><strong>Delta Primary ($\Delta$)</strong>: Circulates and traps 3rd harmonic magnetizing currents, keeping system voltage pure sinusoidal.</li>
                <li><strong>Star Secondary ($Y_n$)</strong>: Supplies 400V 3-phase and 230V single-phase with solidly grounded neutral for consumer safety.</li>
                <li><strong>+30° Shift</strong>: LV voltage leads HV by 30° (11 o'clock).</li>
              </ul>
            </div>

            {/* Core Principle 3: Buchholz Relay Placement */}
            <div className="p-3 rounded-2xl bg-[#090C13] border border-[#1E2538] space-y-2">
              <span className="font-black text-cyan-300 text-xs flex items-center gap-1.5">
                <Activity className="w-3.5 h-3.5" />
                <span>Buchholz 2°-4° Pipe Slope:</span>
              </span>
              <p className="text-slate-300 leading-relaxed">
                The Buchholz relay is mounted in the connecting pipe inclined at 2° to 4° towards the conservator. This guarantees that all rising gas bubbles naturally migrate upward through the relay chamber to trigger the alarm float before damage escalates.
              </p>
            </div>

          </div>
        )}

      </div>
    </div>
  );
}

