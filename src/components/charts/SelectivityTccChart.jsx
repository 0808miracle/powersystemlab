import React, { useMemo } from 'react';
import PlotWrapper from './PlotWrapper.jsx';
import { useSelectivityStore } from '../../store/useSelectivityStore.js';
import { getCurvePointsForType } from '../../core/fuse/fusePhysics.js';
import { mcbTripTime } from '../../core/mcb/mcbPhysics.js';
import { calculateMccbTripTime } from '../../core/selectivity/selectivityPhysics.js';
import { LineChart, Sparkles } from 'lucide-react';

export default function SelectivityTccChart() {
  const mainFuse = useSelectivityStore((s) => s.mainFuse);
  const mccb = useSelectivityStore((s) => s.mccb);
  const branchMcb = useSelectivityStore((s) => s.branchMcb);
  const faultCurrentA = useSelectivityStore((s) => s.faultCurrentA);
  const evaluation = useSelectivityStore((s) => s.evaluation);

  const chartData = useMemo(() => {
    // Generate Current Points: 10A to 5000A in logarithmic steps
    const currentPoints = [];
    for (let logI = 1.0; logI <= 3.8; logI += 0.05) {
      currentPoints.push(Math.pow(10, logI));
    }

    // 1. Branch MCB Curve
    const mcbX = [];
    const mcbY = [];
    for (const I of currentPoints) {
      const t = mcbTripTime(I, branchMcb.ratingA, branchMcb.curve);
      if (isFinite(t) && t >= 0.005 && t <= 1000) {
        mcbX.push(I);
        mcbY.push(t);
      }
    }

    // 2. Feeder MCCB Curve
    const mccbX = [];
    const mccbY = [];
    for (const I of currentPoints) {
      const t = calculateMccbTripTime(I, mccb.ratingA, mccb.iMult, mccb.tsd);
      if (isFinite(t) && t >= 0.01 && t <= 1000) {
        mccbX.push(I);
        mccbY.push(t);
      }
    }

    // 3. Main Fuse Curve Points
    const fusePoints = getCurvePointsForType(mainFuse.ratingA, mainFuse.type);
    const fuseX = fusePoints.map(p => p.I || p.i).filter(x => x > 0);
    const fuseY = fusePoints.map(p => p.t).filter(y => y > 0);

    const traces = [
      // MCB
      {
        x: mcbX,
        y: mcbY,
        type: 'scatter',
        mode: 'lines',
        name: `MCB ${branchMcb.curve}${branchMcb.ratingA}`,
        line: { color: '#3B82F6', width: 3 }
      },
      // MCCB
      {
        x: mccbX,
        y: mccbY,
        type: 'scatter',
        mode: 'lines',
        name: `MCCB ${mccb.ratingA}A (tsd=${mccb.tsd}s)`,
        line: { color: '#F59E0B', width: 3, dash: 'solid' }
      },
      // Main Fuse
      {
        x: fuseX,
        y: fuseY,
        type: 'scatter',
        mode: 'lines+markers',
        name: `Fuse ${mainFuse.ratingA}A ${mainFuse.type}`,
        line: { color: '#10B981', width: 3 },
        marker: { size: 4, color: '#10B981' }
      },
      // Active Fault Line (Vertical Line)
      {
        x: [faultCurrentA, faultCurrentA],
        y: [0.005, 1000],
        type: 'scatter',
        mode: 'lines',
        name: `Fault (${faultCurrentA}A)`,
        line: { color: '#EF4444', width: 2, dash: 'dot' },
        hoverinfo: 'name'
      }
    ];

    // Operating trip point markers
    if (evaluation?.devices) {
      for (const dev of evaluation.devices) {
        if (isFinite(dev.tripTimeSec) && dev.seesFault) {
          traces.push({
            x: [faultCurrentA],
            y: [dev.tripTimeSec],
            type: 'scatter',
            mode: 'markers',
            name: `${dev.shortName} Trip Point`,
            marker: { size: 10, color: dev.color, symbol: 'diamond' },
            showlegend: false
          });
        }
      }
    }

    const layout = {
      autosize: true,
      margin: { l: 55, r: 25, t: 30, b: 45 },
      paper_bgcolor: '#12151E',
      plot_bgcolor: '#080A0F',
      title: {
        text: 'Selectivity Log-Log TCC Coordination Curves',
        font: { color: '#E2E8F0', size: 12, family: 'Inter' },
        x: 0.05
      },
      legend: {
        x: 0.02,
        y: 0.02,
        font: { color: '#94A3B8', size: 9 },
        bgcolor: 'rgba(8, 10, 15, 0.85)',
        bordercolor: '#1E2538',
        borderwidth: 1
      },
      xaxis: {
        title: { text: 'Current (A RMS)', font: { color: '#64748B', size: 10 } },
        type: 'log',
        range: [1.0, 3.8], // 10A to ~6300A
        tickfont: { color: '#94A3B8', size: 9, family: 'JetBrains Mono' },
        gridcolor: '#1E2538',
        zerolinecolor: '#334155',
        fixedrange: true
      },
      yaxis: {
        title: { text: 'Tripping Time (s)', font: { color: '#64748B', size: 10 } },
        type: 'log',
        range: [-2.3, 3.0], // 0.005s to 1000s
        tickfont: { color: '#94A3B8', size: 9, family: 'JetBrains Mono' },
        gridcolor: '#1E2538',
        zerolinecolor: '#334155',
        fixedrange: true
      }
    };

    return { data: traces, layout };
  }, [mainFuse, mccb, branchMcb, faultCurrentA, evaluation]);

  const config = {
    responsive: true,
    displayModeBar: false,
    scrollZoom: false,
    doubleClick: false
  };

  return (
    <div className="h-full min-h-[350px] bg-[#0a0d14] rounded-2xl border border-[#1E2538] p-2 flex flex-col">
      <PlotWrapper
        data={chartData.data}
        layout={chartData.layout}
        config={config}
        className="w-full h-full"
        style={{ width: '100%', height: '100%', minHeight: '340px' }}
      />
    </div>
  );
}
