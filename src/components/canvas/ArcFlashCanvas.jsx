/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useRef, useState, useEffect } from 'react';
import { 
  Flame, 
  ShieldAlert, 
  Maximize2, 
  Sparkles, 
  Info, 
  Layers, 
  RotateCcw,
  Zap,
  Radio,
  Eye,
  AlertTriangle
} from 'lucide-react';
import { useArcFlashStore } from '../../store/useArcFlashStore.js';
import { useThemeStore } from '../../store/useThemeStore.js';

export default function ArcFlashCanvas() {
  const svgRef = useRef(null);
  const containerRef = useRef(null);
  const [isDraggingWorker, setIsDraggingWorker] = useState(false);
  const [activeInspector, setActiveInspector] = useState(null); // 'boundary', 'worker', 'arc', 'shock'
  const [viewMode, setViewMode] = useState('elevation'); // 'elevation', 'plan_view'

  const {
    voltageV,
    boltedFaultKa,
    clearingTimeSec,
    gapMm,
    workingDistanceMm,
    config,
    grounding,
    isBlasting,
    blastProgress,
    setWorkingDistanceMm,
    triggerArcFlash,
    getArcFlashResult
  } = useArcFlashStore();

  const result = getArcFlashResult();

  // Coordinate Conversion & Scaling
  // Origin (Arc Fault Center): X = 220, Y = 320
  const originX = 220;
  const originY = 320;
  const mmToPx = 0.38; // 1000mm = 380px

  // Positions
  const workerX = originX + workingDistanceMm * mmToPx;
  const workerY = originY + 20;

  const boundaryRadiusPx = Math.min(620, Math.max(40, result.boundaryDistMm * mmToPx));
  const limitedApproachPx = result.limitedApproachMm * mmToPx;
  const restrictedApproachPx = result.restrictedApproachMm * mmToPx;

  // Handle Dragging Worker on Canvas to adjust Working Distance D
  const handlePointerDown = (e) => {
    e.preventDefault();
    setIsDraggingWorker(true);
  };

  useEffect(() => {
    const handlePointerMove = (e) => {
      if (!isDraggingWorker || !svgRef.current) return;
      const rect = svgRef.current.getBoundingClientRect();
      const clientX = e.clientX - rect.left;
      const viewBoxWidth = 1000;
      const scale = viewBoxWidth / rect.width;
      const svgX = clientX * scale;

      const newDistMm = Math.round((svgX - originX) / mmToPx);
      if (newDistMm >= 300 && newDistMm <= 1200) {
        setWorkingDistanceMm(newDistMm);
      }
    };

    const handlePointerUp = () => {
      if (isDraggingWorker) {
        setIsDraggingWorker(false);
      }
    };

    if (isDraggingWorker) {
      window.addEventListener('pointermove', handlePointerMove);
      window.addEventListener('pointerup', handlePointerUp);
    }

    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
    };
  }, [isDraggingWorker, originX, mmToPx, setWorkingDistanceMm]);

  // Dynamic colors based on energy
  const radiationColor = result.radiationColor;
  const theme = useThemeStore((s) => s.theme);
  const isLight = theme === 'light';

  return (
    <div
      ref={containerRef}
      className={`w-full h-full relative overflow-hidden select-none flex flex-col ${
        isLight
          ? 'bg-slate-50'
          : 'bg-[radial-gradient(ellipse_at_center,_#0E172A_0%,_#070B13_72%,_#05070C_100%)]'
      }`}
    >
      {/* CAD Engineering Grid */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          backgroundImage: isLight
            ? 'linear-gradient(to right, rgba(148,163,184,0.22) 1px, transparent 1px), linear-gradient(to bottom, rgba(148,163,184,0.22) 1px, transparent 1px)'
            : 'linear-gradient(to right, rgba(56,189,248,0.07) 1px, transparent 1px), linear-gradient(to bottom, rgba(56,189,248,0.07) 1px, transparent 1px)',
          backgroundSize: '32px 32px'
        }}
      />
      {/* Top Floating Heads-Up Display (HUD) */}
      <div className="absolute top-3 left-3 right-3 flex flex-col gap-2 z-20 pointer-events-none">
        
        {/* Safety Warning Banner */}
        <div className={`pointer-events-auto px-3 py-2 rounded-xl border flex items-center justify-between text-xs backdrop-blur-md shadow-2xl transition-colors ${
          result.isDangerous
            ? 'bg-red-600 border-red-400 text-white font-black animate-pulse shadow-red-950/80'
            : result.incidentEnergyCal > 8.0
            ? 'bg-red-950/80 border-red-500 text-red-200 shadow-red-950/40'
            : result.incidentEnergyCal >= 1.2
            ? 'bg-yellow-950/80 border-yellow-500 text-yellow-200 shadow-yellow-950/40'
            : 'bg-emerald-950/80 border-emerald-500 text-emerald-200 shadow-emerald-950/40'
        }`}>
          <div className="flex items-center gap-2">
            <AlertTriangle className={`w-4 h-4 shrink-0 ${result.isDangerous ? 'text-white animate-bounce' : result.incidentEnergyCal > 8.0 ? 'text-red-400 animate-bounce' : result.incidentEnergyCal >= 1.2 ? 'text-yellow-400' : 'text-emerald-400'}`} />
            <span className="font-black uppercase tracking-wider text-[11px]">
              {result.isDangerous
                ? 'DANGER: >40 cal/cm2. NFPA 70E prohibits energized work. De-energize required.'
                : result.incidentEnergyCal > 8.0
                ? 'WARNING: HIGH INCIDENT ENERGY (> 8 CAL/CM²) - PPE CAT 3/4 REQUIRED'
                : result.incidentEnergyCal >= 1.2
                ? 'WARNING: ARC FLASH & SHOCK HAZARD (1.2 - 8 CAL/CM²) - PPE CAT 1/2'
                : 'SAFE ENVELOPE: LOW INCIDENT ENERGY (< 1.2 CAL/CM² - NO 2ND° BURN)'}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <span className="hidden sm:inline text-[9.5px] font-mono px-2 py-0.5 rounded font-bold bg-black/60 border border-current">
              Min Rating: {result.ppeRatingMinCal} cal/cm²
            </span>
            <span className="text-[10px] font-black px-2 py-0.5 rounded bg-black/60 font-mono">
              {result.isDangerous ? 'PROHIBITED' : `PPE Cat ${result.ppeCategory}`}
            </span>
          </div>
        </div>

        {/* HUD Sub-Row: Big Incident Energy & Quick Actions */}
        <div className="flex items-center justify-between gap-2">
          {/* Left HUD: Incident Energy (Big Number with strict color rules: <1.2 green, 1.2-8 yellow, >8 red) */}
          <div className="pointer-events-auto flex items-center gap-3 p-2 px-3.5 rounded-2xl bg-[#0B0F19]/90 border border-[#1E2738] shadow-2xl backdrop-blur-md">
            <div 
              className="w-4 h-4 rounded-full animate-pulse shadow-md shrink-0"
              style={{ backgroundColor: result.energyColor }}
            />
            <div>
              <div className="text-[9.5px] text-slate-400 font-bold uppercase tracking-wider">
                Incident Energy @ {workingDistanceMm}mm:
              </div>
              <div className="text-xl font-black font-mono flex items-baseline gap-2" style={{ color: result.energyColor }}>
                <span>{result.incidentEnergyCal} <span className="text-xs font-semibold text-slate-400">cal/cm²</span></span>
                <span 
                  className="text-[9.5px] px-1.5 py-0.2 rounded border font-mono font-bold"
                  style={{ color: result.energyColor, borderColor: result.energyColor, backgroundColor: `${result.energyColor}20` }}
                >
                  {result.energyThresholdLabel}
                </span>
              </div>
            </div>
          </div>

          {/* Right HUD: View Toggle & Arc Trigger */}
          <div className="pointer-events-auto flex items-center gap-2">
            <div className="p-1 rounded-xl bg-[#0B0F19]/90 border border-[#1E2738] backdrop-blur-md flex items-center gap-1 text-[10px]">
              <button
                type="button"
                onClick={() => setViewMode('elevation')}
                className={`px-2.5 py-1 rounded-lg font-bold cursor-pointer transition-all ${
                  viewMode === 'elevation' ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Elevation
              </button>
              <button
                type="button"
                onClick={() => setViewMode('plan_view')}
                className={`px-2.5 py-1 rounded-lg font-bold cursor-pointer transition-all ${
                  viewMode === 'plan_view' ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Plan View
              </button>
            </div>

            <button
              type="button"
              onClick={triggerArcFlash}
              className="p-2 px-3 rounded-xl bg-linear-to-r from-red-600 to-amber-600 hover:from-red-500 hover:to-amber-500 text-white font-black text-xs flex items-center gap-1.5 shadow-lg shadow-red-950/60 cursor-pointer"
            >
              <Flame className="w-4 h-4 animate-bounce" />
              <span className="hidden sm:inline">Ignite Arc Blast</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Interactive SVG Canvas */}
      <div className="flex-1 w-full h-full relative flex items-center justify-center">
        <svg
          ref={svgRef}
          viewBox="0 0 1000 620"
          className="w-full h-full max-h-[85vh] object-contain"
          preserveAspectRatio="xMidYMid meet"
        >
          <defs>
            {/* Ambient Background Grid */}
            <pattern id="arcGrid" width="40" height="40" patternUnits="userSpaceOnUse">
              <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#131A29" strokeWidth="1" />
            </pattern>

            {/* Radial Gradients for Radiation Boundary */}
            <radialGradient id="radiationGlow" cx="0%" cy="50%" r="100%">
              <stop offset="0%" stopColor={radiationColor} stopOpacity={isBlasting ? "0.85" : "0.45"} />
              <stop offset="50%" stopColor={radiationColor} stopOpacity={isBlasting ? "0.40" : "0.15"} />
              <stop offset="90%" stopColor={radiationColor} stopOpacity="0.03" />
              <stop offset="100%" stopColor={radiationColor} stopOpacity="0" />
            </radialGradient>

            <radialGradient id="plasmaCoreGlow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="1" />
              <stop offset="25%" stopColor="#67E8F9" stopOpacity="0.9" />
              <stop offset="60%" stopColor="#F59E0B" stopOpacity="0.7" />
              <stop offset="100%" stopColor="#EF4444" stopOpacity="0" />
            </radialGradient>

            {/* Linear Ground Gradient */}
            <linearGradient id="groundGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#1E2738" />
              <stop offset="100%" stopColor="#0B0F19" />
            </linearGradient>

            {/* Steel Metal Gradient for Enclosure */}
            <linearGradient id="steelGrad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#334155" />
              <stop offset="50%" stopColor="#1E293B" />
              <stop offset="100%" stopColor="#0F172A" />
            </linearGradient>

            {/* Blast Wave Filter */}
            <filter id="blastGlow" x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation={isBlasting ? "12" : "4"} result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* Background Grid */}
          <rect width="1000" height="620" fill="#070A11" />
          <rect width="1000" height="620" fill="url(#arcGrid)" />

          {/* ========================================================================= */}
          {/* ELEVATION VIEW (Side Profile with Switchgear Panel & Electrician) */}
          {/* ========================================================================= */}
          {viewMode === 'elevation' && (
            <g id="elevationGroup">
              
              {/* Floor Surface */}
              <rect x="0" y="470" width="1000" height="150" fill="url(#groundGrad)" stroke="#232E42" strokeWidth="2" />
              
              {/* Floor Metric Scale Line (Distance from Arc Origin) */}
              <line x1={originX} y1="470" x2="960" y2="470" stroke="#475569" strokeWidth="2" strokeDasharray="6 3" />
              
              {/* Distance Tick Marks */}
              {[300, 450, 610, 800, 1000, 1200, 1500, 1800].map((dist) => {
                const tickX = originX + dist * mmToPx;
                if (tickX > 980) return null;
                const isWorkingDist = Math.abs(dist - workingDistanceMm) < 20;
                return (
                  <g key={dist} transform={`translate(${tickX}, 470)`}>
                    <line x1="0" y1="-8" x2="0" y2="8" stroke={isWorkingDist ? '#A855F7' : '#64748B'} strokeWidth={isWorkingDist ? '2.5' : '1.5'} />
                    <text 
                      x="0" 
                      y="22" 
                      fill={isWorkingDist ? '#C084FC' : '#64748B'} 
                      fontSize="9" 
                      fontFamily="monospace" 
                      fontWeight={isWorkingDist ? 'bold' : 'normal'}
                      textAnchor="middle"
                    >
                      {dist}mm
                    </text>
                  </g>
                );
              })}

              {/* ========================================================================= */}
              {/* ARC FLASH RADIATION & BOUNDARY CIRCLE / CONES */}
              {/* ========================================================================= */}
              
              {/* 1. Arc Flash Thermal Radiation Dome / Cone */}
              <path
                d={`M ${originX} ${originY} 
                    L ${Math.min(990, originX + boundaryRadiusPx)} ${originY - boundaryRadiusPx * 0.9} 
                    A ${boundaryRadiusPx} ${boundaryRadiusPx} 0 0 1 ${Math.min(990, originX + boundaryRadiusPx)} ${originY + boundaryRadiusPx * 0.9} 
                    Z`}
                fill="url(#radiationGlow)"
                className="transition-all duration-300 pointer-events-none"
              />

              {/* 2. Arc Flash Boundary (AFB) Outer Arc Line */}
              <path
                d={`M ${originX + boundaryRadiusPx * Math.cos(Math.PI / 3)} ${originY - boundaryRadiusPx * Math.sin(Math.PI / 3)} 
                    A ${boundaryRadiusPx} ${boundaryRadiusPx} 0 0 1 ${originX + boundaryRadiusPx * Math.cos(-Math.PI / 3)} ${originY - boundaryRadiusPx * Math.sin(-Math.PI / 3)}`}
                fill="none"
                stroke={radiationColor}
                strokeWidth={isBlasting ? "4" : "2.5"}
                strokeDasharray="8 4"
                className="cursor-pointer transition-all duration-300"
                onClick={() => setActiveInspector('boundary')}
              />

              {/* Arc Flash Boundary Label & Marker */}
              <g transform={`translate(${originX + boundaryRadiusPx}, ${originY - 140})`}>
                <rect x="-8" y="-14" width="130" height="26" rx="6" fill="#0B0F19" stroke={radiationColor} strokeWidth="1.5" />
                <text x="56" y="2" fill={radiationColor} fontSize="9.5" fontWeight="bold" textAnchor="middle">
                  AFB: {result.boundaryDistMm} mm ({result.boundaryDistInches}")
                </text>
                <text x="56" y="14" fill="#94A3B8" fontSize="7.5" textAnchor="middle">
                  1.2 cal/cm² Threshold
                </text>
              </g>

              {/* 3. Limited Approach Shock Boundary (1000 mm) */}
              <line 
                x1={originX + limitedApproachPx} 
                y1="120" 
                x2={originX + limitedApproachPx} 
                y2="470" 
                stroke="#38BDF8" 
                strokeWidth="1.5" 
                strokeDasharray="4 4" 
                opacity="0.6"
              />
              <text x={originX + limitedApproachPx} y="110" fill="#38BDF8" fontSize="8" fontWeight="bold" textAnchor="middle">
                Limited Shock (1.0m)
              </text>

              {/* 4. Restricted Approach Shock Boundary (300 mm) */}
              <line 
                x1={originX + restrictedApproachPx} 
                y1="170" 
                x2={originX + restrictedApproachPx} 
                y2="470" 
                stroke="#F43F5E" 
                strokeWidth="1.5" 
                strokeDasharray="3 3" 
                opacity="0.6"
              />
              <text x={originX + restrictedApproachPx} y="160" fill="#F43F5E" fontSize="8" fontWeight="bold" textAnchor="middle">
                Restricted (0.3m)
              </text>

              {/* ========================================================================= */}
              {/* ELECTRICAL SWITCHGEAR / PANEL ENCLOSURE */}
              {/* ========================================================================= */}
              <g id="switchgearEnclosure" transform="translate(60, 100)">
                {/* Main Enclosure Box */}
                <rect x="0" y="0" width="160" height="370" rx="8" fill="url(#steelGrad)" stroke="#475569" strokeWidth="2.5" />
                
                {/* Open Door Flange */}
                <rect x="-18" y="5" width="20" height="360" rx="4" fill="#1E293B" stroke="#334155" strokeWidth="1.5" />
                <line x1="-15" y1="40" x2="-15" y2="70" stroke="#F59E0B" strokeWidth="3" />
                <line x1="-15" y1="290" x2="-15" y2="320" stroke="#F59E0B" strokeWidth="3" />

                {/* Interior Compartment */}
                <rect x="15" y="25" width="130" height="320" rx="6" fill="#0A0E17" stroke="#1E293B" strokeWidth="1.5" />

                {/* 3-Phase Vertical Copper Busbars (L1, L2, L3) */}
                <rect x="40" y="50" width="12" height="260" rx="2" fill="#B45309" stroke="#D97706" strokeWidth="1" />
                <rect x="74" y="50" width="12" height="260" rx="2" fill="#B45309" stroke="#D97706" strokeWidth="1" />
                <rect x="108" y="50" width="12" height="260" rx="2" fill="#B45309" stroke="#D97706" strokeWidth="1" />

                {/* Busbar Labels */}
                <text x="46" y="42" fill="#F59E0B" fontSize="9" fontWeight="bold" textAnchor="middle">L1</text>
                <text x="80" y="42" fill="#F59E0B" fontSize="9" fontWeight="bold" textAnchor="middle">L2</text>
                <text x="114" y="42" fill="#F59E0B" fontSize="9" fontWeight="bold" textAnchor="middle">L3</text>

                {/* Insulator Supports */}
                <rect x="30" y="90" width="100" height="12" rx="3" fill="#DC2626" />
                <rect x="30" y="260" width="100" height="12" rx="3" fill="#DC2626" />

                {/* Arc Fault Electrode Location */}
                <circle cx="80" cy="220" r="16" fill="none" stroke="#FACC15" strokeWidth="1.5" strokeDasharray="3 3" />

                {/* ANSI Warning Label on Enclosure */}
                <g transform="translate(25, 305)">
                  <rect x="0" y="0" width="110" height="32" rx="3" fill="#F59E0B" stroke="#000" strokeWidth="1" />
                  <rect x="2" y="2" width="106" height="10" fill="#000" />
                  <text x="55" y="10" fill="#FFF" fontSize="7" fontWeight="black" textAnchor="middle">
                    WARNING: ARC FLASH
                  </text>
                  <text x="55" y="24" fill="#000" fontSize="7" fontWeight="bold" textAnchor="middle">
                    {voltageV}V / {result.incidentEnergyCal} cal/cm²
                  </text>
                </g>
              </g>

              {/* ========================================================================= */}
              {/* ARC PLASMA & BLAST DETONATION (Origin: 220, 320) */}
              {/* ========================================================================= */}
              <g id="plasmaArcGroup" transform={`translate(${originX}, ${originY})`} filter="url(#blastGlow)">
                {/* Plasma Core Glow */}
                <circle 
                  cx="0" 
                  cy="0" 
                  r={isBlasting ? 35 + blastProgress * 45 : 18} 
                  fill="url(#plasmaCoreGlow)" 
                  className="transition-all"
                />

                {/* Electric Arcing Lightning Bolts between electrodes */}
                <path 
                  d="M -20 -15 L -5 0 L -12 12 L 8 -5 L 0 10 L 18 -10" 
                  fill="none" 
                  stroke="#FFFFFF" 
                  strokeWidth={isBlasting ? "5" : "3"} 
                  strokeLinecap="round" 
                  strokeLinejoin="round" 
                />
                <path 
                  d="M -15 10 L 0 -8 L 10 5 L 22 -4" 
                  fill="none" 
                  stroke="#67E8F9" 
                  strokeWidth="2.5" 
                />

                {/* Shockwave expanding rings during detonation */}
                {isBlasting && (
                  <>
                    <circle 
                      cx="0" 
                      cy="0" 
                      r={blastProgress * 280} 
                      fill="none" 
                      stroke="#FACC15" 
                      strokeWidth={6 * (1 - blastProgress)} 
                      opacity={1 - blastProgress} 
                    />
                    <circle 
                      cx="0" 
                      cy="0" 
                      r={blastProgress * 180} 
                      fill="none" 
                      stroke="#EF4444" 
                      strokeWidth={4 * (1 - blastProgress)} 
                      opacity={1 - blastProgress} 
                    />
                  </>
                )}
              </g>

              {/* ========================================================================= */}
              {/* WORKING DISTANCE (D) DIMENSION ARROW */}
              {/* ========================================================================= */}
              <g transform={`translate(0, ${originY - 80})`}>
                <line x1={originX} y1="0" x2={workerX} y2="0" stroke="#C084FC" strokeWidth="2" markerEnd="url(#arrow)" />
                <line x1={originX} y1="-10" x2={originX} y2="10" stroke="#C084FC" strokeWidth="2" />
                <line x1={workerX} y1="-10" x2={workerX} y2="10" stroke="#C084FC" strokeWidth="2" />
                
                {/* Distance Badge */}
                <rect 
                  x={(originX + workerX) / 2 - 60} 
                  y="-14" 
                  width="120" 
                  height="26" 
                  rx="6" 
                  fill="#0B0F19" 
                  stroke="#A855F7" 
                  strokeWidth="1.5" 
                />
                <text 
                  x={(originX + workerX) / 2} 
                  y="2" 
                  fill="#E9D5FF" 
                  fontSize="9.5" 
                  fontWeight="bold" 
                  textAnchor="middle"
                >
                  Working Dist D: {workingDistanceMm} mm
                </text>
              </g>

              {/* ========================================================================= */}
              {/* PERSON / ELECTRICIAN AVATAR (Interactive Draggable) */}
              {/* ========================================================================= */}
              <g 
                id="workerAvatar" 
                transform={`translate(${workerX}, 230)`}
                className="cursor-ew-resize transition-transform"
                onPointerDown={handlePointerDown}
                onClick={() => setActiveInspector('worker')}
              >
                {/* Hover / Drag Handle Aura */}
                <rect 
                  x="-35" 
                  y="-25" 
                  width="70" 
                  height="270" 
                  rx="16" 
                  fill="transparent" 
                  stroke={isDraggingWorker ? "#A855F7" : "transparent"} 
                  strokeWidth="2" 
                  strokeDasharray="4 4" 
                />

                {/* Drag Hint Tooltip */}
                <g transform="translate(0, -32)">
                  <rect x="-42" y="-12" width="84" height="22" rx="6" fill="#1E293B" stroke="#475569" strokeWidth="1" />
                  <text x="0" y="3" fill="#E2E8F0" fontSize="8" fontWeight="bold" textAnchor="middle">
                    Drag to move (D)
                  </text>
                </g>

                {/* Worker Body Rendering - Visual PPE changes with PPE Category */}
                {/* 1. Arc-Rated Pants / Boots */}
                <rect x="-16" y="140" width="13" height="95" rx="4" fill={result.ppeCategory >= 3 ? "#3B82F6" : "#1E293B"} stroke="#0F172A" strokeWidth="2" />
                <rect x="3" y="140" width="13" height="95" rx="4" fill={result.ppeCategory >= 3 ? "#3B82F6" : "#1E293B"} stroke="#0F172A" strokeWidth="2" />
                <rect x="-18" y="230" width="17" height="12" rx="3" fill="#78350F" stroke="#451A03" strokeWidth="1.5" />
                <rect x="1" y="230" width="17" height="12" rx="3" fill="#78350F" stroke="#451A03" strokeWidth="1.5" />

                {/* 2. Arc Flash Jacket / Suit Body */}
                <rect 
                  x="-22" 
                  y="45" 
                  width="44" 
                  height="100" 
                  rx="8" 
                  fill={
                    result.ppeCategory >= 4 ? "#DC2626" : 
                    result.ppeCategory === 3 ? "#EA580C" : 
                    result.ppeCategory === 2 ? "#D97706" : "#2563EB"
                  } 
                  stroke="#0F172A" 
                  strokeWidth="2" 
                />

                {/* Reflective Safety Stripes */}
                <rect x="-22" y="85" width="44" height="8" fill="#FACC15" opacity="0.85" />
                <rect x="-22" y="115" width="44" height="8" fill="#FACC15" opacity="0.85" />

                {/* 3. Arms & Insulated Rubber Gloves */}
                <rect 
                  x="-32" 
                  y="50" 
                  width="12" 
                  height="80" 
                  rx="5" 
                  fill={result.ppeCategory >= 3 ? "#EA580C" : "#2563EB"} 
                  stroke="#0F172A" 
                />
                <rect 
                  x="20" 
                  y="50" 
                  width="12" 
                  height="80" 
                  rx="5" 
                  fill={result.ppeCategory >= 3 ? "#EA580C" : "#2563EB"} 
                  stroke="#0F172A" 
                />
                {/* Rubber Insulating Gloves (Yellow/Red cuff) */}
                <rect x="-33" y="115" width="14" height="24" rx="4" fill="#F59E0B" stroke="#78350F" strokeWidth="1.5" />
                <rect x="19" y="115" width="14" height="24" rx="4" fill="#F59E0B" stroke="#78350F" strokeWidth="1.5" />

                {/* 4. Head & Face Shield / Arc Flash Hood */}
                <circle cx="0" cy="20" r="18" fill="#FBBF24" /> {/* Hard Hat */}
                <rect x="-18" y="14" width="36" height="8" rx="2" fill="#D97706" />

                {/* Face Shield or Full Hood based on Category */}
                {result.ppeCategory >= 3 ? (
                  /* Full Arc Flash Suit Hood */
                  <path 
                    d="M -16 6 C -16 -6, 16 -6, 16 6 L 18 42 L -18 42 Z" 
                    fill="#EA580C" 
                    stroke="#9A3412" 
                    strokeWidth="1.5" 
                  />
                ) : (
                  /* Face Shield Visor */
                  <rect x="-14" y="16" width="28" height="24" rx="4" fill="#1E293B" stroke="#38BDF8" strokeWidth="1.5" opacity="0.9" />
                )}

                {/* Thermal Sensor Live Badge on Worker Chest */}
                <g transform="translate(0, 95)">
                  <rect 
                    x="-42" 
                    y="-12" 
                    width="84" 
                    height="24" 
                    rx="6" 
                    fill="#0B0F19" 
                    stroke={result.energyColor} 
                    strokeWidth="1.5" 
                  />
                  <text x="0" y="3" fill={result.energyColor} fontSize="8.5" fontWeight="black" textAnchor="middle">
                    {result.incidentEnergyCal} cal/cm²
                  </text>
                </g>
              </g>

            </g>
          )}

          {/* ========================================================================= */}
          {/* TOP-DOWN PLAN VIEW (Safety Distance Concentric Rings) */}
          {/* ========================================================================= */}
          {viewMode === 'plan_view' && (
            <g id="planViewGroup" transform="translate(400, 310)">
              {/* Floor Grid */}
              <circle cx="0" cy="0" r="280" fill="#0A0E17" stroke="#1E2738" strokeWidth="2" />

              {/* 1. Arc Flash Boundary Full Ring */}
              <circle 
                cx="0" 
                cy="0" 
                r={boundaryRadiusPx * 0.7} 
                fill={radiationColor} 
                fillOpacity="0.15" 
                stroke={radiationColor} 
                strokeWidth="2.5" 
                strokeDasharray="6 3" 
              />
              <text x="0" y={-boundaryRadiusPx * 0.7 - 8} fill={radiationColor} fontSize="9" fontWeight="bold" textAnchor="middle">
                Arc Flash Boundary ({result.boundaryDistMm} mm)
              </text>

              {/* 2. Limited Approach Boundary (1.0m) */}
              <circle 
                cx="0" 
                cy="0" 
                r={limitedApproachPx * 0.7} 
                fill="none" 
                stroke="#38BDF8" 
                strokeWidth="1.5" 
                strokeDasharray="4 4" 
              />
              <text x="0" y={-limitedApproachPx * 0.7 - 8} fill="#38BDF8" fontSize="8" textAnchor="middle">
                Limited Shock Boundary (1000 mm)
              </text>

              {/* 3. Restricted Approach Boundary (0.3m) */}
              <circle 
                cx="0" 
                cy="0" 
                r={restrictedApproachPx * 0.7} 
                fill="none" 
                stroke="#F43F5E" 
                strokeWidth="1.5" 
                strokeDasharray="3 3" 
              />

              {/* Switchgear Cabinet Outline at Top-Down Origin */}
              <rect x="-40" y="-25" width="80" height="50" rx="4" fill="#1E293B" stroke="#475569" strokeWidth="2" />
              <text x="0" y="4" fill="#F59E0B" fontSize="8" fontWeight="bold" textAnchor="middle">
                PANEL
              </text>

              {/* Worker Marker at Distance D */}
              <g transform={`translate(${workingDistanceMm * mmToPx * 0.7}, 0)`}>
                <circle cx="0" cy="0" r="14" fill={result.ppeColor} stroke="#FFF" strokeWidth="2" />
                <text x="0" y="24" fill="#E2E8F0" fontSize="9" fontWeight="bold" textAnchor="middle">
                  Worker (D = {workingDistanceMm} mm)
                </text>
              </g>
            </g>
          )}
        </svg>
      </div>

      {/* Bottom Information Legend & Interactive Inspector */}
      <div className="p-3 bg-[#0B0F19]/90 border-t border-[#1E2538] flex flex-wrap items-center justify-between gap-2 text-xs z-10">
        <div className="flex items-center gap-4 flex-wrap text-[11px]">
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: radiationColor }} />
            <span className="text-slate-300">AFB Boundary:</span>
            <strong className="text-white font-mono">{result.boundaryDistMm} mm ({result.boundaryDistInches}")</strong>
          </div>

          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-purple-400" />
            <span className="text-slate-300">Working Distance D:</span>
            <strong className="text-purple-300 font-mono">{workingDistanceMm} mm ({((workingDistanceMm)/25.4).toFixed(1)}")</strong>
          </div>

          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-sky-400" />
            <span className="text-slate-300">Arcing Current:</span>
            <strong className="text-sky-300 font-mono">{result.arcingCurrentKa} kA</strong>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-[10px] text-slate-400 font-mono">
            {result.isDangerous ? (
              <span className="text-red-400 font-bold flex items-center gap-1">
                <AlertTriangle className="w-3.5 h-3.5" /> DANGEROUS (&gt;40 cal/cm²)
              </span>
            ) : (
              <span className="text-emerald-400 font-bold">
                ✓ {result.ppeRiskLevel}
              </span>
            )}
          </span>
        </div>
      </div>
    </div>
  );
}

