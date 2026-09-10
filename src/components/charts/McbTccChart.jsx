import React, { useMemo } from 'react';
import PlotWrapper from './PlotWrapper.jsx';
import { useMcbStore } from '../../store/useMcbStore.js';
import { getMcbCurvePoints, MCB_CURVES } from '../../core/mcb/mcbPhysics.js';
import manufacturerData from '../../data/manufacturerCurves.json';
import { Building2, Layers } from 'lucide-react';

export default function McbTccChart() {
  const curve = useMcbStore((s) => s.curve);
  const ratingA = useMcbStore((s) => s.ratingA);
  const faultCurrentA = useMcbStore((s) => s.faultCurrentA);
  const isSimulating = useMcbStore((s) => s.isSimulating);
  const mcbState = useMcbStore((s) => s.mcbState);
  const tripMechanism = useMcbStore((s) => s.tripMechanism);
  const liveOperatingPoint = useMcbStore((s) => s.liveOperatingPoint);
  const tccSourceMode = useMcbStore((s) => s.tccSourceMode || 'generic');
  const setTccSourceMode = useMcbStore((s) => s.setTccSourceMode);

  const currentI = liveOperatingPoint?.i || faultCurrentA;
  const currentT = liveOperatingPoint?.t || 0.01;

  const curveColors = {
    B: '#22C55E', // green
    C: '#3B82F6', // blue
    D: '#F59E0B'  // amber
  };

  const { plotData, layout, config } = useMemo(() => {
    const traces = [];
    const isManufacturerMode = tccSourceMode === 'manufacturer';

    if (isManufacturerMode) {
      // ----------------------------------------------------------------------
      // REAL MANUFACTURER MODE: Schneider Electric Acti9 iC60 Dataset
      // ----------------------------------------------------------------------
      const mcbInfo = manufacturerData.mcb;
      const mcbCurves = mcbInfo.curves;

      // Plot Schneider iC60 Type B, C, D curves scaled by current rating
      ['B', 'C', 'D'].forEach((cType) => {
        const isSelected = cType === curve;
        const rawPoints = mcbCurves[cType] || [];
        if (!rawPoints.length) return;

        const xVals = rawPoints.map((p) => +(p.ratio * ratingA).toFixed(1));
        const yVals = rawPoints.map((p) => p.t);

        if (isSelected) {
          traces.push({
            x: xVals,
            y: yVals,
            type: 'scatter',
            mode: 'lines+markers',
            name: `${mcbInfo.brand} ${mcbInfo.series} Type ${cType}${ratingA}`,
            line: { color: curveColors[cType] || '#3B82F6', width: 4 },
            marker: { color: curveColors[cType] || '#3B82F6', size: 6, symbol: 'square' },
            hoverinfo: 'x+y+name'
          });
        } else {
          traces.push({
            x: xVals,
            y: yVals,
            type: 'scatter',
            mode: 'lines',
            name: `${mcbInfo.brand} Type ${cType}${ratingA}`,
            line: { color: curveColors[cType], width: 1.5, dash: 'dot' },
            opacity: 0.45,
            hoverinfo: 'x+y+name'
          });
        }
      });
    } else {
      // ----------------------------------------------------------------------
      // GENERIC IEC MODE: Mathematical IEC 60898-1 Characteristic
      // ----------------------------------------------------------------------
      const activeCurveInfo = MCB_CURVES.find(c => c.id === curve) || MCB_CURVES[1];
      const magMinA = activeCurveInfo.magneticThreshold * ratingA;
      const magMaxA = activeCurveInfo.magneticMax * ratingA;

      const fillColorMap = {
        B: 'rgba(34, 197, 94, 0.22)',
        C: 'rgba(59, 130, 246, 0.22)',
        D: 'rgba(245, 158, 11, 0.22)'
      };

      traces.push({
        x: [magMinA, magMaxA, magMaxA, magMinA, magMinA],
        y: [0.001, 0.001, 10000, 10000, 0.001],
        fill: 'toself',
        fillcolor: fillColorMap[curve] || 'rgba(59, 130, 246, 0.22)',
        line: { color: curveColors[curve] || '#3B82F6', width: 1.5, dash: 'dot' },
        type: 'scatter',
        mode: 'lines',
        name: 'IEC 60898-1 Magnetic Tolerance Band',
        hoverinfo: 'text',
        text: `IEC 60898-1 Magnetic Tolerance Band (${activeCurveInfo.multiplierRange}: ${magMinA}A â€“ ${magMaxA}A)`
      });

      ['B', 'C', 'D'].forEach((cType) => {
        const isSelected = cType === curve;
        const points = getMcbCurvePoints(ratingA, cType);
        if (!points || points.length === 0) return;

        const xVals = points.map(p => p.I);
        const yVals = points.map(p => p.t);

        if (isSelected) {
          traces.push({
            x: xVals,
            y: yVals,
            type: 'scatter',
            mode: 'lines+markers',
            name: `Generic IEC Type ${cType} (${ratingA}A)`,
            line: { color: curveColors[cType] || '#3B82F6', width: 3.5 },
            marker: { color: curveColors[cType] || '#3B82F6', size: 5 }
          });
        } else {
          traces.push({
            x: xVals,
            y: yVals,
            type: 'scatter',
            mode: 'lines',
            name: `Generic IEC Type ${cType} (${ratingA}A)`,
            line: { color: curveColors[cType], width: 1.5, dash: 'dot' },
            opacity: 0.5
          });
        }
      });
    }

    // Reference Line: 1.13 * In Hold
    const nonTripI = +(1.13 * ratingA).toFixed(1);
    traces.push({
      x: [nonTripI, nonTripI],
      y: [0.001, 10000],
      type: 'scatter',
      mode: 'lines',
      name: `1.13Ã—In Hold (${nonTripI}A)`,
      line: { color: '#64748B', width: 1.2, dash: 'dash' }
    });

    // Injected current projection
    traces.push({
      x: [currentI, currentI],
      y: [0.001, 10000],
      type: 'scatter',
      mode: 'lines',
      name: `Injected I (${currentI}A)`,
      line: { color: '#EF4444', width: 1.5, dash: 'dashdot' }
    });

    // Live Operating Point Marker
    traces.push({
      x: [currentI],
      y: [currentT],
      type: 'scatter',
      mode: 'markers+text',
      name: 'Operating Point',
      text: [isSimulating ? `âš¡ ${currentI}A, ${currentT}s` : mcbState === 'TRIPPED' ? `ðŸ’¥ TRIP (${currentT}s)` : `${currentI}A`],
      textposition: 'top center',
      textfont: { color: '#F87171', size: 11, family: 'JetBrains Mono' },
      marker: {
        color: '#EF4444',
        size: isSimulating ? 14 : 10,
        symbol: 'circle',
        line: { color: '#FFFFFF', width: 2 }
      }
    });

    const plotLayout = {
      autosize: true,
      margin: { l: 50, r: 20, t: 25, b: 45 },
      paper_bgcolor: '#12151E',
      plot_bgcolor: '#080A0F',
      showlegend: true,
      legend: {
        x: 0.02,
        y: 0.04,
        font: { color: '#94A3B8', size: 9, family: 'Inter' },
        bgcolor: 'rgba(18, 21, 30, 0.85)',
        bordercolor: '#1E2538',
        borderwidth: 1
      },
      xaxis: {
        type: 'log',
        title: { text: 'Current (Amperes RMS)', font: { color: '#94A3B8', size: 11 } },
        tickfont: { color: '#94A3B8', size: 10, family: 'JetBrains Mono' },
        gridcolor: '#1E2538',
        range: [0.7, 3.8],
        fixedrange: true
      },
      yaxis: {
        type: 'log',
        title: { text: 'Trip Time (Seconds)', font: { color: '#94A3B8', size: 11 } },
        tickfont: { color: '#94A3B8', size: 10, family: 'JetBrains Mono' },
        gridcolor: '#1E2538',
        range: [-2.5, 4.0],
        fixedrange: true
      }
    };

    const plotConfig = {
      responsive: true,
      displayModeBar: false,
      staticPlot: false,
      scrollZoom: false,
      doubleClick: false
    };

    return { plotData: traces, layout: plotLayout, config: plotConfig };
  }, [curve, ratingA, currentI, currentT, isSimulating, mcbState, tccSourceMode]);

  const curveData = MCB_CURVES.find(c => c.id === curve) || MCB_CURVES[1];
  const magThresh = curveData.magneticThreshold * ratingA;

  return (
    <div className="flex flex-col h-full w-full bg-[#12151E] rounded-xl border border-[#1E2538] p-3 overflow-hidden">
      {/* Header Controls & Segmented Mode Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-2 mb-2 pb-2 border-b border-[#1E2538]">
        <div>
          <h3 className="text-xs sm:text-sm font-bold text-slate-200 flex items-center gap-1.5">
            MCB Time-Current Characteristic (TCC)
            <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded border ${
              curve === 'B' 
                ? 'bg-emerald-950/80 text-emerald-300 border-emerald-700/50' 
                : curve === 'C'
                ? 'bg-blue-950/80 text-blue-300 border-blue-700/50'
                : 'bg-amber-950/80 text-amber-300 border-amber-700/50'
            }`}>
              Type {curve}{ratingA}
            </span>
          </h3>
          <p className="text-[11px] text-slate-400">
            {tccSourceMode === 'manufacturer' 
              ? 'Real-World OEM Schneider Acti9 iC60 Datasheet Curve' 
              : 'Generic IEC 60898-1 Standard Dual-Zone TCC'}
          </p>
        </div>

        {/* Segmented Control [ Generic IEC ] [ Real Manufacturer ] */}
        <div className="flex items-center gap-1 bg-[#080A0F] p-1 rounded-xl border border-[#1E2538]">
          <button
            type="button"
            onClick={() => setTccSourceMode('generic')}
            className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-all cursor-pointer ${
              tccSourceMode === 'generic'
                ? 'bg-[#1E2538] text-white shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Layers className="w-3 h-3 text-blue-400" />
            <span>Generic IEC</span>
          </button>
          <button
            type="button"
            onClick={() => setTccSourceMode('manufacturer')}
            className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-all cursor-pointer ${
              tccSourceMode === 'manufacturer'
                ? 'bg-emerald-950 text-emerald-300 border border-emerald-700/60 shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Building2 className="w-3 h-3 text-emerald-400" />
            <span>Real Manufacturer</span>
          </button>
        </div>
      </div>

      {/* OEM Datasheet Badge (if Manufacturer Mode active) */}
      {tccSourceMode === 'manufacturer' && (
        <div className="mb-2 px-2.5 py-1 rounded-lg bg-emerald-950/60 border border-emerald-800/40 flex items-center justify-between text-[11px] text-emerald-300 font-mono">
          <span className="flex items-center gap-1.5">
            <Building2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
            <span>{manufacturerData.mcb.badgeText}</span>
          </span>
          <span className="text-[10px] text-slate-400 hidden xs:inline">{manufacturerData.mcb.series}</span>
        </div>
      )}

      {/* Plotly Canvas Container */}
      <div className="flex-1 w-full min-h-55 max-h-[360px] relative">
        <PlotWrapper 
          data={plotData} 
          layout={layout} 
          config={config}
          className="w-full h-full"
          style={{ width: '100%', height: '100%', minHeight: '220px' }}
        />
      </div>

      {/* Zone Explanations Banner */}
      <div className="mt-2 grid grid-cols-2 gap-2 text-[11px] font-mono">
        <div className="p-2 rounded-lg bg-[#080A0F] border border-[#1E2538]">
          <span className="text-slate-400 block text-[10px]">1. Thermal Overload Zone:</span>
          <span className="text-blue-300 font-semibold">1.13Ã—In to {curveData.magneticThreshold}Ã—In ({magThresh}A)</span>
        </div>
        <div className="p-2 rounded-lg bg-[#080A0F] border border-[#1E2538]">
          <span className="text-slate-400 block text-[10px]">2. Magnetic Instantaneous Zone:</span>
          <span className="text-amber-400 font-semibold">&ge; {curveData.magneticThreshold}Ã—In (&le; 10 ms)</span>
        </div>
      </div>
    </div>
  );
}

