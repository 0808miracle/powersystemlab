/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { useShortCircuitStore, SHORT_CIRCUIT_PRESETS } from '../../store/useShortCircuitStore.js';
import { useFocusModeStore } from '../../store/useFocusModeStore.js';
import LabCompactFooter from '../layout/LabCompactFooter.jsx';
import { 
  Zap, 
  Activity, 
  Flame, 
  Layers, 
  Sparkles, 
  Cpu, 
  RotateCcw, 
  Compass, 
  ShieldAlert, 
  Gauge, 
  Sliders,
  CheckCircle2,
  AlertTriangle,
  Info
} from 'lucide-react';

export default function ShortCircuitLeftPanel() {
  const gridMvaSc = useShortCircuitStore((s) => s.gridMvaSc);
  const setGridMvaSc = useShortCircuitStore((s) => s.setGridMvaSc);
  const xrRatio = useShortCircuitStore((s) => s.xrRatio);
  const setXrRatio = useShortCircuitStore((s) => s.setXrRatio);
  const baseVoltageKv = useShortCircuitStore((s) => s.baseVoltageKv);
  const setBaseVoltageKv = useShortCircuitStore((s) => s.setBaseVoltageKv);
  const faultLocation = useShortCircuitStore((s) => s.faultLocation);
  const setFaultLocation = useShortCircuitStore((s) => s.setFaultLocation);
  const faultType = useShortCircuitStore((s) => s.faultType);
  const setFaultType = useShortCircuitStore((s) => s.setFaultType);
  const lineLengthKm = useShortCircuitStore((s) => s.lineLengthKm);
  const setLineLengthKm = useShortCircuitStore((s) => s.setLineLengthKm);
  const faultDurationSec = useShortCircuitStore((s) => s.faultDurationSec);
  const setFaultDurationSec = useShortCircuitStore((s) => s.setFaultDurationSec);
  const applyPreset = useShortCircuitStore((s) => s.applyPreset);
  const isArcActive = useShortCircuitStore((s) => s.isArcActive);
  const toggleArcActive = useShortCircuitStore((s) => s.toggleArcActive);
  const getShortCircuitResult = useShortCircuitStore((s) => s.getShortCircuitResult);

  const triggerHaptic = () => {
    try {
      if (typeof navigator !== 'undefined' && navigator.vibrate) {
        navigator.vibrate(10);
      }
    } catch (e) {}
  };

  const handleInjectFault = () => {
    triggerHaptic();
    const result = getShortCircuitResult();
    const locLabel = faultLocation === 'bus1' ? 'Bus 1 (Source)' : faultLocation === 'bus2' ? 'Bus 2 (Load)' : `Line Midpoint (${(lineLengthKm * 0.5).toFixed(0)}km)`;
    
    // Trigger arc animation in store
    if (!isArcActive) {
      toggleArcActive();
    }

    useFocusModeStore.getState().startFocusInjection({
      labId: 'shortcircuit_lab',
      faultText: `Simulating ${result.faultTypeLabel} @ ${locLabel}...`,
      tripTitle: `SHORT-CIRCUIT BURST â€¢ Ik'' = ${result.ikInitialRmskA.toFixed(2)} kA`,
      tripMechanism: 'IEC 60909 FAULT DYNAMICS',
      tripSubtitle: `Ip Peak = ${result.ipPeakKa.toFixed(2)} kA â€¢ Peak Factor Îº = ${result.kappa.toFixed(2)} â€¢ Ith = ${result.ithThermalKa.toFixed(2)} kA`,
      subtransientText: `${result.ikInitialRmskA.toFixed(2)} kA`,
      peakText: `${result.ipPeakKa.toFixed(2)} kA`,
      badges: [
        { label: "Ik'' Initial RMS", val: `${result.ikInitialRmskA.toFixed(2)} kA` },
        { label: "Ip Peak Current", val: `${result.ipPeakKa.toFixed(2)} kA` },
        { label: "Peak Factor Îº", val: `${result.kappa.toFixed(2)}` },
        { label: "Thermal Ith", val: `${result.ithThermalKa.toFixed(2)} kA` }
      ],
      autoTripAfterMs: 350,
      replayFn: () => {
        handleInjectFault();
      }
    });
  };

  const voltageOptions = [
    { label: '115 kV (HV Grid)', value: 115 },
    { label: '132 kV (HV Substation)', value: 132 },
    { label: '33 kV (Sub-Transmission)', value: 33 },
    { label: '22 kV (Medium Voltage)', value: 22 },
    { label: '0.4 kV (Low Voltage 400V)', value: 0.4 }
  ];

  return (
    <div className="w-full h-full bg-[#0D111A] text-slate-200 border-r border-[#1E2538] flex flex-col justify-between overflow-y-auto custom-scrollbar p-3.5 space-y-4 select-none">
      
      {/* Top Header & Presets */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-linear-to-br from-amber-500 to-rose-600 flex items-center justify-center shadow-lg shadow-amber-500/20">
              <Zap className="w-4 h-4 text-white" />
            </div>
            <div>
              <h2 className="text-sm font-black text-white tracking-tight uppercase font-mono">
                Short Circuit Setup
              </h2>
              <p className="text-[10px] text-slate-400 font-mono">IEC 60909 / IEEE Std 551</p>
            </div>
          </div>

          {/* Fault Trigger Button */}
          <button
            type="button"
            onClick={toggleArcActive}
            className={`px-2.5 py-1 rounded-xl text-xs font-mono font-bold flex items-center gap-1.5 border transition-all cursor-pointer ${
              isArcActive 
                ? 'bg-rose-950/80 text-rose-300 border-rose-600 shadow-lg shadow-rose-950/50 animate-pulse' 
                : 'bg-[#181E2E] text-slate-400 border-slate-700 hover:text-white'
            }`}
            title="Toggle Continuous Arc Flash"
          >
            <Flame className={`w-3.5 h-3.5 ${isArcActive ? 'text-amber-400' : 'text-slate-500'}`} />
            <span>{isArcActive ? 'ARC ON' : 'CLEAR'}</span>
          </button>
        </div>

        {/* Quick Presets */}
        <div className="space-y-1.5">
          <label className="text-[10px] font-mono text-slate-400 uppercase tracking-wider flex items-center gap-1">
            <Sparkles className="w-3 h-3 text-amber-400" />
            <span>Engineering Presets</span>
          </label>
          <div className="grid grid-cols-2 gap-1.5">
            {SHORT_CIRCUIT_PRESETS.slice(0, 4).map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => applyPreset(p.id)}
                className="px-2 py-1.5 text-left rounded-lg bg-[#141A29] hover:bg-[#1C253B] border border-[#222C44] text-[11px] font-mono text-slate-300 transition-colors flex flex-col cursor-pointer"
              >
                <span className="font-bold text-slate-100 truncate">{p.name}</span>
                <span className="text-[9.5px] text-slate-400 truncate">{p.gridMvaSc} MVA â€¢ {p.faultType.toUpperCase()}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main Form Sliders & Selectors */}
      <div className="space-y-4 pt-1">
        
        {/* 1. GRID SHORT-CIRCUIT CAPACITY Ssc (100 - 1000 MVA) */}
        <div className="p-3 rounded-2xl bg-[#121724] border border-[#1E273D] space-y-2.5 shadow-sm">
          <div className="flex justify-between items-center text-xs font-mono">
            <span className="text-slate-300 font-bold flex items-center gap-1.5">
              <Gauge className="w-3.5 h-3.5 text-amber-400" />
              <span>Grid Ssc (MVA)</span>
            </span>
            <span className="font-black text-amber-300 text-sm bg-slate-900 px-2.5 py-0.5 rounded-lg border border-slate-700">
              {gridMvaSc} MVA
            </span>
          </div>

          <input
            type="range"
            min="100"
            max="1000"
            step="25"
            value={gridMvaSc}
            onChange={(e) => setGridMvaSc(e.target.value)}
            className="w-full h-3.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-amber-400"
          />

          <div className="flex justify-between text-[10px] font-mono text-slate-500">
            <span>100 MVA (Weak)</span>
            <span>500 MVA</span>
            <span>1000 MVA (Strong)</span>
          </div>

          {/* Quick Buttons for Ssc */}
          <div className="grid grid-cols-4 gap-1 pt-1">
            {[250, 500, 750, 1000].map((val) => (
              <button
                key={val}
                type="button"
                onClick={() => setGridMvaSc(val)}
                className={`py-1 rounded text-[10px] font-mono font-bold border transition-colors cursor-pointer ${
                  gridMvaSc === val 
                    ? 'bg-amber-950/80 text-amber-300 border-amber-500' 
                    : 'bg-[#181F30] text-slate-400 border-[#252F47] hover:text-white'
                }`}
              >
                {val}M
              </button>
            ))}
          </div>
        </div>

        {/* 2. GRID X/R RATIO (5 - 20) */}
        <div className="p-3 rounded-2xl bg-[#121724] border border-[#1E273D] space-y-2.5 shadow-sm">
          <div className="flex justify-between items-center text-xs font-mono">
            <span className="text-slate-300 font-bold flex items-center gap-1.5">
              <Compass className="w-3.5 h-3.5 text-cyan-400" />
              <span>Grid X/R Ratio</span>
            </span>
            <span className="font-black text-cyan-300 text-sm bg-slate-900 px-2.5 py-0.5 rounded-lg border border-slate-700">
              {xrRatio.toFixed(1)}
            </span>
          </div>

          <input
            type="range"
            min="5"
            max="20"
            step="0.5"
            value={xrRatio}
            onChange={(e) => setXrRatio(e.target.value)}
            className="w-full h-3.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-cyan-400"
          />

          <div className="flex justify-between text-[10px] font-mono text-slate-500">
            <span>5.0 (Distribution)</span>
            <span>12.5</span>
            <span>20.0 (High EHV)</span>
          </div>
        </div>

        {/* 3. FAULT LOCATION (Bus 1 / Line 50% / Bus 2) */}
        <div className="p-3 rounded-2xl bg-[#121724] border border-[#1E273D] space-y-2 shadow-sm">
          <div className="flex justify-between items-center text-xs font-mono">
            <span className="text-slate-300 font-bold flex items-center gap-1.5">
              <Activity className="w-3.5 h-3.5 text-rose-400" />
              <span>Fault Location</span>
            </span>
            <span className="text-[10px] px-2 py-0.5 rounded bg-rose-950 text-rose-300 font-bold uppercase font-mono">
              {faultLocation === 'bus1' ? 'Bus 1 (Source)' : faultLocation === 'bus2' ? 'Bus 2 (Load)' : 'Line Midpoint'}
            </span>
          </div>

          <div className="grid grid-cols-3 gap-1.5 font-mono text-xs">
            {[
              { id: 'bus1', label: 'Bus 1 (0km)', desc: 'Substation Bus' },
              { id: 'line50', label: 'Line 50%', desc: 'Mid-Span' },
              { id: 'bus2', label: 'Bus 2 (End)', desc: 'Receiving Bus' }
            ].map((loc) => (
              <button
                key={loc.id}
                type="button"
                onClick={() => setFaultLocation(loc.id)}
                className={`py-2 px-1 rounded-xl text-center border font-bold transition-all flex flex-col items-center justify-center cursor-pointer ${
                  faultLocation === loc.id
                    ? 'bg-linear-to-b from-rose-950 to-rose-900 text-rose-200 border-rose-500 shadow-md shadow-rose-950/50'
                    : 'bg-[#181F30] text-slate-400 border-[#26314A] hover:bg-[#1E273D] hover:text-white'
                }`}
              >
                <span className="text-xs font-black">{loc.label}</span>
                <span className="text-[9px] opacity-75 font-normal">{loc.desc}</span>
              </button>
            ))}
          </div>
        </div>

        {/* 4. FAULT TYPE (3ph / LG / LL / LLG) */}
        <div className="p-3 rounded-2xl bg-[#121724] border border-[#1E273D] space-y-2 shadow-sm">
          <div className="flex justify-between items-center text-xs font-mono">
            <span className="text-slate-300 font-bold flex items-center gap-1.5">
              <ShieldAlert className="w-3.5 h-3.5 text-yellow-400" />
              <span>Fault Type</span>
            </span>
            <span className="text-[10px] px-2 py-0.5 rounded bg-yellow-950 text-yellow-300 font-bold uppercase font-mono">
              {faultType.toUpperCase()}
            </span>
          </div>

          <div className="grid grid-cols-4 gap-1 font-mono text-xs">
            {[
              { id: '3ph', label: '3-PH', desc: 'Symmetrical' },
              { id: 'lg', label: 'L - G', desc: 'Single Phase' },
              { id: 'll', label: 'L - L', desc: 'Phase-Phase' },
              { id: 'llg', label: 'L-L-G', desc: 'Double Phase' }
            ].map((ft) => (
              <button
                key={ft.id}
                type="button"
                onClick={() => setFaultType(ft.id)}
                className={`py-2 px-0.5 rounded-xl text-center border font-bold transition-all flex flex-col items-center justify-center cursor-pointer ${
                  faultType === ft.id
                    ? 'bg-linear-to-b from-amber-950 to-amber-900 text-amber-200 border-amber-500 shadow-md shadow-amber-950/50'
                    : 'bg-[#181F30] text-slate-400 border-[#26314A] hover:bg-[#1E273D] hover:text-white'
                }`}
              >
                <span className="text-xs font-black">{ft.label}</span>
                <span className="text-[8.5px] opacity-75 font-normal truncate">{ft.desc}</span>
              </button>
            ))}
          </div>
        </div>

        {/* 5. SYSTEM VOLTAGE & LINE LENGTH */}
        <div className="p-3 rounded-2xl bg-[#121724] border border-[#1E273D] space-y-3 shadow-sm">
          {/* Base Voltage Dropdown */}
          <div className="space-y-1.5 font-mono text-xs">
            <div className="flex justify-between items-center text-slate-300">
              <span className="font-bold">System Voltage (Un)</span>
              <span className="text-cyan-400 font-black">{baseVoltageKv} kV</span>
            </div>
            <select
              value={baseVoltageKv}
              onChange={(e) => setBaseVoltageKv(Number(e.target.value))}
              className="w-full bg-[#181F30] border border-[#2B3754] rounded-xl px-2.5 py-1.5 text-xs font-mono text-slate-200 focus:outline-none focus:border-cyan-500 cursor-pointer"
            >
              {voltageOptions.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          {/* Line Length Slider */}
          <div className="space-y-1.5 font-mono text-xs">
            <div className="flex justify-between items-center text-slate-300">
              <span className="font-bold">Line Length (km)</span>
              <span className="text-amber-400 font-black">{lineLengthKm} km</span>
            </div>
            <input
              type="range"
              min="5"
              max="100"
              step="1"
              value={lineLengthKm}
              onInput={(e) => setLineLengthKm(Number(e.target.value))}
              onChange={(e) => setLineLengthKm(Number(e.target.value))}
              className="w-full h-3 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-amber-400"
            />
          </div>

          {/* Fault Duration tk */}
          <div className="space-y-1.5 font-mono text-xs">
            <div className="flex justify-between items-center text-slate-300">
              <span className="font-bold">Clearing Time (tk)</span>
              <span className="text-purple-400 font-black">{faultDurationSec.toFixed(2)} s</span>
            </div>
            <input
              type="range"
              min="0.05"
              max="2.0"
              step="0.05"
              value={faultDurationSec}
              onInput={(e) => setFaultDurationSec(Number(e.target.value))}
              onChange={(e) => setFaultDurationSec(Number(e.target.value))}
              className="w-full h-3 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-purple-400"
            />
          </div>
        </div>

      </div>

      {/* BIG 56PX RED INJECT SHORT-CIRCUIT FAULT BUTTON */}
      <div className="pt-2">
        <button
          type="button"
          onClick={handleInjectFault}
          className="w-full h-14 bg-linear-to-r from-red-600 via-rose-600 to-amber-600 hover:from-red-500 hover:to-amber-500 active:scale-[0.98] text-white font-black text-sm uppercase tracking-wider rounded-2xl shadow-xl shadow-red-950/80 border border-red-400/40 flex items-center justify-center gap-2.5 cursor-pointer transition-all min-h-14"
        >
          <Zap className="w-5 h-5 text-yellow-300 fill-yellow-300 animate-bounce" />
          <span>INJECT SHORT-CIRCUIT FAULT</span>
        </button>
      </div>

      {/* Bottom Educational Tip */}
      <div className="p-2.5 rounded-xl bg-[#121622] border border-[#20293D] font-mono text-[11px] text-slate-400 space-y-1">
        <div className="flex items-center gap-1.5 text-amber-400 font-bold">
          <Info className="w-3.5 h-3.5" />
          <span>IEC 60909 Core Physics:</span>
        </div>
        <p className="text-[10px] text-slate-300">
          Zth = âˆš(RthÂ²+XthÂ²), Ik = cÂ·Un/(âˆš3Â·Zth) [c=1.1 max], Ip = ÎºÂ·âˆš2Â·Ik, Îº = 1.02 + 0.98Â·e^(-3Â·R/X).
        </p>
      </div>
      <LabCompactFooter />
    </div>
  );
}

