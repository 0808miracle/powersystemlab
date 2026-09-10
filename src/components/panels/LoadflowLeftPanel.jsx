/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo } from 'react';
import { useLoadflowStore } from '../../store/useLoadflowStore.js';
import { LOADFLOW_PRESETS, solve2BusLoadFlow, solve3BusLoadFlow } from '../../core/loadflow/loadflowPhysics.js';
import LabCompactFooter from '../layout/LabCompactFooter.jsx';
import { 
  Sliders, 
  Zap, 
  RotateCcw, 
  Activity, 
  Layers, 
  Sparkles, 
  ShieldAlert, 
  Gauge, 
  Compass, 
  ArrowRight, 
  TrendingDown,
  BatteryCharging,
  Network,
  ShieldCheck,
  ToggleLeft,
  ToggleRight
} from 'lucide-react';

export default function LoadflowLeftPanel() {
  const busCount = useLoadflowStore((s) => s.busCount);
  const setBusCount = useLoadflowStore((s) => s.setBusCount);

  const sourceVoltagePu = useLoadflowStore((s) => s.sourceVoltagePu);
  const setSourceVoltagePu = useLoadflowStore((s) => s.setSourceVoltagePu);
  const gridMva = useLoadflowStore((s) => s.gridMva);
  const setGridMva = useLoadflowStore((s) => s.setGridMva);
  const sBaseMva = useLoadflowStore((s) => s.sBaseMva);
  const baseVoltageKv = useLoadflowStore((s) => s.baseVoltageKv);
  const setBaseVoltageKv = useLoadflowStore((s) => s.setBaseVoltageKv);

  // Line 1-2
  const rPu = useLoadflowStore((s) => s.rPu);
  const setRPu = useLoadflowStore((s) => s.setRPu);
  const xPu = useLoadflowStore((s) => s.xPu);
  const setXPu = useLoadflowStore((s) => s.setXPu);
  const lengthKm = useLoadflowStore((s) => s.lengthKm);
  const setLengthKm = useLoadflowStore((s) => s.setLengthKm);
  const lineRatingMva = useLoadflowStore((s) => s.lineRatingMva);
  const setLineRatingMva = useLoadflowStore((s) => s.setLineRatingMva);

  // Bus 2 Load & Cap
  const loadActiveMw = useLoadflowStore((s) => s.loadActiveMw);
  const setLoadActiveMw = useLoadflowStore((s) => s.setLoadActiveMw);
  const loadReactiveMvar = useLoadflowStore((s) => s.loadReactiveMvar);
  const setLoadReactiveMvar = useLoadflowStore((s) => s.setLoadReactiveMvar);
  const qCapMvar = useLoadflowStore((s) => s.qCapMvar);
  const setQCapMvar = useLoadflowStore((s) => s.setQCapMvar);

  // 3-Bus
  const hasRingTie = useLoadflowStore((s) => s.hasRingTie);
  const setHasRingTie = useLoadflowStore((s) => s.setHasRingTie);
  const load3Mw = useLoadflowStore((s) => s.load3Mw);
  const setLoad3Mw = useLoadflowStore((s) => s.setLoad3Mw);
  const load3Mvar = useLoadflowStore((s) => s.load3Mvar);
  const setLoad3Mvar = useLoadflowStore((s) => s.setLoad3Mvar);
  const qCap3Mvar = useLoadflowStore((s) => s.qCap3Mvar);
  const setQCap3Mvar = useLoadflowStore((s) => s.setQCap3Mvar);

  const loadPreset = useLoadflowStore((s) => s.loadPreset);
  const resetDefaults = useLoadflowStore((s) => s.resetDefaults);

  const result = useMemo(() => {
    if (busCount === 3) {
      return solve3BusLoadFlow({
        sourceVoltagePu,
        sBaseMva,
        baseVoltageKv,
        r12: rPu,
        x12: xPu,
        lineRating12: lineRatingMva,
        hasRingTie,
        load2Mw: loadActiveMw,
        load2Mvar: loadReactiveMvar,
        qCap2Mvar: qCapMvar,
        load3Mw,
        load3Mvar,
        qCap3Mvar
      });
    }
    return solve2BusLoadFlow({
      sourceVoltagePu,
      sBaseMva,
      baseVoltageKv,
      rPu,
      xPu,
      lengthKm,
      lineRatingMva,
      loadActiveMw,
      loadReactiveMvar,
      qCapMvar
    });
  }, [
    busCount,
    sourceVoltagePu, 
    sBaseMva, 
    baseVoltageKv, 
    rPu, 
    xPu, 
    lengthKm, 
    lineRatingMva, 
    loadActiveMw, 
    loadReactiveMvar,
    qCapMvar,
    hasRingTie,
    load3Mw,
    load3Mvar,
    qCap3Mvar
  ]);

  return (
    <div className="h-full bg-[#0E111A] border-r border-[#1E2538] flex flex-col justify-between overflow-y-auto select-none p-4 space-y-5 scrollbar-thin text-slate-200">
      
      {/* 1. TOP HEADER & TOPOLOGY TOGGLE */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-linear-to-br from-indigo-500 to-cyan-600 flex items-center justify-center shadow-lg shadow-indigo-500/30">
              <Network className="w-5 h-5 text-white" />
            </div>
            <div>
              <h2 className="text-sm font-black text-white tracking-tight uppercase font-mono">
                Load Flow Lab
              </h2>
              <p className="text-[10px] text-slate-400 font-mono">
                AC Transmission &amp; Voltage Stability
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={resetDefaults}
            className="p-2 rounded-xl bg-[#141A28] border border-[#1E2538] hover:border-slate-500 text-slate-400 hover:text-white transition-all cursor-pointer"
            title="Reset to defaults"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>

        {/* 2-BUS / 3-BUS NETWORK TOPOLOGY TOGGLE (User-Requested) */}
        <div className="p-2 rounded-2xl bg-[#090C13] border border-[#1E2538] space-y-1.5 font-mono">
          <div className="flex justify-between items-center px-1">
            <span className="text-[10px] uppercase font-bold text-slate-400 flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5 text-cyan-400" />
              <span>Network Topology</span>
            </span>
            <span className="text-[10px] font-black text-cyan-300">
              {busCount}-Bus System Active
            </span>
          </div>

          <div className="grid grid-cols-2 gap-1.5 p-1 bg-[#121622] rounded-xl border border-[#1E2538]">
            <button
              type="button"
              onClick={() => setBusCount(2)}
              className={`py-2 px-3 rounded-lg text-xs font-black transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                busCount === 2 
                  ? 'bg-linear-to-r from-cyan-600 to-blue-600 text-white shadow-lg shadow-cyan-600/30' 
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Zap className="w-3.5 h-3.5" />
              <span>2-Bus Radial</span>
            </button>

            <button
              type="button"
              onClick={() => setBusCount(3)}
              className={`py-2 px-3 rounded-lg text-xs font-black transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                busCount === 3 
                  ? 'bg-linear-to-r from-indigo-600 to-purple-600 text-white shadow-lg shadow-indigo-600/30' 
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Network className="w-3.5 h-3.5" />
              <span>3-Bus Ring</span>
            </button>
          </div>
        </div>

        {/* Quick Scenario Presets */}
        <div className="space-y-1">
          <label className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1">
            <Sparkles className="w-3 h-3 text-cyan-400" />
            <span>Operational Scenarios</span>
          </label>
          <div className="grid grid-cols-2 gap-1.5">
            {LOADFLOW_PRESETS.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => loadPreset(p.id)}
                className="p-2.5 rounded-xl bg-[#121622] hover:bg-[#1A2234] border border-[#1E2538] hover:border-cyan-500/50 text-left transition-all cursor-pointer group"
              >
                <div className="text-[11px] font-bold text-slate-200 group-hover:text-cyan-300 truncate">
                  {p.name.split('(')[0]}
                </div>
                <div className="text-[9px] text-slate-500 font-mono truncate">
                  {p.name.split('(')[1] ? `(${p.name.split('(')[1]}` : ''}
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* 2. SECTION A: BUS 1 SOURCE GENERATOR (SLACK) */}
      <div className="p-4 rounded-2xl bg-[#090C13] border border-[#1E2538] space-y-3.5">
        <div className="flex items-center justify-between">
          <span className="text-xs font-black text-cyan-300 uppercase tracking-wider font-mono flex items-center gap-1.5">
            <Zap className="w-4 h-4 text-cyan-400" />
            <span>Bus 1: Grid Source (Slack)</span>
          </span>
          <span className="text-[10px] font-mono text-slate-400">V1 âˆ  0.0Â°</span>
        </div>

        {/* Large Touch-Friendly Source Voltage Slider */}
        <div className="space-y-2">
          <div className="flex justify-between items-center text-xs font-mono">
            <span className="text-slate-300 font-bold">Source Voltage (V1)</span>
            <span className="font-black text-cyan-400 text-sm bg-cyan-950/80 px-2.5 py-1 rounded-lg border border-cyan-800">
              {sourceVoltagePu.toFixed(2)} pu ({result.V1Kv.toFixed(1)} kV)
            </span>
          </div>
          <input
            type="range"
            min="0.90"
            max="1.10"
            step="0.01"
            value={sourceVoltagePu}
            onChange={(e) => setSourceVoltagePu(e.target.value)}
            className="w-full h-3 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-cyan-400"
          />
          <div className="flex justify-between text-[10px] font-mono text-slate-500">
            <span>0.90 pu</span>
            <span>1.00 pu (Nominal)</span>
            <span>1.10 pu</span>
          </div>
        </div>

        {/* Grid Base Voltage & Grid MVA */}
        <div className="grid grid-cols-2 gap-2 text-xs font-mono">
          <div className="space-y-1">
            <span className="text-[10px] text-slate-400">Grid Base (kV)</span>
            <select
              value={baseVoltageKv}
              onChange={(e) => setBaseVoltageKv(e.target.value)}
              className="w-full bg-[#141A28] border border-[#1E2538] rounded-xl px-2 py-1.5 text-slate-200 font-bold focus:outline-none focus:border-cyan-500"
            >
              <option value="22">22 kV (Dist)</option>
              <option value="33">33 kV (Subtrans)</option>
              <option value="115">115 kV (Trans)</option>
              <option value="230">230 kV (Bulk)</option>
            </select>
          </div>

          <div className="space-y-1">
            <span className="text-[10px] text-slate-400">Short-Circuit MVA</span>
            <select
              value={gridMva}
              onChange={(e) => setGridMva(e.target.value)}
              className="w-full bg-[#141A28] border border-[#1E2538] rounded-xl px-2 py-1.5 text-slate-200 font-bold focus:outline-none focus:border-cyan-500"
            >
              <option value="500">500 MVA (Weak)</option>
              <option value="1000">1000 MVA (Normal)</option>
              <option value="2500">2500 MVA (Strong)</option>
            </select>
          </div>
        </div>
      </div>

      {/* 3. SECTION B: TRANSMISSION LINE IMPEDANCE (R & X) */}
      <div className="p-4 rounded-2xl bg-[#090C13] border border-[#1E2538] space-y-3.5">
        <div className="flex items-center justify-between">
          <span className="text-xs font-black text-amber-300 uppercase tracking-wider font-mono flex items-center gap-1.5">
            <Activity className="w-4 h-4 text-amber-400" />
            <span>Line Impedance (Z = R + jX)</span>
          </span>
          <span className="text-[10px] font-mono text-slate-400">
            X/R = {(xPu / rPu).toFixed(1)}
          </span>
        </div>

        {/* Large Resistance R Slider */}
        <div className="space-y-2">
          <div className="flex justify-between items-center text-xs font-mono">
            <span className="text-slate-300 font-bold">Series Resistance (R)</span>
            <span className="font-black text-amber-400 text-sm bg-amber-950/80 px-2.5 py-1 rounded-lg border border-amber-800">
              {rPu.toFixed(3)} pu
            </span>
          </div>
          <input
            type="range"
            min="0.01"
            max="0.50"
            step="0.005"
            value={rPu}
            onChange={(e) => setRPu(e.target.value)}
            className="w-full h-3 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-amber-400"
          />
          <div className="flex justify-between text-[10px] font-mono text-slate-500">
            <span>0.01 pu</span>
            <span>0.25 pu (IÂ·R drop)</span>
            <span>0.50 pu</span>
          </div>
        </div>

        {/* Large Reactance X Slider */}
        <div className="space-y-2">
          <div className="flex justify-between items-center text-xs font-mono">
            <span className="text-slate-300 font-bold">Series Reactance (X)</span>
            <span className="font-black text-amber-400 text-sm bg-amber-950/80 px-2.5 py-1 rounded-lg border border-amber-800">
              {xPu.toFixed(3)} pu
            </span>
          </div>
          <input
            type="range"
            min="0.01"
            max="1.00"
            step="0.01"
            value={xPu}
            onChange={(e) => setXPu(e.target.value)}
            className="w-full h-3 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-amber-400"
          />
          <div className="flex justify-between text-[10px] font-mono text-slate-500">
            <span>0.01 pu</span>
            <span>0.50 pu</span>
            <span>1.00 pu</span>
          </div>
        </div>

        {/* Line Length Slider */}
        <div className="space-y-2">
          <div className="flex justify-between items-center text-xs font-mono">
            <span className="text-slate-300 font-bold">Line Length (km)</span>
            <span className="font-black text-amber-300 text-sm bg-slate-900 px-2.5 py-1 rounded-lg border border-slate-700">
              {lengthKm} km
            </span>
          </div>
          <input
            type="range"
            min="5"
            max="100"
            step="1"
            value={lengthKm}
            onChange={(e) => setLengthKm(e.target.value)}
            className="w-full h-3 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-amber-400"
          />
          <div className="flex justify-between text-[10px] font-mono text-slate-500">
            <span>5 km</span>
            <span>50 km</span>
            <span>100 km</span>
          </div>
        </div>

        {/* 3-Bus Ring Tie Toggle */}
        {busCount === 3 && (
          <div className="p-2.5 rounded-xl bg-[#121622] border border-indigo-500/40 flex items-center justify-between font-mono text-xs">
            <span className="text-indigo-300 font-bold">Line 1-3 Ring Tie:</span>
            <button
              type="button"
              onClick={() => setHasRingTie(!hasRingTie)}
              className={`px-3 py-1 rounded-lg font-black transition-all ${
                hasRingTie 
                  ? 'bg-emerald-600 text-white shadow-md' 
                  : 'bg-slate-800 text-slate-400'
              }`}
            >
              {hasRingTie ? 'CLOSED (Ring Grid)' : 'OPEN (Radial Grid)'}
            </button>
          </div>
        )}
      </div>

      {/* 4. SECTION C: BUS 2 LOAD & LOCAL SHUNT CAPACITOR */}
      <div className="p-4 rounded-2xl bg-[#090C13] border border-[#1E2538] space-y-3.5">
        <div className="flex items-center justify-between">
          <span className="text-xs font-black text-rose-400 uppercase tracking-wider font-mono flex items-center gap-1.5">
            <Gauge className="w-4 h-4 text-rose-500" />
            <span>Bus 2: Load &amp; Local Capacitor</span>
          </span>
          <span className="text-[10px] font-mono text-slate-400">PQ Demand</span>
        </div>

        {/* Active Power P Slider */}
        <div className="space-y-2">
          <div className="flex justify-between items-center text-xs font-mono">
            <span className="text-slate-300 font-bold">Active Load (P)</span>
            <span className="font-black text-emerald-400 text-sm bg-emerald-950/80 px-2.5 py-1 rounded-lg border border-emerald-800">
              {loadActiveMw} MW
            </span>
          </div>
          <input
            type="range"
            min="0"
            max="50"
            step="1"
            value={loadActiveMw}
            onChange={(e) => setLoadActiveMw(e.target.value)}
            className="w-full h-3 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-emerald-400"
          />
          <div className="flex justify-between text-[10px] font-mono text-slate-500">
            <span>0 MW</span>
            <span>25 MW</span>
            <span>50 MW</span>
          </div>
        </div>

        {/* Reactive Power Q Slider */}
        <div className="space-y-2">
          <div className="flex justify-between items-center text-xs font-mono">
            <span className="text-slate-300 font-bold">Inductive Load (Q)</span>
            <span className="font-black text-purple-400 text-sm bg-purple-950/80 px-2.5 py-1 rounded-lg border border-purple-800">
              {loadReactiveMvar} Mvar
            </span>
          </div>
          <input
            type="range"
            min="0"
            max="30"
            step="1"
            value={loadReactiveMvar}
            onChange={(e) => setLoadReactiveMvar(e.target.value)}
            className="w-full h-3 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-purple-400"
          />
          <div className="flex justify-between text-[10px] font-mono text-slate-500">
            <span>0 Mvar</span>
            <span>15 Mvar</span>
            <span>30 Mvar</span>
          </div>
        </div>

        {/* LOCAL SHUNT CAPACITOR SLIDER (Supplying Q Locally) */}
        <div className="p-3 rounded-xl bg-[#121622] border border-cyan-500/40 space-y-2">
          <div className="flex justify-between items-center text-xs font-mono">
            <span className="text-cyan-300 font-bold flex items-center gap-1.5">
              <BatteryCharging className="w-4 h-4 text-cyan-400" />
              <span>Shunt Capacitor (Q_cap)</span>
            </span>
            <span className="font-black text-cyan-300 text-sm bg-cyan-950/80 px-2 py-0.5 rounded border border-cyan-700">
              +{qCapMvar} Mvar
            </span>
          </div>
          <input
            type="range"
            min="0"
            max="30"
            step="1"
            value={qCapMvar}
            onChange={(e) => setQCapMvar(e.target.value)}
            className="w-full h-3 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-cyan-400"
          />
          <div className="flex justify-between text-[9px] font-mono text-slate-400">
            <span>0 (No Cap)</span>
            <span className="text-emerald-400">Supplies Q Locally to Boost V</span>
            <span>30 Mvar</span>
          </div>
        </div>
      </div>

      {/* 5. SECTION D: BUS 3 PARAMETERS (IF 3-BUS ACTIVE) */}
      {busCount === 3 && (
        <div className="p-4 rounded-2xl bg-[#090C13] border border-indigo-500/50 space-y-3.5 font-mono">
          <div className="flex items-center justify-between">
            <span className="text-xs font-black text-indigo-300 uppercase tracking-wider flex items-center gap-1.5">
              <Network className="w-4 h-4 text-indigo-400" />
              <span>Bus 3: Substation / Solar Load</span>
            </span>
            <span className="text-[10px] text-slate-400">PQ Node</span>
          </div>

          <div className="space-y-2 text-xs">
            <div className="flex justify-between items-center">
              <span className="text-slate-300">Bus 3 Load (P3)</span>
              <span className="font-bold text-emerald-400 text-sm bg-emerald-950/80 px-2 py-0.5 rounded border border-emerald-800">
                {load3Mw} MW
              </span>
            </div>
            <input
              type="range"
              min="0"
              max="40"
              step="1"
              value={load3Mw}
              onChange={(e) => setLoad3Mw(e.target.value)}
              className="w-full h-3 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-emerald-400"
            />
          </div>

          <div className="space-y-2 text-xs">
            <div className="flex justify-between items-center">
              <span className="text-slate-300">Bus 3 Reactive (Q3)</span>
              <span className="font-bold text-purple-400 text-sm bg-purple-950/80 px-2 py-0.5 rounded border border-purple-800">
                {load3Mvar} Mvar
              </span>
            </div>
            <input
              type="range"
              min="0"
              max="25"
              step="1"
              value={load3Mvar}
              onChange={(e) => setLoad3Mvar(e.target.value)}
              className="w-full h-3 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-purple-400"
            />
          </div>

          {/* Bus 3 Capacitor */}
          <div className="p-2.5 rounded-xl bg-[#121622] border border-cyan-500/30 space-y-1 text-xs">
            <div className="flex justify-between items-center">
              <span className="text-cyan-300 text-[11px] font-bold">Bus 3 Capacitor</span>
              <span className="font-bold text-cyan-300 text-xs">+{qCap3Mvar} Mvar</span>
            </div>
            <input
              type="range"
              min="0"
              max="20"
              step="1"
              value={qCap3Mvar}
              onChange={(e) => setQCap3Mvar(e.target.value)}
              className="w-full h-2.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-cyan-400"
            />
          </div>
        </div>
      )}

      {/* 6. EN 50160 QUICK ALERT BANNER */}
      {result.en50160 || result.en50160_b2 ? (
        <div className={`p-3 rounded-2xl border flex items-center justify-between text-xs font-mono ${(result.en50160?.isCompliant ?? result.en50160_b2?.isCompliant) ? 'bg-emerald-950/70 border-emerald-500 text-emerald-300' : 'bg-red-950/90 border-red-500 text-red-300 animate-pulse'}`}>
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4" />
            <span className="font-bold">EN 50160: V within Â±10%?</span>
          </div>
          <span className="font-black px-2 py-0.5 rounded bg-black/40 uppercase">
            {(result.en50160?.isCompliant ?? result.en50160_b2?.isCompliant) ? 'PASS (Â±10%)' : 'FAIL'}
          </span>
        </div>
      ) : null}
      <LabCompactFooter />
    </div>
  );
}


