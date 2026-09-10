import React, { useState } from 'react';
import { useMccbStore } from '../../store/useMccbStore.js';
import TouchSlider from '../ui/TouchSlider.jsx';
import ActionSheet, { ActionSheetTrigger } from '../ui/ActionSheet.jsx';
import WhyButton from '../ui/WhyButton.jsx';
import ShareScenarioButton from '../ui/ShareScenarioButton.jsx';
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
  Flame,
  Clock
} from 'lucide-react';
import { 
  TRIP_UNIT_TYPES, 
  MCCB_RATINGS, 
  MCCB_ICU_OPTIONS, 
  MCCB_ICS_PERCENTAGES 
} from '../../core/mccb/mccbPhysics.js';

export default function MccbLeftPanel() {
  const tripUnitType = useMccbStore((s) => s.tripUnitType);
  const ratingA = useMccbStore((s) => s.ratingA);
  const irMultiplier = useMccbStore((s) => s.irMultiplier);
  const isdMultiplier = useMccbStore((s) => s.isdMultiplier);
  const tsdSec = useMccbStore((s) => s.tsdSec);
  const iiMultiplier = useMccbStore((s) => s.iiMultiplier);
  const icukA = useMccbStore((s) => s.icukA);
  const icsPercent = useMccbStore((s) => s.icsPercent);
  const systemVoltageV = useMccbStore((s) => s.systemVoltageV);
  const loadCurrentA = useMccbStore((s) => s.loadCurrentA);
  const faultCurrentA = useMccbStore((s) => s.faultCurrentA);
  const isSimulating = useMccbStore((s) => s.isSimulating);
  const mccbState = useMccbStore((s) => s.mccbState);
  
  const setTripUnitType = useMccbStore((s) => s.setTripUnitType);
  const setRatingA = useMccbStore((s) => s.setRatingA);
  const setIrMultiplier = useMccbStore((s) => s.setIrMultiplier);
  const setIsdMultiplier = useMccbStore((s) => s.setIsdMultiplier);
  const setTsdSec = useMccbStore((s) => s.setTsdSec);
  const setIiMultiplier = useMccbStore((s) => s.setIiMultiplier);
  const setIcukA = useMccbStore((s) => s.setIcukA);
  const setIcsPercent = useMccbStore((s) => s.setIcsPercent);
  const setLoadCurrentA = useMccbStore((s) => s.setLoadCurrentA);
  const setFaultCurrentA = useMccbStore((s) => s.setFaultCurrentA);
  const injectFault = useMccbStore((s) => s.injectFault);
  const resetMccb = useMccbStore((s) => s.resetMccb);

  const [activeSheet, setActiveSheet] = useState(null);

  const isTripped = mccbState === 'TRIPPED';
  const Ir = (ratingA * irMultiplier).toFixed(0);
  const Isd = (ratingA * irMultiplier * isdMultiplier).toFixed(0);
  const Ii = (ratingA * irMultiplier * iiMultiplier).toFixed(0);

  const ratingOptions = MCCB_RATINGS.map(r => ({
    value: r,
    label: `${r} A Frame`,
    subtext: `Standard industrial MCCB frame rating In = ${r}A`,
    badge: `${r}A`
  }));

  const icuOptions = MCCB_ICU_OPTIONS.map(cap => ({
    value: cap,
    label: `${cap} kA Ultimate Breaking Capacity (Icu)`,
    subtext: cap <= 36 ? 'Commercial / Light industrial distribution' : 'Heavy industrial main switchboard',
    badge: `${cap}kA`
  }));

  const icsOptions = MCCB_ICS_PERCENTAGES.map(pct => ({
    value: pct,
    label: `${pct}% Icu Service Breaking Capacity (Ics)`,
    subtext: `${((icukA * pct) / 100).toFixed(0)} kA serviceable after interruption`,
    badge: `${pct}%`
  }));

  return (
    <div className="flex flex-col h-full bg-[#12151E] border-r border-[#1E2538] overflow-y-auto select-none p-3 sm:p-4 space-y-4">
      {/* Header Title */}
      <div className="flex items-center justify-between pb-3 border-b border-[#1E2538]">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-emerald-600/20 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
            <Cpu className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-slate-100 tracking-tight">MCCB Lab Setup</h2>
            <p className="text-[10px] text-slate-400 font-mono">IEC 60947-2 Standard</p>
          </div>
        </div>

        <button
          type="button"
          onClick={resetMccb}
          className="p-2 rounded-xl bg-[#0a0d14] border border-[#1E2538] text-slate-400 hover:text-slate-200 hover:border-slate-600 transition-all cursor-pointer min-w-10 min-h-10 flex items-center justify-center"
          title="Reset MCCB"
        >
          <RotateCcw className="w-4 h-4" />
        </button>
      </div>

      {/* SECTION 1: Trip Unit Type Chips (Thermal-Magnetic / Electronic LSI) */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs font-bold text-slate-300">
          <span className="flex items-center gap-1.5">
            <Layers className="w-3.5 h-3.5 text-emerald-400" />
            Trip Unit Architecture
            <WhyButton topic="mccbFrame" />
          </span>
          <span 
            className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-teal-950/80 text-teal-300 border border-teal-800/50 cursor-help"
            title="Model reference: methods of IEC 60947-2. Independent educational implementation â€” not affiliated with or approved by IEC."
          >
            IEC 60947-2
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2">
          {TRIP_UNIT_TYPES.map((type) => {
            const isSelected = tripUnitType === type.id;
            return (
              <button
                key={type.id}
                type="button"
                onClick={() => setTripUnitType(type.id)}
                className={`min-h-[54px] p-2.5 rounded-xl border text-left transition-all cursor-pointer flex flex-col justify-between ${
                  isSelected
                    ? 'bg-[#152422] border-[#10B981] shadow-lg shadow-emerald-950/50 ring-1 ring-[#10B981]'
                    : 'bg-[#0a0d14] border-[#1E2538] hover:border-slate-600'
                }`}
              >
                <span className={`text-xs font-bold ${isSelected ? 'text-white' : 'text-slate-300'}`}>
                  {type.name.split(' ')[0]} {type.name.split(' ')[1]}
                </span>
                <span className="text-[9px] font-mono text-slate-400">
                  {type.badge}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* SECTION 2: Frame Rating & Breaking Capacities (In, Icu, Ics) */}
      <div className="space-y-2 pt-1 border-t border-[#1E2538]/60">
        <div className="flex items-center justify-between text-xs font-bold text-slate-300">
          <span className="flex items-center gap-1.5">
            <Gauge className="w-3.5 h-3.5 text-blue-400" />
            Rating & Breaking Capacity
            <WhyButton topic="breakingCapacity" />
          </span>
          <span className="text-[10px] font-mono text-slate-400">IEC 60947-2</span>
        </div>

        <div className="grid grid-cols-3 gap-2">
          {/* In Frame Rating Trigger */}
          <div className="flex-1">
            <ActionSheetTrigger
              label="Frame (In)"
              value={`${ratingA} A`}
              subtitle="Rated current"
              badge="In"
              onClick={() => setActiveSheet('rating')}
            />
          </div>

          {/* Icu Trigger */}
          <div className="flex-1">
            <ActionSheetTrigger
              label="Breaking (Icu)"
              value={`${icukA} kA`}
              subtitle="Ultimate capacity"
              badge="Icu"
              onClick={() => setActiveSheet('icu')}
            />
          </div>

          {/* Ics % Trigger */}
          <div className="flex-1">
            <ActionSheetTrigger
              label="Service (Ics)"
              value={`${icsPercent}%`}
              subtitle={`${((icukA * icsPercent) / 100).toFixed(0)}kA`}
              badge="Ics"
              onClick={() => setActiveSheet('ics')}
            />
          </div>
        </div>
      </div>

      {/* SECTION 3: LSI Adjustment Sliders / Dials */}
      <div className="space-y-3 pt-1 border-t border-[#1E2538]/60">
        <div className="flex items-center justify-between text-xs font-bold text-slate-300">
          <span className="flex items-center gap-1.5">
            <Sliders className="w-3.5 h-3.5 text-emerald-400" />
            Trip Unit Dials & Settings
            <WhyButton topic="mccbIr" />
          </span>
          <span className="text-[10px] font-mono text-emerald-300 bg-emerald-950 px-1.5 py-0.5 rounded border border-emerald-800">
            Ir = {Ir}A â€¢ Ii = {Ii}A
          </span>
        </div>

        {/* L: Ir Overload Slider (0.4 - 1.0 x In) */}
        <div className="p-3 bg-[#0a0d14] rounded-xl border border-[#1E2538] space-y-1">
          <div className="flex items-center justify-between">
            <div className="flex-1">
              <TouchSlider
                label="L - Long Time Pickup (Ir)"
                subtitle={`Continuous overload threshold: ${Ir} A`}
                value={irMultiplier}
                min={0.4}
                max={1.0}
                step={0.05}
                unit="Ã— In"
                valueFormatter={(v) => `${v.toFixed(2)} Ã— In (${(ratingA * v).toFixed(0)}A)`}
                onChange={setIrMultiplier}
                color="emerald"
                presets={[
                  { label: '0.4Ã—', value: 0.4 },
                  { label: '0.6Ã—', value: 0.6 },
                  { label: '0.8Ã—', value: 0.8 },
                  { label: '1.0Ã—', value: 1.0 }
                ]}
              />
            </div>
            <WhyButton topic="mccbIr" />
          </div>
        </div>

        {tripUnitType === 'ELECTRONIC_LSI' && (
          <>
            {/* S: Isd Short-Time Pickup Slider (2.0 - 10.0 x Ir) */}
            <div className="p-3 bg-[#0a0d14] rounded-xl border border-[#1E2538] space-y-1">
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <TouchSlider
                    label="S - Short Time Pickup (Isd)"
                    subtitle={`Selective short-circuit threshold: ${Isd} A`}
                    value={isdMultiplier}
                    min={2.0}
                    max={10.0}
                    step={0.5}
                    unit="Ã— Ir"
                    valueFormatter={(v) => `${v.toFixed(1)} Ã— Ir (${(ratingA * irMultiplier * v).toFixed(0)}A)`}
                    onChange={setIsdMultiplier}
                    color="blue"
                    presets={[
                      { label: '2Ã—', value: 2.0 },
                      { label: '4Ã—', value: 4.0 },
                      { label: '6Ã—', value: 6.0 },
                      { label: '8Ã—', value: 8.0 },
                      { label: '10Ã—', value: 10.0 }
                    ]}
                  />
                </div>
                <WhyButton topic="mccbIsd" />
              </div>
            </div>

            {/* tsd: Short-Time Delay Slider (0.1 - 0.5s) */}
            <div className="p-3 bg-[#0a0d14] rounded-xl border border-[#1E2538] space-y-1">
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <TouchSlider
                    label="tsd - Short Time Delay"
                    subtitle="Intentional grading delay for selective clearance"
                    value={tsdSec}
                    min={0.1}
                    max={0.5}
                    step={0.05}
                    unit="s"
                    valueFormatter={(v) => `${v.toFixed(2)} s (${(v * 1000).toFixed(0)} ms)`}
                    onChange={setTsdSec}
                    color="amber"
                    presets={[
                      { label: '0.1s', value: 0.1 },
                      { label: '0.2s', value: 0.2 },
                      { label: '0.3s', value: 0.3 },
                      { label: '0.5s', value: 0.5 }
                    ]}
                  />
                </div>
                <WhyButton topic="mccbTsd" />
              </div>
            </div>
          </>
        )}

        {/* I: Ii Instantaneous Pickup Slider (2 - 12 x Ir) */}
        <div className="p-3 bg-[#0a0d14] rounded-xl border border-[#1E2538] space-y-1">
          <div className="flex items-center justify-between">
            <div className="flex-1">
              <TouchSlider
                label="I - Instantaneous Pickup (Ii)"
                subtitle={`Un-delayed fast trip latch (0.01s): ${Ii} A`}
                value={iiMultiplier}
                min={2.0}
                max={14.0}
                step={1.0}
                unit="Ã— Ir"
                valueFormatter={(v) => `${v.toFixed(0)} Ã— Ir (${(ratingA * irMultiplier * v).toFixed(0)}A)`}
                onChange={setIiMultiplier}
                color="purple"
                presets={[
                  { label: '4Ã—', value: 4.0 },
                  { label: '6Ã—', value: 6.0 },
                  { label: '8Ã—', value: 8.0 },
                  { label: '10Ã— (800A)', value: 10.0 },
                  { label: '12Ã—', value: 12.0 }
                ]}
              />
            </div>
            <WhyButton topic="mccbIi" />
          </div>
        </div>
      </div>

      {/* SECTION 4: Injected Currents (Normal Load 0-250A & Fault 0-10kA) */}
      <div className="space-y-3 pt-1 border-t border-[#1E2538]/60">
        <div className="flex items-center justify-between text-xs font-bold text-slate-300">
          <span className="flex items-center gap-1.5">
            <Activity className="w-3.5 h-3.5 text-red-400" />
            Current Injection
            <WhyButton topic="faultCurrent" />
          </span>
          <span className="text-[10px] font-mono text-slate-400">Load & Fault</span>
        </div>

        {/* Normal Load Current Slider (0 - 250A) */}
        <div className="p-3 bg-[#0a0d14] rounded-xl border border-[#1E2538] space-y-1">
          <TouchSlider
            label="Steady Load Current"
            value={loadCurrentA}
            min={0}
            max={250}
            step={5}
            unit="A"
            onInput={setLoadCurrentA}
            onChange={setLoadCurrentA}
            color="blue"
            presets={[
              { label: '30A', value: 30 },
              { label: '60A', value: 60 },
              { label: '100A', value: 100 },
              { label: '160A', value: 160 },
              { label: '250A', value: 250 }
            ]}
          />
        </div>

        {/* Prospective Fault Current Slider (0 - 10000A red track) */}
        <div className="p-3 bg-[#150a0e] rounded-xl border border-red-900/40 space-y-1">
          <TouchSlider
            label="Prospective Short-Circuit Current (Ik)"
            subtitle="Simulated fault current applied across the breaker"
            value={faultCurrentA}
            min={100}
            max={10000}
            step={25}
            unit="A"
            valueFormatter={(v) => v >= 1000 ? `${(v / 1000).toFixed(2)} kA (${v} A)` : `${v} A`}
            hapticBase={ratingA}
            hapticMultipliers={[1.05, 2, 4, 8]}
            onInput={setFaultCurrentA}
            onChange={setFaultCurrentA}
            color="red"
            presets={[
              { label: '200A (L Overload)', value: 200 },
              { label: '500A (S Trip 0.2s)', value: 500 },
              { label: '900A (I Trip 0.01s)', value: 900 },
              { label: '2.5kA', value: 2500 },
              { label: '5kA', value: 5000 }
            ]}
          />
        </div>
      </div>

      {/* SECTION 5: Big 56px Red Fault Injection Button */}
      <div className="pt-2">
        <button
          type="button"
          onClick={injectFault}
          disabled={isSimulating}
          className={`w-full min-h-14 py-3.5 px-4 rounded-2xl font-black text-sm uppercase tracking-wider flex items-center justify-center gap-2.5 transition-all shadow-xl cursor-pointer active:scale-98 ${
            isTripped
              ? 'bg-linear-to-r from-red-600 to-rose-700 hover:from-red-500 hover:to-rose-600 text-white shadow-red-950/80 border border-red-400/50'
              : isSimulating
              ? 'bg-amber-600 text-white animate-pulse border border-amber-400'
              : 'bg-linear-to-r from-red-600 via-rose-600 to-red-700 hover:from-red-500 hover:to-rose-500 text-white shadow-red-950/80 border border-red-400/50'
          }`}
        >
          <Zap className={`w-5 h-5 ${isSimulating ? 'animate-bounce' : 'text-yellow-300'}`} />
          <span>{isSimulating ? 'Clearing Fault...' : isTripped ? 'Re-Inject Fault' : 'INJECT FAULT (56px)'}</span>
        </button>
        <ShareScenarioButton className="w-full mt-2" />
        <LabCompactFooter />
      </div>

      {/* Action Sheets for In, Icu, and Ics */}
      <ActionSheet
        isOpen={activeSheet === 'rating'}
        onClose={() => setActiveSheet(null)}
        title="MCCB Frame Nominal Rating (In)"
        options={ratingOptions}
        selectedValue={ratingA}
        onSelect={(val) => setRatingA(val)}
      />

      <ActionSheet
        isOpen={activeSheet === 'icu'}
        onClose={() => setActiveSheet(null)}
        title="Ultimate Breaking Capacity (Icu)"
        options={icuOptions}
        selectedValue={icukA}
        onSelect={(val) => setIcukA(val)}
      />

      <ActionSheet
        isOpen={activeSheet === 'ics'}
        onClose={() => setActiveSheet(null)}
        title="Service Breaking Capacity (% Icu)"
        options={icsOptions}
        selectedValue={icsPercent}
        onSelect={(val) => setIcsPercent(val)}
      />
    </div>
  );
}

