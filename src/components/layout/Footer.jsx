import React, { useState } from 'react';
import { Zap, ChevronDown, ShieldCheck, Sparkles, Wifi } from 'lucide-react';

export default function Footer() {
  const currentYear = new Date().getFullYear();

  // Mobile Accordion open state
  const [openAccordions, setOpenAccordions] = useState({
    labs: false,
    learn: false,
    legal: false,
  });

  const toggleAccordion = (key) => {
    setOpenAccordions((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  return (
    <footer className="w-full bg-[#080A0F] border-t border-[#1E2430] text-slate-300 text-xs font-sans mt-auto select-text pb-[calc(80px+env(safe-area-inset-bottom))]">
      <nav aria-label="Footer" className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8 py-10">
        {/* Desktop 4-Column Grid / Mobile Collapsed Accordions */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          
          {/* COLUMN 1: BRAND */}
          <div className="space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#5B8DEF] to-purple-700 flex items-center justify-center text-white shadow-md shadow-purple-500/20 shrink-0">
                <Zap className="w-4 h-4 text-white" />
              </div>
              <span className="font-extrabold text-base tracking-tight text-white font-sans">
                Power Systems Lab
              </span>
            </div>

            <p className="text-slate-400 text-xs leading-relaxed font-sans">
              Interactive open-access electrical engineering simulators based on published IEC and IEEE standard protection methods.
            </p>

            <div className="p-2.5 rounded-xl bg-[#0D111A] border border-[#1E273C] text-xs font-mono">
              <div className="text-slate-300 font-bold">Engineered &amp; Created by</div>
              <div className="text-amber-400 font-extrabold text-sm mt-0.5">Anil Sharma</div>
              <a href="mailto:0808miracle@gmail.com" className="text-cyan-400 hover:underline block text-[11px] mt-1 font-semibold">
                0808miracle@gmail.com
              </a>
            </div>

            {/* Brand Chips */}
            <div className="flex flex-wrap items-center gap-2 pt-1 font-mono text-[11px]">
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#111622] border border-[#1E273C] text-blue-300 font-semibold shadow-xs">
                <Sparkles className="w-3 h-3 text-[#5B8DEF]" />
                Free forever
              </span>
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#111622] border border-[#1E273C] text-emerald-300 font-semibold shadow-xs">
                <ShieldCheck className="w-3 h-3 text-emerald-400" />
                No signup
              </span>
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#111622] border border-[#1E273C] text-purple-300 font-semibold shadow-xs">
                <Wifi className="w-3 h-3 text-purple-400" />
                Works offline
              </span>
            </div>
          </div>

          {/* COLUMN 2: LABS (All 13 Labs Grouped) */}
          <div className="border-t border-[#1E2430] md:border-none pt-2 md:pt-0">
            {/* Mobile Accordion Header */}
            <button
              type="button"
              onClick={() => toggleAccordion('labs')}
              className="md:hidden flex items-center justify-between w-full min-h-[48px] py-2 text-left font-bold text-sm text-white cursor-pointer"
              aria-expanded={openAccordions.labs}
            >
              <span>Active Protection Laboratories</span>
              <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform duration-200 ${openAccordions.labs ? 'rotate-180 text-blue-400' : ''}`} />
            </button>

            {/* Desktop Header */}
            <h3 className="hidden md:block font-bold text-sm text-white tracking-tight mb-3">
              Active Protection Laboratories
            </h3>

            {/* Link List */}
            <div className={`space-y-4 md:block ${openAccordions.labs ? 'block pb-4' : 'hidden'}`}>
              {/* Group 1: Protection Devices */}
              <div>
                <div className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#5B8DEF] mb-1.5">
                  Protection Devices
                </div>
                <ul className="space-y-1 font-sans text-xs">
                  <li>
                    <a href="/lab/fuse" className="text-slate-400 hover:text-white transition-colors block py-0.5">
                      Fuse Lab (IEC 60269-based model)
                    </a>
                  </li>
                  <li>
                    <a href="/lab/mcb" className="text-slate-400 hover:text-white transition-colors block py-0.5">
                      MCB Lab (IEC 60898-1-based model)
                    </a>
                  </li>
                  <li>
                    <a href="/lab/mccb" className="text-slate-400 hover:text-white transition-colors block py-0.5">
                      MCCB Lab (IEC 60947-2-based model)
                    </a>
                  </li>
                  <li>
                    <a href="/lab/acb" className="text-slate-400 hover:text-white transition-colors block py-0.5">
                      Air Circuit Breaker (ACB) Lab (IEC 60947-2 Cat B)
                    </a>
                  </li>
                  <li>
                    <a href="/lab/relay" className="text-slate-400 hover:text-white transition-colors block py-0.5">
                      Numerical Relay Lab (IEC 60255 ANSI 50/51)
                    </a>
                  </li>
                  <li>
                    <a href="/lab/rcd" className="text-slate-400 hover:text-white transition-colors block py-0.5">
                      RCD / RCCB Lab (IEC 61008 / 62423)
                    </a>
                  </li>
                  <li>
                    <a href="/lab/selectivity" className="text-slate-400 hover:text-white transition-colors block py-0.5">
                      Selectivity &amp; Discrimination Lab (IEC 60947-2)
                    </a>
                  </li>
                </ul>
              </div>

              {/* Group 2: System Studies */}
              <div>
                <div className="text-[10px] font-mono font-bold uppercase tracking-wider text-cyan-400 mb-1.5">
                  System Studies
                </div>
                <ul className="space-y-1 font-sans text-xs">
                  <li>
                    <a href="/lab/shortcircuit" className="text-slate-400 hover:text-white transition-colors block py-0.5">
                      Short-Circuit Lab (IEC 60909-based model)
                    </a>
                  </li>
                  <li>
                    <a href="/lab/loadflow" className="text-slate-400 hover:text-white transition-colors block py-0.5">
                      Load Flow Lab (2-Bus AC Power Flow)
                    </a>
                  </li>
                  <li>
                    <a href="/lab/cable" className="text-slate-400 hover:text-white transition-colors block py-0.5">
                      Cable Sizing &amp; Voltage Drop Lab (IEC 60364-5-52)
                    </a>
                  </li>
                  <li>
                    <a href="/lab/arcflash" className="text-slate-400 hover:text-white transition-colors block py-0.5">
                      Arc Flash Lab (IEEE 1584 / NFPA 70E)
                    </a>
                  </li>
                </ul>
              </div>

              {/* Group 3: Machines & Safety */}
              <div>
                <div className="text-[10px] font-mono font-bold uppercase tracking-wider text-amber-400 mb-1.5">
                  Machines &amp; Safety
                </div>
                <ul className="space-y-1 font-sans text-xs">
                  <li>
                    <a href="/lab/transformer" className="text-slate-400 hover:text-white transition-colors block py-0.5">
                      Transformer Lab (IEC 60076 &amp; 87T)
                    </a>
                  </li>
                  <li>
                    <a href="/lab/motor" className="text-slate-400 hover:text-white transition-colors block py-0.5">
                      Motor Starting Lab (IEC 60034 DOL/Y-Δ/VFD)
                    </a>
                  </li>
                </ul>
              </div>
            </div>
          </div>

          {/* COLUMN 3: LEARN */}
          <div className="border-t border-[#1E2430] md:border-none pt-2 md:pt-0">
            {/* Mobile Accordion Header */}
            <button
              type="button"
              onClick={() => toggleAccordion('learn')}
              className="md:hidden flex items-center justify-between w-full min-h-[48px] py-2 text-left font-bold text-sm text-white cursor-pointer"
              aria-expanded={openAccordions.learn}
            >
              <span>Learn &amp; Reference</span>
              <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform duration-200 ${openAccordions.learn ? 'rotate-180 text-blue-400' : ''}`} />
            </button>

            {/* Desktop Header */}
            <h3 className="hidden md:block font-bold text-sm text-white tracking-tight mb-3">
              Learn &amp; Reference
            </h3>

            {/* Link List */}
            <ul className={`space-y-1.5 font-sans text-xs md:block ${openAccordions.learn ? 'block pb-4' : 'hidden'}`}>
              <li>
                <a href="/#curriculum" className="text-slate-400 hover:text-white transition-colors block py-1">
                  Curriculum Learning Path
                </a>
              </li>
              <li>
                <a href="/certificates" className="text-slate-400 hover:text-white transition-colors block py-1">
                  Engineering Certificates Track
                </a>
              </li>
              <li>
                <a href="/standards" className="text-slate-400 hover:text-white transition-colors block py-1">
                  Standards &amp; Methods Reference
                </a>
              </li>
              <li>
                <a href="/templates" className="text-slate-400 hover:text-white transition-colors block py-1">
                  Pre-Built Contractor SLD Templates
                </a>
              </li>
              <li>
                <a href="/standards#glossary" className="text-slate-400 hover:text-white transition-colors block py-1">
                  Electrical Standards Glossary
                </a>
              </li>
              <li>
                <a href="/standards#faq" className="text-slate-400 hover:text-white transition-colors block py-1">
                  Frequently Asked Questions (FAQ)
                </a>
              </li>
              <li>
                <a href="/blog" className="text-slate-400 hover:text-white transition-colors block py-1">
                  Feedback &amp; Engineering Roadmap
                </a>
              </li>
            </ul>
          </div>

          {/* COLUMN 4: LEGAL */}
          <div className="border-t border-[#1E2430] md:border-none pt-2 md:pt-0">
            {/* Mobile Accordion Header */}
            <button
              type="button"
              onClick={() => toggleAccordion('legal')}
              className="md:hidden flex items-center justify-between w-full min-h-[48px] py-2 text-left font-bold text-sm text-white cursor-pointer"
              aria-expanded={openAccordions.legal}
            >
              <span>Legal &amp; Support</span>
              <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform duration-200 ${openAccordions.legal ? 'rotate-180 text-blue-400' : ''}`} />
            </button>

            {/* Desktop Header */}
            <h3 className="hidden md:block font-bold text-sm text-white tracking-tight mb-3">
              Legal &amp; Support
            </h3>

            {/* Link List */}
            <ul className={`space-y-1.5 font-sans text-xs md:block ${openAccordions.legal ? 'block pb-4' : 'hidden'}`}>
              <li>
                <a href="/terms" className="text-slate-400 hover:text-white transition-colors block py-1">
                  Terms of Use
                </a>
              </li>
              <li>
                <a href="/privacy" className="text-slate-400 hover:text-white transition-colors block py-1">
                  Privacy Policy
                </a>
              </li>
              <li>
                <a href="/terms#disclaimer" className="text-slate-400 hover:text-white transition-colors block py-1">
                  Educational Disclaimer
                </a>
              </li>
              <li>
                <a href="/terms#bug-report" className="text-slate-400 hover:text-white transition-colors block py-1">
                  Report a Bug
                </a>
              </li>
              <li>
                <a href="mailto:0808miracle@gmail.com" className="text-slate-400 hover:text-white transition-colors block py-1 font-semibold text-cyan-400">
                  Contact: 0808miracle@gmail.com
                </a>
              </li>
            </ul>
          </div>

        </div>

        {/* LEGAL STRIP (BOTTOM BAR) */}
        <div className="mt-10 pt-6 border-t border-[#1C2333]">
          <p className="text-[12px] text-slate-400 leading-relaxed text-left font-sans">
            © {currentYear} PowerSystemLab • Engineered &amp; Created by <strong className="text-slate-200">Anil Sharma</strong> (Contact: <a href="mailto:0808miracle@gmail.com" className="text-cyan-400 hover:underline font-mono">0808miracle@gmail.com</a>). Independent educational project — NOT affiliated with, endorsed by, or approved by IEC or IEEE. IEC® and IEEE® are registered trademarks of their respective owners. Models reference published standard methods only; purchase official standards for authoritative requirements. EDUCATIONAL USE ONLY — outputs are approximations, not for real design. Verify with a licensed professional engineer. v1.4
          </p>
        </div>
      </nav>
    </footer>
  );
}
