import React, { useState, useEffect } from 'react';
import { useSelectivityStore } from '../../store/useSelectivityStore.js';
import { useLabStore } from '../../store/useLabStore.js';
import TEMPLATES_DATA from '../../data/templates.json';
import TouchSlider from '../ui/TouchSlider.jsx';
import WhyButton from '../ui/WhyButton.jsx';
import LabCompactFooter from '../layout/LabCompactFooter.jsx';
import { 
  Zap, 
  ChevronDown, 
  ChevronUp, 
  MapPin, 
  Wand2, 
  RotateCcw, 
  Layers, 
  Sliders, 
  ShieldCheck, 
  Cpu, 
  Info,
  CheckCircle2,
  AlertTriangle,
  Share2,
  ExternalLink,
  Sparkles
} from 'lucide-react';
import { 
  FAULT_LOCATIONS, 
  FUSE_RATINGS, 
  MCCB_RATINGS, 
  MCB_RATINGS 
} from '../../core/selectivity/selectivityPhysics.js';

export default function SelectivityLeftPanel() {
  const setMobileNavTab = useLabStore((s) => s.setMobileNavTab);
  const activeTemplate = useSelectivityStore((s) => s.activeTemplate);
  const loadTemplate = useSelectivityStore((s) => s.loadTemplate);
  const clearActiveTemplate = useSelectivityStore((s) => s.clearActiveTemplate);
  const mainFuse = useSelectivityStore((s) => s.mainFuse);
  const mccb = useSelectivityStore((s) => s.mccb);
  const branchMcb = useSelectivityStore((s) => s.branchMcb);
  const faultLocation = useSelectivityStore((s) => s.faultLocation);
  const faultCurrentA = useSelectivityStore((s) => s.faultCurrentA);
  const isSimulating = useSelectivityStore((s) => s.isSimulating);
  const evaluation = useSelectivityStore((s) => s.evaluation);
  const activeSection = useSelectivityStore((s) => s.activeSection);
  const setActiveSection = useSelectivityStore((s) => s.setActiveSection);

  const setFaultLocation = useSelectivityStore((s) => s.setFaultLocation);
  const setFaultCurrentA = useSelectivityStore((s) => s.setFaultCurrentA);
  const updateMainFuse = useSelectivityStore((s) => s.updateMainFuse);
  const updateMccb = useSelectivityStore((s) => s.updateMccb);
  const updateBranchMcb = useSelectivityStore((s) => s.updateBranchMcb);
  const applyAutoCoordination = useSelectivityStore((s) => s.applyAutoCoordination);
  const triggerSelectivityFault = useSelectivityStore((s) => s.triggerSelectivityFault);
  const resetSelectivityLab = useSelectivityStore((s) => s.resetSelectivityLab);

  // Accordion state
  const [openSection, setOpenSection] = useState({
    fault: true,
    mcb: true,
    mccb: true,
    fuse: true
  });

  // When user taps a node in canvas, automatically expand that section
  useEffect(() => {
    if (activeSection) {
      setOpenSection((prev) => ({ ...prev, [activeSection]: true }));
    }
  }, [activeSection]);

  const toggleSection = (key) => {
    setOpenSection((prev) => ({ ...prev, [key]: !prev[key] }));
    setActiveSection(key);
  };

  const mcbCurves = [
    { id: 'B', name: 'Type B (3–5×)', desc: 'Resistive' },
    { id: 'C', name: 'Type C (5–10×)', desc: 'General' },
    { id: 'D', name: 'Type D (10–20×)', desc: 'Motor Inrush' }
  ];

  const mccbCurves = [
    { id: 'C', name: 'Curve C (8×)', desc: 'Standard Distribution' },
    { id: 'D', name: 'Curve D (12×)', desc: 'Heavy Motor Start' }
  ];

  const fuseRatings = [63, 80, 100, 125, 160, 200];
  const mccbRatings = [40, 63, 80, 100, 125, 160];
  const mcbRatings = [6, 10, 16, 20, 32, 63];
  const fuseTypes = ['gG', 'aM', 'aR'];

  return (
    <div className="flex flex-col h-full bg-[#12151E] border-r border-[#1E2538] overflow-hidden select-none">
      {/* Panel Header */}
      <div className="p-3.5 border-b border-[#1E2538] bg-[#0c0e15] flex items-center justify-between shrink-0">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-xl bg-purple-950/80 border border-purple-800/60 flex items-center justify-center">
            <Layers className="w-4 h-4 text-purple-400" />
          </div>
          <div>
            <h3 className="text-xs font-bold text-slate-100 uppercase tracking-wider font-mono">
              Series Coordination
            </h3>
            <span className="text-[10px] text-slate-400">Fuse → MCCB → MCB Series SLD</span>
          </div>
        </div>

        <button
          type="button"
          onClick={applyAutoCoordination}
          className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-purple-900/60 hover:bg-purple-800/70 text-purple-300 border border-purple-700/60 text-xs font-bold cursor-pointer transition-all active:scale-95 shadow-sm min-h-[38px]"
          title="Auto Fix Selectivity"
        >
          <Wand2 className="w-3.5 h-3.5 text-purple-400" />
          <span>Auto Fix</span>
        </button>
      </div>

      {/* Scrollable Device Configs Body */}
      <div className="flex-1 overflow-y-auto p-3 sm:p-4 space-y-3.5">
        
        {/* CONTRACTOR PRE-BUILT SLD SELECTOR / BANNER */}
        <div className="p-3.5 rounded-2xl bg-gradient-to-br from-[#131627] to-[#0d0f1a] border border-purple-500/40 shadow-lg space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-purple-400" />
              <span className="text-[11px] font-mono font-bold text-purple-200 uppercase tracking-wider">
                Pre-Built SLD Presets
              </span>
            </div>

            <button
              type="button"
              onClick={() => {
                setMobileNavTab('templates');
                window.history.pushState(null, '', '/templates');
              }}
              className="text-[10px] font-mono text-purple-300 hover:text-white flex items-center gap-1 cursor-pointer transition-colors"
            >
              <span>View All 4</span>
              <ExternalLink className="w-3 h-3" />
            </button>
          </div>

          {/* Quick Switch Chips for the 4 Templates */}
          <div className="grid grid-cols-2 gap-1.5">
            {TEMPLATES_DATA.map((t) => {
              const isSelected = activeTemplate?.id === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => loadTemplate(t)}
                  className={`p-2 rounded-xl border text-left transition-all cursor-pointer min-h-[42px] flex flex-col justify-between ${
                    isSelected
                      ? 'bg-purple-900/80 border-purple-400 text-white shadow-md ring-1 ring-purple-400/50'
                      : 'bg-[#0a0d15] border-[#1E2538] text-slate-300 hover:border-[#2F3A56]'
                  }`}
                >
                  <div className="flex items-center justify-between w-full">
                    <span className="text-[11px] font-bold truncate">{t.shortName || t.title.split(':')[0]}</span>
                    {isSelected && <CheckCircle2 className="w-3 h-3 text-emerald-400 shrink-0 ml-1" />}
                  </div>
                  <span className="text-[9px] font-mono text-slate-400 truncate">{t.badge}</span>
                </button>
              );
            })}
          </div>

          {/* If a template is active, show details & WhatsApp share */}
          {activeTemplate && (
            <div className="pt-2 border-t border-purple-500/20 flex items-center justify-between gap-2">
              <div className="overflow-hidden">
                <span className="text-[10px] text-purple-300 font-mono block truncate font-bold">
                  Active: {activeTemplate.title}
                </span>
                <span className="text-[9px] text-slate-400 block truncate">
                  {activeTemplate.standard}
                </span>
              </div>

              <a
                href={`https://api.whatsapp.com/send?text=${encodeURIComponent(`⚡ *${activeTemplate.title}*\n📐 Standard: ${activeTemplate.standard}\n🔌 Main: ${activeTemplate.specs.mainIncomer}\n📊 Test in Selectivity Lab: ${window.location.origin}/lab/selectivity?template=${activeTemplate.id}`)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-[10px] font-mono font-bold cursor-pointer transition-all shrink-0 shadow-sm"
                title="Share this preset on WhatsApp"
              >
                <Share2 className="w-3 h-3" />
                <span>WhatsApp</span>
              </a>
            </div>
          )}
        </div>

        {/* SECTION 1: MAIN FUSE 100A gG (IEC 60269) */}
        <div className={`bg-[#0a0d14] rounded-2xl border transition-all p-3.5 shadow-lg space-y-3 ${
          activeSection === 'fuse' ? 'border-emerald-500/80 ring-1 ring-emerald-500/30' : 'border-[#1E2538]'
        }`}>
          <div 
            onClick={() => toggleSection('fuse')}
            className="flex items-center justify-between cursor-pointer py-0.5"
          >
            <div className="flex items-center gap-2">
              <div className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
              <div>
                <span className="text-xs font-bold text-slate-200 uppercase tracking-wider font-mono block">
                  Section 1: Main Fuse ({mainFuse.ratingA}A {mainFuse.type})
                </span>
                <span className="text-[10px] text-slate-400 font-mono">I₁ = 120 kA • IEC 60269-2</span>
              </div>
            </div>
            {openSection.fuse ? <ChevronUp className="w-4 h-4 text-slate-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
          </div>

          {openSection.fuse && (
            <div className="space-y-3 pt-1">
              {/* Fuse Rating Dropdown / Chips */}
              <div>
                <label className="text-xs font-mono text-slate-400 uppercase tracking-wider block mb-1">
                  Fuse Rating (In):
                </label>
                <div className="grid grid-cols-4 gap-1.5">
                  {fuseRatings.map((r) => {
                    const isSelected = mainFuse.ratingA === r;
                    return (
                      <button
                        key={r}
                        type="button"
                        onClick={() => updateMainFuse({ ratingA: r })}
                        className={`py-2 px-1 text-center rounded-lg border text-xs font-mono cursor-pointer transition-all min-h-[44px] ${
                          isSelected
                            ? 'bg-emerald-600 text-white font-bold border-emerald-400 shadow-md ring-1 ring-white/30'
                            : 'bg-[#12151E] text-slate-400 border-[#1E2538] hover:text-slate-200'
                        }`}
                      >
                        {r}A
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Fuse Characteristic Type */}
              <div>
                <label className="text-xs font-mono text-slate-400 uppercase tracking-wider block mb-1">
                  Curve Characteristic:
                </label>
                <div className="grid grid-cols-3 gap-1.5">
                  {fuseTypes.map((t) => {
                    const isSelected = mainFuse.type === t;
                    return (
                      <button
                        key={t}
                        type="button"
                        onClick={() => updateMainFuse({ type: t })}
                        className={`py-2 px-2 rounded-xl border text-center font-mono text-xs cursor-pointer transition-all min-h-[44px] ${
                          isSelected
                            ? 'bg-emerald-950/80 border-emerald-500 text-emerald-200 font-bold ring-1 ring-emerald-500/50 shadow-md'
                            : 'bg-[#12151E] border-[#1E2538] text-slate-400 hover:text-slate-200'
                        }`}
                      >
                        {t}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* SECTION 2: MCCB 63A (IEC 60947-2) */}
        <div className={`bg-[#0a0d14] rounded-2xl border transition-all p-3.5 shadow-lg space-y-3 ${
          activeSection === 'mccb' ? 'border-amber-500/80 ring-1 ring-amber-500/30' : 'border-[#1E2538]'
        }`}>
          <div 
            onClick={() => toggleSection('mccb')}
            className="flex items-center justify-between cursor-pointer py-0.5"
          >
            <div className="flex items-center gap-2">
              <div className="w-2.5 h-2.5 rounded-full bg-amber-500" />
              <div>
                <span className="text-xs font-bold text-slate-200 uppercase tracking-wider font-mono block">
                  Section 2: Feeder MCCB ({mccb.ratingA}A)
                </span>
                <span className="text-[10px] text-slate-400 font-mono">Icu = 36 kA • IEC 60947-2</span>
              </div>
            </div>
            {openSection.mccb ? <ChevronUp className="w-4 h-4 text-slate-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
          </div>

          {openSection.mccb && (
            <div className="space-y-3 pt-1">
              {/* MCCB Rating Chips */}
              <div>
                <label className="text-xs font-mono text-slate-400 uppercase tracking-wider block mb-1">
                  Rated Current (In):
                </label>
                <div className="grid grid-cols-4 gap-1.5">
                  {mccbRatings.map((r) => {
                    const isSelected = mccb.ratingA === r;
                    return (
                      <button
                        key={r}
                        type="button"
                        onClick={() => updateMccb({ ratingA: r })}
                        className={`py-2 px-1 text-center rounded-lg border text-xs font-mono cursor-pointer transition-all min-h-[44px] ${
                          isSelected
                            ? 'bg-amber-600 text-white font-bold border-amber-400 shadow-md ring-1 ring-white/30'
                            : 'bg-[#12151E] text-slate-400 border-[#1E2538] hover:text-slate-200'
                        }`}
                      >
                        {r}A
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* MCCB Curve Selection (C / D) */}
              <div>
                <label className="text-xs font-mono text-slate-400 uppercase tracking-wider block mb-1">
                  Trip Curve (C / D):
                </label>
                <div className="grid grid-cols-2 gap-1.5">
                  {mccbCurves.map((c) => {
                    const isSelected = (mccb.curve || 'C') === c.id;
                    return (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => updateMccb({ curve: c.id, iMult: c.id === 'D' ? 12 : 8 })}
                        className={`py-2 px-2 rounded-xl border text-center font-mono text-xs cursor-pointer transition-all min-h-[44px] ${
                          isSelected
                            ? 'bg-amber-950/80 border-amber-500 text-amber-200 font-bold ring-1 ring-amber-500/50 shadow-md'
                            : 'bg-[#12151E] border-[#1E2538] text-slate-400 hover:text-slate-200'
                        }`}
                      >
                        {c.name}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Short-Time Delay TouchSlider */}
              <div className="pt-1">
                <TouchSlider
                  label="Short-Time Delay (tsd)"
                  value={mccb.tsd}
                  min={0.05}
                  max={0.40}
                  step={0.05}
                  unit="s"
                  color="amber"
                  onChange={(val) => updateMccb({ tsd: Number(val) })}
                  presets={[
                    { label: '0.05s', value: 0.05 },
                    { label: '0.10s', value: 0.10 },
                    { label: '0.20s', value: 0.20 },
                    { label: '0.30s', value: 0.30 }
                  ]}
                />
              </div>
            </div>
          )}
        </div>

        {/* SECTION 3: BRANCH MCB 16A C (IEC 60898-1) */}
        <div className={`bg-[#0a0d14] rounded-2xl border transition-all p-3.5 shadow-lg space-y-3 ${
          activeSection === 'mcb' ? 'border-blue-500/80 ring-1 ring-blue-500/30' : 'border-[#1E2538]'
        }`}>
          <div 
            onClick={() => toggleSection('mcb')}
            className="flex items-center justify-between cursor-pointer py-0.5"
          >
            <div className="flex items-center gap-2">
              <div className="w-2.5 h-2.5 rounded-full bg-blue-500" />
              <div>
                <span className="text-xs font-bold text-slate-200 uppercase tracking-wider font-mono block">
                  Section 3: Branch MCB ({branchMcb.curve}{branchMcb.ratingA})
                </span>
                <span className="text-[10px] text-slate-400 font-mono">Icn = 10 kA • IEC 60898-1</span>
              </div>
            </div>
            {openSection.mcb ? <ChevronUp className="w-4 h-4 text-slate-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
          </div>

          {openSection.mcb && (
            <div className="space-y-3 pt-1">
              {/* MCB Curve Chips (B / C / D) */}
              <div>
                <label className="text-xs font-mono text-slate-400 uppercase tracking-wider block mb-1">
                  Trip Curve (B/C/D):
                </label>
                <div className="grid grid-cols-3 gap-1.5">
                  {mcbCurves.map((c) => {
                    const isSelected = branchMcb.curve === c.id;
                    return (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => updateBranchMcb({ curve: c.id })}
                        className={`py-2 px-2 rounded-xl border text-center font-mono text-xs cursor-pointer transition-all min-h-[44px] ${
                          isSelected
                            ? 'bg-blue-950/80 border-blue-500 text-blue-200 font-bold ring-1 ring-blue-500/50 shadow-md'
                            : 'bg-[#12151E] border-[#1E2538] text-slate-400 hover:text-slate-200'
                        }`}
                      >
                        Type {c.id}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* MCB Rating Chips (6A, 10A, 16A, 20A, 32A, 63A) */}
              <div>
                <label className="text-xs font-mono text-slate-400 uppercase tracking-wider block mb-1">
                  Rated Current (In):
                </label>
                <div className="grid grid-cols-6 gap-1">
                  {mcbRatings.map((r) => {
                    const isSelected = branchMcb.ratingA === r;
                    return (
                      <button
                        key={r}
                        type="button"
                        onClick={() => updateBranchMcb({ ratingA: r })}
                        className={`py-2 px-0.5 text-center rounded-lg border text-xs font-mono cursor-pointer transition-all min-h-[44px] ${
                          isSelected
                            ? 'bg-blue-600 text-white font-bold border-blue-400 shadow-md ring-1 ring-white/30'
                            : 'bg-[#12151E] text-slate-400 border-[#1E2538] hover:text-slate-200'
                        }`}
                      >
                        {r}A
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* SECTION 4: FAULT CONTROLS */}
        <div className={`bg-[#0a0d14] rounded-2xl border transition-all p-3.5 shadow-lg space-y-3 ${
          activeSection === 'fault' ? 'border-red-500/80 ring-1 ring-red-500/30' : 'border-[#1E2538]'
        }`}>
          <div 
            onClick={() => toggleSection('fault')}
            className="flex items-center justify-between cursor-pointer py-0.5"
          >
            <div className="flex items-center gap-2">
              <MapPin className="w-4 h-4 text-red-400" />
              <span className="text-xs font-bold text-slate-200 uppercase tracking-wider font-mono">
                Section 4: Fault Controls
              </span>
              <WhyButton topicKey="faultLocation" />
            </div>
            {openSection.fault ? <ChevronUp className="w-4 h-4 text-slate-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
          </div>

          {openSection.fault && (
            <div className="space-y-3 pt-1">
              {/* Dropdown / Selection: Fault Location */}
              <div>
                <label className="text-xs font-mono text-slate-400 uppercase tracking-wider block mb-1.5">
                  Fault Location Point:
                </label>
                <div className="space-y-1.5">
                  {FAULT_LOCATIONS.map((loc) => {
                    const isSelected = faultLocation === loc.id;
                    return (
                      <button
                        key={loc.id}
                        type="button"
                        onClick={() => setFaultLocation(loc.id)}
                        className={`w-full text-left p-2.5 rounded-xl border transition-all cursor-pointer min-h-[50px] ${
                          isSelected
                            ? 'bg-red-950/70 border-red-600/80 ring-1 ring-red-500/40 text-white'
                            : 'bg-[#12151E] border-[#1E2538] text-slate-400 hover:text-slate-200 hover:bg-[#161a26]'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold font-mono">{loc.name}</span>
                          {isSelected && <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-red-800 text-red-100">TARGET</span>}
                        </div>
                        <span className="text-[11px] text-slate-400 block mt-0.5 font-sans leading-tight">
                          {loc.desc}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Slider: Fault Current 100A - 3000A */}
              <div className="pt-1">
                <TouchSlider
                  label="Fault Current (Ik)"
                  value={faultCurrentA}
                  min={100}
                  max={3000}
                  step={50}
                  unit="A"
                  color="red"
                  whyKey="faultCurrent"
                  onChange={(val) => setFaultCurrentA(val)}
                  presets={[
                    { label: '250 A', value: 250 },
                    { label: '500 A', value: 500 },
                    { label: '1000 A', value: 1000 },
                    { label: '2000 A', value: 2000 },
                    { label: '3000 A', value: 3000 }
                  ]}
                />
              </div>
            </div>
          )}
        </div>

      </div>

      {/* Bottom Sticky Action Bar */}
      <div className="p-3.5 border-t border-[#1E2538] bg-[#0c0e15] shrink-0 space-y-2">
        <button
          type="button"
          onClick={triggerSelectivityFault}
          disabled={isSimulating}
          className={`w-full min-h-[56px] rounded-2xl font-bold text-sm flex items-center justify-center gap-2 cursor-pointer shadow-xl transition-all active:scale-95 ${
            isSimulating
              ? 'bg-amber-600 text-white animate-pulse cursor-wait'
              : 'bg-gradient-to-r from-red-600 via-red-600 to-red-700 hover:from-red-500 hover:to-red-600 text-white shadow-red-950/70 border border-red-500/50'
          }`}
        >
          <Zap className="w-5 h-5 text-yellow-300 fill-yellow-300" />
          <span>{isSimulating ? 'Evaluating Trip Times...' : `INJECT FAULT AT SELECTED POINT (${faultCurrentA}A)`}</span>
        </button>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={applyAutoCoordination}
            className="flex-1 py-2.5 px-3 min-h-[44px] rounded-xl bg-[#181d2a] hover:bg-[#202738] text-purple-300 border border-purple-800/40 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-all active:scale-95"
          >
            <Wand2 className="w-4 h-4 text-purple-400" />
            <span>Auto Fix Selectivity</span>
          </button>

          <button
            type="button"
            onClick={resetSelectivityLab}
            className="py-2.5 px-4 min-h-[44px] rounded-xl bg-[#12151E] hover:bg-[#1E2538] text-slate-400 hover:text-slate-200 border border-[#1E2538] text-xs font-mono cursor-pointer transition-all active:scale-95"
          >
            Reset
          </button>
        </div>
        <LabCompactFooter />
      </div>
    </div>
  );
}

