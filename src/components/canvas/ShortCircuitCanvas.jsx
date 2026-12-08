/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo } from 'react';
import { useShortCircuitStore } from '../../store/useShortCircuitStore.js';
import { useThemeStore } from '../../store/useThemeStore.js';
import { 
  Zap, 
  Activity, 
  Flame, 
  ShieldAlert, 
  Compass, 
  Layers, 
  CheckCircle2, 
  AlertTriangle,
  RefreshCw,
  Sparkles,
  Gauge
} from 'lucide-react';

export default function ShortCircuitCanvas() {
  const gridMvaSc = useShortCircuitStore((s) => s.gridMvaSc);
  const xrRatio = useShortCircuitStore((s) => s.xrRatio);
  const faultLocation = useShortCircuitStore((s) => s.faultLocation);
  const faultType = useShortCircuitStore((s) => s.faultType);
  const baseVoltageKv = useShortCircuitStore((s) => s.baseVoltageKv);
  const lineLengthKm = useShortCircuitStore((s) => s.lineLengthKm);
  const isArcActive = useShortCircuitStore((s) => s.isArcActive);
  const toggleArcActive = useShortCircuitStore((s) => s.toggleArcActive);
  const getShortCircuitResult = useShortCircuitStore((s) => s.getShortCircuitResult);

  const result = useMemo(() => {
    return getShortCircuitResult();
  }, [getShortCircuitResult, gridMvaSc, xrRatio, faultLocation, faultType, baseVoltageKv, lineLengthKm]);
  const theme = useThemeStore((s) => s.theme);
  const isLight = theme === 'light';

  // Current Animation Offset
  const [animOffset, setAnimOffset] = useState(0);
  // Arc Flash Pulse Frame
  const [sparkTick, setSparkTick] = useState(0);

  useEffect(() => {
    let animId;
    const speed = Math.min(8, Math.max(2, (result.ikInitialRmskA / 10) * 3));
    
    const animate = () => {
      setAnimOffset((prev) => (prev + speed) % 120);
      setSparkTick((prev) => (prev + 1) % 60);
      animId = requestAnimationFrame(animate);
    };

    animId = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(animId);
  }, [result.ikInitialRmskA]);

  // Calculate Fault Point Coordinate on SVG Canvas (viewBox 0 0 900 440)
  // Bus 1 X: 220, Bus 2 X: 700, Line Midpoint X: 460
  const faultCoord = useMemo(() => {
    if (faultLocation === 'bus1') {
      return { x: 220, y: 220, label: 'BUS 1 (Source Bus)' };
    }
    if (faultLocation === 'bus2') {
      return { x: 700, y: 220, label: 'BUS 2 (Load Bus)' };
    }
    return { x: 460, y: 220, label: `LINE MIDPOINT (${(lineLengthKm * 0.5).toFixed(1)} km)` };
  }, [faultLocation, lineLengthKm]);

  // Random spark generator for dynamic electric arc
  const arcSparks = useMemo(() => {
    const sparks = [];
    const seed = sparkTick;
    for (let i = 0; i < 8; i++) {
      const angle = ((seed * 37 + i * 45) % 360) * (Math.PI / 180);
      const dist = 20 + ((seed * 17 + i * 19) % 35);
      sparks.push({
        x2: Math.cos(angle) * dist,
        y2: Math.sin(angle) * dist,
        color: i % 2 === 0 ? '#FBBF24' : '#F43F5E',
        width: 1.5 + (i % 3)
      });
    }
    return sparks;
  }, [sparkTick]);

  return (
    <div className={`w-full h-full relative overflow-hidden flex flex-col justify-between select-none ${
      isLight
        ? 'bg-slate-50'
        : 'bg-[radial-gradient(ellipse_at_center,_#0E172A_0%,_#070B13_72%,_#05070C_100%)]'
    }`}>
      
      {/* CAD Engineering Substation Grid */}
      <div 
        className="absolute inset-0 pointer-events-none" 
        style={{
          backgroundImage: isLight
            ? 'linear-gradient(to right, rgba(148,163,184,0.22) 1px, transparent 1px), linear-gradient(to bottom, rgba(148,163,184,0.22) 1px, transparent 1px)'
            : 'linear-gradient(to right, rgba(56,189,248,0.07) 1px, transparent 1px), linear-gradient(to bottom, rgba(56,189,248,0.07) 1px, transparent 1px)',
          backgroundSize: '32px 32px'
        }}
      />

      {/* Top Banner Status Bar */}
      <div className="p-3.5 z-10 flex items-center justify-between border-b border-[#1E2538] bg-[#0A0D15]/85 backdrop-blur-md">
        <div className="flex items-center gap-2 font-mono text-xs">
          <span className="w-2.5 h-2.5 rounded-full bg-amber-400 animate-ping" />
          <span className="font-black text-white uppercase tracking-wider">
            Short-Circuit Analysis SLD
          </span>
          <span className="text-[10px] text-amber-400 font-bold px-2 py-0.5 rounded bg-amber-950/80 border border-amber-800/60">
            {result.faultTypeLabel}
          </span>
          <span className="text-[10px] text-slate-400 px-2 py-0.5 rounded bg-[#141A28] border border-[#1E2538] hidden sm:inline-block">
            {baseVoltageKv} kV • Grid Ssc: {gridMvaSc} MVA (X/R = {xrRatio})
          </span>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2 text-xs font-mono">
          <button
            type="button"
            onClick={toggleArcActive}
            className={`px-3 py-1 rounded-xl border text-[11px] font-black flex items-center gap-1.5 cursor-pointer transition-all ${
              isArcActive 
                ? 'bg-rose-950/90 border-rose-500 text-rose-300 shadow-lg shadow-rose-950/50' 
                : 'bg-slate-900 border-slate-700 text-slate-400'
            }`}
          >
            <Flame className="w-3.5 h-3.5 text-amber-400" />
            <span>{isArcActive ? 'ARCING FAULT ACTIVE' : 'FAULT CLEARED'}</span>
          </button>
        </div>
      </div>

      {/* Main Single-Line Diagram Graphical Stage */}
      <div className="flex-1 relative flex items-center justify-center p-3 min-h-[380px]">
        
        <svg className="w-full h-full max-w-4xl max-h-[480px]" viewBox="0 0 900 440">
          <defs>
            {/* Bus Bar Gradients */}
            <linearGradient id="busGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#F59E0B" stopOpacity="1" />
              <stop offset="100%" stopColor="#D97706" stopOpacity="0.8" />
            </linearGradient>

            <linearGradient id="busReceivingGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#38BDF8" stopOpacity="1" />
              <stop offset="100%" stopColor="#0284C7" stopOpacity="0.8" />
            </linearGradient>

            {/* Arc Glow Filter */}
            <filter id="arcGlow" x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur in="SourceGraphic" stdDeviation="6" result="blur1" />
              <feGaussianBlur in="SourceGraphic" stdDeviation="14" result="blur2" />
              <feMerge>
                <feMergeNode in="blur2" />
                <feMergeNode in="blur1" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>

            <radialGradient id="plasmaGlow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#FFFBEB" stopOpacity="1" />
              <stop offset="35%" stopColor="#FDE047" stopOpacity="0.8" />
              <stop offset="70%" stopColor="#F97316" stopOpacity="0.4" />
              <stop offset="100%" stopColor="#EF4444" stopOpacity="0" />
            </radialGradient>
          </defs>

          {/* 1. GRID SOURCE SUBSTATION (Slack Generator) */}
          <g transform="translate(90, 220)">
            <circle cx="0" cy="0" r="34" fill="#0C111E" stroke="#F59E0B" strokeWidth="2.5" />
            <circle cx="0" cy="0" r="28" fill="#141E34" />
            {/* Sine Wave Inside Generator */}
            <path d="M -16 0 Q -8 -14 0 0 T 16 0" fill="none" stroke="#F59E0B" strokeWidth="2.5" strokeLinecap="round" />
            
            <text x="0" y="48" fill="#F8FAFC" fontSize="11" fontWeight="bold" textAnchor="middle" fontFamily="monospace">
              HV GRID SOURCE
            </text>
            <text x="0" y="62" fill="#F59E0B" fontSize="9.5" fontWeight="bold" textAnchor="middle" fontFamily="monospace">
              Ssc = {gridMvaSc} MVA (X/R={xrRatio})
            </text>
          </g>

          {/* Grid Incomer Conductor Lead */}
          <line x1="124" y1="220" x2="214" y2="220" stroke="#F59E0B" strokeWidth="4" strokeLinecap="round" />
          
          {/* Animated Fault Current Flow from Grid */}
          {isArcActive && (
            <line 
              x1="124" 
              y1="220" 
              x2={faultCoord.x} 
              y2="220" 
              stroke="#FBBF24" 
              strokeWidth="4" 
              strokeDasharray="8 12" 
              strokeDashoffset={-animOffset * 1.5} 
              strokeLinecap="round"
            />
          )}

          {/* 2. BUS 1 (SOURCE SUBSTATION BUS) */}
          <g>
            {/* Bus 1 Heavy Vertical Bar */}
            <rect 
              x="214" 
              y="100" 
              width="12" 
              height="240" 
              rx="6" 
              fill="url(#busGrad)" 
              stroke="#F59E0B" 
              strokeWidth="1.5"
              style={{ filter: faultLocation === 'bus1' && isArcActive ? 'drop-shadow(0 0 16px #F59E0B)' : 'none' }}
            />
            
            <text x="220" y="85" fill="#F8FAFC" fontSize="14" fontWeight="900" textAnchor="middle" fontFamily="monospace">
              BUS 1
            </text>
            
            <g transform="translate(220, 360)">
              <rect x="-44" y="-12" width="88" height="24" rx="6" fill="#090E1A" stroke="#F59E0B" strokeWidth="1" />
              <text x="0" y="4" fill="#F59E0B" fontSize="11" fontWeight="bold" textAnchor="middle" fontFamily="monospace">
                {baseVoltageKv} kV
              </text>
            </g>
          </g>

          {/* 3. TRANSMISSION LINE CONDUCTOR */}
          <line x1="226" y1="220" x2="694" y2="220" stroke="#1E293B" strokeWidth="8" strokeLinecap="round" />
          <line x1="226" y1="220" x2="694" y2="220" stroke="#475569" strokeWidth="4" strokeLinecap="round" />

          {/* Line Length & Impedance Card */}
          <g transform="translate(460, 140)">
            <rect x="-135" y="-30" width="270" height="54" rx="12" fill="#0B0F19" stroke="#334155" strokeWidth="1.5" />
            <text x="0" y="-12" fill="#F8FAFC" fontSize="11.5" fontWeight="bold" textAnchor="middle" fontFamily="monospace">
              OVERHEAD LINE: {lineLengthKm} km
            </text>
            <text x="0" y="6" fill="#94A3B8" fontSize="10" textAnchor="middle" fontFamily="monospace">
              Z₁ = {result.rLine1.toFixed(3)} + j{result.xLine1.toFixed(3)} Ω • Z₀ = {result.rLine0?.toFixed(3) || '0.36'} + j{result.xLine0?.toFixed(3) || '1.20'} Ω
            </text>
            <text x="0" y="18" fill="#38BDF8" fontSize="9.5" textAnchor="middle" fontFamily="monospace">
              Pos. Seq: 0.12 + j0.40 Ω/km
            </text>
          </g>

          {/* Midpoint Marker (50%) */}
          <g transform="translate(460, 220)">
            <circle cx="0" cy="0" r="5" fill="#38BDF8" stroke="#0F172A" strokeWidth="2" />
            <text x="0" y="-12" fill="#94A3B8" fontSize="9.5" fontWeight="bold" textAnchor="middle" fontFamily="monospace">
              50% TAP
            </text>
          </g>

          {/* 4. BUS 2 (RECEIVING / LOAD SUBSTATION BUS) */}
          <g>
            <rect 
              x="694" 
              y="100" 
              width="12" 
              height="240" 
              rx="6" 
              fill="url(#busReceivingGrad)" 
              stroke="#38BDF8" 
              strokeWidth="1.5"
              style={{ filter: faultLocation === 'bus2' && isArcActive ? 'drop-shadow(0 0 16px #38BDF8)' : 'none' }}
            />
            
            <text x="700" y="85" fill="#F8FAFC" fontSize="14" fontWeight="900" textAnchor="middle" fontFamily="monospace">
              BUS 2
            </text>

            <g transform="translate(700, 360)">
              <rect x="-44" y="-12" width="88" height="24" rx="6" fill="#090E1A" stroke="#38BDF8" strokeWidth="1" />
              <text x="0" y="4" fill="#38BDF8" fontSize="11" fontWeight="bold" textAnchor="middle" fontFamily="monospace">
                Receiving
              </text>
            </g>
          </g>

          {/* Outgoing Feeder / Load */}
          <line x1="706" y1="220" x2="780" y2="220" stroke="#38BDF8" strokeWidth="3" />
          <g transform="translate(805, 220)">
            <polygon points="-16,-16 16,-16 22,0 16,16 -16,16 -10,0" fill="#111827" stroke="#38BDF8" strokeWidth="2" />
            <text x="0" y="32" fill="#94A3B8" fontSize="10" textAnchor="middle" fontFamily="monospace">
              FEEDER / LOAD
            </text>
          </g>

          {/* ===================================================================== */}
          {/* 5. DYNAMIC FAULT BOLT & PLASMA ARC FLASH ANIMATION */}
          {/* ===================================================================== */}
          {isArcActive && (
            <g transform={`translate(${faultCoord.x}, ${faultCoord.y})`}>
              
              {/* Plasma Flash Outer Rings */}
              <circle cx="0" cy="0" r="60" fill="url(#plasmaGlow)" className="animate-pulse" />
              <circle cx="0" cy="0" r="38" fill="rgba(245, 158, 11, 0.25)" filter="url(#arcGlow)" />
              <circle cx="0" cy="0" r="18" fill="#FFF" />

              {/* Dynamic Electric Sparks */}
              {arcSparks.map((spark, idx) => (
                <line
                  key={idx}
                  x1="0"
                  y1="0"
                  x2={spark.x2}
                  y2={spark.y2}
                  stroke={spark.color}
                  strokeWidth={spark.width}
                  strokeLinecap="round"
                  filter="url(#arcGlow)"
                />
              ))}

              {/* Lightning Bolt Visual Path */}
              <path
                d="M -12 -55 L 6 -20 L -6 -10 L 14 25 L -2 5 L 8 -5 Z"
                fill="#FEF08A"
                stroke="#F59E0B"
                strokeWidth="2"
                filter="url(#arcGlow)"
              />

              {/* Ground Return Flash Path (for LG / LLG faults) */}
              {(faultType === 'lg' || faultType === 'llg') && (
                <g transform="translate(0, 50)">
                  <line x1="0" y1="-25" x2="0" y2="10" stroke="#F59E0B" strokeWidth="2.5" strokeDasharray="3 3" />
                  <line x1="-14" y1="10" x2="14" y2="10" stroke="#F59E0B" strokeWidth="3" />
                  <line x1="-9" y1="15" x2="9" y2="15" stroke="#F59E0B" strokeWidth="2" />
                  <line x1="-4" y1="20" x2="4" y2="20" stroke="#F59E0B" strokeWidth="1.5" />
                  <text x="0" y="32" fill="#F59E0B" fontSize="9" fontWeight="bold" textAnchor="middle" fontFamily="monospace">
                    GROUND RETURN
                  </text>
                </g>
              )}
            </g>
          )}

          {/* ===================================================================== */}
          {/* 6. BIG HUD READOUT CARD: Ik'' SHORT-CIRCUIT VALUE (CENTERPIECE) */}
          {/* ===================================================================== */}
          <g transform="translate(450, 320)">
            <rect 
              x="-180" 
              y="-42" 
              width="360" 
              height="84" 
              rx="16" 
              fill="#090D17" 
              stroke="#F59E0B" 
              strokeWidth="2"
              style={{ filter: 'drop-shadow(0 4px 20px rgba(245, 158, 11, 0.35))' }}
            />
            
            {/* Top Label Tag */}
            <g transform="translate(0, -28)">
              <text x="0" y="0" fill="#94A3B8" fontSize="10.5" fontWeight="bold" textAnchor="middle" fontFamily="monospace">
                INITIAL SHORT-CIRCUIT CURRENT (IEC 60909)
              </text>
            </g>

            {/* BIG Ik'' VALUE */}
            <text 
              x="0" 
              y="6" 
              fill="#FEF08A" 
              fontSize="28" 
              fontWeight="900" 
              textAnchor="middle" 
              fontFamily="monospace"
              style={{ letterSpacing: '-0.5px' }}
            >
              Ik'' = {result.ikInitialRmskA.toFixed(2)} kA
            </text>

            {/* Sub-Metric Row: Ip Peak & Amperes RMS */}
            <g transform="translate(0, 26)">
              <text x="-120" y="0" fill="#FCA5A5" fontSize="11" fontWeight="bold" textAnchor="start" fontFamily="monospace">
                Ip = {result.ipPeakkA.toFixed(2)} kA peak
              </text>
              <text x="120" y="0" fill="#38BDF8" fontSize="11" fontWeight="bold" textAnchor="end" fontFamily="monospace">
                ({result.ikInitialRmsA.toLocaleString()} A RMS)
              </text>
            </g>
          </g>

        </svg>

      </div>

      {/* Bottom Live Metrics Strip */}
      <div className="p-3 bg-[#0A0D15] border-t border-[#1E2538] flex flex-wrap items-center justify-between text-xs font-mono text-slate-300 gap-2">
        <div className="flex items-center gap-3">
          <span className="flex items-center gap-1 text-amber-400 font-bold">
            <Zap className="w-4 h-4 text-amber-400" />
            <span>Location: {faultCoord.label}</span>
          </span>
          <span className="text-slate-500">•</span>
          <span className="text-cyan-400 font-bold">
            Net X/R = {result.netXr} (κ = {result.kappa})
          </span>
        </div>

        <div className="flex items-center gap-4">
          <span className="text-purple-400 font-bold">
            Ith (1s) = {result.ithThermalkA.toFixed(2)} kA
          </span>
          <span className="text-rose-400 font-bold">
            Sk'' = {result.skMva.toFixed(1)} MVA
          </span>
        </div>
      </div>

    </div>
  );
}
