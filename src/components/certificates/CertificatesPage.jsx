import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Award, 
  Download, 
  CheckCircle2, 
  ShieldCheck, 
  Calendar, 
  ArrowRight, 
  Sparkles, 
  Lock,
  ArrowLeft,
  FileCheck2,
  Share2
} from 'lucide-react';
import { useQuizStore } from '../../store/useQuizStore.js';
import { useLabStore } from '../../store/useLabStore.js';
import { LAB_XP_CONFIG, LAB_ORDER, TOTAL_LABS } from '../../core/learning/progressConfig.js';
import CertificateModal from '../quiz/CertificateModal.jsx';
import GlobalFooter from '../layout/GlobalFooter.jsx';

export default function CertificatesPage({ onSelectLab, onBackHome }) {
  const earnedCertificates = useQuizStore((s) => s.earnedCertificates) || [];
  const openQuiz = useQuizStore((s) => s.openQuiz);
  const xp = useLabStore((s) => s.xp) || 0;
  
  const [selectedCert, setSelectedCert] = useState(null);

  const earnedLabIds = new Set(earnedCertificates.map((c) => c.labId));

  const handleStartLabQuiz = (labId) => {
    if (onSelectLab) {
      onSelectLab(labId);
    }
    openQuiz(labId);
  };

  return (
    <div className="w-full min-h-screen bg-[#07090E] text-slate-100 p-4 sm:p-6 lg:p-8 flex flex-col">
      <div className="max-w-6xl w-full mx-auto space-y-8 flex-1">
        {/* Top Header / Navigation */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-[#1C2538] pb-6">
          <div className="flex items-center gap-3">
            <button
              onClick={onBackHome}
              className="w-10 h-10 rounded-xl bg-[#121724] hover:bg-[#1A2234] border border-[#222E46] flex items-center justify-center text-slate-400 hover:text-white transition-colors cursor-pointer"
              title="Back to Home"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-mono font-bold text-amber-400 uppercase tracking-wider">
                  Official Credentials
                </span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-300 border border-amber-500/30">
                  IEEE &bull; IEC Standards
                </span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight mt-0.5">
                Earned Lab Certificates
              </h1>
            </div>
          </div>

          {/* Stats Bar */}
          <div className="flex items-center gap-3 w-full sm:w-auto">
            <div className="px-4 py-2 bg-[#121724] border border-[#232D46] rounded-2xl flex items-center gap-2.5">
              <Award className="w-5 h-5 text-amber-400" />
              <div>
                <div className="text-[10px] font-mono text-slate-400 uppercase">Earned</div>
                <div className="text-sm font-bold text-white font-mono">
                  {earnedCertificates.length} / {TOTAL_LABS}
                </div>
              </div>
            </div>

            <div className="px-4 py-2 bg-[#121724] border border-[#232D46] rounded-2xl flex items-center gap-2.5">
              <Sparkles className="w-5 h-5 text-emerald-400" />
              <div>
                <div className="text-[10px] font-mono text-slate-400 uppercase">Total XP</div>
                <div className="text-sm font-bold text-emerald-400 font-mono">{xp} XP</div>
              </div>
            </div>
          </div>
        </div>

        {/* Section 1: Earned Certificates Showcase */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-emerald-400" />
              <span>Your Certificates of Completion ({earnedCertificates.length})</span>
            </h2>
          </div>

          {earnedCertificates.length === 0 ? (
            <div className="p-8 sm:p-12 rounded-3xl bg-[#0F1422] border border-[#222E4A] text-center max-w-lg mx-auto">
              <div className="w-16 h-16 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center mx-auto mb-4 text-amber-400">
                <Award className="w-8 h-8" />
              </div>
              <h3 className="text-lg font-bold text-white mb-1">No Certificates Earned Yet</h3>
              <p className="text-xs text-slate-400 leading-relaxed mb-6">
                Score 80% or higher on any lab's 10-question MCQ exam to earn and download your Certificate of Completion.
              </p>
              <button
                onClick={() => handleStartLabQuiz('fuse_lab')}
                className="px-6 py-3 bg-gradient-to-r from-[#D4AF37] to-amber-500 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-black text-sm rounded-xl shadow-xl shadow-amber-950/40 flex items-center gap-2 mx-auto cursor-pointer transition-all active:scale-95"
              >
                <Sparkles className="w-4 h-4" />
                <span>Take Fuse Protection Exam</span>
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {earnedCertificates.map((cert) => {
                const config = LAB_XP_CONFIG[cert.labId] || {};
                return (
                  <motion.div
                    key={cert.id || cert.certId}
                    whileHover={{ y: -3 }}
                    className="p-5 rounded-2xl bg-gradient-to-b from-[#111728] to-[#0A0E1A] border-2 border-[#D4AF37]/60 shadow-xl shadow-amber-950/20 flex flex-col justify-between relative group"
                  >
                    <div>
                      {/* Top Badges */}
                      <div className="flex items-center justify-between mb-3">
                        <span className="text-[10px] font-mono font-black px-2 py-0.5 rounded bg-amber-500/20 text-[#FDE047] border border-[#D4AF37]/50">
                          {cert.standard || config.standard || 'IEC'}
                        </span>
                        <span className="text-[10px] font-mono font-bold text-emerald-400 bg-emerald-950/80 px-2 py-0.5 rounded border border-emerald-700/50">
                          Score: {cert.scorePercent}%
                        </span>
                      </div>

                      <h3 className="text-base font-bold text-white group-hover:text-[#FDE047] transition-colors leading-tight mb-1">
                        {cert.labName || config.name} Certified
                      </h3>

                      <p className="text-xs text-slate-400 font-serif italic mb-3">
                        Awarded to <strong className="text-slate-200 not-italic">{cert.recipientName}</strong>
                      </p>

                      <div className="p-2.5 rounded-xl bg-black/40 border border-white/5 text-[10px] font-mono text-slate-400 space-y-1">
                        <div>ID: <span className="text-slate-300">{cert.certId}</span></div>
                        <div>Date: <span className="text-slate-300">{cert.date}</span></div>
                      </div>
                    </div>

                    <div className="mt-4 pt-3 border-t border-[#242E46] flex items-center justify-between gap-2">
                      <button
                        onClick={() => setSelectedCert(cert)}
                        className="flex-1 py-2 px-3 bg-[#1C253B] hover:bg-[#283552] text-slate-200 hover:text-white text-xs font-bold rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer border border-[#324268]"
                      >
                        <FileCheck2 className="w-3.5 h-3.5 text-amber-400" />
                        <span>Preview & Print</span>
                      </button>

                      <button
                        onClick={() => handleStartLabQuiz(cert.labId)}
                        title="Retake Exam"
                        className="py-2 px-3 bg-[#121828] hover:bg-[#1C253B] text-slate-400 hover:text-white text-xs font-mono rounded-xl transition-all border border-[#202B44] cursor-pointer"
                      >
                        Retake
                      </button>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}
        </div>

        {/* Section 2: Remaining Available Certifications */}
        <div className="pt-6 border-t border-[#1C2538]">
          <h2 className="text-lg font-bold text-white flex items-center gap-2 mb-4">
            <ShieldCheck className="w-5 h-5 text-blue-400" />
            <span>Curriculum Certification Track ({TOTAL_LABS - earnedCertificates.length} Available)</span>
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {LAB_ORDER.map((labKey) => {
              const config = LAB_XP_CONFIG[labKey];
              const isEarned = earnedLabIds.has(labKey);
              if (isEarned) return null; // already shown above

              return (
                <div
                  key={labKey}
                  className="p-4 rounded-2xl bg-[#0D121E] border border-[#1E273C] flex items-center justify-between gap-3 hover:border-blue-500/50 transition-all"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-[#141C2E] border border-[#25324D] flex items-center justify-center text-slate-400 shrink-0">
                      <Lock className="w-4 h-4 text-slate-500" />
                    </div>
                    <div>
                      <div className="text-xs font-bold text-white">
                        {config.name}
                      </div>
                      <div className="text-[10px] font-mono text-slate-400">
                        {config.standard} &bull; +{config.xp} XP
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={() => handleStartLabQuiz(labKey)}
                    className="px-3 py-1.5 bg-gradient-to-r from-blue-600 to-[#5B8DEF] hover:from-blue-500 hover:to-blue-600 text-white font-bold text-xs rounded-xl shadow-md flex items-center gap-1 shrink-0 cursor-pointer"
                  >
                    <span>Take Quiz</span>
                    <ArrowRight className="w-3 h-3" />
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Global Legal & Trademark Disclaimer Footer */}
      <GlobalFooter />

      {/* Selected Certificate Modal Preview */}
      <AnimatePresence>
        {selectedCert && (
          <CertificateModal
            certificateData={selectedCert}
            onClose={() => setSelectedCert(null)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
