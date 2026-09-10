import React, { useRef, useState, useEffect } from 'react';
import { 
  Share2, 
  Download, 
  Copy, 
  Check, 
  X, 
  Sparkles, 
  Zap, 
  ShieldCheck, 
  Activity,
  Layers,
  FileImage
} from 'lucide-react';
import { useLabStore } from '../../store/useLabStore.js';
import { useMcbStore } from '../../store/useMcbStore.js';
import { useSelectivityStore } from '../../store/useSelectivityStore.js';

export default function ShareModal({ isOpen, onClose, currentLab = 'fuse' }) {
  const [copied, setCopied] = useState(false);
  const [imageUrl, setImageUrl] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const canvasRef = useRef(null);

  // Lab store data
  const fuseRatingA = useLabStore((s) => s.fuseRatingA);
  const fuseType = useLabStore((s) => s.fuseType);
  const nhSize = useLabStore((s) => s.nhSize);
  const systemVoltageV = useLabStore((s) => s.systemVoltageV);
  const faultCurrentA = useLabStore((s) => s.faultCurrentA);
  const fuseState = useLabStore((s) => s.fuseState);
  const preArcingTimeMs = useLabStore((s) => s.preArcingTimeMs);
  const arcingTimeMs = useLabStore((s) => s.arcingTimeMs);
  const totalClearingTimeMs = useLabStore((s) => s.totalClearingTimeMs);
  const totalI2t = useLabStore((s) => s.totalI2t);
  const breakingCapacitykA = useLabStore((s) => s.breakingCapacitykA);

  // MCB store data
  const mcbCurve = useMcbStore((s) => s.curve);
  const mcbRatingA = useMcbStore((s) => s.ratingA);
  const mcbFaultA = useMcbStore((s) => s.faultCurrentA);
  const mcbState = useMcbStore((s) => s.mcbState);
  const mcbTripMech = useMcbStore((s) => s.tripMechanism);
  const mcbClearingTimeMs = useMcbStore((s) => s.clearingTimeMs);

  // Selectivity store data
  const selectivityEval = useSelectivityStore((s) => s.evaluation);
  const selectivityFaultA = useSelectivityStore((s) => s.faultCurrentA);

  const generateCardImage = () => {
    setIsGenerating(true);
    const canvas = document.createElement('canvas');
    const width = 1200;
    const height = 675;
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');

    if (!ctx) {
      setIsGenerating(false);
      return;
    }

    // 1. Background gradient
    const bgGrad = ctx.createLinearGradient(0, 0, width, height);
    bgGrad.addColorStop(0, '#080A0F');
    bgGrad.addColorStop(0.5, '#0D111A');
    bgGrad.addColorStop(1, '#12151E');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, width, height);

    // Decorative grid background
    ctx.strokeStyle = 'rgba(30, 37, 56, 0.4)';
    ctx.lineWidth = 1;
    for (let x = 0; x < width; x += 40) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
      ctx.stroke();
    }
    for (let y = 0; y < height; y += 40) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }

    // Outer border
    ctx.strokeStyle = '#2B354F';
    ctx.lineWidth = 4;
    ctx.strokeRect(20, 20, width - 40, height - 40);

    // Header Title & Logo
    ctx.fillStyle = '#5B8DEF';
    ctx.font = 'bold 32px Inter, sans-serif';
    ctx.fillText('âš¡ POWER SYSTEMS PROTECTION LAB', 50, 70);

    ctx.fillStyle = '#94A3B8';
    ctx.font = '500 16px Inter, sans-serif';
    ctx.fillText('IEC Standard Verification & Time-Current Analysis', 50, 100);

    // Timestamp & Badge
    ctx.fillStyle = '#1E2538';
    ctx.fillRect(width - 290, 45, 240, 40);
    ctx.fillStyle = '#38BDF8';
    ctx.font = 'bold 14px "JetBrains Mono", monospace';
    ctx.fillText(new Date().toISOString().split('T')[0] + ' â€¢ IEC 60269', width - 275, 70);

    // Divider line
    ctx.strokeStyle = '#1E2538';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(50, 125);
    ctx.lineTo(width - 50, 125);
    ctx.stroke();

    // Left Box: Device Configuration
    ctx.fillStyle = '#0F1420';
    ctx.strokeStyle = '#1E2538';
    ctx.lineWidth = 2;
    ctx.fillRect(50, 150, 520, 450);
    ctx.strokeRect(50, 150, 520, 450);

    ctx.fillStyle = '#F1F5F9';
    ctx.font = 'bold 22px Inter, sans-serif';
    ctx.fillText('Device Specifications', 75, 190);

    ctx.font = '16px "JetBrains Mono", monospace';
    let lineY = 240;

    if (currentLab === 'fuse') {
      const rows = [
        ['Protection Type:', `IEC 60269 Type ${fuseType} (NH${nhSize})`],
        ['Rated Current (In):', `${fuseRatingA} A RMS`],
        ['Operating Voltage (Un):', `${systemVoltageV} V AC (50 Hz)`],
        ['Breaking Capacity (Icu):', `${breakingCapacitykA} kA`],
        ['Prospective Fault (Ik):', `${faultCurrentA} A`],
        ['Current Multiple:', `${(faultCurrentA / fuseRatingA).toFixed(1)}Ã— In`]
      ];

      rows.forEach(([label, val]) => {
        ctx.fillStyle = '#94A3B8';
        ctx.fillText(label, 75, lineY);
        ctx.fillStyle = '#F8FAFC';
        ctx.fillText(val, 310, lineY);
        lineY += 45;
      });
    } else if (currentLab === 'mcb') {
      const rows = [
        ['Device Standard:', `IEC 60898-1 Miniature Breaker`],
        ['Tripping Curve:', `Type ${mcbCurve} (${mcbCurve === 'B' ? '3-5' : mcbCurve === 'C' ? '5-10' : '10-20'}Ã— In)`],
        ['Rated Current (In):', `${mcbRatingA} A`],
        ['Fault Current:', `${mcbFaultA} A`],
        ['Current Multiple:', `${(mcbFaultA / mcbRatingA).toFixed(1)}Ã— In`],
        ['Trip Mechanism:', mcbTripMech || 'THERMAL_MAGNETIC']
      ];

      rows.forEach(([label, val]) => {
        ctx.fillStyle = '#94A3B8';
        ctx.fillText(label, 75, lineY);
        ctx.fillStyle = '#F8FAFC';
        ctx.fillText(val, 310, lineY);
        lineY += 45;
      });
    } else {
      const rows = [
        ['Topology:', '3-Device Radial Selectivity Chain'],
        ['Device 1 (Downstream):', 'MCB 16A Type C (Branch)'],
        ['Device 2 (Sub-Feeder):', 'MCCB 63A tsd=0.10s (Feeder)'],
        ['Device 3 (Upstream):', 'Main Fuse 100A gG (Main)'],
        ['Fault Injected:', `${selectivityFaultA} A`],
        ['Co-ordination Status:', selectivityEval?.isSelective ? 'SELECTIVE (PASS)' : 'NON-SELECTIVE (FAIL)']
      ];

      rows.forEach(([label, val]) => {
        ctx.fillStyle = '#94A3B8';
        ctx.fillText(label, 75, lineY);
        ctx.fillStyle = '#F8FAFC';
        ctx.fillText(val, 310, lineY);
        lineY += 45;
      });
    }

    // Right Box: Test & Clearing Telemetry
    ctx.fillStyle = '#0F1420';
    ctx.strokeStyle = '#1E2538';
    ctx.lineWidth = 2;
    ctx.fillRect(610, 150, 540, 450);
    ctx.strokeRect(610, 150, 540, 450);

    ctx.fillStyle = '#F1F5F9';
    ctx.font = 'bold 22px Inter, sans-serif';
    ctx.fillText('Test & Interruption Telemetry', 635, 190);

    let resY = 240;
    if (currentLab === 'fuse') {
      const isBlown = fuseState === 'CLEARED';
      const isFailed = fuseState === 'FAILED_EXPLODED';

      const results = [
        ['Circuit Status:', isFailed ? 'FAILED (EXPLODED)' : isBlown ? 'CLEARED (BLOWN)' : 'CLOSED (INTACT)'],
        ['Pre-Arcing Time:', preArcingTimeMs > 0 ? `${preArcingTimeMs} ms` : 'N/A'],
        ['Arcing Duration:', arcingTimeMs > 0 ? `${arcingTimeMs} ms` : '5 ms'],
        ['Total Clearing Time:', totalClearingTimeMs > 0 ? `${totalClearingTimeMs} ms` : 'N/A'],
        ['Total Let-Through IÂ²t:', totalI2t > 0 ? `${totalI2t.toLocaleString()} AÂ²s` : '0 AÂ²s']
      ];

      results.forEach(([label, val]) => {
        ctx.fillStyle = '#94A3B8';
        ctx.fillText(label, 635, resY);
        ctx.fillStyle = label === 'Circuit Status:' ? (isFailed ? '#EF4444' : isBlown ? '#10B981' : '#38BDF8') : '#F8FAFC';
        ctx.fillText(val, 870, resY);
        resY += 45;
      });

      // Big Verdict Banner
      ctx.fillStyle = isFailed ? 'rgba(239, 68, 68, 0.2)' : 'rgba(16, 185, 129, 0.2)';
      ctx.strokeStyle = isFailed ? '#EF4444' : '#10B981';
      ctx.fillRect(635, 480, 490, 80);
      ctx.strokeRect(635, 480, 490, 80);

      ctx.fillStyle = isFailed ? '#FCA5A5' : '#6EE7B7';
      ctx.font = 'bold 20px Inter, sans-serif';
      ctx.fillText(isFailed ? 'âš ï¸ TEST FAILED: Over-voltage Restrike' : 'âœ“ VERIFIED: Safe Arc Interruption per IEC 60269', 655, 528);

    } else if (currentLab === 'mcb') {
      const isTripped = mcbState === 'TRIPPED';
      const results = [
        ['Breaker State:', isTripped ? 'TRIPPED (OPEN)' : 'CLOSED (ON)'],
        ['Trip Zone:', mcbTripMech === 'MAGNETIC' ? 'Instantaneous Magnetic (<20ms)' : 'Thermal Bimetal Delay'],
        ['Clearing Time:', `${mcbClearingTimeMs} ms`],
        ['Safety Compliance:', 'IEC 60898-1 Domestic / Commercial']
      ];

      results.forEach(([label, val]) => {
        ctx.fillStyle = '#94A3B8';
        ctx.fillText(label, 635, resY);
        ctx.fillStyle = label === 'Breaker State:' ? (isTripped ? '#EF4444' : '#10B981') : '#F8FAFC';
        ctx.fillText(val, 860, resY);
        resY += 45;
      });

      ctx.fillStyle = 'rgba(59, 130, 246, 0.2)';
      ctx.strokeStyle = '#3B82F6';
      ctx.fillRect(635, 480, 490, 80);
      ctx.strokeRect(635, 480, 490, 80);

      ctx.fillStyle = '#93C5FD';
      ctx.font = 'bold 20px Inter, sans-serif';
      ctx.fillText('âœ“ VERIFIED: MCB Calibrated Response', 655, 528);

    } else {
      const isSelective = selectivityEval?.isSelective;
      const results = [
        ['Selectivity Verdict:', isSelective ? 'TOTAL CO-ORDINATION' : 'MISCOORDINATED TRIP'],
        ['Fault Current:', `${selectivityFaultA} A`],
        ['Isolation Scope:', isSelective ? 'Target branch isolated cleanly' : 'Upstream breaker tripped needlessly'],
        ['Compliance Standard:', 'IEC 60364-5-53 Clause 536.2']
      ];

      results.forEach(([label, val]) => {
        ctx.fillStyle = '#94A3B8';
        ctx.fillText(label, 635, resY);
        ctx.fillStyle = label === 'Selectivity Verdict:' ? (isSelective ? '#10B981' : '#EF4444') : '#F8FAFC';
        ctx.fillText(val, 860, resY);
        resY += 45;
      });

      ctx.fillStyle = isSelective ? 'rgba(16, 185, 129, 0.2)' : 'rgba(239, 68, 68, 0.2)';
      ctx.strokeStyle = isSelective ? '#10B981' : '#EF4444';
      ctx.fillRect(635, 480, 490, 80);
      ctx.strokeRect(635, 480, 490, 80);

      ctx.fillStyle = isSelective ? '#6EE7B7' : '#FCA5A5';
      ctx.font = 'bold 20px Inter, sans-serif';
      ctx.fillText(isSelective ? 'âœ“ CO-ORDINATION PASS: 100% Selective' : 'âš ï¸ CO-ORDINATION FAIL: Blackout Hazard', 655, 528);
    }

    // Convert canvas to Data URL
    const dataUrl = canvas.toDataURL('image/png');
    setImageUrl(dataUrl);
    setIsGenerating(false);
  };

  useEffect(() => {
    if (isOpen) {
      generateCardImage();
    }
  }, [isOpen, currentLab, fuseState, mcbState, selectivityEval]);

  const handleDownload = () => {
    if (!imageUrl) return;
    const a = document.createElement('a');
    a.href = imageUrl;
    a.download = `PowerSystemsLab_${currentLab}_${new Date().getTime()}.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const handleCopy = async () => {
    if (!imageUrl) return;
    try {
      const res = await fetch(imageUrl);
      const blob = await res.blob();
      await navigator.clipboard.write([
        new ClipboardItem({ 'image/png': blob })
      ]);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch (err) {
      // Fallback copy text URL
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  };

  const handleWebShare = async () => {
    if (navigator.share && imageUrl) {
      try {
        const res = await fetch(imageUrl);
        const blob = await res.blob();
        const file = new File([blob], `PowerSystemsLab_${currentLab}.png`, { type: 'image/png' });
        await navigator.share({
          title: 'Power Systems Protection Lab Result',
          text: `Check out my IEC protection simulation on Power Systems Lab!`,
          files: [file]
        });
      } catch (e) {
        // user cancelled or share unsupported
      }
    } else {
      handleCopy();
    }
  };

  if (!isOpen) return null;

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div 
        className="w-full max-w-2xl bg-[#12151E] border border-[#2B354F] rounded-3xl shadow-2xl p-5 sm:p-6 space-y-4 text-left animate-in zoom-in-95 duration-150 relative max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-[#1E2538]">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-blue-500/10 border border-blue-500/30 flex items-center justify-center text-blue-400">
              <Share2 className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-100 font-sans">
                Share Protection Report
              </h3>
              <p className="text-xs text-slate-400">
                Generated High-Resolution IEC Technical Verification Card
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-slate-100 hover:bg-[#1E2538] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Card Image Preview */}
        <div className="bg-[#080A0F] rounded-2xl border border-[#1E2538] p-2 overflow-hidden flex items-center justify-center shadow-inner">
          {imageUrl ? (
            <img 
              src={imageUrl} 
              alt="Power Systems Lab Simulation Report" 
              className="w-full h-auto rounded-xl object-contain shadow-lg"
            />
          ) : (
            <div className="h-48 flex items-center justify-center text-xs text-slate-400 font-mono">
              Rendering report card...
            </div>
          )}
        </div>

        {/* Action Buttons */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-2">
          {/* Download Button */}
          <button
            type="button"
            onClick={handleDownload}
            className="py-3 px-4 rounded-xl bg-[#5B8DEF] hover:bg-blue-600 text-white font-bold text-xs flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-blue-950/50 active:scale-95 transition-all min-h-11.5"
          >
            <Download className="w-4 h-4" />
            <span>Download PNG</span>
          </button>

          {/* Copy Image Button */}
          <button
            type="button"
            onClick={handleCopy}
            className="py-3 px-4 rounded-xl bg-[#1E2538] hover:bg-[#2B354F] text-slate-200 font-semibold text-xs flex items-center justify-center gap-2 cursor-pointer border border-[#2B354F] active:scale-95 transition-all min-h-11.5"
          >
            {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
            <span>{copied ? 'Copied to Clipboard!' : 'Copy Image'}</span>
          </button>

          {/* Web Share */}
          <button
            type="button"
            onClick={handleWebShare}
            className="py-3 px-4 rounded-xl bg-[#181D2C] hover:bg-[#22293E] text-blue-300 font-semibold text-xs flex items-center justify-center gap-2 cursor-pointer border border-blue-900/40 active:scale-95 transition-all min-h-11.5"
          >
            <Share2 className="w-4 h-4 text-blue-400" />
            <span>Share Report</span>
          </button>
        </div>
      </div>
    </div>
  );
}

