/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo } from 'react';
import { useTransformerStore } from '../../store/useTransformerStore.js';
import LabCompactFooter from '../layout/LabCompactFooter.jsx';
import { 
  VECTOR_GROUPS, 
  STANDARD_MVA_RATINGS,
  STANDARD_HV_VOLTAGES,
  STANDARD_LV_VOLTAGES
} from '../../core/physics/transformer.js';
import { 
  Zap, 
  Activity, 
  Sliders, 
  ShieldCheck, 
  RotateCcw, 
  Play, 
  Pause, 
  Flame, 
  Layers, 
  AlertTriangle,
  Info,
  Clock,
  Sparkles,
  CheckCircle2,
  XCircle,
  HelpCircle
} from 'lucide-react';

export default function TransformerLeftPanel() {
  const mva = useTransformerStore((s) => s.mva);
  const setMva = useTransformerStore((s) => s.setMva);
  const percentZ = useTransformerStore((s) => s.percentZ);
  const setPercentZ = useTransformerStore((s) => s.setPercentZ);
  const vectorGroup = useTransformerStore((s) => s.vectorGroup);
  const setVectorGroup = useTransformerStore((s) => s.setVectorGroup);
  const inrushMultiplier = useTransformerStore((s) => s.inrushMultiplier);
  const setInrushMultiplier = useTransformerStore((s) => s.setInrushMultiplier);
  const switchingAngleDeg = useTransformerStore((s) => s.switchingAngleDeg);
  const setSwitchingAngleDeg = useTransformerStore((s) => s.setSwitchingAngleDeg);
  const remanenceRatio = useTransformerStore((s) => s.remanenceRatio);
  const setRemanenceRatio = useTransformerStore((s) => s.setRemanenceRatio);
  const vHvKv = useTransformerStore((s) => s.vHvKv);
  const setVoltageHV = useTransformerStore((s) => s.setVoltageHV);
  const vLvV = useTransformerStore((s) => s.vLvV);
  const setVoltageLV = useTransformerStore((s) => s.setVoltageLV);
  const faultMode = useTransformerStore((s) => s.faultMode);
  const setFaultMode = useTransformerStore((s) => s.setFaultMode);
  const isPlaying = useTransformerStore((s) => s.isPlaying);
  const setIsPlaying = useTransformerStore((s) => s.setIsPlaying);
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
    faultMode
  ]);

  const { specs, inrush, protection } = result;

  const mvaPresets = [0.1, 0.4, 0.63, 1.0, 1.6, 2.5];
  const zPresets = [4.0, 4.5, 5.0, 5.5, 6.0];
  const inrushPresets = [8, 9, 10, 11, 12];

  return (
    <div className="w-full lg:w-80 xl:w-96 flex flex-col h-full bg-[#0D111A] text-slate-200 border-r border-[#1E2538] shrink-0 select-none">
      
      {/* Header */}
      <div className="p-3.5 border-b border-[#1E2538] flex items-center justify-between bg-[#111624]">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-linear-to-tr from-amber-600 to-indigo-600 flex items-center justify-center shadow-md shadow-amber-950/40 text-white">
            <Zap className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-sm font-black tracking-tight text-white font-mono flex items-center gap-1.5">
              <span>Transformer Lab</span>
              <span className="text-[9px] px-1.5 py-0.2 rounded bg-amber-950 text-amber-300 font-bold border border-amber-800">
                IEC 60076
              </span>
            </h2>
            <p className="text-[10.5px] text-slate-400 font-mono">
              Rating, %Z, Dyn11 &amp; Inrush Waveform
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            setMva(1.0);
            setPercentZ(5.0);
            setVectorGroup('Dyn11');
            setInrushMultiplier(10);
            setSwitchingAngleDeg(0);
            setRemanenceRatio(0.5);
            setFaultMode('inrush');
          }}
          className="p-1.5 rounded-lg bg-[#182032] hover:bg-[#202B44] text-slate-400 hover:text-slate-200 transition-all border border-[#222C44]"
          title="Reset to Default Specs (1.0 MVA, 5% Z, Dyn11, 10x Inrush)"
        >
          <RotateCcw className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Control Body */}
      <div className="flex-1 overflow-y-auto p-3.5 space-y-4 font-mono text-xs">

        {/* ========================================================================= */}
        {/* 1. TRANSFORMER MVA RATING (0.1 to 2.5 MVA) */}
        {/* ========================================================================= */}
        <div className="p-3 rounded-2xl bg-[#090C13] border border-[#1E2538] space-y-2">
          <div className="flex justify-between items-center">
            <span className="font-bold text-slate-300 flex items-center gap-1.5 text-xs">
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              <span>Rated Capacity (MVA):</span>
            </span>
            <span className="text-xs font-black text-amber-300 bg-amber-950/80 px-2 py-0.5 rounded border border-amber-800">
              {mva} MVA ({specs.kVa} kVA)
            </span>
          </div>

          {/* Quick Presets */}
          <div className="grid grid-cols-6 gap-1">
            {mvaPresets.map((val) => (
              <button
                key={val}
                type="button"
                onClick={() => setMva(val)}
                className={`py-1 rounded-lg border font-bold text-center text-[10.5px] transition-all cursor-pointer ${
                  mva === val
                    ? 'bg-amber-600 text-white border-amber-400 shadow-sm'
                    : 'bg-[#141A28] text-slate-400 border-[#222C44] hover:text-slate-200'
                }`}
              >
                {val}M
              </button>
            ))}
          </div>

          {/* Continuous Slider (0.1 to 2.5 MVA) */}
          <div className="space-y-1 pt-1">
            <input
              type="range"
              min={0.1}
              max={2.5}
              step={0.05}
              value={mva}
              onChange={(e) => setMva(Number(e.target.value))}
              className="w-full accent-amber-500 cursor-pointer h-1.5 bg-[#1E2538] rounded-lg"
            />
            <div className="flex justify-between text-[9.5px] text-slate-500">
              <span>0.1 MVA (100 kVA)</span>
              <span>1.0 MVA</span>
              <span>2.5 MVA (2500 kVA)</span>
            </div>
          </div>

          {/* Live Full Load Currents */}
          <div className="pt-2 border-t border-[#1E2538] grid grid-cols-2 gap-2 text-[10.5px]">
            <div className="p-1.5 rounded-xl bg-[#121622] border border-[#20293D]">
              <span className="text-slate-400 block text-[9.5px]">HV FLC ({vHvKv} kV):</span>
              <strong className="text-cyan-300 font-bold">{specs.iFullLoadHvA} A</strong>
            </div>
            <div className="p-1.5 rounded-xl bg-[#121622] border border-[#20293D]">
              <span className="text-slate-400 block text-[9.5px]">LV FLC ({vLvV} V):</span>
              <strong className="text-emerald-300 font-bold">{specs.iFullLoadLvA} A</strong>
            </div>
          </div>
        </div>

        {/* ========================================================================= */}
        {/* 2. IMPEDANCE %Z (4% to 6%) */}
        {/* ========================================================================= */}
        <div className="p-3 rounded-2xl bg-[#090C13] border border-[#1E2538] space-y-2">
          <div className="flex justify-between items-center">
            <span className="font-bold text-slate-300 flex items-center gap-1.5 text-xs">
              <Sliders className="w-3.5 h-3.5 text-cyan-400" />
              <span>Impedance (%Z):</span>
            </span>
            <span className="text-xs font-black text-cyan-300 bg-cyan-950/80 px-2 py-0.5 rounded border border-cyan-800">
              {percentZ.toFixed(1)} %
            </span>
          </div>

          {/* Quick Presets */}
          <div className="grid grid-cols-5 gap-1">
            {zPresets.map((val) => (
              <button
                key={val}
                type="button"
                onClick={() => setPercentZ(val)}
                className={`py-1 rounded-lg border font-bold text-center text-[10.5px] transition-all cursor-pointer ${
                  percentZ === val
                    ? 'bg-cyan-600 text-white border-cyan-400 shadow-sm'
                    : 'bg-[#141A28] text-slate-400 border-[#222C44] hover:text-slate-200'
                }`}
              >
                {val.toFixed(1)}%
              </button>
            ))}
          </div>

          <div className="space-y-1 pt-1">
            <input
              type="range"
              min={4.0}
              max={6.0}
              step={0.1}
              value={percentZ}
              onChange={(e) => setPercentZ(Number(e.target.value))}
              className="w-full accent-cyan-500 cursor-pointer h-1.5 bg-[#1E2538] rounded-lg"
            />
            <div className="flex justify-between text-[9.5px] text-slate-500">
              <span>4.0% (Standard)</span>
              <span>5.0% (Typical)</span>
              <span>6.0% (High Isc limitation)</span>
            </div>
          </div>

          <div className="pt-2 border-t border-[#1E2538] flex justify-between text-[10.5px] text-slate-300">
            <span>LV Short-Circuit (Isc):</span>
            <strong className="text-amber-300">{specs.iScLvKa} kA ({specs.sShortCircuitMva} MVA)</strong>
          </div>
        </div>

        {/* ========================================================================= */}
        {/* 3. VECTOR GROUP (Dyn11 FEATURED) */}
        {/* ========================================================================= */}
        <div className="p-3 rounded-2xl bg-[#090C13] border border-[#1E2538] space-y-2">
          <div className="flex justify-between items-center">
            <span className="font-bold text-slate-300 flex items-center gap-1.5 text-xs">
              <Layers className="w-3.5 h-3.5 text-purple-400" />
              <span>Vector Group (IEC 60076):</span>
            </span>
            <span className="text-xs font-black text-purple-300 bg-purple-950/80 px-2 py-0.5 rounded border border-purple-800">
              {specs.vectorGroup.id} (+30Â° Lead)
            </span>
          </div>

          <div className="grid grid-cols-2 gap-1.5">
            {Object.values(VECTOR_GROUPS).map((vg) => {
              const isSelected = vectorGroup === vg.id;
              const isMain = vg.id === 'Dyn11';
              return (
                <button
                  key={vg.id}
                  type="button"
                  onClick={() => setVectorGroup(vg.id)}
                  className={`p-2 rounded-xl border text-left transition-all cursor-pointer relative ${
                    isSelected
                      ? 'bg-purple-950/80 border-purple-500 text-white shadow-md shadow-purple-950/50'
                      : 'bg-[#141A28] border-[#222C44] text-slate-400 hover:text-slate-200'
                  } ${isMain ? 'col-span-2 ring-1 ring-amber-500/40' : ''}`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-black text-xs text-slate-100 flex items-center gap-1">
                      <span>{vg.id}</span>
                      {isMain && (
                        <span className="text-[9px] px-1 py-0.2 bg-amber-600 text-white font-bold rounded">
                          Standard
                        </span>
                      )}
                    </span>
                    <span className="text-[10px] text-purple-300 font-bold">
                      {vg.clock === 0 ? '0Â° (12 o\'clock)' : vg.clock === 11 ? '+30Â° (11 o\'clock)' : '-150Â° (5 o\'clock)'}
                    </span>
                  </div>
                  <div className="text-[9.5px] text-slate-400 mt-1 line-clamp-1">
                    Pri: {vg.primary} | Sec: {vg.secondary}
                  </div>
                </button>
              );
            })}
          </div>

          <p className="text-[10px] text-slate-400 leading-relaxed pt-1">
            <strong>Dyn11</strong>: Delta HV blocks triplen (3rd) harmonics; Star LV provides grounded neutral for distribution. LV phase leads HV phase by 30Â° (+30Â°).
          </p>
        </div>

        {/* ========================================================================= */}
        {/* 4. MAGNETIZING INRUSH TOGGLE (8x - 12x In) */}
        {/* ========================================================================= */}
        <div className="p-3 rounded-2xl bg-[#090C13] border border-[#1E2538] space-y-2.5">
          <div className="flex justify-between items-center">
            <span className="font-bold text-slate-300 flex items-center gap-1.5 text-xs">
              <Flame className="w-3.5 h-3.5 text-rose-400" />
              <span>Inrush Current Multiplier:</span>
            </span>
            <span className="text-xs font-black text-rose-300 bg-rose-950/80 px-2 py-0.5 rounded border border-rose-800">
              {inrushMultiplier}x In ({inrush.iInrushPeakA} A)
            </span>
          </div>

          {/* 8x - 12x Inrush Toggle Buttons */}
          <div className="grid grid-cols-5 gap-1">
            {inrushPresets.map((val) => (
              <button
                key={val}
                type="button"
                onClick={() => setInrushMultiplier(val)}
                className={`py-1.5 rounded-lg border font-black text-center text-xs transition-all cursor-pointer ${
                  inrushMultiplier === val
                    ? 'bg-rose-600 text-white border-rose-400 shadow-md shadow-rose-950/50'
                    : 'bg-[#141A28] text-slate-400 border-[#222C44] hover:text-slate-200'
                }`}
              >
                {val}x
              </button>
            ))}
          </div>

          {/* Inrush Parameters (Switching Angle & Remanence) */}
          <div className="grid grid-cols-2 gap-2 pt-1">
            <div className="space-y-1">
              <label className="text-[10px] text-slate-400 flex justify-between">
                <span>Switching Î¸sw:</span>
                <span className="text-amber-400 font-bold">{switchingAngleDeg}Â°</span>
              </label>
              <input
                type="range"
                min={0}
                max={90}
                step={5}
                value={switchingAngleDeg}
                onChange={(e) => setSwitchingAngleDeg(Number(e.target.value))}
                className="w-full accent-amber-500 cursor-pointer h-1.5 bg-[#1E2538] rounded-lg"
              />
              <span className="text-[8.5px] text-slate-500 block">0Â° = Worst (Zero Crossing)</span>
            </div>

            <div className="space-y-1">
              <label className="text-[10px] text-slate-400 flex justify-between">
                <span>Remanence Î¦r:</span>
                <span className="text-cyan-400 font-bold">{(remanenceRatio * 100).toFixed(0)}%</span>
              </label>
              <input
                type="range"
                min={0}
                max={0.8}
                step={0.1}
                value={remanenceRatio}
                onChange={(e) => setRemanenceRatio(Number(e.target.value))}
                className="w-full accent-cyan-500 cursor-pointer h-1.5 bg-[#1E2538] rounded-lg"
              />
              <span className="text-[8.5px] text-slate-500 block">Residual Core Flux</span>
            </div>
          </div>
        </div>

        {/* ========================================================================= */}
        {/* 5. FAULT & SCENARIO INJECTION */}
        {/* ========================================================================= */}
        <div className="p-3 rounded-2xl bg-[#090C13] border border-[#1E2538] space-y-2">
          <span className="font-bold text-slate-300 flex items-center gap-1.5 text-xs">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
            <span>Test Fault &amp; Protection Injection:</span>
          </span>

          <div className="grid grid-cols-1 gap-1.5 text-[11px]">
            {[
              { id: 'inrush', label: 'âš¡ Transformer Energization (Inrush + 2nd Harmonic Restraint)', color: 'text-amber-300' },
              { id: 'internal_fault', label: 'ðŸ”¥ Internal Tank Short-Circuit (87T Instantaneous Trip)', color: 'text-rose-400' },
              { id: 'through_fault', label: 'ðŸ›¡ï¸ External Through Fault (87T Dual-Slope Restrained)', color: 'text-cyan-300' },
              { id: 'incipient_gas', label: 'âš ï¸ Buchholz Gas Accumulation Alarm (Partial Discharge)', color: 'text-amber-400' },
              { id: 'heavy_arc_surge', label: 'ðŸ’¥ Buchholz Oil Surge Trip (High Energy Arc Flash)', color: 'text-red-400' }
            ].map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setFaultMode(s.id)}
                className={`p-2 rounded-xl border text-left font-bold transition-all cursor-pointer ${
                  faultMode === s.id
                    ? 'bg-[#1E273E] border-blue-400 text-white shadow-sm'
                    : 'bg-[#141A28] border-[#222C44] text-slate-400 hover:text-slate-200'
                }`}
              >
                <div className={s.color}>{s.label}</div>
              </button>
            ))}
          </div>
        </div>

        {/* ========================================================================= */}
        {/* 6. VOLTAGE CONFIGURATION */}
        {/* ========================================================================= */}
        <div className="p-3 rounded-2xl bg-[#090C13] border border-[#1E2538] space-y-2 text-xs">
          <span className="font-bold text-slate-300 text-xs">Voltage Level Configuration:</span>
          <div className="grid grid-cols-2 gap-2 text-[11px]">
            <div className="space-y-1">
              <label className="text-[10px] text-slate-400">Primary HV:</label>
              <select
                value={vHvKv}
                onChange={(e) => setVoltageHV(Number(e.target.value))}
                className="w-full bg-[#141A28] border border-[#222C44] rounded-lg p-1.5 text-slate-200 text-xs focus:outline-none focus:border-blue-500"
              >
                {STANDARD_HV_VOLTAGES.map((v) => (
                  <option key={v.value} value={v.value}>
                    {v.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-[10px] text-slate-400">Secondary LV:</label>
              <select
                value={vLvV}
                onChange={(e) => setVoltageLV(Number(e.target.value))}
                className="w-full bg-[#141A28] border border-[#222C44] rounded-lg p-1.5 text-slate-200 text-xs focus:outline-none focus:border-blue-500"
              >
                {STANDARD_LV_VOLTAGES.map((v) => (
                  <option key={v.value} value={v.value}>
                    {v.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
        <LabCompactFooter />
      </div>
    </div>
  );
}

