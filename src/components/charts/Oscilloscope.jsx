import React, { useMemo, useState } from 'react';
import PlotWrapper from './PlotWrapper.jsx';
import { useLabStore } from '../../store/useLabStore.js';
import { Zap, Activity, Eye, Play, ShieldAlert } from 'lucide-react';

export default function Oscilloscope() {
  const transientResults = useLabStore((s) => s.transientResults);
  const fuseState = useLabStore((s) => s.fuseState);
  const triggerFault = useLabStore((s) => s.triggerFault);
  const resetCircuit = useLabStore((s) => s.resetCircuit);
  const isFaultActive = useLabStore((s) => s.isFaultActive);

  const [showProspective, setShowProspective] = useState(true);
  const [showVoltage, setShowVoltage] = useState(true);
  const [showI2t, setShowI2t] = useState(true);

  const { plotData, layout } = useMemo(() => {
    if (!transientResults) return { plotData: [], layout: {} };

    const timeMs = transientResults.timeArr.map(t => t * 1000);
    const data = [];

    // 1. Prospective Current (Uncut full fault waveform with DC offset)
    if (showProspective) {
      data.push({
        x: timeMs,
        y: transientResults.prospectiveCurrentArr,
        type: 'scatter',
        mode: 'lines',
        name: 'Prospective Ik(t)',
        line: { color: 'rgba(239, 68, 68, 0.45)', width: 1.5, dash: 'dot' },
        yaxis: 'y'
      });
    }

    // 2. Actual Cut-Off Fuse Current
    data.push({
      x: timeMs,
      y: transientResults.currentArr,
      type: 'scatter',
      mode: 'lines',
      name: 'Fuse Current i(t)',
      line: { color: '#22C55E', width: 2.5 },
      yaxis: 'y'
    });

    // 3. System & Arc Voltage
    if (showVoltage) {
      data.push({
        x: timeMs,
        y: transientResults.voltageArr,
        type: 'scatter',
        mode: 'lines',
        name: 'Voltage v(t) [V]',
        line: { color: '#5B8DEF', width: 1.5 },
        yaxis: 'y2'
      });
    }

    // 4. Cumulative Let-through Energy I^2*t
    if (showI2t) {
      data.push({
        x: timeMs,
        y: transientResults.i2tArr,
        type: 'scatter',
        mode: 'lines',
        name: '∫ i² dt [A²s]',
        line: { color: '#F59E0B', width: 2, dash: 'dash' },
        yaxis: 'y3'
      });
    }

    const plotLayout = {
      autosize: true,
      margin: { l: 55, r: 55, t: 25, b: 45 },
      paper_bgcolor: '#12151E',
      plot_bgcolor: '#0a0d14',
      showlegend: true,
      legend: {
        orientation: 'h',
        x: 0.05,
        y: 1.15,
        font: { color: '#94A3B8', size: 10 },
        bgcolor: 'transparent'
      },
      xaxis: {
        title: { text: 'Time (milliseconds)', font: { color: '#94A3B8', size: 11 } },
        tickfont: { color: '#94A3B8', size: 10, family: 'JetBrains Mono' },
        gridcolor: '#1E2538',
        zerolinecolor: '#334155'
      },
      yaxis: {
        title: { text: 'Current (Amperes)', font: { color: '#22C55E', size: 11 } },
        tickfont: { color: '#22C55E', size: 10, family: 'JetBrains Mono' },
        gridcolor: '#1E2538',
        zerolinecolor: '#334155'
      },
      yaxis2: {
        title: { text: 'Voltage (V)', font: { color: '#5B8DEF', size: 11 } },
        tickfont: { color: '#5B8DEF', size: 10, family: 'JetBrains Mono' },
        overlaying: 'y',
        side: 'right',
        showgrid: false
      },
      yaxis3: {
        title: { text: 'I²t (A²s)', font: { color: '#F59E0B', size: 11 } },
        tickfont: { color: '#F59E0B', size: 10, family: 'JetBrains Mono' },
        overlaying: 'y',
        side: 'right',
        position: 0.95,
        showgrid: false,
        visible: false // hide axis line to keep plot clean
      }
    };

    return { plotData: data, layout: plotLayout };
  }, [transientResults, showProspective, showVoltage, showI2t]);

  return (
    <div className="flex flex-col h-full w-full bg-[#12151E] rounded-xl border border-[#1E2538] p-3 overflow-hidden">
      {/* Oscilloscope Control Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 mb-2 pb-2 border-b border-[#1E2538]">
        <div>
          <h3 className="text-sm font-bold text-slate-200 flex items-center gap-2">
            <Activity className="w-4 h-4 text-blue-400" />
            Digital Transient Oscilloscope
          </h3>
          <p className="text-[11px] text-slate-400">Sub-cycle arc extinction & DC offset transient dynamics</p>
        </div>

        {/* Channel toggles */}
        <div className="flex items-center gap-1.5 text-xs">
          <button
            onClick={() => setShowProspective(!showProspective)}
            className={`px-2 py-1 rounded text-[11px] font-medium border transition-colors cursor-pointer ${
              showProspective ? 'bg-red-950/60 border-red-800 text-red-300' : 'bg-[#0a0d14] border-[#1e2538] text-slate-500'
            }`}
          >
            Ik(t)
          </button>
          <button
            onClick={() => setShowVoltage(!showVoltage)}
            className={`px-2 py-1 rounded text-[11px] font-medium border transition-colors cursor-pointer ${
              showVoltage ? 'bg-blue-950/60 border-blue-800 text-blue-300' : 'bg-[#0a0d14] border-[#1e2538] text-slate-500'
            }`}
          >
            v(t)
          </button>
          <button
            onClick={() => setShowI2t(!showI2t)}
            className={`px-2 py-1 rounded text-[11px] font-medium border transition-colors cursor-pointer ${
              showI2t ? 'bg-amber-950/60 border-amber-800 text-amber-300' : 'bg-[#0a0d14] border-[#1e2538] text-slate-500'
            }`}
          >
            I²t
          </button>
        </div>
      </div>

      {/* Waveform Plot */}
      <div className="flex-1 w-full min-h-[290px] relative">
        <PlotWrapper 
          data={plotData} 
          layout={layout} 
          className="w-full h-full"
          style={{ width: '100%', height: '100%' }}
        />
      </div>

      {/* High-Precision Transient Analytics Bar */}
      <div className="mt-2 pt-2 border-t border-[#1E2538] grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs font-mono">
        <div className="bg-[#0a0d14] p-2 rounded border border-[#1e2538]">
          <span className="text-slate-400 text-[10px] block">Peak Let-Through (Ip)</span>
          <span className="text-emerald-400 font-bold">
            {transientResults ? `${(transientResults.peakLetThroughA / 1000).toFixed(2)} kA` : '3.20 kA'}
          </span>
        </div>

        <div className="bg-[#0a0d14] p-2 rounded border border-[#1e2538]">
          <span className="text-slate-400 text-[10px] block">Melting Time (tm)</span>
          <span className="text-amber-400 font-bold">
            {transientResults?.meltingTimeSec ? `${(transientResults.meltingTimeSec * 1000).toFixed(2)} ms` : '7.50 ms'}
          </span>
        </div>

        <div className="bg-[#0a0d14] p-2 rounded border border-[#1e2538]">
          <span className="text-slate-400 text-[10px] block">Clearing Time (tc)</span>
          <span className="text-blue-400 font-bold">
            {transientResults?.clearingTimeSec ? `${(transientResults.clearingTimeSec * 1000).toFixed(2)} ms` : '11.8 ms'}
          </span>
        </div>

        <div className="bg-[#0a0d14] p-2 rounded border border-[#1e2538]">
          <span className="text-slate-400 text-[10px] block">Total I²t Cleared</span>
          <span className="text-slate-200 font-bold">
            {transientResults?.totalI2tLetThrough ? Math.round(transientResults.totalI2tLetThrough).toLocaleString() : '18,500'} A²s
          </span>
        </div>
      </div>
    </div>
  );
}
