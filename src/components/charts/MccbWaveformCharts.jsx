import React, { useMemo } from 'react';
import PlotWrapper from './PlotWrapper.jsx';
import LiveOscilloscope from './LiveOscilloscope.jsx';
import { useMccbStore } from '../../store/useMccbStore.js';
import { Activity, Zap } from 'lucide-react';

export default function MccbWaveformCharts() {
  const waveformSeries = useMccbStore((s) => s.waveformSeries);
  const systemVoltageV = useMccbStore((s) => s.systemVoltageV);
  const loadCurrentA = useMccbStore((s) => s.loadCurrentA);
  const faultCurrentA = useMccbStore((s) => s.faultCurrentA);
  const mccbState = useMccbStore((s) => s.mccbState);
  const isSimulating = useMccbStore((s) => s.isSimulating);
  const tripTimeSec = useMccbStore((s) => s.tripTimeSec);
  const timeLapseSpeed = useMccbStore((s) => s.timeLapseSpeed ?? 1);

  // 1. Current vs Time Chart
  const currentChart = useMemo(() => {
    if (!waveformSeries) {
      return { data: [], layout: {} };
    }

    const data = [
      {
        x: waveformSeries.timesMs,
        y: waveformSeries.currentSeries,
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
      margin: { l: 55, r: 20, t: 28, b: 35 },
      paper_bgcolor: '#12151E',
      plot_bgcolor: '#080A0F',
      title: {
        text: 'Fault Current Interruption — i(t)',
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
        x: waveformSeries.timesMs,
        y: waveformSeries.voltageSeries,
        type: 'scatter',
        mode: 'lines',
        name: 'Voltage v(t)',
        line: { color: '#10B981', width: 2.5 },
        fill: 'tozeroy',
        fillcolor: 'rgba(16, 185, 129, 0.08)'
      }
    ];

    const layout = {
      autosize: true,
      margin: { l: 55, r: 20, t: 28, b: 35 },
      paper_bgcolor: '#12151E',
      plot_bgcolor: '#080A0F',
      title: {
        text: 'Terminal & Arc Voltage — v(t)',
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
        title: { text: 'Voltage (V)', font: { color: '#6EE7B7', size: 10 } },
        tickfont: { color: '#6EE7B7', size: 9, family: 'JetBrains Mono' },
        gridcolor: '#1E2538',
        zerolinecolor: '#334155',
        fixedrange: true
      }
    };

    return { data, layout };
  }, [waveformSeries]);

  // 3. Let-Through Energy Integral (I^2 * t)
  const energyChart = useMemo(() => {
    if (!waveformSeries) {
      return { data: [], layout: {} };
    }

    const data = [
      {
        x: waveformSeries.timesMs,
        y: waveformSeries.arcEnergySeries,
        type: 'scatter',
        mode: 'lines',
        name: 'Joule Integral I²t',
        line: { color: '#F59E0B', width: 2.5 },
        fill: 'tozeroy',
        fillcolor: 'rgba(245, 158, 11, 0.08)'
      }
    ];

    const layout = {
      autosize: true,
      margin: { l: 55, r: 20, t: 28, b: 35 },
      paper_bgcolor: '#12151E',
      plot_bgcolor: '#080A0F',
      title: {
        text: 'Let-Through Joule Integral — ∫ i² dt (A²s)',
        font: { color: '#FCD34D', size: 11, family: 'Inter' },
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
        title: { text: 'Energy (A²s)', font: { color: '#FCD34D', size: 10 } },
        tickfont: { color: '#FCD34D', size: 9, family: 'JetBrains Mono' },
        gridcolor: '#1E2538',
        zerolinecolor: '#334155',
        fixedrange: true
      }
    };

    return { data, layout };
  }, [waveformSeries]);

  return (
    <div className="space-y-3 pb-4">
      <LiveOscilloscope
        title="MCCB LSI 60FPS Oscilloscope"
        systemVoltageV={systemVoltageV}
        loadCurrentA={loadCurrentA}
        faultCurrentA={faultCurrentA}
        isTripped={mccbState === 'TRIPPED'}
        isSimulating={isSimulating}
        tripTimeSec={tripTimeSec}
        arcDurationMs={10}
        timeLapseSpeed={timeLapseSpeed}
      />

      {!waveformSeries ? (
        <div className="p-4 rounded-2xl bg-[#0a0d14] border border-[#1E2538] text-center">
          <p className="text-xs text-slate-400">
            Tap <strong className="text-red-400">Inject Fault</strong> to capture multi-channel transient clearing & I²t plots below.
          </p>
        </div>
      ) : (
        <>
          {/* 1. Current Channel */}
          <div className="h-44 sm:h-52 bg-[#0a0d14] rounded-2xl border border-[#1E2538] p-2 overflow-hidden shadow-lg">
            <PlotWrapper
              data={currentChart.data}
              layout={currentChart.layout}
              className="w-full h-full"
            />
          </div>

          {/* 2. Voltage Channel */}
          <div className="h-44 sm:h-52 bg-[#0a0d14] rounded-2xl border border-[#1E2538] p-2 overflow-hidden shadow-lg">
            <PlotWrapper
              data={voltageChart.data}
              layout={voltageChart.layout}
              className="w-full h-full"
            />
          </div>

          {/* 3. Energy Channel */}
          <div className="h-44 sm:h-52 bg-[#0a0d14] rounded-2xl border border-[#1E2538] p-2 overflow-hidden shadow-lg">
            <PlotWrapper
              data={energyChart.data}
              layout={energyChart.layout}
              className="w-full h-full"
            />
          </div>
        </>
      )}
    </div>
  );
}
