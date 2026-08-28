import React, { useState } from 'react';
import { useMcbStore } from '../../store/useMcbStore.js';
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
  Gauge
} from 'lucide-react';
import { MCB_CURVES, MCB_RATINGS, MCB_ICU_OPTIONS } from '../../core/mcb/mcbPhysics.js';

export default function McbLeftPanel() {
  const curve = useMcbStore((s) => s.curve);
  const ratingA = useMcbStore((s) => s.ratingA);
  const icukA = useMcbStore((s) => s.icukA);
  const systemVoltageV = useMcbStore((s) => s.systemVoltageV);
  const loadCurrentA = useMcbStore((s) => s.loadCurrentA);
  const faultCurrentA = useMcbStore((s) => s.faultCurrentA);
  const isSimulating = useMcbStore((s) => s.isSimulating);
  const mcbState = useMcbStore((s) => s.mcbState);
  
  const setCurve = useMcbStore((s) => s.setCurve);
  const setRatingA = useMcbStore((s) => s.setRatingA);
  const setIcu = useMcbStore((s) => s.setIcu);
  const setSystemVoltage = useMcbStore((s) => s.setSystemVoltage);
  const updateLoadCurrent = useMcbStore((s) => s.updateLoadCurrent);
  const updateFaultCurrent = useMcbStore((s) => s.updateFaultCurrent);
  const triggerFault = useMcbStore((s) => s.triggerFault);
  const resetMcb = useMcbStore((s) => s.resetMcb);

  const [activeSheet, setActiveSheet] = useState(null);

  const isTripped = mcbState === 'TRIPPED';
  const curveInfo = MCB_CURVES.find(c => c.id === curve) || MCB_CURVES[1];
  const faultMultiple = +(faultCurrentA / ratingA).toFixed(1);
  const isMag = faultCurrentA >= curveInfo.magneticThreshold * ratingA;

  const ratingOptions = MCB_RATINGS.map(r => ({
    value: r,
    label: `${r} A`,
    subtext: `Standard miniature breaker rating In = ${r}A`,
    badge: `Curve ${curve}`
  }));

  const icuOptions = MCB_ICU_OPTIONS.map(cap => ({
    value: cap,
    label: `${cap} kA Rated Icu`,
    subtext: cap === 6 ? 'Residential / Commercial standard' : 'Industrial distribution board',
    badge: `${cap}kA`
  }));

  const voltageOptions = [
    { value: 230, label: '230 V (1-Phase LV)', subtext: 'Domestic & office lighting/sockets', badge: '1-Phase' },
    { value: 400, label: '400 V (3-Phase European)', subtext: 'Industrial feeder distribution', badge: '3-Phase' }
  ];

  return (
    <div className="flex flex-col h-full bg-[#12151E] border-r border-[#1E2538] overflow-y-auto select-none p-3 sm:p-4 space-y-4">
      {/* Sticky Top Live Status Badge - Stays visible on mobile sheet */}
      <div className="sticky -top-3 sm:-top-4 z-20 bg-[#12151E]/95 backdrop-blur-md pb-2.5 pt-1 -mx-3 px-3 sm:-mx-4 sm:px-4 border-b border-[#1E2538] flex items-center justify-between gap-2 shadow-md">
        <div className="flex items-center gap-2 overflow-hidden">
          <span className={`w-2.5 h-2.5 rounded-full flex-shrink-0 ${
            isMag ? 'bg-red-500 animate-ping' : faultMultiple >= 1.13 ? 'bg-amber-400 animate-pulse' : 'bg-emerald-400'
          }`} />
          <div className="flex flex-col">
            <span className="text-[10px] font-mono text-slate-400 leading-none">Multiple</span>
            <span className="text-xs font-mono font-bold text-slate-100 truncate">
              {faultMultiple}× In ({faultCurrentA}A)
            </span>
          </div>
        </div>
        <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded border whitespace-nowrap ${
          isMag
            ? 'bg-red-950 text-red-300 border-red-800/80 shadow-sm'
            : faultMultiple >= 1.13
            ? 'bg-amber-950 text-amber-300 border-amber-800/80'
            : 'bg-emerald-950 text-emerald-300 border-emerald-800/80'
        }`}>
          {isMag ? '⚡ Instantaneous Magnetic' : faultMultiple >= 1.13 ? '🔥 Thermal Bimetal Delay' : '🛡️ Safe Steady Load'}
        </span>
      </div>

      {/* Header Title */}
      <div className="flex items-center justify-between pb-3 border-b border-[#1E2538]">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-blue-600/20 border border-blue-500/30 flex items-center justify-center text-blue-400">
            <Cpu className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-slate-100 tracking-tight">MCB Lab Setup</h2>
            <p className="text-[10px] text-slate-400 font-mono">IEC 60898-1 Standard</p>
          </div>
        </div>

        <button
          type="button"
          onClick={resetMcb}
          className="p-2 rounded-xl bg-[#0a0d14] border border-[#1E2538] text-slate-400 hover:text-slate-200 hover:border-slate-600 transition-all cursor-pointer min-w-[40px] min-h-[40px] flex items-center justify-center"
          title="Reset MCB"
        >
          <RotateCcw className="w-4 h-4" />
        </button>
      </div>

      {/* SECTION 1: MCB Tripping Curve Selection (B / C / D as chips) */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs font-bold text-slate-300">
          <span className="flex items-center gap-1.5">
            <Layers className="w-3.5 h-3.5 text-blue-400" />
            Tripping Curve (B / C / D)
            <WhyButton topicKey="mcbCurve" />
          </span>
          <span 
            className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-blue-950/80 text-blue-400 border border-blue-800/50 cursor-help"
            title="Model reference: methods of IEC 60898-1. Independent educational implementation — not affiliated with or approved by IEC."
          >
            IEC 60898-1
          </span>
        </div>

        <div className="grid grid-cols-3 gap-2">
          {MCB_CURVES.map((c) => {
            const isSelected = curve === c.id;
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => setCurve(c.id)}
                className={`min-h-[56px] p-2.5 rounded-xl border text-left transition-all cursor-pointer flex flex-col justify-between ${
                  isSelected
                    ? 'bg-[#1a233a] border-[#5B8DEF] shadow-lg shadow-blue-950/50 ring-1 ring-[#5B8DEF]'
                    : 'bg-[#0a0d14] border-[#1E2538] hover:border-slate-600'
                }`}
              >
                <div className="flex items-center justify-between w-full">
                  <span className={`text-xs font-black font-mono ${isSelected ? 'text-white' : 'text-slate-300'}`}>
                    Curve {c.id}
                  </span>
                  <span className={`text-[9px] font-mono px-1.5 py-0.5 rounded font-bold ${
                    c.id === 'B' ? 'bg-emerald-950 text-emerald-300 border border-emerald-800/60' : c.id === 'C' ? 'bg-blue-950 text-blue-300 border border-blue-800/60' : 'bg-amber-950 text-amber-300 border border-amber-800/60'
                  }`}>
                    {c.multiplierRange}
                  </span>
                </div>
                <span className="text-[10px] text-slate-400 truncate mt-0.5">
                  {c.id === 'B' ? 'Fast / Electronic' : c.id === 'C' ? 'General Purpose' : 'High Inrush'}
                </span>
              </button>
            );
          })}
        </div>

        {/* Dynamic description of curve */}
        <div className="p-2.5 rounded-xl bg-[#080A0F] border border-[#1E2538] text-xs text-slate-400 leading-relaxed">
          <strong className="text-slate-200">{curveInfo.description}:</strong> {curveInfo.applications}
        </div>
      </div>

      {/* SECTION 2: Rated Current (In) Dropdown & Chips (6A / 10A / 16A / 32A / 63A) */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs font-bold text-slate-300">
          <span className="flex items-center gap-1.5">
            <Sliders className="w-3.5 h-3.5 text-blue-400" />
            Rated Current (In)
            <WhyButton topicKey="mcbRating" />
          </span>
          <span className="text-xs font-mono font-bold text-blue-400">{ratingA} A</span>
        </div>

        {/* Dropdown ActionSheet Trigger */}
        <ActionSheetTrigger
          label="Select Rated Current (In)"
          valueDisplay={`${ratingA} A`}
          onClick={() => setActiveSheet('rating')}
          icon={Sliders}
        />

        {/* Quick touch chips (6A / 10A / 16A / 32A / 63A) */}
        <div className="grid grid-cols-5 gap-1.5 pt-0.5">
          {MCB_RATINGS.map((r) => {
            const isSelected = ratingA === r;
            return (
              <button
                key={r}
                type="button"
                onClick={() => setRatingA(r)}
                className={`py-2 px-1 text-center rounded-xl border text-xs font-mono font-bold transition-all cursor-pointer min-h-[44px] flex items-center justify-center ${
                  isSelected
                    ? 'bg-[#5B8DEF] text-white border-[#5B8DEF] shadow-md ring-1 ring-white/30'
                    : 'bg-[#0a0d14] text-slate-300 border-[#1E2538] hover:border-slate-600'
                }`}
              >
                {r}A
              </button>
            );
          })}
        </div>
      </div>

      {/* SECTION 3: Breaking Capacity (Icu) & System Voltage Dropdowns */}
      <div className="space-y-2 pt-1 border-t border-[#1E2538]">
        <div className="flex items-center gap-1.5">
          <div className="flex-1">
            <ActionSheetTrigger
              label="Rated Breaking Capacity (Icu)"
              valueDisplay={`${icukA} kA`}
              onClick={() => setActiveSheet('icu')}
              icon={Gauge}
            />
          </div>
          <WhyButton topicKey="breakingCapacity" />
        </div>

        <div className="flex items-center gap-1.5">
          <div className="flex-1">
            <ActionSheetTrigger
              label="System Operating Voltage"
              valueDisplay={`${systemVoltageV} V`}
              onClick={() => setActiveSheet('voltage')}
              icon={Cpu}
            />
          </div>
          <WhyButton topicKey="systemVoltage" />
        </div>
      </div>

      {/* SECTION 4: TouchSliders for Load (0-63A) & Fault (0-2000A red track) */}
      <div className="space-y-4 pt-2 border-t border-[#1E2538]">
        {/* Load Current TouchSlider: 0 - 63 A */}
        <TouchSlider
          label="Feeder Load Current"
          value={loadCurrentA}
          min={0}
          max={63}
          step={1}
          unit="A"
          color="emerald"
          whyKey="loadCurrent"
          disabled={isTripped || isSimulating}
          onInput={(val) => updateLoadCurrent(val)}
          onChange={(val) => updateLoadCurrent(val)}
          presets={[
            { label: '0 A', value: 0 },
            { label: '6 A', value: 6 },
            { label: '16 A', value: 16 },
            { label: '32 A', value: 32 },
            { label: '63 A', value: 63 }
          ]}
        />

        {/* Fault Current TouchSlider: 0 - 2000 A with Red Track */}
        <TouchSlider
          label="Fault / Inrush Current"
          subtitle={`Multiple: ${(faultCurrentA / ratingA).toFixed(1)}× In (${faultCurrentA >= curveInfo.magneticThreshold * ratingA ? 'Instantaneous Magnetic' : 'Thermal Bimetal Delay'})`}
          value={faultCurrentA}
          min={0}
          max={2000}
          step={10}
          unit="A"
          color="red"
          whyKey="faultCurrent"
          disabled={isSimulating}
          hapticBase={ratingA}
          hapticMultipliers={[1.13, 3, 5, 10]}
          onInput={(val) => updateFaultCurrent(val)}
          onChange={(val) => updateFaultCurrent(val)}
          presets={[
            { label: '1.2×In (Thermal)', value: Math.round(1.2 * ratingA) },
            { label: `${curveInfo.multiplierRange} In (Mag Trip)`, value: Math.round(curveInfo.magneticThreshold * ratingA) },
            { label: '500 A', value: 500 },
            { label: '1000 A', value: 1000 },
            { label: '2000 A', value: 2000 }
          ]}
        />
      </div>

      {/* BIG 56PX RED INJECT FAULT BUTTON */}
      <div className="pt-2">
        {isTripped ? (
          <button
            type="button"
            onClick={resetMcb}
            className="w-full h-14 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 active:scale-[0.98] text-white font-black text-sm uppercase tracking-wider rounded-2xl shadow-xl shadow-emerald-950/60 border border-emerald-400/40 flex items-center justify-center gap-2.5 cursor-pointer transition-all min-h-[56px]"
          >
            <RotateCcw className="w-5 h-5" />
            <span>RESET MCB (CLOSE I)</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={triggerFault}
            disabled={isSimulating}
            className={`w-full h-14 bg-gradient-to-r from-red-600 via-red-600 to-rose-700 hover:from-red-500 hover:to-rose-600 active:scale-[0.98] text-white font-black text-sm uppercase tracking-wider rounded-2xl shadow-xl shadow-red-950/80 border border-red-400/40 flex items-center justify-center gap-2.5 cursor-pointer transition-all min-h-[56px] ${
              isSimulating ? 'opacity-70 animate-pulse cursor-wait' : ''
            }`}
          >
            <Zap className="w-5 h-5 text-yellow-300 fill-yellow-300" />
            <span>{isSimulating ? 'EVALUATING TRIP...' : 'INJECT FAULT'}</span>
          </button>
        )}
        <ShareScenarioButton className="w-full mt-2" />
        <LabCompactFooter />
      </div>

      {/* Action Sheets */}
      <ActionSheet
        isOpen={activeSheet === 'rating'}
        onClose={() => setActiveSheet(null)}
        title="Select Rated Current (In)"
        subtitle="Nominal continuous current carrying capacity per IEC 60898"
        options={ratingOptions}
        selectedValue={ratingA}
        onSelect={(val) => setRatingA(Number(val))}
      />

      <ActionSheet
        isOpen={activeSheet === 'icu'}
        onClose={() => setActiveSheet(null)}
        title="Select Rated Breaking Capacity (Icu)"
        subtitle="Standard short-circuit breaking capacity per IEC 60898"
        options={icuOptions}
        selectedValue={icukA}
        onSelect={(val) => setIcu(Number(val))}
      />

      <ActionSheet
        isOpen={activeSheet === 'voltage'}
        onClose={() => setActiveSheet(null)}
        title="Select System Operating Voltage"
        subtitle="Distribution grid AC nominal voltage"
        options={voltageOptions}
        selectedValue={systemVoltageV}
        onSelect={(val) => setSystemVoltage(Number(val))}
      />
    </div>
  );
}
