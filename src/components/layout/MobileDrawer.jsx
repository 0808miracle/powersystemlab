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
  ChevronRight
} from 'lucide-react';
import { LABS_CONFIG, LAB_TIERS, getGroupedLabs } from '../../config/labs.config.js';
import { useLabStore } from '../../store/useLabStore.js';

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
              <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-blue-600 to-purple-600 flex items-center justify-center shadow-md">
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
              className="p-2 rounded-xl bg-[#1C2234] hover:bg-slate-800 text-slate-400 hover:text-white cursor-pointer min-w-[44px] min-h-[44px] flex items-center justify-center"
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
              className="p-2.5 rounded-xl bg-[#141824] hover:bg-[#1B2132] border border-[#232B40] text-slate-200 flex items-center gap-2 font-bold min-h-[44px] cursor-pointer"
            >
              <Home className="w-4 h-4 text-blue-400" />
              <span>Home</span>
            </button>
            <button
              type="button"
              onClick={() => { onSelectLab('standards'); onClose(); }}
              className="p-2.5 rounded-xl bg-[#141824] hover:bg-[#1B2132] border border-[#232B40] text-slate-200 flex items-center gap-2 font-bold min-h-[44px] cursor-pointer"
            >
              <BookOpen className="w-4 h-4 text-emerald-400" />
              <span>Standards</span>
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
                      const isCurrent = currentLab === lab.id || currentLab === `${lab.id}_lab`;
                      const isDone = completedLabs.includes(lab.id);
                      return (
                        <button
                          key={lab.id}
                          type="button"
                          onClick={() => {
                            onSelectLab(lab.id);
                            onClose();
                          }}
                          className={`w-full min-h-[48px] px-3 py-2.5 rounded-xl border text-left flex items-center justify-between transition-all cursor-pointer ${
                            isCurrent
                              ? 'bg-[#1C2336] border-blue-500/80 text-white ring-1 ring-blue-500/40 shadow-lg'
                              : 'bg-[#12151E] border-[#1E2538] hover:bg-[#181D2C] text-slate-300'
                          }`}
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <span className={`w-2.5 h-2.5 rounded-full shrink-0 ${lab.dotColor}`} />
                            <div className="min-w-0">
                              <span className="text-xs font-mono font-bold text-slate-100 block truncate">
                                {lab.num} {lab.name}
                              </span>
                              <span className="text-[9.5px] font-sans text-slate-400 block truncate">
                                {lab.description}
                              </span>
                            </div>
                          </div>

                          <div className="flex items-center gap-1.5 shrink-0 font-mono text-[10px]">
                            {isDone && (
                              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                            )}
                            {isCurrent && (
                              <span className="px-2 py-0.5 rounded bg-blue-950 text-blue-300 border border-blue-800 font-bold text-[9px]">
                                Active
                              </span>
                            )}
                            <ChevronRight className="w-4 h-4 text-slate-500" />
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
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
