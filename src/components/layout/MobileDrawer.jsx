import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  X, 
  Shield, 
  ShieldCheck,
  Cpu, 
  Layers, 
  Home, 
  Zap, 
  ExternalLink, 
  ChevronRight,
  Activity,
  CheckCircle2,
  Sparkles,
  Sliders,
  Clock,
  Flame,
  Award
} from 'lucide-react';
import { useLabStore } from '../../store/useLabStore.js';
import { useMcbStore } from '../../store/useMcbStore.js';
import { useMccbStore } from '../../store/useMccbStore.js';
import { useAcbStore } from '../../store/useAcbStore.js';
import { useRelayStore } from '../../store/useRelayStore.js';
import { useRcdStore } from '../../store/useRcdStore.js';
import { useSelectivityStore } from '../../store/useSelectivityStore.js';

export default function MobileDrawer({ isOpen, onClose, currentLab, onSelectLab }) {
  const fuseState = useLabStore((s) => s.fuseState);
  const mcbState = useMcbStore((s) => s.mcbState);
  const mccbState = useMccbStore((s) => s.mccbState);
  const acbState = useAcbStore((s) => s.acbState);
  const relayState = useRelayStore((s) => s.relayState);
  const rcdState = useRcdStore((s) => s.rcdState);
  const isSelective = useSelectivityStore((s) => s.isSelective);

  const labs = [
    {
      id: 'home',
      path: '/',
      name: 'Home Dashboard',
      description: 'Lab overview & engineering tools suite',
      icon: Home,
      color: 'from-slate-600 to-slate-800',
      badge: 'Overview',
      badgeColor: 'text-slate-400 bg-slate-800/80 border-slate-700'
    },
    {
      id: 'blog',
      path: '/blog',
      name: 'Engineering Articles & Blog',
      description: '5 Deep-dive protection guides (Fuse vs MCB, B/C/D curves, 0.3s selectivity, Arc flash, Transformer inrush)',
      icon: Layers,
      color: 'from-blue-600 to-cyan-800',
      badge: '5 GUIDES',
      badgeColor: 'text-cyan-300 bg-cyan-950/80 border-cyan-800'
    },
    {
      id: 'standards',
      path: '/standards',
      name: 'Standards & ETAP Benchmarks',
      description: 'IEC 60269, IEC 60898, IEC 60947, IEC 60255, IEEE 1584 validation specifications',
      icon: ShieldCheck,
      color: 'from-emerald-600 to-teal-800',
      badge: 'IEC/IEEE',
      badgeColor: 'text-emerald-300 bg-emerald-950/80 border-emerald-800'
    },
    {
      id: 'certificates',
      path: '/certificates',
      name: 'Certificates & Exams',
      description: 'View & download earned IEEE/IEC certificates',
      icon: Award,
      color: 'from-amber-600 to-yellow-700',
      badge: 'CREDENTIALS',
      badgeColor: 'text-amber-300 bg-amber-950/80 border-amber-800'
    },
    {
      id: 'templates',
      path: '/templates',
      name: 'SLD Templates (Contractor)',
      description: '4 Pre-built SLDs (2BHK, Factory, Solar, Data Center) with WhatsApp share',
      icon: Layers,
      color: 'from-purple-600 to-indigo-800',
      badge: '4 PRESETS',
      badgeColor: 'text-purple-300 bg-purple-950/80 border-purple-800'
    },
    {
      id: 'arcflash',
      path: '/lab/arcflash',
      name: 'Arc Flash Lab',
      description: 'IEEE 1584 208-600V, 1-50kA, t 0.1-1s, D 450mm, PPE Cat 1-4 & Boundary',
      icon: Flame,
      color: 'from-red-600 to-amber-700',
      badge: 'IEEE 1584',
      badgeColor: 'text-red-400 bg-red-950/80 border-red-800'
    },
    {
      id: 'transformer',
      path: '/lab/transformer',
      name: 'Transformer Lab',
      description: '0.1-2.5MVA, %Z 4-6%, Dyn11, 8-12x inrush 2nd harmonic, Buchholz & 87T zone',
      icon: Zap,
      color: 'from-amber-600 to-indigo-700',
      badge: 'IEC 60076',
      badgeColor: 'text-amber-400 bg-amber-950/80 border-amber-800'
    },
    {
      id: 'motor',
      path: '/lab/motor',
      name: 'Motor Starting Lab',
      description: '5-200kW, DOL 6-8x inrush, Star-Delta 2-step, Soft-Starter & VFD 1.1x In',
      icon: Zap,
      color: 'from-amber-600 to-rose-700',
      badge: 'IEC 60034',
      badgeColor: 'text-amber-400 bg-amber-950/80 border-amber-800'
    },
    {
      id: 'shortcircuit',
      path: '/lab/shortcircuit',
      name: 'Short-Circuit Lab',
      description: 'IEC 60909 Ssc 100-1000MVA, X/R, Ik\'\', Ip, κ & Ith',
      icon: Zap,
      color: 'from-amber-600 to-rose-800',
      badge: 'IEC 60909',
      badgeColor: 'text-amber-400 bg-amber-950/80 border-amber-800'
    },
    {
      id: 'loadflow',
      path: '/lab/loadflow',
      name: 'Load Flow Lab',
      description: '2-Bus AC power flow, voltage collapse & line loading %',
      icon: Activity,
      color: 'from-indigo-600 to-cyan-800',
      badge: 'ACTIVE',
      badgeColor: 'text-cyan-400 bg-cyan-950/80 border-cyan-800'
    },
    {
      id: 'fuse',
      path: '/lab/fuse',
      name: 'Fuse Lab',
      description: 'IEC 60269 gG / aM / aR / gS curves & arc physics',
      icon: Shield,
      color: 'from-emerald-600 to-teal-800',
      badge: fuseState === 'CLEARED' ? 'BLOWN' : 'ACTIVE',
      badgeColor: fuseState === 'CLEARED' ? 'text-amber-300 bg-amber-950/80 border-amber-800' : 'text-emerald-400 bg-emerald-950/80 border-emerald-800'
    },
    {
      id: 'mcb',
      path: '/lab/mcb',
      name: 'MCB Lab',
      description: 'IEC 60898 B / C / D magnetic & thermal trip',
      icon: Cpu,
      color: 'from-blue-600 to-indigo-800',
      badge: mcbState === 'TRIPPED' ? 'TRIPPED' : 'CLOSED',
      badgeColor: mcbState === 'TRIPPED' ? 'text-red-400 bg-red-950/80 border-red-800' : 'text-blue-400 bg-blue-950/80 border-blue-800'
    },
    {
      id: 'mccb',
      path: '/lab/mccb',
      name: 'MCCB Lab',
      description: 'IEC 60947-2 Electronic LSI dials & TMD trip units',
      icon: Sliders,
      color: 'from-teal-600 to-emerald-800',
      badge: mccbState === 'TRIPPED' ? 'TRIPPED' : 'CLOSED',
      badgeColor: mccbState === 'TRIPPED' ? 'text-red-400 bg-red-950/80 border-red-800' : 'text-teal-400 bg-teal-950/80 border-teal-800'
    },
    {
      id: 'acb',
      path: '/lab/acb',
      name: 'ACB Lab (Cat B)',
      description: 'IEC 60947-2 Incomers: Icw 50kA (1s/3s), Drawout & UV coil',
      icon: Zap,
      color: 'from-blue-600 to-cyan-800',
      badge: acbState === 'TRIPPED' ? 'TRIPPED' : 'CLOSED',
      badgeColor: acbState === 'TRIPPED' ? 'text-red-400 bg-red-950/80 border-red-800' : 'text-cyan-400 bg-cyan-950/80 border-cyan-800'
    },
    {
      id: 'relay',
      path: '/lab/relay',
      name: 'Relay Lab (ANSI 51)',
      description: 'IEC 60255 & IEEE IDMT curves, CT ratio & TMS dials',
      icon: Clock,
      color: 'from-indigo-600 to-purple-800',
      badge: relayState === 'TRIPPED' ? 'TRIPPED' : relayState === 'PICKUP' ? 'TIMING' : 'ARMED',
      badgeColor: relayState === 'TRIPPED' ? 'text-red-400 bg-red-950/80 border-red-800' : relayState === 'PICKUP' ? 'text-amber-400 bg-amber-950/80 border-amber-800' : 'text-indigo-400 bg-indigo-950/80 border-indigo-800'
    },
    {
      id: 'cable',
      path: '/lab/cable',
      name: 'Cable Sizing Lab',
      description: 'IEC 60364-5-52 Iz capacity & %Vd drop vs length (3% limit)',
      icon: Zap,
      color: 'from-blue-600 to-emerald-700',
      badge: 'IEC 60364',
      badgeColor: 'text-cyan-400 bg-blue-950/80 border-blue-800'
    },
    {
      id: 'rcd',
      path: '/lab/rcd',
      name: 'RCD / RCCB Lab',
      description: 'IEC 61008 / 62423 Type AC/A/F/B, Core Balance CT, 30mA trip & human body shock',
      icon: Zap,
      color: 'from-emerald-600 to-teal-800',
      badge: rcdState === 'TRIPPED' || rcdState === 'TEST_TRIP' ? 'TRIPPED' : 'ARMED',
      badgeColor: rcdState === 'TRIPPED' || rcdState === 'TEST_TRIP' ? 'text-red-400 bg-red-950/80 border-red-800' : 'text-emerald-400 bg-emerald-950/80 border-emerald-800'
    },
    {
      id: 'selectivity',
      path: '/lab/selectivity',
      name: 'Series Selectivity',
      description: 'IEC 60947/60269 Cascaded grading & CTI checks',
      icon: Layers,
      color: 'from-amber-600 to-orange-800',
      badge: isSelective ? 'COORDINATED' : 'MISCOORDINATED',
      badgeColor: isSelective ? 'text-emerald-400 bg-emerald-950/80 border-emerald-800' : 'text-rose-400 bg-rose-950/80 border-rose-800'
    }
  ];

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 transition-opacity"
          />

          {/* Slide-out Drawer Panel from Left */}
          <motion.div
            initial={{ x: '-100%' }}
            animate={{ x: 0 }}
            exit={{ x: '-100%' }}
            transition={{ type: 'spring', damping: 28, stiffness: 300 }}
            className="fixed top-0 bottom-0 left-0 z-50 w-[84vw] max-w-[340px] bg-[#0E111A] border-r border-[#1E2538] shadow-2xl flex flex-col justify-between select-none"
          >
            {/* Header */}
            <div className="p-4 border-b border-[#1E2538]">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-[#5B8DEF] to-indigo-600 flex items-center justify-center shadow-lg shadow-blue-950/50">
                    <Zap className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <h2 className="text-sm font-black text-white tracking-wide uppercase">
                      Power Labs
                    </h2>
                    <span className="text-[10px] font-mono text-slate-400">
                      Electrical Sim Suite
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={onClose}
                  className="p-2 rounded-xl bg-[#181D2C] text-slate-400 hover:text-white border border-[#2B354F] cursor-pointer min-h-[44px] min-w-[44px] flex items-center justify-center"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Labs Navigation List */}
            <div className="flex-1 overflow-y-auto p-3 space-y-2.5">
              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 px-2 pt-1">
                Virtual Laboratories
              </div>

              {labs.map((lab) => {
                const isActive = currentLab === lab.id || 
                                 currentLab === `${lab.id}_lab` || 
                                 (lab.id === 'home' && currentLab === 'home');
                const Icon = lab.icon;

                return (
                  <button
                    key={lab.id}
                    type="button"
                    onClick={() => {
                      onSelectLab?.(lab.id);
                      onClose?.();
                    }}
                    className={`w-full p-3 rounded-2xl border text-left flex items-center justify-between transition-all cursor-pointer min-h-[64px] ${
                      isActive
                        ? 'bg-gradient-to-r from-[#18233C] to-[#141C30] border-[#5B8DEF] ring-1 ring-[#5B8DEF]/60 shadow-lg'
                        : 'bg-[#131622] border-[#1E2538] hover:border-slate-600 text-slate-300'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className={`w-10 h-10 rounded-xl bg-gradient-to-tr ${lab.color} flex items-center justify-center text-white shrink-0 shadow-md`}>
                        <Icon className="w-5 h-5" />
                      </div>
                      <div className="overflow-hidden">
                        <div className="flex items-center gap-1.5">
                          <span className="font-bold text-xs sm:text-sm text-slate-100 truncate">
                            {lab.name}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-400 truncate mt-0.5 max-w-[170px]">
                          {lab.description}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-col items-end gap-1 shrink-0 ml-1">
                      <span className={`text-[9px] font-mono font-bold px-1.5 py-0.5 rounded border ${lab.badgeColor}`}>
                        {lab.badge}
                      </span>
                      <ChevronRight className="w-4 h-4 text-slate-500" />
                    </div>
                  </button>
                );
              })}

              {/* Quick Standards Reference Box */}
              <div 
                onClick={() => {
                  onSelectLab('standards');
                  onClose();
                }}
                className="p-3 mt-4 rounded-2xl bg-[#090B10] border border-[#1E2538] hover:border-blue-500/50 space-y-2 cursor-pointer transition-all active:scale-[0.98]"
              >
                <div className="flex items-center justify-between text-xs font-bold text-slate-300">
                  <div className="flex items-center gap-1.5">
                    <ShieldCheck className="w-3.5 h-3.5 text-blue-400" />
                    <span>IEC &amp; IEEE Standards</span>
                  </div>
                  <span className="text-[10px] text-[#5B8DEF] font-mono flex items-center gap-0.5">
                    <span>View All</span>
                    <ChevronRight className="w-3 h-3" />
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-1 text-[10px] font-mono text-slate-400">
                  <div className="bg-[#12151E] p-1.5 rounded border border-[#1E2538]">IEC 60269 Fuse</div>
                  <div className="bg-[#12151E] p-1.5 rounded border border-[#1E2538]">IEC 60898 MCB</div>
                  <div className="bg-[#12151E] p-1.5 rounded border border-[#1E2538]">IEC 60947 MCCB</div>
                  <div className="bg-[#12151E] p-1.5 rounded border border-[#1E2538]">IEEE 1584 Arc</div>
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="p-3 border-t border-[#1E2538] bg-[#0A0D14] flex flex-col gap-1 text-xs text-slate-400 font-mono">
              <div className="flex items-center justify-between text-[11px]">
                <span className="text-slate-300 font-bold">Created by Anil Sharma</span>
                <a href="mailto:0808miracle@gmail.com" className="text-cyan-400 hover:underline">0808miracle@gmail.com</a>
              </div>
              <div className="flex items-center justify-between text-[10px] text-slate-500 pt-0.5 border-t border-[#161B29]">
                <span>v2.4 • Touch-Engine</span>
                <span className="text-emerald-400 font-bold flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
                  Live 60 FPS
                </span>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
