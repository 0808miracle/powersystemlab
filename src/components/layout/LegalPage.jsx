import React, { useEffect } from 'react';
import { ShieldAlert, Lock, HelpCircle, Bug, Mail, ArrowLeft, CheckCircle2 } from 'lucide-react';
import Footer from './Footer.jsx';

export default function LegalPage({ onBackHome }) {
  useEffect(() => {
    // Handle hash scroll if present (e.g. #disclaimer, #bug-report, #contact)
    if (window.location.hash) {
      const el = document.querySelector(window.location.hash);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
      }
    } else {
      window.scrollTo(0, 0);
    }
  }, []);

  return (
    <div className="w-full min-h-full bg-[#080A0F] text-slate-100 overflow-y-auto selection:bg-[#5B8DEF]/30">
      {/* Header Bar */}
      <div className="w-full max-w-5xl mx-auto px-4 sm:px-6 pt-8 pb-6 border-b border-[#1E2538]">
        <button
          type="button"
          onClick={() => {
            if (onBackHome) {
              onBackHome();
            } else {
              window.history.pushState(null, '', '/');
              window.dispatchEvent(new Event('popstate'));
            }
          }}
          className="inline-flex items-center gap-2 text-xs font-mono font-bold text-blue-400 hover:text-white bg-[#12151E] px-3 py-1.5 rounded-xl border border-[#1E2538] hover:border-slate-600 transition-all cursor-pointer mb-6"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Home</span>
        </button>

        <h1 className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight">
          Terms of Use &amp; Legal Notices
        </h1>
        <p className="text-sm text-slate-400 mt-2 max-w-2xl leading-relaxed">
          Important disclosures, privacy commitment, educational disclaimers, and support details for Power Systems Lab.
        </p>
      </div>

      {/* Main Content Container */}
      <div className="w-full max-w-5xl mx-auto px-4 sm:px-6 py-10 space-y-12">
        
        {/* SECTION 1: TERMS OF USE */}
        <section id="terms" className="space-y-4">
          <div className="flex items-center gap-2 text-[#5B8DEF] font-mono font-bold text-xs uppercase tracking-wider">
            <ShieldAlert className="w-4 h-4" />
            <span>1. Terms of Use</span>
          </div>
          <h2 className="text-xl font-bold text-white">Terms &amp; Conditions of Service</h2>
          <div className="p-5 rounded-2xl bg-[#0D111A] border border-[#1E273C] text-xs text-slate-300 space-y-3 leading-relaxed">
            <p>
              By accessing and using Power Systems Lab (powersystemlab.com), you acknowledge and agree to these Terms of Use. If you do not agree to these terms, please do not use the application.
            </p>
            <p>
              <strong className="text-white">Educational Purpose Only:</strong> All models, formulas, trip curves (gG, aM, B/C/D, LSI, ANSI 51), arc flash calculations (IEEE 1584), short-circuit calculations (IEC 60909), and cable sizing equations are implemented strictly for educational and instructional simulation.
            </p>
            <p>
              <strong className="text-white">No Professional Engineering Advice:</strong> Outputs produced by this tool are mathematical approximations running client-side in your browser. They do NOT constitute certified electrical engineering calculations, protective device coordination studies, or equipment selection for live installation. Always consult official manufacturer datasheets and a licensed professional engineer (P.E. / CEng).
            </p>
          </div>
        </section>

        {/* SECTION 2: PRIVACY POLICY */}
        <section id="privacy" className="space-y-4">
          <div className="flex items-center gap-2 text-emerald-400 font-mono font-bold text-xs uppercase tracking-wider">
            <Lock className="w-4 h-4" />
            <span>2. Privacy Policy</span>
          </div>
          <h2 className="text-xl font-bold text-white">100% Client-Side Privacy Commitment</h2>
          <div className="p-5 rounded-2xl bg-[#0D111A] border border-[#1E273C] text-xs text-slate-300 space-y-3 leading-relaxed">
            <div className="flex items-center gap-2 text-emerald-400 font-bold mb-1">
              <CheckCircle2 className="w-4 h-4" />
              <span>Zero Account Required • Zero Personal Data Collection</span>
            </div>
            <p>
              Power Systems Lab operates 100% client-side inside your web browser. We do not require account registration, passwords, email addresses, or payment information.
            </p>
            <p>
              <strong className="text-white">Local Storage:</strong> Non-sensitive user preferences (such as dark/light theme, low-data mode preference, lab progress XP, and quiz certificate status) are saved locally on your own device via <code className="font-mono text-amber-300">localStorage</code>. This data never leaves your browser.
            </p>
          </div>
        </section>

        {/* SECTION 3: EDUCATIONAL DISCLAIMER & TRADEMARKS */}
        <section id="disclaimer" className="space-y-4">
          <div className="flex items-center gap-2 text-amber-400 font-mono font-bold text-xs uppercase tracking-wider">
            <HelpCircle className="w-4 h-4" />
            <span>3. Educational Disclaimer &amp; Trademark Attribution</span>
          </div>
          <h2 className="text-xl font-bold text-white">Non-Affiliation &amp; Trademark Notice</h2>
          <div className="p-5 rounded-2xl bg-[#0D111A] border border-[#1E273C] text-xs text-slate-300 space-y-3 leading-relaxed">
            <p>
              PowerSystemLab is an independent educational project. It is <strong className="text-white">NOT</strong> affiliated with, endorsed by, sponsored by, or approved by the International Electrotechnical Commission (IEC), The Institute of Electrical and Electronics Engineers (IEEE), or National Fire Protection Association (NFPA).
            </p>
            <p>
              <strong className="text-amber-300">IEC®</strong> is a registered trademark of the International Electrotechnical Commission. <strong className="text-amber-300">IEEE®</strong> is a registered trademark of The Institute of Electrical and Electronics Engineers, Inc. Standard numbers (e.g., IEC 60269, IEC 60898, IEC 60947-2, IEC 60255, IEEE 1584) are referenced for educational identification only. Official standards must be purchased directly from their respective publishing bodies.
            </p>
          </div>
        </section>

        {/* SECTION 4: REPORT A BUG */}
        <section id="bug-report" className="space-y-4">
          <div className="flex items-center gap-2 text-purple-400 font-mono font-bold text-xs uppercase tracking-wider">
            <Bug className="w-4 h-4" />
            <span>4. Report a Bug</span>
          </div>
          <h2 className="text-xl font-bold text-white">Bug Report &amp; Mathematical Verification</h2>
          <div className="p-5 rounded-2xl bg-[#0D111A] border border-[#1E273C] text-xs text-slate-300 space-y-3 leading-relaxed">
            <p>
              Notice a curve discrepancy, equation error, or browser display issue? We continuously benchmark our physics engine against ETAP and published standard tables.
            </p>
            <p>
              Please submit bug reports with standard number and parameter details to{' '}
              <a href="mailto:0808miracle@gmail.com" className="text-blue-400 underline font-mono font-bold">
                0808miracle@gmail.com
              </a>.
            </p>
          </div>
        </section>

        {/* SECTION 5: CONTACT */}
        <section id="contact" className="space-y-4">
          <div className="flex items-center gap-2 text-cyan-400 font-mono font-bold text-xs uppercase tracking-wider">
            <Mail className="w-4 h-4" />
            <span>5. Creator &amp; Contact</span>
          </div>
          <h2 className="text-xl font-bold text-white">Engineered &amp; Created by Anil Sharma</h2>
          <div className="p-5 rounded-2xl bg-[#0D111A] border border-[#1E273C] text-xs text-slate-300 space-y-3 leading-relaxed">
            <p>
              Power Systems Lab was designed, engineered, and created by <strong className="text-amber-400 text-sm">Anil Sharma</strong> for open-access interactive power system protection engineering.
            </p>
            <div className="flex items-center gap-2 font-mono text-slate-200 pt-1">
              <Mail className="w-4 h-4 text-cyan-400" />
              <span>Contact Email:</span>
              <a href="mailto:0808miracle@gmail.com" className="text-cyan-300 font-bold hover:underline">
                0808miracle@gmail.com
              </a>
            </div>
          </div>
        </section>
      </div>

      {/* Footer */}
      <Footer />
    </div>
  );
}
