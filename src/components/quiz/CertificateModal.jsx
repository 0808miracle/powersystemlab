import React, { useRef, useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import html2canvas from 'html2canvas';
import { 
  Award, 
  Download, 
  X, 
  CheckCircle2, 
  ShieldCheck, 
  Calendar, 
  User, 
  Sparkles, 
  ExternalLink,
  Share2
} from 'lucide-react';
import { useQuizStore } from '../../store/useQuizStore.js';
import { LAB_XP_CONFIG } from '../../core/learning/progressConfig.js';
import confetti from 'canvas-confetti';

export default function CertificateModal({ certificateData, onClose }) {
  const showCertModal = useQuizStore((s) => s.showCertModal);
  const closeCertModal = useQuizStore((s) => s.closeCertModal);
  const activeLabId = useQuizStore((s) => s.activeLabId);
  const score = useQuizStore((s) => s.score);
  const scorePercent = useQuizStore((s) => s.scorePercent);
  const userName = useQuizStore((s) => s.userName);
  const setUserName = useQuizStore((s) => s.setUserName);
  const saveCertificate = useQuizStore((s) => s.saveCertificate);

  // If passed as preview from certificates page
  const labId = certificateData?.labId || activeLabId || 'fuse_lab';
  const labConfig = LAB_XP_CONFIG[labId] || { name: 'Fuse Protection', shortName: 'Fuse', standard: 'IEC 60269' };
  
  const [recipient, setRecipient] = useState(certificateData?.recipientName || userName || 'Electrical Engineer');
  const [isDownloading, setIsDownloading] = useState(false);
  const certRef = useRef(null);

  const issueDate = certificateData?.date || new Date().toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });

  const certId = certificateData?.certId || `PSL-${labConfig.shortName?.toUpperCase() || 'ENG'}-${Math.floor(100000 + Math.random() * 900000)}`;
  const finalScore = certificateData?.scorePercent !== undefined ? certificateData.scorePercent : scorePercent;
  const rawScore = certificateData?.score !== undefined ? certificateData.score : score;

  const certTitle = `${labConfig.shortName || 'Power'} Protection Certified - Power Systems Lab`;

  // Trigger celebration confetti on mount if newly earned
  useEffect(() => {
    if (!certificateData) {
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 }
      });
    }
  }, [certificateData]);

  // Auto-save certificate to store
  useEffect(() => {
    if (recipient.trim()) {
      saveCertificate({
        id: certId,
        certId,
        labId,
        labName: labConfig.name,
        shortName: labConfig.shortName,
        standard: labConfig.standard,
        title: certTitle,
        recipientName: recipient.trim(),
        date: issueDate,
        score: rawScore,
        scorePercent: finalScore,
        createdAt: Date.now()
      });
    }
  }, [recipient, certId, labId, labConfig, certTitle, issueDate, rawScore, finalScore, saveCertificate]);

  const handleNameChange = (e) => {
    const val = e.target.value;
    setRecipient(val);
    setUserName(val);
  };

  const handleDownloadPng = async () => {
    if (!certRef.current) return;
    setIsDownloading(true);
    try {
      // Allow DOM to settle
      await new Promise((resolve) => setTimeout(resolve, 150));
      const canvas = await html2canvas(certRef.current, {
        scale: 2.5, // High resolution for crisp printing
        useCORS: true,
        backgroundColor: '#070B14',
        logging: false
      });

      const dataUrl = canvas.toDataURL('image/png');
      const link = document.createElement('a');
      link.download = `${labConfig.shortName || 'Protection'}_Certificate_${recipient.replace(/\s+/g, '_')}.png`;
      link.href = dataUrl;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (err) {
      console.error('Error generating certificate image:', err);
    } finally {
      setIsDownloading(false);
    }
  };

  const handleClose = () => {
    if (onClose) {
      onClose();
    } else {
      closeCertModal();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-black/85 backdrop-blur-md overflow-y-auto">
      <motion.div
        initial={{ scale: 0.92, opacity: 0, y: 20 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.92, opacity: 0, y: 20 }}
        className="w-full max-w-3xl bg-[#0F1422] border border-[#2A3654] rounded-2xl sm:rounded-3xl shadow-2xl overflow-hidden my-auto flex flex-col max-h-[96vh]"
      >
        {/* Modal Top Bar */}
        <div className="px-4 sm:px-6 py-3.5 bg-[#141B2D] border-b border-[#232D46] flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center">
              <Award className="w-4 h-4 text-amber-400" />
            </div>
            <div>
              <h2 className="text-sm sm:text-base font-bold text-white leading-tight">
                Certificate of Achievement
              </h2>
              <p className="text-[11px] text-emerald-400 font-mono flex items-center gap-1 font-semibold">
                <CheckCircle2 className="w-3 h-3" /> Score {finalScore}% (Passed &ge; 80%)
              </p>
            </div>
          </div>
          
          <button
            onClick={handleClose}
            className="w-8 h-8 rounded-xl bg-[#1D263B] hover:bg-[#283552] text-slate-400 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="p-3 sm:p-6 overflow-y-auto flex flex-col gap-4">
          {/* Recipient Name Customizer */}
          <div className="bg-[#172033] p-3 sm:p-4 rounded-xl sm:rounded-2xl border border-[#2B3856] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs sm:text-sm text-slate-300 font-medium">
              <User className="w-4 h-4 text-blue-400" />
              <span>Recipient Name on Certificate:</span>
            </div>
            <input
              type="text"
              value={recipient}
              onChange={handleNameChange}
              placeholder="Your Full Name / Title"
              className="w-full sm:w-64 px-3.5 py-2 text-sm bg-[#0B0F19] text-white font-semibold rounded-xl border border-[#37466B] focus:border-emerald-400 focus:outline-none transition-all placeholder:text-slate-500"
            />
          </div>

          {/* THE CERTIFICATE CANVAS CONTAINER */}
          <div className="overflow-x-auto pb-2 flex justify-center">
            <div
              ref={certRef}
              className="w-[660px] min-w-[660px] h-[460px] bg-gradient-to-br from-[#0A0E1A] via-[#0E1526] to-[#070A12] text-white p-7 rounded-2xl relative border-[6px] border-[#D4AF37] shadow-2xl flex flex-col justify-between overflow-hidden select-none"
              style={{
                boxShadow: '0 0 40px rgba(212, 175, 55, 0.25), inset 0 0 25px rgba(212, 175, 55, 0.15)'
              }}
            >
              {/* Ornate Inner Double Frame */}
              <div className="absolute inset-2.5 border border-[#D4AF37]/50 rounded-xl pointer-events-none" />
              <div className="absolute inset-3.5 border border-[#5B8DEF]/30 rounded-lg pointer-events-none" />

              {/* Background Watermark Crest */}
              <div className="absolute inset-0 flex items-center justify-center opacity-5 pointer-events-none">
                <ShieldCheck className="w-96 h-96 text-amber-300" />
              </div>

              {/* Certificate Header */}
              <div className="text-center relative z-10">
                <div className="flex items-center justify-center gap-2 mb-1">
                  <div className="h-0.5 w-12 bg-gradient-to-r from-transparent to-[#D4AF37]" />
                  <span className="text-[11px] font-mono uppercase tracking-[0.25em] text-[#E5C158] font-bold">
                    POWER SYSTEMS SIMULATION & PROTECTION LAB
                  </span>
                  <div className="h-0.5 w-12 bg-gradient-to-l from-transparent to-[#D4AF37]" />
                </div>

                <h1 className="text-2xl font-serif font-black tracking-wide bg-gradient-to-r from-[#FDE047] via-[#FFF] to-[#E5C158] bg-clip-text text-transparent uppercase mt-1">
                  CERTIFICATE OF COMPLETION
                </h1>
                <p className="text-[11px] font-sans text-slate-400 tracking-wider uppercase mt-0.5">
                  Educational Exercise Completion Record
                </p>
              </div>

              {/* Certificate Center: Recipient & Award */}
              <div className="text-center my-auto relative z-10 py-1">
                <p className="text-xs font-serif italic text-slate-300 mb-1">
                  This is to formally certify that
                </p>
                <div className="inline-block relative">
                  <h2 className="text-2xl sm:text-3xl font-serif font-bold text-white tracking-wide border-b-2 border-[#D4AF37] px-6 pb-1">
                    {recipient || 'Electrical Engineer'}
                  </h2>
                </div>
                <p className="text-xs font-serif italic text-slate-300 mt-2">
                  has completed the educational laboratory exercise in
                </p>
                <div className="mt-1.5 inline-flex items-center gap-2 px-4 py-1 rounded-full bg-gradient-to-r from-amber-500/20 via-blue-500/20 to-amber-500/20 border border-[#D4AF37]/50 shadow-inner">
                  <span className="text-sm font-bold text-[#FDE047] tracking-wide">
                    {labConfig.name} &bull; {labConfig.standard} Methods
                  </span>
                </div>
              </div>

              {/* Certificate Footer with Signatures, Seal & Meta */}
              <div className="relative z-10 flex items-end justify-between pt-2 border-t border-[#D4AF37]/30">
                {/* Left: Issue Meta */}
                <div className="text-left font-mono text-[10px] text-slate-400 space-y-1">
                  <div className="flex items-center gap-1.5">
                    <span className="text-slate-500">ID:</span>
                    <span className="text-slate-300 font-bold">{certId}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-slate-500">Date:</span>
                    <span className="text-slate-300">{issueDate}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-slate-500">Score:</span>
                    <span className="text-emerald-400 font-bold">{finalScore}% ({rawScore}/10)</span>
                  </div>
                </div>

                {/* Center: Gold Foil Seal Badge */}
                <div className="w-18 h-18 rounded-full bg-gradient-to-tr from-[#996515] via-[#D4AF37] to-[#FFF8DC] p-0.5 shadow-xl flex items-center justify-center shrink-0">
                  <div className="w-full h-full rounded-full bg-[#0B0F19] border border-[#D4AF37] flex flex-col items-center justify-center text-center p-1">
                    <Sparkles className="w-4 h-4 text-[#FDE047] mb-0.5" />
                    <span className="text-[7px] font-black uppercase text-[#D4AF37] leading-tight">
                      EDUCATIONAL
                    </span>
                    <span className="text-[6px] font-mono text-slate-300 font-bold">
                      EXERCISE
                    </span>
                  </div>
                </div>

                {/* Right: Signature line */}
                <div className="text-right flex flex-col items-end">
                  <div className="font-serif italic text-sm text-amber-200/90 font-bold mb-0.5">
                    Power Systems Lab
                  </div>
                  <div className="w-36 h-0.5 bg-[#D4AF37]/60 mb-1" />
                  <span className="text-[9px] font-mono uppercase tracking-wider text-slate-400">
                    Educational Simulation Record
                  </span>
                  <span className="text-[8px] font-mono text-slate-500">
                    Independent Study Tool
                  </span>
                </div>
              </div>

              {/* Mandatory Legal Disclaimer */}
              <div className="relative z-10 pt-2 mt-2 border-t border-[#D4AF37]/20 text-[7.5px] font-sans text-slate-400 text-center leading-tight">
                This certificate is issued by PowerSystemLab solely for completing an educational exercise. It is NOT a professional qualification, accreditation, or certification by any standards body, and confers no license to practice engineering.
              </div>
            </div>
          </div>
        </div>

        {/* Modal Bottom Actions */}
        <div className="px-4 sm:px-6 py-3.5 bg-[#141B2D] border-t border-[#232D46] flex flex-col sm:flex-row items-center justify-between gap-3 shrink-0">
          <div className="text-xs text-slate-400 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            <span>Saved in your certificates record</span>
          </div>

          <div className="flex items-center gap-3 w-full sm:w-auto">
            <button
              onClick={handleClose}
              className="flex-1 sm:flex-initial px-4 py-2.5 bg-[#1D263B] hover:bg-[#283552] text-slate-300 hover:text-white text-xs sm:text-sm font-semibold rounded-xl transition-all cursor-pointer"
            >
              Done
            </button>
            <button
              onClick={handleDownloadPng}
              disabled={isDownloading}
              className="flex-1 sm:flex-initial min-h-[44px] px-6 bg-gradient-to-r from-[#D4AF37] to-amber-500 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-black text-xs sm:text-sm rounded-xl shadow-lg shadow-amber-950/40 flex items-center justify-center gap-2 cursor-pointer transition-all active:scale-95 disabled:opacity-50"
            >
              <Download className="w-4 h-4" />
              <span>{isDownloading ? 'Generating Image...' : 'Download as PNG'}</span>
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
