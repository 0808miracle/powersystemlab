/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useMotorStore } from '../../store/useMotorStore.js';
import { useThemeStore } from '../../store/useThemeStore.js';
import { useAudioStore } from '../../store/useAudioStore.js';
import { playContactorClack, playTripBuzzer, updateMotorHum } from '../../utils/motorAudio.js';
import Motor3DScene from './Motor3DScene.jsx';
import Motor2DPanel from './Motor2DPanel.jsx';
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
  const loadProfile = useMotorStore((s) => s.loadProfile);
  const cableSizeMm2 = useMotorStore((s) => s.cableSizeMm2);
  const cableLengthM = useMotorStore((s) => s.cableLengthM);
  const txKva = useMotorStore((s) => s.txKva);
  const olrClass = useMotorStore((s) => s.olrClass);
  const starDeltaTimerSec = useMotorStore((s) => s.starDeltaTimerSec);
  const breakerRatingA = useMotorStore((s) => s.breakerRatingA);
  const mcbCurve = useMotorStore((s) => s.mcbCurve);
  const simSpeed = useMotorStore((s) => s.simSpeed);
  const setSimSpeed = useMotorStore((s) => s.setSimSpeed);
  const manualBreakerOpen = useMotorStore((s) => s.manualBreakerOpen);
  const singlePhaseLoss = useMotorStore((s) => s.singlePhaseLoss);
  const getMotorResult = useMotorStore((s) => s.getMotorResult);
  const [viewMode, setViewMode] = useState('2d'); // '2d' | '3d'
  const theme = useThemeStore((s) => s.theme);
  const isLight = theme === 'light';
  const isMuted = useAudioStore((s) => s.isMuted);

  const result = useMemo(
    () => getMotorResult(),
    [getMotorResult, motorKw, startMethod, loadProfile, loadTorquePercent, simTimeSec, cableSizeMm2, cableLengthM, txKva, breakerRatingA, mcbCurve, olrClass, starDeltaTimerSec, singlePhaseLoss]
  );

  // Web Audio API motor hum & trip buzzer synchronization
  const prevTrippedRef = useRef(false);
  useEffect(() => {
    const running = isPlaying && !result.isBreakerTripped && result.currentRpm > 10;
    updateMotorHum(result.currentRpm, running, isMuted);
    if (result.isBreakerTripped && !prevTrippedRef.current) {
      playTripBuzzer(isMuted);
    }
    prevTrippedRef.current = result.isBreakerTripped;
    return () => {
      if (!isPlaying) updateMotorHum(0, false, true);
    };
  }, [isPlaying, result.currentRpm, result.isBreakerTripped, isMuted]);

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
        
        {/* Left: Motor Identity */}
        <div className="flex items-center gap-2 min-w-0">
          <div className="w-7 h-7 rounded-lg bg-linear-to-tr from-amber-600 to-rose-600 flex items-center justify-center text-white shadow shrink-0">
            <Zap className="w-3.5 h-3.5" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <span className="font-extrabold text-xs text-white truncate">{motorKw} kW</span>
              <span className="text-[10px] font-mono font-bold px-1.5 py-0.2 rounded bg-amber-950/80 text-amber-300 border border-amber-800">
                {startMethod === 'dol' ? 'DOL' : startMethod === 'star_delta' ? 'Y-Δ' : startMethod === 'soft_starter' ? 'Soft' : 'VFD'}
              </span>
            </div>
            <p className="text-[10px] text-slate-400 font-mono truncate">{currentStage}</p>
          </div>
        </div>

        {/* Center/Right: Unified Tabular-Nums Telemetry Strip + View Switcher */}
        <div className="flex items-center gap-1.5 flex-wrap font-mono tabular-nums text-[11px]">
          <div className={`px-2 py-0.5 rounded-lg border font-bold ${
            currentMultiple >= 4.0 ? 'bg-red-950/80 border-red-700 text-red-300' : 'bg-[#121622] border-[#20293D] text-emerald-300'
          }`}>
            {currentInstantA}A ({currentMultiple.toFixed(2)}×In)
          </div>
          <div className="px-2 py-0.5 rounded-lg bg-[#121622] border border-[#20293D] text-cyan-300 font-bold">
            {result.terminalVoltageV}V (ΔV {result.liveVoltageDipPercent}%)
          </div>
          <div className="hidden xl:block px-2 py-0.5 rounded-lg bg-[#121622] border border-[#20293D] text-sky-300 font-bold">
            {currentRpm} RPM (s={(((motor.syncRpm - currentRpm) / motor.syncRpm) * 100).toFixed(1)}%)
          </div>
          <div className="hidden 2xl:block px-2 py-0.5 rounded-lg bg-[#121622] border border-[#20293D] text-purple-300 font-bold">
            {currentTorqueNm} Nm • <span className={result.windingTempC > 110 ? 'text-rose-400' : 'text-amber-300'}>{result.windingTempC}°C</span>
          </div>

          <div className="flex items-center bg-[#121622] p-0.5 rounded-xl border border-[#20293D]">
            <button
              type="button"
              onClick={() => setViewMode('2d')}
              className={`px-2 py-0.5 rounded-lg font-bold cursor-pointer transition-all ${
                viewMode === '2d' ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              2D Panel
            </button>
            <button
              type="button"
              onClick={() => setViewMode('3d')}
              className={`px-2 py-0.5 rounded-lg font-bold cursor-pointer transition-all ${
                viewMode === '3d' ? 'bg-cyan-600 text-white shadow-sm' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              3D Live
            </button>
          </div>
        </div>

      </div>

      {/* Main Center Schematic & Physical Visualization Canvas (Hero 3D/2D FIRST, Cable/Bus BELOW) */}
      <div className="flex-1 min-h-0 relative flex flex-col justify-between p-2 sm:p-3 gap-2 overflow-hidden">

        {/* Diagnostic Trip / Stall Fault Banner */}
        {(result.isBreakerTripped || result.didStall) && simTimeSec > 0 && (
          <div className="w-full px-3 py-1.5 rounded-xl bg-red-600/95 text-white border border-red-300/60 shadow-lg flex items-center justify-between gap-2 z-20 text-xs font-mono shrink-0">
            <div className="flex items-center gap-2 min-w-0">
              <AlertTriangle className="w-4 h-4 text-yellow-300 shrink-0 animate-pulse" />
              <span className="font-bold truncate">
                {result.isBreakerTripped
                  ? result.tripReason
                  : 'MOTOR STALLED: Electromagnetic torque < Load torque in Star! Switch to DOL/VFD or reduce load.'}
              </span>
            </div>
            <button
              type="button"
              onClick={resetSimulation}
              className="px-2.5 py-0.5 rounded-lg bg-white text-red-700 font-black text-[11px] hover:bg-red-50 cursor-pointer shrink-0"
            >
              Reset Fault
            </button>
          </div>
        )}
        
        {/* HERO SIMULATOR AREA */}
        <div className="flex-1 min-h-[320px] w-full flex items-stretch justify-center z-10">
          {viewMode === '3d' ? (
            <div className="w-full h-full min-h-[320px] relative">
              <Motor3DScene
                motorKw={motorKw}
                startMethod={startMethod}
                loadProfile={loadProfile}
                currentStage={currentStage}
                currentRpm={currentRpm}
                syncRpm={motor.syncRpm}
                currentMultiple={currentMultiple}
                currentInstantA={currentInstantA}
                threePhaseCurrents={result.threePhaseCurrents}
                singlePhaseLoss={singlePhaseLoss}
                thermalCapacityPct={result.thermalCapacityPct}
                windingTempC={result.windingTempC}
                isBreakerTripped={result.isBreakerTripped}
                manualBreakerOpen={manualBreakerOpen}
                breakerA={result.breakerA}
                simSpeed={simSpeed}
                isLight={isLight}
              />
            </div>
          ) : (
            <div className="w-full h-full">
              <Motor2DPanel
                result={result}
                isPlaying={isPlaying}
                simTimeSec={simTimeSec}
                onStart={startSimulation}
                onPause={pauseSimulation}
                onReset={resetSimulation}
                isLight={isLight}
              />
            </div>
          )}
        </div>

        {/* COMPACT BUS + FEEDER CABLE + BREAKER STRIP BELOW SIMULATOR */}
        <div className="w-full grid grid-cols-1 md:grid-cols-3 gap-2 items-center z-10 shrink-0">
          {/* 400V Bus */}
          <div className="px-2.5 py-1.5 rounded-xl bg-[#101420] border border-[#232C42] flex items-center gap-2 font-mono text-xs">
            <div className="flex flex-col gap-0.5 shrink-0">
              <div className="w-7 h-1 bg-amber-500 rounded-full" />
              <div className="w-7 h-1 bg-emerald-500 rounded-full" />
              <div className="w-7 h-1 bg-rose-500 rounded-full" />
            </div>
            <span className="text-slate-300 font-bold truncate">400V 3Φ Grid Bus</span>
          </div>

          {/* Feeder Cable Run */}
          <div className={`px-2.5 py-1 rounded-xl border font-mono text-xs flex flex-col items-center justify-center ${
            isCableOverloaded ? 'bg-red-950/80 text-red-300 border-red-700' : 'bg-[#101420] text-slate-300 border-[#232C42]'
          }`}>
            <svg className="w-full h-3.5" viewBox="0 0 300 16" fill="none">
              <line x1="8" y1="8" x2="292" y2="8" stroke="#1E2538" strokeWidth="7" strokeLinecap="round" />
              <line
                x1="8" y1="8" x2="292" y2="8"
                className={cableGlowClass}
                strokeWidth={isCableOverloaded ? '5' : '3.5'}
                strokeDasharray={currentMultiple > 1.5 ? '12 6' : '6 4'}
                strokeLinecap="round"
              >
                {currentRpm > 0 && (
                  <animate attributeName="stroke-dashoffset" values="100;0" dur={`${(0.6 / Math.max(0.2, currentMultiple)).toFixed(2)}s`} repeatCount="indefinite" />
                )}
              </line>
            </svg>
            <span className="text-[11px] truncate">
              Cable {result.cable.sizeMm2}mm² (Iz={result.cable.izA}A • {cableLoadingPercent}%)
            </span>
          </div>

          {/* Upstream Breaker */}
          <div className={`px-2.5 py-1.5 rounded-xl flex items-center justify-between gap-2 font-mono text-xs ${breakerGlowClass}`}>
            <span className="font-bold text-slate-200 truncate">
              {result.selectedCurve?.name || `${mcbCurve}-Curve`} ({result.breakerA}A)
            </span>
            {result.willMcbTripOnStart ? (
              <span className="text-[11px] px-1.5 py-0.5 bg-red-600 text-white font-bold rounded shrink-0">TRIP</span>
            ) : (
              <span className="text-[11px] px-1.5 py-0.5 bg-emerald-700 text-white font-bold rounded shrink-0">HOLDS</span>
            )}
          </div>
        </div>

      </div>

      {/* ONE PRIMARY MOTOR CONTROL BAR (Start / Stop / Reset / Slow-Mo / Scrubbable Timeline) */}
      <div className="px-3 py-2 bg-[#0A0D15] border-t border-[#1A2234] flex flex-wrap items-center justify-between gap-2 z-10 font-mono">
        <div className="flex items-center gap-1.5">
          {isPlaying ? (
            <button
              type="button"
              onClick={pauseSimulation}
              className="px-3 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs flex items-center gap-1 shadow cursor-pointer active:scale-95"
            >
              <Pause className="w-3.5 h-3.5 fill-current" />
              <span>Stop</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                playContactorClack(isMuted);
                startSimulation();
              }}
              className="px-3.5 py-1.5 rounded-xl bg-linear-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-black text-xs flex items-center gap-1 shadow cursor-pointer active:scale-95"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>{simTimeSec > 0.05 && simTimeSec < 9.95 ? 'Resume' : 'Start'}</span>
            </button>
          )}

          <button
            type="button"
            onClick={resetSimulation}
            className="px-2.5 py-1.5 rounded-xl bg-[#141A28] hover:bg-[#1E2538] border border-[#222C44] text-slate-300 text-xs font-bold flex items-center gap-1 cursor-pointer active:scale-95"
            title="Reset Fault & Timeline to 0.00s"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset</span>
          </button>

          {/* Slow-Mo Speed Selector */}
          <div className="hidden sm:flex items-center gap-0.5 bg-[#12151E] p-0.5 rounded-lg border border-[#1E2538] text-[11px]">
            {[0.05, 0.1, 0.25, 0.5, 1].map((spd) => (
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

        {/* Scrubbable Timeline with Live Playhead */}
        <div className="flex-1 min-w-[140px] max-w-md flex items-center gap-2 text-xs">
          <span className="text-cyan-300 font-bold tabular-nums w-12 text-right">{simTimeSec.toFixed(2)}s</span>
          <input
            type="range"
            min="0"
            max="10"
            step="0.05"
            value={simTimeSec}
            onChange={(e) => {
              if (isPlaying) pauseSimulation();
              setSimTimeSec(Number(e.target.value));
            }}
            className="flex-1 h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-cyan-400"
          />
          <span className="text-slate-400">10s</span>
        </div>
      </div>

    </div>
  );
}

