/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * 
 * 60FPS CRT Oscilloscope & DFR RMS Envelope for MCB Lab (ScopePro Clone)
 */

import React, { useRef, useEffect, useState, useMemo } from 'react';
import { useMcbStore } from '../../store/useMcbStore.js';
import { useLabStore } from '../../store/useLabStore.js';
import { mcbTripTime, getMcbTripMechanism, MCB_CURVES } from '../../core/mcb/mcbPhysics.js';
import { 
  Activity, 
  Play, 
  Pause, 
  RotateCcw, 
  Snowflake, 
  Sliders, 
  Layers, 
  Zap, 
  CheckCircle2, 
  Flame, 
  Gauge, 
  Sparkles 
} from 'lucide-react';
import PlotWrapper from './PlotWrapper.jsx';

export default function McbScopePro({ className = '' }) {
  const canvasRef = useRef(null);
  const animFrameRef = useRef(null);

  // Store States
  const mcbState = useMcbStore((s) => s.mcbState);
  const isSimulating = useMcbStore((s) => s.isSimulating);
  const faultCurrentA = useMcbStore((s) => s.faultCurrentA);
  const loadCurrentA = useMcbStore((s) => s.loadCurrentA);
  const ratingA = useMcbStore((s) => s.ratingA);
  const icukA = useMcbStore((s) => s.icukA);
  const curve = useMcbStore((s) => s.curve);
  const systemVoltageV = useMcbStore((s) => s.systemVoltageV);
  const tripMechanism = useMcbStore((s) => s.tripMechanism);
  const tripTimeSec = useMcbStore((s) => s.tripTimeSec);
  const totalI2t = useMcbStore((s) => s.totalI2t);
  const timeLapseSpeed = useMcbStore((s) => s.timeLapseSpeed ?? 1);
  const gridFreqHz = useLabStore((s) => s.gridFreqHz) || 50;

  // Scope Controls
  const [scopeView, setScopeView] = useState('A'); // 'A' (Canvas) | 'B' (DFR Envelope) | 'DUAL'
  const [activeTrace, setActiveTrace] = useState('both'); // 'both' | 'current' | 'vmcb' | 'vload' | 'all'
  const [powDeg, setPowDeg] = useState(90);
  const [xrVal, setXrVal] = useState(7);
  const [freezeScope, setFreezeScope] = useState(false);
  const [freezeOnTrip, setFreezeOnTrip] = useState(true);
  const [zoomWindow, setZoomWindow] = useState(false); // false (200ms) | true (50ms Arc Window)

  const isTripped = mcbState === 'TRIPPED';
  const curveData = MCB_CURVES.find(c => c.id === curve) || MCB_CURVES[1];
  
  // Calculate physics clearing parameters
  const expectedTripSec = useMemo(() => {
    return isTripped && tripTimeSec ? tripTimeSec : mcbTripTime(faultCurrentA, ratingA, curve);
  }, [faultCurrentA, ratingA, curve, isTripped, tripTimeSec]);

  const calcTripMs = isFinite(expectedTripSec) ? expectedTripSec * 1000 : 10;
  const calcClearMs = calcTripMs + (tripMechanism === 'MAGNETIC' ? 10 : 20);

  // FREEZE-ON-EVENT: Auto-pause on trip event
  useEffect(() => {
    if (freezeOnTrip && isTripped) {
      setFreezeScope(true);
      setZoomWindow(true);
    } else if (isSimulating || !isTripped) {
      setFreezeScope(false);
      setZoomWindow(false);
    }
  }, [isTripped, isSimulating, freezeOnTrip]);

  // 1. CANVAS 60FPS ANALYTICAL OSCILLOSCOPE (View A)
  useEffect(() => {
    if (scopeView === 'B') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    let animationTimeMs = 0;
    let lastTimestamp = performance.now();

    const renderScope = (now) => {
      if (!freezeScope) {
        const dt = (now - lastTimestamp) * timeLapseSpeed;
        animationTimeMs += dt;
      }
      lastTimestamp = now;

      // Handle Canvas DPI scaling
      const width = canvas.clientWidth || 600;
      const height = canvas.clientHeight || 280;
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
      }

      // CRT Dark Background Grid
      ctx.fillStyle = '#05080E';
      ctx.fillRect(0, 0, width, height);

      // Oscilloscope Grid (10 divisions X, 8 divisions Y)
      ctx.strokeStyle = '#121C2E';
      ctx.lineWidth = 1;
      const divX = width / 10;
      const divY = height / 8;

      ctx.beginPath();
      for (let x = 0; x <= width; x += divX) {
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
      }
      for (let y = 0; y <= height; y += divY) {
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
      }
      ctx.stroke();

      // Center Axis lines (Dashed Cyan)
      ctx.strokeStyle = '#1E2D4A';
      ctx.lineWidth = 1.5;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(0, height / 2);
      ctx.lineTo(width, height / 2);
      ctx.stroke();
      ctx.setLineDash([]);

      // Analytical Waveform Evaluation
      const windowMs = zoomWindow ? 50 : 200; // 50ms arc window [tClear-30ms, tClear+20ms] or 200ms
      const freqHz = gridFreqHz === 60 ? 60 : 50;
      const omega = 2 * Math.PI * (freqHz / 1000); // rad/ms
      const thetaRad = (powDeg * Math.PI) / 180;
      const phiRad = Math.atan(xrVal);
      const tauMs = (xrVal / (2 * Math.PI * freqHz)) * 1000;

      const Vpk = systemVoltageV * Math.SQRT2;
      const IloadPk = loadCurrentA * Math.SQRT2;
      const IfaultPk = faultCurrentA * Math.SQRT2;

      const scaleI = (height * 0.38) / Math.max(IfaultPk * 1.25, 100);
      const scaleV = (height * 0.38) / Math.max(Vpk * 1.25, 400);
      const centerY = height / 2;

      // Analytical Point Evaluator per Phase
      const getSample = (tMs) => {
        let i = 0;
        let vMcb = 0;
        let vLoad = 0;
        const vSys = Vpk * Math.sin(omega * tMs + thetaRad);

        if (!isTripped && !isSimulating) {
          // LIVE Healthy Load State
          i = IloadPk * Math.sin(omega * tMs + thetaRad);
          vMcb = 0;
          vLoad = vSys;
        } else if (tMs < 0) {
          // Pre-fault period
          i = IloadPk * Math.sin(omega * tMs + thetaRad);
          vMcb = 0;
          vLoad = vSys;
        } else if (tMs < calcTripMs) {
          // Pre-trip fault current with R-L inception DC offset decay
          const dcOffset = Math.sin(thetaRad - phiRad) * Math.exp(-tMs / tauMs);
          const acComp = Math.sin(omega * tMs + thetaRad - phiRad);
          i = IfaultPk * (acComp - dcOffset);
          vMcb = i * 0.02; // closed contacts small voltage drop
          vLoad = vSys - vMcb;
        } else if (tMs < calcClearMs) {
          // Arc extinction phase across de-ion chute
          const arcFraction = Math.max(0, 1 - (tMs - calcTripMs) / (calcClearMs - calcTripMs));
          const iRaw = IfaultPk * Math.sin(omega * tMs + thetaRad - phiRad);
          i = iRaw * Math.pow(arcFraction, 1.5);
          vMcb = 1.25 * Vpk * Math.sign(i || 1); // Arc voltage chop
          vLoad = 0;
        } else {
          // Post-trip open contacts (i=0, vMcb=vSys recovery sine, vLoad=0)
          i = 0;
          vMcb = vSys;
          vLoad = 0;
        }

        return { i, vMcb, vSys, vLoad };
      };

      // Neon Glow Traces
      const numSamples = width;
      const timeStartMs = zoomWindow
        ? (calcClearMs - 30)
        : isTripped
        ? -30 + (animationTimeMs % (calcClearMs + 80))
        : (animationTimeMs % 200) - 100;

      // Draw CH3 Voltage Trace v(load) (Emerald Glow)
      if (activeTrace === 'vload' || activeTrace === 'all') {
        ctx.shadowBlur = 6;
        ctx.shadowColor = '#10B981';
        ctx.strokeStyle = '#34D399';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        for (let x = 0; x < numSamples; x++) {
          const tMs = timeStartMs + (x / width) * windowMs;
          const { vLoad } = getSample(tMs);
          const y = centerY - vLoad * scaleV;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }

      // Draw CH2 Voltage Trace v(mcb) (Blue Glow)
      if (activeTrace === 'vmcb' || activeTrace === 'both' || activeTrace === 'all') {
        ctx.shadowBlur = 6;
        ctx.shadowColor = '#3B82F6';
        ctx.strokeStyle = '#60A5FA';
        ctx.lineWidth = 2;
        ctx.beginPath();
        for (let x = 0; x < numSamples; x++) {
          const tMs = timeStartMs + (x / width) * windowMs;
          const { vMcb } = getSample(tMs);
          const y = centerY - vMcb * scaleV;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }

      // Draw CH1 Current Trace i(t) (Red Glow)
      if (activeTrace === 'current' || activeTrace === 'both' || activeTrace === 'all') {
        ctx.shadowBlur = 8;
        ctx.shadowColor = '#EF4444';
        ctx.strokeStyle = '#F87171';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        for (let x = 0; x < numSamples; x++) {
          const tMs = timeStartMs + (x / width) * windowMs;
          const { i } = getSample(tMs);
          const y = centerY - i * scaleI;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
      ctx.shadowBlur = 0;

      // Oscilloscope HUD Overlays
      ctx.fillStyle = '#94A3B8';
      ctx.font = '10px "JetBrains Mono", monospace';
      ctx.fillText(`CH1 i(t): ${faultCurrentA}A RMS • ${Math.round(IfaultPk)}A pk`, 10, 16);
      ctx.fillText(`CH2 v(mcb): ${systemVoltageV}V RMS • ${Math.round(Vpk)}V pk`, 10, 30);
      ctx.fillText(zoomWindow ? 'ARC WINDOW: 50ms [t_clear-30ms, t_clear+20ms]' : 'WINDOW: 200ms (10 cycles)', width - 220, 16);
      ctx.fillText(`POW θ: ${powDeg}° • X/R: ${xrVal}`, width - 220, 30);

      // Live Status Badge
      ctx.fillStyle = freezeScope ? '#0284C7' : isTripped ? '#EF4444' : isSimulating ? '#F59E0B' : '#10B981';
      ctx.fillRect(10, height - 22, 8, 8);
      ctx.fillStyle = '#E2E8F0';
      ctx.font = 'bold 11px "JetBrains Mono", monospace';

      const statusMsg = zoomWindow
        ? `ARC WINDOW — contact chop & recovery (Captured @ ${calcClearMs.toFixed(0)}ms)`
        : freezeScope
        ? `❄ FROZEN ON TRIP — ARC WINDOW CAPTURED (${calcClearMs.toFixed(0)}ms)`
        : isTripped
        ? `POST-TRIP — RECOVERY VOLTAGE ACROSS MCB (${systemVoltageV}V RMS SINE)`
        : isSimulating
        ? `SIMULATING FAULT SURGE (${faultCurrentA}A RMS)...`
        : `LIVE — healthy load (${loadCurrentA}A RMS • ${Math.round(IloadPk)}A pk @ ${freqHz}Hz)`;

      ctx.fillText(statusMsg, 24, height - 14);

      animFrameRef.current = requestAnimationFrame(renderScope);
    };

    animFrameRef.current = requestAnimationFrame(renderScope);
    return () => {
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    };
  }, [scopeView, isTripped, isSimulating, faultCurrentA, loadCurrentA, ratingA, systemVoltageV, calcTripMs, calcClearMs, powDeg, xrVal, activeTrace, freezeScope, zoomWindow, tripMechanism, timeLapseSpeed, gridFreqHz]);

  // 2. DFR RMS ENVELOPE CHART & EVENT TABLE (View B)
  const dfrChartData = useMemo(() => {
    const timeMs = [];
    const rmsI = [];
    const rmsV = [];
    const Vpk = systemVoltageV * Math.SQRT2;

    const tEnd = Math.max(120, calcClearMs + 50);
    for (let t = 0; t <= tEnd; t += 1) {
      timeMs.push(t);
      if (t < 10) {
        rmsI.push(loadCurrentA);
        rmsV.push(systemVoltageV);
      } else if (t < calcTripMs) {
        rmsI.push(faultCurrentA);
        rmsV.push(systemVoltageV * 0.9);
      } else if (t < calcClearMs) {
        const frac = 1 - (t - calcTripMs) / Math.max(1, calcClearMs - calcTripMs);
        rmsI.push(+(faultCurrentA * frac).toFixed(1));
        rmsV.push(+(systemVoltageV * 0.4).toFixed(1));
      } else {
        rmsI.push(0);
        rmsV.push(systemVoltageV);
      }
    }

    const data = [
      {
        x: timeMs,
        y: rmsI,
        type: 'scatter',
        mode: 'lines',
        name: 'RMS Current (A)',
        line: { color: '#EF4444', width: 2.5 }
      },
      {
        x: timeMs,
        y: rmsV,
        type: 'scatter',
        mode: 'lines',
        name: 'RMS Voltage (V)',
        yaxis: 'y2',
        line: { color: '#60A5FA', width: 2, dash: 'dot' }
      }
    ];

    const layout = {
      autosize: true,
      margin: { l: 45, r: 45, t: 30, b: 35 },
      paper_bgcolor: '#05080E',
      plot_bgcolor: '#090C13',
      showlegend: true,
      legend: { orientation: 'h', x: 0.1, y: 1.15, font: { color: '#94A3B8', size: 9, family: 'JetBrains Mono' } },
      xaxis: {
        title: { text: 'Time (ms)', font: { color: '#64748B', size: 10 } },
        tickfont: { color: '#94A3B8', size: 9, family: 'JetBrains Mono' },
        gridcolor: '#1E2538'
      },
      yaxis: {
        title: { text: 'Current (A)', font: { color: '#F87171', size: 10 } },
        tickfont: { color: '#F87171', size: 9, family: 'JetBrains Mono' },
        gridcolor: '#1E2538'
      },
      yaxis2: {
        title: { text: 'Voltage (V)', font: { color: '#60A5FA', size: 10 } },
        tickfont: { color: '#60A5FA', size: 9, family: 'JetBrains Mono' },
        overlaying: 'y',
        side: 'right'
      },
      annotations: [
        {
          x: 10,
          y: faultCurrentA,
          text: 'F: Inception',
          showarrow: true,
          arrowhead: 2,
          ax: 0,
          ay: -25,
          arrowcolor: '#EF4444',
          font: { color: '#F87171', size: 9, family: 'JetBrains Mono' }
        },
        {
          x: calcTripMs,
          y: faultCurrentA,
          text: `T: ${tripMechanism === 'MAGNETIC' ? 'Solenoid' : 'Bimetal'} Trip`,
          showarrow: true,
          arrowhead: 2,
          ax: 0,
          ay: -35,
          arrowcolor: '#F59E0B',
          font: { color: '#FCD34D', size: 9, family: 'JetBrains Mono' }
        },
        {
          x: calcClearMs,
          y: 0,
          text: 'C: Clear',
          showarrow: true,
          arrowhead: 2,
          ax: 0,
          ay: -25,
          arrowcolor: '#10B981',
          font: { color: '#34D399', size: 9, family: 'JetBrains Mono' }
        }
      ]
    };

    return { data, layout };
  }, [faultCurrentA, loadCurrentA, systemVoltageV, calcTripMs, calcClearMs, tripMechanism]);

  const eventTableData = {
    pow: `${powDeg}°`,
    xr: xrVal,
    tripMs: isTripped ? (calcTripMs < 1000 ? `${calcTripMs.toFixed(0)} ms` : `${(calcTripMs / 1000).toFixed(2)} s`) : 'Pending',
    clearMs: isTripped ? `${calcClearMs.toFixed(0)} ms` : 'Pending',
    mechanism: tripMechanism === 'MAGNETIC' ? '⚡ Instantaneous Magnetic' : tripMechanism === 'THERMAL' ? '🔥 Bimetal Thermal Delay' : 'Safe Steady State',
    letThroughEnergy: `${(totalI2t || Math.round(Math.pow(faultCurrentA, 2) * (calcTripMs / 1000))).toLocaleString()} A²s`,
    letThroughPeak: `${Math.round(faultCurrentA * Math.SQRT2)} A pk`
  };

  return (
    <div className={`w-full h-full flex flex-col bg-[#05080E] rounded-2xl border border-[#1E2538] overflow-hidden select-none relative ${className}`}>
      {/* Top Scope Toolbar */}
      <div className="p-2 bg-[#0C101A] border-b border-[#1E2538] flex flex-wrap items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-2">
          {/* View Mode Selector A / B / DUAL */}
          <div className="flex items-center gap-1 bg-[#141824] p-1 rounded-xl border border-[#232B40]">
            <button
              type="button"
              onClick={() => setScopeView('A')}
              className={`px-2.5 py-1 rounded-lg text-xs font-mono font-bold transition-all ${
                scopeView === 'A' ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              View A (Scope)
            </button>
            <button
              type="button"
              onClick={() => setScopeView('B')}
              className={`px-2.5 py-1 rounded-lg text-xs font-mono font-bold transition-all ${
                scopeView === 'B' ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              View B (DFR)
            </button>
            <button
              type="button"
              onClick={() => setScopeView('DUAL')}
              className={`px-2.5 py-1 rounded-lg text-xs font-mono font-bold transition-all ${
                scopeView === 'DUAL' ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Stacked Dual
            </button>
          </div>

          {/* Freeze Controls */}
          <button
            type="button"
            onClick={() => setFreezeScope(!freezeScope)}
            className={`px-2.5 py-1 rounded-lg text-xs font-mono font-bold flex items-center gap-1 cursor-pointer transition-all ${
              freezeScope ? 'bg-cyan-950 text-cyan-300 border border-cyan-700/60' : 'bg-[#141824] text-slate-400 border border-[#232B40]'
            }`}
          >
            <Snowflake className="w-3.5 h-3.5" />
            <span>{freezeScope ? 'Frozen ❄' : 'Freeze'}</span>
          </button>
        </div>

        {/* Trace Toggle & Arc Window Controls */}
        <div className="flex items-center gap-2">
          {zoomWindow && (
            <button
              type="button"
              onClick={() => setZoomWindow(false)}
              className="text-[10.5px] font-mono text-blue-400 underline font-bold px-1.5 py-0.5 hover:text-blue-300 cursor-pointer"
            >
              Zoom 200ms
            </button>
          )}

          {scopeView !== 'B' && (
            <div className="flex items-center gap-1 bg-[#141824] p-1 rounded-lg border border-[#232B40]">
              <button
                type="button"
                onClick={() => setActiveTrace('both')}
                className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold ${activeTrace === 'both' ? 'bg-[#1E2538] text-white' : 'text-slate-400'}`}
              >
                i+v
              </button>
              <button
                type="button"
                onClick={() => setActiveTrace('current')}
                className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold ${activeTrace === 'current' ? 'bg-red-950 text-red-300' : 'text-slate-400'}`}
              >
                CH1 i(t)
              </button>
              <button
                type="button"
                onClick={() => setActiveTrace('vmcb')}
                className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold ${activeTrace === 'vmcb' ? 'bg-blue-950 text-blue-300' : 'text-slate-400'}`}
              >
                CH2 v(mcb)
              </button>
              <button
                type="button"
                onClick={() => setActiveTrace('vload')}
                className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold ${activeTrace === 'vload' ? 'bg-emerald-950 text-emerald-300' : 'text-slate-400'}`}
              >
                CH3 v(load)
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Main View Display Area */}
      <div className="flex-1 overflow-y-auto flex flex-col p-2 space-y-2">
        {/* VIEW A: Canvas Oscilloscope */}
        {(scopeView === 'A' || scopeView === 'DUAL') && (
          <div className={`${scopeView === 'DUAL' ? 'h-[240px]' : 'h-full min-h-[280px]'} w-full relative`}>
            <canvas ref={canvasRef} className="w-full h-full block rounded-xl" />
          </div>
        )}

        {/* VIEW B: DFR RMS Envelope & Event Table */}
        {(scopeView === 'B' || scopeView === 'DUAL') && (
          <div className="space-y-2">
            <div className="h-[220px] bg-[#05080E] rounded-xl border border-[#1E2538] p-1">
              <PlotWrapper
                data={dfrChartData.data}
                layout={dfrChartData.layout}
                config={{ responsive: true, displayModeBar: false }}
                className="w-full h-full"
              />
            </div>

            {/* DFR Event Table */}
            <div className="overflow-x-auto rounded-xl border border-[#1E2538] bg-[#080B12] p-2.5">
              <div className="text-[10.5px] font-mono font-bold text-slate-400 uppercase tracking-wider mb-2 flex items-center justify-between">
                <span>DFR Trip Event Parameter Record</span>
                <span className="text-amber-400">IEC 60898-1 Benchmark</span>
              </div>
              <table className="w-full text-left text-[11px] font-mono border-collapse">
                <thead>
                  <tr className="border-b border-[#1E2538] text-slate-400">
                    <th className="pb-1">POW θ</th>
                    <th className="pb-1">X/R</th>
                    <th className="pb-1">Mechanism</th>
                    <th className="pb-1">Trip Time</th>
                    <th className="pb-1">Clear Time</th>
                    <th className="pb-1">Let-Through I²t</th>
                    <th className="pb-1">Peak Ip</th>
                  </tr>
                </thead>
                <tbody className="text-slate-200 divide-y divide-[#141A28]">
                  <tr>
                    <td className="py-1.5 text-amber-300 font-bold">{eventTableData.pow}</td>
                    <td className="py-1.5 text-cyan-300 font-bold">{eventTableData.xr}</td>
                    <td className="py-1.5 text-blue-300 font-bold">{eventTableData.mechanism}</td>
                    <td className="py-1.5 text-emerald-400 font-bold">{eventTableData.tripMs}</td>
                    <td className="py-1.5 text-slate-300 font-bold">{eventTableData.clearMs}</td>
                    <td className="py-1.5 text-purple-300 font-bold">{eventTableData.letThroughEnergy}</td>
                    <td className="py-1.5 text-rose-400 font-bold">{eventTableData.letThroughPeak}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* Bottom Parameter Sliders Bar (POW + X/R) */}
      <div className="p-2.5 bg-[#0C101A] border-t border-[#1E2538] flex flex-wrap items-center justify-between gap-3 text-xs font-mono shrink-0">
        <div className="flex items-center gap-3">
          {/* POW Slider */}
          <div className="flex items-center gap-2">
            <span className="text-slate-400 font-bold">POW (θ):</span>
            <input
              type="range"
              min="0"
              max="180"
              step="15"
              value={powDeg}
              onChange={(e) => setPowDeg(Number(e.target.value))}
              className="w-24 accent-blue-500 cursor-pointer"
            />
            <span className="text-blue-400 font-bold w-9">{powDeg}°</span>
          </div>

          {/* Source X/R Slider */}
          <div className="flex items-center gap-2">
            <span className="text-slate-400 font-bold">Source X/R:</span>
            <input
              type="range"
              min="1"
              max="15"
              step="1"
              value={xrVal}
              onChange={(e) => setXrVal(Number(e.target.value))}
              className="w-24 accent-purple-500 cursor-pointer"
            />
            <span className="text-purple-400 font-bold w-6">{xrVal}</span>
          </div>
        </div>

        <div className="text-[10px] text-slate-400 font-mono">
          <span>DC Offset decay τ = X/(ωR)</span>
        </div>
      </div>
    </div>
  );
}
