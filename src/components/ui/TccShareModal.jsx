import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Share2, 
  Download, 
  Copy, 
  Check, 
  X, 
  Sparkles, 
  Linkedin, 
  Twitter, 
  Camera, 
  Loader2, 
  Smartphone,
  ExternalLink,
  Zap
} from 'lucide-react';
import html2canvas from 'html2canvas';

export default function TccShareModal({ isOpen, onClose, labName = 'Protection Lab', currentTab = 'fuse_lab' }) {
  const [imageSrc, setImageSrc] = useState(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [copied, setCopied] = useState(false);
  const [shareSuccess, setShareSuccess] = useState(false);
  const [blobFile, setBlobFile] = useState(null);

  useEffect(() => {
    if (isOpen) {
      generateChartImage();
    } else {
      setImageSrc(null);
      setBlobFile(null);
    }
  }, [isOpen]);

  const generateChartImage = async () => {
    setIsGenerating(true);
    try {
      // 1. Try to find the Plotly chart container in the DOM
      const plotlyMod = await import('plotly.js-dist-min').then((m) => m.default || m);
      const plotlyPlot = document.querySelector('.js-plotly-plot') || document.querySelector('[data-tcc-plot]');

      if (plotlyPlot && plotlyMod && plotlyMod.toImage) {
        try {
          const dataUrl = await plotlyMod.toImage(plotlyPlot, {
            format: 'png',
            width: 1200,
            height: 800,
            scale: 2
          });
          setImageSrc(dataUrl);

          // Convert dataURL to Blob / File
          const res = await fetch(dataUrl);
          const blob = await res.blob();
          const file = new File([blob], `TCC-Simulation-${labName.replace(/\s+/g, '-')}.png`, { type: 'image/png' });
          setBlobFile(file);
          setIsGenerating(false);
          return;
        } catch (plotErr) {
          console.warn('Plotly.toImage failed, falling back to html2canvas:', plotErr);
        }
      }

      // 2. Fallback to html2canvas on the chart or main viewport
      const targetContainer = document.querySelector('.tcc-chart-container') || 
                              document.querySelector('main') || 
                              document.body;

      if (targetContainer) {
        const canvas = await html2canvas(targetContainer, {
          backgroundColor: '#0E111A',
          scale: 2,
          logging: false,
          useCORS: true
        });
        const dataUrl = canvas.toDataURL('image/png');
        setImageSrc(dataUrl);

        canvas.toBlob((blob) => {
          if (blob) {
            const file = new File([blob], `TCC-Simulation-${labName.replace(/\s+/g, '-')}.png`, { type: 'image/png' });
            setBlobFile(file);
          }
        }, 'image/png');
      }
    } catch (err) {
      console.error('Error generating TCC image:', err);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleWebShare = async () => {
    const shareText = `âš¡ Simulated ${labName} Time-Current Curve (TCC) on Power Systems Lab:`;
    const shareUrl = window.location.href;

    if (navigator.canShare && blobFile && navigator.canShare({ files: [blobFile] })) {
      try {
        await navigator.share({
          files: [blobFile],
          title: `${labName} - Time Current Curve (TCC)`,
          text: shareText
        });
        setShareSuccess(true);
        setTimeout(() => setShareSuccess(false), 3000);
      } catch (e) {
        if (e.name !== 'AbortError') {
          handleDownload();
        }
      }
    } else if (navigator.share) {
      try {
        await navigator.share({
          title: `${labName} - Time Current Curve (TCC)`,
          text: shareText,
          url: shareUrl
        });
      } catch (e) {}
    } else {
      handleDownload();
    }
  };

  const handleDownload = () => {
    if (!imageSrc) return;
    const link = document.createElement('a');
    link.download = `TCC-Curve-${labName.replace(/[^a-zA-Z0-9]/g, '-')}-${Date.now()}.png`;
    link.href = imageSrc;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleCopyLink = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const handleLinkedInShare = () => {
    const url = encodeURIComponent(window.location.href);
    const summary = encodeURIComponent(`âš¡ Check out my live ${labName} Time-Current Curve (TCC) simulation on Power Systems Lab:`);
    window.open(`https://www.linkedin.com/sharing/share-offsite/?url=${url}&summary=${summary}`, '_blank', 'noopener,noreferrer');
  };

  const handleTwitterShare = () => {
    const text = encodeURIComponent(`âš¡ Just simulated ${labName} Time-Current Curve on Power Systems Lab:`);
    const url = encodeURIComponent(window.location.href);
    window.open(`https://twitter.com/intent/tweet?text=${text}&url=${url}`, '_blank', 'noopener,noreferrer');
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 15 }}
          className="w-full max-w-xl bg-[#101420] border border-[#202738] rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
        >
          {/* Header */}
          <div className="p-5 border-b border-[#1E2538] flex items-center justify-between bg-[#141926]">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-blue-600/20 border border-blue-500/40 flex items-center justify-center text-blue-400 font-bold">
                <Share2 className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm sm:text-base font-bold text-white flex items-center gap-2">
                  <span>Share this TCC Curve</span>
                  <span className="text-[10px] font-mono text-emerald-400 bg-emerald-950/70 border border-emerald-800/60 px-2 py-0.2 rounded-full">
                    Plotly 2Ã— HD
                  </span>
                </h3>
                <p className="text-xs text-slate-400">{labName}</p>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-[#1E2538] transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Body Content */}
          <div className="p-5 overflow-y-auto space-y-4">
            {/* Chart Image Preview */}
            <div className="w-full aspect-[3/2] bg-[#080B12] rounded-2xl border border-[#1E2538] overflow-hidden relative flex items-center justify-center shadow-inner">
              {isGenerating ? (
                <div className="flex flex-col items-center gap-2 text-slate-400 font-mono text-xs">
                  <Loader2 className="w-6 h-6 animate-spin text-blue-400" />
                  <span>Capturing High-Resolution TCC Image...</span>
                </div>
              ) : imageSrc ? (
                <img
                  src={imageSrc}
                  alt={`${labName} Time Current Curve`}
                  className="w-full h-full object-contain"
                />
              ) : (
                <div className="text-xs text-slate-500 font-mono">Chart snapshot preview unavailable</div>
              )}
            </div>

            {/* Actions Grid */}
            <div className="space-y-2.5">
              {/* Primary Mobile / Desktop Share */}
              <button
                type="button"
                onClick={handleWebShare}
                disabled={isGenerating}
                className="w-full min-h-12 rounded-xl bg-linear-to-r from-blue-600 via-indigo-600 to-blue-700 hover:from-blue-500 hover:to-indigo-500 text-white font-bold text-xs sm:text-sm font-mono flex items-center justify-center gap-2 shadow-lg shadow-blue-950/60 cursor-pointer transition-all active:scale-95 disabled:opacity-50"
              >
                <Smartphone className="w-4 h-4 text-blue-200" />
                <span>Share to Apps (WhatsApp / Slack / AirDrop)</span>
              </button>

              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={handleDownload}
                  disabled={isGenerating || !imageSrc}
                  className="p-3 rounded-xl bg-[#171D2B] hover:bg-[#20293D] border border-[#252E42] text-xs font-bold font-mono text-slate-200 flex items-center justify-center gap-2 cursor-pointer transition-all disabled:opacity-50"
                >
                  <Download className="w-4 h-4 text-emerald-400" />
                  <span>Download PNG</span>
                </button>

                <button
                  type="button"
                  onClick={handleCopyLink}
                  className="p-3 rounded-xl bg-[#171D2B] hover:bg-[#20293D] border border-[#252E42] text-xs font-bold font-mono text-slate-200 flex items-center justify-center gap-2 cursor-pointer transition-all"
                >
                  {copied ? (
                    <>
                      <Check className="w-4 h-4 text-emerald-400" />
                      <span className="text-emerald-300">Link Copied!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4 text-blue-400" />
                      <span>Copy Simulation Link</span>
                    </>
                  )}
                </button>
              </div>

              {/* Social Channels */}
              <div className="pt-2 flex items-center justify-center gap-3">
                <span className="text-[11px] font-mono text-slate-500">Quick share:</span>
                <button
                  type="button"
                  onClick={handleLinkedInShare}
                  className="px-3 py-1.5 rounded-lg bg-[#0A66C2]/20 hover:bg-[#0A66C2] text-blue-300 hover:text-white border border-blue-700/50 text-xs font-bold font-mono flex items-center gap-1.5 cursor-pointer transition-all"
                >
                  <Linkedin className="w-3.5 h-3.5" />
                  <span>LinkedIn</span>
                </button>
                <button
                  type="button"
                  onClick={handleTwitterShare}
                  className="px-3 py-1.5 rounded-lg bg-[#1DA1F2]/20 hover:bg-[#1DA1F2] text-sky-300 hover:text-white border border-sky-700/50 text-xs font-bold font-mono flex items-center gap-1.5 cursor-pointer transition-all"
                >
                  <Twitter className="w-3.5 h-3.5" />
                  <span>X / Twitter</span>
                </button>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}

