import React from 'react';

export default function GlobalFooter() {
  return (
    <footer className="w-full bg-[#05070A] border-t border-[#192033] py-8 px-4 sm:px-6 lg:px-10 xl:px-14 text-slate-400 text-xs leading-relaxed font-sans mt-auto">
      <div className="w-full space-y-4">
        {/* Global Disclaimer Box */}
        <div className="p-4 rounded-xl bg-[#0D111A] border border-[#1E273C] text-slate-300 space-y-2">
          <div className="flex items-center justify-between font-mono text-[11px] font-bold text-amber-400 uppercase tracking-wider">
            <span>Engineering Simulation Accuracy &amp; Physics Disclaimer</span>
            <span className="text-[10px] text-emerald-400 bg-emerald-950 px-2 py-0.5 rounded border border-emerald-800 font-bold hidden sm:inline-block">
              Exact Formulas ±1% to ±3% Nominal Math Accuracy
            </span>
          </div>
          <p className="text-[11px] leading-relaxed text-slate-300">
            Power Systems Lab simulation engines (including R-L-C transient solvers, adiabatic melting integrals, heat dissipation bimetal deflection, 2nd harmonic FFT restraint filters, and IEEE 1584 arc flash empirical models) are engineered to strictly mirror real-world electrical physics and international standards (IEC 60269, IEC 60898-1, IEC 60947-2, IEC 60909, IEEE 1584-2018, IEEE C57.109).
          </p>
          <p className="text-[11px] leading-relaxed text-slate-400">
            <strong className="text-slate-200">Real-World Variance Notice:</strong> While numerical algorithms execute ideal standard formulas to exact mathematical precision, actual field performance may display minor percentage deviations (typically ±3% to ±5%) caused by physical variables—such as ambient thermal drift, manufacturing component tolerances, supply source impedance fluctuations, and non-ideal system harmonics. All simulation outputs, curves, and let-through calculations are intended for educational instruction and preliminary engineering analysis. For final site commissioning, high-voltage switchgear installation, or critical life-safety designs, always verify results against certified manufacturer datasheets and official site-specific software (ETAP, SKM, EasyPower) executed by a licensed Professional Engineer (PE).
          </p>
        </div>

        {/* Global Trademark & Non-Affiliation Statement */}
        <div className="text-[11px] text-slate-400 space-y-2">
          <p>
            PowerSystemLab is an independent educational project. It is NOT affiliated with, endorsed by, sponsored by, or approved by IEC, IEEE, or any standards organization. IEC® is a registered trademark of the International Electrotechnical Commission. IEEE® is a registered trademark of The Institute of Electrical and Electronics Engineers, Inc. Standard numbers are referenced for identification only. This site does not reproduce or distribute official standards documents. For authoritative requirements, purchase official publications from the respective organizations.
          </p>
        </div>

        <div className="pt-2 border-t border-[#141B2D] flex flex-col sm:flex-row items-center justify-between gap-2 text-[10px] text-slate-500 font-mono">
          <span>
            © {new Date().getFullYear()}{' '}
            <a href="https://livesimulators.com/" target="_top" rel="noopener noreferrer" className="text-cyan-400 hover:underline font-semibold">
              LiveSimulators
            </a>{' '}
            • PowerSystemLab • Engineered by <strong className="text-slate-300">Anil Sharma</strong>
          </span>
          <span>Contact: <a href="mailto:0808miracle@gmail.com" className="text-cyan-400 hover:underline">0808miracle@gmail.com</a></span>
        </div>
      </div>
    </footer>
  );
}
