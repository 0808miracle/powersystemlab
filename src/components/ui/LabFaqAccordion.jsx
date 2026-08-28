import React, { useState } from 'react';
import { HelpCircle, ChevronDown, ChevronUp, Sparkles, BookOpen } from 'lucide-react';
import { LAB_FAQS } from '../../data/labFaqs.js';

export default function LabFaqAccordion({ currentTab = 'fuse_lab', onOpenBlogArticle }) {
  const [isOpen, setIsOpen] = useState(false);
  const [expandedIndex, setExpandedIndex] = useState(0);

  const labFaqData = LAB_FAQS[currentTab];
  if (!labFaqData) return null;

  return (
    <div className="w-full mt-4 rounded-2xl bg-[#0F131E] border border-[#1E2538] overflow-hidden shadow-lg">
      {/* Header Toggle */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="w-full p-3.5 bg-[#141926] hover:bg-[#181F30] flex items-center justify-between text-left transition-colors cursor-pointer"
      >
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-lg bg-blue-600/20 border border-blue-500/30 flex items-center justify-center text-blue-400">
            <HelpCircle className="w-3.5 h-3.5" />
          </div>
          <div>
            <span className="text-xs font-bold text-white block">
              Engineering FAQs &amp; Standards Theory ({labFaqData.standard})
            </span>
            <span className="text-[10px] text-slate-400 font-mono">
              5 Technical Questions &amp; Answers
            </span>
          </div>
        </div>

        <div className="flex items-center gap-1.5 text-xs text-blue-400 font-bold font-mono">
          <span>{isOpen ? 'Hide' : 'Expand'}</span>
          {isOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </div>
      </button>

      {/* Accordion Content */}
      {isOpen && (
        <div className="p-3.5 space-y-2.5 bg-[#0C0F17]">
          {labFaqData.faqs.map((faq, idx) => {
            const isItemExpanded = expandedIndex === idx;
            return (
              <div
                key={idx}
                className="rounded-xl border border-[#1F273B] bg-[#121622] overflow-hidden transition-colors"
              >
                <button
                  type="button"
                  onClick={() => setExpandedIndex(isItemExpanded ? -1 : idx)}
                  className="w-full p-3 flex items-start justify-between text-left gap-2 cursor-pointer hover:bg-[#171D2D]"
                >
                  <span className="text-xs font-bold text-slate-200 leading-snug">
                    {idx + 1}. {faq.q}
                  </span>
                  {isItemExpanded ? (
                    <ChevronUp className="w-3.5 h-3.5 text-blue-400 shrink-0 mt-0.5" />
                  ) : (
                    <ChevronDown className="w-3.5 h-3.5 text-slate-500 shrink-0 mt-0.5" />
                  )}
                </button>

                {isItemExpanded && (
                  <div className="px-3 pb-3 pt-1 text-xs text-slate-300 leading-relaxed border-t border-[#1C2335] bg-[#0E121B]">
                    {faq.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
