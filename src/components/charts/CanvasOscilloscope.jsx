/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useRef, useEffect, useState } from 'react';
import { Play, Pause, RotateCcw, Zap, Sliders, Share2, Sparkles, Activity, Snowflake } from 'lucide-react';

export default function CanvasOscilloscope({
  fuseState = 'INTACT',
  isSimulating = false,
  faultCurrentA = 300,
  loadCurrentA = 20,
  fuseRatingA = 32,
  systemVoltageV = 400,
  preArcingTimeMs = 8.4,
  arcingTimeMs = 5.0,
  totalClearingTimeMs = 13.4,
  elapsedTimeSec = 0,
  pointOnWaveDeg = 90,
  xrRatio = 7.0,
  freqHz = 50,
  timeLapseSpeed = 1,
  className = ''
}) {
  const canvasRef = useRef(null);
  const animFrameRef = useRef(null);
  const hoverXRef = useRef(null);

  // Scope State Controls
  const [powDeg, setPowDeg] = useState(pointOnWaveDeg);
  const [xrVal, setXrVal] = useState(xrRatio);
  const [activeTrace, setActiveTrace] = useState('both'); // 'both' | 'current' | 'vfuse' | 'vload' | 'all'
  const [freezeScope, setFreezeScope] = useState(false);
  const [freezeOnClear, setFreezeOnClear] = useState(true); // Default ON for Scope Pro

  useEffect(() => {
    setPowDeg(pointOnWaveDeg);
  }, [pointOnWaveDeg]);

  // FREEZE-ON-EVENT: Auto-pause on C-flag clearing event
  useEffect(() => {
    if (freezeOnClear && fuseState === 'CLEARED') {
      setFreezeScope(true);
    } else if (isSimulating || fuseState === 'INTACT') {
      setFreezeScope(false);
    }
  }, [fuseState, isSimulating, freezeOnClear]);

  useEffect(() => {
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

      // 1. CRT Background Grid
      ctx.fillStyle = '#05080E';
      ctx.fillRect(0, 0, width, height);

      // Draw Oscilloscope Grid (10 divisions X, 8 divisions Y)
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

      // 2. Analytical Waveform Calculation
      const isArcZoom = freezeScope && fuseState === 'CLEARED';
      const windowMs = isArcZoom ? 50 : 200; // 50ms zoomed window [tClear-30ms, tClear+20ms] or 200ms
      const gridFreqHz = freqHz === 60 ? 60 : 50;
      const omega = 2 * Math.PI * (gridFreqHz / 1000); // rad/ms
      const thetaRad = (powDeg * Math.PI) / 180;
      const phiRad = Math.atan(xrVal); // Impedance angle
      const tauMs = (xrVal / (2 * Math.PI * gridFreqHz)) * 1000; // X/R time constant in ms

      const Vpk = systemVoltageV * Math.SQRT2;
      const IloadPk = loadCurrentA * Math.SQRT2;
      const IfaultPk = faultCurrentA * Math.SQRT2;

      const isFaulted = isSimulating || fuseState === 'CLEARED' || fuseState === 'FAILED_EXPLODED';
      const tMelt = preArcingTimeMs > 0 ? preArcingTimeMs : 8.4;
      const tClear = totalClearingTimeMs > 0 ? totalClearingTimeMs : (tMelt + arcingTimeMs);

      // Y-scale Headroom = 1.25x max(sqrt(2)*Ipros, sqrt(2)*Un)
      const scaleI = (height * 0.38) / Math.max(IfaultPk * 1.25, 100);
      const scaleV = (height * 0.38) / Math.max(Vpk * 1.25, 400);
      const centerY = height / 2;

      // Analytical Point Evaluator (returns limited i, prospective iPros, vFuse, vSys, vLoad)
      const getSample = (tMs) => {
        let i = 0;
        let iPros = 0;
        let vFuse = 0;
        let vLoad = 0;
        const vSys = Vpk * Math.sin(omega * tMs + thetaRad);

        if (!isFaulted || tMs < 0) {
          i = IloadPk * Math.sin(omega * tMs + thetaRad);
          iPros = i;
          vFuse = 0;
          vLoad = vSys;
        } else {
          const dcOffset = Math.sin(thetaRad - phiRad) * Math.exp(-tMs / tauMs);
          const acComp = Math.sin(omega * tMs + thetaRad - phiRad);
          iPros = IfaultPk * (acComp - dcOffset);

          if (tMs < tMelt) {
            i = iPros;
            vFuse = i * 0.05;
            vLoad = vSys - vFuse;
          } else if (tMs < tClear) {
            const arcFraction = Math.max(0, 1 - (tMs - tMelt) / Math.max(0.5, tClear - tMelt));
            const iRaw = IfaultPk * Math.sin(omega * tMs + thetaRad - phiRad);
            i = iRaw * Math.pow(arcFraction, 1.5);
            vFuse = 1.5 * Vpk * Math.sign(i || 1);
            vLoad = 0;
          } else {
            i = 0;
            vFuse = vSys;
            vLoad = 0;
          }
        }

        return { i, iPros, vFuse, vSys, vLoad };
      };

      // 3. Render Neon Glow Traces
      const numSamples = width;
      const timeStartMs = isArcZoom 
        ? (tClear - 30) 
        : isFaulted 
        ? -30 + (animationTimeMs % (tClear + 80)) 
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

      // Draw CH2 Voltage Trace v(fuse) (Blue Glow)
      if (activeTrace === 'vfuse' || activeTrace === 'both' || activeTrace === 'all') {
        ctx.shadowBlur = 6;
        ctx.shadowColor = '#3B82F6';
        ctx.strokeStyle = '#60A5FA';
        ctx.lineWidth = 2;
        ctx.beginPath();

        for (let x = 0; x < numSamples; x++) {
          const tMs = timeStartMs + (x / width) * windowMs;
          const { vFuse } = getSample(tMs);
          const y = centerY - vFuse * scaleV;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }

      // Draw Prospective Un-Limited Fault Ghost Wave (Dashed Slate) + Shaded I²t Area
      if (isFaulted && (activeTrace === 'current' || activeTrace === 'both' || activeTrace === 'all')) {
        ctx.save();
        ctx.strokeStyle = 'rgba(148, 163, 184, 0.45)';
        ctx.lineWidth = 1.3;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        for (let x = 0; x < numSamples; x++) {
          const tMs = timeStartMs + (x / width) * windowMs;
          const { iPros } = getSample(tMs);
          const y = centerY - iPros * scaleI;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
        ctx.setLineDash([]);

        // Shaded I²t let-through energy region under i_lim(t)
        ctx.fillStyle = 'rgba(239, 68, 68, 0.14)';
        ctx.beginPath();
        ctx.moveTo(0, centerY);
        for (let x = 0; x < numSamples; x++) {
          const tMs = timeStartMs + (x / width) * windowMs;
          const { i } = getSample(tMs);
          ctx.lineTo(x, centerY - i * scaleI);
        }
        ctx.lineTo(numSamples - 1, centerY);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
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

      // Interactive DSO Hover Cursor & Live Readout
      const hx = hoverXRef.current;
      if (hx !== null && hx >= 0 && hx <= width) {
        const tHoverMs = timeStartMs + (hx / width) * windowMs;
        const sample = getSample(tHoverMs);

        ctx.save();
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.75)';
        ctx.lineWidth = 1;
        ctx.setLineDash([3, 3]);
        ctx.beginPath();
        ctx.moveTo(hx, 0);
        ctx.lineTo(hx, height);
        ctx.stroke();
        ctx.setLineDash([]);

        const yi = centerY - sample.i * scaleI;
        ctx.fillStyle = '#F87171';
        ctx.beginPath();
        ctx.arc(hx, yi, 4, 0, Math.PI * 2);
        ctx.fill();

        const boxW = 195;
        const boxX = hx + boxW + 12 < width ? hx + 8 : Math.max(8, hx - boxW - 8);
        ctx.fillStyle = 'rgba(8, 13, 22, 0.9)';
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.45)';
        ctx.fillRect(boxX, 38, boxW, 42);
        ctx.strokeRect(boxX, 38, boxW, 42);
        ctx.fillStyle = '#E2E8F0';
        ctx.font = '10px "JetBrains Mono", monospace';
        ctx.fillText(`t: ${tHoverMs.toFixed(2)} ms | i: ${Math.round(sample.i)}A`, boxX + 6, 53);
        ctx.fillStyle = '#94A3B8';
        ctx.fillText(`i_pros: ${Math.round(sample.iPros)}A | vF: ${Math.round(sample.vFuse)}V`, boxX + 6, 70);
        ctx.restore();
      }

      // 4. Oscilloscope HUD Overlays (left/right aligned so they never overlap on compact RHS)
      const fmtI = faultCurrentA >= 1000 ? `${(faultCurrentA / 1000).toFixed(1)}kA` : `${faultCurrentA}A`;
      const fmtIpk = IfaultPk >= 1000 ? `${(IfaultPk / 1000).toFixed(1)}kA` : `${Math.round(IfaultPk)}A`;
      ctx.fillStyle = '#CBD5E1';
      ctx.font = '11px "JetBrains Mono", monospace';
      ctx.textAlign = 'left';
      ctx.fillText(`CH1: ${fmtI} RMS • ${fmtIpk} pk`, 8, 16);
      ctx.fillText(`CH2: ${systemVoltageV}V • ${Math.round(Vpk)}V pk`, 8, 30);

      ctx.textAlign = 'right';
      ctx.fillStyle = '#94A3B8';
      ctx.fillText(isArcZoom ? 'ARC: 50ms' : `200ms • ${gridFreqHz}Hz`, width - 8, 16);
      ctx.fillText(`θ:${powDeg}° • X/R:${xrVal}`, width - 8, 30);
      ctx.textAlign = 'left';

      // Status Badge
      ctx.fillStyle = freezeScope ? '#0284C7' : isFaulted ? (fuseState === 'CLEARED' ? '#EF4444' : '#F59E0B') : '#10B981';
      ctx.fillRect(10, height - 22, 8, 8);
      ctx.fillStyle = '#E2E8F0';
      ctx.font = 'bold 11px "JetBrains Mono", monospace';
      
      const statusMsg = isArcZoom
        ? `ARC WINDOW — COLLAPSE & RECOVERY (Captured @ ${totalClearingTimeMs}ms)`
        : freezeScope
        ? `❄ FROZEN ON CLEAR — ARC WINDOW CAPTURED (${totalClearingTimeMs}ms)`
        : isFaulted 
        ? (fuseState === 'CLEARED' 
            ? `POST-CLEAR — RECOVERY VOLTAGE ACROSS FUSE (${systemVoltageV}V RMS)` 
            : `SIMULATING FAULT SURGE (${faultCurrentA}A RMS)...`)
        : `HEALTHY LOAD (${loadCurrentA}A RMS • ${Math.round(IloadPk)}A pk @ ${gridFreqHz}Hz)`;
        
      ctx.fillText(statusMsg, 24, height - 14);

      animFrameRef.current = requestAnimationFrame(renderScope);
    };

    animFrameRef.current = requestAnimationFrame(renderScope);
    return () => {
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    };
  }, [fuseState, isSimulating, faultCurrentA, loadCurrentA, fuseRatingA, systemVoltageV, preArcingTimeMs, arcingTimeMs, totalClearingTimeMs, powDeg, xrVal, freqHz, timeLapseSpeed, activeTrace, freezeScope]);

  return (
    <div className={`w-full h-full flex flex-col bg-[#05080E] rounded-2xl border border-[#1E2538] overflow-hidden select-none relative ${className}`}>
      {/* Scope Controls Bar */}
      <div className="p-2 bg-[#0C101A] border-b border-[#1E2538] flex flex-wrap items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-1.5 font-mono text-[11px]">
          <Activity className="w-4 h-4 text-red-400" />
          <span className="font-bold text-slate-200 uppercase tracking-wider">60FPS Scope Pro</span>
        </div>

        {/* Trace Selection CH1 / CH2 / CH3 / Both / All */}
        <div className="flex items-center gap-1.5 flex-wrap">
          <div className="flex items-center gap-1 bg-[#141824] p-1 rounded-lg border border-[#232B40]">
            <button
              type="button"
              onClick={() => setActiveTrace('both')}
              className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold transition-all ${
                activeTrace === 'both' ? 'bg-[#1E2538] text-white border border-[#2F3C5E]' : 'text-slate-400'
              }`}
            >
              Both (i+v)
            </button>
            <button
              type="button"
              onClick={() => setActiveTrace('current')}
              className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold transition-all ${
                activeTrace === 'current' ? 'bg-red-950 text-red-300 border border-red-800' : 'text-slate-400'
              }`}
            >
              CH1 i(t)
            </button>
            <button
              type="button"
              onClick={() => setActiveTrace('vfuse')}
              className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold transition-all ${
                activeTrace === 'vfuse' ? 'bg-blue-950 text-blue-300 border border-blue-800' : 'text-slate-400'
              }`}
            >
              CH2 v(fuse)
            </button>
            <button
              type="button"
              onClick={() => setActiveTrace('vload')}
              className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold transition-all ${
                activeTrace === 'vload' ? 'bg-emerald-950 text-emerald-300 border border-emerald-800' : 'text-slate-400'
              }`}
            >
              CH3 v(load)
            </button>
            <button
              type="button"
              onClick={() => setActiveTrace('all')}
              className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold transition-all ${
                activeTrace === 'all' ? 'bg-purple-950 text-purple-300 border border-purple-800' : 'text-slate-400'
              }`}
            >
              All 3
            </button>
          </div>

          {/* Freeze-On-Event Toggle & Manual Freeze */}
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setFreezeScope(!freezeScope)}
              className={`px-2 py-1 rounded-lg border text-[10px] font-mono font-bold cursor-pointer transition-all flex items-center gap-1 ${
                freezeScope 
                  ? 'bg-cyan-950 text-cyan-300 border-cyan-700 shadow-md shadow-cyan-950/60' 
                  : 'bg-[#141824] hover:bg-[#1E2538] text-slate-300 border-[#232B40]'
              }`}
              title="Auto-pause scope on C-flag clearing event window"
            >
              <span>{freezeScope ? '❄ Frozen' : '❄ Freeze'}</span>
            </button>

            {freezeScope && (
              <button
                type="button"
                onClick={() => setFreezeScope(false)}
                className="px-2 py-1 rounded-lg bg-indigo-950/90 hover:bg-indigo-900 border border-indigo-700 text-indigo-300 text-[10px] font-mono font-bold cursor-pointer transition-all flex items-center gap-1"
                title="Zoom back out to 200ms window"
              >
                <span>ðŸ” 200ms</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Main HTML5 Canvas Element with Accessibility aria-label */}
      <div className="flex-1 relative overflow-hidden min-h-0">
        <canvas 
          ref={canvasRef} 
          onMouseMove={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            hoverXRef.current = e.clientX - rect.left;
          }}
          onMouseLeave={() => {
            hoverXRef.current = null;
          }}
          className="w-full h-full block cursor-crosshair"
          aria-label={`60FPS CRT Oscilloscope rendering prospective fault current ${faultCurrentA}A RMS, pre-arcing melt time ${preArcingTimeMs}ms, arcing time ${arcingTimeMs}ms, and total clearing time ${totalClearingTimeMs}ms.`}
        />
      </div>

      {/* Point-on-Wave POW & Source X/R Control Footer */}
      <div className="px-2 py-1 bg-[#0C101A] border-t border-[#1E2538] flex flex-wrap items-center justify-between gap-1.5 text-[11px] font-mono shrink-0">
        <div className="flex items-center gap-2 flex-1 min-w-[160px]">
          <Sliders className="w-3.5 h-3.5 text-blue-400 shrink-0" />
          <span className="text-slate-400 shrink-0">POW θ:</span>
          <input
            type="range"
            min="0"
            max="360"
            step="15"
            value={powDeg}
            onChange={(e) => setPowDeg(Number(e.target.value))}
            className="flex-1 accent-blue-500 h-1.5 bg-[#1B2234] rounded-lg cursor-pointer min-w-[60px]"
          />
          <span className="font-bold text-blue-300 shrink-0 min-w-[32px] text-right">
            {powDeg}°
          </span>
        </div>

        {/* Source X/R Ratio Control */}
        <div className="flex items-center gap-2">
          <span className="text-slate-400 shrink-0">Source X/R:</span>
          <input
            type="range"
            min="1"
            max="20"
            step="0.5"
            value={xrVal}
            onChange={(e) => setXrVal(Number(e.target.value))}
            className="w-16 accent-cyan-500 h-1.5 bg-[#1B2234] rounded-lg cursor-pointer"
          />
          <span className="font-bold text-cyan-300 shrink-0 w-6 text-right">
            {xrVal}
          </span>
        </div>

        <button
          type="button"
          onClick={() => { setPowDeg(90); setXrVal(7.0); }}
          className="px-2 py-1 rounded bg-[#141824] hover:bg-[#1E2538] text-slate-400 hover:text-slate-200 border border-[#232B40] text-[10px] font-bold cursor-pointer shrink-0"
          title="Reset to default 90° (Symmetrical) & X/R=7.0"
        >
          Reset
        </button>
      </div>
    </div>
  );
}

