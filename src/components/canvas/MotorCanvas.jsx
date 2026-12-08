/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useMotorStore } from '../../store/useMotorStore.js';
import { useThemeStore } from '../../store/useThemeStore.js';
import { 
  Zap, 
  Play, 
  Pause, 
  RotateCcw, 
  Flame, 
  Activity, 
  ShieldCheck, 
  AlertTriangle, 
  Gauge, 
  Cpu, 
  Layers, 
  Sparkles,
  Info,
  CheckCircle2,
  Wind,
  Sliders
} from 'lucide-react';

export default function MotorCanvas() {
  const motorKw = useMotorStore((s) => s.motorKw);
  const startMethod = useMotorStore((s) => s.startMethod);
  const setStartMethod = useMotorStore((s) => s.setStartMethod);
  const loadTorquePercent = useMotorStore((s) => s.loadTorquePercent);
  const simTimeSec = useMotorStore((s) => s.simTimeSec);
  const setSimTimeSec = useMotorStore((s) => s.setSimTimeSec);
  const isPlaying = useMotorStore((s) => s.isPlaying);
  const startSimulation = useMotorStore((s) => s.startSimulation);
  const pauseSimulation = useMotorStore((s) => s.pauseSimulation);
  const resetSimulation = useMotorStore((s) => s.resetSimulation);
  const stepTime = useMotorStore((s) => s.stepTime);
  const cableSizeMm2 = useMotorStore((s) => s.cableSizeMm2);
  const breakerRatingA = useMotorStore((s) => s.breakerRatingA);
  const mcbCurve = useMotorStore((s) => s.mcbCurve);
  const getMotorResult = useMotorStore((s) => s.getMotorResult);
  const [simSpeed, setSimSpeed] = useState(1);
  const theme = useThemeStore((s) => s.theme);
  const isLight = theme === 'light';

  const result = useMemo(() => getMotorResult(), [getMotorResult, motorKw, startMethod, loadTorquePercent, simTimeSec, cableSizeMm2, breakerRatingA, mcbCurve]);

  // RequestAnimationFrame Animation Loop for Time Simulation (supports Slow-Motion)
  const lastTimeRef = useRef(null);
  useEffect(() => {
    let animId;
    const updateLoop = (now) => {
      if (lastTimeRef.current !== null && isPlaying) {
        const dt = ((now - lastTimeRef.current) / 1000) * simSpeed;
        stepTime(dt);
      }
      lastTimeRef.current = now;
      if (isPlaying) {
        animId = requestAnimationFrame(updateLoop);
      }
    };

    if (isPlaying) {
      lastTimeRef.current = performance.now();
      animId = requestAnimationFrame(updateLoop);
    } else {
      lastTimeRef.current = null;
    }

    return () => {
      if (animId) cancelAnimationFrame(animId);
    };
  }, [isPlaying, stepTime, simSpeed]);

  const {
    motor,
    currentInstantA,
    currentMultiple,
    currentRpm,
    currentTorqueNm,
    currentStage,
    cableLoadingPercent,
    isCableOverloaded,
    cableGlowIntensity,
    breakerLoadingPercent,
    isBreakerOverloaded,
    isBreakerTripped,
    breakerGlowIntensity,
    approximateVoltageDipPercent
  } = result;

  // Rotation speed for visual motor rotor
  const speedRatio = Math.min(1.0, currentRpm / (motor.syncRpm || 1500));
  const spinDuration = speedRatio > 0.05 ? `${(1.2 / Math.max(0.1, speedRatio)).toFixed(2)}s` : '0s';

  // Needle angle for the large analog current meter (-120 deg to +120 deg, mapped 0 to 8x In)
  const maxMultiple = 8.0;
  const clampedMultiple = Math.min(maxMultiple, Math.max(0, currentMultiple));
  const needleAngle = -120 + (clampedMultiple / maxMultiple) * 240;

  // Determine glow styling
  const cableGlowClass = isCableOverloaded
    ? 'stroke-red-500 filter drop-shadow-[0_0_12px_rgba(239,68,68,0.9)] animate-pulse'
    : cableLoadingPercent > 85
    ? 'stroke-amber-400 filter drop-shadow-[0_0_8px_rgba(251,191,36,0.7)]'
    : 'stroke-cyan-400 filter drop-shadow-[0_0_4px_rgba(34,211,238,0.4)]';

  const breakerGlowClass = isBreakerTripped
    ? 'ring-4 ring-red-500 bg-red-950/90 shadow-[0_0_25px_rgba(239,68,68,1)] animate-bounce'
    : isBreakerOverloaded
    ? 'ring-2 ring-amber-400 bg-amber-950/80 shadow-[0_0_18px_rgba(251,191,36,0.9)] animate-pulse'
    : 'ring-1 ring-slate-700 bg-[#121622]';

  return (
    <div className={`w-full h-full relative overflow-hidden flex flex-col justify-between select-none ${
      isLight
        ? 'bg-slate-50'
        : 'bg-[radial-gradient(ellipse_at_center,_#0E172A_0%,_#070B13_72%,_#05070C_100%)]'
    }`}>
      
      {/* CAD Engineering Blueprint Grid */}
      <div 
        className="absolute inset-0 pointer-events-none"
        style={{
          backgroundImage: isLight
            ? 'linear-gradient(to right, rgba(148,163,184,0.22) 1px, transparent 1px), linear-gradient(to bottom, rgba(148,163,184,0.22) 1px, transparent 1px)'
            : 'linear-gradient(to right, rgba(56,189,248,0.07) 1px, transparent 1px), linear-gradient(to bottom, rgba(56,189,248,0.07) 1px, transparent 1px)',
          backgroundSize: '32px 32px'
        }}
      />

      {/* Top Telemetry Overlay */}
      <div className="p-3 sm:p-4 z-10 flex flex-wrap items-center justify-between gap-2 border-b border-[#1A2234] bg-[#0A0E18]/85 backdrop-blur-md">
        
        {/* Left: Motor Identity & Starting Method */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-linear-to-tr from-amber-600 to-rose-600 flex items-center justify-center text-white shadow-lg shadow-amber-950/50">
            <Zap className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-extrabold text-sm sm:text-base text-white">
                3-Phase Motor ({motorKw} kW)
              </span>
              <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-amber-950/80 text-amber-300 border border-amber-800">
                {startMethod === 'dol' ? 'DOL (Direct On Line)' : startMethod === 'star_delta' ? 'Star-Delta (Y-Δ)' : startMethod === 'soft_starter' ? 'Soft Starter (SCR)' : 'VFD / Inverter'}
              </span>
              {/* Slow Motion Speed Selector */}
              <div className="hidden sm:flex items-center gap-0.5 bg-[#12151E] p-0.5 rounded-lg border border-[#1E2538] font-mono text-[10px]">
                {[0.1, 0.25, 0.5, 1].map((spd) => (
                  <button
                    key={spd}
                    type="button"
                    onClick={() => setSimSpeed(spd)}
                    className={`px-1.5 py-0.5 rounded font-bold cursor-pointer ${
                      simSpeed === spd ? 'bg-cyan-600 text-white' : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {spd}×
                  </button>
                ))}
              </div>
            </div>
            <p className="text-[11px] text-slate-400 font-mono">
              Un = 400V • In = <strong className="text-amber-300">{motor.fullLoadCurrentA} A</strong> • Ns = 1500 RPM • Stage: <strong className="text-white">{currentStage}</strong>
            </p>
          </div>
        </div>

        {/* Right: Real-Time Current Multiplier Badge & Voltage Dip */}
        <div className="flex items-center gap-2">
          {/* Instantaneous Multiplier Badge */}
          <div className={`px-3 py-1.5 rounded-xl font-mono text-center border ${
            currentMultiple >= 5.0
              ? 'bg-red-950/90 border-red-700 text-red-300 shadow-lg shadow-red-950/60 animate-pulse'
              : currentMultiple >= 2.0
              ? 'bg-amber-950/80 border-amber-700 text-amber-300 shadow-md'
              : 'bg-emerald-950/80 border-emerald-700 text-emerald-300'
          }`}>
            <div className="text-[9px] uppercase tracking-wider text-slate-400">Current Multiplier</div>
            <div className="text-base sm:text-lg font-black leading-tight">
              {currentMultiple.toFixed(2)}x In
            </div>
          </div>

          {/* Grid Voltage Dip */}
          <div className="hidden sm:block px-3 py-1.5 rounded-xl bg-[#121622] border border-[#20293D] font-mono text-center">
            <div className="text-[9px] uppercase tracking-wider text-slate-400">Line ΔV Dip</div>
            <div className="text-sm font-extrabold text-cyan-300">
              ~{approximateVoltageDipPercent}%
            </div>
          </div>
        </div>

      </div>

      {/* Main Center Schematic & Physical Visualization Canvas */}
      <div className="flex-1 relative flex items-center justify-center p-2 sm:p-4 overflow-hidden">
        
        {/* SVG Electrical Circuit Schematic Flow */}
        <div className="w-full max-w-4xl h-full max-h-[500px] flex flex-col justify-between items-center relative">
          
          {/* ========================================================================= */}
          {/* 1. UPSTREAM BUS & CIRCUIT BREAKER (GLOWS IF OVERLOADED) */}
          {/* ========================================================================= */}
          <div className="w-full flex items-center justify-between px-4 sm:px-8 py-2 z-10">
            
            {/* 400V 3-Phase Busbar */}
            <div className="p-2.5 rounded-xl bg-[#101420] border border-[#232C42] flex items-center gap-3 font-mono shadow-md">
              <div className="flex flex-col gap-1">
                <div className="w-12 h-1.5 bg-amber-500 rounded-full" title="L1 Phase" />
                <div className="w-12 h-1.5 bg-emerald-500 rounded-full" title="L2 Phase" />
                <div className="w-12 h-1.5 bg-rose-500 rounded-full" title="L3 Phase" />
              </div>
              <div>
                <div className="text-[10px] text-slate-400 font-bold">400V 50Hz Grid Bus</div>
                <div className="text-xs font-black text-amber-300">V_line = 400 V</div>
              </div>
            </div>

            {/* UPSTREAM BREAKER / MPCB (GLOW EFFECT) */}
            <div className={`p-3 rounded-2xl transition-all duration-300 flex items-center gap-3 font-mono ${breakerGlowClass}`}>
              <div className={`w-8 h-8 rounded-xl flex items-center justify-center ${
                result.willMcbTripOnStart ? 'bg-red-600 text-white' : isBreakerOverloaded ? 'bg-amber-600 text-white' : 'bg-blue-600/30 text-blue-300 border border-blue-500/40'
              }`}>
                {result.willMcbTripOnStart ? <AlertTriangle className="w-4 h-4 animate-bounce" /> : isBreakerOverloaded ? <Flame className="w-4 h-4 animate-bounce" /> : <ShieldCheck className="w-4 h-4" />}
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <span className="text-xs font-black text-white">
                    {result.selectedCurve?.name || `${mcbCurve}-Curve`} ({result.breakerA}A)
                  </span>
                  {result.willMcbTripOnStart ? (
                    <span className="text-[9px] px-1.5 py-0.2 bg-red-600 text-white font-bold rounded animate-pulse">
                      TRIP: YES
                    </span>
                  ) : (
                    <span className="text-[9px] px-1.5 py-0.2 bg-emerald-700 text-white font-bold rounded">
                      HOLDS
                    </span>
                  )}
                </div>
                <div className="text-[10.5px] text-slate-400">
                  Peak: <strong className={result.willMcbTripOnStart ? 'text-red-400' : 'text-emerald-300'}>{result.peakInrushMultipleOnBreaker}x In</strong> ({result.peakInrushA} A)
                </div>
              </div>
            </div>

          </div>

          {/* ========================================================================= */}
          {/* 2. FEEDER CABLE RUN (GLOWS & HEATS UP WITH HIGH CURRENT) */}
          {/* ========================================================================= */}
          <div className="w-full flex items-center justify-center my-1 z-10">
            <div className="w-full max-w-lg px-4 flex items-center justify-between">
              
              {/* Cable SVG Conduit with Dynamic Glow and High-Current Sparks */}
              <div className="flex-1 flex flex-col items-center gap-1">
                <div className="w-full relative flex items-center justify-center">
                  {/* Outer Glow Halo if Overloaded */}
                  {isCableOverloaded && (
                    <div className="absolute inset-0 bg-red-500/20 blur-md rounded-full animate-pulse" />
                  )}
                  
                  <svg className="w-full h-8" viewBox="0 0 300 24" fill="none">
                    {/* Background Cable Duct */}
                    <line x1="10" y1="12" x2="290" y2="12" stroke="#1E2538" strokeWidth="10" strokeLinecap="round" />
                    
                    {/* Active Phase Core Line with Glow */}
                    <line 
                      x1="10" 
                      y1="12" 
                      x2="290" 
                      y2="12" 
                      className={cableGlowClass}
                      strokeWidth={isCableOverloaded ? "6" : "4"} 
                      strokeDasharray={currentMultiple > 1.5 ? "12 6" : "6 4"}
                      strokeLinecap="round"
                    >
                      {currentRpm > 0 && (
                        <animate 
                          attributeName="stroke-dashoffset" 
                          values="100;0" 
                          dur={`${(0.6 / Math.max(0.2, currentMultiple)).toFixed(2)}s`} 
                          repeatCount="indefinite" 
                        />
                      )}
                    </line>
                  </svg>
                </div>

                {/* Cable Info Badge */}
                <div className={`px-2.5 py-0.5 rounded-full font-mono text-[10px] flex items-center gap-1.5 border transition-all ${
                  isCableOverloaded 
                    ? 'bg-red-950 text-red-300 border-red-700 shadow-md animate-pulse' 
                    : 'bg-[#101420] text-slate-400 border-[#232C42]'
                }`}>
                  {isCableOverloaded && <Flame className="w-3 h-3 text-red-400" />}
                  <span>Feeder Cable: <strong>{result.cable.sizeMm2} mm²</strong> (Iz = {result.cable.izA}A, Loading: <strong className={isCableOverloaded ? 'text-red-400' : 'text-slate-300'}>{cableLoadingPercent}%</strong>)</span>
                </div>
              </div>

            </div>
          </div>

          {/* ========================================================================= */}
          {/* 3. STARTER ENCLOSURE & HIGH-PRECISION CURRENT METER & MOTOR SYMBOL */}
          {/* ========================================================================= */}
          <div className="w-full grid grid-cols-1 md:grid-cols-3 gap-3 items-center z-10 px-2 sm:px-6">
            
            {/* 3A. STARTER TOPOLOGY MODULE */}
            <div className="p-3 rounded-2xl bg-[#0F131D] border border-[#20293D] font-mono flex flex-col justify-between h-[180px] shadow-lg">
              <div className="flex items-center justify-between border-b border-[#1E2538] pb-1.5">
                <span className="text-[11px] font-bold text-slate-300 flex items-center gap-1.5">
                  <Sliders className="w-3.5 h-3.5 text-cyan-400" />
                  <span>Starter Enclosure</span>
                </span>
                <span className="text-[9px] px-1.5 py-0.2 rounded bg-cyan-950 text-cyan-300 border border-cyan-800 uppercase font-bold">
                  {startMethod}
                </span>
              </div>

              {/* Schematic visual based on starter method */}
              <div className="flex-1 flex flex-col items-center justify-center text-center p-1">
                {startMethod === 'dol' ? (
                  <div className="space-y-1">
                    <div className="p-2 rounded-xl bg-amber-950/60 border border-amber-700 text-amber-300 text-xs font-bold">
                      [KM1 Main Contactor: CLOSED]
                    </div>
                    <p className="text-[10px] text-slate-400">100% Line Voltage applied directly</p>
                  </div>
                ) : startMethod === 'star_delta' ? (
                  <div className="space-y-1">
                    <div className="flex items-center justify-center gap-1 text-[10.5px]">
                      <span className={`px-2 py-1 rounded font-bold border ${currentStage.includes('Star') ? 'bg-cyan-600 text-white border-cyan-400' : 'bg-slate-800 text-slate-400 border-slate-700'}`}>
                        KM2 (Star Y)
                      </span>
                      <span className="text-slate-500">→</span>
                      <span className={`px-2 py-1 rounded font-bold border ${currentStage.includes('Delta') ? 'bg-amber-600 text-white border-amber-400' : 'bg-slate-800 text-slate-400 border-slate-700'}`}>
                        KM3 (Delta Δ)
                      </span>
                    </div>
                    <p className="text-[10px] text-slate-400">
                      {currentStage.includes('Star') ? 'Step 1: Star 58% voltage' : currentStage.includes('Delta') ? 'Step 2: Delta 100% full run' : 'Transition Timer (4.0s)'}
                    </p>
                  </div>
                ) : startMethod === 'soft_starter' ? (
                  <div className="space-y-1">
                    <div className="p-1.5 rounded-xl bg-emerald-950/70 border border-emerald-700 text-emerald-300 text-[11px] font-bold">
                      ⚡ 6x SCR Thyristor Ramp (40%→100%)
                    </div>
                    <p className="text-[10px] text-slate-400">Phase angle firing Î± control</p>
                  </div>
                ) : (
                  <div className="space-y-1">
                    <div className="p-1.5 rounded-xl bg-purple-950/70 border border-purple-700 text-purple-300 text-[11px] font-bold">
                      ⚡ IGBT PWM Inverter (V/f Const)
                    </div>
                    <p className="text-[10px] text-slate-400">Frequency 0Hz → 50Hz linear ramp</p>
                  </div>
                )}
              </div>

              <div className="text-[9.5px] text-slate-400 border-t border-[#1E2538] pt-1 flex justify-between">
                <span>Terminal V:</span>
                <strong className="text-slate-200">
                  {startMethod === 'star_delta' && currentStage.includes('Star') ? '230 V (58%)' : '400 V (100%)'}
                </strong>
              </div>
            </div>

            {/* 3B. LARGE CURRENT METER (SHOWS 6-8x DURING DOL, 2-3x DURING STAR-DELTA) */}
            <div className="p-3 rounded-2xl bg-[#0B0E17] border-2 border-[#222B3F] font-mono flex flex-col items-center justify-between h-[190px] shadow-2xl relative">
              
              {/* Meter Header */}
              <div className="w-full flex justify-between items-center text-[10px] text-slate-400">
                <span className="font-bold text-slate-300 flex items-center gap-1">
                  <Gauge className="w-3.5 h-3.5 text-amber-400" />
                  <span>Amperemeter</span>
                </span>
                <span className="font-mono text-amber-300 font-black">
                  Scale: 0 - 8x In
                </span>
              </div>

              {/* Circular Analog Gauge Dial SVG */}
              <div className="relative w-36 h-24 flex items-center justify-center">
                <svg className="w-36 h-28" viewBox="0 0 140 90">
                  {/* Gauge Background Arc */}
                  <path
                    d="M 20 75 A 50 50 0 0 1 120 75"
                    fill="none"
                    stroke="#1E2538"
                    strokeWidth="10"
                    strokeLinecap="round"
                  />
                  
                  {/* Safe / Normal Zone (0 to 1.5x In) */}
                  <path
                    d="M 20 75 A 50 50 0 0 1 52 35"
                    fill="none"
                    stroke="#10B981"
                    strokeWidth="10"
                    strokeDasharray="4 2"
                  />

                  {/* Warning / Star-Delta Zone (1.5x to 3.5x In) */}
                  <path
                    d="M 52 35 A 50 50 0 0 1 88 35"
                    fill="none"
                    stroke="#F59E0B"
                    strokeWidth="10"
                    strokeDasharray="4 2"
                  />

                  {/* Danger / DOL Inrush Zone (3.5x to 8x In) */}
                  <path
                    d="M 88 35 A 50 50 0 0 1 120 75"
                    fill="none"
                    stroke="#EF4444"
                    strokeWidth="10"
                    strokeDasharray="4 2"
                  />

                  {/* Meter Center Pivot */}
                  <circle cx="70" cy="75" r="5" fill="#3B82F6" />

                  {/* Animated Needle */}
                  <g transform={`rotate(${needleAngle}, 70, 75)`}>
                    <line
                      x1="70"
                      y1="75"
                      x2="70"
                      y2="30"
                      stroke={currentMultiple >= 5.0 ? "#EF4444" : currentMultiple >= 2.0 ? "#F59E0B" : "#10B981"}
                      strokeWidth="3"
                      strokeLinecap="round"
                      filter="drop-shadow(0 0 3px rgba(0,0,0,0.8))"
                    />
                  </g>
                </svg>

                {/* Needle Value Callout in Center */}
                <div className="absolute bottom-0 text-center">
                  <div className="text-lg sm:text-xl font-black font-mono text-white tracking-tight leading-none">
                    {currentInstantA} <span className="text-xs text-amber-400">A</span>
                  </div>
                </div>
              </div>

              {/* Bottom Multiplier Readout */}
              <div className="w-full text-center bg-[#121622] py-1 px-2 rounded-lg border border-[#1E2538] text-xs font-mono">
                <span className="text-slate-400">Multiplier: </span>
                <strong className={`text-sm ${
                  currentMultiple >= 5.0 ? 'text-red-400' : currentMultiple >= 2.0 ? 'text-amber-400' : 'text-emerald-400'
                }`}>
                  {currentMultiple.toFixed(2)}x In
                </strong>
                <span className="text-[10px] text-slate-400 ml-1">
                  ({startMethod === 'dol' ? '6-8x DOL' : startMethod === 'star_delta' ? '2-3x Y-Δ' : 'Controlled'})
                </span>
              </div>

            </div>

            {/* 3C. MOTOR SYMBOL & ROTATING ROTOR */}
            <div className="p-3 rounded-2xl bg-[#0F131D] border border-[#20293D] font-mono flex flex-col items-center justify-between h-[180px] shadow-lg relative overflow-hidden">
              
              <div className="w-full flex justify-between items-center text-[10px] text-slate-400 border-b border-[#1E2538] pb-1">
                <span className="font-bold text-slate-300 flex items-center gap-1">
                  <Activity className="w-3.5 h-3.5 text-rose-400" />
                  <span>Induction Motor</span>
                </span>
                <span className="text-cyan-300 font-bold">
                  {currentRpm} RPM
                </span>
              </div>

              {/* Spinning Motor Symbol & Stator Windings */}
              <div className="relative w-24 h-24 flex items-center justify-center my-1">
                
                {/* Outer Stator Ring */}
                <div className="absolute inset-0 rounded-full border-4 border-slate-700 bg-slate-900/80 flex items-center justify-center shadow-inner">
                  {/* Rotating Flux Lines if Motor Active */}
                  {currentRpm > 0 && (
                    <div 
                      className="absolute inset-1 rounded-full border-2 border-dashed border-amber-500/40 animate-spin"
                      style={{ animationDuration: '0.8s' }}
                    />
                  )}
                </div>

                {/* Spinning Rotor with Squirrel-Cage Bars */}
                <div 
                  className="w-16 h-16 rounded-full bg-linear-to-tr from-slate-800 to-slate-700 border-2 border-slate-500 flex items-center justify-center shadow-md transition-transform"
                  style={{
                    animation: currentRpm > 50 ? `spin ${spinDuration} linear infinite` : 'none'
                  }}
                >
                  <div className="w-10 h-10 rounded-full border border-slate-400 flex items-center justify-center relative">
                    <div className="w-2 h-2 rounded-full bg-amber-400 shadow-md shadow-amber-400" />
                    {/* 4 Squirrel-cage cross bars */}
                    <div className="absolute w-12 h-0.5 bg-slate-400/80 rotate-45" />
                    <div className="absolute w-12 h-0.5 bg-slate-400/80 -rotate-45" />
                  </div>
                </div>

                {/* Center "M 3~" IEC Symbol Badge */}
                <div className="absolute -bottom-1 bg-[#18233C] px-2 py-0.2 rounded-full border border-[#2B354F] text-[9px] font-black text-amber-300 shadow">
                  M 3~
                </div>
              </div>

              {/* Bottom Motor Torque & Slip */}
              <div className="w-full flex justify-between items-center text-[10px] text-slate-300 pt-1 border-t border-[#1E2538]">
                <span>Torque: <strong className="text-purple-300">{currentTorqueNm} Nm</strong></span>
                <span>Slip: <strong className="text-slate-300">{(((motor.syncRpm - currentRpm) / motor.syncRpm) * 100).toFixed(1)}%</strong></span>
              </div>

            </div>

          </div>

        </div>

      </div>

      {/* Bottom Timeline Controls Bar */}
      <div className="p-3 bg-[#0A0D15] border-t border-[#1A2234] flex flex-wrap items-center justify-between gap-2 z-10">
        
        {/* Left: Play / Pause / Reset Controls */}
        <div className="flex items-center gap-2">
          {isPlaying ? (
            <button
              type="button"
              onClick={pauseSimulation}
              className="px-3.5 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs flex items-center gap-1.5 shadow-md cursor-pointer active:scale-95"
            >
              <Pause className="w-3.5 h-3.5 fill-current" />
              <span>Pause</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                if (simTimeSec >= 9.8) {
                  startSimulation();
                } else {
                  startSimulation();
                }
              }}
              className="px-4 py-1.5 rounded-xl bg-linear-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-black text-xs flex items-center gap-1.5 shadow-lg shadow-emerald-950/60 cursor-pointer active:scale-95"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>{simTimeSec > 0.2 && simTimeSec < 9.8 ? 'Resume Start' : 'Start Motor'}</span>
            </button>
          )}

          <button
            type="button"
            onClick={resetSimulation}
            className="p-1.5 rounded-xl bg-[#141A28] hover:bg-[#1E2538] border border-[#222C44] text-slate-300 text-xs font-bold cursor-pointer active:scale-95"
            title="Reset to 0s"
          >
            <RotateCcw className="w-4 h-4" />
          </button>

          <span className="text-xs font-mono text-cyan-300 font-bold ml-1">
            t = {simTimeSec.toFixed(2)}s
          </span>
        </div>

        {/* Center: Timeline Progress Bar */}
        <div className="flex-1 max-w-md mx-2 flex items-center gap-2">
          <span className="text-[10px] font-mono text-slate-400">0s</span>
          <div className="flex-1 h-2 bg-slate-800 rounded-full overflow-hidden relative">
            <div 
              className="h-full bg-linear-to-r from-cyan-500 to-amber-500 transition-all duration-75"
              style={{ width: `${(simTimeSec / 10.0) * 100}%` }}
            />
          </div>
          <span className="text-[10px] font-mono text-slate-400">10s</span>
        </div>

        {/* Right: Quick Method Selector Buttons */}
        <div className="flex items-center gap-1 bg-[#121622] p-1 rounded-xl border border-[#20293D]">
          {['dol', 'star_delta', 'soft_starter', 'vfd'].map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setStartMethod(m)}
              className={`px-2 py-1 rounded-lg text-[10px] font-mono font-bold transition-all cursor-pointer ${
                startMethod === m
                  ? 'bg-amber-500 text-slate-950 shadow'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {m === 'dol' ? 'DOL' : m === 'star_delta' ? 'Y-Δ' : m === 'soft_starter' ? 'Soft' : 'VFD'}
            </button>
          ))}
        </div>

      </div>

    </div>
  );
}

