import React, { useState } from 'react';
import { useAcbStore } from '../../store/useAcbStore.js';
import TouchSlider from '../ui/TouchSlider.jsx';
import ActionSheet, { ActionSheetTrigger } from '../ui/ActionSheet.jsx';
import WhyButton from '../ui/WhyButton.jsx';
import LabCompactFooter from '../layout/LabCompactFooter.jsx';
import { 
  Zap, 
  RotateCcw, 
  Activity, 
  Cpu, 
  Sliders, 
  Layers,
  Sparkles,
  Gauge,
  ShieldCheck,
  ShieldAlert,
  Flame,
  Clock,
  ArrowLeftRight,
  Power,
  ToggleLeft,
  ToggleRight,
  Lock,
  Unlock,
  AlertTriangle,
  X
} from 'lucide-react';
import { 
  ACB_RATINGS, 
  ACB_ICU_OPTIONS, 
  ACB_ICW_OPTIONS,
  ACB_DRAWOUT_POSITIONS
} from '../../core/acb/acbPhysics.js';

export default function AcbLeftPanel() {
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
  const springCharged = useAcbStore((s) => s.springCharged);
  const faultCurrentA = useAcbStore((s) => s.faultCurrentA);
  const isSimulating = useAcbStore((s) => s.isSimulating);
  const acbState = useAcbStore((s) => s.acbState);
  const lockoutAlert = useAcbStore((s) => s.lockoutAlert);
  
  const setRatingA = useAcbStore((s) => s.setRatingA);
  const setIrMultiplier = useAcbStore((s) => s.setIrMultiplier);
  const setIsdMultiplier = useAcbStore((s) => s.setIsdMultiplier);
  const setTsdSec = useAcbStore((s) => s.setTsdSec);
  const setIiMultiplier = useAcbStore((s) => s.setIiMultiplier);
  const setIcukA = useAcbStore((s) => s.setIcukA);
  const setIcwDurationSec = useAcbStore((s) => s.setIcwDurationSec);
  const setUvCoilEnergized = useAcbStore((s) => s.setUvCoilEnergized);
  const setControlVoltagePercent = useAcbStore((s) => s.setControlVoltagePercent);
  const setDrawoutPosition = useAcbStore((s) => s.setDrawoutPosition);
  const chargeSpring = useAcbStore((s) => s.chargeSpring);
  const closeAcb = useAcbStore((s) => s.closeAcb);
  const openAcb = useAcbStore((s) => s.openAcb);
  const setFaultCurrentA = useAcbStore((s) => s.setFaultCurrentA);
  const injectFault = useAcbStore((s) => s.injectFault);
  const resetAcb = useAcbStore((s) => s.resetAcb);
  const clearLockoutAlert = useAcbStore((s) => s.clearLockoutAlert);

  const isTripped = acbState === 'TRIPPED';
  const isClosed = acbState === 'ON';
  const isVoltageDipTrip = controlVoltagePercent < 70 || !uvCoilEnergized;
  const isDisconnected = drawoutPosition === 'DISCONNECTED';

  return (
    <div className="flex flex-col h-full bg-[#12151E] border-r border-[#1E2538] overflow-y-auto select-none p-3 sm:p-4 space-y-4">
      {/* Header Title */}
      <div className="flex items-center justify-between pb-3 border-b border-[#1E2538]">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-cyan-600/20 border border-cyan-500/30 flex items-center justify-center text-cyan-400">
            <Layers className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-slate-100 tracking-tight">ACB Incomer Setup</h2>
            <p className="text-[10px] text-slate-400 font-mono">IEC 60947-2 Category B (Incomers)</p>
          </div>
        </div>

        <button
          type="button"
          onClick={resetAcb}
          className="p-2 rounded-xl bg-[#0a0d14] border border-[#1E2538] text-slate-400 hover:text-slate-200 hover:border-slate-600 transition-all cursor-pointer min-w-[44px] min-h-[44px] flex items-center justify-center"
          title="Reset ACB and Re-charge Spring"
        >
          <RotateCcw className="w-4 h-4" />
        </button>
      </div>

      {/* Interlock Alert Notification if Close/Racking was blocked */}
      {lockoutAlert && (
        <div className="p-3 rounded-xl bg-amber-950/80 border border-amber-500/60 text-amber-200 text-xs flex items-start gap-2 shadow-lg animate-in fade-in slide-in-from-top-1">
          <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
          <div className="flex-1 text-[11px] leading-relaxed">
            <span className="font-bold block text-amber-300">Interlock Blocked Action:</span>
            {lockoutAlert}
          </div>
          <button
            type="button"
            onClick={clearLockoutAlert}
            className="p-1 text-amber-400 hover:text-white cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* SECTION 1: Frame Rating In (400A / 800A / 1600A / 2500A) - 48px Touch Targets */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs font-bold text-slate-300">
          <span className="flex items-center gap-1.5">
            <Gauge className="w-3.5 h-3.5 text-cyan-400" />
            Nominal Frame Rating (In)
          </span>
          <span className="text-[11px] font-mono text-cyan-400 font-bold">{ratingA} A</span>
        </div>

        <div className="grid grid-cols-2 gap-2">
          {ACB_RATINGS.map((rate) => {
            const isSelected = ratingA === rate;
            return (
              <button
                key={rate}
                type="button"
                onClick={() => setRatingA(rate)}
                className={`py-2 px-3 rounded-xl border text-xs font-mono font-bold transition-all min-h-[48px] flex items-center justify-between cursor-pointer active:scale-95 ${
                  isSelected
                    ? 'bg-cyan-600 text-white border-cyan-400 shadow-md shadow-cyan-900/50'
                    : 'bg-[#181D2C] hover:bg-[#20273A] text-slate-300 border-[#2B354F]'
                }`}
              >
                <span>{rate} A</span>
                {isSelected && <span className="w-2 h-2 rounded-full bg-white animate-pulse" />}
              </button>
            );
          })}
        </div>
      </div>

      {/* SECTION 2: Drawout 3-Position Racking Toggle & Close Interlocks - 48px Height */}
      <div className="space-y-2 p-3 rounded-2xl bg-[#0a0d14] border border-[#1E2538]">
        <div className="flex items-center justify-between text-xs font-bold text-slate-300">
          <span className="flex items-center gap-1.5">
            <ArrowLeftRight className="w-3.5 h-3.5 text-cyan-400" />
            Drawout Racking Mechanism
          </span>
          <span className={`text-[10px] font-mono font-bold uppercase px-1.5 py-0.5 rounded border ${
            drawoutPosition === 'CONNECTED' 
              ? 'text-emerald-400 bg-emerald-950/60 border-emerald-800' 
              : drawoutPosition === 'TEST'
              ? 'text-amber-400 bg-amber-950/60 border-amber-800'
              : 'text-rose-400 bg-rose-950/60 border-rose-800'
          }`}>
            {drawoutPosition}
          </span>
        </div>

        <div className="grid grid-cols-3 gap-1.5">
          {ACB_DRAWOUT_POSITIONS.map((pos) => {
            const isSelected = drawoutPosition === pos.id;
            return (
              <button
                key={pos.id}
                type="button"
                onClick={() => setDrawoutPosition(pos.id)}
                className={`py-2 px-1.5 rounded-xl border text-[11px] font-mono font-bold transition-all min-h-[48px] flex flex-col items-center justify-center cursor-pointer active:scale-95 ${
                  isSelected
                    ? pos.id === 'CONNECTED'
                      ? 'bg-emerald-600 text-white border-emerald-400 shadow-md'
                      : pos.id === 'TEST'
                      ? 'bg-amber-600 text-black border-amber-300 shadow-md'
                      : 'bg-rose-700 text-white border-rose-400 shadow-md'
                    : 'bg-[#181D2C] text-slate-400 border-[#2B354F] hover:text-slate-200'
                }`}
              >
                <span>{pos.name.split(' ')[0]}</span>
                <span className="text-[9px] opacity-75 font-sans">
                  {pos.id === 'CONNECTED' ? 'Service' : pos.id === 'TEST' ? 'Testing' : 'Isolated'}
                </span>
              </button>
            );
          })}
        </div>

        {/* Drawout Interlock Status Notes */}
        <div className="p-2 rounded-xl bg-[#121622] border border-[#1e2538] text-[10px] text-slate-300">
          {drawoutPosition === 'CONNECTED' && (
            <div className="flex items-center gap-1.5 text-emerald-300">
              <ShieldCheck className="w-3.5 h-3.5 shrink-0 text-emerald-400" />
              <span>Service Position: Main bus stabs engaged. Breaker feeds load when closed.</span>
            </div>
          )}
          {drawoutPosition === 'TEST' && (
            <div className="flex items-center gap-1.5 text-amber-300">
              <Unlock className="w-3.5 h-3.5 shrink-0 text-amber-400" />
              <span>Test Position: Shutters closed over main stabs. Auxiliary control energized for testing (0A to load).</span>
            </div>
          )}
          {drawoutPosition === 'DISCONNECTED' && (
            <div className="flex items-center gap-1.5 text-rose-300">
              <Lock className="w-3.5 h-3.5 shrink-0 text-rose-400" />
              <span>Isolated: Carriage withdrawn on rails. Mechanically LOCKED OPEN (cannot close).</span>
            </div>
          )}
        </div>

        {/* Breaker Physical Close & Open Manual Controls (48px Touch Targets) */}
        <div className="grid grid-cols-2 gap-2 pt-1">
          <button
            type="button"
            onClick={closeAcb}
            disabled={isClosed}
            className={`py-2 px-3 rounded-xl border text-xs font-mono font-bold transition-all min-h-[48px] flex items-center justify-center gap-1.5 cursor-pointer active:scale-95 ${
              isClosed
                ? 'bg-emerald-950/80 text-emerald-400 border-emerald-700/80 cursor-default'
                : isDisconnected || isVoltageDipTrip
                ? 'bg-[#181D2C] text-slate-500 border-[#2B354F] hover:border-amber-500/50'
                : 'bg-emerald-600 hover:bg-emerald-500 text-white border-emerald-400 shadow-md shadow-emerald-950'
            }`}
          >
            <Power className="w-4 h-4 text-emerald-300" />
            <span>{isClosed ? 'CLOSED (ON)' : 'Close Breaker'}</span>
          </button>

          <button
            type="button"
            onClick={openAcb}
            disabled={!isClosed}
            className={`py-2 px-3 rounded-xl border text-xs font-mono font-bold transition-all min-h-[48px] flex items-center justify-center gap-1.5 cursor-pointer active:scale-95 ${
              !isClosed
                ? 'bg-slate-900 text-slate-500 border-slate-800 cursor-default'
                : 'bg-rose-600 hover:bg-rose-500 text-white border-rose-400 shadow-md shadow-rose-950'
            }`}
          >
            <Power className="w-4 h-4 text-rose-300" />
            <span>Open (OFF)</span>
          </button>
        </div>
      </div>

      {/* SECTION 3: Undervoltage Release (UV Coil) & Voltage Dip (<70% Un) - 48px Height */}
      <div className="space-y-3 p-3 rounded-2xl bg-[#0a0d14] border border-[#1E2538]">
        <div className="flex items-center justify-between text-xs font-bold text-slate-300 pb-1 border-b border-[#1e2538]">
          <span className="flex items-center gap-1.5">
            <Zap className="w-3.5 h-3.5 text-cyan-400" />
            UV Coil Voltage Dip (<span className="text-rose-400">&lt; 70% Un</span>)
          </span>
          <span className={`text-[10px] font-mono font-bold px-1.5 py-0.5 rounded border ${
            controlVoltagePercent >= 70
              ? 'text-emerald-400 bg-emerald-950/60 border-emerald-800'
              : 'text-red-400 bg-red-950/80 border-red-700 animate-pulse'
          }`}>
            {controlVoltageV}V ({controlVoltagePercent}%)
          </span>
        </div>

        {/* Voltage Dip Slider */}
        <TouchSlider
          label="Control Voltage (Un = 230V)"
          value={controlVoltagePercent}
          min={0}
          max={100}
          step={5}
          unit="%"
          onChange={setControlVoltagePercent}
          presets={[0, 50, 70, 85, 100]}
          color={controlVoltagePercent < 70 ? "#EF4444" : "#10B981"}
          subtext={`V = ${controlVoltageV}V AC. Per IEC 60947-2, UV coil trips at < 70% (161V) and locks out closing.`}
        />

        {/* Quick Voltage Dip Presets (48px Touch Targets) */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
          <button
            type="button"
            onClick={() => setControlVoltagePercent(100)}
            className={`py-2 px-1 rounded-xl border text-[10px] font-mono font-bold transition-all min-h-[48px] flex flex-col items-center justify-center cursor-pointer active:scale-95 ${
              controlVoltagePercent === 100
                ? 'bg-emerald-600 text-white border-emerald-400 shadow-md'
                : 'bg-[#181D2C] text-slate-400 border-[#2B354F] hover:text-slate-200'
            }`}
          >
            <span>100% (230V)</span>
            <span className="text-[8px] font-sans opacity-80">Normal</span>
          </button>

          <button
            type="button"
            onClick={() => setControlVoltagePercent(85)}
            className={`py-2 px-1 rounded-xl border text-[10px] font-mono font-bold transition-all min-h-[48px] flex flex-col items-center justify-center cursor-pointer active:scale-95 ${
              controlVoltagePercent === 85
                ? 'bg-blue-600 text-white border-blue-400 shadow-md'
                : 'bg-[#181D2C] text-slate-400 border-[#2B354F] hover:text-slate-200'
            }`}
          >
            <span>85% (195V)</span>
            <span className="text-[8px] font-sans opacity-80">Min Close</span>
          </button>

          <button
            type="button"
            onClick={() => setControlVoltagePercent(60)}
            className={`py-2 px-1 rounded-xl border text-[10px] font-mono font-bold transition-all min-h-[48px] flex flex-col items-center justify-center cursor-pointer active:scale-95 ${
              controlVoltagePercent === 60
                ? 'bg-red-600 text-white border-red-400 shadow-md animate-pulse'
                : 'bg-[#181D2C] text-slate-400 border-[#2B354F] hover:text-slate-200'
            }`}
          >
            <span>60% (138V)</span>
            <span className="text-[8px] font-sans opacity-80 text-rose-300 font-bold">Dip Trip</span>
          </button>

          <button
            type="button"
            onClick={() => setControlVoltagePercent(0)}
            className={`py-2 px-1 rounded-xl border text-[10px] font-mono font-bold transition-all min-h-[48px] flex flex-col items-center justify-center cursor-pointer active:scale-95 ${
              controlVoltagePercent === 0
                ? 'bg-red-700 text-white border-red-400 shadow-md'
                : 'bg-[#181D2C] text-slate-400 border-[#2B354F] hover:text-slate-200'
            }`}
          >
            <span>0V (Blackout)</span>
            <span className="text-[8px] font-sans opacity-80">E-Stop</span>
          </button>
        </div>
      </div>

      {/* SECTION 4: Icw 50kA Withstand Duration Toggle (1s vs 3s) - 48px Height */}
      <div className="space-y-2 p-3 rounded-2xl bg-[#0a0d14] border border-[#1E2538]">
        <div className="flex items-center justify-between text-xs font-bold text-slate-300">
          <span className="flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-amber-400" />
            Icw Withstand (50kA Cat B)
          </span>
          <span className="text-[11px] font-mono text-amber-400 font-bold">50kA @ {icwDurationSec}s</span>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => setIcwDurationSec(1.0)}
            className={`py-2 px-3 rounded-xl border text-xs font-mono font-bold transition-all min-h-[48px] flex flex-col items-center justify-center cursor-pointer active:scale-95 ${
              icwDurationSec === 1.0
                ? 'bg-amber-600 text-black border-amber-300 shadow-md shadow-amber-950 font-black'
                : 'bg-[#181D2C] text-slate-400 border-[#2B354F] hover:text-slate-200'
            }`}
          >
            <span>50 kA / 1.0s</span>
            <span className="text-[9px] font-sans opacity-80">Standard Incomer</span>
          </button>

          <button
            type="button"
            onClick={() => setIcwDurationSec(3.0)}
            className={`py-2 px-3 rounded-xl border text-xs font-mono font-bold transition-all min-h-[48px] flex flex-col items-center justify-center cursor-pointer active:scale-95 ${
              icwDurationSec === 3.0
                ? 'bg-amber-600 text-black border-amber-300 shadow-md shadow-amber-950 font-black'
                : 'bg-[#181D2C] text-slate-400 border-[#2B354F] hover:text-slate-200'
            }`}
          >
            <span>50 kA / 3.0s</span>
            <span className="text-[9px] font-sans opacity-80">Heavy Duty Busway</span>
          </button>
        </div>
      </div>

      {/* SECTION 5: MicroLogic LSI 4 Rotary Dials (Ir, Isd, tsd, Ii) */}
      <div className="space-y-3 p-3 rounded-2xl bg-[#0a0d14] border border-[#1E2538]">
        <div className="flex items-center justify-between text-xs font-bold text-slate-300 pb-1 border-b border-[#1e2538]">
          <span className="flex items-center gap-1.5">
            <Sliders className="w-3.5 h-3.5 text-cyan-400" />
            MicroLogic LSI Electronic Dials
          </span>
          <span className="text-[10px] font-mono text-cyan-400 font-bold">L-S-I RMS Tuning</span>
        </div>

        {/* Dial 1: Long Time Overload Ir */}
        <TouchSlider
          label="Long Time Pickup (Ir)"
          value={irMultiplier}
          min={0.4}
          max={1.0}
          step={0.05}
          unit="× In"
          onChange={setIrMultiplier}
          presets={[0.4, 0.6, 0.8, 0.9, 1.0]}
          color="#10B981"
          subtext={`Ir = ${(ratingA * irMultiplier).toFixed(0)} A continuous threshold`}
        />

        {/* Dial 2: Short Time Pickup Isd */}
        <TouchSlider
          label="Short Time Pickup (Isd)"
          value={isdMultiplier}
          min={1.5}
          max={10.0}
          step={0.5}
          unit="× Ir"
          onChange={setIsdMultiplier}
          presets={[2.0, 4.0, 6.0, 8.0, 10.0]}
          color="#3B82F6"
          subtext={`Isd = ${(ratingA * irMultiplier * isdMultiplier).toFixed(0)} A short-circuit pickup`}
        />

        {/* Dial 3: Short Time Delay tsd */}
        <TouchSlider
          label="Short Time Delay (tsd)"
          value={tsdSec}
          min={0.1}
          max={0.5}
          step={0.05}
          unit="s"
          onChange={setTsdSec}
          presets={[0.1, 0.2, 0.3, 0.4, 0.5]}
          color="#3B82F6"
          subtext="Definite selective grading delay for Category B coordination"
        />

        {/* Dial 4: Instantaneous Pickup Ii */}
        <TouchSlider
          label="Instantaneous Pickup (Ii)"
          value={iiMultiplier}
          min={2.0}
          max={15.0}
          step={1.0}
          unit="× Ir"
          onChange={setIiMultiplier}
          presets={[4.0, 6.0, 8.0, 10.0, 12.0]}
          color="#A855F7"
          subtext={`Ii = ${(ratingA * irMultiplier * iiMultiplier).toFixed(0)} A sub-cycle self protection`}
        />
      </div>

      {/* SECTION 6: Prospective Short-Circuit Fault Current Slider */}
      <div className="space-y-3 p-3 rounded-2xl bg-[#0a0d14] border border-[#1E2538]">
        <div className="flex items-center justify-between text-xs font-bold text-slate-300">
          <span className="flex items-center gap-1.5">
            <Zap className="w-3.5 h-3.5 text-red-400" />
            Prospective Short-Circuit Fault
          </span>
          <span className="text-[11px] font-mono text-red-400 font-bold">
            {(faultCurrentA / 1000).toFixed(1)} kA ({faultCurrentA} A)
          </span>
        </div>

        <TouchSlider
          label="Prospective Short-Circuit Ik"
          value={faultCurrentA}
          min={500}
          max={120000}
          step={500}
          unit="A"
          onChange={setFaultCurrentA}
          presets={[2000, 8000, 25000, 50000, 85000]}
          color="#EF4444"
          subtext="Simulate main switchboard fault or downstream short-circuit"
        />
      </div>

      {/* SECTION 7: Action Triggers (Inject Fault & Reset) */}
      <div className="pt-2 space-y-2">
        <button
          type="button"
          onClick={injectFault}
          disabled={isSimulating || isTripped || drawoutPosition !== 'CONNECTED' || !isClosed}
          className={`w-full py-3 px-4 rounded-xl text-xs font-bold font-mono transition-all flex items-center justify-center gap-2 cursor-pointer shadow-lg active:scale-98 min-h-[48px] ${
            isTripped || drawoutPosition !== 'CONNECTED' || !isClosed
              ? 'bg-slate-800 text-slate-500 border border-slate-700 cursor-not-allowed'
              : 'bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 text-white shadow-red-950/60 border border-red-400/40 animate-pulse'
          }`}
        >
          <Zap className="w-4 h-4 text-yellow-300" />
          <span>{isSimulating ? 'Simulating Fault...' : 'Inject Short-Circuit Fault'}</span>
        </button>

        <button
          type="button"
          onClick={resetAcb}
          className="w-full py-3 px-4 rounded-xl text-xs font-bold font-mono bg-[#181D2C] hover:bg-[#222A40] text-slate-200 border border-[#2B354F] transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-98 min-h-[48px]"
        >
          <RotateCcw className="w-4 h-4 text-slate-400" />
          <span>Reset ACB & Charge Mechanism</span>
        </button>
        <LabCompactFooter />
      </div>
    </div>
  );
}
