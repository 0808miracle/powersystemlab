import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  BookOpen, 
  X, 
  Search, 
  FileText, 
  Building2, 
  Sparkles, 
  Layers, 
  ChevronRight,
  ExternalLink,
  ShieldCheck,
  Zap,
  Tag
} from 'lucide-react';
import { useGlossaryStore } from '../../store/useGlossaryStore.js';
import GLOSSARY_DATA from '../../data/glossary.json';

export default function GlossaryBottomSheet() {
  const isOpen = useGlossaryStore((s) => s.isOpen);
  const activeTermKey = useGlossaryStore((s) => s.activeTermKey);
  const closeGlossary = useGlossaryStore((s) => s.closeGlossary);
  const selectTerm = useGlossaryStore((s) => s.selectTerm);

  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');

  if (!isOpen) return null;

  const currentTerm = GLOSSARY_DATA[activeTermKey] || GLOSSARY_DATA['In'];

  const allKeys = Object.keys(GLOSSARY_DATA);
  const categories = ['All', 'Ratings', 'MCCB', 'MCB', 'Relays', 'Fuses', 'RCD', 'Short Circuit', 'Selectivity', 'Physics', 'Transformer', 'Motor', 'Arc Flash', 'Load Flow'];

  const filteredKeys = allKeys.filter((key) => {
    const item = GLOSSARY_DATA[key];
    const matchesSearch = 
      key.toLowerCase().includes(search.toLowerCase()) ||
      item.term.toLowerCase().includes(search.toLowerCase()) ||
      item.plainEnglish.toLowerCase().includes(search.toLowerCase()) ||
      (item.iecRef && item.iecRef.toLowerCase().includes(search.toLowerCase()));
    const matchesCategory = selectedCategory === 'All' || item.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div 
      className="fixed inset-0 z-50 flex flex-col justify-end sm:justify-center items-center bg-black/80 backdrop-blur-sm p-0 sm:p-4"
      onClick={closeGlossary}
    >
      <motion.div 
        initial={{ y: '100%', opacity: 0.5 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: '100%', opacity: 0 }}
        transition={{ type: 'spring', damping: 28, stiffness: 320 }}
        className="w-full max-w-2xl bg-[#0E1322] border-t sm:border border-[#263554] sm:rounded-3xl rounded-t-3xl shadow-2xl overflow-hidden max-h-[90vh] sm:max-h-[85vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Mobile Drag Bar */}
        <div className="w-12 h-1.5 bg-[#2B3B5C] rounded-full mx-auto mt-3 mb-1 sm:hidden shrink-0" />

        {/* Top Header */}
        <div className="p-4 sm:p-5 bg-[#13192B] border-b border-[#1E2B46] flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-blue-500/10 border border-blue-500/30 flex items-center justify-center text-blue-400 shrink-0">
              <BookOpen className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm sm:text-base font-bold text-white leading-tight flex items-center gap-2">
                <span>Power Systems Glossary</span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-blue-500/20 text-blue-300 border border-blue-500/40">
                  50 Standards Terms
                </span>
              </h3>
              <p className="text-[11px] text-slate-400 font-sans">
                IEEE &bull; IEC Technical Terms, Formulae & Industrial Examples
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={closeGlossary}
            className="w-8 h-8 rounded-xl bg-[#1C263D] hover:bg-[#283552] text-slate-400 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Search & Category Filter Pills */}
        <div className="p-3 sm:px-5 bg-[#101626] border-b border-[#1C273F] shrink-0 space-y-2">
          {/* Search Input */}
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search 50 terms (e.g. In, Icu, PSM, TDS, CTI, Dyn11, RCD)..."
              className="w-full pl-9 pr-4 py-2 rounded-xl bg-[#090D18] border border-[#23304E] text-xs text-white placeholder-slate-500 focus:outline-none focus:border-blue-400 font-sans"
            />
            {search && (
              <button
                onClick={() => setSearch('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white text-xs"
              >
                Clear
              </button>
            )}
          </div>

          {/* Category Filter Pills (Scrollable) */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-2.5 py-1 rounded-lg text-[10px] font-mono font-bold shrink-0 transition-colors cursor-pointer ${
                  selectedCategory === cat
                    ? 'bg-blue-600 text-white'
                    : 'bg-[#182136] text-slate-400 hover:text-slate-200 border border-[#243352]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Main Content Area: Split List & Active Term Inspector */}
        <div className="flex-1 overflow-hidden grid grid-cols-1 md:grid-cols-12">
          
          {/* Left / Top Term Selector Pills */}
          <div className="md:col-span-4 border-b md:border-b-0 md:border-r border-[#1C273F] p-2 sm:p-3 overflow-y-auto max-h-[140px] md:max-h-full bg-[#0C111E] space-y-1">
            <div className="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-500 px-2 py-1">
              Select Term ({filteredKeys.length})
            </div>
            <div className="grid grid-cols-2 md:grid-cols-1 gap-1">
              {filteredKeys.map((key) => {
                const item = GLOSSARY_DATA[key];
                const isSelected = activeTermKey === key;
                return (
                  <button
                    key={key}
                    onClick={() => selectTerm(key)}
                    className={`w-full p-2 rounded-xl text-left flex items-center justify-between transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-blue-600 text-white font-bold shadow-md'
                        : 'bg-[#121829] hover:bg-[#19223A] text-slate-300 border border-[#1E2942]'
                    }`}
                  >
                    <div className="truncate pr-1">
                      <span className="font-mono text-xs block">{key}</span>
                      <span className={`text-[10px] truncate block ${isSelected ? 'text-blue-100' : 'text-slate-400'}`}>
                        {item.category}
                      </span>
                    </div>
                    {isSelected && <ChevronRight className="w-3.5 h-3.5 shrink-0" />}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right / Main Term Details View */}
          <div className="md:col-span-8 p-4 sm:p-6 overflow-y-auto space-y-3.5 bg-[#0E1322]">
            {currentTerm ? (
              <div className="space-y-3.5">
                {/* Title & Category Badge */}
                <div className="flex items-start justify-between gap-2 pb-2 border-b border-[#1E2B46]">
                  <div>
                    <h4 className="text-base sm:text-lg font-black text-white font-sans">
                      {currentTerm.term}
                    </h4>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-blue-500/10 text-blue-300 border border-blue-500/30 font-semibold mt-1 inline-block">
                      Category: {currentTerm.category}
                    </span>
                  </div>
                </div>

                {/* 1. Plain English 2-Line Explanation */}
                <div className="p-3.5 rounded-2xl bg-[#13192B] border border-[#222E4A] space-y-1">
                  <div className="flex items-center gap-1.5 text-[11px] font-mono font-bold uppercase tracking-wider text-blue-400">
                    <Zap className="w-3.5 h-3.5" />
                    <span>Plain English Explanation</span>
                  </div>
                  <p className="text-xs sm:text-sm text-slate-200 leading-relaxed font-sans">
                    {currentTerm.plainEnglish}
                  </p>
                </div>

                {/* 2. IEC Standard Reference */}
                <div className="p-3.5 rounded-2xl bg-[#111A2E] border border-blue-500/30 flex items-start gap-2.5">
                  <FileText className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" />
                  <div className="text-xs space-y-0.5">
                    <span className="text-[10px] font-mono font-bold uppercase text-blue-300 block">
                      IEC / IEEE Reference
                    </span>
                    <span className="font-mono font-bold text-white text-xs">
                      {currentTerm.iecRef}
                    </span>
                  </div>
                </div>

                {/* 3. Real World Application Example */}
                <div className="p-3.5 rounded-2xl bg-emerald-950/30 border border-emerald-500/40 flex items-start gap-2.5">
                  <Building2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <div className="text-xs text-emerald-200 space-y-0.5">
                    <strong className="text-emerald-300 text-[11px] font-mono uppercase block">
                      Real-World Application Example
                    </strong>
                    <p className="text-xs text-emerald-100 font-sans leading-relaxed">
                      {currentTerm.realExample}
                    </p>
                  </div>
                </div>

                {/* 4. Formula / Mathematical Equation */}
                {currentTerm.formula && (
                  <div className="p-3.5 rounded-2xl bg-purple-950/30 border border-purple-500/40 space-y-1">
                    <div className="flex items-center gap-1.5 text-[10px] font-mono font-bold uppercase tracking-wider text-purple-300">
                      <Sparkles className="w-3.5 h-3.5 text-purple-400" />
                      <span>Mathematical Formula / Constraint</span>
                    </div>
                    <div className="p-2 rounded-xl bg-black/40 border border-purple-500/20 font-mono text-xs text-purple-200 overflow-x-auto">
                      {currentTerm.formula}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="text-center py-8 text-slate-400 text-xs">
                Select a term on the left to inspect its definition.
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="p-3 bg-[#13192B] border-t border-[#1F2B44] flex items-center justify-between shrink-0">
          <span className="text-[11px] font-mono text-slate-400 hidden sm:inline">
            Tap any highlighted term across labs to open this reference.
          </span>
          <button
            type="button"
            onClick={closeGlossary}
            className="w-full sm:w-auto px-5 py-2 bg-[#1C263D] hover:bg-[#283552] text-slate-200 hover:text-white text-xs font-bold rounded-xl transition-all cursor-pointer"
          >
            Close Reference
          </button>
        </div>
      </motion.div>
    </div>
  );
}
