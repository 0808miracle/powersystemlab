import React, { useState } from 'react';
import { useCableStore } from '../../store/useCableStore.js';
import LabCompactFooter from '../layout/LabCompactFooter.jsx';
import { IEC_CABLE_SIZES, getIz, STANDARD_DEVICE_RATINGS } from '../../core/cable/sizing.js';
import { 
  Sliders, 
  Layers, 
  Zap, 
  Activity, 
  Flame, 
  ShieldCheck, 
  Plus, 
  Minus, 
  RotateCcw,
  Sparkles,
  ShieldAlert,
  Cpu,
  CheckCircle2,
  Wand2
} from 'lucide-react';

export default function CableLeftPanel() {
  const lengthM = useCableStore((s) => s.lengthM);
  const setLengthM = useCableStore((s) => s.setLengthM);
  const areaSqmm = useCableStore((s) => s.areaSqmm);
  const setAreaSqmm = useCableStore((s) => s.setAreaSqmm);
  const currentA = useCableStore((s) => s.currentA);
  const setCurrentA = useCableStore((s) => s.setCurrentA);
  const voltageV = useCableStore((s) => s.voltageV);
  const setVoltageV = useCableStore((s) => s.setVoltageV);
  const systemType = useCableStore((s) => s.systemType);
  const setSystemType = useCableStore((s) => s.setSystemType);
  const isBunched = useCableStore((s) => s.isBunched);
  const setIsBunched = useCableStore((s) => s.setIsBunched);
  const powerFactor = useCableStore((s) => s.powerFactor);
  const setPowerFactor = useCableStore((s) => s.setPowerFactor);
  const tempC = useCableStore((s) => s.tempC);
  const setTempC = useCableStore((s) => s.setTempC);

  const deviceType = useCableStore((s) => s.deviceType);
  const setDeviceType = useCableStore((s) => s.setDeviceType);
  const deviceIn = useCableStore((s) => s.deviceIn);
  const setDeviceIn = useCableStore((s) => s.setDeviceIn);
  const insulationType = useCableStore((s) => s.insulationType);
  const setInsulationType = useCableStore((s) => s.setInsulationType);

  const autoSize = useCableStore((s) => s.autoSize);
  const autoData = useCableStore((s) => s.getAutoSizingData)();
  const protection = useCableStore((s) => s.getProtectionResults)();

  const [isHoveringLength, setIsHoveringLength] = useState(false);
  const [justAutoSized, setJustAutoSized] = useState(false);

  // Quick preset handlers
  const handleReset = () => {
    setLengthM(30);
    setAreaSqmm(2.5);
    setCurrentA(16);
    setSystemType('3ph');
    setIsBunched(false);
    setPowerFactor(0.85);
    setTempC(20);
    setDeviceType('mcb_b');
    setDeviceIn(16);
    setInsulationType('PVC');
  };

  const handleAutoSizeClick = () => {
    autoSize();
    setJustAutoSized(true);
    setTimeout(() => setJustAutoSized(false), 2000);
  };

  const izCurrent = getIz(areaSqmm, systemType, isBunched);
  const isOverloaded = currentA > izCurrent;

  return (
    <div className="flex flex-col h-full bg-[#12151E] border-r border-[#1E2538] overflow-y-auto p-3 sm:p-4 space-y-4 text-white select-none">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-[#1E2538] pb-3">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-xl bg-blue-950/80 border border-blue-800/60 text-blue-400">
            <Zap className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-slate-100 flex items-center gap-1.5">
              Cable Sizing Lab
              <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-blue-950 text-blue-400 border border-blue-800">
                IEC 60364
              </span>
            </h2>
            <p className="text-[11px] text-slate-400">Thermal, Drop &amp; Upstream Protection</p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleReset}
          className="p-2 rounded-xl bg-[#1E2538] hover:bg-[#2A344D] text-slate-400 hover:text-white transition-colors cursor-pointer"
          title="Reset to Standard Defaults"
        >
          <RotateCcw className="w-4 h-4" />
        </button>
      </div>

      {/* UI Addition 1: Simple Phase Toggle Chip at top of Cable Lab */}
      <div className="flex items-center justify-between p-2.5 rounded-2xl bg-[#0a0d14] border border-[#1E2538]">
        <span className="text-xs font-bold text-slate-200">Phase System:</span>
        <div className="flex items-center gap-1 bg-[#121622] p-1 rounded-xl border border-[#1e2538] text-xs font-mono font-bold">
          <button
            type="button"
            onClick={() => setSystemType('1ph')}
            className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
              systemType === '1ph'
                ? 'bg-purple-600 text-white shadow-md font-black'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            [ 1-Phase ]
          </button>
          <button
            type="button"
            onClick={() => setSystemType('3ph')}
            className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
              systemType === '3ph'
                ? 'bg-purple-600 text-white shadow-md font-black'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            [ 3-Phase ]
          </button>
        </div>
      </div>

      {/* AUTO-SIZE CABLE HERO ACTION BUTTON */}
      <div className="p-3.5 rounded-2xl bg-gradient-to-r from-cyan-950/80 via-blue-950/90 to-indigo-950/80 border-2 border-cyan-500/80 shadow-lg space-y-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5 text-xs font-bold text-cyan-300">
            <Wand2 className="w-4 h-4 text-cyan-400" />
            <span>AI Cable Auto-Sizer</span>
          </div>
          <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-cyan-950 text-cyan-300 border border-cyan-700">
            IEC 60364-5-52
          </span>
        </div>

        <p className="text-[11px] text-slate-300 leading-snug">
          {autoData.isCurrentSizeValid ? (
            <span className="text-emerald-400 font-medium flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
              Current {areaSqmm} mm² satisfies Iz ({izCurrent}A), Vd (≤3%), and adiabatic k²S².
            </span>
          ) : (
            <span className="text-amber-300 font-medium">
              Recommend: <strong className="text-white underline">{autoData.recommendedSize} mm²</strong> to pass Vd &le;3% &amp; Iz &ge; {Math.max(currentA, deviceIn)}A.
            </span>
          )}
        </p>

        <button
          type="button"
          onClick={handleAutoSizeClick}
          className={`w-full min-h-[48px] px-4 py-2.5 rounded-xl font-mono text-xs font-black uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer transition-all active:scale-95 shadow-md ${
            justAutoSized
              ? 'bg-emerald-600 text-white shadow-emerald-900/50'
              : autoData.isCurrentSizeValid
              ? 'bg-[#1b253b] hover:bg-[#253350] border border-cyan-500/50 text-cyan-300'
              : 'bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-black shadow-cyan-900/50 ring-2 ring-cyan-300'
          }`}
        >
          <Sparkles className="w-4 h-4" />
          <span>{justAutoSized ? 'Applied Optimal Size!' : `Auto Size Cable (${autoData.recommendedSize} mm²)`}</span>
        </button>
      </div>

      {/* 1. UPSTREAM PROTECTIVE DEVICE (FUSE / MCB CHECK) */}
      <div className="space-y-3 p-3.5 rounded-2xl bg-[#0a0d14] border border-[#1E2538]">
        <div className="flex items-center justify-between">
          <label className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-purple-400" />
            Upstream Protection Device
          </label>
          <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-md border ${
            protection.isFullyProtected
              ? 'bg-emerald-950 text-emerald-400 border-emerald-800'
              : 'bg-red-950 text-red-400 border-red-800 animate-pulse'
          }`}>
            {protection.isFullyProtected ? 'PROTECTION PASS' : 'PROTECTION FAIL'}
          </span>
        </div>

        {/* Device Type Selector */}
        <div className="grid grid-cols-4 gap-1">
          {[
            { id: 'mcb_b', label: 'MCB Type B' },
            { id: 'mcb_c', label: 'MCB Type C' },
            { id: 'mcb_d', label: 'MCB Type D' },
            { id: 'fuse_gg', label: 'Fuse gG' }
          ].map((dev) => (
            <button
              key={dev.id}
              type="button"
              onClick={() => setDeviceType(dev.id)}
              className={`min-h-[44px] p-1.5 rounded-xl text-[11px] font-mono font-bold transition-all border cursor-pointer flex flex-col items-center justify-center ${
                deviceType === dev.id
                  ? 'bg-purple-600 border-purple-400 text-white shadow-md'
                  : 'bg-[#121622] border-[#1e2538] text-slate-400 hover:text-slate-200'
              }`}
            >
              {dev.label}
            </button>
          ))}
        </div>

        {/* Device Rating In Selection */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <span className="text-slate-300 font-medium">Device Rating (In):</span>
            <span className="font-mono text-purple-300 font-bold">{deviceIn} A (Let-through I²t: {protection.i2tDevice.toLocaleString()} A²s)</span>
          </div>

          <div className="grid grid-cols-5 sm:grid-cols-9 gap-1">
            {STANDARD_DEVICE_RATINGS.map((amp) => {
              const isSelected = amp === deviceIn;
              const failsInIz = amp > izCurrent;
              return (
                <button
                  key={amp}
                  type="button"
                  onClick={() => setDeviceIn(amp)}
                  className={`min-h-[42px] rounded-xl text-xs font-mono font-bold transition-all border cursor-pointer ${
                    isSelected
                      ? 'bg-purple-600 border-purple-400 text-white shadow-md font-black'
                      : failsInIz
                      ? 'bg-[#191016] border-red-900/60 text-red-400 hover:text-red-200'
                      : 'bg-[#121622] border-[#1e2538] text-slate-400 hover:text-slate-200'
                  }`}
                  title={failsInIz ? `In (${amp}A) > Iz (${izCurrent}A): Fails overload coordination` : `In: ${amp}A`}
                >
                  {amp}A
                </button>
              );
            })}
          </div>
        </div>

        {/* Cable Insulation Type (k factor: PVC 115 vs XLPE 143) */}
        <div className="flex items-center justify-between pt-2 border-t border-[#1e2538] text-xs">
          <span className="text-slate-300 font-medium">Insulation Type (k):</span>
          <div className="flex gap-1">
            <button
              type="button"
              onClick={() => setInsulationType('PVC')}
              className={`px-2.5 py-1.5 rounded-lg font-mono text-xs font-bold border cursor-pointer ${
                insulationType === 'PVC'
                  ? 'bg-cyan-600 text-white border-cyan-400'
                  : 'bg-[#121622] text-slate-400 border-[#1e2538]'
              }`}
            >
              PVC (k=115)
            </button>
            <button
              type="button"
              onClick={() => setInsulationType('XLPE')}
              className={`px-2.5 py-1.5 rounded-lg font-mono text-xs font-bold border cursor-pointer ${
                insulationType === 'XLPE'
                  ? 'bg-indigo-600 text-white border-indigo-400'
                  : 'bg-[#121622] text-slate-400 border-[#1e2538]'
              }`}
            >
              XLPE (k=143)
            </button>
          </div>
        </div>
      </div>

      {/* 2. Conductor Cross-Section (A in mm²) */}
      <div className="space-y-2 p-3.5 rounded-2xl bg-[#0a0d14] border border-[#1E2538]">
        <div className="flex items-center justify-between">
          <label className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
            <Layers className="w-4 h-4 text-blue-400" />
            Cable Cross-Section (A)
          </label>
          <span className="text-xs font-mono font-bold text-cyan-400">
            {areaSqmm} mm² (Iz = {izCurrent}A)
          </span>
        </div>

        <div className="grid grid-cols-3 gap-2 pt-1">
          {IEC_CABLE_SIZES.map((item) => {
            const isSelected = item.size === areaSqmm;
            const itemIz = systemType === '3ph' ? item.izThreePhase : item.izSinglePhase;
            const wouldOverload = currentA > itemIz;
            const wouldFailProtection = deviceIn > itemIz;

            return (
              <button
                key={item.size}
                type="button"
                onClick={() => setAreaSqmm(item.size)}
                className={`min-h-[48px] p-2 rounded-xl flex flex-col items-center justify-center transition-all cursor-pointer border active:scale-95 ${
                  isSelected
                    ? 'bg-blue-600 border-blue-400 text-white shadow-lg shadow-blue-900/50 ring-2 ring-blue-400/50 font-bold'
                    : wouldFailProtection || wouldOverload
                    ? 'bg-[#151118] border-red-900/60 text-slate-400 hover:text-red-300'
                    : 'bg-[#121622] border-[#1e2538] text-slate-300 hover:bg-[#1b2133] hover:text-white'
                }`}
              >
                <span className="text-xs font-mono font-bold">{item.name}</span>
                <span className={`text-[10px] font-mono ${isSelected ? 'text-blue-200' : 'text-slate-400'}`}>
                  Iz: {itemIz}A
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 3. Cable Route Length (L in meters) - Large Slider with Value Bubble */}
      <div className="space-y-3 p-3.5 rounded-2xl bg-[#0a0d14] border border-[#1E2538]">
        <div className="flex items-center justify-between">
          <label className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
            <Sliders className="w-4 h-4 text-emerald-400" />
            Cable Route Length (L)
          </label>
          <span className="text-xs font-mono font-bold text-emerald-400">
            {lengthM} meters
          </span>
        </div>

        {/* Large Slider Container with live value bubble */}
        <div 
          className="relative pt-6 pb-2"
          onMouseEnter={() => setIsHoveringLength(true)}
          onMouseLeave={() => setIsHoveringLength(false)}
        >
          {/* Floating Value Bubble */}
          <div 
            className="absolute top-0 -translate-x-1/2 px-2.5 py-1 rounded-lg bg-emerald-500 text-black font-mono font-black text-xs shadow-lg transition-all pointer-events-none z-10"
            style={{ left: `${Math.min(94, Math.max(6, ((lengthM - 1) / (150 - 1)) * 100))}%` }}
          >
            {lengthM}m
            <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 border-x-4 border-x-transparent border-t-4 border-t-emerald-500 w-0 h-0" />
          </div>

          <input
            type="range"
            min="1"
            max="150"
            step="1"
            value={lengthM}
            onChange={(e) => setLengthM(Number(e.target.value))}
            className="w-full h-3 bg-[#1e2538] rounded-lg appearance-none cursor-pointer accent-emerald-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/50"
          />

          <div className="flex justify-between text-[10px] text-slate-400 font-mono mt-1">
            <span>1m</span>
            <span>50m</span>
            <span>100m</span>
            <span>150m</span>
          </div>
        </div>

        {/* Quick Stepper +/- and Preset Chips */}
        <div className="flex items-center gap-2 pt-1">
          <button
            type="button"
            onClick={() => setLengthM(lengthM - 5)}
            className="min-h-[44px] px-3 rounded-xl bg-[#121622] hover:bg-[#1e2538] border border-[#1e2538] text-slate-300 flex items-center justify-center cursor-pointer active:scale-95"
          >
            <Minus className="w-4 h-4" />
            <span className="text-xs font-mono ml-1">-5m</span>
          </button>

          <div className="flex-1 grid grid-cols-4 gap-1">
            {[10, 25, 50, 100].map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => setLengthM(preset)}
                className={`min-h-[44px] rounded-xl text-xs font-mono font-bold transition-all border cursor-pointer ${
                  lengthM === preset
                    ? 'bg-emerald-600 border-emerald-400 text-white shadow-md'
                    : 'bg-[#121622] border-[#1e2538] text-slate-400 hover:text-slate-200'
                }`}
              >
                {preset}m
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setLengthM(lengthM + 5)}
            className="min-h-[44px] px-3 rounded-xl bg-[#121622] hover:bg-[#1e2538] border border-[#1e2538] text-slate-300 flex items-center justify-center cursor-pointer active:scale-95"
          >
            <Plus className="w-4 h-4" />
            <span className="text-xs font-mono ml-1">+5m</span>
          </button>
        </div>
      </div>

      {/* 4. Load Current (I in Amperes) */}
      <div className="space-y-3 p-3.5 rounded-2xl bg-[#0a0d14] border border-[#1E2538]">
        <div className="flex items-center justify-between">
          <label className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
            <Activity className="w-4 h-4 text-amber-400" />
            Design Load Current (I_load)
          </label>
          <span className={`text-xs font-mono font-bold ${isOverloaded ? 'text-red-400' : 'text-amber-400'}`}>
            {currentA} Amperes {isOverloaded ? '(OVERLOAD)' : ''}
          </span>
        </div>

        <input
          type="range"
          min="1"
          max="80"
          step="1"
          value={currentA}
          onChange={(e) => setCurrentA(Number(e.target.value))}
          className="w-full h-3 bg-[#1e2538] rounded-lg appearance-none cursor-pointer accent-amber-400 focus:outline-none focus:ring-2 focus:ring-amber-500/50"
        />

        <div className="grid grid-cols-4 gap-1.5 pt-1">
          {[6, 10, 16, 25, 32, 40, 50, 63].map((amp) => (
            <button
              key={amp}
              type="button"
              onClick={() => setCurrentA(amp)}
              className={`min-h-[44px] rounded-xl text-xs font-mono font-bold transition-all border cursor-pointer ${
                currentA === amp
                  ? 'bg-amber-600 border-amber-400 text-white shadow-md'
                  : 'bg-[#121622] border-[#1e2538] text-slate-400 hover:text-slate-200'
              }`}
            >
              {amp}A
            </button>
          ))}
        </div>
      </div>

      {/* 5. Electrical System & Power Factor */}
      <div className="space-y-3 p-3.5 rounded-2xl bg-[#0a0d14] border border-[#1E2538]">
        <label className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
          <Zap className="w-4 h-4 text-purple-400" />
          Network Configuration
        </label>

        {/* 1-Phase vs 3-Phase Switcher */}
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => setSystemType('1ph')}
            className={`min-h-[48px] p-2 rounded-xl text-xs font-mono font-bold border transition-all cursor-pointer flex flex-col items-center justify-center ${
              systemType === '1ph'
                ? 'bg-purple-600 border-purple-400 text-white shadow-md'
                : 'bg-[#121622] border-[#1e2538] text-slate-400 hover:text-slate-200'
            }`}
          >
            <span>Single Phase (1Φ)</span>
            <span className="text-[10px] opacity-80">230V Line-Neutral</span>
          </button>

          <button
            type="button"
            onClick={() => setSystemType('3ph')}
            className={`min-h-[48px] p-2 rounded-xl text-xs font-mono font-bold border transition-all cursor-pointer flex flex-col items-center justify-center ${
              systemType === '3ph'
                ? 'bg-purple-600 border-purple-400 text-white shadow-md'
                : 'bg-[#121622] border-[#1e2538] text-slate-400 hover:text-slate-200'
            }`}
          >
            <span>Three Phase (3Φ)</span>
            <span className="text-[10px] opacity-80">400V Line-Line</span>
          </button>
        </div>

        {/* Power Factor cosφ */}
        <div className="space-y-1.5 pt-2 border-t border-[#1e2538]">
          <div className="flex items-center justify-between text-xs">
            <span className="text-slate-300 font-bold">Power Factor (cosφ):</span>
            <span className="font-mono text-cyan-400 font-bold">{powerFactor.toFixed(2)}</span>
          </div>
          <input
            type="range"
            min="0.5"
            max="1.0"
            step="0.05"
            value={powerFactor}
            onChange={(e) => setPowerFactor(Number(e.target.value))}
            className="w-full h-2.5 bg-[#1e2538] rounded-lg appearance-none cursor-pointer accent-cyan-400"
          />
        </div>

        {/* Bunched Circuits Checkbox (0.72 Grouping Factor) */}
        <div className="flex items-center gap-2 pt-2 border-t border-[#1e2538]">
          <input
            id="bunched-circuits-checkbox"
            type="checkbox"
            checked={isBunched}
            onChange={(e) => setIsBunched(e.target.checked)}
            className="w-4 h-4 rounded bg-[#121622] border-[#1e2538] text-purple-600 focus:ring-purple-500 cursor-pointer accent-purple-600"
          />
          <label htmlFor="bunched-circuits-checkbox" className="text-xs text-slate-200 font-medium cursor-pointer flex items-center gap-1.5">
            <span>Bunched with other circuits</span>
            <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-purple-950 text-purple-300 border border-purple-800 font-bold">
              0.72 factor
            </span>
          </label>
        </div>

        {/* Temperature selection 20°C vs 70°C */}
        <div className="flex items-center justify-between pt-1 text-xs">
          <span className="text-slate-300 font-bold">Conductor Temp:</span>
          <div className="flex gap-1">
            <button
              type="button"
              onClick={() => setTempC(20)}
              className={`px-2.5 py-1 rounded-lg font-mono text-xs font-bold border cursor-pointer ${
                tempC === 20 ? 'bg-blue-600 text-white border-blue-400' : 'bg-[#121622] text-slate-400 border-[#1e2538]'
              }`}
            >
              20°C (ρ=0.0175)
            </button>
            <button
              type="button"
              onClick={() => setTempC(70)}
              className={`px-2.5 py-1 rounded-lg font-mono text-xs font-bold border cursor-pointer ${
                tempC === 70 ? 'bg-amber-600 text-white border-amber-400' : 'bg-[#121622] text-slate-400 border-[#1e2538]'
              }`}
            >
              70°C (ρ=0.0225)
            </button>
          </div>
        </div>
        <LabCompactFooter />
      </div>
    </div>
  );
}
