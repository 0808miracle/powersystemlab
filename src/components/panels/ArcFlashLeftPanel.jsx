/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { 
  Flame, 
  Zap, 
  Clock, 
  ShieldAlert, 
  Maximize2, 
  Box, 
  Sliders, 
  RotateCcw,
  Sparkles,
  Volume2,
  VolumeX,
  Layers
} from 'lucide-react';
import { useArcFlashStore } from '../../store/useArcFlashStore.js';
import LabCompactFooter from '../layout/LabCompactFooter.jsx';

export default function ArcFlashLeftPanel() {
  const {
    voltageV,
    boltedFaultKa,
    clearingTimeSec,
    gapMm,
    workingDistanceMm,
    electrodeConfig,
    config,
    grounding,
    activeScenarioId,
    isBlasting,
    soundEnabled,
    setVoltageV,
    setBoltedFaultKa,
    setClearingTimeSec,
    setGapMm,
    setWorkingDistanceMm,
    setElectrodeConfig,
    setConfig,
    setGrounding,
    applyScenario,
    triggerArcFlash,
    setSoundEnabled,
    getArcFlashResult
  } = useArcFlashStore();

  const result = getArcFlashResult();

  const voltagePresets = [
    { label: '208 V', val: 208 },
    { label: '240 V', val: 240 },
    { label: '400 V', val: 400 },
    { label: '480 V', val: 480 },
    { label: '600 V', val: 600 }
  ];

  const distancePresets = [
    { label: '18" (450 mm)', val: 450, desc: 'LV Panel / MCC' },
    { label: '24" (610 mm)', val: 610, desc: 'LV Switchgear' },
    { label: '36" (914 mm)', val: 914, desc: 'MV Switchgear' }
  ];

  return (
    <div className="h-full flex flex-col bg-[#0b0e17] text-slate-200 border-r border-[#1E2538] overflow-y-auto select-none p-4 space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between pb-3 border-b border-[#1E2538]">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-xl bg-gradient-to-br from-amber-500/20 to-red-500/20 border border-amber-500/30 text-amber-400">
            <Flame className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-sm font-black text-white tracking-wide flex items-center gap-1.5">
              <span>Arc Flash Setup</span>
              <span className="text-[10px] px-1.5 py-0.5 rounded bg-amber-500/10 text-amber-400 font-bold border border-amber-500/30">
                IEEE 1584
              </span>
            </h2>
            <p className="text-[10px] text-slate-400">Incident Energy &amp; Boundary Calculator</p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setSoundEnabled(!soundEnabled)}
          className={`p-1.5 rounded-lg border transition-colors cursor-pointer ${
            soundEnabled 
              ? 'bg-amber-500/20 text-amber-300 border-amber-500/40' 
              : 'bg-slate-800 text-slate-500 border-slate-700'
          }`}
          title={soundEnabled ? 'Blast Sound Enabled' : 'Blast Sound Muted'}
        >
          {soundEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
        </button>
      </div>

      {/* Preset Scenarios Selector */}
      <div className="space-y-1.5">
        <label className="text-[11px] font-bold text-slate-300 flex items-center justify-between">
          <span className="flex items-center gap-1">
            <Sparkles className="w-3 h-3 text-amber-400" />
            <span>Preset Industrial Scenarios:</span>
          </span>
          <span className="text-[9px] text-slate-500 font-mono">NFPA 70E</span>
        </label>
        <div className="grid grid-cols-2 gap-1.5 text-[10px]">
          <button
            type="button"
            onClick={() => applyScenario('mcc_480v')}
            className={`px-2 py-1.5 rounded-lg border text-left cursor-pointer transition-all ${
              activeScenarioId === 'mcc_480v'
                ? 'bg-amber-500/20 border-amber-500/60 text-amber-200 font-bold shadow-sm'
                : 'bg-[#121622] border-[#20293D] text-slate-400 hover:text-slate-200'
            }`}
          >
            <div className="font-semibold truncate">MCC Bucket 480V</div>
            <div className="text-[8.5px] text-slate-400">22kA / 0.15s / Cat 2</div>
          </button>

          <button
            type="button"
            onClick={() => applyScenario('switchgear_main')}
            className={`px-2 py-1.5 rounded-lg border text-left cursor-pointer transition-all ${
              activeScenarioId === 'switchgear_main'
                ? 'bg-red-500/20 border-red-500/60 text-red-200 font-bold shadow-sm'
                : 'bg-[#121622] border-[#20293D] text-slate-400 hover:text-slate-200'
            }`}
          >
            <div className="font-semibold truncate">Main Switchgear</div>
            <div className="text-[8.5px] text-rose-400 font-bold">40kA / 0.5s / &gt;40 cal</div>
          </button>

          <button
            type="button"
            onClick={() => applyScenario('panelboard_208v')}
            className={`px-2 py-1.5 rounded-lg border text-left cursor-pointer transition-all ${
              activeScenarioId === 'panelboard_208v'
                ? 'bg-emerald-500/20 border-emerald-500/60 text-emerald-200 font-bold shadow-sm'
                : 'bg-[#121622] border-[#20293D] text-slate-400 hover:text-slate-200'
            }`}
          >
            <div className="font-semibold truncate">Panelboard 208V</div>
            <div className="text-[8.5px] text-emerald-400">12kA / 0.08s / Cat 1</div>
          </button>

          <button
            type="button"
            onClick={() => applyScenario('optical_relay')}
            className={`px-2 py-1.5 rounded-lg border text-left cursor-pointer transition-all ${
              activeScenarioId === 'optical_relay'
                ? 'bg-cyan-500/20 border-cyan-500/60 text-cyan-200 font-bold shadow-sm'
                : 'bg-[#121622] border-[#20293D] text-slate-400 hover:text-slate-200'
            }`}
          >
            <div className="font-semibold truncate">Optical Arc Relay</div>
            <div className="text-[8.5px] text-cyan-400">35kA / 0.04s / Low Cal</div>
          </button>
        </div>
      </div>

      {/* PARAMETER 1: System Voltage (208 - 600V) */}
      <div className="p-3 rounded-2xl bg-[#090C13] border border-[#1E2538] space-y-2.5">
        <div className="flex justify-between items-center text-xs">
          <label htmlFor="voltage-slider" className="font-bold text-slate-300 flex items-center gap-1.5">
            <Zap className="w-3.5 h-3.5 text-amber-400" />
            <span>System Voltage (V):</span>
          </label>
          <span className="font-mono text-amber-400 font-black text-xs px-2 py-0.5 rounded bg-amber-950/60 border border-amber-800/60">
            {voltageV} V ({result.vKv} kV)
          </span>
        </div>

        {/* Quick Voltage Buttons */}
        <div className="grid grid-cols-5 gap-1 text-[10px]">
          {voltagePresets.map((vp) => (
            <button
              key={vp.val}
              type="button"
              onClick={() => setVoltageV(vp.val)}
              className={`py-1 rounded font-mono font-bold cursor-pointer transition-all ${
                voltageV === vp.val
                  ? 'bg-amber-600 text-white shadow-sm'
                  : 'bg-[#151B28] text-slate-400 hover:text-slate-200'
              }`}
            >
              {vp.label}
            </button>
          ))}
        </div>

        <input
          id="voltage-slider"
          type="range"
          min="208"
          max="600"
          step="1"
          value={voltageV}
          onChange={(e) => setVoltageV(Number(e.target.value))}
          className="w-full h-1.5 bg-[#1C253B] rounded-lg appearance-none cursor-pointer accent-amber-500"
        />
        <div className="flex justify-between text-[9px] text-slate-500 font-mono">
          <span>208 V</span>
          <span>400 V</span>
          <span>480 V</span>
          <span>600 V</span>
        </div>
      </div>

      {/* PARAMETER 2: Bolted Fault Current Ibf (1 - 50 kA) */}
      <div className="p-3 rounded-2xl bg-[#090C13] border border-[#1E2538] space-y-2">
        <div className="flex justify-between items-center text-xs">
          <label htmlFor="fault-current-slider" className="font-bold text-slate-300 flex items-center gap-1.5">
            <Flame className="w-3.5 h-3.5 text-rose-400" />
            <span>Bolted Fault Current (Ibf):</span>
          </label>
          <span className="font-mono text-rose-400 font-black text-xs px-2 py-0.5 rounded bg-rose-950/60 border border-rose-800/60">
            {boltedFaultKa} kA
          </span>
        </div>

        <input
          id="fault-current-slider"
          type="range"
          min="1"
          max="50"
          step="0.5"
          value={boltedFaultKa}
          onChange={(e) => setBoltedFaultKa(Number(e.target.value))}
          className="w-full h-1.5 bg-[#1C253B] rounded-lg appearance-none cursor-pointer accent-rose-500"
        />
        <div className="flex justify-between text-[9px] text-slate-500 font-mono">
          <span>1 kA</span>
          <span>25 kA</span>
          <span>50 kA</span>
        </div>

        <div className="p-2 rounded-xl bg-[#121622] border border-[#20293D] flex justify-between items-center text-[10.5px]">
          <span className="text-slate-400">Arcing Current (Ia):</span>
          <strong className="text-cyan-300 font-mono font-bold">{result.arcingCurrentKa} kA</strong>
        </div>
      </div>

      {/* PARAMETER 3: Clearing Time / TDS (0.05 - 1.0 s) */}
      <div className="p-3 rounded-2xl bg-[#090C13] border border-[#1E2538] space-y-2">
        <div className="flex justify-between items-center text-xs">
          <label htmlFor="clearing-time-slider" className="font-bold text-slate-300 flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-cyan-400" />
            <span>Clearing Time / TDS (t):</span>
          </label>
          <span className="font-mono text-cyan-300 font-black text-xs px-2 py-0.5 rounded bg-cyan-950/60 border border-cyan-800/60">
            {clearingTimeSec.toFixed(2)} s ({(clearingTimeSec * 1000).toFixed(0)} ms)
          </span>
        </div>

        <input
          id="clearing-time-slider"
          type="range"
          min="0.05"
          max="1.0"
          step="0.01"
          value={clearingTimeSec}
          onChange={(e) => setClearingTimeSec(Number(e.target.value))}
          className="w-full h-1.5 bg-[#1C253B] rounded-lg appearance-none cursor-pointer accent-cyan-500"
        />
        <div className="flex justify-between text-[9px] text-slate-500 font-mono">
          <span>0.05s (Fast)</span>
          <span>0.20s (Std 10~12~)</span>
          <span>1.00s (Slow)</span>
        </div>
      </div>

      {/* PARAMETER 4: Working Distance D (300 - 1200 mm) & Conductor Gap G */}
      <div className="p-3 rounded-2xl bg-[#090C13] border border-[#1E2538] space-y-2.5">
        <div className="flex justify-between items-center text-xs">
          <label htmlFor="working-distance-slider" className="font-bold text-slate-300 flex items-center gap-1.5">
            <Maximize2 className="w-3.5 h-3.5 text-purple-400" />
            <span>Working Distance (D):</span>
          </label>
          <span className="font-mono text-purple-300 font-black text-xs px-2 py-0.5 rounded bg-purple-950/60 border border-purple-800/60">
            {workingDistanceMm} mm ({(workingDistanceMm / 25.4).toFixed(1)}")
          </span>
        </div>

        {/* Quick Distance Presets */}
        <div className="grid grid-cols-3 gap-1 text-[9.5px]">
          {distancePresets.map((dp) => (
            <button
              key={dp.val}
              type="button"
              onClick={() => setWorkingDistanceMm(dp.val)}
              className={`py-1 px-1 rounded font-bold cursor-pointer text-center transition-all ${
                workingDistanceMm === dp.val
                  ? 'bg-purple-600 text-white shadow-sm'
                  : 'bg-[#151B28] text-slate-400 hover:text-slate-200'
              }`}
            >
              {dp.label}
            </button>
          ))}
        </div>

        <input
          id="working-distance-slider"
          type="range"
          min="300"
          max="1200"
          step="10"
          value={workingDistanceMm}
          onChange={(e) => setWorkingDistanceMm(Number(e.target.value))}
          className="w-full h-1.5 bg-[#1C253B] rounded-lg appearance-none cursor-pointer accent-purple-500"
        />

        {/* Conductor Gap G (25mm default) */}
        <div className="pt-2 border-t border-[#1C253B] space-y-1.5">
          <div className="flex justify-between items-center text-[10.5px]">
            <label htmlFor="conductor-gap-slider" className="text-slate-400">Conductor Gap (G):</label>
            <span className="font-mono text-slate-200 font-bold">{gapMm} mm</span>
          </div>
          <input
            id="conductor-gap-slider"
            type="range"
            min="13"
            max="32"
            step="1"
            value={gapMm}
            onChange={(e) => setGapMm(Number(e.target.value))}
            className="w-full h-1.5 bg-[#1C253B] rounded-lg appearance-none cursor-pointer accent-amber-500"
          />
          <div className="flex justify-between text-[8.5px] text-slate-500 font-mono">
            <span>13 mm (Panel)</span>
            <span>25 mm (MCC)</span>
            <span>32 mm (SWG)</span>
          </div>
        </div>
      </div>

      {/* PARAMETER 5: Enclosure Config & Electrode Configuration */}
      <div className="p-3 rounded-2xl bg-[#090C13] border border-[#1E2538] space-y-2.5">
        <label className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
          <Box className="w-3.5 h-3.5 text-emerald-400" />
          <span>Enclosure &amp; Electrode Configuration:</span>
        </label>

        {/* IEEE 1584-2018 Electrode Configuration Dropdown */}
        <div className="space-y-1">
          <label htmlFor="electrode-config-select" className="text-[10px] font-bold text-amber-400 block">
            Electrode Configuration (IEEE 1584-2018):
          </label>
          <select
            id="electrode-config-select"
            value={electrodeConfig || 'VCB'}
            onChange={(e) => setElectrodeConfig(e.target.value)}
            className="w-full bg-[#151B28] text-slate-100 font-bold text-xs p-2 rounded-xl border border-[#2A364F] focus:border-amber-500 focus:outline-none cursor-pointer"
          >
            <option value="VCB">VCB (Vertical Conductors in Box)</option>
            <option value="VCBB">VCBB (Vertical Terminated in Box)</option>
            <option value="HCB">HCB (Horizontal Conductors in Box)</option>
          </select>
        </div>

        <div className="grid grid-cols-2 gap-1.5 text-[10px] pt-1">
          <button
            type="button"
            onClick={() => setConfig('box')}
            className={`py-1.5 px-2 rounded-xl border text-center font-bold cursor-pointer transition-all ${
              config === 'box'
                ? 'bg-emerald-600/30 border-emerald-500 text-emerald-200 shadow-sm'
                : 'bg-[#151B28] border-[#222E46] text-slate-400 hover:text-slate-200'
            }`}
          >
            <div>Box / Enclosure</div>
            <div className="text-[8.5px] font-normal text-slate-400">(Enclosed Switchgear)</div>
          </button>

          <button
            type="button"
            onClick={() => setConfig('open_air')}
            className={`py-1.5 px-2 rounded-xl border text-center font-bold cursor-pointer transition-all ${
              config === 'open_air'
                ? 'bg-emerald-600/30 border-emerald-500 text-emerald-200 shadow-sm'
                : 'bg-[#151B28] border-[#222E46] text-slate-400 hover:text-slate-200'
            }`}
          >
            <div>Open Air</div>
            <div className="text-[8.5px] font-normal text-slate-400">(VOA / Overhead)</div>
          </button>
        </div>

        <div className="flex items-center justify-between pt-1 text-[10px]">
          <span className="text-slate-400">System Neutral:</span>
          <button
            type="button"
            onClick={() => setGrounding(grounding === 'solidly_grounded' ? 'ungrounded' : 'solidly_grounded')}
            className={`px-2.5 py-1 rounded-lg border text-[10px] font-bold cursor-pointer transition-all ${
              grounding === 'solidly_grounded'
                ? 'bg-blue-950 text-blue-300 border-blue-800'
                : 'bg-amber-950 text-amber-300 border-amber-800'
            }`}
          >
            {grounding === 'solidly_grounded' ? 'Solidly Grounded (k2=-0.113)' : 'Ungrounded (k2=0)'}
          </button>
        </div>
      </div>

      {/* ACTION: Test / Blast Arc Flash Button */}
      <div className="pt-1">
        <button
          type="button"
          onClick={triggerArcFlash}
          disabled={isBlasting}
          className={`w-full py-3 px-4 rounded-2xl font-black text-xs flex items-center justify-center gap-2 uppercase tracking-wider transition-all shadow-lg cursor-pointer ${
            isBlasting
              ? 'bg-gradient-to-r from-red-600 via-amber-500 to-rose-600 text-white animate-pulse shadow-red-950/80 scale-[0.99]'
              : result.isDangerous
              ? 'bg-gradient-to-r from-purple-600 via-red-600 to-pink-600 hover:from-purple-500 hover:to-red-500 text-white shadow-purple-950/80'
              : 'bg-gradient-to-r from-amber-500 via-orange-500 to-red-600 hover:from-amber-400 hover:to-red-500 text-black shadow-amber-950/80'
          }`}
        >
          <Flame className={`w-4 h-4 ${isBlasting ? 'animate-bounce' : ''}`} />
          <span>{isBlasting ? 'ARC FLASH DETONATING...' : 'TEST ARC FLASH BLAST'}</span>
        </button>
        <LabCompactFooter />
      </div>
    </div>
  );
}
