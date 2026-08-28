import React, { useMemo, useState, useEffect } from 'react';
import PlotWrapper from './PlotWrapper.jsx';
import { useAcbStore } from '../../store/useAcbStore.js';
import { calculateAcbTripTime } from '../../core/acb/acbPhysics.js';

export default function AcbTccChart() {
  const ratingA = useAcbStore((s) => s.ratingA);
  const irMultiplier = useAcbStore((s) => s.irMultiplier);
  const isdMultiplier = useAcbStore((s) => s.isdMultiplier);
  const tsdSec = useAcbStore((s) => s.tsdSec);
  const iiMultiplier = useAcbStore((s) => s.iiMultiplier);
  const icukA = useAcbStore((s) => s.icukA);
  const icwkA = useAcbStore((s) => s.icwkA);
  const icwDurationSec = useAcbStore((s) => s.icwDurationSec);
  const faultCurrentA = useAcbStore((s) => s.faultCurrentA);
  const isSimulating = useAcbStore((s) => s.isSimulating);
  const acbState = useAcbStore((s) => s.acbState);
  const tripTimeSec = useAcbStore((s) => s.tripTimeSec);
  const tripZone = useAcbStore((s) => s.tripZone);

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
    const IcwA = Number(icwkA) * 1000;
    const Tr = 12;
    const kConstant = 1.0;

    const traces = [];

    // ----------------------------------------------------
    // Segment 1: L - Long-Time Inverse Overload Curve
    // Formula: t = (k / ((I/Ir)^2 - 1)) * Tr
    // ----------------------------------------------------
    const lPointsX = [];
    const lPointsY = [];
    const lSteps = 60;
    const minL = Ir * 1.005;
    const maxL = Isd;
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
      if (t < 0.015) t = 0.015;

      lPointsX.push(Number(current.toFixed(2)));
      lPointsY.push(Number(t.toFixed(4)));
    }

    traces.push({
      x: lPointsX,
      y: lPointsY,
      type: 'scatter',
      mode: 'lines',
      name: `L: Overload (Ir = ${Ir.toFixed(0)}A)`,
      line: { color: '#10B981', width: 3.5 },
      hoverinfo: 'x+y+name'
    });

    // ----------------------------------------------------
    // Segment 2: S - Short-Time Definite Delay (Horizontal)
    // ----------------------------------------------------
    if (Isd < Ii) {
      const sPointsX = [Isd, Isd, Ii * 0.999];
      const sPointsY = [lPointsY[lPointsY.length - 1], tsdSec, tsdSec];

      traces.push({
        x: sPointsX,
        y: sPointsY,
        type: 'scatter',
        mode: 'lines',
        name: `S: Short-Time (Isd = ${Isd.toFixed(0)}A, tsd = ${tsdSec}s)`,
        line: { color: '#3B82F6', width: 3.5 },
        hoverinfo: 'x+y+name'
      });
    }

    // ----------------------------------------------------
    // Segment 3: I - Instantaneous Trip (Vertical to 0.015s)
    // ----------------------------------------------------
    const iStartTime = tsdSec;
    const iPointsX = [Ii, Ii, 120000];
    const iPointsY = [iStartTime, 0.015, 0.015];

    traces.push({
      x: iPointsX,
      y: iPointsY,
      type: 'scatter',
      mode: 'lines',
      name: `I: Instantaneous (Ii = ${Ii.toFixed(0)}A, 15ms)`,
      line: { color: '#A855F7', width: 3.5 },
      hoverinfo: 'x+y+name'
    });

    // ----------------------------------------------------
    // EXTRA ACB FEATURE: Icw Short-Time Withstand Boundary Line
    // Plotted at Icw = 50kA for duration icwDurationSec (1s or 3s)
    // ----------------------------------------------------
    traces.push({
      x: [IcwA, IcwA, 120000],
      y: [1000, icwDurationSec, icwDurationSec],
      type: 'scatter',
      mode: 'lines',
      name: `Icw: 50kA Withstand (${icwDurationSec}s Cat B)`,
      line: { color: '#F59E0B', width: 3, dash: 'dashdot' },
      hoverinfo: 'x+y+name'
    });

    // ----------------------------------------------------
    // Vertical Line for Rated Breaking Capacity Icu
    // ----------------------------------------------------
    const icuA = Number(icukA) * 1000;
    traces.push({
      x: [icuA, icuA],
      y: [0.01, 1000],
      type: 'scatter',
      mode: 'lines',
      name: `Icu: ${icukA}kA Breaking Limit`,
      line: { color: '#EF4444', width: 2.5, dash: 'dot' },
      hoverinfo: 'x+y+name'
    });

    // ----------------------------------------------------
    // Active Operating Point Marker
    // ----------------------------------------------------
    const currentOperatingTrip = calculateAcbTripTime({
      ratingA,
      currentA: faultCurrentA,
      irMultiplier,
      isdMultiplier,
      tsdSec,
      iiMultiplier,
      icukA,
      icwkA,
      icwDurationSec
    });

    if (currentOperatingTrip.isTripped && faultCurrentA > 0) {
      traces.push({
        x: [faultCurrentA],
        y: [currentOperatingTrip.tripTimeSec],
        type: 'scatter',
        mode: 'markers',
        name: `Operating Point (${faultCurrentA}A, ${currentOperatingTrip.tripTimeSec}s)`,
        marker: {
          size: pulse ? 18 : 13,
          color: pulse ? '#EF4444' : '#F59E0B',
          symbol: 'diamond',
          line: { color: '#FFFFFF', width: 2 }
        },
        hoverinfo: 'x+y+name'
      });
    }

    const chartLayout = {
      title: {
        text: `ACB TCC: LSI + Icw 50kA (${icwDurationSec}s) Withstand [${ratingA}A Frame]`,
        font: { size: 13, color: '#E2E8F0', family: 'monospace' }
      },
      paper_bgcolor: 'transparent',
      plot_bgcolor: '#0A0D14',
      xaxis: {
        type: 'log',
        title: { text: 'Current (Amperes, Log Scale)', font: { size: 11, color: '#94A3B8' } },
        range: [Math.log10(100), Math.log10(150000)],
        gridcolor: '#1E2538',
        tickcolor: '#334155',
        tickfont: { color: '#94A3B8', size: 10 },
        dtick: 1
      },
      yaxis: {
        type: 'log',
        title: { text: 'Trip Time (Seconds, Log Scale)', font: { size: 11, color: '#94A3B8' } },
        range: [Math.log10(0.01), Math.log10(1000)],
        gridcolor: '#1E2538',
        tickcolor: '#334155',
        tickfont: { color: '#94A3B8', size: 10 },
        dtick: 1
      },
      legend: {
        orientation: 'h',
        x: 0,
        y: -0.22,
        font: { color: '#94A3B8', size: 10 }
      },
      margin: { l: 55, r: 25, t: 35, b: 65 },
      autosize: true
    };

    const chartConfig = {
      responsive: true,
      displayModeBar: false
    };

    return { plotData: traces, layout: chartLayout, config: chartConfig };
  }, [
    ratingA,
    irMultiplier,
    isdMultiplier,
    tsdSec,
    iiMultiplier,
    icukA,
    icwkA,
    icwDurationSec,
    faultCurrentA,
    pulse
  ]);

  return (
    <div className="w-full h-full min-h-[360px] bg-[#0A0D14] rounded-2xl border border-[#1E2538] p-2 flex flex-col">
      <div className="flex-1 w-full min-h-[300px]">
        <PlotWrapper data={plotData} layout={layout} config={config} />
      </div>
      
      {/* Legend & Withstand Banner */}
      <div className="mt-2 p-2.5 rounded-xl bg-[#121622] border border-[#1e2538] flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono">
        <div className="flex items-center gap-3">
          <span className="flex items-center gap-1 text-emerald-400">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" /> L: Ir={(ratingA * irMultiplier).toFixed(0)}A
          </span>
          <span className="flex items-center gap-1 text-blue-400">
            <span className="w-2.5 h-2.5 rounded-full bg-blue-500" /> S: Isd={(ratingA * irMultiplier * isdMultiplier).toFixed(0)}A
          </span>
          <span className="flex items-center gap-1 text-purple-400">
            <span className="w-2.5 h-2.5 rounded-full bg-purple-500" /> I: Ii={(ratingA * irMultiplier * iiMultiplier).toFixed(0)}A
          </span>
        </div>
        <span className="text-amber-400 font-bold bg-amber-950/60 px-2 py-0.5 rounded border border-amber-800/60">
          ★ Icw: 50kA ({icwDurationSec}s Withstand Plateau)
        </span>
      </div>
    </div>
  );
}
