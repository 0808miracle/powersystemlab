/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import { useTransformerStore } from '../../store/useTransformerStore.js';
import { useThemeStore } from '../../store/useThemeStore.js';
import { 
  Zap, 
  ShieldCheck, 
  Flame, 
  AlertTriangle, 
  Layers, 
  Eye, 
  EyeOff, 
  Maximize2, 
  Sparkles, 
  Activity,
  Gauge,
  CheckCircle2,
  XCircle,
  HelpCircle,
  Clock,
  Wind
} from 'lucide-react';

export default function TransformerCanvas() {
  const mva = useTransformerStore((s) => s.mva);
  const percentZ = useTransformerStore((s) => s.percentZ);
  const vectorGroup = useTransformerStore((s) => s.vectorGroup);
  const inrushMultiplier = useTransformerStore((s) => s.inrushMultiplier);
  const switchingAngleDeg = useTransformerStore((s) => s.switchingAngleDeg);
  const remanenceRatio = useTransformerStore((s) => s.remanenceRatio);
  const vHvKv = useTransformerStore((s) => s.vHvKv);
  const vLvV = useTransformerStore((s) => s.vLvV);
  const faultMode = useTransformerStore((s) => s.faultMode);
  const setFaultMode = useTransformerStore((s) => s.setFaultMode);
  const getTransformerResult = useTransformerStore((s) => s.getTransformerResult);

  const [showInternalCutaway, setShowInternalCutaway] = useState(true);
  const [showDiffZone, setShowDiffZone] = useState(true);
  const [activeComponentFocus, setActiveComponentFocus] = useState(null);

  const result = useMemo(() => getTransformerResult(), [
    getTransformerResult,
    mva,
    percentZ,
    vectorGroup,
    inrushMultiplier,
    switchingAngleDeg,
    remanenceRatio,
    vHvKv,
    vLvV,
    faultMode
  ]);

  const { specs, inrush, protection } = result;

  // Visual state flags
  const isTrip = protection.diffTrip || protection.isBuchholzTrip;
  const isBuchholzAlarm = protection.isBuchholzAlarm;
  const isBuchholzTrip = protection.isBuchholzTrip;
  const is87TRestrained = inrush.is87TRestrained;
  const theme = useThemeStore((s) => s.theme);
  const isLight = theme === 'light';

  return (
    <div className={`flex-1 flex flex-col h-full relative overflow-hidden select-none font-mono ${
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
      
      {/* Top Floating Status & Diagnostic Ribbon */}
      <div className="p-3.5 border-b border-[#1A2234] bg-[#0B0F19]/90 backdrop-blur-md flex flex-wrap items-center justify-between gap-3 z-10">
        <div className="flex items-center gap-3">
          {/* Main Transformer Identity Badge */}
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#121827] border border-[#222E48]">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-400 animate-pulse shadow-sm shadow-amber-400"></span>
            <span className="font-black text-xs text-white">
              T-1: {mva} MVA | {vHvKv}kV / {vLvV}V | {specs.vectorGroup.id}
            </span>
            <span className="text-xs px-1.5 py-0.2 rounded bg-cyan-950 text-cyan-300 border border-cyan-800 font-bold">
              %Z: {percentZ}%
            </span>
          </div>

          {/* 87T Differential Status Badge */}
          <div className={`flex items-center gap-2 px-3 py-1.5 rounded-xl border text-xs font-bold transition-all ${
            protection.diffTrip 
              ? 'bg-red-950/80 border-red-500 text-red-200 animate-pulse' 
              : is87TRestrained && faultMode === 'inrush'
              ? 'bg-amber-950/80 border-amber-500 text-amber-200'
              : 'bg-emerald-950/80 border-emerald-500 text-emerald-200'
          }`}>
            <ShieldCheck className="w-4 h-4" />
            <span>
              87T Differential: {
                protection.diffTrip 
                  ? 'TRIP (INSTANTANEOUS)' 
                  : is87TRestrained && faultMode === 'inrush'
                  ? '2nd Harmonic RESTRAINED (BLOCKED)' 
                  : 'NORMAL / STABILIZED'
              }
            </span>
          </div>

          {/* Buchholz Status Badge */}
          <div className={`flex items-center gap-2 px-3 py-1.5 rounded-xl border text-xs font-bold transition-all ${
            isBuchholzTrip
              ? 'bg-red-950/80 border-red-500 text-red-200 animate-pulse'
              : isBuchholzAlarm
              ? 'bg-amber-950/80 border-amber-500 text-amber-200'
              : 'bg-blue-950/80 border-blue-600 text-blue-200'
          }`}>
            <Activity className="w-4 h-4" />
            <span>
              Buchholz: {
                isBuchholzTrip ? 'OIL SURGE TRIP' : isBuchholzAlarm ? 'GAS ALARM' : 'HEALTHY'
              }
            </span>
          </div>
        </div>

        {/* View Options Toggle */}
        <div className="flex items-center gap-2 text-xs">
          <button
            type="button"
            onClick={() => setShowDiffZone(!showDiffZone)}
            className={`px-2.5 py-1.5 rounded-xl border flex items-center gap-1.5 transition-all cursor-pointer ${
              showDiffZone
                ? 'bg-amber-950/70 border-amber-500 text-amber-300'
                : 'bg-[#141A28] border-[#222C44] text-slate-400 hover:text-slate-200'
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>87T Zone Shading: {showDiffZone ? 'ON' : 'OFF'}</span>
          </button>

          <button
            type="button"
            onClick={() => setShowInternalCutaway(!showInternalCutaway)}
            className={`px-2.5 py-1.5 rounded-xl border flex items-center gap-1.5 transition-all cursor-pointer ${
              showInternalCutaway
                ? 'bg-indigo-950/70 border-indigo-500 text-indigo-300'
                : 'bg-[#141A28] border-[#222C44] text-slate-400 hover:text-slate-200'
            }`}
          >
            {showInternalCutaway ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
            <span>Internal Cutaway</span>
          </button>
        </div>
      </div>

      {/* Main Interactive Schematic / Physics Stage */}
      <div className="flex-1 relative overflow-auto p-4 flex items-center justify-center min-h-[520px]">
        
        {/* Subtle Background Grid Pattern */}
        <div 
          className="absolute inset-0 opacity-15 pointer-events-none"
          style={{
            backgroundImage: `radial-gradient(#3B82F6 1px, transparent 1px)`,
            backgroundSize: '24px 24px'
          }}
        />

        {/* SVG DIAGRAM CANVAS */}
        <div className="relative w-full max-w-4xl h-[560px] bg-[#0A0E18] rounded-3xl border border-[#1C253B] shadow-2xl p-4 overflow-hidden flex flex-col justify-between">
          
          <svg className="w-full h-full" viewBox="0 0 900 520">
            <defs>
              {/* Differential Zone Shaded Pattern */}
              <pattern id="diffZonePattern" width="20" height="20" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
                <line x1="0" y1="0" x2="0" y2="20" stroke="#F59E0B" strokeWidth="1.5" strokeOpacity="0.12" />
              </pattern>

              {/* Oil Liquid Gradient */}
              <linearGradient id="oilGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#1E3A8A" stopOpacity="0.4" />
                <stop offset="100%" stopColor="#172554" stopOpacity="0.75" />
              </linearGradient>

              {/* Core Steel Gradient */}
              <linearGradient id="steelGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#334155" />
                <stop offset="50%" stopColor="#475569" />
                <stop offset="100%" stopColor="#1E293B" />
              </linearGradient>

              {/* High Voltage Bus Gradient */}
              <linearGradient id="hvBusGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#EF4444" />
                <stop offset="100%" stopColor="#F97316" />
              </linearGradient>

              {/* Low Voltage Bus Gradient */}
              <linearGradient id="lvBusGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#10B981" />
                <stop offset="100%" stopColor="#06B6D4" />
              </linearGradient>

              {/* Bushing Shed Filter Glow */}
              <filter id="glowGold" x="-20%" y="-20%" width="140%" height="140%">
                <feGaussianBlur stdDeviation="3" result="blur" />
                <feComposite in="SourceGraphic" in2="blur" operator="over" />
              </filter>
            </defs>

            {/* ========================================================================= */}
            {/* 1. DIFFERENTIAL 87T PROTECTION ZONE SHADED BOUNDARY */}
            {/* ========================================================================= */}
            {showDiffZone && (
              <g id="diffZoneGroup">
                {/* Shaded Rectangle Enclosing from HV CT to LV CT */}
                <rect
                  x="140"
                  y="70"
                  width="620"
                  height="390"
                  rx="24"
                  fill="url(#diffZonePattern)"
                  stroke="#F59E0B"
                  strokeWidth="2"
                  strokeDasharray="6 4"
                  className="transition-all duration-500"
                />
                {/* Zone Label Tag */}
                <rect x="155" y="78" width="220" height="22" rx="6" fill="#78350F" fillOpacity="0.8" stroke="#B45309" />
                <text x="165" y="93" fill="#FDE68A" fontSize="12" fontWeight="bold" fontFamily="monospace">
                  🛡️ ANSI 87T DIFFERENTIAL ZONE
                </text>
              </g>
            )}

            {/* ========================================================================= */}
            {/* 2. INCOMING HV FEEDER & HV CTs (LEFT SIDE) */}
            {/* ========================================================================= */}
            <g id="hvSideFeeder">
              {/* HV 3-Phase Busbar line */}
              <path d="M 40 180 L 190 180" stroke="#EF4444" strokeWidth="4" strokeLinecap="round" />
              <text x="45" y="165" fill="#FCA5A5" fontSize="12" fontWeight="bold" fontFamily="monospace">
                HV Incomer: {vHvKv} kV ({specs.iFullLoadHvA} A)
              </text>

              {/* HV Circuit Breaker (52-1) */}
              <rect x="75" y="165" width="30" height="30" rx="4" fill="#1E293B" stroke={isTrip ? '#EF4444' : '#10B981'} strokeWidth="2" />
              <text x="82" y="184" fill={isTrip ? '#EF4444' : '#10B981'} fontSize="12" fontWeight="black">
                {isTrip ? 'TRIP' : 'CB'}
              </text>

              {/* HV Current Transformer CT-HV */}
              <g 
                className="cursor-pointer hover:opacity-80"
                onClick={() => setActiveComponentFocus('CT-HV')}
              >
                <circle cx="160" cy="180" r="16" fill="#1E293B" stroke="#F59E0B" strokeWidth="2.5" />
                <circle cx="160" cy="180" r="11" fill="none" stroke="#F59E0B" strokeWidth="1.5" strokeDasharray="3 2" />
                <text x="142" y="212" fill="#FCD34D" fontSize="12" fontWeight="bold" fontFamily="monospace">
                  CT-HV ({protection.ctPrimaryHv}/1A)
                </text>
                <text x="142" y="224" fill="#94A3B8" fontSize="12" fontFamily="monospace">
                  I_pri: {protection.iHvPriA} A
                </text>
              </g>
            </g>

            {/* ========================================================================= */}
            {/* 3. OUTGOING LV FEEDER & LV CTs (RIGHT SIDE) */}
            {/* ========================================================================= */}
            <g id="lvSideFeeder">
              {/* LV 3-Phase Busbar line */}
              <path d="M 710 180 L 860 180" stroke="#10B981" strokeWidth="5" strokeLinecap="round" />
              <text x="730" y="165" fill="#6EE7B7" fontSize="12" fontWeight="bold" fontFamily="monospace">
                LV Outgoing: {vLvV} V ({specs.iFullLoadLvA} A)
              </text>

              {/* LV Current Transformer CT-LV */}
              <g 
                className="cursor-pointer hover:opacity-80"
                onClick={() => setActiveComponentFocus('CT-LV')}
              >
                <circle cx="740" cy="180" r="16" fill="#1E293B" stroke="#F59E0B" strokeWidth="2.5" />
                <circle cx="740" cy="180" r="11" fill="none" stroke="#F59E0B" strokeWidth="1.5" strokeDasharray="3 2" />
                <text x="715" y="212" fill="#FCD34D" fontSize="12" fontWeight="bold" fontFamily="monospace">
                  CT-LV ({protection.ctPrimaryLv}/1A)
                </text>
                <text x="715" y="224" fill="#94A3B8" fontSize="12" fontFamily="monospace">
                  I_pri: {protection.iLvPriA} A
                </text>
              </g>

              {/* LV Main Breaker (52-2) */}
              <rect x="800" y="165" width="30" height="30" rx="4" fill="#1E293B" stroke={isTrip ? '#EF4444' : '#10B981'} strokeWidth="2" />
              <text x="807" y="184" fill={isTrip ? '#EF4444' : '#10B981'} fontSize="12" fontWeight="black">
                {isTrip ? 'TRIP' : 'CB'}
              </text>
            </g>

            {/* ========================================================================= */}
            {/* 4. MAIN TRANSFORMER OIL TANK & RADIATOR FINS */}
            {/* ========================================================================= */}
            <g id="transformerTankGroup">
              
              {/* Radiator Cooling Fins Left & Right */}
              <g id="coolingRadiatorFins" opacity="0.85">
                {/* Left Radiators */}
                <rect x="220" y="240" width="12" height="150" rx="4" fill="#1E293B" stroke="#334155" strokeWidth="1.5" />
                <rect x="236" y="240" width="12" height="150" rx="4" fill="#1E293B" stroke="#334155" strokeWidth="1.5" />
                <rect x="252" y="240" width="12" height="150" rx="4" fill="#1E293B" stroke="#334155" strokeWidth="1.5" />
                
                {/* Right Radiators */}
                <rect x="636" y="240" width="12" height="150" rx="4" fill="#1E293B" stroke="#334155" strokeWidth="1.5" />
                <rect x="652" y="240" width="12" height="150" rx="4" fill="#1E293B" stroke="#334155" strokeWidth="1.5" />
                <rect x="668" y="240" width="12" height="150" rx="4" fill="#1E293B" stroke="#334155" strokeWidth="1.5" />
              </g>

              {/* Main Tank Body */}
              <rect
                x="270"
                y="200"
                width="360"
                height="210"
                rx="16"
                fill="url(#steelGradient)"
                stroke="#475569"
                strokeWidth="3"
                className="shadow-xl"
              />

              {/* Internal Oil Liquid View */}
              {showInternalCutaway && (
                <rect
                  x="280"
                  y="210"
                  width="340"
                  height="190"
                  rx="12"
                  fill="url(#oilGradient)"
                  stroke="#1D4ED8"
                  strokeWidth="1.5"
                />
              )}

              {/* Tank Base / Skid & Grounding */}
              <rect x="250" y="410" width="400" height="16" rx="3" fill="#0F172A" stroke="#334155" strokeWidth="2" />
              <path d="M 260 426 L 260 445 M 250 445 L 270 445 M 254 449 L 266 449 M 257 453 L 263 453" stroke="#10B981" strokeWidth="2" />
              <text x="275" y="445" fill="#10B981" fontSize="12" fontWeight="bold">Main Tank Earth</text>
            </g>

            {/* ========================================================================= */}
            {/* 5. INTERNAL CORE & WINDINGS (CUTAWAY VIEW) */}
            {/* ========================================================================= */}
            {showInternalCutaway && (
              <g id="internalCoreWindings">
                {/* 3-Limb Laminated Magnetic Core */}
                {/* Core Top and Bottom Yokes */}
                <rect x="310" y="235" width="280" height="24" rx="4" fill="#334155" stroke="#64748B" strokeWidth="1.5" />
                <rect x="310" y="360" width="280" height="24" rx="4" fill="#334155" stroke="#64748B" strokeWidth="1.5" />

                {/* 3 Core Limbs (Phase A, B, C) */}
                {/* Limb A (Left) */}
                <rect x="330" y="250" width="45" height="120" rx="3" fill="#475569" stroke="#64748B" strokeWidth="1" />
                {/* Limb B (Center) */}
                <rect x="427" y="250" width="45" height="120" rx="3" fill="#475569" stroke="#64748B" strokeWidth="1" />
                {/* Limb C (Right) */}
                <rect x="525" y="250" width="45" height="120" rx="3" fill="#475569" stroke="#64748B" strokeWidth="1" />

                {/* Primary HV Delta Windings (Outer Coils, Red/Amber) */}
                <rect x="322" y="260" width="61" height="98" rx="8" fill="#B45309" fillOpacity="0.4" stroke="#F59E0B" strokeWidth="2" strokeDasharray="4 2" />
                <rect x="419" y="260" width="61" height="98" rx="8" fill="#B45309" fillOpacity="0.4" stroke="#F59E0B" strokeWidth="2" strokeDasharray="4 2" />
                <rect x="517" y="260" width="61" height="98" rx="8" fill="#B45309" fillOpacity="0.4" stroke="#F59E0B" strokeWidth="2" strokeDasharray="4 2" />

                {/* Secondary LV Star Windings (Inner Coils, Cyan/Emerald) */}
                <rect x="326" y="270" width="53" height="78" rx="6" fill="#047857" fillOpacity="0.5" stroke="#10B981" strokeWidth="2" />
                <rect x="423" y="270" width="53" height="78" rx="6" fill="#047857" fillOpacity="0.5" stroke="#10B981" strokeWidth="2" />
                <rect x="521" y="270" width="53" height="78" rx="6" fill="#047857" fillOpacity="0.5" stroke="#10B981" strokeWidth="2" />

                {/* Magnetic Flux Circulation Loops (Animation indicator) */}
                <path
                  d="M 352 247 H 547 V 372 H 352 Z"
                  fill="none"
                  stroke={faultMode === 'inrush' ? '#EF4444' : '#38BDF8'}
                  strokeWidth="2"
                  strokeDasharray="8 4"
                  className="animate-pulse"
                />

                {/* Vector Group Badge inside tank */}
                <rect x="385" y="300" width="130" height="24" rx="6" fill="#0F172A" fillOpacity="0.9" stroke="#38BDF8" strokeWidth="1.5" />
                <text x="450" y="316" fill="#38BDF8" fontSize="12" fontWeight="black" textAnchor="middle" fontFamily="monospace">
                  {specs.vectorGroup.id} (+30° Phase)
                </text>
              </g>
            )}

            {/* ========================================================================= */}
            {/* 6. HV BUSHINGS (TALL PORCELAIN WITH SHEDS) & LV BUSHINGS */}
            {/* ========================================================================= */}
            <g id="bushingsGroup">
              {/* HV Bushings (Left Side of Tank Lid, 11kV tall sheds) */}
              <g id="hvBushings" className="cursor-pointer" onClick={() => setActiveComponentFocus('HV-Bushings')}>
                {/* Bushing A */}
                <path d="M 315 200 L 315 130" stroke="#78350F" strokeWidth="10" strokeLinecap="round" />
                <ellipse cx="315" cy="140" rx="10" ry="4" fill="#D97706" />
                <ellipse cx="315" cy="155" rx="12" ry="4.5" fill="#D97706" />
                <ellipse cx="315" cy="170" rx="14" ry="5" fill="#D97706" />
                <circle cx="315" cy="125" r="4" fill="#FCD34D" />

                {/* Bushing B */}
                <path d="M 350 200 L 350 130" stroke="#78350F" strokeWidth="10" strokeLinecap="round" />
                <ellipse cx="350" cy="140" rx="10" ry="4" fill="#D97706" />
                <ellipse cx="350" cy="155" rx="12" ry="4.5" fill="#D97706" />
                <ellipse cx="350" cy="170" rx="14" ry="5" fill="#D97706" />
                <circle cx="350" cy="125" r="4" fill="#FCD34D" />

                {/* Bushing C */}
                <path d="M 385 200 L 385 130" stroke="#78350F" strokeWidth="10" strokeLinecap="round" />
                <ellipse cx="385" cy="140" rx="10" ry="4" fill="#D97706" />
                <ellipse cx="385" cy="155" rx="12" ry="4.5" fill="#D97706" />
                <ellipse cx="385" cy="170" rx="14" ry="5" fill="#D97706" />
                <circle cx="385" cy="125" r="4" fill="#FCD34D" />

                <text x="310" y="112" fill="#F59E0B" fontSize="12" fontWeight="bold">HV (Δ) 11kV</text>
              </g>

              {/* Connection link from HV Bushing to HV CT */}
              <path d="M 190 180 L 290 180 L 315 125" fill="none" stroke="#EF4444" strokeWidth="2.5" strokeDasharray="4 2" />

              {/* LV Bushings (Right Side of Tank Lid, 400V shorter sheds + Neutral) */}
              <g id="lvBushings" className="cursor-pointer" onClick={() => setActiveComponentFocus('LV-Bushings')}>
                {/* Bushing u, v, w, n */}
                <path d="M 520 200 L 520 150" stroke="#1E293B" strokeWidth="8" strokeLinecap="round" />
                <ellipse cx="520" cy="165" rx="8" ry="3.5" fill="#475569" />
                <ellipse cx="520" cy="180" rx="10" ry="4" fill="#475569" />
                <circle cx="520" cy="145" r="3.5" fill="#10B981" />

                <path d="M 550 200 L 550 150" stroke="#1E293B" strokeWidth="8" strokeLinecap="round" />
                <ellipse cx="550" cy="165" rx="8" ry="3.5" fill="#475569" />
                <ellipse cx="550" cy="180" rx="10" ry="4" fill="#475569" />
                <circle cx="550" cy="145" r="3.5" fill="#10B981" />

                <path d="M 580 200 L 580 150" stroke="#1E293B" strokeWidth="8" strokeLinecap="round" />
                <ellipse cx="580" cy="165" rx="8" ry="3.5" fill="#475569" />
                <ellipse cx="580" cy="180" rx="10" ry="4" fill="#475569" />
                <circle cx="580" cy="145" r="3.5" fill="#10B981" />

                {/* Neutral Bushing (N) */}
                <path d="M 610 200 L 610 150" stroke="#0F172A" strokeWidth="8" strokeLinecap="round" />
                <ellipse cx="610" cy="165" rx="7" ry="3" fill="#3B82F6" />
                <ellipse cx="610" cy="180" rx="8.5" ry="3.5" fill="#3B82F6" />
                <circle cx="610" cy="145" r="3.5" fill="#93C5FD" />

                <text x="530" y="132" fill="#10B981" fontSize="12" fontWeight="bold">LV (Yn) 400V</text>
              </g>

              {/* Connection link from LV Bushing to LV CT */}
              <path d="M 580 145 L 610 180 L 710 180" fill="none" stroke="#10B981" strokeWidth="2.5" strokeDasharray="4 2" />
            </g>

            {/* ========================================================================= */}
            {/* 7. OIL CONSERVATOR TANK, BREATHER & 2-4° INCLINED PIPE */}
            {/* ========================================================================= */}
            <g id="conservatorAndBuchholzGroup">
              
              {/* Oil Conservator Drum (Top Center-Right) */}
              <g id="conservatorDrum">
                <rect x="420" y="60" width="160" height="42" rx="18" fill="#1E293B" stroke="#475569" strokeWidth="2.5" />
                {/* Oil Level Indicator */}
                <line x1="435" y1="82" x2="565" y2="82" stroke="#38BDF8" strokeWidth="1.5" strokeDasharray="3 2" />
                <text x="500" y="86" fill="#93C5FD" fontSize="12" fontWeight="bold" textAnchor="middle" fontFamily="monospace">
                  Oil Conservator (75% Oil)
                </text>
                {/* Silica Gel Breather Tube & Pot */}
                <path d="M 570 81 H 595 V 140" fill="none" stroke="#64748B" strokeWidth="3" />
                <rect x="585" y="140" width="20" height="30" rx="4" fill="#1E3A8A" stroke="#3B82F6" strokeWidth="1.5" />
                <text x="610" y="160" fill="#60A5FA" fontSize="12" fontWeight="bold">Silica Gel (Dry Blue)</text>
              </g>

              {/* 2° to 4° Inclined Connecting Pipe from Main Tank to Conservator */}
              <path
                d="M 440 200 L 440 160 L 470 102"
                fill="none"
                stroke="#64748B"
                strokeWidth="14"
                strokeLinecap="round"
              />
              <path
                d="M 440 200 L 440 160 L 470 102"
                fill="none"
                stroke="#1E3A8A"
                strokeWidth="10"
                strokeLinecap="round"
              />

              {/* ========================================================================= */}
              {/* 8. BUCHHOLZ RELAY (INCLINED PIPE CUTAWAY MECHANISM) */}
              {/* ========================================================================= */}
              <g 
                id="buchholzRelayAssembly"
                className="cursor-pointer"
                onClick={() => setActiveComponentFocus('Buchholz')}
              >
                {/* Buchholz Outer Casing Box */}
                <rect
                  x="410"
                  y="125"
                  width="75"
                  height="60"
                  rx="10"
                  fill="#0B132B"
                  stroke={isBuchholzTrip ? '#EF4444' : isBuchholzAlarm ? '#F59E0B' : '#38BDF8'}
                  strokeWidth="2.5"
                  className="transition-all duration-300"
                />

                {/* Buchholz Gas Chamber (Upper) */}
                <rect
                  x="415"
                  y="130"
                  width="65"
                  height={isBuchholzAlarm || faultMode === 'incipient_gas' ? 24 : 10}
                  rx="4"
                  fill={isBuchholzAlarm ? '#78350F' : '#1E293B'}
                  className="transition-all duration-500"
                />
                
                {/* Upper Float (Alarm Contact) */}
                <ellipse
                  cx="448"
                  cy={isBuchholzAlarm ? 148 : 138}
                  rx="12"
                  ry="6"
                  fill={isBuchholzAlarm ? '#F59E0B' : '#64748B'}
                  stroke="#FDE68A"
                  strokeWidth="1.5"
                  className="transition-all duration-500"
                />

                {/* Lower Flap / Paddle (Oil Surge Trip Contact) */}
                <rect
                  x="442"
                  y="160"
                  width="12"
                  height="18"
                  rx="2"
                  fill={isBuchholzTrip ? '#EF4444' : '#64748B'}
                  stroke="#FCA5A5"
                  strokeWidth="1.5"
                  transform={isBuchholzTrip ? 'rotate(40 448 160)' : 'rotate(0 448 160)'}
                  className="transition-all duration-300"
                />

                {/* Buchholz Text Label */}
                <rect x="390" y="190" width="115" height="18" rx="4" fill="#0F172A" stroke="#38BDF8" strokeWidth="1" />
                <text x="448" y="203" fill="#38BDF8" fontSize="12" fontWeight="black" textAnchor="middle" fontFamily="monospace">
                  BUCHHOLZ RELAY
                </text>
              </g>
            </g>

            {/* ========================================================================= */}
            {/* 9. NUMERICAL 87T DIFFERENTIAL RELAY UNIT (BOTTOM CENTER) */}
            {/* ========================================================================= */}
            <g id="relay87TUnit" className="cursor-pointer" onClick={() => setActiveComponentFocus('87T')}>
              {/* Secondary CT Pilot Wires linking to 87T */}
              <path d="M 160 196 V 430 H 400" fill="none" stroke="#F59E0B" strokeWidth="1.5" strokeDasharray="4 2" />
              <path d="M 740 196 V 430 H 500" fill="none" stroke="#F59E0B" strokeWidth="1.5" strokeDasharray="4 2" />

              {/* 87T Relay Body */}
              <rect
                x="395"
                y="410"
                width="190"
                height="95"
                rx="12"
                fill="#0F172A"
                stroke={protection.diffTrip ? '#EF4444' : is87TRestrained && faultMode === 'inrush' ? '#F59E0B' : '#10B981'}
                strokeWidth="2.5"
              />

              <rect x="405" y="418" width="170" height="20" rx="4" fill="#1E293B" />
              <text x="490" y="432" fill="#F8FAFC" fontSize="12" fontWeight="black" textAnchor="middle">
                87T DIFFERENTIAL RELAY
              </text>

              {/* Live Differential Diagnostics */}
              <text x="408" y="452" fill="#CBD5E1" fontSize="12" fontFamily="monospace">
                Idiff = |I_HV - I_LV*ratio|: <tspan fill="#F59E0B" fontWeight="bold">{protection.iDiffA} A</tspan> ({protection.iDiffPct}%)
              </text>
              <text x="408" y="466" fill="#CBD5E1" fontSize="12" fontFamily="monospace">
                2nd Harm: <tspan fill={is87TRestrained ? '#34D399' : '#CBD5E1'} fontWeight="bold">{protection.ratio2ndPercent}%</tspan> (Block &gt;15%)
              </text>
              <text x="408" y="482" fill="#CBD5E1" fontSize="12" fontFamily="monospace">
                Trip Threshold: <tspan fill="#F87171" fontWeight="bold">&gt;20% In</tspan> ({protection.isExceedingDiffThreshold ? 'EXCEEDED' : 'OK'})
              </text>
              <text x="408" y="496" fill={is87TRestrained && faultMode === 'inrush' ? '#FCD34D' : protection.diffTrip ? '#F87171' : '#6EE7B7'} fontSize="12" fontWeight="black">
                {is87TRestrained && faultMode === 'inrush' ? 'STATUS: INRUSH BLOCKED' : protection.diffTrip ? 'STATUS: 87T TRIPPED!' : 'STATUS: STABLE'}
              </text>
            </g>

          </svg>

          {/* Bottom Live Interactive Callout Bar */}
          <div className="mt-2 p-2.5 rounded-2xl bg-[#0F1422] border border-[#1E273E] flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-2">
              <span className="text-slate-400">Current Simulation State:</span>
              <strong className={
                faultMode === 'internal_fault' ? 'text-red-400' :
                faultMode === 'inrush' ? 'text-amber-300' :
                faultMode === 'through_fault' ? 'text-cyan-300' : 'text-emerald-300'
              }>
                {
                  faultMode === 'inrush' ? '⚡ Transformer Energization (Inrush Current Peak: ' + inrush.iInrushPeakA + ' A, ' + inrush.iInrushPeakMultiple + 'x In)' :
                  faultMode === 'internal_fault' ? '🔥 Internal Winding Short-Circuit Fault (87T Tripped)' :
                  faultMode === 'through_fault' ? '🛡️ External Downstream Through Fault (87T Stabilized)' :
                  faultMode === 'incipient_gas' ? '⚠️ Buchholz Gas Accumulation Alarm (Insulation Breakdown)' :
                  '💥 Buchholz Oil Surge Trip (Heavy Internal Arc)'
                }
              </strong>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setFaultMode('inrush')}
                className="px-2.5 py-1 rounded-lg bg-amber-950/80 border border-amber-800 text-amber-300 text-[10.5px] font-bold hover:bg-amber-900 transition-all cursor-pointer"
              >
                Trigger Inrush
              </button>
              <button
                type="button"
                onClick={() => setFaultMode('internal_fault')}
                className="px-2.5 py-1 rounded-lg bg-red-950/80 border border-red-800 text-red-300 text-[10.5px] font-bold hover:bg-red-900 transition-all cursor-pointer"
              >
                Internal Fault
              </button>
            </div>
          </div>

        </div>

      </div>

    </div>
  );
}
