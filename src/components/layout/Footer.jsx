import React, { useState } from 'react';
import { Zap, ChevronDown, ShieldCheck, Sparkles, Wifi, Activity, Layers, BookOpen, Scale } from 'lucide-react';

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
    <footer className="w-full bg-[#050811] border-t border-[#1E2430] text-slate-300 text-xs font-sans mt-auto select-text pb-[calc(76px+env(safe-area-inset-bottom))] md:pb-8">
      <nav aria-label="Footer" className="w-full px-4 sm:px-6 lg:px-10 xl:px-14 py-10">
        {/* Desktop 4-Column Grid / Mobile Collapsed Accordions */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          
          {/* COLUMN 1: BRAND */}
          <div className="space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-[#0a1220] border border-cyan-500/35 flex items-center justify-center text-cyan-400 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] shrink-0">
                <Activity className="w-4 h-4 text-cyan-400" />
              </div>
              <div className="flex flex-col leading-none">
                <span className="font-display font-extrabold text-base tracking-tight text-white">
                  LIVE<span className="text-cyan-400">SIMULATORS</span>
                </span>
                <span className="text-[10px] font-mono uppercase tracking-[0.14em] text-slate-400 mt-0.5">
                  Power Systems Lab
                </span>
              </div>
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
                Browser Physics
              </span>
            </div>
          </div>

          {/* COLUMN 2: LABS (All 13 Labs Grouped by Tier) */}
          <div className="border-t border-[#1E2430] md:border-none pt-2 md:pt-0">
            {/* Mobile Accordion Header */}
            <button
              type="button"
              onClick={() => toggleAccordion('labs')}
              className="md:hidden flex items-center justify-between w-full min-h-12 py-2 text-left font-bold text-sm text-white cursor-pointer"
              aria-expanded={openAccordions.labs}
            >
              <span>Learning Ladder (13 Protection Labs)</span>
              <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform duration-200 ${openAccordions.labs ? 'rotate-180 text-blue-400' : ''}`} />
            </button>

            {/* Desktop Header */}
            <h3 className="hidden md:flex items-center gap-1.5 font-bold text-sm text-white tracking-tight mb-3">
              <Layers className="w-4 h-4 text-cyan-400" />
              <span>Learning Ladder (13 Labs)</span>
            </h3>

            {/* Link List */}
            <div className={`space-y-3 md:block ${openAccordions.labs ? 'block pb-4' : 'hidden'}`}>
              {/* Group 1: Tier 1 Foundation */}
              <div>
                <div className="text-[10px] font-mono font-bold uppercase tracking-wider text-emerald-400 mb-1">
                  Tier 1: Foundation
                </div>
                <ul className="space-y-1 font-sans text-xs">
                  <li><a href="/lab/fuse" className="text-slate-400 hover:text-white transition-colors block py-0.5">01 HRC Fuse Lab</a></li>
                  <li><a href="/lab/mcb" className="text-slate-400 hover:text-white transition-colors block py-0.5">02 MCB Simulator</a></li>
                  <li><a href="/lab/rcd" className="text-slate-400 hover:text-white transition-colors block py-0.5">03 RCD Earth Leakage</a></li>
                  <li><a href="/lab/cable" className="text-slate-400 hover:text-white transition-colors block py-0.5">04 Cable Sizing &amp; Thermal</a></li>
                </ul>
              </div>

              {/* Group 2: Tier 2 Intermediate */}
              <div>
                <div className="text-[10px] font-mono font-bold uppercase tracking-wider text-amber-400 mb-1">
                  Tier 2: Intermediate
                </div>
                <ul className="space-y-1 font-sans text-xs">
                  <li><a href="/lab/mccb" className="text-slate-400 hover:text-white transition-colors block py-0.5">05 MCCB Trip Unit</a></li>
                  <li><a href="/lab/motor" className="text-slate-400 hover:text-white transition-colors block py-0.5">06 Motor Protection</a></li>
                  <li><a href="/lab/selectivity" className="text-slate-400 hover:text-white transition-colors block py-0.5">07 Selectivity &amp; Discrimination</a></li>
                  <li><a href="/lab/acb" className="text-slate-400 hover:text-white transition-colors block py-0.5">08 Air Circuit Breaker (ACB)</a></li>
                </ul>
              </div>

              {/* Group 3: Tier 3 Advanced */}
              <div>
                <div className="text-[10px] font-mono font-bold uppercase tracking-wider text-rose-400 mb-1">
                  Tier 3: Advanced
                </div>
                <ul className="space-y-1 font-sans text-xs">
                  <li><a href="/lab/shortcircuit" className="text-slate-400 hover:text-white transition-colors block py-0.5">09 Short Circuit Analysis</a></li>
                  <li><a href="/lab/loadflow" className="text-slate-400 hover:text-white transition-colors block py-0.5">10 Load Flow &amp; Voltage Drop</a></li>
                  <li><a href="/lab/relay" className="text-slate-400 hover:text-white transition-colors block py-0.5">11 Overcurrent Relay (50/51)</a></li>
                  <li><a href="/lab/transformer" className="text-slate-400 hover:text-white transition-colors block py-0.5">12 Transformer Protection</a></li>
                  <li><a href="/lab/arcflash" className="text-slate-400 hover:text-white transition-colors block py-0.5">13 Arc Flash Hazard (IEEE 1584)</a></li>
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
              className="md:hidden flex items-center justify-between w-full min-h-12 py-2 text-left font-bold text-sm text-white cursor-pointer"
              aria-expanded={openAccordions.learn}
            >
              <span>Learn &amp; Reference</span>
              <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform duration-200 ${openAccordions.learn ? 'rotate-180 text-blue-400' : ''}`} />
            </button>

            {/* Desktop Header */}
            <h3 className="hidden md:flex items-center gap-1.5 font-bold text-sm text-white tracking-tight mb-3">
              <BookOpen className="w-4 h-4 text-emerald-400" />
              <span>Learn &amp; Reference</span>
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
              className="md:hidden flex items-center justify-between w-full min-h-12 py-2 text-left font-bold text-sm text-white cursor-pointer"
              aria-expanded={openAccordions.legal}
            >
              <span>Legal &amp; Support</span>
              <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform duration-200 ${openAccordions.legal ? 'rotate-180 text-blue-400' : ''}`} />
            </button>

            {/* Desktop Header */}
            <h3 className="hidden md:flex items-center gap-1.5 font-bold text-sm text-white tracking-tight mb-3">
              <Scale className="w-4 h-4 text-purple-400" />
              <span>Legal &amp; Support</span>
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
              <li className="pt-2 border-t border-[#1E2430]">
                <span className="text-[10px] font-mono uppercase tracking-wider text-cyan-400 font-bold block mb-1">
                  LiveSimulators Platform
                </span>
                <a href="https://livesimulators.com/" target="_top" rel="noopener noreferrer" className="text-slate-400 hover:text-cyan-300 transition-colors block py-0.5">
                  LiveSimulators Home
                </a>
                <a href="https://livesimulators.com/lab/power-electronics-lab/" target="_top" rel="noopener noreferrer" className="text-slate-400 hover:text-cyan-300 transition-colors block py-0.5">
                  Power Electronics Lab
                </a>
                <a href="https://livesimulators.com/lab/safeops-ups/" target="_top" rel="noopener noreferrer" className="text-slate-400 hover:text-cyan-300 transition-colors block py-0.5">
                  SafeOps UPS Lab
                </a>
                <a href="https://livesimulators.com/lab/electrolive-electrical-safety/" target="_top" rel="noopener noreferrer" className="text-slate-400 hover:text-cyan-300 transition-colors block py-0.5">
                  ElectroLive Safety Lab
                </a>
              </li>
            </ul>
          </div>

        </div>

        {/* ENGINEERING ACCURACY & PHYSICS DISCLAIMER BOX */}
        <div className="mt-8 p-4 rounded-2xl bg-[#0D111A] border border-[#1E273C] text-xs text-slate-300 space-y-2 leading-relaxed">
          <div className="flex items-center justify-between font-mono text-[11px] font-bold text-amber-400 uppercase tracking-wider">
            <span className="flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-amber-400" />
              Engineering Simulation Accuracy &amp; Real-World Physics Disclaimer
            </span>
            <span className="text-[10px] text-emerald-400 bg-emerald-950 px-2 py-0.5 rounded border border-emerald-800 font-bold hidden sm:inline-block">
              Exact Formulas ±1% to ±3% Nominal Math Accuracy
            </span>
          </div>
          <p className="text-slate-300 text-[11px] font-sans leading-relaxed">
            Power Systems Lab simulation engines (including R-L-C transient solvers, adiabatic melting integrals, heat dissipation bimetal deflection, 2nd harmonic FFT restraint filters, and IEEE 1584 arc flash empirical models) are engineered to strictly mirror real-world electrical physics and international standards (IEC 60269, IEC 60898-1, IEC 60947-2, IEC 60909, IEEE 1584-2018, IEEE C57.109). 
          </p>
          <p className="text-slate-400 text-[11px] font-sans leading-relaxed">
            <strong className="text-slate-200">Real-World Variance Notice:</strong> While numerical algorithms execute ideal standard formulas to exact mathematical precision, actual field performance may display minor percentage deviations (typically ±3% to ±5%) caused by physical variables—such as ambient thermal drift, manufacturing component tolerances, supply source impedance fluctuations, and non-ideal system harmonics. All simulation outputs, curves, and let-through calculations are intended for educational instruction and preliminary engineering analysis. For final site commissioning, high-voltage switchgear installation, or critical life-safety designs, always verify results against certified manufacturer datasheets and official site-specific software (ETAP, SKM, EasyPower) executed by a licensed Professional Engineer (PE).
          </p>
        </div>

        {/* LEGAL STRIP (BOTTOM BAR) */}
        <div className="mt-8 pt-6 border-t border-[#1C2333]">
          <p className="text-[12px] text-slate-400 leading-relaxed text-left font-sans">
            © {currentYear} PowerSystemLab • Part of <a href="https://livesimulators.com/" target="_top" rel="noopener noreferrer" className="text-cyan-400 hover:underline font-semibold">LiveSimulators</a> • Engineered &amp; Created by <strong className="text-slate-200">Anil Sharma</strong> (Contact: <a href="mailto:0808miracle@gmail.com" className="text-cyan-400 hover:underline font-mono">0808miracle@gmail.com</a>). Independent educational project — NOT affiliated with, endorsed by, or approved by IEC or IEEE. IEC® and IEEE® are registered trademarks of their respective owners. Models reference published standard methods only; purchase official standards for authoritative requirements. EDUCATIONAL USE ONLY — outputs are approximations, not for real design. Verify with a licensed professional engineer. v1.4
          </p>
        </div>
      </nav>
    </footer>
  );
}

