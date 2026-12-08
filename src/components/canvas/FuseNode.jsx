import React, { useState } from 'react';
import { Handle, Position } from '@xyflow/react';
import { motion, AnimatePresence } from 'motion/react';
import { Zap, ShieldAlert, CheckCircle2, RotateCcw, Flame, AlertOctagon, Skull, Shield, Eye, EyeOff } from 'lucide-react';
import { useLabStore } from '../../store/useLabStore.js';
import { NH_SIZES, getPreArcingTime } from '../../core/fuse/fusePhysics.js';

// Blackbody temperature glow mapper for notches (25°C -> 960°C silver melting point)
function getNotchBlackbodyColor(tempC, fuseType) {
  if (tempC < 150) {
    switch (fuseType) {
      case 'aM': return '#F59E0B';
      case 'aR': return '#A855F7';
      case 'gS': return '#06B6D4';
      default: return '#22C55E'; // gG
    }
  }
  if (tempC < 300) return '#EAB308'; // Warm yellow
  if (tempC < 500) return '#F97316'; // Deep orange
  if (tempC < 750) return '#EF4444'; // Cherry red
  if (tempC < 950) return '#F43F5E'; // Incandescent pink-red
  return '#FEF08A'; // White-hot glow
}

export default function FuseNode({ data, isConnectable }) {
  const fuseState = useLabStore((state) => state.fuseState);
  const fuseRatingA = useLabStore((state) => state.fuseRatingA);
  const fuseVoltageRatingV = useLabStore((state) => state.fuseVoltageRatingV);
  const systemVoltageV = useLabStore((state) => state.systemVoltageV);
  const elementTempC = useLabStore((state) => state.elementTempC);
  const fuseType = useLabStore((state) => state.fuseType);
  const nhSize = useLabStore((state) => state.nhSize);
  const faultCurrentA = useLabStore((state) => state.faultCurrentA);
  const resetCircuit = useLabStore((state) => state.resetCircuit);
  const triggerFault = useLabStore((state) => state.triggerFault);
  const isSimulating = useLabStore((state) => state.isSimulating);

  // View Mode State: 'xray' (Cutaway) | 'iec' (IEC 60617 Schematic) | 'solid' (Ceramic Body)
  const [viewMode, setViewMode] = useState('xray');
  const isXray = viewMode === 'xray';
  const isIecSchematic = viewMode === 'iec';
  const cycleViewMode = () => setViewMode((m) => (m === 'xray' ? 'iec' : m === 'iec' ? 'solid' : 'xray'));

  const isBlown = fuseState === 'CLEARED';
  const isArcing = fuseState === 'ARCING';
  const isExploded = fuseState === 'FAILED_EXPLODED';

  // Size scaling derived from NH Size specification
  const nhSpec = NH_SIZES.find((s) => s.id === nhSize) || NH_SIZES[1];
  const bodyWidth = nhSpec.widthPx || 220;
  const bladeScale = nhSpec.bladeScale || 1.0;

  // REGIME BANNER LOGIC (Fixes W3): Sub-cycle Current Limiting (<5ms) vs Thermal Melting (>=5ms)
  const preArcSec = getPreArcingTime(faultCurrentA, fuseRatingA, fuseType);
  const isSubCycleLimiting = isFinite(preArcSec) && preArcSec < 0.005; // < 5ms
  const regimeLabel = isSubCycleLimiting 
    ? 'CURRENT LIMITING — sub-cycle, let-through limited' 
    : 'THERMAL MELTING — M-effect diffusion';

  // REGRESSION GUARD / ASSERT: 5.3x In & 6.3x In cases MUST show THERMAL
  const multipleOfIn = fuseRatingA > 0 ? (faultCurrentA / fuseRatingA) : 1;
  if (process.env.NODE_ENV !== 'production' && (Math.abs(multipleOfIn - 5.3) < 0.2 || Math.abs(multipleOfIn - 6.3) < 0.2)) {
    console.assert(!isSubCycleLimiting, `[Regime Guard] ${multipleOfIn.toFixed(1)}x In fault case MUST display THERMAL MELTING regime.`);
  }

  // Notch Glow Color from Single Thermal Truth (elementTempC)
  const notchColor = getNotchBlackbodyColor(elementTempC, fuseType);

  // Type badge styling
  const typeBadgeColors = {
    gG: 'bg-emerald-950/80 text-emerald-300 border-emerald-800/60',
    aM: 'bg-amber-950/80 text-amber-300 border-amber-800/60',
    aR: 'bg-purple-950/80 text-purple-300 border-purple-800/60',
    gS: 'bg-cyan-950/80 text-cyan-300 border-cyan-800/60'
  };

  return (
    <div 
      style={{ minWidth: `${Math.max(240, bodyWidth)}px` }}
      className={`relative px-4 py-3 rounded-2xl border transition-all duration-300 shadow-2xl ${
        isExploded
          ? 'bg-[#220a0a] border-red-600 shadow-red-900/80 ring-2 ring-red-500/80 animate-pulse'
          : isBlown 
          ? 'bg-[#181116] border-red-500/80 shadow-red-950/60 ring-2 ring-emerald-500/40' 
          : isArcing 
          ? 'bg-[#26170d] border-amber-400 shadow-amber-500/60 ring-2 ring-amber-400/70 animate-pulse' 
          : 'bg-[#12151E] border-[#1E2538] hover:border-[#5B8DEF]/60'
      }`}
    >
      <Handle 
        type="target" 
        position={Position.Left} 
        isConnectable={isConnectable} 
        className="!w-3.5 !h-6 !rounded-sm !bg-amber-600 !border-2 !border-slate-400" 
      />

      {/* Header Info: NH Size + Rating + Type + X-Ray Toggle */}
      <div className="flex items-center justify-between gap-2 mb-2">
        <div className="flex items-center gap-1.5">
          <div className={`w-2.5 h-2.5 rounded-full ${
            isExploded 
              ? 'bg-red-500 animate-ping' 
              : isBlown 
              ? 'bg-red-400' 
              : isArcing 
              ? 'bg-amber-400 animate-pulse' 
              : 'bg-emerald-400'
          }`} />
          {/* Official IEC 60617 Fuse Symbol (S00419): rectangle with continuous conductor line through center */}
          <svg viewBox="0 0 30 14" className="w-7 h-3.5 shrink-0" fill="none" stroke={isExploded || isBlown ? '#EF4444' : '#38BDF8'} strokeWidth="1.6" aria-label="IEC 60617 Fuse Symbol">
            <line x1="1" y1="7" x2="7" y2="7" />
            <rect x="7" y="2" width="16" height="10" rx="1" />
            {!(isBlown || isExploded) && <line x1="7" y1="7" x2="23" y2="7" />}
            <line x1="23" y1="7" x2="29" y2="7" />
          </svg>
          <span className="text-sm font-bold tracking-wider text-slate-100 uppercase font-mono">
            NH{nhSize} • {fuseType}
          </span>
        </div>

        <div className="flex items-center gap-1">
          {/* View Mode Toggle Chip: X-Ray / IEC 60617 / Solid */}
          <button
            type="button"
            onClick={cycleViewMode}
            className={`px-2 py-0.5 rounded text-sm font-mono font-bold border transition-all cursor-pointer flex items-center gap-1 ${
              isXray
                ? 'bg-cyan-950 text-cyan-300 border-cyan-700/80'
                : isIecSchematic
                ? 'bg-blue-950 text-blue-300 border-blue-700/80'
                : 'bg-[#080A0F] text-slate-400 border-[#1E2538]'
            }`}
            title="Cycle View: X-Ray Cutaway -> IEC 60617 Schematic -> Solid Ceramic"
          >
            {isXray ? <Eye className="w-3 h-3 text-cyan-400" /> : isIecSchematic ? <Shield className="w-3 h-3 text-blue-400" /> : <EyeOff className="w-3 h-3 text-slate-500" />}
            <span>{isXray ? 'X-Ray' : isIecSchematic ? 'IEC 60617' : 'Solid'}</span>
          </button>

          <span className={`text-xs font-mono px-1.5 py-0.5 rounded font-bold border ${
            typeBadgeColors[fuseType] || typeBadgeColors.gG
          }`}>
            {fuseRatingA}A
          </span>

          {/* Single Thermal Truth Badge */}
          <span className={`text-xs font-mono px-1.5 py-0.5 rounded border font-bold ${
            elementTempC >= 900 
              ? 'text-yellow-300 bg-red-950 border-red-700 animate-pulse' 
              : elementTempC >= 400
              ? 'text-amber-300 bg-amber-950/80 border-amber-700'
              : 'text-slate-300 bg-[#080A0F] border-[#1E2538]'
          }`}>
            ≈{elementTempC}°C
          </span>
        </div>
      </div>

      {/* Hardware Cutaway — Pure Apparatus View (no duplicate regime banner) */}

      {/* CARTRIDGE CUTAWAY & ELEMENT GRAPHIC — HIGH-DETAIL NH DIN HRC FUSE */}
      <div 
        style={{ height: `${Math.round(128 * Math.min(1.25, Math.max(0.95, bladeScale)))}px` }}
        className="relative my-2 p-1.5 flex items-center justify-center bg-[#070A11] rounded-xl border border-[#1E273B] overflow-hidden shadow-inner"
      >
        {/* Explosion overlay if voltage exceeded */}
        {isExploded && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: [0.9, 1, 0.85], scale: [1, 1.1, 1] }}
            transition={{ repeat: Infinity, duration: 0.3 }}
            className="absolute inset-0 bg-linear-to-r from-red-600/60 via-orange-600/70 to-red-700/60 flex items-center justify-center z-30 pointer-events-none"
          >
            <div className="flex items-center gap-1 text-white font-black text-xs uppercase tracking-widest drop-shadow-[0_0_8px_rgba(0,0,0,1)]">
              <Flame className="w-5 h-5 text-yellow-300 animate-bounce" />
              <span>EXPLODED (ARC RESTRIKE)</span>
            </div>
          </motion.div>
        )}

        {/* In-Cartridge Quench Sparks Overlay */}
        <AnimatePresence>
          {isArcing && (
            <motion.div 
              initial={{ opacity: 0, scale: 0.6 }}
              animate={{ 
                opacity: [0.8, 1, 0.9], 
                scale: [0.95, 1.15, 1.05],
                filter: ['brightness(1)', 'brightness(1.9)', 'brightness(1.3)']
              }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-linear-to-r from-amber-500/35 via-yellow-400/50 to-orange-500/35 flex items-center justify-center z-20 pointer-events-none"
            >
              <Zap className="w-10 h-10 text-yellow-200 drop-shadow-[0_0_12px_rgba(251,191,36,0.9)] animate-pulse" />
            </motion.div>
          )}
        </AnimatePresence>

        <svg viewBox="0 0 280 96" className="w-full h-full select-none">
          <defs>
            <linearGradient id="nhBladeGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#E2E8F0" />
              <stop offset="50%" stopColor="#94A3B8" />
              <stop offset="100%" stopColor="#475569" />
            </linearGradient>
            <linearGradient id="nhBrassCap" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#FBBF24" />
              <stop offset="50%" stopColor="#D97706" />
              <stop offset="100%" stopColor="#92400E" />
            </linearGradient>
            <linearGradient id="nhCeramic" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#334155" />
              <stop offset="50%" stopColor="#1E293B" />
              <stop offset="100%" stopColor="#0F172A" />
            </linearGradient>
          </defs>

          {/* Left & Right Silver-Plated Copper Knife-Blade Contacts (DIN 43620) */}
          <path d="M 8 39 L 44 39 L 44 57 L 8 57 L 4 53 L 4 43 Z" fill="url(#nhBladeGrad)" stroke="#CBD5E1" strokeWidth="1" />
          <path d="M 236 39 L 272 39 L 276 43 L 276 53 L 272 57 L 236 57 Z" fill="url(#nhBladeGrad)" stroke="#CBD5E1" strokeWidth="1" />

          {!isIecSchematic && (
            <>
              {/* Bolted Brass/Bronze End-Cap Ferrules */}
              <rect x="44" y="20" width="16" height="56" rx="3" fill="url(#nhBrassCap)" stroke="#FDE68A" strokeWidth="1" />
              <rect x="220" y="20" width="16" height="56" rx="3" fill="url(#nhBrassCap)" stroke="#FDE68A" strokeWidth="1" />
              {/* Hex Retaining Screws on End-Caps */}
              <circle cx="52" cy="28" r="2.6" fill="#0F172A" stroke="#FDE68A" strokeWidth="0.8" />
              <circle cx="52" cy="68" r="2.6" fill="#0F172A" stroke="#FDE68A" strokeWidth="0.8" />
              <circle cx="228" cy="28" r="2.6" fill="#0F172A" stroke="#FDE68A" strokeWidth="0.8" />
              <circle cx="228" cy="68" r="2.6" fill="#0F172A" stroke="#FDE68A" strokeWidth="0.8" />
            </>
          )}

          {isIecSchematic ? (
            /* Pure IEC 60617 Standard Fuse Schematic Symbol (S00419) */
            <g>
              <rect
                x="68"
                y="22"
                width="144"
                height="48"
                rx="3"
                fill="#0B111E"
                stroke={isExploded || isBlown ? '#EF4444' : '#38BDF8'}
                strokeWidth="3"
              />
              {!(isBlown || isExploded) ? (
                <line x1="44" y1="46" x2="236" y2="46" stroke={isArcing ? '#FACC15' : '#38BDF8'} strokeWidth="3.2" />
              ) : (
                <>
                  <line x1="44" y1="46" x2="112" y2="46" stroke="#EF4444" strokeWidth="3.2" />
                  <line x1="168" y1="46" x2="236" y2="46" stroke="#EF4444" strokeWidth="3.2" />
                </>
              )}
              <text x="140" y="86" textAnchor="middle" fill="#94A3B8" fontSize="13" fontFamily="IBM Plex Mono, monospace" fontWeight="bold">
                IEC 60617 S00419 • F1 ({fuseRatingA}A {fuseType})
              </text>
            </g>
          ) : (
          <>
          {/* Steatite Ceramic Cartridge Body (Solid vs X-Ray Cutaway) */}
          <rect 
            x="60" 
            y="14" 
            width="160" 
            height="68" 
            rx="6" 
            fill={isXray ? (isExploded ? '#3A1010' : '#090F1D') : (isExploded ? '#3A1010' : 'url(#nhCeramic)')} 
            stroke={isExploded ? '#EF4444' : isXray ? '#38BDF8' : '#475569'} 
            strokeWidth={isXray ? '2' : '2'} 
            strokeDasharray={isXray ? '6 3' : 'none'}
          />

          {/* Solid Ceramic Label Plate */}
          {!isXray && (
            <g>
              <rect x="84" y="28" width="112" height="40" rx="3" fill="#0F172A" stroke="#475569" strokeWidth="1" />
              <text x="140" y="45" textAnchor="middle" fill="#E2E8F0" fontSize="13" fontFamily="IBM Plex Mono, monospace" fontWeight="bold">
                NH{nhSize} {fuseType} • {fuseRatingA}A
              </text>
              <text x="140" y="60" textAnchor="middle" fill="#94A3B8" fontSize="13" fontFamily="IBM Plex Mono, monospace">
                IEC 60269 • {fuseVoltageRatingV}V
              </text>
            </g>
          )}

          {/* Quartz Silica Sand (SiO2) Arc-Quenching Granules inside X-Ray Cutaway */}
          {isXray && (
            <g opacity="0.5">
              {[72, 86, 100, 114, 128, 142, 156, 170, 184, 198, 210].map((sx, idx) => (
                <g key={sx}>
                  <circle cx={sx} cy={idx % 2 === 0 ? 24 : 29} r="1.4" fill="#94A3B8" />
                  <circle cx={sx + 4} cy={idx % 2 === 0 ? 68 : 73} r="1.4" fill="#94A3B8" />
                  <circle cx={sx - 2} cy={idx % 2 === 0 ? 36 : 60} r="1.1" fill="#64748B" />
                </g>
              ))}
            </g>
          )}

          {/* PURE SILVER (Ag) NOTCHED FUSE ELEMENT + M-EFFECT + ARC/FULGURITE */}
          {isXray && (isExploded ? (
            <g>
              <path d="M 60 48 L 96 48" stroke="#EF4444" strokeWidth="5" strokeLinecap="round" />
              <path d="M 184 48 L 220 48" stroke="#EF4444" strokeWidth="5" strokeLinecap="round" />
              <motion.path 
                d="M 96 48 L 114 64 L 132 32 L 150 64 L 168 32 L 184 48" 
                fill="none" 
                stroke="#FACC15" 
                strokeWidth="4.5" 
                strokeLinecap="round"
                strokeLinejoin="round"
                animate={{
                  d: [
                    "M 96 48 L 114 64 L 132 32 L 150 64 L 168 32 L 184 48",
                    "M 96 48 L 116 30 L 134 66 L 152 30 L 170 62 L 184 48"
                  ]
                }}
                transition={{ repeat: Infinity, duration: 0.12 }}
              />
            </g>
          ) : isBlown ? (
            /* Cleared Link: 3 Melted Notch Gaps + Fulgurite Glass Tubes (SiO2 + Ag) */
            <g>
              <path d="M 60 48 L 92 48" stroke="#64748B" strokeWidth="4.5" strokeLinecap="round" />
              <path d="M 110 48 L 131 48" stroke="#64748B" strokeWidth="4.5" strokeLinecap="round" />
              <path d="M 149 48 L 170 48" stroke="#64748B" strokeWidth="4.5" strokeLinecap="round" />
              <path d="M 188 48 L 220 48" stroke="#64748B" strokeWidth="4.5" strokeLinecap="round" />

              {[101, 140, 179].map((cx) => (
                <g key={cx}>
                  <ellipse cx={cx} cy="48" rx="9" ry="7" fill="#38BDF8" opacity="0.28" stroke="#60A5FA" strokeWidth="1.3" />
                  <circle cx={cx} cy="48" r="3.5" fill="#93C5FD" opacity="0.9" />
                </g>
              ))}

              <text x="140" y="75" textAnchor="middle" fill="#EF4444" fontSize="12" fontFamily="IBM Plex Mono, monospace" fontWeight="bold">
                0A RMS — QUENCHED IN FULGURITE
              </text>
            </g>
          ) : isArcing ? (
            /* 3-Notch Series Plasma Arcs inside Quartz Sand */
            <g>
              <path d="M 60 48 L 92 48" stroke={notchColor} strokeWidth="4.5" />
              <path d="M 110 48 L 131 48" stroke={notchColor} strokeWidth="4.5" />
              <path d="M 149 48 L 170 48" stroke={notchColor} strokeWidth="4.5" />
              <path d="M 188 48 L 220 48" stroke={notchColor} strokeWidth="4.5" />

              {[101, 140, 179].map((cx, i) => (
                <g key={cx}>
                  <motion.circle
                    cx={cx} cy="48" r="10" fill="none" stroke="#F59E0B" strokeWidth="2"
                    animate={{ r: [5, 14, 5], opacity: [0.85, 0.2, 0.85] }}
                    transition={{ repeat: Infinity, duration: 0.2, delay: i * 0.05 }}
                  />
                  <motion.circle
                    cx={cx} cy="48" r="6" fill="#FEF08A"
                    animate={{ r: [4, 9, 4], opacity: [0.75, 1, 0.75] }}
                    transition={{ repeat: Infinity, duration: 0.14, delay: i * 0.04 }}
                  />
                </g>
              ))}
            </g>
          ) : (
            /* INTACT SILVER ELEMENT WITH 3 REDUCED NOTCHES + M-EFFECT TIN DIFFUSION DOT */
            <g>
              <path 
                d="M 60 48 L 92 48 M 110 48 L 131 48 M 149 48 L 170 48 M 188 48 L 220 48" 
                stroke="#CBD5E1" 
                strokeWidth="5.5" 
                strokeLinecap="round" 
              />

              {/* M-Effect Tin/Solder Eutectic Ball on Center Notch (diffuses at >=200°C) */}
              <motion.ellipse
                cx="140"
                cy="41"
                rx={elementTempC >= 200 ? 7.5 : 4.5}
                ry={elementTempC >= 200 ? 3.8 : 2.8}
                fill={elementTempC >= 200 ? '#F59E0B' : '#38BDF8'}
                opacity="0.9"
                animate={isSimulating ? { rx: [4.5, 8.5, 4.5], opacity: [0.65, 1, 0.65] } : {}}
                transition={{ repeat: Infinity, duration: 0.5 }}
              />

              {/* 3 Reduced Cross-Section Notches with Blackbody Radiation Glow */}
              <g style={{ filter: elementTempC > 220 ? `drop-shadow(0 0 8px ${notchColor})` : 'none' }}>
                {[101, 140, 179].map((cx, i) => (
                  <g key={cx}>
                    <path d={`M ${cx - 9} 48 L ${cx + 9} 48`} stroke={notchColor} strokeWidth="2.8" />
                    <motion.circle
                      cx={cx} cy="48" r={isSimulating ? 4.2 : 2.8} fill={notchColor}
                      animate={isSimulating ? { r: [3, 5.5, 3], opacity: [0.75, 1, 0.75] } : {}}
                      transition={{ repeat: Infinity, duration: 0.4, delay: i * 0.1 }}
                    />
                  </g>
                ))}
              </g>
            </g>
          ))}

          {/* Spring-Loaded Mechanical Striker / Blown Indicator Pin */}
          <rect
            x="198"
            y={isBlown || isExploded ? 4 : 10}
            width="12"
            height={isBlown || isExploded ? 10 : 4}
            rx="1.5"
            fill={isBlown || isExploded ? '#EF4444' : '#64748B'}
          />
          </>
          )}
        </svg>
      </div>

      {/* Live Status & Action Button Footer */}
      <div className="flex items-center justify-between text-xs pt-1">
        <div>
          {isExploded ? (
            <span className="text-red-400 font-bold flex items-center gap-1 text-sm animate-pulse">
              <Skull className="w-3.5 h-3.5 text-red-500" /> FAIL: RESTRIKE EXPLOSION
            </span>
          ) : isBlown ? (
            <span className="text-emerald-400 font-bold flex items-center gap-1 text-sm">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> LINK OPEN — CLEARED
            </span>
          ) : isArcing ? (
            <span className="text-amber-400 font-bold flex items-center gap-1 text-sm animate-pulse">
              <Zap className="w-3.5 h-3.5" /> ARCING (3-Notch Quench)
            </span>
          ) : isSimulating ? (
            <span className="text-amber-400 font-bold flex items-center gap-1 text-sm">
              <Flame className="w-3.5 h-3.5 text-amber-500 animate-bounce" />
              {isSubCycleLimiting ? 'CURRENT LIMITING' : `THERMAL MELTING @ ${faultCurrentA}A RMS`}
            </span>
          ) : (
            <span className="text-emerald-400 font-semibold flex items-center gap-1 text-sm">
              <CheckCircle2 className="w-3.5 h-3.5" /> ARMED — ribbon cold @25°C
            </span>
          )}
        </div>

        {(isBlown || isExploded) && (
          <button
            onClick={resetCircuit}
            className="flex items-center gap-1 px-2.5 py-1 text-sm font-bold bg-red-950 hover:bg-red-900 text-red-100 rounded-lg border border-red-700/60 cursor-pointer shadow-md active:scale-95 transition-all"
            title="Replace blown fuse cartridge"
          >
            <RotateCcw className="w-3 h-3" /> Replace Link
          </button>
        )}
      </div>

      <Handle 
        type="source" 
        position={Position.Right} 
        isConnectable={isConnectable} 
        className="!w-3.5 !h-6 !rounded-sm !bg-amber-600 !border-2 !border-slate-400" 
      />
    </div>
  );
}

