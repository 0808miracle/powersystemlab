import React, { useState } from 'react';
import { FileDown, Share2, Check, Loader2 } from 'lucide-react';
import { exportProtectionReportPdf } from '../../utils/exportReportPdf.js';
import { trackGaEvent } from '../../utils/analytics.js';

export default function ExportReportButton({ 
  onGetReportData, 
  reportData, 
  className = '',
  label = 'Export Report',
  variant = 'primary'
}) {
  const [isExporting, setIsExporting] = useState(false);
  const [exported, setExported] = useState(false);

  const handleExport = async (e) => {
    e.stopPropagation();
    if (isExporting) return;

    try {
      setIsExporting(true);
      const data = onGetReportData ? onGetReportData() : reportData;
      if (!data) {
        throw new Error('No report data available');
      }

      await exportProtectionReportPdf(data);
      trackGaEvent('pdf_report_exported', { lab_id: data.labId || 'unknown' });
      setExported(true);
      setTimeout(() => setExported(false), 2500);
    } catch (err) {
      console.error('Error generating PDF report:', err);
    } finally {
      setIsExporting(false);
    }
  };

  const isMobile = typeof navigator !== 'undefined' && /Mobi|Android/i.test(navigator.userAgent);

  return (
    <button
      type="button"
      onClick={handleExport}
      disabled={isExporting}
      title="Export 1-Page Engineering Protection Report (PDF / Share)"
      className={`flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl font-mono font-bold text-xs cursor-pointer transition-all duration-200 shadow-md min-h-11 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed ${
        exported
          ? 'bg-emerald-600 text-white shadow-emerald-950/60 ring-1 ring-emerald-400'
          : variant === 'secondary'
          ? 'bg-[#182033] hover:bg-[#222c44] text-slate-200 border border-[#2B3857]'
          : 'bg-linear-to-r from-purple-600 via-indigo-600 to-purple-600 hover:from-purple-500 hover:to-indigo-500 text-white shadow-purple-950/50 border border-purple-400/30'
      } ${className}`}
    >
      {isExporting ? (
        <>
          <Loader2 className="w-4 h-4 animate-spin text-white" />
          <span>Generating PDF...</span>
        </>
      ) : exported ? (
        <>
          <Check className="w-4 h-4 text-white" />
          <span>Report Exported!</span>
        </>
      ) : (
        <>
          {isMobile ? <Share2 className="w-4 h-4 text-purple-200" /> : <FileDown className="w-4 h-4 text-purple-200" />}
          <span>{label}</span>
          <span className="text-[10px] px-1.5 py-0.5 rounded bg-black/30 border border-white/20 text-slate-200">
            PDF
          </span>
        </>
      )}
    </button>
  );
}

