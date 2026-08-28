import React, { useState } from 'react';
import { useLabStore } from '../../store/useLabStore.js';
import { NH_SIZES, FUSE_TYPES } from '../../core/fuse/fusePhysics.js';
import TouchSlider from '../ui/TouchSlider.jsx';
import ActionSheet, { ActionSheetTrigger } from '../ui/ActionSheet.jsx';
import WhyButton from '../ui/WhyButton.jsx';
import ShareScenarioButton from '../ui/ShareScenarioButton.jsx';
import { 
  Sliders, 
  Zap, 
  Shield, 
  RotateCcw, 
  AlertTriangle, 
  CheckCircle2, 
  Flame, 
  Layers, 
  Info,
  Maximize2,
  Activity,
  Gauge,
  Cpu
} from 'lucide-react';

export default function LeftPanel() {
  const fuseType = useLabStore((s) => s.fuseType);
  const nhSize = useLabStore((s) => s.nhSize);
  const fuseRatingA = useLabStore((s) => s.fuseRatingA);
  const systemVoltageV = useLabStore((s) => s.systemVoltageV);
  const fuseVoltageRatingV = useLabStore((s) => s.fuseVoltageRatingV);
  const breakingCapacitykA = useLabStore((s) => s.breakingCapacitykA);
  const loadCurrentA = useLabStore((s) => s.loadCurrentA);
  const faultCurrentA = useLabStore((s) => s.faultCurrentA);
  const fuseState = useLabStore((s) => s.fuseState);
  const isSimulating = useLabStore((s) => s.isSimulating);
  const elementTempC = useLabStore((s) => s.elementTempC);

  const setFuseType = useLabStore((s) => s.setFuseType);
  const setNhSize = useLabStore((s) => s.setNhSize);
  const updateFuseSetup = useLabStore((s) => s.updateFuseSetup);
  const updateLoadCurrent = useLabStore((s) => s.updateLoadCurrent);
  const updateFaultCurrent = useLabStore((s) => s.updateFaultCurrent);
  const triggerFault = useLabStore((s) => s.triggerFault);
  const resetCircuit = useLabStore((s) => s.resetCircuit);

  // ActionSheet open states
  const [activeSheet, setActiveSheet] = useState(null); // 'rating' | 'voltage' | 'fuseVoltage' | 'breakingCap'

  const isBlown = fuseState === 'CLEARED';
  const isExploded = fuseState === 'FAILED_EXPLODED';
  const isTerminated = isBlown || isExploded;
  const faultMultiple = +(faultCurrentA / fuseRatingA).toFixed(1);

  const fuseTypeOptions = [
    { 
      id: 'gG', 
      label: 'gG', 
      title: 'General Cable', 
      badge: 'Full Range', 
      color: 'border-emerald-500/60 bg-emerald-950/40 text-emerald-300' 
    },
    { 
      id: 'aM', 
      label: 'aM', 
      title: 'Motor Inrush', 
      badge: 'Partial (≥4×In)', 
      color: 'border-amber-500/60 bg-amber-950/40 text-amber-300' 
    },
    { 
      id: 'aR', 
      label: 'aR / gR', 
      title: 'Ultra-Fast', 
      badge: '10× Speed', 
      color: 'border-purple-500/60 bg-purple-950/40 text-purple-300' 
    },
    { 
      id: 'gS', 
      label: 'gS', 
      title: 'Semiconductor', 
      badge: 'Balanced', 
      color: 'border-cyan-500/60 bg-cyan-950/40 text-cyan-300' 
    }
  ];

  const ratingOptions = [
    { value: 16, label: '16 A', subtext: 'Small Branch Circuit', badge: 'NH000' },
    { value: 32, label: '32 A', subtext: 'Commercial Branch Feed', badge: 'NH000' },
    { value: 63, label: '63 A', subtext: 'Sub-Distribution Board', badge: 'NH00' },
    { value: 100, label: '100 A', subtext: 'Main Feeder Standard', badge: 'NH00 / NH0' },
    { value: 160, label: '160 A', subtext: 'Heavy Distribution', badge: 'NH0 / NH1' },
    { value: 250, label: '250 A', subtext: 'Industrial Main Incomer', badge: 'NH1 / NH2' },
    { value: 400, label: '400 A', subtext: 'Transformer Substation Bus', badge: 'NH2' }
  ];

  const systemVoltageOptions = [
    { value: 230, label: '230 V AC', subtext: '1-Phase Standard Low Voltage', badge: 'LV Phase' },
    { value: 400, label: '400 V AC', subtext: '3-Phase European Standard', badge: 'Standard' },
    { value: 690, label: '690 V AC', subtext: 'Heavy Industrial & Mining Grid', badge: 'Heavy' }
  ];

  const fuseVoltageOptions = [
    { value: 400, label: '400 V AC', subtext: 'Rated for up to 400V installations', badge: 'Standard' },
    { value: 690, label: '690 V AC', subtext: 'High Dielectric Withstand', badge: 'Industrial' }
  ];

  const breakingCapOptions = [
    { value: 20, label: '20 kA (Compact / Cylindrical)', subtext: 'Small panel installations', badge: '20kA' },
    { value: 50, label: '50 kA (Standard LV)', subtext: 'General industrial distribution', badge: '50kA' },
    { value: 120, label: '120 kA (High-Perf NH Standard)', subtext: 'Heavy transformer substation fault level', badge: '120kA' }
  ];

  return (
    <div className="flex flex-col h-full bg-[#12151E] border-r border-[#1E2538] overflow-y-auto p-3 sm:p-4 space-y-4 select-none">
      
      {/* Sticky Top Live Multiple Badge */}
      <div className="sticky -top-3 sm:-top-4 z-20 bg-[#12151E]/95 backdrop-blur-md pb-2.5 pt-1 -mx-3 px-3 sm:-mx-4 sm:px-4 border-b border-[#1E2538] flex items-center justify-between gap-2 shadow-md">
        <div className="flex items-center gap-2 overflow-hidden">
          <span className={`w-2.5 h-2.5 rounded-full flex-shrink-0 ${
            faultMultiple >= 4 ? 'bg-red-500 animate-ping' : faultMultiple >= 1.25 ? 'bg-amber-400 animate-pulse' : 'bg-emerald-400'
          }`} />
          <div className="flex flex-col">
            <span className="text-[10px] font-mono text-slate-400 leading-none">Multiple</span>
            <span className="text-xs font-mono font-bold text-slate-100 truncate">
              {faultMultiple}× In ({faultCurrentA}A)
            </span>
          </div>
        </div>
        <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded border whitespace-nowrap ${
          faultMultiple >= 4
            ? 'bg-red-950 text-red-300 border-red-800/80'
            : faultMultiple >= 1.25
            ? 'bg-amber-950 text-amber-300 border-amber-800/80'
            : 'bg-emerald-950 text-emerald-300 border-emerald-800/80'
        }`}>
          {faultMultiple >= 4 ? '⚡ Melting Gate (Fast Clear)' : faultMultiple >= 1.25 ? '🔥 Thermal Link Heating' : '🛡️ Safe Steady Load'}
        </span>
      </div>

      {/* 1. SECTION: Fuse Type Chips & NH Body Size */}
      <div className="bg-[#0d1017] rounded-2xl border border-[#1E2538] p-3.5 space-y-3.5 shadow-lg">
        <div className="flex items-center justify-between pb-2 border-b border-[#1E2538]">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-emerald-950/80 border border-emerald-800/60 flex items-center justify-center">
              <Shield className="w-4 h-4 text-emerald-400" />
            </div>
            <h3 className="text-xs sm:text-sm font-bold text-slate-200 uppercase tracking-wider">
              Fuse Characteristic Type
            </h3>
            <WhyButton topicKey="fuseType" />
          </div>
          <span 
            className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-emerald-950/80 text-emerald-400 border border-emerald-800/50 cursor-help"
            title="Model reference: methods of IEC 60269. Independent educational implementation — not affiliated with or approved by IEC."
          >
            IEC 60269
          </span>
        </div>

        {/* Large Touch Chips for Fuse Type (Mobile-first, min 48px target) */}
        <div className="space-y-1.5">
          <label className="block text-xs font-semibold text-slate-400">
            Select Protection Class
          </label>
          <div className="grid grid-cols-2 gap-2">
            {fuseTypeOptions.map((opt) => {
              const isSelected = fuseType === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setFuseType(opt.id)}
                  className={`min-h-[52px] p-2.5 rounded-xl border text-left flex flex-col justify-between transition-all cursor-pointer ${
                    isSelected
                      ? `${opt.color} ring-2 ring-[#5B8DEF]/80 shadow-lg scale-[1.02]`
                      : 'bg-[#12151E] border-[#1E2538] hover:border-slate-600 text-slate-300 hover:bg-[#181d2c]'
                  }`}
                >
                  <div className="flex items-center justify-between w-full">
                    <span className="font-mono font-bold text-xs sm:text-sm text-slate-100">
                      {opt.label}
                    </span>
                    <span className="text-[9px] font-mono px-1.5 py-0.2 rounded bg-[#080A0F]/80 border border-white/10 text-slate-300 font-semibold">
                      {opt.badge}
                    </span>
                  </div>
                  <span className="text-[10px] text-slate-400 font-medium truncate mt-0.5">
                    {opt.title}
                  </span>
                </button>
              );
            })}
          </div>

          {/* aM Teaching Callout Note */}
          {fuseType === 'aM' && (
            <div className="p-2.5 rounded-xl bg-amber-950/50 border border-amber-800/70 text-xs text-amber-200 flex items-start gap-2">
              <Info className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
              <span>
                <strong className="text-amber-300">aM needs overload relay:</strong> Does not melt for $I &lt; 4\times I_n$. Motor thermal overload relay must isolate low-level continuous overloads.
              </span>
            </div>
          )}
        </div>

        {/* NH Size Selector (000, 00, 0, 1, 2) */}
        <div className="space-y-1.5 pt-1 border-t border-[#1E2538]/70">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <label className="text-xs font-semibold text-slate-400 flex items-center gap-1.5">
                <Maximize2 className="w-3.5 h-3.5 text-[#5B8DEF]" />
                NH DIN Body Size
              </label>
              <WhyButton topicKey="nhSize" />
            </div>
            <span className="text-xs font-mono font-bold text-[#5B8DEF]">
              NH{nhSize}
            </span>
          </div>

          <div className="grid grid-cols-5 gap-1">
            {NH_SIZES.map((nh) => {
              const isSelected = nhSize === nh.id;
              return (
                <button
                  key={nh.id}
                  type="button"
                  onClick={() => setNhSize(nh.id)}
                  className={`min-h-[48px] py-1.5 px-1 rounded-xl border text-center flex flex-col items-center justify-center transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-blue-950 border-[#5B8DEF] text-blue-200 ring-1 ring-[#5B8DEF] shadow-md'
                      : 'bg-[#12151E] border-[#1E2538] hover:border-slate-600 text-slate-300'
                  }`}
                  title={`${nh.name}: Rated up to ${nh.maxRatingA}A`}
                >
                  <span className="text-xs font-mono font-bold">{nh.id}</span>
                  <span className="text-[9px] text-slate-400 font-mono">≤{nh.maxRatingA}A</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* ActionSheet Triggers replacing tiny selects */}
        <div className="space-y-2 pt-1 border-t border-[#1E2538]/70">
          {/* Rated Current In */}
          <div className="flex items-center gap-1.5">
            <div className="flex-1">
              <ActionSheetTrigger
                label="Rated Current (In)"
                valueDisplay={`${fuseRatingA} A`}
                onClick={() => setActiveSheet('rating')}
                icon={Sliders}
              />
            </div>
            <WhyButton topicKey="ratedCurrent" />
          </div>

          {/* System Voltage */}
          <div className="flex items-center gap-1.5">
            <div className="flex-1">
              <ActionSheetTrigger
                label="System Operating Voltage (Un)"
                valueDisplay={`${systemVoltageV} V`}
                onClick={() => setActiveSheet('voltage')}
                icon={Cpu}
              />
            </div>
            <WhyButton topicKey="systemVoltage" />
          </div>

          {/* Fuse Voltage Rating */}
          <div className="flex items-center gap-1.5">
            <div className="flex-1">
              <ActionSheetTrigger
                label="Fuse Rated Voltage (Un_fuse)"
                valueDisplay={`${fuseVoltageRatingV} V`}
                onClick={() => setActiveSheet('fuseVoltage')}
                icon={Shield}
              />
            </div>
            <WhyButton topicKey="fuseVoltageRating" />
          </div>

          {/* Breaking Capacity */}
          <div className="flex items-center gap-1.5">
            <div className="flex-1">
              <ActionSheetTrigger
                label="Rated Breaking Capacity (I₁)"
                valueDisplay={`${breakingCapacitykA} kA`}
                onClick={() => setActiveSheet('breakingCap')}
                icon={Gauge}
              />
            </div>
            <WhyButton topicKey="breakingCapacity" />
          </div>
        </div>

        {/* Dynamic Voltage Safety Indicator */}
        <div className={`p-2.5 rounded-xl border text-xs font-mono flex items-center justify-between ${
          systemVoltageV > fuseVoltageRatingV
            ? 'bg-red-950/70 border-red-800 text-red-300'
            : 'bg-emerald-950/70 border-emerald-800 text-emerald-300'
        }`}>
          <div className="flex items-center gap-1.5">
            {systemVoltageV > fuseVoltageRatingV ? (
              <AlertTriangle className="w-4 h-4 text-red-400 shrink-0" />
            ) : (
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            )}
            <span>
              {systemVoltageV > fuseVoltageRatingV ? 'V_sys > V_fuse (RESTRIKE HAZARD)' : 'V_sys ≤ V_fuse (Safe Dielectric)'}
            </span>
          </div>
          <span className="font-bold">
            {systemVoltageV > fuseVoltageRatingV ? 'FAIL' : 'PASS'}
          </span>
        </div>
      </div>

      {/* 2. SECTION: Touch-Optimized Injection Bench */}
      <div className="bg-[#0d1017] rounded-2xl border border-[#1E2538] p-3.5 space-y-4 shadow-lg">
        <div className="flex items-center justify-between pb-2 border-b border-[#1E2538]">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-red-950/80 border border-red-800/60 flex items-center justify-center">
              <Zap className="w-4 h-4 text-red-400" />
            </div>
            <h3 className="text-xs sm:text-sm font-bold text-slate-200 uppercase tracking-wider">
              Injection Bench
            </h3>
          </div>
          <div className="flex items-center gap-1.5 text-xs font-mono text-amber-400 bg-amber-950/60 px-2.5 py-0.5 rounded border border-amber-800/40">
            <Flame className="w-3.5 h-3.5 text-amber-400" />
            <span>{elementTempC}°C</span>
          </div>
        </div>

        {/* TouchSlider: Load Current */}
        <TouchSlider
          label="Continuous Feeder Load"
          value={loadCurrentA}
          min={0}
          max={150}
          step={1}
          unit="A"
          color="blue"
          whyKey="loadCurrent"
          disabled={isTerminated || isSimulating}
          onInput={(val) => updateLoadCurrent(val)}
          onChange={(val) => updateLoadCurrent(val)}
          presets={[
            { label: '0 A', value: 0 },
            { label: '50 A', value: 50 },
            { label: '80 A', value: 80 },
            { label: '100 A', value: 100 }
          ]}
        />

        {/* TouchSlider: Fault Current 0-1000A with Value Bubble */}
        <TouchSlider
          label="Prospective Fault / Overload"
          subtitle={`Current Multiple: ${(faultCurrentA / fuseRatingA).toFixed(1)}× In`}
          value={faultCurrentA}
          min={0}
          max={1000}
          step={10}
          unit="A"
          color="red"
          whyKey="faultCurrent"
          disabled={isSimulating}
          hapticBase={fuseRatingA}
          hapticMultipliers={[1.25, 2, 4, 10]}
          onInput={(val) => updateFaultCurrent(val)}
          onChange={(val) => updateFaultCurrent(val)}
          presets={[
            { label: '1.5×In', value: Math.round(1.5 * fuseRatingA) },
            { label: '4.0×In', value: Math.round(4.0 * fuseRatingA) },
            { label: '600 A', value: 600 },
            { label: '1000 A', value: 1000 }
          ]}
        />

        {/* Big 56px Button: INJECT FAULT */}
        <div className="pt-1 space-y-2.5">
          <button
            type="button"
            onClick={triggerFault}
            disabled={isTerminated || isSimulating}
            className={`w-full min-h-[56px] rounded-2xl font-bold text-sm tracking-wider uppercase flex items-center justify-center gap-3 transition-all cursor-pointer shadow-xl ${
              isTerminated
                ? 'bg-[#1e1518] text-slate-500 border border-slate-800 cursor-not-allowed'
                : isSimulating
                ? 'bg-amber-600 text-white animate-pulse'
                : 'bg-gradient-to-r from-red-600 via-rose-600 to-red-700 hover:from-red-500 hover:to-rose-500 text-white shadow-red-950/60 border border-red-400/50 active:scale-[0.98]'
            }`}
          >
            <Zap className={`w-5 h-5 ${isSimulating ? 'animate-spin' : ''}`} />
            <span>{isSimulating ? 'HEATING LINK...' : 'INJECT FAULT'}</span>
          </button>

          {/* Reset / Replace Fuse Action */}
          {isTerminated && (
            <button
              type="button"
              onClick={resetCircuit}
              className={`w-full min-h-[48px] font-semibold text-xs sm:text-sm rounded-xl border flex items-center justify-center gap-2 cursor-pointer transition-all active:scale-95 shadow-md ${
                isExploded 
                  ? 'bg-red-950 hover:bg-red-900 text-red-200 border-red-700' 
                  : 'bg-[#12151E] hover:bg-[#1E2538] text-emerald-300 border-emerald-800/60'
              }`}
            >
              <RotateCcw className="w-4 h-4" />
              <span>Replace Destroyed Cartridge & Reset</span>
            </button>
          )}
          <ShareScenarioButton className="w-full mt-2" />
        </div>
      </div>

      {/* Action Sheets for Mobile Dropdowns */}
      <ActionSheet
        isOpen={activeSheet === 'rating'}
        onClose={() => setActiveSheet(null)}
        title="Select Rated Current (In)"
        subtitle="Standard DIN NH nominal current ratings"
        options={ratingOptions}
        selectedValue={fuseRatingA}
        onSelect={(val) => updateFuseSetup('fuseRatingA', Number(val))}
      />

      <ActionSheet
        isOpen={activeSheet === 'voltage'}
        onClose={() => setActiveSheet(null)}
        title="Select System Voltage (Un)"
        subtitle="Operational line-to-line AC voltage"
        options={systemVoltageOptions}
        selectedValue={systemVoltageV}
        onSelect={(val) => updateFuseSetup('systemVoltageV', Number(val))}
      />

      <ActionSheet
        isOpen={activeSheet === 'fuseVoltage'}
        onClose={() => setActiveSheet(null)}
        title="Select Fuse Voltage Rating"
        subtitle="Maximum dielectric insulation voltage"
        options={fuseVoltageOptions}
        selectedValue={fuseVoltageRatingV}
        onSelect={(val) => updateFuseSetup('fuseVoltageRatingV', Number(val))}
      />

      <ActionSheet
        isOpen={activeSheet === 'breakingCap'}
        onClose={() => setActiveSheet(null)}
        title="Select Rated Breaking Capacity (I₁)"
        subtitle="Maximum prospective interrupt current without cartridge rupture"
        options={breakingCapOptions}
        selectedValue={breakingCapacitykA}
        onSelect={(val) => updateFuseSetup('breakingCapacitykA', Number(val))}
      />

    </div>
  );
}
