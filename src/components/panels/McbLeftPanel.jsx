/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * 
 * SmartPanel Control Panel for MCB Lab (IEC 60898-1)
 */

import React, { useState } from 'react';
import { useMcbStore } from '../../store/useMcbStore.js';
import TouchSlider from '../ui/TouchSlider.jsx';
import ActionSheet from '../ui/ActionSheet.jsx';
import WhyButton from '../ui/WhyButton.jsx';
import LabCompactFooter from '../layout/LabCompactFooter.jsx';
import { 
  Zap, 
  RotateCcw, 
  Cpu, 
  Layers, 
  Sparkles, 
  Gauge, 
  CheckCircle2, 
  AlertTriangle, 
  Award, 
  X, 
  Sliders,
  ChevronDown
} from 'lucide-react';
import { 
  MCB_CURVES, 
  MCB_RATINGS, 
  MCB_ICU_OPTIONS, 
  mcbTripTime, 
  getMcbTripMechanism, 
  checkIEC60898Compliance, 
  getMcbToleranceBandInfo 
} from '../../core/mcb/mcbPhysics.js';

export default function McbLeftPanel() {
  const curve = useMcbStore((s) => s.curve);
  const ratingA = useMcbStore((s) => s.ratingA);
  const icukA = useMcbStore((s) => s.icukA);
  const systemVoltageV = useMcbStore((s) => s.systemVoltageV);
  const loadCurrentA = useMcbStore((s) => s.loadCurrentA);
  const faultCurrentA = useMcbStore((s) => s.faultCurrentA);
  const isSimulating = useMcbStore((s) => s.isSimulating);
  const mcbState = useMcbStore((s) => s.mcbState);
  const bimetalTempC = useMcbStore((s) => s.bimetalTempC);

  const setCurve = useMcbStore((s) => s.setCurve);
  const setRatingA = useMcbStore((s) => s.setRatingA);
  const setIcu = useMcbStore((s) => s.setIcu);
  const setSystemVoltage = useMcbStore((s) => s.setSystemVoltage);
  const updateLoadCurrent = useMcbStore((s) => s.updateLoadCurrent);
  const updateFaultCurrent = useMcbStore((s) => s.updateFaultCurrent);
  const triggerFault = useMcbStore((s) => s.triggerFault);
  const resetMcb = useMcbStore((s) => s.resetMcb);

  // Active Scenario Preset: 'lighting_b10' | 'sockets_c16' | 'motor_d20' | 'custom'
  const [scenarioPreset, setScenarioPreset] = useState('sockets_c16');

  // ActionSheet open state: null | 'curve' | 'rating' | 'icu' | 'voltage'
  const [activeSheet, setActiveSheet] = useState(null);

  // Quiz Banner Dismissal state (stored in localStorage)
  const [quizDismissed, setQuizDismissed] = useState(() => {
    try {
      return localStorage.getItem('psl_mcb_quiz_dismissed') === 'true';
    } catch (e) {
      return false;
    }
  });

  const dismissQuiz = () => {
    setQuizDismissed(true);
    try {
      localStorage.setItem('psl_mcb_quiz_dismissed', 'true');
    } catch (e) {}
  };

  const isTripped = mcbState === 'TRIPPED' || mcbState === 'FAILED_EXPLODED';
  const curveInfo = MCB_CURVES.find(c => c.id === curve) || MCB_CURVES[1];
  const faultMultiple = +(faultCurrentA / ratingA).toFixed(1);
  const predictedMechanism = getMcbTripMechanism(faultCurrentA, ratingA, curve);
  const predictedTripSec = mcbTripTime(faultCurrentA, ratingA, curve);
  const iecCompliance = checkIEC60898Compliance(ratingA, faultCurrentA, predictedTripSec);

  // Apply Presets
  const applyPreset = (presetKey) => {
    setScenarioPreset(presetKey);
    if (presetKey === 'lighting_b10') {
      setCurve('B');
      setRatingA(10);
      setIcu(6);
      setSystemVoltage(230);
      updateLoadCurrent(6);
      updateFaultCurrent(40);
    } else if (presetKey === 'sockets_c16') {
      setCurve('C');
      setRatingA(16);
      setIcu(6);
      setSystemVoltage(230);
      updateLoadCurrent(10);
      updateFaultCurrent(120);
    } else if (presetKey === 'motor_d20') {
      setCurve('D');
      setRatingA(20);
      setIcu(10);
      setSystemVoltage(400);
      updateLoadCurrent(14);
      updateFaultCurrent(300);
    }
  };

  // ActionSheet Options
  const curveOptions = MCB_CURVES.map((c) => ({
    value: c.id,
    label: `Type ${c.id} Breaker (${c.multiplierRange} In)`,
    subtext: c.applications,
    badge: `Mag: ${c.multiplierRange}`
  }));

  const ratingOptions = MCB_RATINGS.map((r) => ({
    value: r,
    label: `${r} A Rated Ampacity (In)`,
    subtext: `Standard miniature breaker rating In = ${r}A`,
    badge: `${r}A`
  }));

  const icuOptions = MCB_ICU_OPTIONS.map((cap) => ({
    value: cap,
    label: `${cap} kA Breaking Capacity (Icu)`,
    subtext: cap === 6 ? 'Domestic / Commercial consumer units' : 'Industrial distribution boards',
    badge: `${cap}kA`
  }));

  const voltageOptions = [
    { value: 230, label: '230 V AC (1-Phase LV)', subtext: 'Domestic & office sub-circuit loads', badge: '1-Phase' },
    { value: 400, label: '400 V AC (3-Phase European)', subtext: 'Industrial feeder distribution board', badge: '3-Phase' }
  ];

  return (
    <div className="flex flex-col h-full bg-[#12151E] border-r border-[#1E2538] select-none p-3 space-y-3 justify-between overflow-y-auto">
      {/* SECTION 1: HEADER & SCENARIO PRESETS */}
      <div className="space-y-2.5">
        {/* Header Title */}
        <div className="flex items-center justify-between pb-2 border-b border-[#1E2538]">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-blue-600/20 border border-blue-500/30 flex items-center justify-center text-blue-400">
              <Cpu className="w-3.5 h-3.5" />
            </div>
            <div>
              <h2 className="text-xs font-bold text-slate-100 tracking-tight">MCB SmartPanel Setup</h2>
              <p className="text-[9.5px] text-slate-400 font-mono">IEC 60898-1 Dual Release</p>
            </div>
          </div>

          <button
            type="button"
            onClick={resetMcb}
            className="p-1.5 rounded-lg bg-[#0a0d14] border border-[#1E2538] text-slate-400 hover:text-slate-200 hover:border-slate-600 transition-all cursor-pointer flex items-center justify-center min-w-9 min-h-9"
            title="Reset Breaker"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Preset Chips */}
        <div className="space-y-1">
          <div className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-wider flex items-center justify-between">
            <span>Scenario Presets</span>
            <WhyButton topicKey="mcbCurve" />
          </div>
          <div className="grid grid-cols-4 gap-1">
            <button
              type="button"
              onClick={() => applyPreset('lighting_b10')}
              className={`py-1.5 px-1 rounded-lg text-[10px] font-mono font-bold border transition-all text-center cursor-pointer ${
                scenarioPreset === 'lighting_b10'
                  ? 'bg-blue-950 text-blue-300 border-blue-600 shadow-sm'
                  : 'bg-[#0a0d14] text-slate-400 border-[#1E2538] hover:border-slate-600'
              }`}
            >
              Lighting B10
            </button>
            <button
              type="button"
              onClick={() => applyPreset('sockets_c16')}
              className={`py-1.5 px-1 rounded-lg text-[10px] font-mono font-bold border transition-all text-center cursor-pointer ${
                scenarioPreset === 'sockets_c16'
                  ? 'bg-blue-950 text-blue-300 border-blue-600 shadow-sm'
                  : 'bg-[#0a0d14] text-slate-400 border-[#1E2538] hover:border-slate-600'
              }`}
            >
              Sockets C16
            </button>
            <button
              type="button"
              onClick={() => applyPreset('motor_d20')}
              className={`py-1.5 px-1 rounded-lg text-[10px] font-mono font-bold border transition-all text-center cursor-pointer ${
                scenarioPreset === 'motor_d20'
                  ? 'bg-blue-950 text-blue-300 border-blue-600 shadow-sm'
                  : 'bg-[#0a0d14] text-slate-400 border-[#1E2538] hover:border-slate-600'
              }`}
            >
              Motor D20
            </button>
            <button
              type="button"
              onClick={() => setScenarioPreset('custom')}
              className={`py-1.5 px-1 rounded-lg text-[10px] font-mono font-bold border transition-all text-center cursor-pointer ${
                scenarioPreset === 'custom'
                  ? 'bg-blue-950 text-blue-300 border-blue-600 shadow-sm'
                  : 'bg-[#0a0d14] text-slate-400 border-[#1E2538] hover:border-slate-600'
              }`}
            >
              Custom
            </button>
          </div>
        </div>

        {/* PARAMETER CHIPS GRID (Curve / Rating / Icu / Voltage) */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
          {/* Chip 1: Curve */}
          <button
            type="button"
            onClick={() => setActiveSheet('curve')}
            className="p-2 rounded-xl bg-[#0a0d14] border border-[#1E2538] hover:border-blue-500/50 text-left transition-all cursor-pointer flex flex-col justify-between min-h-12"
          >
            <div className="text-[9px] font-mono text-slate-400 font-bold uppercase flex items-center justify-between">
              <span>Curve</span>
              <ChevronDown className="w-3 h-3 text-slate-500" />
            </div>
            <div className="text-xs font-mono font-extrabold text-white mt-0.5">
              Type {curve}
            </div>
          </button>

          {/* Chip 2: Rating In */}
          <button
            type="button"
            onClick={() => setActiveSheet('rating')}
            className="p-2 rounded-xl bg-[#0a0d14] border border-[#1E2538] hover:border-blue-500/50 text-left transition-all cursor-pointer flex flex-col justify-between min-h-12"
          >
            <div className="text-[9px] font-mono text-slate-400 font-bold uppercase flex items-center justify-between">
              <span>Rating In</span>
              <ChevronDown className="w-3 h-3 text-slate-500" />
            </div>
            <div className="text-xs font-mono font-extrabold text-blue-300 mt-0.5">
              {ratingA} A
            </div>
          </button>

          {/* Chip 3: Capacity Icu */}
          <button
            type="button"
            onClick={() => setActiveSheet('icu')}
            className="p-2 rounded-xl bg-[#0a0d14] border border-[#1E2538] hover:border-blue-500/50 text-left transition-all cursor-pointer flex flex-col justify-between min-h-12"
          >
            <div className="text-[9px] font-mono text-slate-400 font-bold uppercase flex items-center justify-between">
              <span>Capacity Icu</span>
              <ChevronDown className="w-3 h-3 text-slate-500" />
            </div>
            <div className="text-xs font-mono font-extrabold text-emerald-300 mt-0.5">
              {icukA} kA
            </div>
          </button>

          {/* Chip 4: Voltage Un */}
          <button
            type="button"
            onClick={() => setActiveSheet('voltage')}
            className="p-2 rounded-xl bg-[#0a0d14] border border-[#1E2538] hover:border-blue-500/50 text-left transition-all cursor-pointer flex flex-col justify-between min-h-12"
          >
            <div className="text-[9px] font-mono text-slate-400 font-bold uppercase flex items-center justify-between">
              <span>Voltage Un</span>
              <ChevronDown className="w-3 h-3 text-slate-500" />
            </div>
            <div className="text-xs font-mono font-extrabold text-purple-300 mt-0.5">
              {systemVoltageV} V
            </div>
          </button>
        </div>
      </div>

      {/* SECTION 2: TOUCH SLIDERS (LOAD & FAULT CURRENT) */}
      <div className="space-y-2.5">
        <TouchSlider
          label="Continuous Load Current (A)"
          value={loadCurrentA}
          min={0}
          max={63}
          step={1}
          unit=" A"
          onChange={updateLoadCurrent}
          subtext={`Normal load draw â€¢ In = ${ratingA}A (${(loadCurrentA / ratingA).toFixed(2)}Ã— In)`}
        />

        <TouchSlider
          label="Injected Short-Circuit / Overload Current (A)"
          value={faultCurrentA}
          min={10}
          max={1000}
          step={5}
          unit=" A"
          onChange={updateFaultCurrent}
          subtext={`Current multiple: ${faultMultiple}Ã— In (${predictedMechanism === 'MAGNETIC' ? 'âš¡ Instant Magnetic' : 'ðŸ”¥ Thermal Delay'})`}
          colorClass={faultMultiple >= curveInfo.magneticThreshold ? 'accent-red-500 text-red-400' : 'accent-amber-500 text-amber-400'}
        />
      </div>

      {/* SECTION 3: PREDICTION SUMMARY MINI-CARD & DOCKED QUIZ BANNER & PHYSICS TIPS */}
      <div className="space-y-2 bg-[#0a0d14] p-2.5 rounded-xl border border-[#1E2538]">
        {/* Prediction Header & Badge */}
        <div className="flex items-center justify-between">
          <span className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1">
            <Gauge className="w-3.5 h-3.5 text-blue-400" />
            Prediction Summary
          </span>
          <span className={`text-[9.5px] font-mono font-bold px-2 py-0.5 rounded border ${
            mcbState === 'FAILED_EXPLODED'
              ? 'bg-rose-950 text-rose-300 border-rose-800 animate-pulse'
              : predictedMechanism === 'MAGNETIC'
              ? 'bg-red-950 text-red-300 border-red-800'
              : faultMultiple >= 1.13
              ? 'bg-amber-950 text-amber-300 border-amber-800'
              : 'bg-emerald-950 text-emerald-300 border-emerald-800'
          }`}>
            {mcbState === 'FAILED_EXPLODED'
              ? 'ðŸ’¥ ICU EXCEEDED â€” EXPLODES'
              : predictedMechanism === 'MAGNETIC'
              ? 'â‰¤10 ms â€” INSTANTANEOUS (solenoid)'
              : faultMultiple >= 1.13
              ? 'THERMAL MELTING'
              : 'SAFE STEADY LOAD'}
          </span>
        </div>

        {/* Tolerance Band Honesty Chip */}
        {(() => {
          const bandInfo = getMcbToleranceBandInfo(faultCurrentA, ratingA, curve);
          if (!bandInfo.isInBand) return null;
          return (
            <div className="p-1.5 rounded-lg bg-amber-950/40 border border-amber-800/40 text-[9.5px] font-mono text-amber-300 space-y-0.5">
              <div className="font-bold flex items-center gap-1">
                <AlertTriangle className="w-3 h-3 text-amber-400 shrink-0" />
                <span>{bandInfo.chipLabel}</span>
              </div>
              <p className="text-[9px] text-slate-300 font-sans leading-tight">{bandInfo.explanation}</p>
            </div>
          );
        })()}

        {/* Catastrophic Icu Fail Warning Badge */}
        {faultCurrentA > icukA * 1000 && (
          <div className="p-1.5 rounded-lg bg-rose-950/60 border border-rose-800 text-[9.5px] font-mono text-rose-300 font-bold flex items-center gap-1.5">
            <AlertTriangle className="w-3.5 h-3.5 text-rose-400 shrink-0 animate-bounce" />
            <span>MCB WILL EXPLODE â€” prospective fault exceeds breaking capacity (increase Icu)</span>
          </div>
        )}

        {/* Thermal Memory Cooling Warning Chip */}
        {isTripped && bimetalTempC > 45 && (
          <div className="p-1.5 rounded-lg bg-[#161b29] border border-blue-800/50 text-[9.5px] font-mono text-cyan-300 flex items-center justify-between">
            <span className="flex items-center gap-1">
              <Sparkles className="w-3 h-3 text-cyan-400" />
              <span>Cooling down (reclose ready in ~{Math.ceil((bimetalTempC - 30) / 3)}s)</span>
            </span>
            <span className="text-[8.5px] text-amber-400 font-bold">âš ï¸ Pre-heated</span>
          </div>
        )}

        {/* Prediction Metrics Grid */}
        <div className="grid grid-cols-2 gap-1.5 text-[10.5px] font-mono">
          <div className="p-1.5 rounded-lg bg-[#12151E] border border-[#1E2538]">
            <div className="text-slate-400 text-[9px]">Predicted t_trip:</div>
            <div className="text-slate-100 font-bold">
              {predictedMechanism === 'MAGNETIC' ? 'â‰¤10 ms (solenoid)' : isFinite(predictedTripSec) ? `${predictedTripSec.toFixed(2)} s` : 'Hold (No Trip)'}
            </div>
          </div>
          <div className="p-1.5 rounded-lg bg-[#12151E] border border-[#1E2538]">
            <div className="text-slate-400 text-[9px]">Standard Gate:</div>
            <div className="text-emerald-400 font-bold truncate">{iecCompliance.testGate}</div>
          </div>
        </div>

        {/* MCB Physics Tips */}
        <div className="pt-1 text-[10.5px] text-slate-300 leading-relaxed font-sans space-y-1 border-t border-[#1C2336]">
          <div className="font-mono font-bold text-[9.5px] text-blue-400 flex items-center gap-1 uppercase">
            <Sparkles className="w-3 h-3 text-yellow-400" />
            MCB Physics Tips:
          </div>
          <p className="text-[10px] text-slate-400 leading-tight">
            â€¢ <strong className="text-slate-200">Bimetal Thermal Memory:</strong> Overload heating causes residual thermal deflection. Cooling time constant Ï„ â‰ˆ 120s.
          </p>
          <p className="text-[10px] text-slate-400 leading-tight">
            â€¢ <strong className="text-slate-200">Band Meaning:</strong> Type C magnetic pickup (5â€“10Ã—In) guarantees non-tripping at 5Ã— and instant trip at 10Ã—.
          </p>
          <p className="text-[10px] text-slate-400 leading-tight">
            â€¢ <strong className="text-slate-200">Nuisance Coordination:</strong> Select Type D for motor starting inrush to prevent nuisance magnetic tripping.
          </p>
        </div>

        {/* DOCKED QUIZ BANNER (Dismissible forever via localStorage) */}
        {!quizDismissed && (
          <div className="pt-1.5 border-t border-[#1E2538] flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 overflow-hidden">
              <Award className="w-4 h-4 text-yellow-400 shrink-0" />
              <div className="text-[10px] font-mono text-slate-200 truncate">
                Earn MCB Protection Certificate
              </div>
            </div>
            <div className="flex items-center gap-1 shrink-0">
              <a
                href="/certificates"
                className="px-2 py-0.5 rounded bg-blue-600 hover:bg-blue-500 text-white font-mono text-[9.5px] font-bold"
              >
                Quiz
              </a>
              <button
                type="button"
                onClick={dismissQuiz}
                className="p-0.5 text-slate-500 hover:text-slate-300 cursor-pointer"
                title="Dismiss forever"
              >
                <X className="w-3.5 h-3.5 text-slate-400 hover:text-white" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* SECTION 4: STICKY INJECT FAULT BUTTON */}
      <div className="pt-1 space-y-1.5">
        <button
          type="button"
          onClick={triggerFault}
          disabled={isSimulating}
          className={`w-full py-2.5 px-4 rounded-xl font-mono font-bold text-xs flex items-center justify-center gap-2 cursor-pointer shadow-lg transition-all active:scale-95 ${
            isSimulating
              ? 'bg-amber-600 text-white animate-pulse cursor-wait'
              : isTripped
              ? 'bg-red-600 hover:bg-red-500 text-white shadow-red-950/50'
              : 'bg-linear-to-r from-red-600 via-rose-600 to-amber-600 hover:from-red-500 hover:to-amber-500 text-white shadow-rose-950/50'
          }`}
        >
          <Zap className="w-4 h-4 fill-current" />
          <span>{isSimulating ? 'SIMULATING TRIP...' : isTripped ? 'RE-INJECT FAULT SURGE' : `INJECT ${faultCurrentA}A FAULT SURGE`}</span>
        </button>

        {/* Compact Footer Links */}
        <LabCompactFooter labId="mcb_lab" />
      </div>

      {/* ACTION SHEETS (MODALS FOR PARAMETER SELECTION) */}
      <ActionSheet
        isOpen={activeSheet === 'curve'}
        onClose={() => setActiveSheet(null)}
        title="Select Tripping Curve (B / C / D)"
        subtitle="IEC 60898-1 Magnetic Solenoid Pickup Band"
        selectedValue={curve}
        options={curveOptions}
        onSelect={(val) => setCurve(val)}
      />

      <ActionSheet
        isOpen={activeSheet === 'rating'}
        onClose={() => setActiveSheet(null)}
        title="Select Nominal Current Rating (In)"
        subtitle="Standard IEC 60898-1 breaker ampacity ratings"
        selectedValue={ratingA}
        options={ratingOptions}
        onSelect={(val) => setRatingA(val)}
      />

      <ActionSheet
        isOpen={activeSheet === 'icu'}
        onClose={() => setActiveSheet(null)}
        title="Select Rated Breaking Capacity (Icu)"
        subtitle="Maximum prospective short-circuit fault breaking limit"
        selectedValue={icukA}
        options={icuOptions}
        onSelect={(val) => setIcu(val)}
      />

      <ActionSheet
        isOpen={activeSheet === 'voltage'}
        onClose={() => setActiveSheet(null)}
        title="Select Nominal System Voltage (Un)"
        subtitle="Operating phase-to-neutral or 3-phase line voltage"
        selectedValue={systemVoltageV}
        options={voltageOptions}
        onSelect={(val) => setSystemVoltage(val)}
      />
    </div>
  );
}

