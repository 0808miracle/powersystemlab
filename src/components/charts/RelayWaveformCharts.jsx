import React, { useMemo } from 'react';
import PlotWrapper from './PlotWrapper.jsx';
import LiveOscilloscope from './LiveOscilloscope.jsx';
import { useRelayStore } from '../../store/useRelayStore.js';
import { generateRelayWaveformData } from '../../core/relay/relayPhysics.js';
import { Activity, Zap, Layers, Cpu } from 'lucide-react';

export default function RelayWaveformCharts() {
  const faultCurrentA = useRelayStore((s) => s.faultCurrentA);
  const normalLoadA = useRelayStore((s) => s.normalLoadA || 180);
  const ctPrimaryA = useRelayStore((s) => s.ctPrimaryA);
  const pickupMultiplier = useRelayStore((s) => s.pickupMultiplier);
  const tms = useRelayStore((s) => s.tms);
  const curveId = useRelayStore((s) => s.curveId);
  const psm = useRelayStore((s) => s.psm);
  const tripTimeSec = useRelayStore((s) => s.tripTimeSec);
  const isTripped = useRelayStore((s) => s.relayState === 'TRIPPED');

  const rawWaveformData = useMemo(() => {
    return generateRelayWaveformData(faultCurrentA, ctPrimaryA, pickupMultiplier, tms, curveId, 450);
  }, [faultCurrentA, ctPrimaryA, pickupMultiplier, tms, curveId]);

  // Chart 1: Primary Feeder Current & Secondary CT Current
  const currentChart = useMemo(() => {
    const timeMs = rawWaveformData.map((d) => d.timeMs);
    const primaryA = rawWaveformData.map((d) => d.primaryCurrentA);
    const secondaryA = rawWaveformData.map((d) => d.secondaryCurrentA);

    const data = [
      {
        x: timeMs,
        y: primaryA,
        type: 'scatter',
        mode: 'lines',
        name: 'Primary i_pri(t) (A)',
        line: { color: '#EF4444', width: 2.2 },
        yaxis: 'y1'
      },
      {
        x: timeMs,
        y: secondaryA,
        type: 'scatter',
        mode: 'lines',
        name: 'Secondary i_sec(t) (A / 5A)',
        line: { color: '#06B6D4', width: 2.0, dash: 'solid' },
        yaxis: 'y2'
      }
    ];

    const layout = {
      autosize: true,
      margin: { l: 50, r: 45, t: 30, b: 35 },
      paper_bgcolor: '#12151E',
      plot_bgcolor: '#080A0F',
      title: {
        text: 'CT Primary & Secondary Fault Waveform (50 Hz)',
        font: { color: '#F1F5F9', size: 11, family: 'monospace' },
        x: 0.05
      },
      showlegend: true,
      legend: {
        font: { color: '#CBD5E1', size: 9, family: 'monospace' },
        bgcolor: 'rgba(18, 21, 30, 0.85)',
        orientation: 'h',
        x: 0,
        y: 1.15
      },
      xaxis: {
        title: { text: 'Time (ms)', font: { color: '#64748B', size: 10, family: 'monospace' } },
        tickfont: { color: '#94A3B8', size: 9, family: 'monospace' },
        gridcolor: '#1E2538',
        zerolinecolor: '#334155'
      },
      yaxis: {
        title: { text: 'Primary Current (A)', font: { color: '#EF4444', size: 10, family: 'monospace' } },
        tickfont: { color: '#EF4444', size: 9, family: 'monospace' },
        gridcolor: '#1E2538',
        zerolinecolor: '#334155'
      },
      yaxis2: {
        title: { text: 'Secondary (A)', font: { color: '#06B6D4', size: 10, family: 'monospace' } },
        tickfont: { color: '#06B6D4', size: 9, family: 'monospace' },
        overlaying: 'y',
        side: 'right',
        gridcolor: 'transparent'
      }
    };

    return { data, layout };
  }, [rawWaveformData]);

  // Chart 2: Induction Disc Travel / Digital Accumulator Integration
  const accumulatorChart = useMemo(() => {
    const timeMs = rawWaveformData.map((d) => d.timeMs);
    const travelPercent = rawWaveformData.map((d) => d.diskTravelPercent);
    const tripPulse = rawWaveformData.map((d) => d.tripOutput * 100);

    const data = [
      {
        x: timeMs,
        y: travelPercent,
        type: 'scatter',
        mode: 'lines',
        name: 'Relay Disc Travel / Integrator (%)',
        line: { color: '#10B981', width: 2.5 },
        fill: 'tozeroy',
        fillcolor: 'rgba(16, 185, 129, 0.12)'
      },
      {
        x: timeMs,
        y: tripPulse,
        type: 'scatter',
        mode: 'lines',
        name: 'Trip Output Contact (ANSI 86/94)',
        line: { color: '#F59E0B', width: 2.0, dash: 'dash' }
      }
    ];

    const layout = {
      autosize: true,
      margin: { l: 50, r: 25, t: 30, b: 35 },
      paper_bgcolor: '#12151E',
      plot_bgcolor: '#080A0F',
      title: {
        text: 'Relay Integration Accumulator & Trip Contact Firing',
        font: { color: '#F1F5F9', size: 11, family: 'monospace' },
        x: 0.05
      },
      showlegend: true,
      legend: {
        font: { color: '#CBD5E1', size: 9, family: 'monospace' },
        bgcolor: 'rgba(18, 21, 30, 0.85)',
        orientation: 'h',
        x: 0,
        y: 1.15
      },
      xaxis: {
        title: { text: 'Time (ms)', font: { color: '#64748B', size: 10, family: 'monospace' } },
        tickfont: { color: '#94A3B8', size: 9, family: 'monospace' },
        gridcolor: '#1E2538',
        zerolinecolor: '#334155'
      },
      yaxis: {
        title: { text: 'Travel / Logic Level (%)', font: { color: '#10B981', size: 10, family: 'monospace' } },
        tickfont: { color: '#10B981', size: 9, family: 'monospace' },
        range: [0, 115],
        gridcolor: '#1E2538',
        zerolinecolor: '#334155'
      }
    };

    return { data, layout };
  }, [rawWaveformData]);

  return (
    <div className="space-y-4">
      <LiveOscilloscope
        title="IDMT Relay 11kV 60FPS Scope"
        systemVoltageV={11000}
        loadCurrentA={normalLoadA}
        faultCurrentA={faultCurrentA}
        isTripped={isTripped}
        isSimulating={false}
        tripTimeSec={tripTimeSec}
        arcDurationMs={45}
      />

      {/* Primary/Secondary Waveform */}
      <div className="rounded-2xl bg-[#0c0f17] border border-[#1E2538] p-3 overflow-hidden shadow-lg">
        <div className="h-[210px] w-full">
          <PlotWrapper data={currentChart.data} layout={currentChart.layout} />
        </div>
      </div>

      {/* Integration Accumulator / Trip Output Pulse */}
      <div className="rounded-2xl bg-[#0c0f17] border border-[#1E2538] p-3 overflow-hidden shadow-lg">
        <div className="h-[200px] w-full">
          <PlotWrapper data={accumulatorChart.data} layout={accumulatorChart.layout} />
        </div>
      </div>
    </div>
  );
}
