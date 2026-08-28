import React, { useState } from 'react';
import { useLabStore } from '../../store/useLabStore.js';
import { Activity, LineChart, Share2, Sparkles, Sliders, Play, Layers, Download } from 'lucide-react';
import CanvasOscilloscope from './CanvasOscilloscope.jsx';
import DfrEnvelopeChart from './DfrEnvelopeChart.jsx';

export default function StackedWaveformCharts() {
  const fuseState = useLabStore((s) => s.fuseState);
  const isSimulating = useLabStore((s) => s.isSimulating);
  const faultCurrentA = useLabStore((s) => s.faultCurrentA);
  const loadCurrentA = useLabStore((s) => s.loadCurrentA);
  const fuseRatingA = useLabStore((s) => s.fuseRatingA);
  const systemVoltageV = useLabStore((s) => s.systemVoltageV);
  const preArcingTimeMs = useLabStore((s) => s.preArcingTimeMs);
  const arcingTimeMs = useLabStore((s) => s.arcingTimeMs);
  const totalClearingTimeMs = useLabStore((s) => s.totalClearingTimeMs);
  const elapsedTimeSec = useLabStore((s) => s.elapsedTimeSec);
  const timeLapseSpeed = useLabStore((s) => s.timeLapseSpeed);
  const setTimeLapseSpeed = useLabStore((s) => s.setTimeLapseSpeed);
  const setActiveRightTab = useLabStore((s) => s.setActiveRightTab);

  // View Mode: 'scope' (View A: 60fps CRT Scope) | 'dfr' (View B: DFR Envelope) | 'both' (Stacked Dual)
  const [viewMode, setViewMode] = useState('scope');
  const [powDeg, setPowDeg] = useState(90);

  // Share Event DFR PNG Handler
  const handleShareDfr = () => {
    try {
      if (typeof navigator !== 'undefined' && navigator.share) {
        navigator.share({
          title: 'Power Systems Lab - DFR Event Waveform',
          text: `⚡ Fault Event Captured: ${faultCurrentA}A fault on ${fuseRatingA}A Fuse. Cleared in ${totalClearingTimeMs}ms (IEC 60269 Model).`,
          url: window.location.href
        }).catch(() => {});
      } else {
        const shareText = `⚡ Power Systems Lab DFR Waveform: ${faultCurrentA}A fault on ${fuseRatingA}A Fuse. Pre-arc: ${preArcingTimeMs}ms, Total clearing: ${totalClearingTimeMs}ms. Simulated live at ${window.location.href}`;
        navigator.clipboard.writeText(shareText);
        alert('DFR Event text copied to clipboard! Paste in WhatsApp or chat.');
      }
    } catch (e) {}
  };

  // Share TCC Handler
  const handleShareTcc = () => {
    setActiveRightTab('tcc');
  };

  return (
    <div className="flex flex-col h-full gap-2.5 overflow-hidden select-none">
      {/* SCOPE PRO HEADER: View Mode Switcher */}
      <div className="p-2 bg-[#0c0e15] rounded-xl border border-[#1E2538] flex flex-wrap items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-1 bg-[#141824] p-1 rounded-xl border border-[#232B40]">
          <button
            type="button"
            onClick={() => setViewMode('scope')}
            className={`px-2.5 py-1 rounded-lg text-xs font-mono font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
              viewMode === 'scope'
                ? 'bg-blue-600 text-white shadow-md'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Activity className="w-3.5 h-3.5" />
            <span>Scope (View A)</span>
          </button>

          <button
            type="button"
            onClick={() => setViewMode('dfr')}
            className={`px-2.5 py-1 rounded-lg text-xs font-mono font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
              viewMode === 'dfr'
                ? 'bg-amber-600 text-white shadow-md'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <LineChart className="w-3.5 h-3.5" />
            <span>DFR Envelope (View B)</span>
          </button>

          <button
            type="button"
            onClick={() => setViewMode('both')}
            className={`px-2.5 py-1 rounded-lg text-xs font-mono font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
              viewMode === 'both'
                ? 'bg-purple-600 text-white shadow-md'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>Stacked Dual</span>
          </button>
        </div>
      </div>

      {/* DOCKED SHARE ROW: [Share Event (DFR PNG)] + [Share TCC (PNG)] in ONE row right under view tabs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 shrink-0">
        <button
          type="button"
          onClick={handleShareDfr}
          className="py-2 px-3 rounded-xl bg-[#141A28] hover:bg-[#1C263C] text-emerald-300 border border-emerald-600/50 text-xs font-mono font-bold flex items-center justify-center gap-1.5 cursor-pointer shadow-sm transition-all active:scale-95 min-h-[44px]"
          title="Share DFR event waveform PNG"
        >
          <Share2 className="w-4 h-4 text-emerald-400" />
          <span className="truncate">Share Event (DFR PNG)</span>
        </button>

        <button
          type="button"
          onClick={handleShareTcc}
          className="py-2 px-3 rounded-xl bg-[#141A28] hover:bg-[#1C263C] text-blue-300 border border-blue-600/50 text-xs font-mono font-bold flex items-center justify-center gap-1.5 cursor-pointer shadow-sm transition-all active:scale-95 min-h-[44px]"
          title="View & Share TCC Curve PNG"
        >
          <Download className="w-4 h-4 text-blue-400" />
          <span className="truncate">Share TCC (PNG)</span>
        </button>
      </div>

      {/* Main Waveform Body */}
      <div className="flex-1 min-h-0 overflow-y-auto space-y-3">
        {(viewMode === 'scope' || viewMode === 'both') && (
          <div className={viewMode === 'both' ? 'h-[280px]' : 'h-full min-h-[300px]'}>
            <CanvasOscilloscope
              fuseState={fuseState}
              isSimulating={isSimulating}
              faultCurrentA={faultCurrentA}
              loadCurrentA={loadCurrentA}
              fuseRatingA={fuseRatingA}
              systemVoltageV={systemVoltageV}
              preArcingTimeMs={preArcingTimeMs}
              arcingTimeMs={arcingTimeMs}
              totalClearingTimeMs={totalClearingTimeMs}
              elapsedTimeSec={elapsedTimeSec}
              pointOnWaveDeg={powDeg}
              timeLapseSpeed={timeLapseSpeed}
            />
          </div>
        )}

        {(viewMode === 'dfr' || viewMode === 'both') && (
          <div className={viewMode === 'both' ? 'h-[360px]' : 'h-full min-h-[320px]'}>
            <DfrEnvelopeChart />
          </div>
        )}
      </div>
    </div>
  );
}
