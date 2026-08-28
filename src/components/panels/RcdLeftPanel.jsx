/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { useRcdStore } from '../../store/useRcdStore.js';
import WhyButton from '../ui/WhyButton.jsx';
import LabCompactFooter from '../layout/LabCompactFooter.jsx';
import { 
  RCD_TYPES, 
  RCD_RATINGS_IN, 
  RCD_SENSITIVITIES, 
  FAULT_WAVEFORMS 
} from '../../core/rcd/rcdPhysics.js';
import { 
  Zap, 
  ShieldAlert, 
  RotateCcw, 
  Activity, 
  Sparkles, 
  Sliders, 
  AlertTriangle, 
  CheckCircle2, 
  Layers, 
  Info,
  Flame,
  Radio,
  Power
} from 'lucide-react';

export default function RcdLeftPanel() {
  const rcdType = useRcdStore((s) => s.rcdType);
  const setRcdType = useRcdStore((s) => s.setRcdType);
  const ratingIn = useRcdStore((s) => s.ratingIn);
  const setRatingIn = useRcdStore((s) => s.setRatingIn);
  const sensitivityMa = useRcdStore((s) => s.sensitivityMa);
  const setSensitivityMa = useRcdStore((s) => s.setSensitivityMa);
  const leakageCurrentMa = useRcdStore((s) => s.leakageCurrentMa);
  const setLeakageCurrentMa = useRcdStore((s) => s.setLeakageCurrentMa);
  const leakageWaveform = useRcdStore((s) => s.leakageWaveform);
  const setLeakageWaveform = useRcdStore((s) => s.setLeakageWaveform);
  const rcdState = useRcdStore((s) => s.rcdState);
  const isInjecting = useRcdStore((s) => s.isInjecting);
  const injectLeakage = useRcdStore((s) => s.injectLeakage);
  const pressTestButton = useRcdStore((s) => s.pressTestButton);
  const resetRcd = useRcdStore((s) => s.resetRcd);
  const loadPreset = useRcdStore((s) => s.loadPreset);

  const isTripped = rcdState === 'TRIPPED' || rcdState === 'TEST_TRIP';
  const activeTypeInfo = RCD_TYPES[rcdType] || RCD_TYPES.A;

  // Contractor / Educational test presets
  const presets = [
    {
      title: 'Accidental Contact (30mA)',
      desc: '230V human body touch (1000Ω). 30mA RCD trips in ~24ms.',
      preset: { rcdType: 'A', ratingIn: 40, sensitivityMa: 30, leakageCurrentMa: 230, leakageWaveform: 'ac' }
    },
    {
      title: 'Type AC Blinding Failure',
      desc: 'EV/Solar 60mA DC leakage. Type AC fails to trip!',
      preset: { rcdType: 'AC', ratingIn: 40, sensitivityMa: 30, leakageCurrentMa: 60, leakageWaveform: 'smooth_dc' }
    },
    {
      title: 'Type B Solar/EV Trip',
      desc: 'Type B detects smooth pure DC residual current.',
      preset: { rcdType: 'B', ratingIn: 40, sensitivityMa: 30, leakageCurrentMa: 60, leakageWaveform: 'smooth_dc' }
    },
    {
      title: 'Sub-Threshold Standing Leakage',
      desc: '12mA leakage (< 50% of 30mA). Guaranteed NO nuisance trip.',
      preset: { rcdType: 'A', ratingIn: 40, sensitivityMa: 30, leakageCurrentMa: 12, leakageWaveform: 'ac' }
    }
  ];

  return (
    <div className="h-full bg-[#0E111A] border-r border-[#1E2538] flex flex-col justify-between overflow-y-auto p-4 space-y-4 select-none scrollbar-thin">
      
      {/* 1. TOP HEADER & RCD TYPE BADGE */}
      <div className="space-y-3">
        <div className="flex items-center justify-between pb-2 border-b border-[#1E2538]">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-emerald-600 to-teal-500 flex items-center justify-center shadow-lg shadow-emerald-950/60">
              <Zap className="w-4 h-4 text-white" />
            </div>
            <div>
              <h2 className="text-xs font-black text-white uppercase tracking-wider">
                RCD Configuration
              </h2>
              <span className="text-[10px] font-mono text-slate-400">
                IEC 61008-1 / IEC 62423
              </span>
            </div>
          </div>

          <div className="flex items-center gap-1.5 font-mono text-[10px]">
            <span className={`w-2 h-2 rounded-full ${isTripped ? 'bg-red-500 animate-ping' : 'bg-emerald-400'}`} />
            <span className={isTripped ? 'text-red-400 font-bold' : 'text-emerald-400 font-bold'}>
              {rcdState === 'TEST_TRIP' ? 'TEST TRIPPED' : isTripped ? 'TRIPPED (0)' : 'CLOSED (I)'}
            </span>
          </div>
        </div>

        {/* 2. RCD TYPE CHIPS (AC / A / F / B) */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-xs font-extrabold text-slate-200 uppercase tracking-wide flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5 text-emerald-400" />
              <span>RCD Type Selection</span>
              <WhyButton topic="mcbPoles" />
            </label>
            <span className="text-[10px] font-mono text-slate-400">
              {activeTypeInfo.standard}
            </span>
          </div>

          <div className="grid grid-cols-4 gap-1.5">
            {Object.keys(RCD_TYPES).map((typeKey) => {
              const item = RCD_TYPES[typeKey];
              const isSelected = rcdType === typeKey;
              return (
                <button
                  key={typeKey}
                  type="button"
                  onClick={() => setRcdType(typeKey)}
                  className={`min-h-[48px] p-2 rounded-xl font-mono text-center flex flex-col items-center justify-center transition-all cursor-pointer border ${
                    isSelected
                      ? 'bg-gradient-to-b from-[#1C2538] to-[#141C2C] border-emerald-400 text-emerald-300 font-bold shadow-lg ring-1 ring-emerald-500/50'
                      : 'bg-[#121622] hover:bg-[#181D2C] border-[#1E2538] text-slate-300'
                  }`}
                >
                  <span className="text-xs font-black">Type {item.id}</span>
                  <span className="text-[10px] opacity-80">{item.symbol}</span>
                </button>
              );
            })}
          </div>

          {/* Active Type Description Pill */}
          <div className="p-2.5 rounded-xl bg-[#090C13] border border-[#1E2538] text-[11px] text-slate-300 leading-snug space-y-1">
            <div className="flex items-center justify-between font-bold text-emerald-400">
              <span>{activeTypeInfo.name} — {activeTypeInfo.label}</span>
            </div>
            <p className="text-slate-400 text-[10px]">{activeTypeInfo.description}</p>
          </div>
        </div>

        {/* 3. RATED CURRENT (In) & SENSITIVITY (IΔn) */}
        <div className="space-y-3 pt-1">
          {/* Rating (25A / 40A / 63A) */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-300 flex items-center justify-between">
              <span>Rated Operational Current (In)</span>
              <span className="font-mono text-[10px] text-slate-400">Thermal frame</span>
            </label>
            <div className="grid grid-cols-3 gap-2">
              {RCD_RATINGS_IN.map((rating) => {
                const isSelected = ratingIn === rating;
                return (
                  <button
                    key={rating}
                    type="button"
                    onClick={() => setRatingIn(rating)}
                    className={`min-h-[44px] rounded-xl font-mono text-xs font-bold transition-all cursor-pointer border ${
                      isSelected
                        ? 'bg-blue-600/30 border-blue-400 text-blue-200 ring-1 ring-blue-500/40'
                        : 'bg-[#121622] hover:bg-[#181D2C] border-[#1E2538] text-slate-400'
                    }`}
                  >
                    {rating} A
                  </button>
                );
              })}
            </div>
          </div>

          {/* Sensitivity IΔn (30mA / 100mA / 300mA) */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                <ShieldAlert className="w-3.5 h-3.5 text-amber-400" />
                <span>Sensitivity (IΔn Rated Residual)</span>
                <WhyButton topic="rcdSensitivity" />
              </label>
              <span className="text-[10px] font-mono text-emerald-400 font-bold">
                {sensitivityMa === 30 ? 'Life Safety' : sensitivityMa === 100 ? 'Equipment' : 'Fire Protect'}
              </span>
            </div>

            <div className="grid grid-cols-3 gap-2">
              {RCD_SENSITIVITIES.map((s) => {
                const isSelected = sensitivityMa === s.valueMa;
                return (
                  <button
                    key={s.valueMa}
                    type="button"
                    onClick={() => setSensitivityMa(s.valueMa)}
                    className={`min-h-[50px] p-1.5 rounded-xl font-mono text-center flex flex-col items-center justify-center transition-all cursor-pointer border ${
                      isSelected
                        ? 'bg-gradient-to-b from-emerald-950/90 to-teal-950/80 border-emerald-400 text-emerald-300 font-bold shadow-md ring-1 ring-emerald-400/40'
                        : 'bg-[#121622] hover:bg-[#181D2C] border-[#1E2538] text-slate-400'
                    }`}
                  >
                    <span className="text-xs font-black">{s.label}</span>
                    <span className="text-[9px] opacity-75">{s.valueMa === 30 ? 'Shock ≤40ms' : s.valueMa === 100 ? 'Feeder' : 'Fire'}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* 4. LEAKAGE CURRENT SLIDER (0 - 500 mA) WITH VALUE BUBBLE */}
        <div className="p-3.5 rounded-2xl bg-[#090C13] border border-[#1E2538] space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <Activity className="w-4 h-4 text-red-400" />
              <label htmlFor="leakage-slider" className="text-xs font-black text-slate-100 uppercase tracking-wide flex items-center gap-1.5">
                <span>Fault Leakage Current (Id)</span>
                <WhyButton topic="faultCurrent" />
              </label>
            </div>
            
            {/* Live Value Bubble */}
            <div className={`px-2.5 py-1 rounded-xl font-mono text-xs font-black border shadow-inner ${
              leakageCurrentMa >= sensitivityMa
                ? 'bg-red-950 text-red-300 border-red-500 animate-pulse'
                : leakageCurrentMa > 0
                ? 'bg-amber-950 text-amber-300 border-amber-600'
                : 'bg-[#121622] text-slate-400 border-[#1E2538]'
            }`}>
              {leakageCurrentMa} mA
            </div>
          </div>

          {/* Touch Slider */}
          <div className="relative pt-1">
            <input
              id="leakage-slider"
              type="range"
              min="0"
              max="500"
              step="5"
              value={leakageCurrentMa}
              onChange={(e) => setLeakageCurrentMa(e.target.value)}
              className="w-full h-3 bg-[#181D2C] rounded-lg appearance-none cursor-pointer accent-red-500 hover:accent-red-400 min-h-[44px]"
            />
            <div className="flex items-center justify-between text-[10px] font-mono text-slate-400 mt-1">
              <span>0 mA</span>
              <span className="text-emerald-400 font-bold">30mA (Limit)</span>
              <span className="text-amber-400">100mA</span>
              <span className="text-red-400">300mA</span>
              <span>500 mA</span>
            </div>
          </div>

          {/* Leakage Waveform Selector */}
          <div className="space-y-1 pt-1 border-t border-[#1E2538]/60">
            <div className="flex items-center justify-between text-[11px] font-bold text-slate-300">
              <span>Fault Current Waveform</span>
              <span className="text-[9px] font-mono text-slate-400">Tests Type response</span>
            </div>

            <div className="grid grid-cols-2 gap-1.5">
              {Object.keys(FAULT_WAVEFORMS).map((wfKey) => {
                const wf = FAULT_WAVEFORMS[wfKey];
                const isSelected = leakageWaveform === wfKey;
                const isCompatible = wf.typeCompatibility.includes(rcdType);
                return (
                  <button
                    key={wfKey}
                    type="button"
                    onClick={() => setLeakageWaveform(wfKey)}
                    className={`min-h-[44px] p-2 rounded-xl text-left flex flex-col justify-between transition-all cursor-pointer border ${
                      isSelected
                        ? isCompatible
                          ? 'bg-emerald-950/80 border-emerald-500 text-emerald-200 ring-1 ring-emerald-500/50 font-bold'
                          : 'bg-red-950/80 border-red-500 text-red-200 ring-1 ring-red-500/50 font-bold'
                        : 'bg-[#121622] hover:bg-[#181D2C] border-[#1E2538] text-slate-400'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-mono font-bold truncate">{wf.label}</span>
                      <span className={`w-2 h-2 rounded-full ${isCompatible ? 'bg-emerald-400' : 'bg-red-500'}`} />
                    </div>
                    <span className="text-[9px] opacity-75 truncate">
                      {isCompatible ? 'Detected by Type ' + rcdType : 'BLINDS Type ' + rcdType + '!'}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* 5. HERO BUTTON: INJECT LEAKAGE */}
        <div className="space-y-2 pt-1">
          <button
            type="button"
            onClick={() => injectLeakage()}
            disabled={isInjecting}
            className={`w-full min-h-[54px] rounded-2xl font-black text-sm uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer shadow-xl transition-all active:scale-95 ${
              isInjecting
                ? 'bg-amber-600 text-white animate-pulse'
                : 'bg-gradient-to-r from-red-600 via-rose-600 to-red-700 hover:from-red-500 hover:to-rose-600 text-white shadow-red-950/80 border border-red-400/50'
            }`}
          >
            <Zap className="w-5 h-5 text-yellow-300 fill-yellow-300 animate-bounce" />
            <span>{isInjecting ? 'Injecting Current...' : 'INJECT LEAKAGE'}</span>
          </button>

          {/* Test Button "T" & Reset Lever Row */}
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={pressTestButton}
              className="min-h-[44px] px-3 py-2 rounded-xl bg-[#1a2133] hover:bg-[#242e47] border border-[#2B354F] text-slate-200 font-mono text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer active:scale-95 transition-all"
              title="Simulates pressing the physical 'T' test resistor button"
            >
              <Radio className="w-4 h-4 text-cyan-400" />
              <span>TEST BUTTON "T"</span>
            </button>

            <button
              type="button"
              onClick={resetRcd}
              className={`min-h-[44px] px-3 py-2 rounded-xl border font-mono text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer active:scale-95 transition-all ${
                isTripped
                  ? 'bg-emerald-600 hover:bg-emerald-500 border-emerald-400 text-white shadow-lg animate-pulse'
                  : 'bg-[#121622] hover:bg-[#181D2C] border-[#1E2538] text-slate-400'
              }`}
            >
              <RotateCcw className="w-4 h-4 text-emerald-300" />
              <span>RESET LEVER (I)</span>
            </button>
          </div>
        </div>

        {/* 6. CONTRACTOR & APPRENTICE TEST PRESETS */}
        <div className="p-3 rounded-2xl bg-[#090C13] border border-[#1E2538] space-y-2">
          <div className="flex items-center justify-between text-xs font-bold text-slate-300">
            <span className="flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
              Contractor Real-World Scenarios
            </span>
            <span className="text-[9px] font-mono text-slate-400">Click to inject</span>
          </div>

          <div className="grid grid-cols-1 gap-1.5">
            {presets.map((item, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => loadPreset(item.preset)}
                className="p-2.5 rounded-xl bg-[#121622] hover:bg-[#1b2234] border border-[#1E2538] hover:border-cyan-500/50 text-left transition-all cursor-pointer flex flex-col gap-0.5 group active:scale-95"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-100 group-hover:text-cyan-300 font-mono">
                    {item.title}
                  </span>
                  <span className="text-[10px] font-mono font-bold text-cyan-400">
                    {item.preset.leakageCurrentMa}mA
                  </span>
                </div>
                <span className="text-[10px] text-slate-400 line-clamp-1">{item.desc}</span>
              </button>
            ))}
          </div>
        </div>

      </div>

      {/* FOOTER INFO */}
      <div className="pt-2 border-t border-[#1E2538] flex items-center justify-between text-[10px] font-mono text-slate-400">
        <span>IEC 61008-1 / EN 61008</span>
        <span className="text-emerald-400 font-bold">Touch-Safe Engine</span>
      </div>
      <LabCompactFooter />
    </div>
  );
}
