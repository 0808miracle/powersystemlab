/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo } from 'react';
import { useMotorStore } from '../../store/useMotorStore.js';
import LabCompactFooter from '../layout/LabCompactFooter.jsx';
import { 
  START_METHODS, 
  STANDARD_CABLES, 
  STANDARD_BREAKER_RATINGS,
  BREAKER_CURVES
} from '../../core/physics/motor.js';
import { 
  Zap, 
  Sliders, 
  Play, 
  Pause, 
  RotateCcw, 
  Flame, 
  Activity, 
  ShieldCheck, 
  Cpu, 
  Layers, 
  Gauge, 
  HelpCircle,
  Clock,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  XCircle
} from 'lucide-react';

export default function MotorLeftPanel() {
  const motorKw = useMotorStore((s) => s.motorKw);
  const setMotorKw = useMotorStore((s) => s.setMotorKw);
  const startMethod = useMotorStore((s) => s.startMethod);
  const setStartMethod = useMotorStore((s) => s.setStartMethod);
  const loadTorquePercent = useMotorStore((s) => s.loadTorquePercent);
  const setLoadTorquePercent = useMotorStore((s) => s.setLoadTorquePercent);
  const simTimeSec = useMotorStore((s) => s.simTimeSec);
  const setSimTimeSec = useMotorStore((s) => s.setSimTimeSec);
  const isPlaying = useMotorStore((s) => s.isPlaying);
  const startSimulation = useMotorStore((s) => s.startSimulation);
  const pauseSimulation = useMotorStore((s) => s.pauseSimulation);
  const resumeSimulation = useMotorStore((s) => s.resumeSimulation);
  const resetSimulation = useMotorStore((s) => s.resetSimulation);
  const cableSizeMm2 = useMotorStore((s) => s.cableSizeMm2);
  const setCableSizeMm2 = useMotorStore((s) => s.setCableSizeMm2);
  const breakerRatingA = useMotorStore((s) => s.breakerRatingA);
  const setBreakerRatingA = useMotorStore((s) => s.setBreakerRatingA);
  const mcbCurve = useMotorStore((s) => s.mcbCurve);
  const setMcbCurve = useMotorStore((s) => s.setMcbCurve);
  const getMotorResult = useMotorStore((s) => s.getMotorResult);

  const result = useMemo(() => getMotorResult(), [getMotorResult, motorKw, startMethod, loadTorquePercent, simTimeSec, cableSizeMm2, breakerRatingA, mcbCurve]);

  const kwPresets = [7.5, 15, 37, 75, 110, 160];
  const loadPresets = [
    { label: 'Unloaded (30%)', val: 30 },
    { label: 'Pump/Fan (80%)', val: 80 },
    { label: 'Full Load (100%)', val: 100 },
    { label: 'Heavy Load (140%)', val: 140 }
  ];

  return (
    <div className="w-full h-full bg-[#0D111A] text-slate-200 border-r border-[#1E2538] flex flex-col justify-between overflow-y-auto custom-scrollbar select-none">
      
      {/* Top Header */}
      <div className="p-3.5 border-b border-[#1E2538] bg-[#0A0D15] space-y-1">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-lg bg-linear-to-tr from-amber-600 to-rose-600 flex items-center justify-center text-white shadow-md">
              <Zap className="w-3.5 h-3.5" />
            </div>
            <h2 className="text-sm font-black text-white tracking-tight uppercase font-mono">
              Motor Lab Setup
            </h2>
          </div>
          <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-amber-950/80 border border-amber-800 text-amber-300 font-bold">
            IEC 60034 / 60947
          </span>
        </div>
        <p className="text-[11px] text-slate-400">
          Configure motor rating, starting method, load torque & timeline.
        </p>
      </div>

      {/* Main Parameters Controls */}
      <div className="p-3.5 flex-1 overflow-y-auto space-y-4">
        
        {/* ========================================================================= */}
        {/* 1. MOTOR POWER (5 - 200 kW) */}
        {/* ========================================================================= */}
        <div className="space-y-2 font-mono">
          <div className="flex justify-between items-center text-xs">
            <span className="font-bold text-slate-300 flex items-center gap-1.5">
              <Activity className="w-3.5 h-3.5 text-amber-400" />
              <span>Motor Rating (kW):</span>
            </span>
            <div className="flex items-center gap-1.5">
              <span className="text-sm font-black text-amber-300 bg-amber-950/80 px-2 py-0.5 rounded border border-amber-800">
                {motorKw} kW
              </span>
              <span className="text-[10px] text-slate-400">
                ({(motorKw * 1.341).toFixed(1)} HP)
              </span>
            </div>
          </div>

          <input
            type="range"
            min="5"
            max="200"
            step="1"
            value={motorKw}
            onChange={(e) => setMotorKw(Number(e.target.value))}
            className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-amber-400"
          />

          {/* Quick kW Preset Chips */}
          <div className="grid grid-cols-6 gap-1 text-[10px]">
            {kwPresets.map((kw) => (
              <button
                key={kw}
                type="button"
                onClick={() => setMotorKw(kw)}
                className={`py-1 rounded-lg border font-bold text-center transition-all cursor-pointer ${
                  motorKw === kw
                    ? 'bg-amber-500 text-slate-950 border-amber-400 shadow-sm'
                    : 'bg-[#141A28] text-slate-400 border-[#222C44] hover:text-slate-200'
                }`}
              >
                {kw}k
              </button>
            ))}
          </div>

          {/* FLC & Speed Quick Badge */}
          <div className="p-2 rounded-xl bg-[#090C13] border border-[#1E2538] flex justify-between text-[10.5px] text-slate-300">
            <span>FLC (In): <strong className="text-amber-300">{result.motor.fullLoadCurrentA} A</strong></span>
            <span>Speed: <strong className="text-slate-200">{result.motor.ratedRpm} RPM</strong></span>
            <span>Tn: <strong className="text-slate-200">{result.motor.ratedTorqueNm} Nm</strong></span>
          </div>
        </div>

        {/* ========================================================================= */}
        {/* 2. STARTING METHOD CHIPS (DOL / Star-Delta / Soft Starter / VFD) */}
        {/* ========================================================================= */}
        <div className="space-y-2 font-mono">
          <label className="text-xs font-bold text-slate-300 flex justify-between items-center">
            <span className="flex items-center gap-1.5">
              <Sliders className="w-3.5 h-3.5 text-cyan-400" />
              <span>Starting Method:</span>
            </span>
            <span className="text-[10px] text-slate-400">
              {startMethod === 'dol' ? '6x Inrush' : startMethod === 'star_delta' ? '2x Star â†’ Delta' : startMethod === 'soft_starter' ? '1.5x In Ramp' : '1.1x VFD'}
            </span>
          </label>

          <div className="grid grid-cols-2 gap-1.5">
            {Object.values(START_METHODS).map((m) => {
              const isSel = startMethod === m.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setStartMethod(m.id)}
                  className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer flex flex-col justify-between min-h-[58px] ${
                    isSel
                      ? 'bg-[#18233C] border-amber-400 ring-1 ring-amber-400/50 shadow-md'
                      : 'bg-[#121622] border-[#222C44] hover:border-slate-600 text-slate-300'
                  }`}
                >
                  <div className="flex items-center justify-between w-full">
                    <span className={`text-xs font-black ${isSel ? 'text-amber-300' : 'text-slate-200'}`}>
                      {m.shortName}
                    </span>
                    <span className={`text-[8.5px] px-1 py-0.2 rounded font-bold border ${m.badgeColor}`}>
                      {m.id === 'dol' ? '6x In' : m.id === 'star_delta' ? '2x In' : m.id === 'soft_starter' ? '1.5x In' : '1.1x In'}
                    </span>
                  </div>
                  <span className="text-[9.5px] text-slate-400 mt-1 line-clamp-1">
                    {m.id === 'dol' ? 'Peak inrush = 6*In' : m.id === 'star_delta' ? 'Istart = 2*In (1/3 DOL)' : m.id === 'soft_starter' ? '1.5*In ramp limit' : '1.1*In V/f PWM'}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* ========================================================================= */}
        {/* 3. LOAD TORQUE SLIDER (20% - 150%) */}
        {/* ========================================================================= */}
        <div className="space-y-2 font-mono">
          <div className="flex justify-between items-center text-xs">
            <span className="font-bold text-slate-300 flex items-center gap-1.5">
              <Gauge className="w-3.5 h-3.5 text-purple-400" />
              <span>Load Torque:</span>
            </span>
            <div className="flex items-center gap-1.5">
              <span className="text-sm font-black text-purple-300 bg-purple-950/80 px-2 py-0.5 rounded border border-purple-800">
                {loadTorquePercent}%
              </span>
              <span className="text-[10px] text-slate-400">
                ({result.loadTorqueNm} Nm)
              </span>
            </div>
          </div>

          <input
            type="range"
            min="20"
            max="150"
            step="5"
            value={loadTorquePercent}
            onChange={(e) => setLoadTorquePercent(Number(e.target.value))}
            className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-purple-400"
          />

          <div className="grid grid-cols-2 gap-1 text-[10px]">
            {loadPresets.map((lp) => (
              <button
                key={lp.val}
                type="button"
                onClick={() => setLoadTorquePercent(lp.val)}
                className={`py-1 px-1.5 rounded-lg border font-bold text-center transition-all cursor-pointer ${
                  loadTorquePercent === lp.val
                    ? 'bg-purple-600 text-white border-purple-400 shadow-sm'
                    : 'bg-[#141A28] text-slate-400 border-[#222C44] hover:text-slate-200'
                }`}
              >
                {lp.label}
              </button>
            ))}
          </div>
        </div>

        {/* ========================================================================= */}
        {/* 4. STARTING TIMELINE & SCRUBBER SLIDER */}
        {/* ========================================================================= */}
        <div className="p-3 rounded-2xl bg-[#090C13] border-2 border-[#1E2538] space-y-2.5 font-mono">
          <div className="flex justify-between items-center text-xs">
            <span className="font-bold text-slate-200 flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-cyan-400" />
              <span>Starting Timeline:</span>
            </span>
            <span className="text-sm font-black text-cyan-300">
              {simTimeSec.toFixed(2)}s / 10.0s
            </span>
          </div>

          {/* Timeline Slider */}
          <input
            type="range"
            min="0.0"
            max="10.0"
            step="0.05"
            value={simTimeSec}
            onChange={(e) => {
              if (isPlaying) pauseSimulation();
              setSimTimeSec(Number(e.target.value));
            }}
            className="w-full h-2.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-cyan-400"
          />

          {/* Simulation Control Buttons */}
          <div className="flex items-center gap-1.5 pt-1">
            {isPlaying ? (
              <button
                type="button"
                onClick={pauseSimulation}
                className="flex-1 py-2 px-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs flex items-center justify-center gap-1.5 shadow-lg shadow-amber-950/60 cursor-pointer active:scale-95"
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
                    resumeSimulation();
                  }
                }}
                className="flex-1 py-2 px-3 rounded-xl bg-linear-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-black text-xs flex items-center justify-center gap-1.5 shadow-lg shadow-emerald-950/60 cursor-pointer active:scale-95"
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>{simTimeSec > 0.2 && simTimeSec < 9.8 ? 'Resume' : 'Start Motor'}</span>
              </button>
            )}

            <button
              type="button"
              onClick={resetSimulation}
              className="py-2 px-3 rounded-xl bg-[#141A28] hover:bg-[#1E2538] border border-[#222C44] text-slate-300 text-xs font-bold flex items-center justify-center gap-1 cursor-pointer active:scale-95"
              title="Reset Timeline to t=0.1s"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>
          </div>

          <div className="flex justify-between items-center text-[10px] text-slate-400 pt-1">
            <span>Stage: <strong className="text-white">{result.currentStage}</strong></span>
            <span>Speed: <strong className="text-cyan-300">{result.currentRpm} RPM</strong></span>
          </div>
        </div>

        {/* ========================================================================= */}
        {/* 5. UPSTREAM INFRASTRUCTURE (CABLE & BREAKER CURVE AUDIT) */}
        {/* ========================================================================= */}
        <div className="p-3 rounded-2xl bg-[#090C13] border border-[#1E2538] space-y-2.5 font-mono text-xs">
          <div className="flex justify-between items-center">
            <span className="font-bold text-slate-300 flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-blue-400" />
              <span>Upstream Switchgear &amp; MCB:</span>
            </span>
            <span className="text-[9px] px-1.5 py-0.2 rounded bg-blue-950 text-blue-300 border border-blue-800">
              IEC 60898 / 60947
            </span>
          </div>

          {/* MCB Curve Selector (B, C, D, MCCB) */}
          <div className="space-y-1">
            <label className="text-[10px] text-slate-400 flex justify-between">
              <span>Breaker Characteristic Curve:</span>
              <span className="text-amber-400 font-bold">
                {mcbCurve === 'B' ? '3-5x In (Resistive)' : mcbCurve === 'C' ? '5-10x In (General)' : mcbCurve === 'D' ? '10-20x In (Motor)' : '10-14x In (MCCB)'}
              </span>
            </label>
            <div className="grid grid-cols-4 gap-1">
              {['B', 'C', 'D', 'MCCB'].map((curveId) => (
                <button
                  key={curveId}
                  type="button"
                  onClick={() => setMcbCurve(curveId)}
                  className={`py-1 rounded-lg border font-bold text-center text-xs transition-all cursor-pointer ${
                    mcbCurve === curveId
                      ? curveId === 'D'
                        ? 'bg-emerald-600 text-white border-emerald-400 shadow-sm'
                        : curveId === 'MCCB'
                        ? 'bg-cyan-600 text-white border-cyan-400 shadow-sm'
                        : 'bg-amber-600 text-white border-amber-400 shadow-sm'
                      : 'bg-[#141A28] text-slate-400 border-[#222C44] hover:text-slate-200'
                  }`}
                >
                  {curveId === 'MCCB' ? 'MCCB' : `${curveId}-Curve`}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 text-[11px]">
            <div className="space-y-1">
              <label className="text-[10px] text-slate-400">Feeder Cable:</label>
              <select
                value={cableSizeMm2 || result.cable.sizeMm2}
                onChange={(e) => setCableSizeMm2(Number(e.target.value))}
                className="w-full bg-[#141A28] border border-[#222C44] rounded-lg p-1.5 text-slate-200 text-[11px] focus:outline-none focus:border-amber-400 cursor-pointer"
              >
                {STANDARD_CABLES.map((c) => (
                  <option key={c.sizeMm2} value={c.sizeMm2}>
                    {c.sizeMm2} mmÂ² (Iz = {c.izA}A)
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-[10px] text-slate-400">Breaker Rating (In):</label>
              <select
                value={breakerRatingA || result.breakerA}
                onChange={(e) => setBreakerRatingA(Number(e.target.value))}
                className="w-full bg-[#141A28] border border-[#222C44] rounded-lg p-1.5 text-slate-200 text-[11px] focus:outline-none focus:border-amber-400 cursor-pointer"
              >
                {STANDARD_BREAKER_RATINGS.map((b) => (
                  <option key={b} value={b}>
                    {b} A
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Will MCB Trip on Start? Live Quick Card */}
          <div className={`p-2.5 rounded-xl border flex flex-col gap-1 transition-all ${
            result.willMcbTripOnStart
              ? 'bg-rose-950/60 border-rose-700 text-rose-200'
              : 'bg-emerald-950/50 border-emerald-700/80 text-emerald-200'
          }`}>
            <div className="flex items-center justify-between text-xs font-bold">
              <span className="flex items-center gap-1.5">
                {result.willMcbTripOnStart ? (
                  <XCircle className="w-4 h-4 text-rose-400" />
                ) : (
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                )}
                <span>Will MCB Trip on Start?</span>
              </span>
              <span className={`px-2 py-0.5 rounded text-[10px] font-black tracking-wide border ${
                result.willMcbTripOnStart
                  ? 'bg-rose-600 text-white border-rose-500 shadow-md shadow-rose-950/50'
                  : 'bg-emerald-600 text-white border-emerald-500 shadow-md shadow-emerald-950/50'
              }`}>
                {result.willMcbTripOnStart ? 'YES (TRIPS!)' : 'NO (HOLDS!)'}
              </span>
            </div>

            <p className="text-[10px] leading-relaxed opacity-90">
              {result.mcbTripReason}
            </p>

            {result.willMcbTripOnStart && (
              <div className="mt-0.5 text-[9.5px] font-bold text-amber-300 bg-amber-950/80 px-2 py-1 rounded border border-amber-800 flex items-center gap-1">
                <AlertTriangle className="w-3 h-3 text-amber-400 shrink-0" />
                <span>{result.mcbSuggestion}</span>
              </div>
            )}
          </div>
        </div>

      </div>

      {/* Bottom Summary Bar */}
      <div className="p-3 bg-[#0A0D15] border-t border-[#1E2538] text-[10.5px] font-mono text-slate-400 flex justify-between items-center">
        <span>Starting Current:</span>
        <span className="text-amber-400 font-bold">
          {result.peakInrushA} A ({result.peakInrushMultiple}x In)
        </span>
      </div>
      <LabCompactFooter />
    </div>
  );
}

