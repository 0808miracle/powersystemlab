/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * 
 * Compact Guided Path Stepper Bar for Lab Pages
 */

import React from 'react';
import { getNextPrevLab, LABS_CONFIG } from '../../config/labs.config.js';
import { useLabStore } from '../../store/useLabStore.js';
import { ChevronLeft, ChevronRight, CheckCircle2, Sparkles } from 'lucide-react';

export default function LabPathStepper({ activeLabId, inline = false }) {
  const completedLabs = useLabStore((s) => s.completedLabs) || [];
  
  // Find current lab details
  const { prev, next, current, index, total } = getNextPrevLab(activeLabId);

  if (!current) return null;

  const isCompleted = (id) => completedLabs.includes(id);

  // Breadcrumb JSON-LD for SEO
  const breadcrumbJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    'itemListElement': [
      {
        '@type': 'ListItem',
        'position': 1,
        'name': 'Home',
        'item': typeof window !== 'undefined' ? window.location.origin : 'https://powersystemslab.org'
      },
      {
        '@type': 'ListItem',
        'position': 2,
        'name': 'Labs',
        'item': typeof window !== 'undefined' ? `${window.location.origin}/#labs` : 'https://powersystemslab.org/#labs'
      },
      {
        '@type': 'ListItem',
        'position': 3,
        'name': current.name,
        'item': typeof window !== 'undefined' ? `${window.location.origin}${current.route}` : `https://powersystemslab.org${current.route}`
      }
    ]
  };

  if (inline) {
    return (
      <>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
        />
        <nav
          aria-label="Guided Learning Path Stepper"
          className="hidden xl:flex items-center gap-1 bg-white/[0.04] border border-white/[0.08] rounded-xl px-1.5 py-0.5 font-mono text-[11px] select-none shrink-0"
        >
          {prev ? (
            <a
              href={prev.route}
              className="flex items-center gap-0.5 text-slate-400 hover:text-slate-100 px-1.5 py-1 rounded-lg hover:bg-white/[0.06] transition-colors"
              title={`Previous: ${prev.num} ${prev.name}`}
            >
              <ChevronLeft className="w-3.5 h-3.5" />
              <span>{prev.num}</span>
            </a>
          ) : (
            <span className="w-5" />
          )}

          <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-lg bg-[#121622] border border-[#232B40]" aria-current="page">
            <span className={`w-2 h-2 rounded-full ${current.dotColor}`} />
            <span className="font-bold text-slate-300">{current.num}/{total}</span>
            <span className="text-slate-100 font-semibold max-w-[125px] truncate">{current.shortName}</span>
          </div>

          {next ? (
            <a
              href={next.route}
              className="flex items-center gap-0.5 text-blue-400 hover:text-blue-200 font-bold px-1.5 py-1 rounded-lg hover:bg-blue-500/15 transition-colors"
              title={`Next: ${next.num} ${next.name}`}
            >
              <span>{next.num}</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </a>
          ) : (
            <span className="w-5" />
          )}
        </nav>
      </>
    );
  }

  return (
    <>
      {/* Schema.org Breadcrumb JSON-LD */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />

      <nav
        aria-label="Guided Learning Path Stepper"
        className="w-full bg-[#090C13] border-b border-[#1E2538] px-3 py-1.5 font-mono text-xs select-none sticky top-[57px] z-20 backdrop-blur-md"
      >
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-2">
          
          {/* PREVIOUS LAB BUTTON */}
          {prev ? (
            <a
              href={prev.route}
              className="flex items-center gap-1 text-slate-400 hover:text-slate-200 transition-all group shrink-0 min-h-[32px] px-2 py-0.5 rounded-lg hover:bg-[#141824]"
              title={`Previous: ${prev.num} ${prev.name}`}
            >
              <ChevronLeft className="w-4 h-4 text-slate-500 group-hover:text-slate-300 transition-transform group-hover:-translate-x-0.5" />
              <span className="hidden sm:inline text-[11px]">
                {prev.num} {prev.shortName}
              </span>
              {isCompleted(prev.id) && (
                <CheckCircle2 className="w-3 h-3 text-emerald-400 shrink-0" />
              )}
            </a>
          ) : (
            <div className="w-16" />
          )}

          {/* CENTER STEPPER BADGE (Desktop + Mobile Pill) */}
          <div className="flex items-center gap-2 min-w-0">
            {/* Desktop View */}
            <div className="hidden md:flex items-center gap-2 bg-[#121622] px-3 py-1 rounded-xl border border-[#232B40]">
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                Lab {current.num}/{total}
              </span>
              <span className="text-slate-600">•</span>
              <span className="font-bold text-slate-100 flex items-center gap-1.5" aria-current="page">
                <span className={`w-2 h-2 rounded-full ${current.dotColor}`} />
                {current.name}
              </span>
              {isCompleted(current.id) && (
                <span className="text-[9.5px] font-bold text-emerald-400 bg-emerald-950/80 px-1.5 py-0.2 rounded border border-emerald-800 flex items-center gap-1">
                  ✓ Done
                </span>
              )}
            </div>

            {/* Mobile Collapsed Pill */}
            <div className="md:hidden flex items-center gap-1.5 bg-[#121622] px-2.5 py-1 rounded-xl border border-[#232B40] text-[10.5px]">
              <span className="font-bold text-slate-300">
                {current.num}/{total}
              </span>
              {next && (
                <>
                  <span className="text-slate-600">•</span>
                  <a
                    href={next.route}
                    className="text-blue-400 font-bold flex items-center gap-0.5 truncate hover:underline"
                  >
                    next: {next.shortName} →
                  </a>
                </>
              )}
            </div>
          </div>

          {/* NEXT LAB BUTTON (Pulses Subtly) */}
          {next ? (
            <a
              href={next.route}
              className="flex items-center gap-1 text-blue-400 hover:text-blue-300 font-bold transition-all group shrink-0 min-h-[32px] px-2.5 py-0.5 rounded-lg bg-blue-950/40 hover:bg-blue-900/60 border border-blue-800/60 shadow-sm"
              title={`Next Guided Lab: ${next.num} ${next.name}`}
            >
              <span className="hidden sm:inline text-[11px]">
                {next.num} {next.shortName}
              </span>
              {isCompleted(next.id) ? (
                <CheckCircle2 className="w-3 h-3 text-emerald-400 shrink-0" />
              ) : (
                <Sparkles className="w-3 h-3 text-yellow-300 animate-pulse shrink-0" />
              )}
              <ChevronRight className="w-4 h-4 text-blue-400 group-hover:text-blue-200 transition-transform group-hover:translate-x-0.5" />
            </a>
          ) : (
            <div className="w-16" />
          )}

        </div>
      </nav>
    </>
  );
}
