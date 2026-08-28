import React, { useMemo, useState, useEffect } from 'react';
import PlotWrapper from './PlotWrapper.jsx';
import { useMccbStore } from '../../store/useMccbStore.js';
import { calculateMccbTripTime } from '../../core/mccb/mccbPhysics.js';
import manufacturerData from '../../data/manufacturerCurves.json';
import { Building2, Layers } from 'lucide-react';

export default function MccbTccChart() {
  const tripUnitType = useMccbStore((s) => s.tripUnitType);
  const ratingA = useMccbStore((s) => s.ratingA);
  const irMultiplier = useMccbStore((s) => s.irMultiplier);
  const isdMultiplier = useMccbStore((s) => s.isdMultiplier);
  const tsdSec = useMccbStore((s) => s.tsdSec);
  const iiMultiplier = useMccbStore((s) => s.iiMultiplier);
  const icukA = useMccbStore((s) => s.icukA);
  const faultCurrentA = useMccbStore((s) => s.faultCurrentA);
  const isSimulating = useMccbStore((s) => s.isSimulating);
  const mccbState = useMccbStore((s) => s.mccbState);
  const tripTimeSec = useMccbStore((s) => s.tripTimeSec);
  const tccSourceMode = useMccbStore((s) => s.tccSourceMode || 'generic');
  const setTccSourceMode = useMccbStore((s) => s.setTccSourceMode);

  // Animation pulse state during fault injection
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
    const In = Number(ratingA);
    const Ir = In * Number(irMultiplier);
    const Isd = Ir * Number(isdMultiplier);
    const Ii = Ir * Number(iiMultiplier);
    const traces = [];
    const isManufacturerMode = tccSourceMode === 'manufacturer';

    if (isManufacturerMode) {
      // ----------------------------------------------------------------------
      // REAL MANUFACTURER MODE: ABB SACE Tmax XT1 Dataset
      // ----------------------------------------------------------------------
      const mccbInfo = manufacturerData.mccb;
      const rawPoints = mccbInfo.curve || [];

      const xVals = rawPoints.map((p) => +(p.ratio * In).toFixed(1));
      const yVals = rawPoints.map((p) => p.t);

      traces.push({
        x: xVals,
        y: yVals,
        type: 'scatter',
        mode: 'lines+markers',
        name: `${mccbInfo.brand} ${mccbInfo.series} (${In}A Frame)`,
        line: { color: '#F87171', width: 4 },
        marker: { color: '#EF4444', size: 6, symbol: 'diamond' },
        hoverinfo: 'x+y+name'
      });
    } else {
      // ----------------------------------------------------------------------
      // GENERIC IEC MODE: Mathematical MCCB LSI Curve (IEC 60947-2)
      // ----------------------------------------------------------------------
      const Tr = 10;
      const kConstant = 1.0;

      // Segment 1: L - Long-Time Inverse Overload Curve
      const lPointsX = [];
      const lPointsY = [];
      const lSteps = 60;
      const minL = Ir * 1.005;
      const maxL = tripUnitType === 'ELECTRONIC_LSI' ? Isd : Ii;
      const logMinL = Math.log10(minL);
      const logMaxL = Math.log10(maxL);
      const stepL = (logMaxL - logMinL) / lSteps;

      for (let s = 0; s <= lSteps; s++) {
        const current = Math.pow(10, logMinL + s * stepL);
        const ratio = current / Ir;
        const denom = Math.pow(ratio, 2) - 1;
        let t = 1000;
        if (denom > 0) {
          t = (kConstant / denom) * Tr;
        }
        if (t > 1000) t = 1000;
        if (t < 0.01) t = 0.01;

        lPointsX.push(Number(current.toFixed(2)));
        lPointsY.push(Number(t.toFixed(4)));
      }

      traces.push({
        x: lPointsX,
        y: lPointsY,
        type: 'scatter',
        mode: 'lines',
        name: `L: Inverse Overload (Ir = ${Ir.toFixed(0)}A)`,
        line: { color: '#10B981', width: 3.5 },
        hoverinfo: 'x+y+name'
      });

      // Segment 2: S - Short-Time Definite Delay
      if (tripUnitType === 'ELECTRONIC_LSI' && Isd < Ii) {
        const sPointsX = [Isd, Isd, Ii * 0.999];
        const sPointsY = [lPointsY[lPointsY.length - 1], tsdSec, tsdSec];

        traces.push({
          x: sPointsX,
          y: sPointsY,
          type: 'scatter',
          mode: 'lines',
          name: `S: Short-Time Delay (Isd = ${Isd.toFixed(0)}A, tsd = ${tsdSec}s)`,
          line: { color: '#3B82F6', width: 3.5 },
          hoverinfo: 'x+y+name'
        });
      }

      // Segment 3: I - Instantaneous Trip
      const iStartTime = tripUnitType === 'ELECTRONIC_LSI' ? tsdSec : lPointsY[lPointsY.length - 1];
      const iPointsX = [Ii, Ii, 10000];
      const iPointsY = [iStartTime, 0.01, 0.01];

      traces.push({
        x: iPointsX,
        y: iPointsY,
        type: 'scatter',
        mode: 'lines',
        name: `I: Instantaneous (Ii = ${Ii.toFixed(0)}A, 0.01s)`,
        line: { color: '#A855F7', width: 3.5 },
        hoverinfo: 'x+y+name'
      });
    }

    // Vertical Setting Threshold Lines (Ir, Isd, Ii)
    traces.push({
      x: [Ir, Ir],
      y: [0.01, 1000],
      type: 'scatter',
      mode: 'lines',
      name: `Ir pickup (${Ir.toFixed(0)}A)`,
      line: { color: '#34D399', width: 1.2, dash: 'dot' },
      hoverinfo: 'name'
    });

    if (tripUnitType === 'ELECTRONIC_LSI') {
      traces.push({
        x: [Isd, Isd],
        y: [0.01, 1000],
        type: 'scatter',
        mode: 'lines',
        name: `Isd pickup (${Isd.toFixed(0)}A)`,
        line: { color: '#60A5FA', width: 1.2, dash: 'dot' },
        hoverinfo: 'name'
      });
    }

    traces.push({
      x: [Ii, Ii],
      y: [0.01, 1000],
      type: 'scatter',
      mode: 'lines',
      name: `Ii pickup (${Ii.toFixed(0)}A)`,
      line: { color: '#C084FC', width: 1.2, dash: 'dot' },
      hoverinfo: 'name'
    });

    // Live Red Dot Operating Point
    const evalResult = calculateMccbTripTime({
      tripUnitType,
      ratingA,
      currentA: faultCurrentA,
      irMultiplier,
      isdMultiplier,
      tsdSec,
      iiMultiplier,
      icukA
    });

    const operatingTripTime = evalResult.isTripped ? evalResult.tripTimeSec : 1000;

    traces.push({
      x: [faultCurrentA, faultCurrentA, 10],
      y: [0.01, operatingTripTime, operatingTripTime],
      type: 'scatter',
      mode: 'lines',
      name: 'Crosshair',
      line: { color: isSimulating ? '#F59E0B' : '#EF4444', width: 1.5, dash: 'dash' },
      hoverinfo: 'none',
      showlegend: false
    });

    const markerText = isSimulating 
      ? `⚡ INJECTING (${faultCurrentA}A → ${operatingTripTime.toFixed(3)}s)`
      : mccbState === 'TRIPPED'
      ? `💥 TRIPPED: ${evalResult.zone} (${operatingTripTime.toFixed(3)}s)`
      : `● ${faultCurrentA}A • ${evalResult.zone} (${operatingTripTime.toFixed(3)}s)`;

    traces.push({
      x: [faultCurrentA],
      y: [operatingTripTime],
      type: 'scatter',
      mode: 'markers+text',
      name: `Operating Point (${faultCurrentA}A, ${operatingTripTime.toFixed(3)}s)`,
      text: [markerText],
      textposition: operatingTripTime <= 0.05 ? 'top right' : 'top center',
      textfont: { 
        color: isSimulating ? '#FBBF24' : '#EF4444', 
        size: 11, 
        family: 'JetBrains Mono',
        weight: 'bold' 
      },
      marker: {
        color: isSimulating ? (pulse ? '#FBBF24' : '#EF4444') : '#EF4444',
        size: isSimulating ? (pulse ? 18 : 13) : (mccbState === 'TRIPPED' ? 14 : 11),
        symbol: 'circle',
        line: { color: '#FFFFFF', width: 2 }
      },
      hoverinfo: 'name'
    });

    const plotLayout = {
      autosize: true,
      margin: { l: 55, r: 25, t: 28, b: 45 },
      paper_bgcolor: '#12151E',
      plot_bgcolor: '#080A0F',
      title: {
        text: tccSourceMode === 'manufacturer' ? 'ABB SACE Tmax XT1 Datasheet TCC' : 'MCCB LSI Time-Current Characteristic (IEC 60947-2)',
        font: { color: '#E2E8F0', size: 12, family: 'Inter' },
        x: 0.05
      },
      showlegend: true,
      legend: {
        orientation: 'h',
        x: 0,
        y: -0.18,
        font: { color: '#94A3B8', size: 9, family: 'JetBrains Mono' }
      },
      xaxis: {
        type: 'log',
        title: { text: 'Current (A, RMS) — Log Scale (10A – 10,000A)', font: { color: '#94A3B8', size: 10 } },
        tickfont: { color: '#94A3B8', size: 9, family: 'JetBrains Mono' },
        gridcolor: '#1E2538',
        zerolinecolor: '#334155',
        range: [Math.log10(10), Math.log10(10000)],
        fixedrange: true
      },
      yaxis: {
        type: 'log',
        title: { text: 'Time (s) — Log Scale (0.01s – 1,000s)', font: { color: '#94A3B8', size: 10 } },
        tickfont: { color: '#94A3B8', size: 9, family: 'JetBrains Mono' },
        gridcolor: '#1E2538',
        zerolinecolor: '#334155',
        range: [Math.log10(0.01), Math.log10(1000)],
        fixedrange: true
      }
    };

    const plotConfig = {
      responsive: true,
      displayModeBar: false,
      staticPlot: false
    };

    return { plotData: traces, layout: plotLayout, config: plotConfig };
  }, [tripUnitType, ratingA, irMultiplier, isdMultiplier, tsdSec, iiMultiplier, icukA, faultCurrentA, isSimulating, mccbState, tripTimeSec, pulse, tccSourceMode]);

  return (
    <div className="w-full h-full min-h-[380px] sm:min-h-[460px] bg-[#0a0d14] rounded-2xl border border-[#1E2538] p-2 overflow-hidden shadow-lg flex flex-col">
      {/* Header Segmented Control Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-2 py-1.5 border-b border-[#1E2538] mb-1">
        <span className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
          MCCB TCC Mode:
        </span>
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
                ? 'bg-rose-950 text-rose-300 border border-rose-700/60 shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Building2 className="w-3 h-3 text-rose-400" />
            <span>Real Manufacturer</span>
          </button>
        </div>
      </div>

      {/* OEM Badge */}
      {tccSourceMode === 'manufacturer' && (
        <div className="mx-2 my-1 px-2.5 py-1 rounded-lg bg-rose-950/60 border border-rose-800/40 flex items-center justify-between text-[11px] text-rose-300 font-mono">
          <span className="flex items-center gap-1.5">
            <Building2 className="w-3.5 h-3.5 text-rose-400 shrink-0" />
            <span>{manufacturerData.mccb.badgeText}</span>
          </span>
          <span className="text-[10px] text-slate-400 hidden xs:inline">{manufacturerData.mccb.series}</span>
        </div>
      )}

      {/* Plot Wrapper */}
      <div className="flex-1 w-full relative">
        <PlotWrapper
          data={plotData}
          layout={layout}
          config={config}
          className="w-full h-full"
        />
      </div>
    </div>
  );
}
