/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  X, 
  Home, 
  Zap, 
  CheckCircle2, 
  Sparkles,
  BookOpen,
  Award,
  Layers,
  ChevronRight,
  ShieldCheck,
  Cpu,
  ShieldAlert,
  Cable,
  Sliders,
  Gauge,
  Activity,
  Radio,
  Network,
  Flame,
  ExternalLink
} from 'lucide-react';
import { LABS_CONFIG, LAB_TIERS, getGroupedLabs } from '../../config/labs.config.js';
import { useLabStore } from '../../store/useLabStore.js';

const LAB_ICON_MAP = {
  fuse: ShieldCheck,
  mcb: Cpu,
  rcd: ShieldAlert,
  cable: Cable,
  mccb: Sliders,
  motor: Gauge,
  selectivity: Layers,
  acb: Zap,
  'short-circuit': Zap,
  'load-flow': Activity,
  relay: Radio,
  transformer: Network,
  'arc-flash': Flame,
};

export default function MobileDrawer({ isOpen, onClose, currentLab, onSelectLab }) {
  const completedLabs = useLabStore((s) => s.completedLabs) || [];
  const groupedLabs = getGroupedLabs();

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex justify-end">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-black/80 backdrop-blur-sm cursor-pointer"
        />

        {/* Drawer Content */}
        <motion.aside
          initial={{ x: '100%' }}
          animate={{ x: 0 }}
          exit={{ x: '100%' }}
          transition={{ type: 'spring', damping: 25, stiffness: 280 }}
          className="relative w-full max-w-sm bg-[#0B0E17] border-l border-[#1E2538] flex flex-col h-full z-10 select-none shadow-2xl"
        >
          {/* Header */}
          <div className="p-4 bg-[#121622] border-b border-[#1E2538] flex items-center justify-between shrink-0">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-linear-to-tr from-blue-600 to-purple-600 flex items-center justify-center shadow-md">
                <Zap className="w-4 h-4 text-white" />
              </div>
              <div>
                <h2 className="text-sm font-bold text-slate-100 font-sans">
                  Power Systems Lab
                </h2>
                <span className="text-[10px] font-mono text-slate-400">
                  {completedLabs.length}/{LABS_CONFIG.length} Labs Completed
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-xl bg-[#1C2234] hover:bg-slate-800 text-slate-400 hover:text-white cursor-pointer min-w-[44px] min-h-11 flex items-center justify-center"
              aria-label="Close menu"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Quick Page Links */}
          <div className="p-3 bg-[#0d1017] border-b border-[#1E2538] grid grid-cols-2 gap-2 text-xs font-mono shrink-0">
            <button
              type="button"
              onClick={() => { onSelectLab('home'); onClose(); }}
              className="p-2.5 rounded-xl bg-[#141824] hover:bg-[#1B2132] border border-[#232B40] text-slate-200 flex items-center gap-2 font-bold min-h-11 cursor-pointer"
            >
              <Home className="w-4 h-4 text-cyan-400" />
              <span>Home</span>
            </button>
            <button
              type="button"
              onClick={() => { onSelectLab('standards'); onClose(); }}
              className="p-2.5 rounded-xl bg-[#141824] hover:bg-[#1B2132] border border-[#232B40] text-slate-200 flex items-center gap-2 font-bold min-h-11 cursor-pointer"
            >
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span>Standards</span>
            </button>
            <button
              type="button"
              onClick={() => { onSelectLab('templates'); onClose(); }}
              className="p-2.5 rounded-xl bg-[#141824] hover:bg-[#1B2132] border border-[#232B40] text-slate-200 flex items-center gap-2 font-bold min-h-11 cursor-pointer"
            >
              <Layers className="w-4 h-4 text-purple-400" />
              <span>SLD Guides</span>
            </button>
            <button
              type="button"
              onClick={() => { onSelectLab('certificates'); onClose(); }}
              className="p-2.5 rounded-xl bg-[#141824] hover:bg-[#1B2132] border border-[#232B40] text-slate-200 flex items-center gap-2 font-bold min-h-11 cursor-pointer"
            >
              <Award className="w-4 h-4 text-amber-400" />
              <span>Certificates</span>
            </button>
          </div>

          {/* Grouped Learning Ladder List (48px Touch Rows) */}
          <div className="flex-1 overflow-y-auto p-3 space-y-4">
            {Object.entries(groupedLabs).map(([tierKey, labs]) => {
              const tier = LAB_TIERS[tierKey];
              return (
                <div key={tierKey} className="space-y-2">
                  <div className="flex items-center justify-between text-[10px] font-mono font-bold uppercase tracking-wider text-slate-400 px-1">
                    <span>{tier.title}</span>
                  </div>

                  <div className="space-y-1">
                    {labs.map((lab) => {
                      const normalizedCurrent = currentLab?.replace('_lab', '').replace('shortcircuit', 'short-circuit').replace('loadflow', 'load-flow').replace('arcflash', 'arc-flash');
                      const isCurrent = normalizedCurrent === lab.id;
                      const isDone = completedLabs.includes(lab.id);
                      const LabIcon = LAB_ICON_MAP[lab.id] || Zap;
                      return (
                        <button
                          key={lab.id}
                          type="button"
                          onClick={() => {
                            onSelectLab(lab.id);
                            onClose();
                          }}
                          className={`w-full min-h-12 px-3 py-2.5 rounded-xl border text-left flex items-center justify-between transition-all cursor-pointer ${
                            isCurrent
                              ? 'bg-[#1C2336] border-cyan-500/80 text-white ring-1 ring-cyan-500/40 shadow-lg'
                              : 'bg-[#12151E] border-[#1E2538] hover:bg-[#181D2C] text-slate-300'
                          }`}
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <span
                              className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0 border border-white/[0.08]"
                              style={{ backgroundColor: `${lab.color}18`, color: lab.color }}
                            >
                              <LabIcon className="w-3.5 h-3.5" />
                            </span>
                            <div className="min-w-0">
                              <div className="text-xs font-mono font-bold truncate">
                                {lab.num} {lab.name}
                              </div>
                              <div className="text-[10px] font-mono text-slate-400 truncate">
                                {lab.standard || lab.description}
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center gap-1.5 shrink-0">
                            {isDone && (
                              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                            )}
                            {isCurrent && (
                              <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-cyan-950 text-cyan-300 border border-cyan-800 font-bold">
                                Active
                              </span>
                            )}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}

            {/* LiveSimulators Ecosystem Links */}
            <div className="pt-2 border-t border-[#1E2538] space-y-1.5">
              <div className="text-[10px] font-mono font-bold uppercase tracking-wider text-cyan-400 px-1">
                All LiveSimulators Suites
              </div>
              <div className="grid grid-cols-1 gap-1.5">
                {[
                  { name: 'LiveSimulators Platform', url: 'https://livesimulators.com/', tag: '52+ Simulators' },
                  { name: 'Power Electronics Lab', url: 'https://livesimulators.com/lab/power-electronics-lab/', tag: '8 Modules' },
                  { name: 'SafeOps UPS Lab', url: 'https://livesimulators.com/lab/safeops-ups/', tag: 'IEEE 1100' },
                  { name: 'ElectroLive Safety Lab', url: 'https://livesimulators.com/lab/electrolive-electrical-safety/', tag: 'NFPA 70E' },
                  { name: 'Mechanical Digital Twins', url: 'https://mech.livesimulators.com/', tag: '12 Modules' },
                ].map((suite) => (
                  <a
                    key={suite.name}
                    href={suite.url}
                    target="_top"
                    rel="noopener noreferrer"
                    className="px-3 py-2 rounded-xl bg-[#12151E] hover:bg-[#181D2C] border border-[#1E2538] flex items-center justify-between text-xs transition-colors"
                  >
                    <span className="font-semibold text-slate-200">{suite.name}</span>
                    <span className="inline-flex items-center gap-1 text-[10px] font-mono text-cyan-400">
                      {suite.tag}
                      <ExternalLink className="w-3 h-3" />
                    </span>
                  </a>
                ))}
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="p-3 bg-[#090C13] border-t border-[#1E2538] text-[10px] font-mono text-center text-slate-500 shrink-0">
            Engineered &amp; Created by Anil Sharma
          </div>
        </motion.aside>
      </div>
    </AnimatePresence>
  );
}

