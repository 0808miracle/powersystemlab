import React, { useRef, useEffect, useState } from 'react';
import { Play, Pause, Snowflake, Activity } from 'lucide-react';
import { useLabStore } from '../../store/useLabStore.js';
import { useThemeStore } from '../../store/useThemeStore.js';

/**
 * Shared 60FPS Analytical CRT Oscilloscope for Power Systems Lab.
 * Supports slow-motion scaling (timeLapseSpeed), 50/60Hz gridFreqHz,
 * POW switching angle, X/R asymmetrical DC decay, Freeze-on-Trip,
 * and interactive hover crosshair measurement probes.
 */
export default function LiveOscilloscope({
  title = '60FPS Analytical Oscilloscope',
  systemVoltageV = 400,
  loadCurrentA = 100,
  faultCurrentA = 5000,
  isTripped = false,
  isSimulating = false,
  tripTimeSec = 0.02,
  arcDurationMs = 10,
  timeLapseSpeed = 1,
  defaultXr = 7,
  className = ''
}) {
  const canvasRef = useRef(null);
  const animFrameRef = useRef(null);
  const probeRef = useRef(null);

  const gridFreqHz = useLabStore((s) => s.gridFreqHz) || 50;
  const theme = useThemeStore((s) => s.theme);
  const isLight = theme === 'light';

  const [freezeScope, setFreezeScope] = useState(false);
  const [freezeOnTrip, setFreezeOnTrip] = useState(true);
  const [zoomWindow, setZoomWindow] = useState(false); // false = 200ms, true = 50ms
  const [activeTrace, setActiveTrace] = useState('both'); // 'both' | 'current' | 'voltage'
  const [powDeg, setPowDeg] = useState(90);
  const [xrVal, setXrVal] = useState(defaultXr);
  const [probeReadout, setProbeReadout] = useState(null);

  const calcTripMs = isFinite(tripTimeSec) && tripTimeSec > 0 ? Math.min(180, tripTimeSec * 1000) : 15;
  const calcClearMs = calcTripMs + arcDurationMs;

  useEffect(() => {
    if (freezeOnTrip && isTripped) {
      setFreezeScope(true);
      setZoomWindow(true);
    } else if (isSimulating || !isTripped) {
      setFreezeScope(false);
      if (!isTripped) setZoomWindow(false);
    }
  }, [isTripped, isSimulating, freezeOnTrip]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    let animationTimeMs = 0;
    let lastTimestamp = performance.now();

    const renderScope = (now) => {
      if (!freezeScope) {
        const dt = (now - lastTimestamp) * (timeLapseSpeed || 1);
        animationTimeMs += dt;
      }
      lastTimestamp = now;

      const width = canvas.clientWidth || 560;
      const height = canvas.clientHeight || 220;
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
      }

      // Theme-aware CRT Background
      ctx.fillStyle = isLight ? '#F8FAFC' : '#05080E';
      ctx.fillRect(0, 0, width, height);

      // Oscilloscope Grid (10x8)
      ctx.strokeStyle = isLight ? '#E2E8F0' : '#121C2E';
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

      // Zero Axis
      ctx.strokeStyle = isLight ? '#CBD5E1' : '#1E2D4A';
      ctx.lineWidth = 1.4;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(0, height / 2);
      ctx.lineTo(width, height / 2);
      ctx.stroke();
      ctx.setLineDash([]);

      const windowMs = zoomWindow ? 50 : 200;
      const freqHz = gridFreqHz === 60 ? 60 : 50;
      const omega = 2 * Math.PI * (freqHz / 1000); // rad/ms
      const thetaRad = (powDeg * Math.PI) / 180;
      const phiRad = Math.atan(xrVal);
      const tauMs = (xrVal / (2 * Math.PI * freqHz)) * 1000;

      const Vpk = Math.max(1, systemVoltageV) * Math.SQRT2;
      const IloadPk = Math.max(0, loadCurrentA) * Math.SQRT2;
      const IfaultPk = Math.max(loadCurrentA, faultCurrentA) * Math.SQRT2;

      const activeMaxI = (!isTripped && !isSimulating) ? Math.max(IloadPk * 1.4, 20) : Math.max(IfaultPk * 1.35, 100);
      const scaleI = (height * 0.37) / activeMaxI;
      const scaleV = (height * 0.37) / Math.max(Vpk * 1.25, 300);
      const centerY = height / 2;

      const evaluateAt = (tMs) => {
        const vSys = Vpk * Math.sin(omega * tMs + thetaRad);
        let i = 0;
        let vLoad = vSys;

        if (!isTripped && !isSimulating) {
          i = IloadPk * Math.sin(omega * tMs + thetaRad);
        } else if (tMs < 0) {
          i = IloadPk * Math.sin(omega * tMs + thetaRad);
        } else if (tMs < calcTripMs) {
          const dcTerm = Math.sin(thetaRad - phiRad) * Math.exp(-tMs / Math.max(0.5, tauMs));
          i = IfaultPk * (Math.sin(omega * tMs + thetaRad - phiRad) - dcTerm);
          vLoad = vSys * 0.65;
        } else if (tMs < calcClearMs) {
          const frac = 1 - (tMs - calcTripMs) / Math.max(1, calcClearMs - calcTripMs);
          i = IfaultPk * Math.sin(omega * tMs + thetaRad - phiRad) * frac;
          vLoad = vSys * 0.4 + Math.sign(i || 1) * Vpk * 0.55 * frac;
        } else {
          i = 0;
          vLoad = 0;
        }
        return { i, v: vLoad };
      };

      const startTimeMs = isTripped || isSimulating ? -15 : animationTimeMs * 0.08;
      const steps = 260;

      // Draw Voltage Trace v(t)
      if (activeTrace === 'both' || activeTrace === 'voltage') {
        ctx.strokeStyle = isLight ? '#2563EB' : '#38BDF8';
        ctx.lineWidth = 2;
        ctx.beginPath();
        for (let s = 0; s <= steps; s++) {
          const x = (s / steps) * width;
          const tMs = startTimeMs + (s / steps) * windowMs;
          const { v } = evaluateAt(tMs);
          const y = centerY - v * scaleV;
          if (s === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }

      // Draw Current Trace i(t)
      if (activeTrace === 'both' || activeTrace === 'current') {
        ctx.strokeStyle = (isTripped || isSimulating) ? '#EF4444' : '#10B981';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        for (let s = 0; s <= steps; s++) {
          const x = (s / steps) * width;
          const tMs = startTimeMs + (s / steps) * windowMs;
          const { i } = evaluateAt(tMs);
          const y = centerY - i * scaleI;
          if (s === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }

      // Hover Crosshair Probe
      if (probeRef.current && probeRef.current.x >= 0 && probeRef.current.x <= width) {
        const px = probeRef.current.x;
        const frac = px / width;
        const tMs = startTimeMs + frac * windowMs;
        const { i, v } = evaluateAt(tMs);

        ctx.strokeStyle = isLight ? 'rgba(15,23,42,0.45)' : 'rgba(248,250,252,0.45)';
        ctx.lineWidth = 1;
        ctx.setLineDash([3, 3]);
        ctx.beginPath();
        ctx.moveTo(px, 0);
        ctx.lineTo(px, height);
        ctx.stroke();
        ctx.setLineDash([]);

        setProbeReadout({
          tMs: +(frac * windowMs).toFixed(1),
          iA: Math.round(i),
          vV: Math.round(v)
        });
      }

      // Overlay Info Text
      ctx.font = 'bold 11px monospace';
      ctx.fillStyle = isLight ? '#334155' : '#94A3B8';
      ctx.fillText(`${windowMs}ms • ${freqHz}Hz • ${timeLapseSpeed}× • X/R=${xrVal}`, 10, 18);

      ctx.fillStyle = (isTripped || isSimulating) ? '#EF4444' : '#10B981';
      const statusText = isTripped
        ? `TRIPPED (${(calcTripMs).toFixed(1)}ms) • ARC QUENCHED`
        : isSimulating
        ? `FAULT SURGE ${faultCurrentA}A RMS`
        : `LIVE LOAD ${loadCurrentA}A RMS (${Math.round(IloadPk)}A pk)`;
      ctx.fillText(statusText, 10, height - 10);

      animFrameRef.current = requestAnimationFrame(renderScope);
    };

    animFrameRef.current = requestAnimationFrame(renderScope);
    return () => {
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    };
  }, [
    systemVoltageV,
    loadCurrentA,
    faultCurrentA,
    isTripped,
    isSimulating,
    calcTripMs,
    calcClearMs,
    timeLapseSpeed,
    gridFreqHz,
    freezeScope,
    zoomWindow,
    activeTrace,
    powDeg,
    xrVal,
    isLight
  ]);

  const handleMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    probeRef.current = { x: e.clientX - rect.left };
  };

  const handleMouseLeave = () => {
    probeRef.current = null;
    setProbeReadout(null);
  };

  return (
    <div className={`rounded-2xl border p-3 ${isLight ? 'bg-white border-slate-200' : 'bg-[#12151E] border-[#1E2538]'} ${className}`}>
      <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
        <div className="flex items-center gap-2">
          <Activity className="w-4 h-4 text-cyan-400" />
          <span className={`text-xs font-bold font-mono ${isLight ? 'text-slate-800' : 'text-slate-100'}`}>
            {title}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-mono">
          <button
            type="button"
            onClick={() => setFreezeScope((v) => !v)}
            className={`px-2 py-1 rounded-lg border flex items-center gap-1 cursor-pointer font-bold ${
              freezeScope
                ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                : 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30'
            }`}
          >
            {freezeScope ? <Play className="w-3 h-3" /> : <Pause className="w-3 h-3" />}
            {freezeScope ? 'Resume' : 'Live'}
          </button>

          <button
            type="button"
            onClick={() => setZoomWindow((v) => !v)}
            className={`px-2 py-1 rounded-lg border cursor-pointer font-bold ${
              zoomWindow
                ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40'
                : isLight ? 'bg-slate-100 text-slate-600 border-slate-300' : 'bg-[#0A0D14] text-slate-400 border-[#1E2538]'
            }`}
          >
            {zoomWindow ? '50ms Arc' : '200ms'}
          </button>

          <button
            type="button"
            onClick={() => setFreezeOnTrip((v) => !v)}
            title="Auto-freeze oscilloscope on trip"
            className={`px-2 py-1 rounded-lg border flex items-center gap-1 cursor-pointer font-bold ${
              freezeOnTrip
                ? 'bg-blue-500/20 text-blue-300 border-blue-500/40'
                : isLight ? 'bg-slate-100 text-slate-600 border-slate-300' : 'bg-[#0A0D14] text-slate-400 border-[#1E2538]'
            }`}
          >
            <Snowflake className="w-3 h-3" /> Auto
          </button>
        </div>
      </div>

      {/* Trace & Physics Parameter Controls */}
      <div className="flex flex-wrap items-center justify-between gap-2 mb-2 text-[11px] font-mono">
        <div className="flex items-center gap-1">
          {['both', 'current', 'voltage'].map((tr) => (
            <button
              key={tr}
              type="button"
              onClick={() => setActiveTrace(tr)}
              className={`px-2 py-0.5 rounded border capitalize cursor-pointer ${
                activeTrace === tr
                  ? 'bg-blue-600 text-white border-blue-500 font-bold'
                  : isLight ? 'bg-slate-100 text-slate-600 border-slate-300' : 'bg-[#0A0D14] text-slate-400 border-[#1E2538]'
              }`}
            >
              {tr}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <span className="text-slate-400">POW:</span>
          {[0, 45, 90].map((deg) => (
            <button
              key={deg}
              type="button"
              onClick={() => setPowDeg(deg)}
              className={`px-1.5 py-0.5 rounded border cursor-pointer ${
                powDeg === deg
                  ? 'bg-amber-600 text-white border-amber-500 font-bold'
                  : isLight ? 'bg-slate-100 text-slate-600 border-slate-300' : 'bg-[#0A0D14] text-slate-400 border-[#1E2538]'
              }`}
            >
              {deg}°
            </button>
          ))}
          <span className="text-slate-400 ml-1">X/R:</span>
          {[3, 7, 15].map((xr) => (
            <button
              key={xr}
              type="button"
              onClick={() => setXrVal(xr)}
              className={`px-1.5 py-0.5 rounded border cursor-pointer ${
                xrVal === xr
                  ? 'bg-cyan-600 text-white border-cyan-500 font-bold'
                  : isLight ? 'bg-slate-100 text-slate-600 border-slate-300' : 'bg-[#0A0D14] text-slate-400 border-[#1E2538]'
              }`}
            >
              {xr}
            </button>
          ))}
        </div>
      </div>

      {/* 60FPS Canvas */}
      <div className="relative rounded-xl overflow-hidden border border-[#1E2538]">
        <canvas
          ref={canvasRef}
          onMouseMove={handleMouseMove}
          onMouseLeave={handleMouseLeave}
          className="w-full h-[210px] block cursor-crosshair"
        />
        {probeReadout && (
          <div className="absolute top-2 right-2 px-2 py-1 rounded bg-black/80 border border-slate-700 text-[11px] font-mono text-slate-200 pointer-events-none">
            t={probeReadout.tMs}ms • i={probeReadout.iA}A • v={probeReadout.vV}V
          </div>
        )}
      </div>
    </div>
  );
}
