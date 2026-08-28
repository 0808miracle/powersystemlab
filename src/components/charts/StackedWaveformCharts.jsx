import React, { useMemo } from 'react';
import PlotWrapper from './PlotWrapper.jsx';
import { useLabStore } from '../../store/useLabStore.js';
import { Activity, Zap } from 'lucide-react';

export default function StackedWaveformCharts() {
  const waveformSeries = useLabStore((s) => s.waveformSeries);

  // 1. Current vs Time Chart
  const currentChart = useMemo(() => {
    if (!waveformSeries) {
      return { data: [], layout: {} };
    }

    const data = [
      {
        x: waveformSeries.timeMs,
        y: waveformSeries.currentA,
        type: 'scatter',
        mode: 'lines',
        name: 'Current i(t)',
        line: { color: '#EF4444', width: 2.5 },
        fill: 'tozeroy',
        fillcolor: 'rgba(239, 68, 68, 0.08)'
      }
    ];

    const layout = {
      autosize: true,
      margin: { l: 50, r: 20, t: 28, b: 35 },
      paper_bgcolor: '#12151E',
      plot_bgcolor: '#080A0F',
      title: {
        text: 'Current vs Time — i(t)',
        font: { color: '#F87171', size: 11, family: 'Inter' },
        x: 0.05
      },
      showlegend: false,
      xaxis: {
        title: { text: 'Time (ms)', font: { color: '#64748B', size: 10 } },
        tickfont: { color: '#94A3B8', size: 9, family: 'JetBrains Mono' },
        gridcolor: '#1E2538',
        zerolinecolor: '#334155',
        fixedrange: true
      },
      yaxis: {
        title: { text: 'Current (A)', font: { color: '#F87171', size: 10 } },
        tickfont: { color: '#F87171', size: 9, family: 'JetBrains Mono' },
        gridcolor: '#1E2538',
        zerolinecolor: '#334155',
        fixedrange: true
      }
    };

    return { data, layout };
  }, [waveformSeries]);

  // 2. Voltage vs Time Chart
  const voltageChart = useMemo(() => {
    if (!waveformSeries) {
      return { data: [], layout: {} };
    }

    const data = [
      {
        x: waveformSeries.timeMs,
        y: waveformSeries.voltageV,
        type: 'scatter',
        mode: 'lines',
        name: 'Voltage v(t)',
        line: { color: '#5B8DEF', width: 2.5 },
        fill: 'tozeroy',
        fillcolor: 'rgba(91, 141, 239, 0.08)'
      }
    ];

    const layout = {
      autosize: true,
      margin: { l: 50, r: 20, t: 28, b: 35 },
      paper_bgcolor: '#12151E',
      plot_bgcolor: '#080A0F',
      title: {
        text: 'Voltage vs Time — v(t)',
        font: { color: '#93C5FD', size: 11, family: 'Inter' },
        x: 0.05
      },
      showlegend: false,
      xaxis: {
        title: { text: 'Time (ms)', font: { color: '#64748B', size: 10 } },
        tickfont: { color: '#94A3B8', size: 9, family: 'JetBrains Mono' },
        gridcolor: '#1E2538',
        zerolinecolor: '#334155',
        fixedrange: true
      },
      yaxis: {
        title: { text: 'Voltage (V)', font: { color: '#93C5FD', size: 10 } },
        tickfont: { color: '#93C5FD', size: 9, family: 'JetBrains Mono' },
        gridcolor: '#1E2538',
        zerolinecolor: '#334155',
        fixedrange: true
      }
    };

    return { data, layout };
  }, [waveformSeries]);

  const plotConfig = {
    responsive: true,
    displayModeBar: false,
    staticPlot: false,
    scrollZoom: false,
    doubleClick: false
  };

  if (!waveformSeries) {
    return (
      <div className="h-full min-h-[300px] flex flex-col items-center justify-center p-6 text-center bg-[#0a0d14] rounded-2xl border border-[#1E2538] space-y-4">
        <div className="w-12 h-12 rounded-2xl bg-[#12151E] border border-[#1E2538] flex items-center justify-center shadow-lg">
          <Activity className="w-6 h-6 text-slate-500" />
        </div>
        <div className="space-y-1.5 max-w-xs">
          <h4 className="text-sm font-bold text-slate-200">No Waveform Captured</h4>
          <p className="text-xs text-slate-400 leading-relaxed">
            Click <strong className="text-red-400">INJECT FAULT</strong> to trigger real-time thermal heating and transient oscilloscope capture.
          </p>
        </div>
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#12151E] border border-[#1E2538] text-[11px] font-mono text-slate-400">
          <Zap className="w-3.5 h-3.5 text-amber-400" />
          <span>Physics engine ready (IEC 60269-based model)</span>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full gap-3 overflow-y-auto">
      {/* Chart 1: Current vs Time */}
      <div className="h-[220px] bg-[#0a0d14] rounded-2xl border border-[#1E2538] p-2 flex flex-col shrink-0">
        <PlotWrapper
          data={currentChart.data}
          layout={currentChart.layout}
          config={plotConfig}
          className="w-full h-full"
          style={{ width: '100%', height: '100%', minHeight: '200px' }}
        />
      </div>

      {/* Chart 2: Voltage vs Time */}
      <div className="h-[220px] bg-[#0a0d14] rounded-2xl border border-[#1E2538] p-2 flex flex-col shrink-0">
        <PlotWrapper
          data={voltageChart.data}
          layout={voltageChart.layout}
          config={plotConfig}
          className="w-full h-full"
          style={{ width: '100%', height: '100%', minHeight: '200px' }}
        />
      </div>
    </div>
  );
}
