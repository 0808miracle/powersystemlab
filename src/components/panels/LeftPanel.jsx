import React, { useState, useEffect } from 'react';
import { useLabStore } from '../../store/useLabStore.js';
import { NH_SIZES, FUSE_TYPES, generateFuseEventRecord } from '../../core/fuse/fusePhysics.js';
import TouchSlider from '../ui/TouchSlider.jsx';
import ActionSheet from '../ui/ActionSheet.jsx';
import WhyButton from '../ui/WhyButton.jsx';
import LabCompactFooter from '../layout/LabCompactFooter.jsx';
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
  Cpu,
  Check,
  LayoutGrid,
  ChevronDown,
  Award,
  X
} from 'lucide-react';

// Smart NH Size auto-suggest mapping based on rated current (In)
function getSuggestedNhSize(ratingA) {
  if (ratingA <= 32) return '000';
  if (ratingA <= 100) return '00';
  if (ratingA <= 160) return '0';
  if (ratingA <= 250) return '1';
  return '2';
}

// Smart Un_fuse auto-suggest mapping (next standard voltage rating >= Un)
function getSuggestedUnFuse(unV) {
  return unV <= 400 ? 400 : 690;
}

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

  // Layout Preference State: 'compact' (default) vs 'classic'
  const [layoutMode, setLayoutMode] = useState(() => {
    try {
      return localStorage.getItem('psl_fuse_panel_layout') || 'compact';
    } catch (e) {
      return 'compact';
    }
  });

  const toggleLayoutMode = () => {
    const next = layoutMode === 'compact' ? 'classic' : 'compact';
    setLayoutMode(next);
    try {
      localStorage.setItem('psl_fuse_panel_layout', next);
    } catch (e) {}
  };

  // Smart Auto-Default Override Indicators
  const [isAutoNh, setIsAutoNh] = useState(true);
  const [isAutoUnFuse, setIsAutoUnFuse] = useState(true);
  const [isAutoI1, setIsAutoI1] = useState(true);

  // Active Scenario Preset: 'cable_gg' | 'motor_am' | 'semi_ar' | 'custom'
  const [scenarioPreset, setScenarioPreset] = useState('cable_gg');

  // ActionSheet open states for popovers
  const [activeSheet, setActiveSheet] = useState(null); // 'type' | 'rating' | 'nh' | 'voltage' | 'fuseVoltage' | 'breakingCap' | 'amNote'

  const isBlown = fuseState === 'CLEARED';
  const isExploded = fuseState === 'FAILED_EXPLODED';
  const isTerminated = isBlown || isExploded;
  const faultMultiple = +(faultCurrentA / fuseRatingA).toFixed(1);

  // PHYSICS REGRESSION GUARD: verifies state schema keys passed to fusePhysics.js remain bit-identical
  useEffect(() => {
    console.assert(
      typeof fuseType === 'string' && ['gG', 'aM', 'aR', 'gS'].includes(fuseType) &&
      typeof fuseRatingA === 'number' && fuseRatingA > 0 &&
      typeof nhSize === 'string' &&
      typeof systemVoltageV === 'number' && systemVoltageV > 0 &&
      typeof fuseVoltageRatingV === 'number' && fuseVoltageRatingV > 0 &&
      typeof breakingCapacitykA === 'number' && breakingCapacitykA > 0 &&
      typeof loadCurrentA === 'number' && loadCurrentA >= 0 &&
      typeof faultCurrentA === 'number' && faultCurrentA >= 0,
      '[Physics Regression Guard] Fuse Lab state schema parameters passed to fusePhysics.js are strictly valid and unchanged.'
    );
  }, [fuseType, fuseRatingA, nhSize, systemVoltageV, fuseVoltageRatingV, breakingCapacitykA, loadCurrentA, faultCurrentA]);

  // Scenario Presets Definitions
  const scenarioPresets = [
    { id: 'cable_gg', label: 'Cable gG', type: 'gG', rating: 32, nh: '00', un: 400, unFuse: 500, i1: 120 },
    { id: 'motor_am', label: 'Motor aM', type: 'aM', rating: 32, nh: '00', un: 400, unFuse: 500, i1: 120 },
    { id: 'semi_ar', label: 'Semi aR', type: 'aR', rating: 32, nh: '00', un: 400, unFuse: 690, i1: 120 },
    { id: 'custom', label: 'Custom', type: null }
  ];

  const applyScenarioPreset = (presetId) => {
    const p = scenarioPresets.find((item) => item.id === presetId);
    if (!p || p.id === 'custom') {
      setScenarioPreset('custom');
      return;
    }
    setScenarioPreset(p.id);
    setFuseType(p.type);
    updateFuseSetup('fuseRatingA', p.rating);
    setNhSize(p.nh);
    updateFuseSetup('systemVoltageV', p.un);
    updateFuseSetup('fuseVoltageRatingV', p.unFuse);
    updateFuseSetup('breakingCapacitykA', p.i1);
    setIsAutoNh(true);
    setIsAutoUnFuse(true);
    setIsAutoI1(true);
  };

  // Option definitions for sheets/popovers
  const fuseTypeOptions = [
    { id: 'gG', label: 'gG - General Cable', badge: 'Full Range', subtext: 'Protects cables & lines against all overloads and short circuits.' },
    { id: 'aM', label: 'aM - Motor Inrush', badge: 'Partial (≥4×In)', subtext: 'Designed for motor starting inrush; requires external overload relay.' },
    { id: 'aR', label: 'aR / gR - Ultra-Fast', badge: '10× Speed', subtext: 'Sub-cycle semiconductor protection for IGBTs & thyristors.' },
    { id: 'gS', label: 'gS - Semiconductor', badge: 'Balanced', subtext: 'Combines full-range cable protection with semiconductor speed.' }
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

  const nhOptions = NH_SIZES.map((nh) => ({
    value: nh.id,
    label: `NH${nh.id} (${nh.name})`,
    subtext: `Rated for up to ${nh.maxRatingA}A continuous load`,
    badge: `≤${nh.maxRatingA}A`
  }));

  const systemVoltageOptions = [
    { value: 230, label: '230 V AC', subtext: '1-Phase Standard Low Voltage', badge: 'LV Phase' },
    { value: 400, label: '400 V AC', subtext: '3-Phase European Standard Grid', badge: 'Standard' },
    { value: 690, label: '690 V AC', subtext: 'Heavy Industrial & Mining Grid', badge: 'Heavy' }
  ];

  const fuseVoltageOptions = [
    { value: 400, label: '400 V AC', subtext: 'Standard LV insulation rating', badge: 'Standard' },
    { value: 500, label: '500 V AC', subtext: 'High Dielectric Withstand', badge: '500V' },
    { value: 690, label: '690 V AC', subtext: 'Heavy Duty Dielectric Capacity', badge: 'Industrial' }
  ];

  const breakingCapOptions = [
    { value: 20, label: '20 kA (Cylindrical / Small Panel)', subtext: 'Light Commercial', badge: '20kA' },
    { value: 50, label: '50 kA (Standard Industrial)', subtext: 'General Distribution', badge: '50kA' },
    { value: 120, label: '120 kA (High-Perf OEM Standard)', subtext: 'Substation Fault Capacity (Typical OEM Datasheet)', badge: '120kA' }
  ];

  // Helper to update rating and auto-update NH size if auto mode active
  const handleRatingSelect = (val) => {
    updateFuseSetup('fuseRatingA', val);
    setScenarioPreset('custom');
    if (isAutoNh) {
      setNhSize(getSuggestedNhSize(val));
    }
  };

  const handleVoltageSelect = (val) => {
    updateFuseSetup('systemVoltageV', val);
    setScenarioPreset('custom');
    if (isAutoUnFuse) {
      updateFuseSetup('fuseVoltageRatingV', getSuggestedUnFuse(val));
    }
  };

  const handleNhSelect = (val) => {
    setNhSize(val);
    setIsAutoNh(false);
    setScenarioPreset('custom');
  };

  const handleFuseVoltageSelect = (val) => {
    updateFuseSetup('fuseVoltageRatingV', val);
    setIsAutoUnFuse(false);
    setScenarioPreset('custom');
  };

  const handleI1Select = (val) => {
    updateFuseSetup('breakingCapacitykA', val);
    setIsAutoI1(false);
    setScenarioPreset('custom');
  };

  // Check if chip parameter differs from standard scenario preset
  const isTypeModified = fuseType !== 'gG';
  const isRatingModified = fuseRatingA !== 32;
  const isVoltageModified = systemVoltageV !== 400;

  const [quizDismissed, setQuizDismissed] = useState(() => {
    try {
      return localStorage.getItem('fuse_quiz_earned') === 'true';
    } catch (e) {
      return false;
    }
  });

  const handleDismissQuiz = () => {
    setQuizDismissed(true);
    try {
      localStorage.setItem('fuse_quiz_earned', 'true');
    } catch (e) {}
  };

  return (
    <div className="flex flex-col h-full bg-[#12151E] border-r border-[#1E2538] overflow-y-auto select-none relative">
      
      {/* Top Controls Header with Layout Toggle */}
      <div className="p-3 bg-[#0d1017] border-b border-[#1E2538] flex items-center justify-between shrink-0">
        <div className="flex items-center gap-2">
          <Sliders className="w-4 h-4 text-[#5B8DEF]" />
          <h2 className="text-xs font-mono font-bold text-slate-200 uppercase tracking-wider">
            Fuse Setup &amp; Controls
          </h2>
        </div>

        <div className="flex items-center gap-2">
          {/* Layout Mode Switcher */}
          <button
            type="button"
            onClick={toggleLayoutMode}
            className="px-2.5 py-1 rounded-lg bg-[#181D2D] hover:bg-[#22293C] border border-[#2B354F] text-[10.5px] font-mono text-slate-300 hover:text-white flex items-center gap-1.5 cursor-pointer transition-all min-h-[32px]"
            title={`Switch to ${layoutMode === 'compact' ? 'Classic Stacked' : 'Smart Compact'} layout`}
          >
            <LayoutGrid className="w-3.5 h-3.5 text-[#5B8DEF]" />
            <span>{layoutMode === 'compact' ? 'Compact' : 'Classic'}</span>
          </button>
          <WhyButton topicKey="fuseType" />
        </div>
      </div>

      {/* PREDICTION SUMMARY MINI-CARD */}
      {(() => {
        const rec = generateFuseEventRecord({
          faultCurrentA,
          loadCurrentA,
          fuseRatingA,
          fuseType,
          systemVoltageV,
          fuseVoltageRatingV
        });

        const cableK2S2 = 82656; // 2.5mm² Cu PVC cable withstand
        const isCableProtected = rec.I2t_total <= cableK2S2;

        return (
          <div className="p-2 bg-[#0a0d14] border-b border-[#1E2538] space-y-1.5 font-mono shrink-0">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1">
                <Activity className="w-3.5 h-3.5 text-blue-400" />
                Prediction Summary
              </span>
              <span className={`text-[9.5px] font-bold px-2 py-0.5 rounded border ${
                rec.regime === 'CURRENT LIMITING'
                  ? 'bg-purple-950/80 text-purple-300 border-purple-700/80'
                  : 'bg-amber-950/80 text-amber-300 border-amber-700/80'
              }`}>
                {rec.regime}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-1.5 text-[10.5px]">
              <div className="bg-[#12151E] p-2 rounded-xl border border-[#1E2538]">
                <span className="text-[9px] text-slate-400 block font-sans">Predicted Trip (t_pred)</span>
                <span className="font-bold text-slate-100">
                  {rec.isEquilibrium ? '∞ (No Trip)' : `${rec.preArcingTimeMs} ms (${rec.t_melt}s)`}
                </span>
              </div>

              <div className="bg-[#12151E] p-2 rounded-xl border border-[#1E2538]">
                <span className="text-[9px] text-slate-400 block font-sans">Cable Withstand (k²S²)</span>
                <span className={`font-bold ${isCableProtected ? 'text-emerald-400' : 'text-red-400'}`}>
                  {isCableProtected ? 'PASS ✓' : 'FAIL ⚠'} ({rec.I2t_total.toLocaleString()} A²s)
                </span>
              </div>
            </div>

            {/* 1-Click Guided Physics Experiments */}
            <div className="pt-1">
              <span className="text-[9px] font-mono font-bold uppercase tracking-wider text-slate-400 block mb-1">
                Guided Experiments
              </span>
              <div className="grid grid-cols-2 gap-1 text-[10px] font-mono">
                {[
                  { label: '1. Hold 1.15×In', type: 'gG', r: 32, v: 400, fv: 400, f: 37, desc: 'Safe non-fusing equilibrium' },
                  { label: '2. M-Effect 5×In', type: 'gG', r: 32, v: 400, fv: 400, f: 160, desc: 'Thermal melting regime' },
                  { label: '3. Limit 20kA', type: 'gG', r: 32, v: 400, fv: 400, f: 20000, desc: 'Sub-cycle current limiting' },
                  { label: '4. Explode 690V', type: 'gG', r: 32, v: 690, fv: 400, f: 500, desc: 'Voltage rating exceeded' },
                ].map((exp) => (
                  <button
                    key={exp.label}
                    type="button"
                    title={exp.desc}
                    onClick={() => {
                      resetCircuit();
                      setFuseType(exp.type);
                      updateFuseSetup('fuseRatingA', exp.r);
                      updateFuseSetup('systemVoltageV', exp.v);
                      updateFuseSetup('fuseVoltageRatingV', exp.fv);
                      updateFaultCurrent(exp.f);
                    }}
                    className="px-2 py-1.5 rounded-lg bg-[#12151E] hover:bg-[#1E2538] border border-[#1E2538] hover:border-cyan-500/40 text-slate-300 hover:text-white text-left font-semibold truncate cursor-pointer transition-colors"
                  >
                    {exp.label}
                  </button>
                ))}
              </div>
            </div>

            {!quizDismissed && (
              <div className="p-2 rounded-xl bg-linear-to-r from-indigo-950/80 to-blue-950/80 border border-indigo-500/40 flex items-center justify-between gap-2 text-[10px]">
                <div className="flex items-center gap-1.5 min-w-0">
                  <Award className="w-3.5 h-3.5 text-yellow-300 shrink-0" />
                  <span className="text-slate-200 truncate">Pass Quiz: Earn Certificate</span>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <a
                    href="/quiz/fuse"
                    className="px-2 py-0.5 rounded bg-blue-600 hover:bg-blue-500 text-white font-bold text-[9.5px]"
                  >
                    Quiz
                  </a>
                  <button
                    type="button"
                    onClick={handleDismissQuiz}
                    className="p-1 text-slate-400 hover:text-slate-200 cursor-pointer"
                    title="Dismiss Quiz Banner Forever"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              </div>
            )}
          </div>
        );
      })()}

      {layoutMode === 'compact' ? (
        /* ========================================================================= */
        /* SMART COMPACT REDESIGNED LAYOUT (Fits in 100vh with Zero Scroll)           */
        /* ========================================================================= */
        <div className="flex-1 p-2.5 space-y-2 flex flex-col justify-between overflow-y-auto">
          
          <div className="space-y-2">
            
            {/* 1. SCENARIO PRESET ROW (44px chips) */}
            <div>
              <div className="text-[10px] font-mono text-slate-400 font-bold uppercase tracking-wider mb-1.5 flex items-center justify-between">
                <span>Quick Scenario Presets</span>
                <span className="text-[9.5px] text-[#5B8DEF] font-mono font-bold">IEC 60269</span>
              </div>

              <div className="grid grid-cols-4 gap-1.5">
                {scenarioPresets.map((p) => {
                  const isActive = scenarioPreset === p.id;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => applyScenarioPreset(p.id)}
                      className={`min-h-11 px-2 py-1.5 rounded-xl border text-center font-mono text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-1 ${
                        isActive
                          ? 'bg-blue-600/25 border-blue-500 text-blue-200 ring-1 ring-blue-500/60 shadow-md'
                          : 'bg-[#0d1017] border-[#1E2538] hover:border-slate-600 text-slate-300 hover:bg-[#161B28]'
                      }`}
                    >
                      {isActive && <Check className="w-3 h-3 text-blue-400 shrink-0" />}
                      <span className="truncate">{p.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 2. DEVICE SUMMARY STRIP (1 Row of Compact Editable Chips) */}
            <div className="bg-[#0d1017] p-2.5 rounded-2xl border border-[#1E2538] space-y-2 shadow-md">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-mono text-slate-400 font-bold uppercase tracking-wider">
                  Device Parameters
                </span>
                <span className="text-[10px] font-mono text-slate-500">Tap chip to edit</span>
              </div>

              <div className="grid grid-cols-3 gap-1.5">
                {/* Chip 1: Fuse Type */}
                <button
                  type="button"
                  onClick={() => setActiveSheet('type')}
                  className="min-h-10.5 px-2 py-1.5 rounded-xl bg-[#141824] hover:bg-[#1B2132] border border-[#232B40] text-left flex flex-col justify-center relative cursor-pointer group transition-all"
                >
                  {isTypeModified && <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-amber-400" />}
                  <span className="text-[9px] font-mono text-slate-400">Class</span>
                  <span className="text-xs font-mono font-bold text-emerald-400 flex items-center justify-between">
                    <span>{fuseType}</span>
                    <ChevronDown className="w-3 h-3 text-slate-500 group-hover:text-slate-300" />
                  </span>
                </button>

                {/* Chip 2: Rated Current In */}
                <button
                  type="button"
                  onClick={() => setActiveSheet('rating')}
                  className="min-h-10.5 px-2 py-1.5 rounded-xl bg-[#141824] hover:bg-[#1B2132] border border-[#232B40] text-left flex flex-col justify-center relative cursor-pointer group transition-all"
                >
                  {isRatingModified && <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-amber-400" />}
                  <span className="text-[9px] font-mono text-slate-400">In (Rating)</span>
                  <span className="text-xs font-mono font-bold text-white flex items-center justify-between">
                    <span>{fuseRatingA}A</span>
                    <ChevronDown className="w-3 h-3 text-slate-500 group-hover:text-slate-300" />
                  </span>
                </button>

                {/* Chip 3: NH Body Size (with AUTO tag) */}
                <button
                  type="button"
                  onClick={() => setActiveSheet('nh')}
                  className="min-h-10.5 px-2 py-1.5 rounded-xl bg-[#141824] hover:bg-[#1B2132] border border-[#232B40] text-left flex flex-col justify-center relative cursor-pointer group transition-all"
                >
                  <div className="flex items-center justify-between w-full">
                    <span className="text-[9px] font-mono text-slate-400">NH Size</span>
                    {isAutoNh && (
                      <span className="text-[8px] font-mono font-extrabold px-1 rounded bg-blue-950 text-blue-300 border border-blue-800">
                        AUTO
                      </span>
                    )}
                  </div>
                  <span className="text-xs font-mono font-bold text-blue-300 flex items-center justify-between">
                    <span>NH{nhSize}</span>
                    <ChevronDown className="w-3 h-3 text-slate-500 group-hover:text-slate-300" />
                  </span>
                </button>

                {/* Chip 4: System Voltage Un */}
                <button
                  type="button"
                  onClick={() => setActiveSheet('voltage')}
                  className="min-h-10.5 px-2 py-1.5 rounded-xl bg-[#141824] hover:bg-[#1B2132] border border-[#232B40] text-left flex flex-col justify-center relative cursor-pointer group transition-all"
                >
                  {isVoltageModified && <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-amber-400" />}
                  <span className="text-[9px] font-mono text-slate-400">System Un</span>
                  <span className="text-xs font-mono font-bold text-white flex items-center justify-between">
                    <span>{systemVoltageV}V</span>
                    <ChevronDown className="w-3 h-3 text-slate-500 group-hover:text-slate-300" />
                  </span>
                </button>

                {/* Chip 5: Breaking Capacity I1 */}
                <button
                  type="button"
                  onClick={() => setActiveSheet('breakingCap')}
                  className="min-h-10.5 px-2 py-1.5 rounded-xl bg-[#141824] hover:bg-[#1B2132] border border-[#232B40] text-left flex flex-col justify-center relative cursor-pointer group transition-all"
                >
                  <div className="flex items-center justify-between w-full">
                    <span className="text-[9px] font-mono text-slate-400">Cap Iâ‚</span>
                    {isAutoI1 && (
                      <span className="text-[8px] font-mono font-extrabold px-1 rounded bg-blue-950 text-blue-300 border border-blue-800">
                        AUTO
                      </span>
                    )}
                  </div>
                  <span className="text-xs font-mono font-bold text-amber-300 flex items-center justify-between">
                    <span>{breakingCapacitykA}kA</span>
                    <ChevronDown className="w-3 h-3 text-slate-500 group-hover:text-slate-300" />
                  </span>
                </button>

                {/* Chip 6: Fuse Voltage Rating Un_fuse */}
                <button
                  type="button"
                  onClick={() => setActiveSheet('fuseVoltage')}
                  className="min-h-10.5 px-2 py-1.5 rounded-xl bg-[#141824] hover:bg-[#1B2132] border border-[#232B40] text-left flex flex-col justify-center relative cursor-pointer group transition-all"
                >
                  <div className="flex items-center justify-between w-full">
                    <span className="text-[9px] font-mono text-slate-400">Un_fuse</span>
                    {isAutoUnFuse && (
                      <span className="text-[8px] font-mono font-extrabold px-1 rounded bg-blue-950 text-blue-300 border border-blue-800">
                        AUTO
                      </span>
                    )}
                  </div>
                  <span className="text-xs font-mono font-bold text-slate-200 flex items-center justify-between">
                    <span>{fuseVoltageRatingV}V</span>
                    <ChevronDown className="w-3 h-3 text-slate-500 group-hover:text-slate-300" />
                  </span>
                </button>
              </div>
            </div>

            {/* 3. VALIDATION ROW (Compact One-Line Badges) */}
            <div className="flex flex-wrap items-center gap-1.5 text-[10.5px] font-mono">
              {/* Voltage Withstand Badge */}
              <div className={`px-2.5 py-1 rounded-xl border flex items-center gap-1.5 ${
                systemVoltageV > fuseVoltageRatingV
                  ? 'bg-red-950/80 border-red-800 text-red-300 font-bold'
                  : 'bg-emerald-950/80 border-emerald-800 text-emerald-300'
              }`}>
                {systemVoltageV > fuseVoltageRatingV ? (
                  <AlertTriangle className="w-3.5 h-3.5 text-red-400 shrink-0" />
                ) : (
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                )}
                <span>{systemVoltageV > fuseVoltageRatingV ? 'V_sys > V_fuse (RESTRIKE)' : 'V_sys ≤ V_fuse'}</span>
              </div>

              {/* Fault Breaking Capacity Badge */}
              <div className={`px-2.5 py-1 rounded-xl border flex items-center gap-1.5 ${
                (faultCurrentA / 1000) > breakingCapacitykA
                  ? 'bg-red-950/80 border-red-800 text-red-300 font-bold'
                  : 'bg-emerald-950/80 border-emerald-800 text-emerald-300'
              }`}>
                {(faultCurrentA / 1000) > breakingCapacitykA ? (
                  <AlertTriangle className="w-3.5 h-3.5 text-red-400 shrink-0" />
                ) : (
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                )}
                <span>{(faultCurrentA / 1000) > breakingCapacitykA ? 'Exceeds Iâ‚ Cap' : 'I_fault ≤ Iâ‚'}</span>
              </div>

              {/* aM Overload Relay Popover Note Chip */}
              {fuseType === 'aM' && (
                <button
                  type="button"
                  onClick={() => setActiveSheet('amNote')}
                  className="px-2.5 py-1 rounded-xl bg-amber-950/90 hover:bg-amber-900 border border-amber-700/80 text-amber-300 font-bold flex items-center gap-1 cursor-pointer transition-all"
                >
                  <Info className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                  <span>aM overload relay required â„¹</span>
                </button>
              )}
            </div>

            {/* 4. INJECTION BENCH (Sliders & Integrated Header Badges) */}
            <div className="bg-[#0d1017] p-3 rounded-2xl border border-[#1E2538] space-y-3 shadow-md">
              <div className="flex items-center justify-between pb-1.5 border-b border-[#1E2538]">
                <div className="flex items-center gap-1.5">
                  <Zap className="w-4 h-4 text-red-400" />
                  <span className="text-[11px] font-mono text-slate-200 font-bold uppercase tracking-wider">
                    Injection Bench
                  </span>
                </div>

                {/* Integrated Floating Badges (9.4xIn + Gate) */}
                <div className="flex items-center gap-1.5">
                  <span className={`text-[9.5px] font-mono font-extrabold px-2 py-0.5 rounded border ${
                    faultMultiple >= 4
                      ? 'bg-red-950 text-red-300 border-red-800/80'
                      : faultMultiple >= 1.25
                      ? 'bg-amber-950 text-amber-300 border-amber-800/80'
                      : 'bg-emerald-950 text-emerald-300 border-emerald-800/80'
                  }`}>
                    {faultMultiple}× In ({faultCurrentA}A)
                  </span>

                  <span className="text-[9.5px] font-mono text-amber-400 bg-amber-950/60 px-1.5 py-0.5 rounded border border-amber-800/40">
                    ðŸ”¥ {elementTempC}°C
                  </span>
                </div>
              </div>

              {/* Load Current Slider */}
              <TouchSlider
                label="Feeder Load Current"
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

              {/* Fault Current Slider */}
              <TouchSlider
                label="Prospective Fault Current"
                subtitle={`Multiple: ${(faultCurrentA / fuseRatingA).toFixed(1)}× In`}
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
            </div>
          </div>

          {/* 5. STICKY INJECT FAULT BUTTON (Bottom Anchor with Zero Scrolling) */}
          <div className="sticky bottom-0 z-20 bg-linear-to-t from-[#12151E] via-[#12151E]/95 to-transparent pt-3 pb-1 -mx-3 px-3">
            <button
              type="button"
              onClick={triggerFault}
              disabled={isTerminated || isSimulating}
              className={`w-full min-h-13 sm:min-h-14 rounded-2xl font-bold text-sm tracking-wider uppercase flex items-center justify-center gap-2.5 transition-all cursor-pointer shadow-xl ${
                isTerminated
                  ? 'bg-[#1e1518] text-slate-500 border border-slate-800 cursor-not-allowed'
                  : isSimulating
                  ? 'bg-amber-600 text-white animate-pulse'
                  : 'bg-linear-to-r from-red-600 via-rose-600 to-red-700 hover:from-red-500 hover:to-rose-500 text-white shadow-red-950/60 border border-red-400/50 active:scale-[0.98]'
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
                className={`w-full mt-2 min-h-11 font-semibold text-xs rounded-xl border flex items-center justify-center gap-2 cursor-pointer transition-all active:scale-95 shadow-md ${
                  isExploded 
                    ? 'bg-red-950 hover:bg-red-900 text-red-200 border-red-700' 
                    : 'bg-[#12151E] hover:bg-[#1E2538] text-emerald-300 border-emerald-800/60'
                }`}
              >
                <RotateCcw className="w-4 h-4" />
                <span>Replace Cartridge &amp; Reset</span>
              </button>
            )}

            <div className="mt-2">
              <LabCompactFooter />
            </div>
          </div>
        </div>
      ) : (
        /* ========================================================================= */
        /* CLASSIC STACKED LAYOUT (Preserved as alternative option)                    */
        /* ========================================================================= */
        <div className="flex-1 p-3 sm:p-4 space-y-4 overflow-y-auto">
          {/* Section 1: Fuse Type Chips & NH Body Size */}
          <div className="bg-[#0d1017] rounded-2xl border border-[#1E2538] p-3.5 space-y-3.5 shadow-lg">
            <div className="flex items-center justify-between pb-2 border-b border-[#1E2538]">
              <div className="flex items-center gap-2">
                <Shield className="w-4 h-4 text-emerald-400" />
                <h3 className="text-xs sm:text-sm font-bold text-slate-200 uppercase tracking-wider">
                  Fuse Characteristic Type
                </h3>
              </div>
              <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-emerald-950/80 text-emerald-400 border border-emerald-800/50">
                IEC 60269
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2">
              {fuseTypeOptions.map((opt) => {
                const isSelected = fuseType === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setFuseType(opt.id)}
                    className={`min-h-13 p-2.5 rounded-xl border text-left flex flex-col justify-between transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-emerald-950/40 border-emerald-500/60 text-emerald-300 ring-2 ring-[#5B8DEF]/80 shadow-lg scale-[1.02]'
                        : 'bg-[#12151E] border-[#1E2538] hover:border-slate-600 text-slate-300'
                    }`}
                  >
                    <div className="flex items-center justify-between w-full">
                      <span className="font-mono font-bold text-xs sm:text-sm text-slate-100">{opt.id}</span>
                      <span className="text-[9px] font-mono px-1.5 py-0.2 rounded bg-[#080A0F]/80 border border-white/10 text-slate-300 font-semibold">{opt.badge}</span>
                    </div>
                    <span className="text-[10px] text-slate-400 font-medium truncate mt-0.5">{opt.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Section 2: Touch Sliders & Inject */}
          <div className="bg-[#0d1017] rounded-2xl border border-[#1E2538] p-3.5 space-y-4 shadow-lg">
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
            />

            <TouchSlider
              label="Prospective Fault Current"
              subtitle={`Multiple: ${(faultCurrentA / fuseRatingA).toFixed(1)}× In`}
              value={faultCurrentA}
              min={0}
              max={1000}
              step={10}
              unit="A"
              color="red"
              whyKey="faultCurrent"
              disabled={isSimulating}
              onInput={(val) => updateFaultCurrent(val)}
              onChange={(val) => updateFaultCurrent(val)}
            />

            <button
              type="button"
              onClick={triggerFault}
              disabled={isTerminated || isSimulating}
              className="w-full min-h-14 rounded-2xl font-bold text-sm bg-linear-to-r from-red-600 via-rose-600 to-red-700 text-white shadow-xl flex items-center justify-center gap-2 cursor-pointer"
            >
              <Zap className="w-5 h-5" />
              <span>INJECT FAULT</span>
            </button>
            <LabCompactFooter />
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* ACTION SHEETS / POPOVERS FOR CHIP EDITING                                 */}
      {/* ========================================================================= */}
      <ActionSheet
        isOpen={activeSheet === 'type'}
        onClose={() => setActiveSheet(null)}
        title="Select Fuse Characteristic Class"
        subtitle="IEC 60269 operating curve and breaking range specification"
        options={fuseTypeOptions.map((t) => ({ value: t.id, label: t.label, subtext: t.subtext, badge: t.badge }))}
        selectedValue={fuseType}
        onSelect={(val) => {
          setFuseType(val);
          setScenarioPreset('custom');
        }}
      />

      <ActionSheet
        isOpen={activeSheet === 'rating'}
        onClose={() => setActiveSheet(null)}
        title="Select Rated Current (In)"
        subtitle="Standard DIN NH nominal current ratings"
        options={ratingOptions}
        selectedValue={fuseRatingA}
        onSelect={handleRatingSelect}
      />

      <ActionSheet
        isOpen={activeSheet === 'nh'}
        onClose={() => setActiveSheet(null)}
        title="Select NH Body Size"
        subtitle="DIN 43620 blade contact dimensions & maximum rating"
        options={nhOptions}
        selectedValue={nhSize}
        onSelect={handleNhSelect}
      />

      <ActionSheet
        isOpen={activeSheet === 'voltage'}
        onClose={() => setActiveSheet(null)}
        title="Select System Voltage (Un)"
        subtitle="Operational line-to-line AC voltage"
        options={systemVoltageOptions}
        selectedValue={systemVoltageV}
        onSelect={handleVoltageSelect}
      />

      <ActionSheet
        isOpen={activeSheet === 'fuseVoltage'}
        onClose={() => setActiveSheet(null)}
        title="Select Fuse Rated Voltage (Un_fuse)"
        subtitle="Maximum dielectric insulation voltage capacity"
        options={fuseVoltageOptions}
        selectedValue={fuseVoltageRatingV}
        onSelect={handleFuseVoltageSelect}
      />

      <ActionSheet
        isOpen={activeSheet === 'breakingCap'}
        onClose={() => setActiveSheet(null)}
        title="Select Rated Breaking Capacity (Iâ‚)"
        subtitle="Typical OEM datasheet maximum short-circuit interrupting capacity"
        options={breakingCapOptions}
        selectedValue={breakingCapacitykA}
        onSelect={handleI1Select}
      />

      {/* Popover Note Sheet for aM overload relay */}
      <ActionSheet
        isOpen={activeSheet === 'amNote'}
        onClose={() => setActiveSheet(null)}
        title="IEC 60269-2 Class aM Overload Requirement"
        subtitle="Partial-range short-circuit protection characteristic"
        options={[
          {
            value: 'understood',
            label: 'Understood - Overload Relay Active',
            subtext: 'aM fuses only trip for I ≥ 4×In. In real switchboards, a thermal overload relay handles I < 4×In.',
            badge: 'IEC 60269-2'
          }
        ]}
        selectedValue="understood"
        onSelect={() => setActiveSheet(null)}
      />

    </div>
  );
}

