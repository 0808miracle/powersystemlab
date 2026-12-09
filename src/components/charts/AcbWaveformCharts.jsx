import React, { useMemo } from 'react';
import PlotWrapper from './PlotWrapper.jsx';
import LiveOscilloscope from './LiveOscilloscope.jsx';
import { useAcbStore } from '../../store/useAcbStore.js';
import { Activity, Zap, Layers } from 'lucide-react';

export default function AcbWaveformCharts() {
  const waveformSeries = useAcbStore((s) => s.waveformSeries);
  const faultCurrentA = useAcbStore((s) => s.faultCurrentA);
  const loadCurrentA = useAcbStore((s) => s.loadCurrentA);
  const systemVoltageV = useAcbStore((s) => s.systemVoltageV);
  const acbState = useAcbStore((s) => s.acbState);
  const isSimulating = useAcbStore((s) => s.isSimulating);
  const tripTimeSec = useAcbStore((s) => s.tripTimeSec);
  const timeLapseSpeed = useAcbStore((s) => s.timeLapseSpeed ?? 1);
  const isFaultActive = useAcbStore((s) => s.isFaultActive);
  const totalI2t = useAcbStore((s) => s.totalI2t);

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
        name: 'Fault Current i(t)',
        line: { color: '#EF4444', width: 2.5 },
        fill: 'tozeroy',
        fillcolor: 'rgba(239, 68, 68, 0.08)'
      }
    ];

    const layout = {
      autosize: true,
      margin: { l: 55, r: 20, t: 28, b: 35 },
      paper_bgcolor: '#12151E',
      plot_bgcolor: '#080A0F',
      title: {
        text: 'Heavy Fault Current Interruption — i(t)',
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

  // 2. Voltage & Arc Voltage Chart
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
        name: 'System Voltage v(t)',
        line: { color: '#3B82F6', width: 2.0 }
      },
      {
        x: waveformSeries.timeMs,
        y: waveformSeries.arcVoltageV,
        type: 'scatter',
        mode: 'lines',
        name: 'Arc Chute Voltage v_arc(t)',
        line: { color: '#F59E0B', width: 2.5, dash: 'dot' }
      }
    ];

    const layout = {
      autosize: true,
      margin: { l: 55, r: 20, t: 28, b: 35 },
      paper_bgcolor: '#12151E',
      plot_bgcolor: '#080A0F',
      title: {
        text: 'Bus Voltage & Arc Chute De-Ion Splitting — v(t)',
        font: { color: '#93C5FD', size: 11, family: 'Inter' },
        x: 0.05
      },
      showlegend: true,
      legend: {
        orientation: 'h',
        x: 0,
        y: 1.15,
        font: { color: '#94A3B8', size: 9 }
      },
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

  // 3. I²t Energy Let-Through Chart
  const energyChart = useMemo(() => {
    if (!waveformSeries) {
      return { data: [], layout: {} };
    }

    const data = [
      {
        x: waveformSeries.timeMs,
        y: waveformSeries.i2tA2s,
        type: 'scatter',
        mode: 'lines',
        name: 'Let-Through I²t',
        line: { color: '#10B981', width: 2.5 },
        fill: 'tozeroy',
        fillcolor: 'rgba(16, 185, 129, 0.08)'
      }
    ];

    const layout = {
      autosize: true,
      margin: { l: 65, r: 20, t: 28, b: 35 },
      paper_bgcolor: '#12151E',
      plot_bgcolor: '#080A0F',
      title: {
        text: 'Cumulative Thermal Let-Through — ∫ i² dt (A²s)',
        font: { color: '#6EE7B7', size: 11, family: 'Inter' },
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
        title: { text: 'Energy (A²s)', font: { color: '#6EE7B7', size: 10 } },
        tickfont: { color: '#6EE7B7', size: 9, family: 'JetBrains Mono' },
        gridcolor: '#1E2538',
        zerolinecolor: '#334155',
        fixedrange: true
      }
    };

    return { data, layout };
  }, [waveformSeries]);

  const config = {
    responsive: true,
    displayModeBar: false
  };

  return (
    <div className="w-full space-y-3 p-1">
      <LiveOscilloscope
        title="ACB MasterPact 60FPS Scope"
        systemVoltageV={systemVoltageV}
        loadCurrentA={loadCurrentA}
        faultCurrentA={faultCurrentA}
        isTripped={acbState === 'TRIPPED'}
        isSimulating={isSimulating}
        tripTimeSec={tripTimeSec}
        arcDurationMs={12}
        timeLapseSpeed={timeLapseSpeed}
      />

      {!waveformSeries ? (
        <div className="w-full bg-[#0A0D14] rounded-2xl border border-[#1E2538] p-4 text-center">
          <p className="text-xs text-slate-400">
            Click <strong className="text-red-400">Inject Fault</strong> above to capture post-fault I²t let-through & arc voltage traces below.
          </p>
        </div>
      ) : (
        <>
          {/* Current Waveform */}
          <div className="h-[180px] w-full bg-[#12151E] rounded-xl border border-[#1E2538] p-1 overflow-hidden shadow-lg">
            <PlotWrapper data={currentChart.data} layout={currentChart.layout} config={config} />
          </div>

          {/* Voltage Waveform */}
          <div className="h-[180px] w-full bg-[#12151E] rounded-xl border border-[#1E2538] p-1 overflow-hidden shadow-lg">
            <PlotWrapper data={voltageChart.data} layout={voltageChart.layout} config={config} />
          </div>

          {/* Energy Let-Through Waveform */}
          <div className="h-[180px] w-full bg-[#12151E] rounded-xl border border-[#1E2538] p-1 overflow-hidden shadow-lg">
            <PlotWrapper data={energyChart.data} layout={energyChart.layout} config={config} />
          </div>
        </>
      )}
    </div>
  );
}
