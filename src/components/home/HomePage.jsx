import React from 'react';
import { motion } from 'motion/react';
import { 
  Zap, 
  ShieldCheck, 
  Cpu, 
  Activity, 
  Layers, 
  Network, 
  ArrowRight, 
  CheckCircle2, 
  Sparkles, 
  Clock, 
  Sliders, 
  Flame, 
  Award, 
  TrendingUp, 
  Check,
  Share2,
  FileCode,
  BookOpen
} from 'lucide-react';
import LaunchBanner from './LaunchBanner.jsx';
import GlobalFooter from '../layout/GlobalFooter.jsx';
import { useLabStore } from '../../store/useLabStore.js';
import { useSelectivityStore } from '../../store/useSelectivityStore.js';
import TEMPLATES_DATA from '../../data/templates.json';
import { BLOG_ARTICLES } from '../../data/blogArticles.js';
import { LAB_XP_CONFIG, LAB_ORDER, TOTAL_LABS, formatTimeSpent } from '../../core/learning/progressConfig.js';

export default function HomePage({ onSelectLab }) {
  const setMobileNavTab = useLabStore((s) => s.setMobileNavTab);
  const completedLabs = useLabStore((s) => s.completedLabs) || [];
  const labTimeSpent = useLabStore((s) => s.labTimeSpent) || {};
  const xp = useLabStore((s) => s.xp) || 0;
  const streak = useLabStore((s) => s.streak) || 1;

  const nextLabKey = LAB_ORDER.find((id) => !completedLabs.includes(id));
  const nextLabConfig = nextLabKey ? LAB_XP_CONFIG[nextLabKey] : null;

  const loadTemplate = useSelectivityStore((s) => s.loadTemplate);

  const openTemplateInLab = (template) => {
    loadTemplate(template);
    startLab('selectivity_lab');
  };

  const getWhatsAppShareUrl = (template) => {
    const baseUrl = window.location.origin;
    const templateLink = `${baseUrl}/lab/selectivity?template=${template.id}`;
    const message = `⚡ *${template.title}*\n📐 *Standard:* ${template.standard}\n🏢 *Incomer:* ${template.specs.mainIncomer}\n📊 *Test & Simulate Live:* ${templateLink}`;
    return `https://api.whatsapp.com/send?text=${encodeURIComponent(message)}`;
  };
  const startLab = (tab) => {
    if (onSelectLab) {
      onSelectLab(tab);
    } else {
      setMobileNavTab(tab);
      const url = tab === 'blog'
        ? '/blog'
        : tab === 'standards'
        ? '/standards'
        : tab === 'templates'
        ? '/templates'
        : tab === 'arcflash_lab'
        ? '/lab/arcflash'
        : tab === 'transformer_lab'
        ? '/lab/transformer'
        : tab === 'motor_lab'
        ? '/lab/motor'
        : tab === 'shortcircuit_lab'
        ? '/lab/shortcircuit'
        : tab === 'loadflow_lab'
        ? '/lab/loadflow'
        : tab === 'mcb_lab' 
        ? '/lab/mcb' 
        : tab === 'mccb_lab'
        ? '/lab/mccb'
        : tab === 'acb_lab'
        ? '/lab/acb'
        : tab === 'relay_lab'
        ? '/lab/relay'
        : tab === 'cable_lab'
        ? '/lab/cable'
        : tab === 'rcd_lab'
        ? '/lab/rcd'
        : tab === 'selectivity_lab' 
        ? '/lab/selectivity' 
        : '/lab/fuse';
      window.history.pushState(null, '', url);
    }
  };

  const learningNodes = [
    { id: 'arcflash_lab', num: '00', title: 'Arc Flash (IEEE 1584 / NFPA 70E)', standard: 'IEEE 1584', status: 'active', icon: Flame, desc: '208-600V, 1-50kA, t 0.1-1s, D 450mm, Box/Open, Incident Energy E, PPE Cat 1-4 & Boundary' },
    { id: 'transformer_lab', num: '01', title: 'Transformer (IEC 60076 / 87T)', standard: 'IEC 60076', status: 'active', icon: Zap, desc: '0.1-2.5MVA, %Z 4-6%, Dyn11, 8-12x Inrush 2nd harmonic FFT restraint, Buchholz & 87T zone' },
    { id: 'motor_lab', num: '02', title: 'Motor Starting (DOL / Y-Δ / VFD)', standard: 'IEC 60034', status: 'active', icon: Zap, desc: '5-200kW, DOL 6-8x inrush, Star-Delta 2 steps, SCR Soft-Starter & VFD 1.1x' },
    { id: 'shortcircuit_lab', num: '03', title: 'Short Circuit (IEC 60909)', standard: 'IEC 60909', status: 'active', icon: Zap, desc: 'Ssc 100-1000MVA, X/R 5-20, Bus1/Bus2/Line 50%, Ik\'\', Ip peak & κ chart' },
    { id: 'loadflow_lab', num: '04', title: 'Load Flow (2-Bus AC)', standard: 'IEEE 1547', status: 'active', icon: Activity, desc: 'Exact analytical AC power flow, voltage collapse nose curve & line loading' },
    { id: 'fuse_lab', num: '05', title: 'Fuse (gG / aM)', standard: 'IEC 60269', status: 'active', icon: ShieldCheck, desc: 'Joule integral, adiabatic melting & arc quenching' },
    { id: 'mcb_lab', num: '06', title: 'MCB (B / C / D)', standard: 'IEC 60898-1', status: 'active', icon: Cpu, desc: 'Dual-zone thermal bimetal & magnetic solenoid' },
    { id: 'mccb_lab', num: '07', title: 'MCCB Trip Unit', standard: 'IEC 60947-2', status: 'active', icon: Sliders, desc: 'Electronic LSI 4-dial tuning & TMD trip units' },
    { id: 'acb_lab', num: '08', title: 'Air Circuit Breaker (ACB)', standard: 'IEC 60947-2', status: 'active', icon: Zap, desc: 'Category B 50kA Icw withstand, Drawout rails & UV coil' },
    { id: 'relay_lab', num: '09', title: 'IDMT Relay (50/51)', standard: 'IEC 60255', status: 'active', icon: Clock, desc: 'ANSI 50/51 SI/VI/EI/LTI curves, CT ratio & TMS dial' },
    { id: 'cable_lab', num: '10', title: 'Cable Sizing & Drop', standard: 'IEC 60364-5-52', status: 'active', icon: Zap, desc: 'Iz thermal capacity, R=ρL/A, X=0.08mΩ/m & 3% Vd limit' },
    { id: 'rcd_lab', num: '11', title: 'RCD / RCCB (AC/A/F/B)', standard: 'IEC 61008', status: 'active', icon: Zap, desc: 'Core balance CT flux ΔΦ, 30mA shock limit & trip curves' },
    { id: 'selectivity_lab', num: '12', title: 'Selectivity & Grading', standard: 'IEC 60947-2', status: 'active', icon: Layers, desc: 'Series Fuse → MCCB → MCB coordination & CTI' }
  ];

  const labCards = [
    {
      id: 'arcflash-lab',
      tab: 'arcflash_lab',
      title: 'Arc Flash Lab (IEEE 1584 / NFPA 70E)',
      badge: 'IEEE 1584 / NFPA 70E',
      learning: '208-600V, 1-50kA, clearing time 0.1-1s, working distance 450mm, Box/Open Air, Incident Energy E (cal/cm²), PPE Category 1-4, real-time energy vs time curve & dynamic boundary circle.',
      color: 'border-red-500 hover:border-red-400 ring-1 ring-red-500/50 shadow-red-950/50 shadow-xl',
      tagColor: 'bg-gradient-to-r from-red-600 to-amber-600 text-white font-extrabold border-red-400 shadow-md',
      accent: '#EF4444'
    },
    {
      id: 'transformer-lab',
      tab: 'transformer_lab',
      title: 'Transformer Lab (IEC 60076)',
      badge: '0.1-2.5MVA / Dyn11 / 87T',
      learning: '0.1-2.5MVA, %Z 4-6%, Dyn11 vector group, 8-12x inrush current waveform with 2nd harmonic FFT restraint, Buchholz gas/surge relay & 87T differential zone.',
      color: 'border-amber-500 hover:border-amber-400 ring-1 ring-amber-500/50 shadow-amber-950/50 shadow-xl',
      tagColor: 'bg-gradient-to-r from-amber-600 to-indigo-600 text-white font-extrabold border-amber-400 shadow-md',
      accent: '#F59E0B'
    },
    {
      id: 'motor-lab',
      tab: 'motor_lab',
      title: 'Motor Starting Lab (IEC 60034)',
      badge: 'DOL / STAR-DELTA / VFD',
      learning: 'Motor 5-200kW, DOL 6-8x inrush, Star-Delta 2-step profile, SCR Soft-Starter & VFD 1.1x In, upstream cable & breaker glow.',
      color: 'border-amber-500 hover:border-amber-400 ring-1 ring-amber-500/50 shadow-amber-950/50 shadow-xl',
      tagColor: 'bg-gradient-to-r from-amber-600 to-rose-600 text-white font-extrabold border-amber-400 shadow-md',
      accent: '#F59E0B'
    },
    {
      id: 'shortcircuit-lab',
      tab: 'shortcircuit_lab',
      title: 'Short-Circuit Lab (IEC 60909)',
      badge: 'IEC 60909 / IEEE 551',
      learning: 'Grid Ssc (100-1000MVA), X/R ratio (5-20), Bus1/Bus2/Line 50% fault locations, 3ph/LG/LL/LLG types, Ik\'\', Ip peak & κ chart.',
      color: 'border-amber-500 hover:border-amber-400 ring-1 ring-amber-500/50 shadow-amber-950/50 shadow-xl',
      tagColor: 'bg-gradient-to-r from-amber-600 to-rose-600 text-white font-extrabold border-amber-400 shadow-md',
      accent: '#F59E0B'
    },
    {
      id: 'loadflow-lab',
      tab: 'loadflow_lab',
      title: 'Load Flow Lab (2-Bus AC)',
      badge: 'POWER FLOW SOLVER',
      learning: '2-Bus analytical power flow, line R/X impedance, P-V nose curve, reactive compensation & voltage collapse limits.',
      color: 'border-cyan-500 hover:border-cyan-400 ring-1 ring-cyan-500/50 shadow-cyan-950/50 shadow-xl',
      tagColor: 'bg-gradient-to-r from-indigo-600 to-cyan-600 text-white font-extrabold border-cyan-400 shadow-md',
      accent: '#06B6D4'
    },
    {
      id: 'fuse-lab',
      tab: 'fuse_lab',
      title: 'Fuse Lab (IEC 60269)',
      badge: 'IEC 60269',
      learning: 'Sub-cycle adiabatic melting, gG / aM / aR / gS curves, voltage rating & I²t let-through energy.',
      color: 'border-emerald-500/50 hover:border-emerald-400',
      tagColor: 'bg-emerald-950/80 text-emerald-400 border-emerald-800/60',
      accent: '#22C55E'
    },
    {
      id: 'mcb-lab',
      tab: 'mcb_lab',
      title: 'MCB Lab (IEC 60898-1)',
      badge: 'IEC 60898',
      learning: 'Compare instantaneous magnetic thresholds: Type B (3–5×), Type C (5–10×), and Type D (10–20× In).',
      color: 'border-blue-500/50 hover:border-blue-400',
      tagColor: 'bg-blue-950/80 text-blue-400 border-blue-800/60',
      accent: '#5B8DEF'
    },
    {
      id: 'mccb-lab',
      tab: 'mccb_lab',
      title: 'MCCB Lab (IEC 60947-2)',
      badge: 'LSI TRIP UNIT',
      learning: 'Electronic LSI dials (Ir, Isd, tsd, Ii), breaking capacities (25-70kA), and Category A/B selectivity.',
      color: 'border-teal-500/50 hover:border-teal-400 ring-1 ring-teal-500/30',
      tagColor: 'bg-teal-950/80 text-teal-300 border-teal-800/60 font-bold',
      accent: '#14B8A6'
    },
    {
      id: 'acb-lab',
      tab: 'acb_lab',
      title: 'ACB Lab (IEC 60947-2 Cat B)',
      badge: 'INCOMER WITHSTAND',
      learning: 'In 400A–2500A, Icw 50kA (1s/3s) withstand, 230V UV coil release, and 3-position Drawout rails.',
      color: 'border-blue-500 hover:border-blue-400 ring-1 ring-blue-500/50 shadow-blue-950/50 shadow-xl',
      tagColor: 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-extrabold border-blue-400 shadow-md',
      accent: '#3B82F6'
    },
    {
      id: 'relay-lab',
      tab: 'relay_lab',
      title: 'Relay Lab (IEC 60255 & IEEE)',
      badge: 'ANSI 51 NUMERICAL',
      learning: 'CT Ratio 100/5–800/5, Pickup Is (0.5–2.0x), TMS/TDS (0.05–1.0), SI/VI/EI/LTI curves & fault injection.',
      color: 'border-indigo-500 hover:border-indigo-400 ring-1 ring-indigo-500/50 shadow-indigo-950/50 shadow-xl',
      tagColor: 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-extrabold border-indigo-400 shadow-md',
      accent: '#6366F1'
    },
    {
      id: 'cable-lab',
      tab: 'cable_lab',
      title: 'Cable Sizing Lab (IEC 60364-5-52)',
      badge: 'CABLE DROP & SIZING',
      learning: 'Iz current capacity, R=ρL/A, X=0.08mΩ/m, live Vd bar chart growth with length, & 3% IEC compliance limit.',
      color: 'border-cyan-500 hover:border-cyan-400 ring-1 ring-cyan-500/50 shadow-cyan-950/50 shadow-xl',
      tagColor: 'bg-gradient-to-r from-cyan-600 to-emerald-600 text-white font-extrabold border-cyan-400 shadow-md',
      accent: '#06B6D4'
    },
    {
      id: 'rcd-lab',
      tab: 'rcd_lab',
      title: 'RCD / RCCB Lab (IEC 61008 / 62423)',
      badge: 'RESIDUAL CURRENT LAB',
      learning: 'Type AC / A / F / B residual current detection, 30mA–300mA sensitivity, human body contact shock & Id waveform oscilloscope.',
      color: 'border-yellow-500/60 hover:border-yellow-400 ring-1 ring-yellow-500/40 shadow-yellow-950/50 shadow-xl',
      tagColor: 'bg-gradient-to-r from-yellow-600 to-amber-600 text-white font-extrabold border-yellow-400 shadow-md',
      accent: '#EAB308'
    },
    {
      id: 'selectivity-lab',
      tab: 'selectivity_lab',
      title: 'Selectivity & Coordination Lab',
      badge: 'MOST USEFUL',
      isFeatured: true,
      learning: 'Main Fuse (100A) → Feeder MCCB (63A) → Branch MCB (16A). CTI ≥ 0.3s check & auto-coordination.',
      color: 'border-purple-500 hover:border-purple-400 ring-1 ring-purple-500/50 shadow-purple-950/50 shadow-xl',
      tagColor: 'bg-gradient-to-r from-purple-600 to-pink-600 text-white font-extrabold border-purple-400 shadow-md',
      accent: '#A855F7'
    }
  ];

  const standards = [
    { code: 'IEC 60269', title: 'Low-Voltage Fuses' },
    { code: 'IEC 60898', title: 'Miniature Circuit Breakers (MCB)' },
    { code: 'IEC 60947-2', title: 'Low-Voltage Switchgear' },
    { code: 'IEC 60255', title: 'Measuring & Protection Relays' },
    { code: 'IEC 60364-5-52', title: 'Electrical Installations - Cable Sizing' },
    { code: 'IEC 61008 / 62423', title: 'Residual Current Devices (RCD / RCCB)' },
    { code: 'IEC 60479-1', title: 'Effects of Current on Human Beings' }
  ];

  return (
    <div className="w-full min-h-full bg-[#080A0F] text-slate-100 overflow-y-auto pb-24 selection:bg-[#5B8DEF]/30">
      {/* Launch Banner */}
      <LaunchBanner />

      {/* 1. HERO SECTION */}
      <section className="relative w-full px-4 sm:px-6 lg:px-12 pt-10 sm:pt-16 pb-12 sm:pb-20 border-b border-[#1E2538] overflow-hidden">
        {/* Ambient background glow */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[350px] bg-gradient-to-b from-[#5B8DEF]/15 via-blue-950/10 to-transparent blur-3xl pointer-events-none" />

        <div className="relative max-w-5xl mx-auto flex flex-col items-center text-center">
          {/* Top Badge */}
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#12151E] border border-[#1E2538] text-xs font-mono text-blue-400 mb-6 shadow-lg shadow-black/50"
          >
            <Sparkles className="w-3.5 h-3.5 text-[#5B8DEF]" />
            <span>Interactive Power System Physics Engine • 100% Client-Side</span>
          </motion.div>

          {/* Headline */}
          <motion.h1
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-[28px] sm:text-4xl md:text-5xl lg:text-6xl font-black tracking-tight leading-[1.15] text-white max-w-4xl"
          >
            Learn Protection Engineering by{' '}
            <span className="bg-gradient-to-r from-blue-400 via-sky-300 to-emerald-400 bg-clip-text text-transparent">
              Breaking Circuits.
            </span>
          </motion.h1>

          {/* Subtext */}
          <motion.p
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="mt-4 sm:mt-6 text-sm sm:text-base md:text-lg text-slate-400 max-w-2xl font-normal leading-relaxed"
          >
            Inject faults. Watch fuses melt and MCBs snap. Master coordination with dual-release physics and oscilloscope waveforms.
          </motion.p>

          {/* CTA Buttons */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="mt-8 sm:mt-10 flex flex-col sm:flex-row items-center gap-4 w-full sm:w-auto"
          >
            {nextLabConfig ? (
              <button
                onClick={() => startLab(nextLabConfig.id)}
                className="w-full sm:w-auto min-h-[56px] px-8 bg-gradient-to-r from-emerald-500 to-[#5B8DEF] hover:from-emerald-400 hover:to-blue-500 text-white font-black text-base rounded-2xl shadow-xl shadow-emerald-950/50 flex items-center justify-center gap-3 cursor-pointer active:scale-95 transition-all border border-emerald-300/40"
              >
                <Sparkles className="w-5 h-5 text-amber-300" />
                <span>Next Up: {nextLabConfig.name} (+{nextLabConfig.xp} XP)</span>
                <ArrowRight className="w-5 h-5" />
              </button>
            ) : (
              <button
                onClick={() => startLab('arcflash_lab')}
                className="w-full sm:w-auto min-h-[56px] px-8 bg-gradient-to-r from-[#5B8DEF] to-blue-600 hover:from-blue-500 hover:to-blue-600 text-white font-bold text-base rounded-2xl shadow-xl shadow-blue-900/40 flex items-center justify-center gap-3 cursor-pointer active:scale-95 transition-all border border-blue-400/40"
              >
                <Flame className="w-5 h-5 text-amber-300" />
                <span>Launch Arc Flash Lab</span>
                <ArrowRight className="w-5 h-5" />
              </button>
            )}

            <button
              onClick={() => startLab('fuse_lab')}
              className="w-full sm:w-auto min-h-[56px] px-8 bg-[#12151E] hover:bg-[#1E2538] text-blue-300 hover:text-white font-bold text-base rounded-2xl border border-blue-800/60 flex items-center justify-center gap-3 cursor-pointer transition-all active:scale-95 shadow-lg"
            >
              <ShieldCheck className="w-5 h-5 text-emerald-400" />
              <span>Explore All Labs</span>
            </button>
          </motion.div>

          {/* Learning Progress Summary Dashboard Banner */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="mt-8 w-full max-w-2xl bg-[#121724]/90 border border-[#232D46] rounded-2xl p-4 sm:p-5 shadow-2xl backdrop-blur-md"
          >
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-4 w-full sm:w-auto">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-emerald-500/20 to-blue-500/20 border border-emerald-500/30 flex items-center justify-center shrink-0">
                  <Award className="w-6 h-6 text-emerald-400" />
                </div>
                <div className="text-left flex-1">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono font-bold uppercase tracking-wider text-slate-400">
                      Your Engineering Progress
                    </span>
                    <span className="text-[10px] font-mono font-black px-1.5 py-0.2 rounded bg-emerald-950 text-emerald-300 border border-emerald-800/60">
                      {completedLabs.length}/{TOTAL_LABS} Labs
                    </span>
                  </div>
                  <div className="text-sm sm:text-base font-bold text-white mt-0.5">
                    {completedLabs.length === TOTAL_LABS ? '🎉 All Labs Mastered!' : `${completedLabs.length} of ${TOTAL_LABS} Labs Completed`}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-3 w-full sm:w-auto justify-end">
                {/* XP Pill */}
                <div className="px-3 py-1.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-300 font-mono text-xs font-black flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-amber-400" />
                  <span>{xp} XP</span>
                </div>

                {/* Streak Pill */}
                <div className="px-3 py-1.5 rounded-xl bg-orange-500/10 border border-orange-500/30 text-orange-300 font-mono text-xs font-bold flex items-center gap-1.5">
                  <Flame className="w-4 h-4 text-orange-400" />
                  <span>{streak}d</span>
                </div>

                {/* Certificates Button */}
                <button
                  onClick={() => startLab('certificates')}
                  className="px-3 py-1.5 rounded-xl bg-[#D4AF37]/15 hover:bg-[#D4AF37]/25 border border-[#D4AF37]/40 text-[#FDE047] font-mono text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer"
                >
                  <Award className="w-4 h-4 text-[#D4AF37]" />
                  <span>Certificates</span>
                </button>
              </div>
            </div>

            {/* Progress Bar Track */}
            <div className="mt-3.5 w-full h-2 bg-[#090C13] rounded-full overflow-hidden border border-[#1A2234]">
              <div 
                className="h-full bg-gradient-to-r from-emerald-500 via-cyan-400 to-[#5B8DEF] rounded-full transition-all duration-700 shadow-sm"
                style={{ width: `${Math.max(3, (completedLabs.length / TOTAL_LABS) * 100)}%` }}
              />
            </div>
          </motion.div>
        </div>
      </section>

      {/* 2. LEARNING PATH ROADMAP */}
      <section className="w-full max-w-6xl mx-auto px-4 sm:px-6 py-12 border-b border-[#1E2538]">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 gap-2">
          <div>
            <div className="text-xs font-bold font-mono text-[#5B8DEF] uppercase tracking-wider mb-1">
              Curriculum Roadmap
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
              Interactive Protection & Power Flow Path
            </h2>
          </div>
          <p className="text-xs text-slate-400 max-w-xs">
            From fundamental Joule integrals to MCB dual-release electromagnetic dynamics.
          </p>
        </div>

        <div className="flex items-stretch gap-3.5 overflow-x-auto pb-4 pt-1 snap-x scrollbar-none">
          {learningNodes.map((node) => {
            const Icon = node.icon;
            const isCompleted = completedLabs.includes(node.id);
            const timeSpentSecs = labTimeSpent[node.id] || 0;
            const labConfig = LAB_XP_CONFIG[node.id] || { xp: 100 };

            return (
              <div
                key={node.title}
                onClick={() => startLab(node.id)}
                className={`snap-start shrink-0 w-[185px] p-3.5 rounded-2xl border transition-all duration-300 relative z-10 flex flex-col justify-between cursor-pointer ${
                  isCompleted
                    ? 'bg-[#0E1A1B] border-emerald-500/80 shadow-lg shadow-emerald-950/40 ring-1 ring-emerald-500/40 hover:border-emerald-400'
                    : 'bg-[#101824] border-[#222B42] hover:border-blue-500/60 shadow-md'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-2.5">
                    <span className={`text-[10px] font-mono font-bold px-1.5 py-0.5 rounded ${
                      isCompleted 
                        ? 'bg-emerald-950 text-emerald-300 border border-emerald-800/60' 
                        : 'bg-[#182030] text-slate-400 border border-[#26334D]'
                    }`}>
                      {node.num}
                    </span>
                    {isCompleted ? (
                      <span className="text-[9px] font-mono font-bold text-emerald-400 flex items-center gap-1 bg-emerald-950/80 px-1.5 py-0.5 rounded border border-emerald-800/50">
                        <Check className="w-3 h-3" /> Done
                      </span>
                    ) : (
                      <span className="text-[9px] font-mono font-bold text-amber-400/90 bg-amber-950/40 px-1.5 py-0.5 rounded border border-amber-800/40">
                        +{labConfig.xp} XP
                      </span>
                    )}
                  </div>

                  <div className={`w-9 h-9 rounded-xl flex items-center justify-center mb-2.5 ${
                    isCompleted 
                      ? 'bg-emerald-500/20 text-emerald-400 ring-2 ring-emerald-500/40' 
                      : 'bg-blue-500/10 text-blue-400 border border-blue-500/20'
                  }`}>
                    <Icon className="w-5 h-5" />
                  </div>

                  <div className="flex items-center gap-1 mb-1">
                    <h3 className="text-xs font-bold text-white line-clamp-1">
                      {node.title}
                    </h3>
                    {isCompleted && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />}
                  </div>
                  <p className="text-[10px] text-slate-400 line-clamp-2 leading-relaxed">
                    {node.desc}
                  </p>
                </div>

                <div className="mt-3 pt-2 border-t border-[#1e2538]/60 flex items-center justify-between text-[10px] font-mono">
                  {isCompleted ? (
                    <span className="text-emerald-400 font-bold flex items-center gap-1">
                      <Clock className="w-3 h-3" /> {formatTimeSpent(timeSpentSecs)}
                    </span>
                  ) : timeSpentSecs > 0 ? (
                    <span className="text-blue-400 font-medium flex items-center gap-1">
                      <Clock className="w-3 h-3" /> {formatTimeSpent(timeSpentSecs)}
                    </span>
                  ) : (
                    <span className="text-slate-500">Not started</span>
                  )}
                  <span className="text-slate-400 hover:text-white font-bold">Launch →</span>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* CONTRACTOR PRE-BUILT SLD TEMPLATES SECTION */}
      <section className="w-full max-w-6xl mx-auto px-4 sm:px-6 py-12 border-b border-[#1E2538]">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 gap-3">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold font-mono text-purple-400 uppercase tracking-wider mb-1">
              <Layers className="w-4 h-4 text-purple-400" />
              <span>Contractor &amp; Engineer SLDs</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
              Pre-Built Single-Line Diagrams (SLD Templates)
            </h2>
            <p className="text-xs text-slate-400 mt-1 max-w-xl">
              Standard electrical schematics ready for simulation. Test series discrimination, inject prospective fault currents, or share verified specs with site teams on WhatsApp.
            </p>
          </div>

          <button
            type="button"
            onClick={() => startLab('templates')}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-purple-950/80 hover:bg-purple-900 border border-purple-700/60 text-purple-200 text-xs font-bold font-mono cursor-pointer transition-all hover:text-white shrink-0 shadow-md min-h-[40px]"
          >
            <span>View All 4 SLD Templates</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* 4 Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {TEMPLATES_DATA.map((template) => (
            <div
              key={template.id}
              className="p-4 rounded-2xl bg-[#0f121b] border border-[#1E2538] hover:border-purple-500/60 transition-all duration-300 flex flex-col justify-between shadow-lg space-y-3 group"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded border ${template.badgeColor}`}>
                    {template.badge}
                  </span>
                  <span className="text-[10px] font-mono text-slate-400 bg-[#161B29] px-1.5 py-0.5 rounded border border-[#232B40]">
                    {template.standard.split('/')[0]}
                  </span>
                </div>

                <h3 className="text-sm font-bold text-white group-hover:text-purple-300 transition-colors">
                  {template.title}
                </h3>
                <p className="text-[11px] text-slate-400 line-clamp-2 leading-relaxed">
                  {template.subtitle}
                </p>

                <div className="p-2 rounded-xl bg-[#080A0F] border border-[#1E2538] text-[10px] font-mono space-y-0.5">
                  <div className="flex justify-between text-slate-400">
                    <span>Incomer:</span>
                    <strong className="text-slate-200 truncate max-w-[110px]">{template.specs.mainIncomer}</strong>
                  </div>
                  <div className="flex justify-between text-slate-400">
                    <span>Target:</span>
                    <strong className="text-emerald-400">{template.specs.discrimination || '100% Selective'}</strong>
                  </div>
                </div>
              </div>

              <div className="pt-2 border-t border-[#1E2538] flex items-center gap-1.5">
                <a
                  href={getWhatsAppShareUrl(template)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-2 rounded-xl bg-emerald-950/80 hover:bg-emerald-800 text-emerald-300 border border-emerald-700/60 flex items-center justify-center cursor-pointer transition-all min-w-[36px] min-h-[36px]"
                  title="Share on WhatsApp"
                >
                  <Share2 className="w-3.5 h-3.5" />
                </a>

                <button
                  type="button"
                  onClick={() => openTemplateInLab(template)}
                  className="flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white text-xs font-bold cursor-pointer transition-all shadow-md shadow-purple-950/50 min-h-[36px]"
                >
                  <Zap className="w-3.5 h-3.5 text-yellow-300" />
                  <span>Load in Lab</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 3. LABS GRID SECTION */}
      <section className="w-full max-w-6xl mx-auto px-4 sm:px-6 py-12 border-b border-[#1E2538]">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 gap-2">
          <div>
            <div className="text-xs font-bold font-mono text-emerald-400 uppercase tracking-wider mb-1">
              Virtual Testing Benches
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
              Hands-On Engineering Labs
            </h2>
          </div>
          <p className="text-xs text-slate-400 max-w-xs">
            Tap any lab card to open the interactive SLD simulator and dual-channel oscilloscope.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
          {labCards.map((card) => {
            const isCompleted = completedLabs.includes(card.tab);
            const timeSpentSecs = labTimeSpent[card.tab] || 0;
            const labConfig = LAB_XP_CONFIG[card.tab] || { xp: 100 };

            return (
              <motion.div
                key={card.id}
                whileHover={{ y: -3 }}
                onClick={() => startLab(card.tab)}
                className={`p-4 sm:p-5 rounded-2xl bg-[#12151E] border ${
                  isCompleted 
                    ? 'border-emerald-500/70 ring-1 ring-emerald-500/40 shadow-emerald-950/40 shadow-xl' 
                    : card.color
                } transition-all duration-200 cursor-pointer shadow-lg flex flex-col justify-between relative overflow-hidden group min-h-[230px]`}
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-md border ${card.tagColor}`}>
                      {card.badge}
                    </span>
                    
                    {/* Completion status badge */}
                    {isCompleted ? (
                      <span className="flex items-center gap-1 text-[10px] font-mono font-black text-emerald-300 bg-emerald-950/90 border border-emerald-600/70 px-2 py-0.5 rounded-full shadow-sm">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                        <span>Completed</span>
                      </span>
                    ) : (
                      <span className="text-[10px] font-mono font-bold text-amber-400/90 bg-amber-950/50 border border-amber-800/40 px-2 py-0.5 rounded-full">
                        +{labConfig.xp} XP
                      </span>
                    )}
                  </div>

                  <div className="flex items-start justify-between gap-2 mb-1.5">
                    <h3 className="text-sm sm:text-base font-bold text-white group-hover:text-[#5B8DEF] transition-colors">
                      {card.title}
                    </h3>
                  </div>

                  <p className="text-xs text-slate-400 leading-relaxed mb-4">
                    {card.learning}
                  </p>
                </div>

                <div>
                  {/* Stats & Time Spent Footer */}
                  <div className="w-full h-10 bg-[#080A0F] rounded-xl border border-[#1e2538] px-3 flex items-center justify-between text-[11px] font-mono text-slate-400">
                    <div className="flex items-center gap-1.5">
                      {isCompleted ? (
                        <span className="text-emerald-400 font-bold flex items-center gap-1">
                          <Check className="w-3 h-3 text-emerald-400" />
                          <span>{formatTimeSpent(timeSpentSecs)} spent</span>
                        </span>
                      ) : timeSpentSecs > 0 ? (
                        <span className="text-blue-400 flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          <span>{formatTimeSpent(timeSpentSecs)}</span>
                        </span>
                      ) : (
                        <>
                          <span className="w-2 h-2 rounded-full" style={{ backgroundColor: card.accent }} />
                          <span className="text-slate-300">Single Line Diagram</span>
                        </>
                      )}
                    </div>
                    <div className="flex items-center gap-1 text-[#5B8DEF] group-hover:translate-x-1 transition-transform font-bold">
                      <span>{isCompleted ? 'Review Lab' : 'Open Lab'}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </div>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* 4. STANDARDS COMPLIANCE BAR */}
      <section className="w-full max-w-6xl mx-auto px-4 sm:px-6 py-10">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <div className="text-[11px] font-mono text-emerald-400 font-bold uppercase tracking-widest flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span>International Electrotechnical Commission &amp; IEEE Standards</span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Educational implementation of public curves, not certified compliance. Always verify with datasheet.
            </p>
          </div>

          <button
            type="button"
            onClick={() => startLab('standards')}
            className="px-4 py-2 rounded-xl bg-[#161C2C] hover:bg-[#1F273D] text-blue-300 hover:text-white border border-blue-800/40 text-xs font-bold font-mono flex items-center gap-2 cursor-pointer transition-all shrink-0 self-start sm:self-auto"
          >
            <span>View All Standards &amp; ETAP Benchmarks</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-2.5 sm:gap-3">
          {standards.map((std) => (
            <div
              key={std.code}
              onClick={() => startLab('standards')}
              className="px-3.5 py-2 rounded-xl bg-[#12151E] hover:bg-[#181D2C] hover:border-blue-500/40 border border-[#1E2538] flex items-center gap-2 text-xs cursor-pointer transition-all"
            >
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
              <span className="font-mono font-bold text-slate-200">{std.code}</span>
              <span className="text-slate-500 text-[11px] hidden sm:inline">• {std.title}</span>
            </div>
          ))}
        </div>
      </section>

      {/* 5. ENGINEERING BLOG & GUIDES PREVIEW */}
      <section className="w-full max-w-6xl mx-auto px-4 sm:px-6 py-10 border-t border-[#1E2538]">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <div className="text-[11px] font-mono text-cyan-400 font-bold uppercase tracking-widest flex items-center gap-1.5">
              <BookOpen className="w-4 h-4 text-cyan-400" />
              <span>Engineering Guides &amp; Deep Dives</span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              5 In-depth technical articles with math, standards formulas, and interactive lab integration.
            </p>
          </div>

          <button
            type="button"
            onClick={() => startLab('blog')}
            className="px-4 py-2 rounded-xl bg-[#141B2C] hover:bg-[#1C263F] text-cyan-300 hover:text-white border border-cyan-800/50 text-xs font-bold font-mono flex items-center gap-2 cursor-pointer transition-all shrink-0 self-start sm:self-auto"
          >
            <span>Read All 5 Articles</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {BLOG_ARTICLES.slice(0, 3).map((art) => (
            <div
              key={art.slug}
              onClick={() => startLab('blog')}
              className="p-4 rounded-2xl bg-[#0F131E] hover:bg-[#141A29] border border-[#1E2538] hover:border-cyan-500/40 transition-all cursor-pointer flex flex-col justify-between group shadow-lg"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-cyan-950/80 text-cyan-300 border border-cyan-800/60">
                    {art.standard}
                  </span>
                  <span className="text-[10px] font-mono text-slate-500">{art.readTime}</span>
                </div>
                <h4 className="text-xs sm:text-sm font-bold text-white group-hover:text-cyan-300 transition-colors line-clamp-2">
                  {art.title}
                </h4>
                <p className="text-xs text-slate-400 mt-2 line-clamp-2 leading-relaxed">
                  {art.description}
                </p>
              </div>

              <div className="mt-4 pt-3 border-t border-[#1C2335] flex items-center justify-between text-xs font-mono text-cyan-400">
                <span>Read Guide</span>
                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Global Legal & Trademark Disclaimer Footer */}
      <GlobalFooter />
    </div>
  );
}
