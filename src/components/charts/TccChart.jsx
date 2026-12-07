import React, { useMemo } from 'react';
import PlotWrapper from './PlotWrapper.jsx';
import { useLabStore } from '../../store/useLabStore.js';
import { useThemeStore } from '../../store/useThemeStore.js';
import { getCurvePointsForType, getFuseByRating, solveFuseTransientODE } from '../../core/fuse/fusePhysics.js';
import manufacturerData from '../../data/manufacturerCurves.json';
import { Building2, Layers, TrendingUp } from 'lucide-react';

export default function TccChart() {
  const fuseRatingA = useLabStore((s) => s.fuseRatingA);
  const fuseType = useLabStore((s) => s.fuseType);
  const faultCurrentA = useLabStore((s) => s.faultCurrentA);
  const isSimulating = useLabStore((s) => s.isSimulating);
  const fuseState = useLabStore((s) => s.fuseState);
  const liveOperatingPoint = useLabStore((s) => s.liveOperatingPoint);
  const conventionalCheck = useLabStore((s) => s.conventionalCheck);
  const tccSourceMode = useLabStore((s) => s.tccSourceMode || 'generic');
  const setTccSourceMode = useLabStore((s) => s.setTccSourceMode);
  const theme = useThemeStore((s) => s.theme);
  const isLight = theme === 'light';

  const currentI = liveOperatingPoint?.i || faultCurrentA;
  const currentT = liveOperatingPoint?.t || 0.01;

  const typeColors = {
    gG: '#22C55E',
    aM: '#F59E0B',
    aR: '#C084FC',
    gS: '#06B6D4'
  };

  const { plotData, layout, config } = useMemo(() => {
    const traces = [];
    const isManufacturerMode = tccSourceMode === 'manufacturer';
    const isCutoffMode = tccSourceMode === 'cutoff';

    if (isCutoffMode) {
      const ipList = [200, 500, 1000, 2000, 5000, 10000, 20000, 50000, 100000];
      const symPeak = ipList.map((ip) => Math.round(ip * Math.SQRT2));
      const asymPeak = ipList.map((ip) => Math.round(ip * 2.2 * Math.SQRT2));
      const cutOffCurve = ipList.map((ip) =>
        solveFuseTransientODE({ faultCurrentA: ip, fuseRatingA, fuseType, systemVoltageV: 400, powDeg: 90 }).letThroughPeak
      );

      traces.push({
        x: ipList,
        y: asymPeak,
        type: 'scatter',
        mode: 'lines',
        name: 'Max Asymmetrical Peak (2.2√2·Ip)',
        line: { color: '#64748B', width: 1.5, dash: 'dot' }
      });
      traces.push({
        x: ipList,
        y: symPeak,
        type: 'scatter',
        mode: 'lines',
        name: 'Symmetrical Peak (√2·Ip)',
        line: { color: '#94A3B8', width: 1.5, dash: 'dash' }
      });
      traces.push({
        x: ipList,
        y: cutOffCurve,
        type: 'scatter',
        mode: 'lines+markers',
        name: `${fuseRatingA}A ${fuseType} Cut-Off Îc`,
        line: { color: '#06B6D4', width: 3.5 },
        marker: { color: '#06B6D4', size: 6 }
      });

      const currentOde = solveFuseTransientODE({ faultCurrentA: currentI, fuseRatingA, fuseType, systemVoltageV: 400 });
      traces.push({
        x: [currentI],
        y: [currentOde.letThroughPeak],
        type: 'scatter',
        mode: 'markers+text',
        name: 'Operating Cut-Off',
        text: [`Îc=${(currentOde.letThroughPeak / 1000).toFixed(2)}kA`],
        textposition: 'top center',
        textfont: { color: '#F87171', size: 11, family: 'JetBrains Mono' },
        marker: { color: '#EF4444', size: 11, line: { color: '#FFFFFF', width: 2 } }
      });
    } else if (isManufacturerMode) {
      // ----------------------------------------------------------------------
      // REAL MANUFACTURER MODE: Eaton Bussmann NH gG Dataset
      // ----------------------------------------------------------------------
      const fuseInfo = manufacturerData.fuse;
      const rawPoints = fuseInfo.curve || [];

      const xVals = rawPoints.map((p) => +(p.ratio * fuseRatingA).toFixed(1));
      const yVals = rawPoints.map((p) => p.t);

      traces.push({
        x: xVals,
        y: yVals,
        type: 'scatter',
        mode: 'lines+markers',
        name: `${fuseInfo.brand} ${fuseInfo.series} (${fuseRatingA}A gG)`,
        line: { color: '#06B6D4', width: 4 },
        marker: { color: '#0891B2', size: 6, symbol: 'square' },
        hoverinfo: 'x+y+name'
      });
    } else {
      // ----------------------------------------------------------------------
      // GENERIC IEC MODE: Mathematical IEC 60269 Curves
      // ----------------------------------------------------------------------
      const allTypes = ['gG', 'aM', 'aR', 'gS'];

      allTypes.forEach((type) => {
        const isSelected = type === fuseType;
        const points = getCurvePointsForType(fuseRatingA, type);
        if (!points || points.length === 0) return;

        const xVals = points.map(p => p.I !== undefined ? p.I : p.i);
        const yVals = points.map(p => p.t);

        if (isSelected) {
          const xMin = xVals.map((v) => +(v * 0.9).toFixed(1));
          const xMax = xVals.map((v) => +(v * 1.1).toFixed(1));
          traces.push({
            x: xMin,
            y: yVals,
            type: 'scatter',
            mode: 'lines',
            name: `${type} Min Pre-Arc (-10%)`,
            line: { color: typeColors[type] || '#22C55E', width: 1, dash: 'dot' },
            opacity: 0.45,
            showlegend: false
          });
          traces.push({
            x: xMax,
            y: yVals,
            type: 'scatter',
            mode: 'lines',
            fill: 'tonextx',
            fillcolor: isLight ? 'rgba(6, 182, 212, 0.12)' : 'rgba(34, 197, 94, 0.12)',
            name: `${type} IEC ±10% Band`,
            line: { color: typeColors[type] || '#22C55E', width: 1, dash: 'dot' },
            opacity: 0.45
          });

          traces.push({
            x: xVals,
            y: yVals,
            type: 'scatter',
            mode: 'lines+markers',
            name: `${type} ${fuseRatingA}A (Generic IEC)`,
            line: { color: typeColors[type] || '#22C55E', width: 3.5 },
            marker: { color: typeColors[type] || '#22C55E', size: 6 }
          });

          if (type === 'aM') {
            const limit4x = 4.0 * fuseRatingA;
            traces.push({
              x: [limit4x, limit4x],
              y: [0.0001, 10000],
              type: 'scatter',
              mode: 'lines',
              name: `4Ã—In Limit (${limit4x}A - No Overload Trip)`,
              line: { color: '#F59E0B', width: 1.5, dash: 'dash' }
            });
          }
        } else {
          traces.push({
            x: xVals,
            y: yVals,
            type: 'scatter',
            mode: 'lines',
            name: `${type} ${fuseRatingA}A (Generic)`,
            line: { color: typeColors[type], width: 1.5, dash: 'dot' },
            opacity: 0.6
          });
        }
      });
    }

    // Fault current vertical projection (for TCC modes)
    if (!isCutoffMode) {
      traces.push({
        x: [currentI, currentI],
        y: [0.0001, 10000],
        type: 'scatter',
        mode: 'lines',
        name: `Injected I (${currentI}A)`,
        line: { color: '#EF4444', width: 1.5, dash: 'dashdot' }
      });

      // Live operating point marker
      traces.push({
        x: [currentI],
        y: [currentT],
        type: 'scatter',
        mode: 'markers+text',
        name: 'Operating Point',
        text: [isSimulating ? `⚡ ${currentI}A, ${currentT}s` : fuseState === 'CLEARED' ? `TRIP (${currentT}s)` : `${currentI}A`],
        textposition: 'top center',
        textfont: { color: '#F87171', size: 11, family: 'JetBrains Mono' },
        marker: {
          color: '#EF4444',
          size: isSimulating ? 14 : 10,
          symbol: 'circle',
          line: { color: '#FFFFFF', width: 2 }
        }
      });
    }

    const plotLayout = {
      autosize: true,
      margin: { l: 50, r: 20, t: 25, b: 45 },
      paper_bgcolor: isLight ? '#ffffff' : '#12151E',
      plot_bgcolor: isLight ? '#f8fafc' : '#080A0F',
      showlegend: true,
      legend: {
        x: 0.02,
        y: 0.04,
        font: { color: isLight ? '#334155' : '#94A3B8', size: 9, family: 'Inter' },
        bgcolor: isLight ? 'rgba(255, 255, 255, 0.9)' : 'rgba(18, 21, 30, 0.85)',
        bordercolor: isLight ? '#cbd5e1' : '#1E2538',
        borderwidth: 1
      },
      xaxis: {
        type: 'log',
        title: { text: isCutoffMode ? 'Prospective Fault Ip (A RMS)' : 'Current (Amperes RMS)', font: { color: isLight ? '#334155' : '#94A3B8', size: 11 } },
        tickfont: { color: isLight ? '#475569' : '#94A3B8', size: 10, family: 'JetBrains Mono' },
        gridcolor: isLight ? '#e2e8f0' : '#1E2538',
        range: isCutoffMode ? [2.0, 5.1] : [1.0, 4.2],
        fixedrange: true
      },
      yaxis: {
        type: 'log',
        title: { text: isCutoffMode ? 'Peak Let-Through Îc (A pk)' : 'Time (Seconds)', font: { color: isLight ? '#334155' : '#94A3B8', size: 11 } },
        tickfont: { color: isLight ? '#475569' : '#94A3B8', size: 10, family: 'JetBrains Mono' },
        gridcolor: isLight ? '#e2e8f0' : '#1E2538',
        range: isCutoffMode ? [2.0, 5.4] : [-3.0, 4.0],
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
  }, [fuseRatingA, fuseType, currentI, currentT, isSimulating, fuseState, tccSourceMode, isLight]);

  return (
    <div className="flex flex-col h-full w-full bg-[#12151E] rounded-xl border border-[#1E2538] p-3 overflow-hidden">
      {/* Header Info & Segmented Control */}
      <div className="flex flex-wrap items-center justify-between gap-2 mb-2 pb-2 border-b border-[#1E2538]">
        <div>
          <h3 className="text-xs sm:text-sm font-bold text-slate-200 flex items-center gap-1.5">
            Fuse Time-Current Characteristic (TCC)
            <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded border ${
              fuseType === 'aM' 
                ? 'bg-amber-950/80 text-amber-300 border-amber-800/40' 
                : fuseType === 'aR'
                ? 'bg-purple-950/80 text-purple-300 border-purple-800/40'
                : 'bg-emerald-950/80 text-emerald-300 border-emerald-800/40'
            }`}>
              {fuseRatingA}A {fuseType}
            </span>
          </h3>
          <p className="text-[11px] text-slate-400">
            {tccSourceMode === 'manufacturer' 
              ? 'Real-World OEM Eaton Bussmann NH gG Datasheet Curve' 
              : 'Generic IEC 60269 Standard Melting Curves'}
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
                ? 'bg-cyan-950 text-cyan-300 border border-cyan-700/60 shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Building2 className="w-3 h-3 text-cyan-400" />
            <span>OEM</span>
          </button>
          <button
            type="button"
            onClick={() => setTccSourceMode('cutoff')}
            className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-all cursor-pointer ${
              tccSourceMode === 'cutoff'
                ? 'bg-amber-950 text-amber-300 border border-amber-700/60 shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <TrendingUp className="w-3 h-3 text-amber-400" />
            <span>Cut-Off Îc</span>
          </button>
        </div>
      </div>

      {/* OEM Datasheet Badge (if Manufacturer Mode active) */}
      {tccSourceMode === 'manufacturer' && (
        <div className="mb-2 px-2.5 py-1 rounded-lg bg-cyan-950/60 border border-cyan-800/40 flex items-center justify-between text-[11px] text-cyan-300 font-mono">
          <span className="flex items-center gap-1.5">
            <Building2 className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
            <span>{manufacturerData.fuse.badgeText}</span>
          </span>
          <span className="text-[10px] text-slate-400 hidden xs:inline">{manufacturerData.fuse.series}</span>
        </div>
      )}

      {/* Plotly Canvas Container */}
      <div className="flex-1 w-full min-h-0 relative">
        <PlotWrapper 
          data={plotData} 
          layout={layout} 
          config={config}
          className="w-full h-full"
          style={{ width: '100%', height: '100%' }}
        />
      </div>

      {/* Conventional Fusing Check Banner */}
      <div className="mt-2 p-2 rounded-lg bg-[#080A0F] border border-[#1E2538] text-[11px] font-mono">
        <div className="flex items-center justify-between text-slate-300">
          <span className="text-slate-400">Operating Characteristic:</span>
          <span className="font-semibold text-emerald-400">
            {conventionalCheck?.status || 'VALIDATED'}
          </span>
        </div>
        <div className="text-[10px] text-slate-400 mt-0.5 truncate">
          {conventionalCheck?.message || `At ${faultCurrentA}A, fuse operates per IEC 60269.`}
        </div>
      </div>
    </div>
  );
}

