import React, { useState } from 'react';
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
  BookOpen,
  ChevronDown,
  ChevronUp,
  Compass,
  Play,
  FlaskConical,
  ShieldAlert,
  Cable,
  Radio,
  Gauge
} from 'lucide-react';

const LAB_TAB_ICON_MAP = {
  fuse_lab: ShieldCheck,
  mcb_lab: Cpu,
  rcd_lab: Radio,
  cable_lab: Cable,
  mccb_lab: Sliders,
  motor_lab: Gauge,
  selectivity_lab: Layers,
  acb_lab: Zap,
  shortcircuit_lab: Flame,
  loadflow_lab: Network,
  relay_lab: Activity,
  transformer_lab: Zap,
  arcflash_lab: ShieldAlert,
};

// Approved IEC 60617 / IEEE C37.2 Schematic Symbols for All 13 Power Systems Labs
function renderIecSymbol(labId, stroke = '#38BDF8') {
  const common = {
    viewBox: '0 0 40 24',
    className: 'w-9 h-5.5 shrink-0',
    fill: 'none',
    stroke,
    strokeWidth: '1.8',
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
  };

  switch (labId) {
    case 'fuse_lab':
      // IEC 60617 S00419 Fuse (rectangle with continuous element line)
      return (
        <svg {...common} aria-label="IEC 60617 Fuse">
          <line x1="2" y1="12" x2="38" y2="12" />
          <rect x="10" y="6" width="20" height="12" rx="1.5" />
        </svg>
      );
    case 'mcb_lab':
      // IEC 60617 Miniature Circuit Breaker (x contact + thermal/magnetic trips)
      return (
        <svg {...common} aria-label="IEC 60617 MCB">
          <line x1="2" y1="14" x2="12" y2="14" />
          <line x1="10" y1="12" x2="14" y2="16" />
          <line x1="14" y1="12" x2="10" y2="16" />
          <line x1="12" y1="14" x2="26" y2="6" />
          <line x1="28" y1="14" x2="38" y2="14" />
          <path d="M 16 11 v 6 h 5" strokeWidth="1.4" />
        </svg>
      );
    case 'rcd_lab':
      // IEC 60617 Core-Balance Toroidal CT + Residual Trip
      return (
        <svg {...common} aria-label="IEC 60617 RCD">
          <line x1="2" y1="9" x2="38" y2="9" />
          <line x1="2" y1="15" x2="38" y2="15" />
          <ellipse cx="20" cy="12" rx="4.5" ry="8" />
          <line x1="24.5" y1="12" x2="31" y2="12" strokeDasharray="2 2" />
        </svg>
      );
    case 'cable_lab':
      // IEC 60617 3-Conductor Armored Cable (3~ slashes)
      return (
        <svg {...common} aria-label="IEC 60617 3-Phase Cable">
          <line x1="3" y1="12" x2="37" y2="12" strokeWidth="2.2" />
          <line x1="14" y1="6" x2="18" y2="18" />
          <line x1="19" y1="6" x2="23" y2="18" />
          <line x1="24" y1="6" x2="28" y2="18" />
        </svg>
      );
    case 'mccb_lab':
      // IEC 60617 S00242 Molded Case Circuit Breaker with LSI box
      return (
        <svg {...common} aria-label="IEC 60617 MCCB">
          <line x1="2" y1="12" x2="12" y2="12" />
          <line x1="10" y1="10" x2="14" y2="14" />
          <line x1="14" y1="10" x2="10" y2="14" />
          <line x1="12" y1="12" x2="27" y2="5" />
          <line x1="28" y1="12" x2="38" y2="12" />
          <rect x="16" y="15" width="9" height="6" rx="1" strokeWidth="1.4" />
        </svg>
      );
    case 'motor_lab':
      // IEC 60617 3-Phase Induction Motor (M 3~)
      return (
        <svg {...common} aria-label="IEC 60617 3-Phase Motor">
          <line x1="2" y1="12" x2="11" y2="12" />
          <circle cx="21" cy="12" r="9.5" />
          <text x="21" y="15.5" textAnchor="middle" fill={stroke} stroke="none" fontSize="9.5" fontWeight="bold" fontFamily="monospace">M</text>
        </svg>
      );
    case 'selectivity_lab':
      // IEC 60617 Series Fuse + Breaker Coordination
      return (
        <svg {...common} aria-label="IEC 60617 Selectivity Cascade">
          <line x1="2" y1="12" x2="38" y2="12" />
          <rect x="7" y="8" width="10" height="8" rx="1" />
          <line x1="23" y1="10" x2="27" y2="14" />
          <line x1="27" y1="10" x2="23" y2="14" />
          <line x1="25" y1="12" x2="33" y2="6" />
        </svg>
      );
    case 'acb_lab':
      // IEC 60617 Draw-Out Air Circuit Breaker (<< >>)
      return (
        <svg {...common} aria-label="IEC 60617 Drawout ACB">
          <path d="M 6 9 L 3 12 L 6 15 M 34 9 L 37 12 L 34 15" />
          <line x1="8" y1="12" x2="15" y2="12" />
          <line x1="13" y1="10" x2="17" y2="14" />
          <line x1="17" y1="10" x2="13" y2="14" />
          <line x1="15" y1="12" x2="26" y2="6" />
          <line x1="26" y1="12" x2="32" y2="12" />
        </svg>
      );
    case 'shortcircuit_lab':
      // IEC 60617 Fault Lightning + Earth Ground
      return (
        <svg {...common} aria-label="IEC 60617 Short Circuit Fault">
          <path d="M 16 3 L 11 12 L 17 12 L 12 20" />
          <line x1="25" y1="6" x2="25" y2="15" />
          <line x1="19" y1="15" x2="31" y2="15" />
          <line x1="21" y1="18" x2="29" y2="18" />
          <line x1="23" y1="21" x2="27" y2="21" />
        </svg>
      );
    case 'loadflow_lab':
      // IEC 60617 Busbar + Power Flow Vector
      return (
        <svg {...common} aria-label="IEC 60617 Load Flow">
          <line x1="8" y1="4" x2="8" y2="20" strokeWidth="2.6" />
          <line x1="8" y1="12" x2="34" y2="12" />
          <path d="M 28 8 L 34 12 L 28 16" />
          <circle cx="20" cy="12" r="2.2" fill={stroke} />
        </svg>
      );
    case 'relay_lab':
      // IEC 60617 / IEEE 51 IDMT Overcurrent Relay (I> + CT)
      return (
        <svg {...common} aria-label="IEEE 51 IDMT Relay">
          <rect x="11" y="4" width="18" height="16" rx="2" />
          <text x="20" y="15" textAnchor="middle" fill={stroke} stroke="none" fontSize="9.5" fontWeight="bold" fontFamily="monospace">I&gt;</text>
          <line x1="2" y1="12" x2="11" y2="12" />
          <line x1="29" y1="12" x2="38" y2="12" />
        </svg>
      );
    case 'transformer_lab':
      // IEC 60617 Two-Winding Delta-Wye Transformer
      return (
        <svg {...common} aria-label="IEC 60617 Transformer">
          <line x1="2" y1="12" x2="9" y2="12" />
          <circle cx="16" cy="12" r="7" />
          <circle cx="24" cy="12" r="7" />
          <line x1="31" y1="12" x2="38" y2="12" />
        </svg>
      );
    case 'arcflash_lab':
    default:
      // IEEE 1584 Arc Flash Boundary Symbol
      return (
        <svg {...common} aria-label="IEEE 1584 Arc Flash">
          <path d="M 20 3 L 15 12 L 21 12 L 17 21" />
          <circle cx="20" cy="12" r="9.5" strokeDasharray="3 2" />
        </svg>
      );
  }
}
import Footer from '../layout/Footer.jsx';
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

  // Expandable chevrons state for Guided Path cards
  const [expandedLabs, setExpandedLabs] = useState({});

  const toggleExpand = (id, e) => {
    e.stopPropagation();
    setExpandedLabs((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const openTemplateInLab = (template) => {
    loadTemplate(template);
    startLab('selectivity_lab');
  };

  const getWhatsAppShareUrl = (template) => {
    const baseUrl = window.location.origin;
    const templateLink = `${baseUrl}/lab/selectivity?template=${template.id}`;
    const message = `⚡ *${template.title}*\nðŸ“ *Standard:* ${template.standard}\nðŸ¢ *Incomer:* ${template.specs.mainIncomer}\nðŸ“Š *Test & Simulate Live:* ${templateLink}`;
    return `https://api.whatsapp.com/send?text=${encodeURIComponent(message)}`;
  };

  const getLabUrl = (id) => {
    switch (id) {
      case 'arcflash_lab': return '/lab/arcflash';
      case 'transformer_lab': return '/lab/transformer';
      case 'motor_lab': return '/lab/motor';
      case 'shortcircuit_lab': return '/lab/shortcircuit';
      case 'loadflow_lab': return '/lab/loadflow';
      case 'mcb_lab': return '/lab/mcb';
      case 'mccb_lab': return '/lab/mccb';
      case 'acb_lab': return '/lab/acb';
      case 'relay_lab': return '/lab/relay';
      case 'cable_lab': return '/lab/cable';
      case 'rcd_lab': return '/lab/rcd';
      case 'selectivity_lab': return '/lab/selectivity';
      default: return '/lab/fuse';
    }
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
        : getLabUrl(tab);
      window.history.pushState(null, '', url);
    }
  };

  // Guided Path Levels Data Structure
  const pathLevels = [
    {
      level: 1,
      name: 'LEVEL 1 — FOUNDATION',
      outcome: 'Protect one circuit',
      badgeColor: 'text-emerald-400 bg-emerald-950/90 border-emerald-700/60',
      borderColor: 'border-emerald-500/40',
      glowColor: 'shadow-emerald-950/40',
      difficultyLabel: 'FOUNDATION',
      diffBg: 'bg-emerald-950/80 text-emerald-300 border-emerald-700/60',
      labs: [
        { id: 'fuse_lab', num: '01', title: 'Fuse Lab', standard: 'IEC 60269', estTime: '5 min', xp: 100, desc: 'Sub-cycle adiabatic melting, gG/aM curves, and I²t let-through energy.' },
        { id: 'mcb_lab', num: '02', title: 'MCB Lab', standard: 'IEC 60898-1', estTime: '5 min', xp: 100, desc: 'Thermal bimetal & magnetic solenoid instantaneous trip curves (B/C/D).' },
        { id: 'rcd_lab', num: '03', title: 'RCD / RCCB Lab', standard: 'IEC 61008', estTime: '5 min', xp: 100, desc: 'Residual current flux balance CT, 30mA human shock protection.' },
        { id: 'cable_lab', num: '04', title: 'Cable Sizing Lab', standard: 'IEC 60364-5-52', estTime: '5 min', xp: 100, desc: 'Iz thermal capacity, R/X impedance & 3% voltage drop limits.' }
      ]
    },
    {
      level: 2,
      name: 'LEVEL 2 — INTERMEDIATE',
      outcome: 'Coordinate a panel',
      badgeColor: 'text-amber-400 bg-amber-950/90 border-amber-700/60',
      borderColor: 'border-amber-500/40',
      glowColor: 'shadow-amber-950/40',
      difficultyLabel: 'INTERMEDIATE',
      diffBg: 'bg-amber-950/80 text-amber-300 border-amber-700/60',
      labs: [
        { id: 'mccb_lab', num: '05', title: 'MCCB Lab', standard: 'IEC 60947-2', estTime: '10 min', xp: 150, desc: 'Electronic LSI 4-dial tuning (Ir, Isd, tsd, Ii) & TMD trip units.' },
        { id: 'motor_lab', num: '06', title: 'Motor Starting Lab', standard: 'IEC 60034', estTime: '10 min', xp: 150, desc: 'DOL 6-8x inrush, Star-Delta 2-step switching, Soft-Starter & VFD.' },
        { id: 'selectivity_lab', num: '07', title: 'Selectivity & Grading', standard: 'IEC 60947-2', estTime: '10 min', xp: 150, desc: 'Series Fuse → MCCB → MCB coordination & CTI ≥ 0.3s grading.' },
        { id: 'acb_lab', num: '08', title: 'Air Circuit Breaker (ACB)', standard: 'IEC 60947-2 Cat B', estTime: '10 min', xp: 150, desc: 'Category B 50kA Icw short-time withstand, drawout rails & UV coil.' }
      ]
    },
    {
      level: 3,
      name: 'LEVEL 3 — ADVANCED',
      outcome: 'Study the whole system',
      badgeColor: 'text-purple-400 bg-purple-950/90 border-purple-700/60',
      borderColor: 'border-purple-500/40',
      glowColor: 'shadow-purple-950/40',
      difficultyLabel: 'ADVANCED',
      diffBg: 'bg-purple-950/80 text-purple-300 border-purple-700/60',
      labs: [
        { id: 'shortcircuit_lab', num: '09', title: 'Short-Circuit Lab', standard: 'IEC 60909', estTime: '15 min', xp: 200, desc: 'Grid Ssc 100-1000MVA, X/R ratios, Ik\'\', Ip peak & κ factor charts.' },
        { id: 'loadflow_lab', num: '10', title: 'Load Flow Lab', standard: 'IEEE 1547', estTime: '15 min', xp: 200, desc: '2-Bus AC power flow, voltage collapse nose curves & line loading.' },
        { id: 'relay_lab', num: '11', title: 'Numerical Relay Lab', standard: 'IEC 60255', estTime: '15 min', xp: 200, desc: 'ANSI 50/51 SI/VI/EI/LTI curves, CT ratios & TMS dial settings.' },
        { id: 'transformer_lab', num: '12', title: 'Transformer Lab', standard: 'IEC 60076', estTime: '15 min', xp: 200, desc: 'Dyn11 0.1-2.5MVA, 2nd harmonic inrush FFT restraint & 87T zone.' },
        { id: 'arcflash_lab', num: '13', title: 'Arc Flash Lab', standard: 'IEEE 1584', estTime: '15 min', xp: 200, desc: 'Incident energy E (cal/cm²), boundary distances & PPE Cat 1-4.' }
      ]
    }
  ];

  // Sandbox Cards (sorted by difficulty level then alphabetically)
  const sandboxCards = [
    // Level 1 Foundation
    {
      id: 'cable-lab',
      tab: 'cable_lab',
      title: 'Cable Sizing Lab (IEC 60364-5-52)',
      badge: 'Level 1 • Foundation',
      difficulty: 'FOUNDATION',
      learning: 'Iz thermal capacity, R=ρL/A, X=0.08mΩ/m, live Vd bar chart growth with length, & 3% IEC compliance limit.',
      color: 'border-emerald-500/50 hover:border-emerald-400 shadow-emerald-950/30',
      tagColor: 'bg-emerald-950/90 text-emerald-300 border-emerald-700/60 font-bold',
      accent: '#22C55E'
    },
    {
      id: 'fuse-lab',
      tab: 'fuse_lab',
      title: 'Fuse Lab (IEC 60269)',
      badge: 'Level 1 • Foundation',
      difficulty: 'FOUNDATION',
      learning: 'Sub-cycle adiabatic melting, gG / aM / aR / gS curves, voltage rating & I²t let-through energy.',
      color: 'border-emerald-500/50 hover:border-emerald-400 shadow-emerald-950/30',
      tagColor: 'bg-emerald-950/90 text-emerald-300 border-emerald-700/60 font-bold',
      accent: '#22C55E'
    },
    {
      id: 'mcb-lab',
      tab: 'mcb_lab',
      title: 'MCB Lab (IEC 60898-1)',
      badge: 'Level 1 • Foundation',
      difficulty: 'FOUNDATION',
      learning: 'Compare instantaneous magnetic thresholds: Type B (3–5×), Type C (5–10×), and Type D (10–20× In).',
      color: 'border-emerald-500/50 hover:border-emerald-400 shadow-emerald-950/30',
      tagColor: 'bg-emerald-950/90 text-emerald-300 border-emerald-700/60 font-bold',
      accent: '#22C55E'
    },
    {
      id: 'rcd-lab',
      tab: 'rcd_lab',
      title: 'RCD / RCCB Lab (IEC 61008 / 62423)',
      badge: 'Level 1 • Foundation',
      difficulty: 'FOUNDATION',
      learning: 'Type AC / A / F / B residual current detection, 30mA–300mA sensitivity, human body contact shock & Id waveform oscilloscope.',
      color: 'border-emerald-500/50 hover:border-emerald-400 shadow-emerald-950/30',
      tagColor: 'bg-emerald-950/90 text-emerald-300 border-emerald-700/60 font-bold',
      accent: '#22C55E'
    },
    // Level 2 Intermediate
    {
      id: 'acb-lab',
      tab: 'acb_lab',
      title: 'ACB Lab (IEC 60947-2 Cat B)',
      badge: 'Level 2 • Intermediate',
      difficulty: 'INTERMEDIATE',
      learning: 'In 400A–2500A, Icw 50kA (1s/3s) withstand, 230V UV coil release, and 3-position Drawout rails.',
      color: 'border-amber-500/60 hover:border-amber-400 shadow-amber-950/40',
      tagColor: 'bg-amber-950/90 text-amber-300 border-amber-700/60 font-bold',
      accent: '#F59E0B'
    },
    {
      id: 'mccb-lab',
      tab: 'mccb_lab',
      title: 'MCCB Lab (IEC 60947-2)',
      badge: 'Level 2 • Intermediate',
      difficulty: 'INTERMEDIATE',
      learning: 'Electronic LSI dials (Ir, Isd, tsd, Ii), breaking capacities (25-70kA), and Category A/B selectivity.',
      color: 'border-amber-500/60 hover:border-amber-400 shadow-amber-950/40',
      tagColor: 'bg-amber-950/90 text-amber-300 border-amber-700/60 font-bold',
      accent: '#F59E0B'
    },
    {
      id: 'motor-lab',
      tab: 'motor_lab',
      title: 'Motor Starting Lab (IEC 60034)',
      badge: 'Level 2 • Intermediate',
      difficulty: 'INTERMEDIATE',
      learning: 'Motor 5-200kW, DOL 6-8x inrush, Star-Delta 2-step profile, SCR Soft-Starter & VFD 1.1x In, upstream cable & breaker glow.',
      color: 'border-amber-500/60 hover:border-amber-400 shadow-amber-950/40',
      tagColor: 'bg-amber-950/90 text-amber-300 border-amber-700/60 font-bold',
      accent: '#F59E0B'
    },
    {
      id: 'selectivity-lab',
      tab: 'selectivity_lab',
      title: 'Selectivity & Coordination Lab',
      badge: 'Level 2 • Intermediate',
      difficulty: 'INTERMEDIATE',
      learning: 'Main Fuse (100A) → Feeder MCCB (63A) → Branch MCB (16A). CTI ≥ 0.3s check & auto-coordination.',
      color: 'border-amber-500/60 hover:border-amber-400 shadow-amber-950/40',
      tagColor: 'bg-amber-950/90 text-amber-300 border-amber-700/60 font-bold',
      accent: '#F59E0B'
    },
    // Level 3 Advanced
    {
      id: 'arcflash-lab',
      tab: 'arcflash_lab',
      title: 'Arc Flash Lab (IEEE 1584 / NFPA 70E)',
      badge: 'Level 3 • Advanced',
      difficulty: 'ADVANCED',
      learning: '208-600V, 1-50kA, clearing time 0.1-1s, working distance 450mm, Box/Open Air, Incident Energy E (cal/cm²), PPE Category 1-4.',
      color: 'border-purple-500/60 hover:border-purple-400 shadow-purple-950/40',
      tagColor: 'bg-purple-950/90 text-purple-300 border-purple-700/60 font-bold',
      accent: '#A855F7'
    },
    {
      id: 'loadflow-lab',
      tab: 'loadflow_lab',
      title: 'Load Flow Lab (2-Bus AC)',
      badge: 'Level 3 • Advanced',
      difficulty: 'ADVANCED',
      learning: '2-Bus analytical power flow, line R/X impedance, P-V nose curve, reactive compensation & voltage collapse limits.',
      color: 'border-purple-500/60 hover:border-purple-400 shadow-purple-950/40',
      tagColor: 'bg-purple-950/90 text-purple-300 border-purple-700/60 font-bold',
      accent: '#A855F7'
    },
    {
      id: 'relay-lab',
      tab: 'relay_lab',
      title: 'Relay Lab (IEC 60255 & IEEE)',
      badge: 'Level 3 • Advanced',
      difficulty: 'ADVANCED',
      learning: 'CT Ratio 100/5–800/5, Pickup Is (0.5–2.0x), TMS/TDS (0.05–1.0), SI/VI/EI/LTI curves & fault injection.',
      color: 'border-purple-500/60 hover:border-purple-400 shadow-purple-950/40',
      tagColor: 'bg-purple-950/90 text-purple-300 border-purple-700/60 font-bold',
      accent: '#A855F7'
    },
    {
      id: 'shortcircuit-lab',
      tab: 'shortcircuit_lab',
      title: 'Short-Circuit Lab (IEC 60909)',
      badge: 'Level 3 • Advanced',
      difficulty: 'ADVANCED',
      learning: 'Grid Ssc (100-1000MVA), X/R ratio (5-20), Bus1/Bus2/Line 50% fault locations, 3ph/LG/LL/LLG types, Ik\'\', Ip peak & κ chart.',
      color: 'border-purple-500/60 hover:border-purple-400 shadow-purple-950/40',
      tagColor: 'bg-purple-950/90 text-purple-300 border-purple-700/60 font-bold',
      accent: '#A855F7'
    },
    {
      id: 'transformer-lab',
      tab: 'transformer_lab',
      title: 'Transformer Lab (IEC 60076)',
      badge: 'Level 3 • Advanced',
      difficulty: 'ADVANCED',
      learning: '0.1-2.5MVA, %Z 4-6%, Dyn11 vector group, 8-12x inrush current waveform with 2nd harmonic FFT restraint & 87T zone.',
      color: 'border-purple-500/60 hover:border-purple-400 shadow-purple-950/40',
      tagColor: 'bg-purple-950/90 text-purple-300 border-purple-700/60 font-bold',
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

  const primaryButtonClass = 'w-full sm:w-auto min-h-14 px-7 bg-linear-to-r from-emerald-500 via-cyan-500 to-[#5B8DEF] hover:from-emerald-400 hover:via-cyan-400 hover:to-blue-500 text-white font-black text-base rounded-2xl shadow-[0_18px_40px_rgba(24,118,255,0.28)] flex items-center justify-center gap-3 cursor-pointer active:scale-[0.98] transition-all border border-emerald-300/30';
  const secondaryButtonClass = 'w-full sm:w-auto min-h-14 px-7 bg-[#101827] hover:bg-[#162235] text-slate-100 hover:text-white font-bold text-base rounded-2xl border border-[#2C486F] hover:border-blue-500/70 flex items-center justify-center gap-3 cursor-pointer transition-all active:scale-[0.98] shadow-lg shadow-black/20';
  const tertiaryButtonClass = 'px-3 py-1.5 rounded-xl bg-[#D4AF37]/12 hover:bg-[#D4AF37]/18 border border-[#D4AF37]/40 text-[#FDE047] font-mono text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer min-h-9';
  const sectionShellClass = 'relative overflow-hidden rounded-[28px] border border-[#1E2538] bg-[#0D121C] shadow-[0_20px_60px_rgba(2,6,23,0.35)]';
  const featureBlocks = [
    { label: 'Interactive Lab Count', value: '13', tone: 'blue', icon: Layers },
    { label: 'Standards Covered', value: '7', tone: 'emerald', icon: ShieldCheck },
    { label: 'Technical Guides', value: '5', tone: 'purple', icon: BookOpen }
  ];

  return (
    <div className="w-full min-h-full bg-[#080A0F] text-slate-100 selection:bg-[#5B8DEF]/30">
      
      {/* 1. HERO SECTION */}
      <section className="relative w-full px-4 sm:px-6 lg:px-12 pt-6 sm:pt-10 pb-8 sm:pb-10 border-b border-[#1E2538] overflow-hidden">
        {/* Subtle Engineering Grid + Animated Ambient Glow */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(6,182,212,0.04)_1px,transparent_1px),linear-gradient(to_bottom,rgba(6,182,212,0.04)_1px,transparent_1px)] bg-[size:36px_36px] pointer-events-none" />
        <motion.div
          animate={{ opacity: [0.35, 0.6, 0.35], scale: [1, 1.06, 1] }}
          transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute -top-12 left-1/2 -translate-x-1/2 w-[680px] h-[340px] bg-linear-to-b from-cyan-500/18 via-blue-600/10 to-transparent blur-3xl pointer-events-none"
        />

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
            <span className="bg-linear-to-r from-blue-400 via-sky-300 to-emerald-400 bg-clip-text text-transparent">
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
                type="button"
                onClick={() => startLab(nextLabConfig.id)}
                className={primaryButtonClass}
              >
                <Sparkles className="w-5 h-5 text-amber-300" />
                <span>Next Up: {nextLabConfig.name} (+{nextLabConfig.xp} XP)</span>
                <ArrowRight className="w-5 h-5" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => startLab('fuse_lab')}
                className={primaryButtonClass}
              >
                <Play className="w-5 h-5 text-emerald-200 fill-emerald-200" />
                <span>Start Learning Path (Level 1)</span>
                <ArrowRight className="w-5 h-5" />
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                const el = document.getElementById('sandbox-section');
                if (el) el.scrollIntoView({ behavior: 'smooth' });
              }}
              className={secondaryButtonClass}
            >
              <Compass className="w-5 h-5 text-cyan-400" />
              <span>Explore Sandbox Grid</span>
            </button>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="mt-6 flex flex-wrap items-center justify-center gap-2.5 text-[11px] font-mono"
          >
            {['13 Interactive Labs', 'IEC & IEEE Standards', 'Live Fault Physics'].map((item) => (
              <span
                key={item}
                className="inline-flex items-center gap-2 rounded-full border border-[#23314D] bg-[#0D1421]/80 px-3 py-1.5 text-slate-300 shadow-sm"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                {item}
              </span>
            ))}
          </motion.div>

          {/* Learning Progress Summary Dashboard Banner */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="mt-8 w-full max-w-2xl border border-[#2B3B5C] rounded-3xl p-4 sm:p-5 shadow-[0_20px_45px_rgba(8,15,28,0.7)] backdrop-blur-md bg-[radial-gradient(circle_at_top_left,rgba(91,141,239,0.18),transparent_28%),linear-gradient(180deg,rgba(18,22,33,0.96),rgba(9,12,18,0.98))]"
          >
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-4 w-full sm:w-auto">
                <div className="w-12 h-12 rounded-2xl bg-linear-to-br from-emerald-500/20 to-blue-500/20 border border-emerald-500/30 flex items-center justify-center shrink-0">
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

              </div>
            </div>

            {/* Progress Bar Track */}
            <div className="mt-3.5 w-full h-2 bg-[#090C13] rounded-full overflow-hidden border border-[#1A2234]">
              <div 
                className="h-full bg-linear-to-r from-emerald-500 via-cyan-400 to-[#5B8DEF] rounded-full transition-all duration-700 shadow-sm"
                style={{ width: `${Math.max(3, (completedLabs.length / TOTAL_LABS) * 100)}%` }}
              />
            </div>
          </motion.div>
        </div>
      </section>

      {/* 2. FEATURE BLOCKS / HIGHLIGHTS */}
      <section className="w-full px-4 sm:px-6 lg:px-10 xl:px-14 py-4 sm:py-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {featureBlocks.map(({ label, value, tone, icon: Icon }, idx) => (
            <motion.div
              key={label}
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ delay: idx * 0.08, duration: 0.35 }}
              whileHover={{ y: -3 }}
              className={`relative overflow-hidden rounded-2xl border p-4 sm:p-5 shadow-lg transition-shadow hover:shadow-xl ${
                tone === 'blue'
                  ? 'border-blue-500/30 bg-linear-to-br from-blue-500/10 via-[#111827] to-[#0D121C]'
                  : tone === 'emerald'
                  ? 'border-emerald-500/30 bg-linear-to-br from-emerald-500/10 via-[#111827] to-[#0D121C]'
                  : 'border-purple-500/30 bg-linear-to-br from-purple-500/10 via-[#111827] to-[#0D121C]'
              }`}
            >
              <div className="absolute inset-x-0 top-0 h-1 bg-linear-to-r from-transparent via-white/60 to-transparent opacity-70" />
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="text-[10px] font-mono font-bold uppercase tracking-[0.18em] text-slate-400">{label}</div>
                  <div className="mt-2 text-3xl sm:text-4xl font-black text-white leading-none">{value}</div>
                </div>
                <div className={`w-11 h-11 rounded-2xl border flex items-center justify-center ${
                  tone === 'blue'
                    ? 'bg-blue-500/12 border-blue-500/30 text-blue-300'
                    : tone === 'emerald'
                    ? 'bg-emerald-500/12 border-emerald-500/30 text-emerald-300'
                    : 'bg-purple-500/12 border-purple-500/30 text-purple-300'
                }`}>
                  <Icon className="w-5 h-5" />
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* 3. HOW IT WORKS STRIP */}
      <section className="w-full px-4 sm:px-6 lg:px-10 xl:px-14 py-8 sm:py-10 border-b border-[#1E2538]">
        <div className="text-center mb-6">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-blue-500/10 border border-blue-500/20 text-[11px] font-mono font-bold text-[#5B8DEF] uppercase tracking-widest shadow-lg shadow-blue-950/10">
            <Layers className="w-3.5 h-3.5" />
            <span>Simple 3-Step Learning Process</span>
          </div>
          <h2 className="text-lg sm:text-xl font-bold text-white tracking-tight mt-3">
            How Power Systems Lab Works
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Card 1 */}
          <div className="p-4 rounded-2xl bg-linear-to-br from-blue-500/8 to-[#101420] border border-blue-500/20 flex items-center gap-3.5 min-h-12 shadow-[0_10px_30px_rgba(59,130,246,0.08)] hover:border-blue-500/50 hover:shadow-[0_18px_35px_rgba(59,130,246,0.18)] transition-all">
            <div className="w-10 h-10 rounded-xl bg-blue-500/15 border border-blue-500/30 flex items-center justify-center text-blue-400 font-mono font-extrabold text-sm shrink-0">
              1
            </div>
            <div>
              <h3 className="text-xs font-bold text-white flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5 text-blue-400 shrink-0" />
                <span>Pick a Lab</span>
              </h3>
              <p className="text-[11px] text-slate-400 mt-0.5 leading-relaxed">
                Choose a protection device or power study from the guided learning path.
              </p>
            </div>
          </div>

          {/* Card 2 */}
          <div className="p-4 rounded-2xl bg-linear-to-br from-amber-500/8 to-[#101420] border border-amber-500/20 flex items-center gap-3.5 min-h-12 shadow-[0_10px_30px_rgba(245,158,11,0.08)] hover:border-amber-500/50 hover:shadow-[0_18px_35px_rgba(245,158,11,0.18)] transition-all">
            <div className="w-10 h-10 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-400 font-mono font-extrabold text-sm shrink-0">
              2
            </div>
            <div>
              <h3 className="text-xs font-bold text-white flex items-center gap-1.5">
                <Zap className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                <span>Inject Faults &amp; Watch Physics</span>
              </h3>
              <p className="text-[11px] text-slate-400 mt-0.5 leading-relaxed">
                Adjust parameters, inject short circuits, and observe real-time standard curves.
              </p>
            </div>
          </div>

          {/* Card 3 */}
          <div className="p-4 rounded-2xl bg-linear-to-br from-emerald-500/8 to-[#101420] border border-emerald-500/20 flex items-center gap-3.5 min-h-12 shadow-[0_10px_30px_rgba(16,185,129,0.08)] hover:border-emerald-500/50 hover:shadow-[0_18px_35px_rgba(16,185,129,0.18)] transition-all">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400 font-mono font-extrabold text-sm shrink-0">
              3
            </div>
            <div>
              <h3 className="text-xs font-bold text-white flex items-center gap-1.5">
                <Award className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                <span>Pass Quiz, Earn Certificate</span>
              </h3>
              <p className="text-[11px] text-slate-400 mt-0.5 leading-relaxed">
                Master standard concepts, complete quizzes, and claim verifiable certificates.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 4. GUIDED PATH SECTION (Replaces old roadmap) */}
      <section id="guided-path" className="w-full px-4 sm:px-6 lg:px-10 xl:px-14 py-12 border-b border-[#1E2538] bg-linear-to-b from-[#0A0E16] via-[#0B111B] to-[#0A0D14]">
        <div className={`${sectionShellClass} p-4 sm:p-5 mb-8`}>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div>
              <div className="text-xs font-bold font-mono text-[#5B8DEF] uppercase tracking-wider mb-1 flex items-center gap-1.5">
                <Compass className="w-4 h-4 text-[#5B8DEF]" />
                <span>Protection Learning Path</span>
              </div>
              <h2 className="text-xl sm:text-3xl font-black text-white tracking-tight">
                Your Guided Path — from Easy to Expert
              </h2>
              <p className="text-xs sm:text-sm text-slate-400 mt-1 max-w-2xl leading-relaxed">
                Structured step-by-step from single component physics to multi-bus power system studies.
              </p>
            </div>

            <div className="hidden sm:flex items-center gap-2 font-mono text-[11px] text-slate-400 bg-[#121622] px-3 py-1.5 rounded-xl border border-[#1E273C] shrink-0">
              <span className="w-2 h-2 rounded-full bg-emerald-400" /> Foundation
              <span className="w-2 h-2 rounded-full bg-amber-400 ml-2" /> Intermediate
              <span className="w-2 h-2 rounded-full bg-purple-400 ml-2" /> Advanced
            </div>
          </div>
        </div>

        {/* Vertical Journey Map Container with Connector Line */}
        <div className="relative space-y-12">
          {/* Vertical Connector Line (Desktop) */}
          <div className="hidden md:block absolute left-8 top-10 bottom-10 w-0.5 bg-linear-to-b from-emerald-500 via-amber-500 to-purple-500 opacity-40 z-0 pointer-events-none" />

          {pathLevels.map((lvl) => (
            <div key={lvl.level} className="relative z-10 space-y-4">
              {/* Level Block Header */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 border-b border-[#1C2436]">
                <div className="flex items-center gap-3">
                  <span className={`text-xs font-mono font-extrabold px-3 py-1 rounded-xl border ${lvl.badgeColor} shadow-md`}>
                    {lvl.name}
                  </span>
                  <span className="text-xs sm:text-sm font-bold text-slate-300">
                    Target Outcome: <span className="text-white font-extrabold">"{lvl.outcome}"</span>
                  </span>
                </div>
                <div className="text-[11px] font-mono text-slate-400 flex items-center gap-1.5 self-end sm:self-auto">
                  <span>{lvl.labs.length} Labs</span>
                  <span>•</span>
                  <span className="text-slate-300 font-semibold">{lvl.difficultyLabel}</span>
                </div>
              </div>

              {/* Horizontal Scroll / Grid of Cards */}
              <div className="relative group">
                {/* Mobile Edge Fade Gradient Hints */}
                <div className="md:hidden absolute right-0 top-0 bottom-0 w-8 bg-linear-to-l from-[#080A0F] to-transparent z-20 pointer-events-none" />

                <div className="flex md:grid md:grid-cols-2 lg:grid-cols-4 gap-3 overflow-x-auto pb-2 snap-x scrollbar-none">
                  {lvl.labs.map((lab) => {
                    const isCompleted = completedLabs.includes(lab.id);
                    const isNext = nextLabKey === lab.id;
                    const labConfig = LAB_XP_CONFIG[lab.id] || { xp: lab.xp };
                    const labUrl = getLabUrl(lab.id);
                    const tierChipBg =
                      lvl.level === 1
                        ? 'bg-emerald-600 hover:bg-emerald-500 text-white'
                        : lvl.level === 2
                        ? 'bg-amber-600 hover:bg-amber-500 text-white'
                        : 'bg-purple-600 hover:bg-purple-500 text-white';

                    return (
                      <div
                        key={lab.id}
                        onClick={() => startLab(lab.id)}
                        className={`snap-start shrink-0 w-64 sm:w-68 md:w-auto p-3.5 rounded-xl border transition-all duration-200 flex flex-col justify-between cursor-pointer relative group/card overflow-hidden hover:-translate-y-0.5 ${
                          isNext
                            ? 'bg-[#121929] border-blue-500 ring-2 ring-blue-500/40 shadow-lg'
                            : isCompleted
                            ? 'bg-[#0D1617] border-emerald-500/60 hover:border-emerald-400 shadow-sm'
                            : lvl.level === 1
                            ? 'bg-[#101420] border-emerald-500/25 hover:border-emerald-400/70 shadow-sm'
                            : lvl.level === 2
                            ? 'bg-[#101420] border-amber-500/25 hover:border-amber-400/70 shadow-sm'
                            : 'bg-[#101420] border-purple-500/25 hover:border-purple-400/70 shadow-sm'
                        }`}
                      >
                        <div className={`absolute inset-x-0 top-0 h-1 ${
                          lvl.level === 1 ? 'bg-linear-to-r from-emerald-400 to-cyan-500' : lvl.level === 2 ? 'bg-linear-to-r from-amber-400 to-orange-500' : 'bg-linear-to-r from-purple-400 to-indigo-500'
                        }`} />

                        <div>
                          {/* Top Row: Approved IEC 60617 Symbol Plate + Number + Status */}
                          <div className="flex items-center justify-between mb-2 gap-1.5">
                            <div className="flex items-center gap-2 min-w-0">
                              <div className={`px-1.5 py-1 rounded-lg border flex items-center justify-center shrink-0 ${
                                lvl.level === 1
                                  ? 'bg-emerald-950/60 border-emerald-700/50'
                                  : lvl.level === 2
                                  ? 'bg-amber-950/60 border-amber-700/50'
                                  : 'bg-purple-950/60 border-purple-700/50'
                              }`}>
                                {renderIecSymbol(
                                  lab.id,
                                  lvl.level === 1 ? '#10B981' : lvl.level === 2 ? '#F59E0B' : '#A855F7'
                                )}
                              </div>
                              <div className="min-w-0">
                                <span className={`font-mono text-[10px] font-black block leading-none ${
                                  lvl.level === 1
                                    ? 'text-emerald-400'
                                    : lvl.level === 2
                                    ? 'text-amber-400'
                                    : 'text-purple-400'
                                }`}>
                                  LAB {lab.num}
                                </span>
                                <span className="text-[10px] font-mono font-semibold text-slate-400 truncate block mt-0.5">
                                  {lab.standard}
                                </span>
                              </div>
                            </div>

                            {isCompleted ? (
                              <span className="text-[10px] font-mono font-extrabold text-emerald-300 bg-emerald-950/90 border border-emerald-600/70 px-2 py-0.5 rounded-full flex items-center gap-1 shrink-0">
                                <Check className="w-3 h-3 text-emerald-400" /> Done
                              </span>
                            ) : isNext ? (
                              <span className="text-[10px] font-mono font-extrabold text-white bg-blue-600 px-2 py-0.5 rounded-full flex items-center gap-1 shrink-0 shadow-sm">
                                <Play className="w-2.5 h-2.5 fill-white" /> Next
                              </span>
                            ) : (
                              <span className="text-[10px] font-mono font-semibold text-slate-400 bg-[#161B28] border border-[#222B40] px-2 py-0.5 rounded-full shrink-0">
                                {lab.estTime}
                              </span>
                            )}
                          </div>

                          {/* Lab Title & Concise 2-Line Description */}
                          <a
                            href={labUrl}
                            onClick={(e) => {
                              e.preventDefault();
                              e.stopPropagation();
                              startLab(lab.id);
                            }}
                            className="text-sm font-extrabold text-slate-100 group-hover/card:text-blue-400 transition-colors leading-snug block mb-1"
                          >
                            {lab.title}
                          </a>
                          <p className="text-[11px] text-slate-400 leading-snug line-clamp-2 font-sans">
                            {lab.desc}
                          </p>
                        </div>

                        {/* Compact Footer: XP + Crisp Colored Launch Pill */}
                        <div className="mt-3 pt-2 border-t border-[#1C2436] flex items-center justify-between gap-2">
                          <div className="flex items-center gap-1.5 font-mono text-[10.5px]">
                            <span className="text-amber-400 bg-amber-950/50 px-1.5 py-0.5 rounded border border-amber-800/40 font-bold">
                              +{labConfig.xp} XP
                            </span>
                          </div>

                          <span
                            className={`px-3 py-1.5 rounded-lg text-[11px] font-bold flex items-center gap-1 transition-all shadow-sm ${
                              isNext
                                ? 'bg-blue-600 hover:bg-blue-500 text-white'
                                : isCompleted
                                ? 'bg-emerald-600 hover:bg-emerald-500 text-white'
                                : tierChipBg
                            }`}
                          >
                            <span>{isCompleted ? 'Review' : isNext ? 'Start Lab' : 'Launch'}</span>
                            <ArrowRight className="w-3 h-3" />
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 5. SANDBOX SECTION (Existing 13-card rich grid) */}
      <section id="sandbox-section" className="w-full px-4 sm:px-6 lg:px-10 xl:px-14 py-12 border-b border-[#1E2538]">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 gap-2">
          <div>
            <div className="text-xs font-bold font-mono text-emerald-400 uppercase tracking-wider mb-1 flex items-center gap-1.5">
              <FlaskConical className="w-4 h-4 text-emerald-400" />
              <span>Full Engineering Suite</span>
            </div>
            <h2 className="text-xl sm:text-3xl font-black text-white tracking-tight">
              Sandbox — Explore Any Lab Freely
            </h2>
            <p className="text-xs sm:text-sm text-slate-400 mt-1 max-w-xl">
              Already know your topic? Jump straight into any of our 13 interactive IEC &amp; IEEE laboratory simulators.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-4 sm:gap-5">
          {sandboxCards.map((card, idx) => {
            const isCompleted = completedLabs.includes(card.tab);
            const timeSpentSecs = labTimeSpent[card.tab] || 0;
            const labConfig = LAB_XP_CONFIG[card.tab] || { xp: 100 };
            const CardIcon = LAB_TAB_ICON_MAP[card.tab] || Zap;

            return (
              <motion.div
                key={card.id}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ delay: Math.min(idx * 0.03, 0.25), duration: 0.3 }}
                whileHover={{ y: -4 }}
                onClick={() => startLab(card.tab)}
                className={`p-4 sm:p-5 rounded-2xl bg-[#12151E] border relative overflow-hidden group min-h-57.5 transition-all duration-200 cursor-pointer shadow-lg flex flex-col justify-between ${
                  isCompleted
                    ? 'border-emerald-500/70 ring-1 ring-emerald-500/40 shadow-emerald-950/40 shadow-xl'
                    : card.difficulty === 'FOUNDATION'
                    ? 'border-emerald-500/30 bg-linear-to-br from-emerald-500/8 to-[#12151E] hover:border-emerald-400/70 shadow-emerald-950/20'
                    : card.difficulty === 'INTERMEDIATE'
                    ? 'border-amber-500/30 bg-linear-to-br from-amber-500/8 to-[#12151E] hover:border-amber-400/70 shadow-amber-950/20'
                    : 'border-purple-500/30 bg-linear-to-br from-purple-500/8 to-[#12151E] hover:border-purple-400/70 shadow-purple-950/20'
                }`}
              >
                <div className={`absolute inset-x-0 top-0 h-1 ${
                  card.difficulty === 'FOUNDATION'
                    ? 'bg-linear-to-r from-emerald-400 to-emerald-500'
                    : card.difficulty === 'INTERMEDIATE'
                    ? 'bg-linear-to-r from-amber-400 to-amber-500'
                    : 'bg-linear-to-r from-purple-400 to-purple-500'
                }`} />
                <div>
                  <div className="flex items-center justify-between mb-3 pt-1">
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

                  <div className="flex items-center gap-2.5 mb-2">
                    <span
                      className="px-2 py-1 rounded-xl flex items-center justify-center shrink-0 border border-white/[0.1]"
                      style={{ backgroundColor: `${card.accent}18` }}
                    >
                      {renderIecSymbol(card.tab, card.accent)}
                    </span>
                    <h3 className="text-sm sm:text-base font-bold text-slate-100 group-hover:text-cyan-400 transition-colors leading-snug">
                      {card.title}
                    </h3>
                  </div>

                  <p className="text-xs text-slate-400 leading-relaxed mb-4">
                    {card.learning}
                  </p>
                </div>

                <div>
                  {/* Stats & Time Spent Footer */}
                  <div className={`w-full h-10 rounded-xl border px-3 flex items-center justify-between text-[11px] font-mono ${
                    card.difficulty === 'FOUNDATION'
                      ? 'bg-emerald-950/10 border-emerald-500/20 text-emerald-200'
                      : card.difficulty === 'INTERMEDIATE'
                      ? 'bg-amber-950/10 border-amber-500/20 text-amber-200'
                      : 'bg-purple-950/10 border-purple-500/20 text-purple-200'
                  }`}>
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

      {/* 6. CHALLENGE SCENARIOS (Pre-Built SLD Templates Moved Below Sandbox) */}
      <section id="challenge-scenarios" className="w-full px-4 sm:px-6 lg:px-10 xl:px-14 py-12 border-b border-[#1E2538] bg-[radial-gradient(circle_at_top,rgba(168,85,247,0.12),transparent_32%),linear-gradient(180deg,rgba(12,14,22,0.96),rgba(10,12,17,0.95))]">
        <div className={`${sectionShellClass} p-4 sm:p-5 mb-8`}>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div>
              <div className="flex items-center gap-2 text-xs font-bold font-mono text-purple-400 uppercase tracking-wider mb-1">
                <Layers className="w-4 h-4 text-purple-400" />
                <span>System Verification</span>
              </div>
              <h2 className="text-xl sm:text-3xl font-black text-white tracking-tight">
                Challenge Scenarios — Prove Your Skills
              </h2>
              <p className="text-xs sm:text-sm text-slate-400 mt-1 max-w-xl leading-relaxed">
                Pre-built contractor single-line diagrams (SLD templates) ready for selectivity testing, fault injection, and site verification. <span className="text-purple-300 font-semibold">Best after Level 2</span>.
              </p>
            </div>

          </div>
        </div>

        {/* 4 Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {TEMPLATES_DATA.map((template) => (
            <div
              key={template.id}
              className="p-4 rounded-2xl bg-[#0f121b] border border-[#1E2538] hover:border-purple-500/60 transition-all duration-300 flex flex-col justify-between shadow-lg space-y-3 group"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-1">
                  <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded border ${template.badgeColor}`}>
                    {template.badge}
                  </span>
                  <span className="text-[9.5px] font-mono text-amber-300 bg-amber-950/80 px-1.5 py-0.5 rounded border border-amber-800/60 font-semibold">
                    Best after Lvl 2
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
                    <strong className="text-slate-200 truncate max-w-27.5">{template.specs.mainIncomer}</strong>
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
                  className="p-2 rounded-xl bg-emerald-950/80 hover:bg-emerald-800 text-emerald-300 border border-emerald-700/60 flex items-center justify-center cursor-pointer transition-all min-w-9 min-h-9"
                  title="Share on WhatsApp"
                >
                  <Share2 className="w-3.5 h-3.5" />
                </a>

                <button
                  type="button"
                  onClick={() => openTemplateInLab(template)}
                  className="flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-linear-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white text-xs font-bold cursor-pointer transition-all shadow-md shadow-purple-950/50 min-h-9"
                >
                  <Zap className="w-3.5 h-3.5 text-yellow-300" />
                  <span>Load in Lab</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 7. STANDARDS & CONCEPTS COMPLIANCE BAR */}
      <section id="standards-section" className="w-full px-4 sm:px-6 lg:px-10 xl:px-14 py-10 border-b border-[#1E2538] bg-linear-to-b from-[#0A1017] via-[#0B1019] to-[#0A0D14]">
        <div className={`${sectionShellClass} p-4 sm:p-5 mb-6`}>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="text-[11px] font-mono text-emerald-400 font-bold uppercase tracking-widest flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                <span>International Electrotechnical Commission &amp; IEEE Standards</span>
              </div>
              <h2 className="text-lg sm:text-2xl font-bold text-white tracking-tight mt-0.5">
                Standards &amp; Verification Benchmarks
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Educational implementation of public curves, not certified compliance. Always verify with datasheet.
              </p>
            </div>

          </div>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-2.5 sm:gap-3">
          {standards.map((std) => (
            <div
              key={std.code}
              onClick={() => startLab('standards')}
              className="px-3.5 py-2 rounded-xl bg-[#12151E] hover:bg-[#181D2C] hover:border-blue-500/40 border border-[#1E2538] flex items-center gap-2 text-xs cursor-pointer transition-all min-h-9"
            >
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
              <span className="font-mono font-bold text-slate-200">{std.code}</span>
              <span className="text-slate-500 text-[11px] hidden sm:inline">• {std.title}</span>
            </div>
          ))}
        </div>
      </section>

      {/* 8. ENGINEERING BLOG & ARTICLES PREVIEW */}
      <section id="articles-section" className="w-full px-4 sm:px-6 lg:px-10 xl:px-14 py-10 border-b border-[#1E2538] bg-[radial-gradient(circle_at_top,rgba(34,211,238,0.12),transparent_30%),linear-gradient(180deg,rgba(11,14,23,0.96),rgba(8,11,17,0.96))]">
        <div className={`${sectionShellClass} p-4 sm:p-5 mb-6`}>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="text-[11px] font-mono text-cyan-400 font-bold uppercase tracking-widest flex items-center gap-1.5">
                <BookOpen className="w-4 h-4 text-cyan-400" />
                <span>Engineering Guides &amp; Deep Dives</span>
              </div>
              <h2 className="text-lg sm:text-2xl font-bold text-white tracking-tight mt-0.5">
                Engineering Articles &amp; Protection Guides
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                5 In-depth technical articles with math, standards formulas, and interactive lab integration.
              </p>
            </div>

          </div>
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

      {/* 9. FOOTER */}
      <Footer />
    </div>
  );
}

