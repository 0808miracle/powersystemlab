/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo } from 'react';
import PlotWrapper from './PlotWrapper.jsx';
import { useLabStore } from '../../store/useLabStore.js';
import { generateFuseEventRecord } from '../../core/fuse/fusePhysics.js';
import { FileText, Clock, CheckCircle2 } from 'lucide-react';

export default function DfrEnvelopeChart({ className = '' }) {
  const faultCurrentA = useLabStore((s) => s.faultCurrentA);
  const loadCurrentA = useLabStore((s) => s.loadCurrentA);
  const fuseRatingA = useLabStore((s) => s.fuseRatingA);
  const fuseType = useLabStore((s) => s.fuseType);
  const preArcingTimeMs = useLabStore((s) => s.preArcingTimeMs);
  const arcingTimeMs = useLabStore((s) => s.arcingTimeMs);
  const totalClearingTimeMs = useLabStore((s) => s.totalClearingTimeMs);
  const fuseState = useLabStore((s) => s.fuseState);
  const isSimulating = useLabStore((s) => s.isSimulating);
  const systemVoltageV = useLabStore((s) => s.systemVoltageV);
  const fuseVoltageRatingV = useLabStore((s) => s.fuseVoltageRatingV);
  const powDeg = useLabStore((s) => s.powDeg ?? 90);

  // Single Source of Truth Event Record
  const eventRecord = useMemo(() => {
    return generateFuseEventRecord({
      faultCurrentA,
      loadCurrentA,
      fuseRatingA,
      fuseType,
      systemVoltageV,
      fuseVoltageRatingV,
      powDeg
    });
  }, [faultCurrentA, loadCurrentA, fuseRatingA, fuseType, systemVoltageV, fuseVoltageRatingV, powDeg]);

  const dfrChart = useMemo(() => {
    const tMelt = eventRecord.preArcingTimeMs;
    const tArc = eventRecord.arcingTimeMs;
    const tClear = eventRecord.totalClearingTimeMs;

    const isFaulted = isSimulating || fuseState === 'CLEARED' || fuseState === 'FAILED_EXPLODED';
    const iProspective = isFaulted ? faultCurrentA : loadCurrentA;

    // Time points for RMS envelope
    const xTimes = isFinite(tClear)
      ? [-20, 0, 0.1, tMelt, tMelt + 0.1, tClear, tClear + 30]
      : [-20, 0, 100, 200, 300];

    const yRMS = isFaulted && isFinite(tClear)
      ? [loadCurrentA, loadCurrentA, faultCurrentA, faultCurrentA, faultCurrentA * 0.4, 0, 0]
      : [loadCurrentA, loadCurrentA, loadCurrentA, loadCurrentA, loadCurrentA];

    const data = [
      {
        x: xTimes,
        y: yRMS,
        type: 'scatter',
        mode: 'lines+markers',
        name: 'RMS Current Envelope',
        line: { color: '#F59E0B', width: 3, shape: 'hv' },
        marker: { size: 6, color: '#FBBF24' },
        fill: 'tozeroy',
        fillcolor: 'rgba(245, 158, 11, 0.08)'
      }
    ];

    // Vertical Event Flags: F(ault), M(elt), A(rc), C(lear)
    const annotations = isFaulted && isFinite(tClear) ? [
      {
        x: 0,
        y: faultCurrentA * 1.05,
        text: '🚩 F: Fault (0ms)',
        showarrow: true,
        arrowhead: 2,
        ax: -30,
        ay: -25,
        font: { color: '#F87171', size: 10, family: 'JetBrains Mono' },
        arrowcolor: '#EF4444'
      },
      {
        x: tMelt,
        y: faultCurrentA * 0.95,
        text: `⚡ M: Melt (${tMelt.toFixed(1)}ms)`,
        showarrow: true,
        arrowhead: 2,
        ax: 0,
        ay: -35,
        font: { color: '#FBBF24', size: 10, family: 'JetBrains Mono' },
        arrowcolor: '#F59E0B'
      },
      {
        x: tClear,
        y: 20,
        text: `✅ C: Clear (${tClear.toFixed(1)}ms)`,
        showarrow: true,
        arrowhead: 2,
        ax: 30,
        ay: -25,
        font: { color: '#34D399', size: 10, family: 'JetBrains Mono' },
        arrowcolor: '#10B981'
      }
    ] : [];

    const maxY = Math.max(120, iProspective * 1.25);

    const layout = {
      autosize: true,
      margin: { l: 50, r: 25, t: 30, b: 40 },
      paper_bgcolor: '#0C101A',
      plot_bgcolor: '#05080E',
      title: {
        text: 'Digital Fault Recorder (DFR) Event RMS Envelope',
        font: { color: '#FBBF24', size: 11, family: 'Inter' },
        x: 0.05
      },
      annotations,
      showlegend: false,
      xaxis: {
        title: { text: 'Event Time (ms)', font: { color: '#64748B', size: 10 } },
        tickfont: { color: '#94A3B8', size: 9, family: 'JetBrains Mono' },
        gridcolor: '#121C2E',
        zerolinecolor: '#1E2D4A',
        tickmode: 'linear',
        dtick: isFinite(tClear) ? Math.max(5, Math.round((tClear + 40) / 6)) : 50,
        fixedrange: true
      },
      yaxis: {
        title: { text: 'Current RMS (A)', font: { color: '#FBBF24', size: 10 } },
        tickfont: { color: '#FBBF24', size: 9, family: 'JetBrains Mono' },
        gridcolor: '#121C2E',
        zerolinecolor: '#1E2D4A',
        range: [0, maxY],
        fixedrange: true
      }
    };

    return { data, layout };
  }, [faultCurrentA, loadCurrentA, eventRecord, fuseState, isSimulating]);

  const plotConfig = {
    responsive: true,
    displayModeBar: false,
    staticPlot: false,
    scrollZoom: false,
    doubleClick: false
  };

  return (
    <div 
      className={`w-full flex flex-col bg-[#0C101A] rounded-2xl border border-[#1E2538] p-2 space-y-2 select-none ${className}`}
      aria-label={`Digital Fault Recorder RMS Envelope event summary for ${faultCurrentA}A fault on ${fuseRatingA}A ${fuseType} fuse. Regime: ${eventRecord.regime}. Total clearing time: ${eventRecord.totalClearingTimeMs}ms.`}
    >
      <div className="h-[220px] w-full">
        <PlotWrapper
          data={dfrChart.data}
          layout={dfrChart.layout}
          config={plotConfig}
          className="w-full h-full"
          style={{ width: '100%', height: '100%', minHeight: '200px' }}
        />
      </div>

      {/* VIEW B DFR EVENT TABLE BELOW */}
      <div className="bg-[#07090E] p-2.5 rounded-xl border border-[#1E2538] font-mono text-[10px] space-y-1.5">
        <div className="flex items-center justify-between text-slate-300 font-bold border-b border-[#1E2538] pb-1">
          <span className="flex items-center gap-1">
            <FileText className="w-3.5 h-3.5 text-amber-400" />
            DFR Event Parameter Table
          </span>
          <span className="text-[9px] px-1.5 py-0.2 rounded bg-emerald-950 text-emerald-300 border border-emerald-800">
            {eventRecord.regime}
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 text-slate-300">
          <div className="bg-[#0F131F] p-1.5 rounded border border-[#1E2538]">
            <span className="text-slate-400 block text-[9px]">POW Phase (θ)</span>
            <span className="font-bold text-blue-400">{eventRecord.theta}° (Max DC)</span>
          </div>
          <div className="bg-[#0F131F] p-1.5 rounded border border-[#1E2538]">
            <span className="text-slate-400 block text-[9px]">Pre-Arc Melt (t_melt)</span>
            <span className="font-bold text-amber-300">
              {isFinite(eventRecord.preArcingTimeMs) ? `${eventRecord.preArcingTimeMs} ms` : '∞'}
            </span>
          </div>
          <div className="bg-[#0F131F] p-1.5 rounded border border-[#1E2538]">
            <span className="text-slate-400 block text-[9px]">Arc Quench (t_arc)</span>
            <span className="font-bold text-yellow-300">{eventRecord.arcingTimeMs} ms</span>
          </div>
          <div className="bg-[#0F131F] p-1.5 rounded border border-[#1E2538]">
            <span className="text-slate-400 block text-[9px]">Total Clear (t_clear)</span>
            <span className="font-bold text-emerald-400">
              {isFinite(eventRecord.totalClearingTimeMs) ? `${eventRecord.totalClearingTimeMs} ms` : '∞'}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-1.5 text-slate-300 pt-0.5">
          <div className="bg-[#0F131F] p-1.5 rounded border border-[#1E2538]">
            <span className="text-slate-400 block text-[9px]">Let-Through I²t</span>
            <span className="font-bold text-slate-200">{eventRecord.I2t_total.toLocaleString()} A²s</span>
          </div>
          <div className="bg-[#0F131F] p-1.5 rounded border border-[#1E2538]">
            <span className="text-slate-400 block text-[9px]">Peak Let-Through</span>
            <span className="font-bold text-purple-300">{eventRecord.letThroughPeak.toLocaleString()} A</span>
          </div>
          <div className="bg-[#0F131F] p-1.5 rounded border border-[#1E2538]">
            <span className="text-slate-400 block text-[9px]">Arc Voltage Spike</span>
            <span className="font-bold text-amber-400">{eventRecord.arcVpk} V</span>
          </div>
        </div>
      </div>
    </div>
  );
}
