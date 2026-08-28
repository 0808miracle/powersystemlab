import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  HelpCircle, 
  BookOpen, 
  X, 
  ShieldCheck, 
  CheckCircle2, 
  FileText, 
  Building2, 
  Zap,
  ChevronDown
} from 'lucide-react';
import { IEC_EXPLANATIONS } from '../../data/iecExplanations.js';

export function WhyButton({ topicKey, className = '', label }) {
  const [isOpen, setIsOpen] = useState(false);
  const data = IEC_EXPLANATIONS[topicKey];

  if (!data) return null;

  return (
    <>
      <button
        type="button"
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          setIsOpen(true);
        }}
        className={`inline-flex items-center justify-center w-5 h-5 rounded-full bg-[#182138] hover:bg-[#5B8DEF]/30 text-blue-300 hover:text-white border border-[#2B3A5E] hover:border-[#5B8DEF] transition-all cursor-pointer active:scale-90 text-[11px] font-bold shadow-sm shrink-0 ${className}`}
        title={`Why? Tap to view plain English explanation, IEC reference, and real-world example for ${data.title || label}`}
        aria-label={`IEC Standard Explanation for ${data.title || label}`}
      >
        ?
      </button>

      {/* BottomSheet Modal on Mobile & Responsive Dialog on Desktop */}
      <AnimatePresence>
        {isOpen && (
          <div 
            className="fixed inset-0 z-50 flex flex-col justify-end sm:justify-center items-center bg-black/80 backdrop-blur-sm p-0 sm:p-4"
            onClick={() => setIsOpen(false)}
          >
            <motion.div 
              initial={{ y: '100%', opacity: 0.5 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: '100%', opacity: 0 }}
              transition={{ type: 'spring', damping: 28, stiffness: 320 }}
              className="w-full max-w-lg bg-[#0E1322] border-t sm:border border-[#263554] sm:rounded-3xl rounded-t-3xl shadow-2xl overflow-hidden max-h-[85vh] flex flex-col"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Drag Pill for Mobile */}
              <div className="w-12 h-1.5 bg-[#2B3B5C] rounded-full mx-auto mt-3 mb-1 sm:hidden" />

              {/* Header */}
              <div className="p-4 sm:p-5 pb-3 border-b border-[#1E2B46] flex items-center justify-between shrink-0 bg-[#13192B]">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-blue-500/10 border border-blue-500/30 flex items-center justify-center text-blue-400 shrink-0">
                    <BookOpen className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-sm sm:text-base font-bold text-white font-sans leading-tight">
                      {data.title}
                    </h3>
                    <div className="text-[11px] font-mono font-bold text-blue-400 mt-0.5">
                      {data.iecRef || data.standard}
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  className="w-8 h-8 rounded-xl bg-[#1C263D] hover:bg-[#283552] text-slate-400 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Body */}
              <div className="p-4 sm:p-6 overflow-y-auto space-y-3.5 text-slate-200">
                
                {/* 1. 2-Line Plain English Explanation */}
                <div className="p-3.5 rounded-2xl bg-[#13192B] border border-[#222E4A] space-y-1">
                  <div className="flex items-center gap-1.5 text-[11px] font-mono font-bold uppercase tracking-wider text-blue-400">
                    <Zap className="w-3.5 h-3.5" />
                    <span>Plain English Explanation</span>
                  </div>
                  <p className="text-xs sm:text-sm text-slate-200 leading-relaxed font-sans">
                    {data.plainEnglish || data.explanation}
                  </p>
                </div>

                {/* 2. IEC Reference Callout */}
                <div className="p-3.5 rounded-2xl bg-[#111A2E] border border-blue-500/30 flex items-start gap-2.5">
                  <FileText className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" />
                  <div className="text-xs space-y-0.5">
                    <span className="text-[10px] font-mono font-bold uppercase text-blue-300 block">
                      Standard Reference
                    </span>
                    <span className="font-mono font-bold text-white text-xs">
                      {data.iecRef || data.standard}
                    </span>
                  </div>
                </div>

                {/* 3. Concrete Real-World Example */}
                <div className="p-3.5 rounded-2xl bg-emerald-950/30 border border-emerald-500/40 flex items-start gap-2.5">
                  <Building2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <div className="text-xs text-emerald-200 space-y-0.5">
                    <strong className="text-emerald-300 text-[11px] font-mono uppercase block">
                      Real-World Application Example
                    </strong>
                    <p className="text-xs text-emerald-100 font-sans leading-relaxed">
                      {data.realExample || data.rule}
                    </p>
                  </div>
                </div>

                {/* Optional Engineering Rule if present */}
                {data.rule && data.rule !== data.realExample && (
                  <div className="p-3 rounded-xl bg-purple-950/30 border border-purple-500/30 text-[11px] text-purple-200 flex items-start gap-2">
                    <ShieldCheck className="w-4 h-4 text-purple-400 shrink-0 mt-0.5" />
                    <span>
                      <strong className="text-purple-300 font-mono uppercase">Design Rule: </strong>
                      {data.rule}
                    </span>
                  </div>
                )}
              </div>

              {/* Footer */}
              <div className="p-3.5 bg-[#13192B] border-t border-[#1F2B44] flex justify-end shrink-0">
                <button
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    setIsOpen(false);
                  }}
                  className="w-full sm:w-auto px-5 py-2.5 bg-gradient-to-r from-blue-600 to-[#5B8DEF] hover:from-blue-500 hover:to-blue-600 text-white text-xs font-bold rounded-xl transition-all shadow-md cursor-pointer active:scale-95"
                >
                  Got It
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}

/**
 * Interactive "Why?" Result Physics Link
 * Renders an inline link with an expandable or modal explanation
 */
export function WhyLink({ 
  question = "Why did this result change?", 
  explanation = "Impedance increases directly with line length, attenuating prospective short-circuit current.", 
  iecRef = "IEC 60909-0",
  className = ""
}) {
  const [expanded, setExpanded] = useState(false);

  return (
    <div className={`mt-2 text-xs ${className}`}>
      <button
        type="button"
        onClick={() => setExpanded(!expanded)}
        className="inline-flex items-center gap-1.5 text-amber-400 hover:text-amber-300 font-semibold cursor-pointer underline decoration-amber-500/50 hover:decoration-amber-300 transition-all text-[11px]"
      >
        <HelpCircle className="w-3.5 h-3.5 shrink-0 text-amber-400" />
        <span>{question}</span>
        <ChevronDown className={`w-3 h-3 text-amber-400 transition-transform ${expanded ? 'rotate-180' : ''}`} />
      </button>

      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ opacity: 0, height: 0, y: -4 }}
            animate={{ opacity: 1, height: 'auto', y: 0 }}
            exit={{ opacity: 0, height: 0, y: -4 }}
            className="overflow-hidden mt-1.5"
          >
            <div className="p-2.5 rounded-xl bg-amber-950/40 border border-amber-500/40 text-amber-200 text-[11px] leading-relaxed space-y-1">
              <p className="font-sans">
                <strong className="text-amber-300 font-mono uppercase">Physics insight: </strong>
                {explanation}
              </p>
              {iecRef && (
                <div className="text-[10px] font-mono text-amber-400/80">
                  Reference: {iecRef}
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default WhyButton;

