/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { useRcdStore } from '../../store/useRcdStore.js';
import { useThemeStore } from '../../store/useThemeStore.js';
import { 
  Zap, 
  ShieldAlert, 
  ShieldCheck, 
  RotateCcw, 
  User, 
  AlertTriangle, 
  CheckCircle2, 
  Activity,
  Flame,
  Radio
} from 'lucide-react';

export default function RcdPowerCanvas() {
  const rcdType = useRcdStore((s) => s.rcdType);
  const ratingIn = useRcdStore((s) => s.ratingIn);
  const sensitivityMa = useRcdStore((s) => s.sensitivityMa);
  const leakageCurrentMa = useRcdStore((s) => s.leakageCurrentMa);
  const rcdState = useRcdStore((s) => s.rcdState);
  const tripTimeMs = useRcdStore((s) => s.tripTimeMs);
  const tripReason = useRcdStore((s) => s.tripReason);
  const isInjecting = useRcdStore((s) => s.isInjecting);
  const personTouching = useRcdStore((s) => s.personTouching);
  const setPersonTouching = useRcdStore((s) => s.setPersonTouching);
  const injectLeakage = useRcdStore((s) => s.injectLeakage);
  const resetRcd = useRcdStore((s) => s.resetRcd);
  const pressTestButton = useRcdStore((s) => s.pressTestButton);

  const status = useRcdStore((s) => s.getComputedStatus)();
  const theme = useThemeStore((s) => s.theme);
  const isLight = theme === 'light';
  const isTripped = rcdState === 'TRIPPED' || rcdState === 'TEST_TRIP';
  const hasLeakage = !isTripped && leakageCurrentMa > 0;

  return (
    <div className={`relative w-full h-full overflow-hidden flex flex-col p-3 sm:p-4 select-none ${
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

      {/* Top Status Header */}
      <div className="z-10 flex flex-wrap items-center justify-between gap-2.5 bg-[#0D121F]/90 border border-[#1E2538] p-3 rounded-2xl shadow-xl backdrop-blur-md">
        <div className="flex items-center gap-3">
          <div className={`p-2.5 rounded-xl border ${
            isTripped
              ? 'bg-red-950/80 border-red-500 text-red-400 animate-pulse'
              : hasLeakage
              ? 'bg-amber-950/80 border-amber-500 text-amber-400'
              : 'bg-emerald-950/80 border-emerald-500 text-emerald-400'
          }`}>
            {isTripped ? (
              <ShieldAlert className="w-5 h-5" />
            ) : hasLeakage ? (
              <AlertTriangle className="w-5 h-5" />
            ) : (
              <ShieldCheck className="w-5 h-5" />
            )}
          </div>
          <div>
            <div className="text-xs font-mono font-black text-slate-100 flex items-center gap-2">
              <span>RCD / RCCB: Type {rcdType} ({ratingIn}A / {sensitivityMa}mA)</span>
              <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                isTripped
                  ? 'bg-red-950 text-red-300 border-red-700'
                  : hasLeakage
                  ? 'bg-amber-950 text-amber-300 border-amber-700'
                  : 'bg-emerald-950 text-emerald-300 border-emerald-700'
              }`}>
                {rcdState === 'TEST_TRIP' 
                  ? 'TEST BUTTON TRIPPED' 
                  : isTripped 
                  ? `TRIPPED IN ${tripTimeMs || 24} ms` 
                  : hasLeakage 
                  ? `LEAKAGE ${leakageCurrentMa} mA DETECTED` 
                  : 'NORMAL BALANCED STATE (IL = IN)'}
              </span>
            </div>
            <p className="text-[11px] text-slate-400 font-mono line-clamp-1">
              {isTripped
                ? tripReason || 'RCD contacts opened. Shock current extinguished instantly.'
                : hasLeakage
                ? `Core flux imbalance ΔΦ = ${status.fluxImbalance.toFixed(2)} p.u. (Evaluating trip...)`
                : 'Current in Live equals Neutral (ΣI = 0). Toroid net flux = 0.'}
            </p>
          </div>
        </div>

        {/* Live Residual Current Indicator */}
        <div className="flex items-center gap-2">
          <div className={`px-3 py-1.5 rounded-xl border font-mono text-xs flex items-center gap-1.5 ${
            isTripped
              ? 'bg-slate-900 border-slate-700 text-slate-400'
              : leakageCurrentMa >= sensitivityMa
              ? 'bg-red-950/80 border-red-500 text-red-200 animate-pulse'
              : 'bg-emerald-950/80 border-emerald-600 text-emerald-200'
          }`}>
            <Activity className="w-4 h-4 text-emerald-400" />
            <span>Id: <strong>{isTripped ? '0.0' : leakageCurrentMa} mA</strong></span>
          </div>

          {isTripped && (
            <button
              type="button"
              onClick={resetRcd}
              className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-mono text-xs font-bold flex items-center gap-1 cursor-pointer active:scale-95 shadow-md"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>
          )}
        </div>
      </div>

      {/* Main Single-Line Diagram / Wiring Schematic SVG Canvas */}
      <div className="flex-1 relative flex items-center justify-center my-2 sm:my-3 z-10 overflow-hidden">
        <svg
          viewBox="0 0 920 540"
          className="w-full h-full max-h-[560px] object-contain drop-shadow-2xl"
          preserveAspectRatio="xMidYMid meet"
        >
          <defs>
            {/* Gradient Definitions */}
            <linearGradient id="liveWireGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#EF4444" />
              <stop offset="100%" stopColor="#F87171" />
            </linearGradient>
            <linearGradient id="neutralWireGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#3B82F6" />
              <stop offset="100%" stopColor="#60A5FA" />
            </linearGradient>
            <linearGradient id="earthWireGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#10B981" />
              <stop offset="50%" stopColor="#FBBF24" />
              <stop offset="100%" stopColor="#10B981" />
            </linearGradient>
            <linearGradient id="leakageGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#F59E0B" />
              <stop offset="100%" stopColor="#EF4444" />
            </linearGradient>
            
            {/* Filter for glowing current paths */}
            <filter id="glowEffect" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="3" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* ========================================================= */}
          {/* 1. POWER SOURCE (230V AC Supply Mains L + N) */}
          {/* ========================================================= */}
          <g transform="translate(30, 80)">
            <rect x="0" y="0" width="110" height="240" rx="16" fill="#101524" stroke="#25304C" strokeWidth="2" />
            <text x="55" y="32" fill="#94A3B8" fontSize="11" fontWeight="bold" textAnchor="middle" fontFamily="sans-serif">230V MAINS</text>
            <text x="55" y="48" fill="#38BDF8" fontSize="13" fontWeight="900" textAnchor="middle" fontFamily="monospace">50 Hz AC</text>
            
            {/* Source Terminals */}
            {/* Live Terminal */}
            <circle cx="95" cy="90" r="7" fill="#EF4444" />
            <text x="75" y="94" fill="#FCA5A5" fontSize="12" fontWeight="bold" fontFamily="monospace">L</text>
            
            {/* Neutral Terminal */}
            <circle cx="95" cy="170" r="7" fill="#3B82F6" />
            <text x="75" y="174" fill="#93C5FD" fontSize="12" fontWeight="bold" fontFamily="monospace">N</text>

            {/* Earth Bar connection at Transformer Neutral (TN-S) */}
            <circle cx="55" cy="215" r="5" fill="#10B981" />
            <line x1="55" y1="215" x2="55" y2="235" stroke="#10B981" strokeWidth="3" />
            {/* Ground symbol at source */}
            <line x1="40" y1="235" x2="70" y2="235" stroke="#10B981" strokeWidth="3" />
            <line x1="46" y1="241" x2="64" y2="241" stroke="#10B981" strokeWidth="2.5" />
            <line x1="51" y1="247" x2="59" y2="247" stroke="#10B981" strokeWidth="2" />
            <text x="55" y="260" fill="#34D399" fontSize="9" fontWeight="bold" textAnchor="middle" fontFamily="monospace">SOURCE PE</text>
          </g>

          {/* ========================================================= */}
          {/* 2. RCD ENCLOSURE & CORE BALANCE TOROID TRANSFORMER */}
          {/* ========================================================= */}
          <g transform="translate(190, 50)">
            {/* Outer RCD Device Housing */}
            <rect 
              x="0" 
              y="0" 
              width="230" 
              height="300" 
              rx="20" 
              fill="#0F1422" 
              stroke={isTripped ? '#EF4444' : '#10B981'} 
              strokeWidth={isTripped ? '3' : '2'}
              className="transition-all duration-300"
            />
            
            {/* RCD Device Nameplate Header */}
            <rect x="12" y="12" width="206" height="34" rx="10" fill="#171F32" />
            <text x="24" y="34" fill="#F8FAFC" fontSize="13" fontWeight="900" fontFamily="sans-serif">
              RCD Type {rcdType}
            </text>
            <text x="206" y="34" fill="#10B981" fontSize="11" fontWeight="bold" textAnchor="end" fontFamily="monospace">
              {ratingIn}A / {sensitivityMa}mA
            </text>

            {/* Test Button "T" physical indicator */}
            <g 
              transform="translate(165, 55)" 
              className="cursor-pointer hover:opacity-80"
              onClick={pressTestButton}
            >
              <rect x="0" y="0" width="46" height="26" rx="6" fill="#1E293B" stroke="#38BDF8" strokeWidth="1.5" />
              <text x="23" y="17" fill="#38BDF8" fontSize="11" fontWeight="900" textAnchor="middle" fontFamily="sans-serif">TEST</text>
            </g>

            {/* Test Circuit Bypass Resistor Diagram */}
            <path 
              d="M 50 120 L 50 70 L 160 70" 
              fill="none" 
              stroke="#38BDF8" 
              strokeWidth="1.5" 
              strokeDasharray="3 3" 
            />
            <path 
              d="M 210 70 L 210 200 L 160 200" 
              fill="none" 
              stroke="#38BDF8" 
              strokeWidth="1.5" 
              strokeDasharray="3 3" 
            />

            {/* TOROIDAL CORE (Current Transformer CT) */}
            <g transform="translate(105, 160)">
              {/* Outer Toroid Ring */}
              <ellipse 
                cx="0" 
                cy="0" 
                rx="42" 
                ry="65" 
                fill="#182238" 
                stroke={hasLeakage ? '#F59E0B' : '#475569'} 
                strokeWidth="12" 
              />
              {/* Inner Toroid Aperture */}
              <ellipse cx="0" cy="0" rx="26" ry="46" fill="#0F1422" />

              {/* Toroid Core Flux Vector Graphics */}
              {hasLeakage && (
                <ellipse 
                  cx="0" 
                  cy="0" 
                  rx="34" 
                  ry="56" 
                  fill="none" 
                  stroke="#EF4444" 
                  strokeWidth="3" 
                  strokeDasharray="6 4"
                  className="animate-spin"
                  style={{ animationDuration: '3s' }}
                />
              )}

              {/* Sensing Secondary Coil wrapped around Toroid */}
              <path 
                d="M -36 -12 Q -46 -5 -36 2 Q -46 9 -36 16 Q -46 23 -36 30" 
                fill="none" 
                stroke="#F59E0B" 
                strokeWidth="3" 
              />

              {/* Secondary sensing leads to Trip Relay Latch */}
              <path d="M -42 0 L -65 0 L -65 -30" fill="none" stroke="#F59E0B" strokeWidth="2" />
              <path d="M -42 22 L -72 22 L -72 -30" fill="none" stroke="#F59E0B" strokeWidth="2" />

              {/* Electromagnetic Polarized Trip Solenoid Relay */}
              <g transform="translate(-80, -60)">
                <rect x="0" y="0" width="30" height="24" rx="4" fill="#2A3854" stroke="#F59E0B" strokeWidth="1.5" />
                <text x="15" y="16" fill="#FDE047" fontSize="9" fontWeight="bold" textAnchor="middle" fontFamily="monospace">TRIP</text>
                {/* Mechanical trip linkage line to contact switches */}
                <line 
                  x1="15" 
                  y1="0" 
                  x2="15" 
                  y2="-30" 
                  stroke={isTripped ? '#EF4444' : '#64748B'} 
                  strokeWidth="2" 
                  strokeDasharray="3 2" 
                />
              </g>

              {/* Flux Balance Equation text */}
              <text x="0" y="-76" fill={hasLeakage ? '#F87171' : '#94A3B8'} fontSize="10" fontWeight="bold" textAnchor="middle" fontFamily="monospace">
                {hasLeakage ? `Î”Î¦ = ${status.fluxImbalance.toFixed(1)} p.u.` : 'Net Flux Î¦ = 0'}
              </text>
            </g>

            {/* MECHANICAL CONTACT SWITCHES (Live & Neutral) */}
            {/* 1. Live Contact */}
            <g transform="translate(45, 120)">
              <circle cx="0" cy="0" r="4" fill="#EF4444" />
              <circle cx="40" cy="0" r="4" fill="#EF4444" />
              {/* Moving Contact Blade */}
              {isTripped ? (
                // Open contact tilted upward
                <line x1="0" y1="0" x2="32" y2="-20" stroke="#EF4444" strokeWidth="3.5" strokeLinecap="round" />
              ) : (
                // Closed contact bridge
                <line x1="0" y1="0" x2="40" y2="0" stroke="#EF4444" strokeWidth="3.5" strokeLinecap="round" />
              )}
              {isTripped && (
                <text x="20" y="-24" fill="#EF4444" fontSize="10" fontWeight="900" fontFamily="sans-serif">OPEN</text>
              )}
            </g>

            {/* 2. Neutral Contact */}
            <g transform="translate(45, 200)">
              <circle cx="0" cy="0" r="4" fill="#3B82F6" />
              <circle cx="40" cy="0" r="4" fill="#3B82F6" />
              {/* Moving Contact Blade */}
              {isTripped ? (
                // Open contact tilted upward
                <line x1="0" y1="0" x2="32" y2="-20" stroke="#3B82F6" strokeWidth="3.5" strokeLinecap="round" />
              ) : (
                // Closed contact bridge
                <line x1="0" y1="0" x2="40" y2="0" stroke="#3B82F6" strokeWidth="3.5" strokeLinecap="round" />
              )}
            </g>

            {/* Manual Operating Lever Handle */}
            <g transform="translate(180, 245)">
              <rect x="0" y="0" width="36" height="36" rx="8" fill="#1E293B" stroke="#475569" strokeWidth="1.5" />
              <text x="18" y="23" fill={isTripped ? '#EF4444' : '#10B981'} fontSize="14" fontWeight="900" textAnchor="middle" fontFamily="monospace">
                {isTripped ? '0' : 'I'}
              </text>
            </g>
          </g>

          {/* ========================================================= */}
          {/* 3. CONDUCTOR RUNS (Supply -> RCD -> Equipment) */}
          {/* ========================================================= */}
          {/* Live Wire Path */}
          {/* Supply to RCD Switch */}
          <line x1="125" y1="170" x2="235" y2="170" stroke="url(#liveWireGrad)" strokeWidth="4" />
          
          {/* Inside RCD Live wire through Toroid */}
          <line 
            x1="275" 
            y1="170" 
            x2="490" 
            y2="170" 
            stroke={isTripped ? '#475569' : 'url(#liveWireGrad)'} 
            strokeWidth="4" 
          />

          {/* Neutral Wire Path */}
          {/* Supply to RCD Switch */}
          <line x1="125" y1="250" x2="235" y2="250" stroke="url(#neutralWireGrad)" strokeWidth="4" />
          
          {/* Inside RCD Neutral wire through Toroid */}
          <line 
            x1="275" 
            y1="250" 
            x2="490" 
            y2="250" 
            stroke={isTripped ? '#475569' : 'url(#neutralWireGrad)'} 
            strokeWidth="4" 
          />

          {/* Current Flow Direction Arrow Annotations */}
          {!isTripped && (
            <g fill="#FCA5A5" fontSize="10" fontWeight="bold" fontFamily="monospace">
              <text x="155" y="162">IL â†’ (10A)</text>
              <text x="155" y="242">â† IN</text>
            </g>
          )}

          {/* ========================================================= */}
          {/* 4. DOWNSTREAM FAULTY EQUIPMENT (Metallic Washing Machine / Enclosure) */}
          {/* ========================================================= */}
          <g transform="translate(490, 80)">
            {/* Metallic Appliance Chassis */}
            <rect 
              x="0" 
              y="0" 
              width="150" 
              height="240" 
              rx="16" 
              fill="#111827" 
              stroke={hasLeakage ? '#F59E0B' : '#374151'} 
              strokeWidth={hasLeakage ? '3' : '2'} 
            />
            
            <text x="75" y="28" fill="#F3F4F6" fontSize="12" fontWeight="bold" textAnchor="middle" fontFamily="sans-serif">
              LOAD APPLIANCE
            </text>
            <text x="75" y="44" fill="#9CA3AF" fontSize="10" textAnchor="middle" fontFamily="monospace">
              Metal Chassis
            </text>

            {/* Internal Appliance Load (Heating element / Motor coil) */}
            <rect x="25" y="65" width="100" height="70" rx="8" fill="#1F2937" stroke="#4B5563" strokeWidth="1" />
            <path 
              d="M 35 100 Q 45 80 55 100 Q 65 120 75 100 Q 85 80 95 100 Q 105 120 115 100" 
              fill="none" 
              stroke={isTripped ? '#4B5563' : '#F59E0B'} 
              strokeWidth="2.5" 
            />
            <text x="75" y="125" fill="#9CA3AF" fontSize="9" textAnchor="middle" fontFamily="monospace">Internal Load (10A)</text>

            {/* Live & Neutral connections to Load Element */}
            <line x1="0" y1="90" x2="25" y2="90" stroke={isTripped ? '#4B5563' : '#EF4444'} strokeWidth="3" />
            <line x1="0" y1="170" x2="25" y2="170" stroke={isTripped ? '#4B5563' : '#3B82F6'} strokeWidth="3" />
            <line x1="25" y1="170" x2="25" y2="100" stroke={isTripped ? '#4B5563' : '#3B82F6'} strokeWidth="2.5" />

            {/* Insulation Breakdown Fault Switch to Metallic Enclosure */}
            <g transform="translate(15, 80)">
              <circle cx="10" cy="10" r="4" fill="#EF4444" />
              <line x1="10" y1="10" x2="10" y2="-20" stroke="#EF4444" strokeWidth="2" strokeDasharray="2 2" />
              <circle cx="10" cy="-20" r="4" fill="#F59E0B" />
              {/* Spark icon at fault contact */}
              {hasLeakage && (
                <path 
                  d="M 10 -20 L 5 -30 L 15 -28 L 8 -40 L 18 -26 L 10 -26 Z" 
                  fill="#EF4444" 
                  stroke="#FDE047" 
                  strokeWidth="1"
                  className="animate-pulse" 
                />
              )}
            </g>
            <text x="32" y="62" fill="#F87171" fontSize="9" fontWeight="bold" fontFamily="monospace">
              INSULATION FAULT
            </text>

            {/* Appliance Protective Earth (PE) Connection Point */}
            <circle cx="75" cy="225" r="5" fill="#10B981" />
            <text x="95" y="229" fill="#34D399" fontSize="10" fontWeight="bold" fontFamily="monospace">PE</text>
          </g>

          {/* ========================================================= */}
          {/* 5. PERSON TOUCHING FAULTY CHASSIS & EARTH RETURN */}
          {/* ========================================================= */}
          <g transform="translate(680, 100)">
            {/* Person Character Graphic */}
            {/* Head */}
            <circle 
              cx="45" 
              cy="35" 
              r="20" 
              fill="#1E293B" 
              stroke={hasLeakage && personTouching ? '#EF4444' : '#38BDF8'} 
              strokeWidth="2.5" 
            />
            {/* Face/Eye styling */}
            <circle cx="38" cy="32" r="2.5" fill="#E2E8F0" />
            <circle cx="52" cy="32" r="2.5" fill="#E2E8F0" />
            <path d="M 40 44 Q 45 48 50 44" fill="none" stroke="#E2E8F0" strokeWidth="2" />

            {/* Torso & Heart */}
            <rect 
              x="25" 
              y="60" 
              width="40" 
              height="80" 
              rx="12" 
              fill="#1E293B" 
              stroke={hasLeakage && personTouching ? '#EF4444' : '#38BDF8'} 
              strokeWidth="2.5" 
            />
            
            {/* Heart symbol (Ventricular fibrillation indicator) */}
            <path 
              d="M 45 78 C 45 74 38 70 38 76 C 38 82 45 88 45 92 C 45 88 52 82 52 76 C 52 70 45 74 45 78 Z" 
              fill={hasLeakage && personTouching ? '#EF4444' : '#10B981'}
              className={hasLeakage && personTouching ? 'animate-ping' : ''}
            />

            {/* Left Arm touching the metallic enclosure */}
            <path 
              d="M 25 75 L -40 100" 
              fill="none" 
              stroke={hasLeakage && personTouching ? '#EF4444' : '#38BDF8'} 
              strokeWidth="5" 
              strokeLinecap="round" 
            />
            {/* Hand touching contact */}
            <circle cx="-40" cy="100" r="6" fill={hasLeakage && personTouching ? '#EF4444' : '#38BDF8'} />

            {/* Right Arm */}
            <path d="M 65 75 L 85 110" fill="none" stroke="#38BDF8" strokeWidth="4" strokeLinecap="round" />

            {/* Legs */}
            <line 
              x1="35" 
              y1="140" 
              x2="30" 
              y2="220" 
              stroke={hasLeakage && personTouching ? '#EF4444' : '#38BDF8'} 
              strokeWidth="5" 
              strokeLinecap="round" 
            />
            <line 
              x1="55" 
              y1="140" 
              x2="60" 
              y2="220" 
              stroke={hasLeakage && personTouching ? '#EF4444' : '#38BDF8'} 
              strokeWidth="5" 
              strokeLinecap="round" 
            />

            {/* Feet touching ground */}
            <ellipse cx="25" cy="222" rx="10" ry="4" fill="#38BDF8" />
            <ellipse cx="65" cy="222" rx="10" ry="4" fill="#38BDF8" />

            {/* Person Label & Body Resistance */}
            <text x="45" y="10" fill="#F8FAFC" fontSize="12" fontWeight="bold" textAnchor="middle" fontFamily="sans-serif">
              HUMAN BODY
            </text>
            <text x="45" y="165" fill="#38BDF8" fontSize="10" fontWeight="bold" textAnchor="middle" fontFamily="monospace">
              Rbody â‰ˆ 1000 Î©
            </text>
          </g>

          {/* ========================================================= */}
          {/* 6. EARTH ELECTRODES & GROUND SOIL LAYER */}
          {/* ========================================================= */}
          <g transform="translate(0, 420)">
            {/* Ground Soil Line */}
            <line x1="20" y1="0" x2="900" y2="0" stroke="#334155" strokeWidth="3" />
            <text x="50" y="-10" fill="#64748B" fontSize="11" fontWeight="bold" fontFamily="monospace">
              SOIL / EARTH PLANE
            </text>

            {/* Earth Rod under Person's Feet */}
            <g transform="translate(725, 0)">
              <line x1="0" y1="0" x2="0" y2="50" stroke="#10B981" strokeWidth="4" />
              {/* Earth Symbol */}
              <line x1="-25" y1="50" x2="25" y2="50" stroke="#10B981" strokeWidth="3.5" />
              <line x1="-16" y1="58" x2="16" y2="58" stroke="#10B981" strokeWidth="2.5" />
              <line x1="-8" y1="66" x2="8" y2="66" stroke="#10B981" strokeWidth="2" />
              <text x="0" y="82" fill="#34D399" fontSize="10" fontWeight="bold" textAnchor="middle" fontFamily="monospace">
                RE (GROUND ROD)
              </text>
            </g>

            {/* Earth Rod under Appliance PE */}
            <g transform="translate(565, 0)">
              <line x1="0" y1="-95" x2="0" y2="40" stroke="#10B981" strokeWidth="3" strokeDasharray="4 3" />
              <line x1="-20" y1="40" x2="20" y2="40" stroke="#10B981" strokeWidth="3" />
              <line x1="-12" y1="46" x2="12" y2="46" stroke="#10B981" strokeWidth="2" />
              <line x1="-6" y1="52" x2="6" y2="52" stroke="#10B981" strokeWidth="1.5" />
            </g>

            {/* Return Earth Current Path flowing back to Source Neutral */}
            <line 
              x1="725" 
              y1="50" 
              x2="85" 
              y2="50" 
              stroke={hasLeakage ? '#F59E0B' : '#1E293B'} 
              strokeWidth={hasLeakage ? '3' : '1.5'} 
              strokeDasharray="6 4" 
            />
            <path d="M 85 50 L 85 -100" stroke={hasLeakage ? '#F59E0B' : '#1E293B'} strokeWidth="2" strokeDasharray="6 4" />
          </g>

          {/* ========================================================= */}
          {/* 7. ANIMATED DOTTED LEAKAGE PATH (L -> Chassis -> Hand -> Body -> Feet -> Earth) */}
          {/* ========================================================= */}
          {hasLeakage && personTouching && (
            <g filter="url(#glowEffect)">
              {/* Dotted Glowing Animated Line */}
              <path
                d="M 490 170 L 505 170 L 505 160 L 640 160 L 640 200 L 710 200 L 715 270 L 725 420 L 725 470 L 85 470 L 85 320"
                fill="none"
                stroke="url(#leakageGrad)"
                strokeWidth="4"
                strokeDasharray="8 6"
                className="animate-pulse"
                style={{
                  strokeDashoffset: 100,
                  animation: 'dash 1.2s linear infinite'
                }}
              />
              
              {/* Animated Floating Leakage Current Tag */}
              <g transform="translate(620, 220)">
                <rect x="-10" y="-16" width="130" height="24" rx="6" fill="#7F1D1D" stroke="#EF4444" strokeWidth="1.5" />
                <text x="55" y="1" fill="#FEE2E2" fontSize="11" fontWeight="bold" textAnchor="middle" fontFamily="monospace">
                  âš¡ Id = {leakageCurrentMa} mA
                </text>
              </g>
            </g>
          )}

          {/* Keyframe animation styling for the animated dotted path */}
          <style>{`
            @keyframes dash {
              to {
                stroke-dashoffset: 0;
              }
            }
          `}</style>
        </svg>
      </div>

      {/* Bottom Interactive Quick Controls Bar */}
      <div className="z-10 flex flex-wrap items-center justify-between gap-2 p-2.5 rounded-2xl bg-[#0D121F]/90 border border-[#1E2538] shadow-lg">
        <div className="flex items-center gap-2">
          {/* Toggle Person Touching Button */}
          <button
            type="button"
            onClick={() => setPersonTouching(!personTouching)}
            className={`px-3 py-2 rounded-xl border text-xs font-mono font-bold flex items-center gap-1.5 cursor-pointer active:scale-95 transition-all ${
              personTouching
                ? 'bg-blue-600/30 border-blue-400 text-blue-200 shadow-md'
                : 'bg-[#121622] border-[#1E2538] text-slate-400'
            }`}
          >
            <User className="w-4 h-4 text-cyan-400" />
            <span>{personTouching ? 'Person Touching (Contact)' : 'Person Clear (No Touch)'}</span>
          </button>

          {/* Test Button "T" */}
          <button
            type="button"
            onClick={pressTestButton}
            className="px-3 py-2 rounded-xl bg-[#182032] hover:bg-[#222c44] border border-[#2B354F] text-cyan-300 font-mono text-xs font-bold flex items-center gap-1 cursor-pointer active:scale-95 transition-all"
          >
            <Radio className="w-3.5 h-3.5" />
            <span>Test "T"</span>
          </button>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => injectLeakage(leakageCurrentMa > 0 ? leakageCurrentMa : 45)}
            disabled={isInjecting}
            className="px-4 py-2 rounded-xl bg-linear-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 text-white font-mono text-xs font-black uppercase tracking-wider flex items-center gap-1.5 cursor-pointer active:scale-95 shadow-md"
          >
            <Zap className="w-4 h-4 text-yellow-300" />
            <span>{isInjecting ? 'Tripping...' : 'Inject Fault'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}

