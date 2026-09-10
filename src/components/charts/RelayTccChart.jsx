import React, { useMemo, useState, useEffect } from 'react';
import PlotWrapper from './PlotWrapper.jsx';
import { useRelayStore } from '../../store/useRelayStore.js';
import { curves, tripTime, generatePsmTccPoints } from '../../core/relay/idmt.js';
import { RELAY_CURVES, generateRelayTccPoints, calculateRelayTripTime, calculatePsm } from '../../core/relay/relayPhysics.js';
import { Sliders, Activity, Zap, Layers } from 'lucide-react';

export default function RelayTccChart() {
  const ctRatioId = useRelayStore((s) => s.ctRatioId);
  const ctPrimaryA = useRelayStore((s) => s.ctPrimaryA);
  const pickupMultiplier = useRelayStore((s) => s.pickupMultiplier);
  const tms = useRelayStore((s) => s.tms);
  const curveId = useRelayStore((s) => s.curveId);
  const faultCurrentA = useRelayStore((s) => s.faultCurrentA);
  const isSimulating = useRelayStore((s) => s.isSimulating);
  const relayState = useRelayStore((s) => s.relayState);
  const psm = useRelayStore((s) => s.psm);
  const tripTimeSec = useRelayStore((s) => s.tripTimeSec);
  const overlayCurves = useRelayStore((s) => s.overlayCurves);
  const toggleOverlayCurves = useRelayStore((s) => s.toggleOverlayCurves);

  // Mode: 'psm' (X: PSM 1-20, Y: Time 0.1-10s) vs 'current' (X: Amperes RMS, Y: Time)
  const [axisMode, setAxisMode] = useState('psm');

  const [pulse, setPulse] = useState(false);
  useEffect(() => {
    if (isSimulating) {
      const interval = setInterval(() => {
        setPulse((prev) => !prev);
      }, 250);
      return () => clearInterval(interval);
    } else {
      setPulse(false);
    }
  }, [isSimulating]);

  const { plotData, layout, config } = useMemo(() => {
    const currentCurve = curves[curveId] || curves.SI;
    const pickupA = ctPrimaryA * pickupMultiplier;
    const traces = [];

    if (axisMode === 'psm') {
      // ===== PSM MODE (X: 1-20, Y: 0.1-10s log-log) =====

      if (overlayCurves) {
        // OVERLAY ALL 3 IEC CURVES (SI, VI, EI)
        const siPoints = generatePsmTccPoints('SI', tms, 100);
        const viPoints = generatePsmTccPoints('VI', tms, 100);
        const eiPoints = generatePsmTccPoints('EI', tms, 100);

        if (siPoints.length > 0) {
          traces.push({
            x: siPoints.map((p) => p.psm),
            y: siPoints.map((p) => p.timeSec),
            type: 'scatter',
            mode: 'lines',
            name: `Standard Inverse (SI) â€¢ TDS=${tms.toFixed(2)}`,
            line: { color: '#3B82F6', width: curveId === 'SI' ? 4 : 2.5 },
            hoverinfo: 'x+y+name'
          });
        }

        if (viPoints.length > 0) {
          traces.push({
            x: viPoints.map((p) => p.psm),
            y: viPoints.map((p) => p.timeSec),
            type: 'scatter',
            mode: 'lines',
            name: `Very Inverse (VI) â€¢ TDS=${tms.toFixed(2)}`,
            line: { color: '#10B981', width: curveId === 'VI' ? 4 : 2.5 },
            hoverinfo: 'x+y+name'
          });
        }

        if (eiPoints.length > 0) {
          traces.push({
            x: eiPoints.map((p) => p.psm),
            y: eiPoints.map((p) => p.timeSec),
            type: 'scatter',
            mode: 'lines',
            name: `Extremely Inverse (EI) â€¢ TDS=${tms.toFixed(2)}`,
            line: { color: '#EC4899', width: curveId === 'EI' ? 4 : 2.5 },
            hoverinfo: 'x+y+name'
          });
        }
      } else {
        // SINGLE SELECTED CURVE
        const activePsmPoints = generatePsmTccPoints(curveId, tms, 120);
        if (activePsmPoints.length > 0) {
          traces.push({
            x: activePsmPoints.map((p) => p.psm),
            y: activePsmPoints.map((p) => p.timeSec),
            type: 'scatter',
            mode: 'lines',
            name: `${currentCurve.name} (TDS=${tms.toFixed(2)})`,
            line: { color: currentCurve.color || '#3B82F6', width: 3.5 },
            hoverinfo: 'x+y+name'
          });
        }

        // Baseline Ghost Reference
        if (curveId !== 'SI') {
          const siPoints = generatePsmTccPoints('SI', tms, 80);
          if (siPoints.length > 0) {
            traces.push({
              x: siPoints.map((p) => p.psm),
              y: siPoints.map((p) => p.timeSec),
              type: 'scatter',
              mode: 'lines',
              name: 'SI (Ghost Reference)',
              line: { color: '#3B82F6', width: 1.5, dash: 'dot' },
              opacity: 0.35,
              hoverinfo: 'x+y+name'
            });
          }
        }
      }

      // Pickup Boundary Line at PSM = 1.0
      traces.push({
        x: [1.0, 1.0],
        y: [0.05, 50],
        type: 'scatter',
        mode: 'lines',
        name: 'Pickup Threshold (1.0Ã— Is)',
        line: { color: '#64748B', width: 1.5, dash: 'dash' },
        hoverinfo: 'name+x'
      });

      // Live Operating Dot (X: PSM, Y: Trip Time)
      if (psm > 1.0 && tripTimeSec !== null && isFinite(tripTimeSec)) {
        traces.push({
          x: [psm],
          y: [tripTimeSec],
          type: 'scatter',
          mode: 'markers',
          name: `Live Dot (${psm.toFixed(2)}Ã—, ${tripTimeSec.toFixed(3)}s)`,
          marker: {
            size: pulse ? 20 : 15,
            color: isSimulating ? '#F59E0B' : '#EF4444',
            symbol: 'cross',
            line: {
              color: '#FFFFFF',
              width: 2.5
            }
          },
          hoverinfo: 'text',
          text: `<b>LIVE OPERATING POINT</b><br>Fault: ${faultCurrentA}A<br>PSM: <b>${psm.toFixed(2)}Ã—</b><br>Trip Time: <b>${tripTimeSec.toFixed(3)}s</b>`
        });
      }

      const chartLayout = {
        title: {
          text: overlayCurves 
            ? `IDMT Curves Comparison [SI vs VI vs EI] â€¢ TDS=${tms.toFixed(2)}`
            : `IDMT Characteristic â€¢ ${currentCurve.name} [TDS=${tms.toFixed(2)}]`,
          font: { color: '#F1F5F9', size: 12, family: 'monospace' },
          x: 0.05
        },
        paper_bgcolor: '#0c0f17',
        plot_bgcolor: '#080A0F',
        xaxis: {
          title: { text: 'Plug Setting Multiplier (PSM = I / Is)', font: { color: '#94A3B8', size: 11, family: 'monospace' } },
          type: 'log',
          range: [Math.log10(1), Math.log10(20)],
          tickvals: [1, 1.5, 2, 3, 5, 7, 10, 15, 20],
          ticktext: ['1', '1.5', '2', '3', '5', '7', '10', '15', '20'],
          tickfont: { color: '#64748B', size: 9, family: 'monospace' },
          gridcolor: '#1E2538',
          zerolinecolor: '#334155'
        },
        yaxis: {
          title: { text: 'Operating Time (Seconds)', font: { color: '#94A3B8', size: 11, family: 'monospace' } },
          type: 'log',
          range: [Math.log10(0.1), Math.log10(10)],
          tickvals: [0.1, 0.2, 0.5, 1.0, 2.0, 5.0, 10.0],
          ticktext: ['0.1s', '0.2s', '0.5s', '1.0s', '2.0s', '5.0s', '10s'],
          tickfont: { color: '#64748B', size: 9, family: 'monospace' },
          gridcolor: '#1E2538',
          zerolinecolor: '#334155'
        },
        showlegend: true,
        legend: {
          font: { color: '#CBD5E1', size: 9, family: 'monospace' },
          bgcolor: 'rgba(12, 15, 23, 0.85)',
          bordercolor: '#1E2538',
          borderwidth: 1,
          orientation: 'h',
          x: 0,
          y: 1.15
        },
        margin: { l: 55, r: 25, t: 65, b: 45 },
        autosize: true
      };

      const chartConfig = {
        responsive: true,
        displayModeBar: false
      };

      return { plotData: traces, layout: chartLayout, config: chartConfig };
    } else {
      // ===== PRIMARY CURRENT MODE (X: Amperes RMS, Y: Time) =====

      if (overlayCurves) {
        const siPoints = generateRelayTccPoints('SI', ctPrimaryA, pickupMultiplier, tms, 100);
        const viPoints = generateRelayTccPoints('VI', ctPrimaryA, pickupMultiplier, tms, 100);
        const eiPoints = generateRelayTccPoints('EI', ctPrimaryA, pickupMultiplier, tms, 100);

        if (siPoints.length > 0) {
          traces.push({
            x: siPoints.map((p) => p.currentA),
            y: siPoints.map((p) => p.timeSec),
            type: 'scatter',
            mode: 'lines',
            name: `SI (TDS=${tms.toFixed(2)})`,
            line: { color: '#3B82F6', width: 3 },
            hoverinfo: 'x+y+name'
          });
        }
        if (viPoints.length > 0) {
          traces.push({
            x: viPoints.map((p) => p.currentA),
            y: viPoints.map((p) => p.timeSec),
            type: 'scatter',
            mode: 'lines',
            name: `VI (TDS=${tms.toFixed(2)})`,
            line: { color: '#10B981', width: 3 },
            hoverinfo: 'x+y+name'
          });
        }
        if (eiPoints.length > 0) {
          traces.push({
            x: eiPoints.map((p) => p.currentA),
            y: eiPoints.map((p) => p.timeSec),
            type: 'scatter',
            mode: 'lines',
            name: `EI (TDS=${tms.toFixed(2)})`,
            line: { color: '#EC4899', width: 3 },
            hoverinfo: 'x+y+name'
          });
        }
      } else {
        const activePoints = generateRelayTccPoints(curveId, ctPrimaryA, pickupMultiplier, tms, 120);
        if (activePoints.length > 0) {
          traces.push({
            x: activePoints.map((p) => p.currentA),
            y: activePoints.map((p) => p.timeSec),
            type: 'scatter',
            mode: 'lines',
            name: `${currentCurve.name} (TDS=${tms.toFixed(2)})`,
            line: { color: currentCurve.color || '#3B82F6', width: 3.5 },
            hoverinfo: 'x+y+name'
          });
        }
      }

      // Pickup Current Threshold Vertical Line (Is)
      traces.push({
        x: [pickupA, pickupA],
        y: [0.01, 1000],
        type: 'scatter',
        mode: 'lines',
        name: `Pickup Is (${pickupA}A)`,
        line: { color: '#10B981', width: 2, dash: 'dash' },
        hoverinfo: 'name+x'
      });

      // Active Fault Operating Point Crosshair Marker
      if (tripTimeSec !== null && tripTimeSec > 0) {
        traces.push({
          x: [faultCurrentA],
          y: [tripTimeSec],
          type: 'scatter',
          mode: 'markers',
          name: `Live Dot (${faultCurrentA}A, ${tripTimeSec.toFixed(3)}s)`,
          marker: {
            size: pulse ? 18 : 14,
            color: isSimulating ? '#F59E0B' : '#EF4444',
            symbol: 'cross',
            line: {
              color: '#FFFFFF',
              width: 2.5
            }
          },
          hoverinfo: 'text',
          text: `Ik: ${faultCurrentA}A<br>PSM: ${psm.toFixed(2)}Ã—<br>Trip Time: ${tripTimeSec.toFixed(3)}s`
        });
      }

      const chartLayout = {
        title: {
          text: overlayCurves
            ? `IDMT Curves Comparison (CT ${ctRatioId}, Is=${pickupA}A, TDS=${tms.toFixed(2)})`
            : `IDMT Curve â€¢ ${currentCurve.name} (CT ${ctRatioId}, Is=${pickupA}A, TDS=${tms.toFixed(2)})`,
          font: { color: '#F1F5F9', size: 12, family: 'monospace' },
          x: 0.05
        },
        paper_bgcolor: '#0c0f17',
        plot_bgcolor: '#080A0F',
        xaxis: {
          title: { text: 'Primary Current (Amperes RMS)', font: { color: '#94A3B8', size: 11, family: 'monospace' } },
          type: 'log',
          range: [Math.log10(Math.max(10, ctPrimaryA * 0.2)), Math.log10(10000)],
          tickfont: { color: '#64748B', size: 9, family: 'monospace' },
          gridcolor: '#1E2538',
          zerolinecolor: '#334155'
        },
        yaxis: {
          title: { text: 'Operating Time (Seconds)', font: { color: '#94A3B8', size: 11, family: 'monospace' } },
          type: 'log',
          range: [Math.log10(0.01), Math.log10(1000)],
          tickfont: { color: '#64748B', size: 9, family: 'monospace' },
          gridcolor: '#1E2538',
          zerolinecolor: '#334155'
        },
        showlegend: true,
        legend: {
          font: { color: '#CBD5E1', size: 9, family: 'monospace' },
          bgcolor: 'rgba(12, 15, 23, 0.85)',
          bordercolor: '#1E2538',
          borderwidth: 1,
          orientation: 'h',
          x: 0,
          y: 1.15
        },
        margin: { l: 55, r: 25, t: 65, b: 45 },
        autosize: true
      };

      const chartConfig = {
        responsive: true,
        displayModeBar: false
      };

      return { plotData: traces, layout: chartLayout, config: chartConfig };
    }
  }, [axisMode, ctRatioId, ctPrimaryA, pickupMultiplier, tms, curveId, faultCurrentA, tripTimeSec, psm, overlayCurves, isSimulating, pulse]);

  return (
    <div className="w-full rounded-2xl bg-[#0c0f17] border border-[#1E2538] p-2 sm:p-3 overflow-hidden shadow-xl">
      {/* Mode Switch Bar & Overlay Toggle */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-1 pb-2 border-b border-[#1E2538] mb-2">
        <div className="flex items-center gap-2">
          <Activity className="w-3.5 h-3.5 text-indigo-400" />
          <span className="text-xs font-mono font-bold text-slate-200">
            {axisMode === 'psm' ? 'IEC IDMT Normalized PSM Plane (1â€“20Ã—)' : 'Primary Current RMS Plane (Amperes)'}
          </span>
        </div>

        <div className="flex items-center gap-2">
          {/* Overlay SI/VI/EI Comparison Button */}
          <button
            type="button"
            onClick={toggleOverlayCurves}
            className={`min-h-[32px] px-2.5 py-1 rounded-lg text-[10px] font-mono font-bold border transition-all flex items-center gap-1.5 cursor-pointer active:scale-95 ${
              overlayCurves
                ? 'bg-linear-to-r from-blue-600 via-emerald-600 to-pink-600 text-white border-white/40 shadow-md ring-1 ring-purple-400'
                : 'bg-[#12151E] text-slate-300 border-[#2B354F] hover:text-white hover:border-slate-500'
            }`}
          >
            <Layers className="w-3 h-3 text-cyan-300" />
            <span>Overlay SI / VI / EI</span>
          </button>

          {/* Plane Mode Selector */}
          <div className="flex items-center gap-1 bg-[#12151E] p-0.5 rounded-lg border border-[#1E2538]">
            <button
              type="button"
              onClick={() => setAxisMode('psm')}
              className={`px-2 py-1 rounded text-[10px] font-mono font-bold cursor-pointer transition-all ${
                axisMode === 'psm'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              PSM (1â€“20)
            </button>
            <button
              type="button"
              onClick={() => setAxisMode('current')}
              className={`px-2 py-1 rounded text-[10px] font-mono font-bold cursor-pointer transition-all ${
                axisMode === 'current'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Amperes (A)
            </button>
          </div>
        </div>
      </div>

      <div className="h-[340px] sm:h-[400px] w-full">
        <PlotWrapper data={plotData} layout={layout} config={config} />
      </div>

      {/* Live Info Footer */}
      <div className="mt-2 pt-2 border-t border-[#1E2538] flex items-center justify-between text-[11px] font-mono text-slate-400 px-1">
        <div className="flex items-center gap-2">
          <span className="text-slate-500">Live Dot:</span>
          <span className="text-indigo-300 font-bold">PSM = {psm.toFixed(2)}Ã—</span>
          <span>â€¢</span>
          <span className="text-emerald-400 font-bold">t = {tripTimeSec ? `${tripTimeSec.toFixed(3)}s` : 'âˆž (No Trip)'}</span>
        </div>
        <div className="text-[10px] text-slate-500 hidden sm:block">
          Drag TDS slider to observe live curve translation
        </div>
      </div>
    </div>
  );
}

