import React from 'react';

export default function GlobalFooter() {
  return (
    <footer className="w-full bg-[#05070A] border-t border-[#192033] py-8 px-4 sm:px-8 text-slate-400 text-xs leading-relaxed font-sans mt-auto">
      <div className="max-w-6xl mx-auto space-y-4">
        {/* Global Disclaimer Box */}
        <div className="p-3.5 rounded-xl bg-[#0D111A] border border-[#1E273C] text-slate-300">
          <p className="font-semibold text-amber-400 mb-1 tracking-wide uppercase text-[11px]">
            Educational Use Only — Important Disclaimer
          </p>
          <p className="text-[11px] leading-relaxed text-slate-300">
            EDUCATIONAL USE ONLY. All simulations are independent approximations for learning purposes. Outputs must NOT be used for real-world design, equipment selection, installation, or safety decisions. Always verify with official standards and a licensed professional engineer. The tool is provided 'as is' without warranty of any kind; use at your own risk.
          </p>
        </div>

        {/* Global Trademark & Non-Affiliation Statement */}
        <div className="text-[11px] text-slate-400 space-y-2">
          <p>
            PowerSystemLab is an independent educational project. It is NOT affiliated with, endorsed by, sponsored by, or approved by IEC, IEEE, or any standards organization. IEC® is a registered trademark of the International Electrotechnical Commission. IEEE® is a registered trademark of The Institute of Electrical and Electronics Engineers, Inc. Standard numbers are referenced for identification only. This site does not reproduce or distribute official standards documents. For authoritative requirements, purchase official publications from the respective organizations.
          </p>
        </div>

        <div className="pt-2 border-t border-[#141B2D] flex flex-col sm:flex-row items-center justify-between gap-2 text-[10px] text-slate-500 font-mono">
          <span>© {new Date().getFullYear()} PowerSystemLab • Engineered &amp; Created by <strong className="text-slate-300">Anil Sharma</strong></span>
          <span>Contact: <a href="mailto:0808miracle@gmail.com" className="text-cyan-400 hover:underline">0808miracle@gmail.com</a></span>
        </div>
      </div>
    </footer>
  );
}
