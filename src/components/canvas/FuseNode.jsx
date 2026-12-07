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

  // X-Ray Cutaway Toggle State (default: true for immediate X-Ray view)
  const [isXray, setIsXray] = useState(true);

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
        className="w-3.5 h-3.5 bg-[#5B8DEF] border-2 border-[#080A0F]" 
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
          <span className="text-xs font-bold tracking-wider text-slate-200 uppercase font-mono">
            NH{nhSize} • {fuseType}
          </span>
        </div>

        <div className="flex items-center gap-1">
          {/* X-Ray Cutaway Toggle Chip */}
          <button
            type="button"
            onClick={() => setIsXray(!isXray)}
            className={`px-1.5 py-0.5 rounded text-[9.5px] font-mono font-bold border transition-all cursor-pointer flex items-center gap-1 ${
              isXray
                ? 'bg-cyan-950 text-cyan-300 border-cyan-700/80'
                : 'bg-[#080A0F] text-slate-400 border-[#1E2538]'
            }`}
            title="Toggle X-Ray Cutaway Cartridge View"
          >
            {isXray ? <Eye className="w-3 h-3 text-cyan-400" /> : <EyeOff className="w-3 h-3 text-slate-500" />}
            <span>{isXray ? 'X-Ray' : 'Solid'}</span>
          </button>

          <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded font-bold border ${
            typeBadgeColors[fuseType] || typeBadgeColors.gG
          }`}>
            {fuseRatingA}A
          </span>

          {/* Single Thermal Truth Badge */}
          <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded border font-bold ${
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

      {/* REGIME BANNER BADGE */}
      <div className={`mb-2 px-2 py-0.5 rounded-md text-[9.5px] font-mono font-extrabold flex items-center justify-between border ${
        isSubCycleLimiting
          ? 'bg-purple-950/80 text-purple-300 border-purple-700/70'
          : 'bg-amber-950/80 text-amber-300 border-amber-700/70'
      }`}>
        <span className="truncate">{regimeLabel}</span>
        <span className="shrink-0 ml-1 opacity-80">{isSubCycleLimiting ? '⚡ <5ms' : '🔥 ≥5ms'}</span>
      </div>

      {/* CARTRIDGE CUTAWAY & ELEMENT GRAPHIC */}
      <div 
        style={{ height: `${Math.round(62 * Math.min(1.4, Math.max(0.9, bladeScale)))}px` }}
        className="relative my-2 py-1 flex items-center justify-center bg-[#07090e] rounded-xl border border-[#1e2538] overflow-hidden shadow-inner"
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

        {/* In-Cartridge Quench Sparks Overlay (Replaces full-screen confetti) */}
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
              className="absolute inset-0 bg-linear-to-r from-amber-500/40 via-yellow-400/60 to-orange-500/40 flex items-center justify-center z-20 pointer-events-none"
            >
              <Zap className="w-8 h-8 text-yellow-200 drop-shadow-[0_0_12px_rgba(251,191,36,0.9)] animate-pulse" />
            </motion.div>
          )}
        </AnimatePresence>

        <svg viewBox="0 0 160 40" className="w-full h-full select-none px-2">
          {/* Left metal terminal contact blade */}
          <line x1="6" y1="20" x2="35" y2="20" stroke="#94A3B8" strokeWidth={4 * bladeScale} strokeLinecap="round" />

          {/* Cartridge Body: X-Ray Cutaway translucent or Ceramic Solid */}
          <rect 
            x="35" 
            y={4 - (bladeScale - 1) * 2} 
            width="90" 
            height={32 + (bladeScale - 1) * 4} 
            rx="6" 
            fill={isXray ? (isExploded ? '#3a1010' : '#0B111E') : (isExploded ? '#3a1010' : '#171E2D')} 
            stroke={isExploded ? '#EF4444' : isXray ? '#38BDF8' : '#334155'} 
            strokeWidth={isXray ? '1.8' : '1.5'} 
            strokeDasharray={isXray ? '4 2' : 'none'}
          />

          {/* Quartz Sand Granular Texture Dots inside Cartridge */}
          {isXray && (
            <g opacity="0.45">
              <circle cx="45" cy="10" r="0.9" fill="#94A3B8" />
              <circle cx="54" cy="28" r="0.9" fill="#94A3B8" />
              <circle cx="68" cy="12" r="0.9" fill="#94A3B8" />
              <circle cx="76" cy="30" r="0.9" fill="#94A3B8" />
              <circle cx="92" cy="10" r="0.9" fill="#94A3B8" />
              <circle cx="106" cy="28" r="0.9" fill="#94A3B8" />
              <circle cx="114" cy="14" r="0.9" fill="#94A3B8" />
            </g>
          )}

          {/* FUSE ELEMENT WIRE STATES */}
          {isExploded ? (
            /* Sustained Violent Arc & Severed Link */
            <g>
              <path d="M 38 20 L 55 20" stroke="#EF4444" strokeWidth="3.5" strokeLinecap="round" />
              <path d="M 105 20 L 122 20" stroke="#EF4444" strokeWidth="3.5" strokeLinecap="round" />
              
              {/* Violent Restrike Arc */}
              <motion.path 
                d="M 55 20 L 65 28 L 75 12 L 85 28 L 95 12 L 105 20" 
                fill="none" 
                stroke="#FACC15" 
                strokeWidth="3.5" 
                strokeLinecap="round"
                strokeLinejoin="round"
                animate={{
                  d: [
                    "M 55 20 L 65 28 L 75 12 L 85 28 L 95 12 L 105 20",
                    "M 55 20 L 66 10 L 76 30 L 86 11 L 96 26 L 105 20"
                  ]
                }}
                transition={{ repeat: Infinity, duration: 0.12 }}
              />
            </g>
          ) : isBlown ? (
            /* Cleanly Cleared / Quenched Link with 3 Melted Notch Gaps & Fulgurite Glass */
            <g>
              {/* Silver Ribbon Segments */}
              <path d="M 38 20 L 54 20" stroke="#64748B" strokeWidth="3" strokeLinecap="round" />
              <path d="M 62 20 L 76 20" stroke="#64748B" strokeWidth="3" strokeLinecap="round" />
              <path d="M 84 20 L 98 20" stroke="#64748B" strokeWidth="3" strokeLinecap="round" />
              <path d="M 106 20 L 122 20" stroke="#64748B" strokeWidth="3" strokeLinecap="round" />

              {/* 3 Quenched Fulgurite Glassy Beads */}
              <circle cx="58" cy="20" r="3.5" fill="#3B82F6" opacity="0.8" />
              <circle cx="80" cy="20" r="3.5" fill="#3B82F6" opacity="0.8" />
              <circle cx="102" cy="20" r="3.5" fill="#3B82F6" opacity="0.8" />

              <text x="80" y="34" textAnchor="middle" fill="#EF4444" fontSize="8" fontFamily="JetBrains Mono" fontWeight="bold">
                0A RMS — CLEARED
              </text>
            </g>
          ) : isArcing ? (
            /* Arcing across the 3 reduced notches */
            <g>
              {/* Silver Ribbon Segments */}
              <path d="M 38 20 L 54 20" stroke={notchColor} strokeWidth="3" />
              <path d="M 62 20 L 76 20" stroke={notchColor} strokeWidth="3" />
              <path d="M 84 20 L 98 20" stroke={notchColor} strokeWidth="3" />
              <path d="M 106 20 L 122 20" stroke={notchColor} strokeWidth="3" />

              {/* 3 Micro Arc Flashes across Gaps */}
              <motion.circle cx="58" cy="20" r="4.5" fill="#FACC15" animate={{ r: [3, 6, 3], opacity: [0.6, 1, 0.6] }} transition={{ repeat: Infinity, duration: 0.16 }} />
              <motion.circle cx="80" cy="20" r="4.5" fill="#FACC15" animate={{ r: [3, 6, 3], opacity: [0.6, 1, 0.6] }} transition={{ repeat: Infinity, duration: 0.16, delay: 0.05 }} />
              <motion.circle cx="102" cy="20" r="4.5" fill="#FACC15" animate={{ r: [3, 6, 3], opacity: [0.6, 1, 0.6] }} transition={{ repeat: Infinity, duration: 0.16, delay: 0.1 }} />
            </g>
          ) : (
            /* INTACT SILVER ELEMENT WITH 3 REDUCED NOTCHES + M-EFFECT DIFFUSION */
            <g>
              {/* Main Silver Ribbon */}
              <path 
                d="M 38 20 L 54 20 M 62 20 L 76 20 M 84 20 L 98 20 M 106 20 L 122 20" 
                stroke="#94A3B8" 
                strokeWidth="3.5" 
                strokeLinecap="round" 
              />

              {/* 3 Reduced Notches with Blackbody Glow Map */}
              <g style={{ filter: elementTempC > 220 ? `drop-shadow(0 0 6px ${notchColor})` : 'none' }}>
                <path d="M 54 20 L 62 20" stroke={notchColor} strokeWidth="1.8" />
                <motion.circle
                  cx="58" cy="20" r={isSimulating ? 2.4 : 1.6} fill={notchColor}
                  animate={isSimulating ? { r: [1.8, 3.2, 1.8], opacity: [0.75, 1, 0.75] } : {}}
                  transition={{ repeat: Infinity, duration: 0.4 }}
                />

                <path d="M 76 20 L 84 20" stroke={notchColor} strokeWidth="1.8" />
                <motion.circle
                  cx="80" cy="20" r={isSimulating ? 2.4 : 1.6} fill={notchColor}
                  animate={isSimulating ? { r: [1.8, 3.2, 1.8], opacity: [0.75, 1, 0.75] } : {}}
                  transition={{ repeat: Infinity, duration: 0.4, delay: 0.1 }}
                />

                <path d="M 98 20 L 106 20" stroke={notchColor} strokeWidth="1.8" />
                <motion.circle
                  cx="102" cy="20" r={isSimulating ? 2.4 : 1.6} fill={notchColor}
                  animate={isSimulating ? { r: [1.8, 3.2, 1.8], opacity: [0.75, 1, 0.75] } : {}}
                  transition={{ repeat: Infinity, duration: 0.4, delay: 0.2 }}
                />
              </g>
            </g>
          )}

          {/* Spring-loaded Striker / Blown Indicator Pin on top of Cartridge */}
          <rect
            x="114"
            y={isBlown || isExploded ? 0 : 3}
            width="6"
            height={isBlown || isExploded ? 5 : 2}
            rx="1"
            fill={isBlown || isExploded ? '#EF4444' : '#475569'}
          />

          {/* Right metal terminal contact blade */}
          <line x1="125" y1="20" x2="154" y2="20" stroke="#94A3B8" strokeWidth={4 * bladeScale} strokeLinecap="round" />
        </svg>
      </div>

      {/* Live Status & Action Button Footer */}
      <div className="flex items-center justify-between text-xs pt-1">
        <div>
          {isExploded ? (
            <span className="text-red-400 font-bold flex items-center gap-1 text-[11px] animate-pulse">
              <Skull className="w-3.5 h-3.5 text-red-500" /> FAIL: RESTRIKE EXPLOSION
            </span>
          ) : isBlown ? (
            <span className="text-emerald-400 font-bold flex items-center gap-1 text-[11px]">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> LINK OPEN — CLEARED
            </span>
          ) : isArcing ? (
            <span className="text-amber-400 font-bold flex items-center gap-1 text-[11px] animate-pulse">
              <Zap className="w-3.5 h-3.5" /> ARCING (3-Notch Quench)
            </span>
          ) : isSimulating ? (
            <span className="text-amber-400 font-bold flex items-center gap-1 text-[11px]">
              <Flame className="w-3.5 h-3.5 text-amber-500 animate-bounce" />
              {isSubCycleLimiting ? 'CURRENT LIMITING' : `THERMAL MELTING @ ${faultCurrentA}A RMS`}
            </span>
          ) : (
            <span className="text-emerald-400 font-semibold flex items-center gap-1 text-[11px]">
              <CheckCircle2 className="w-3.5 h-3.5" /> ARMED — ribbon cold @25°C
            </span>
          )}
        </div>

        {isBlown || isExploded ? (
          <button
            onClick={resetCircuit}
            className="flex items-center gap-1 px-2.5 py-1 text-[11px] font-bold bg-red-950 hover:bg-red-900 text-red-100 rounded-lg border border-red-700/60 cursor-pointer shadow-md active:scale-95 transition-all"
            title="Replace blown fuse cartridge"
          >
            <RotateCcw className="w-3 h-3" /> Replace Link
          </button>
        ) : (
          <button
            onClick={triggerFault}
            disabled={isSimulating}
            className={`px-2.5 py-1 text-[10px] font-bold rounded-lg border cursor-pointer transition-all active:scale-95 ${
              isSimulating 
                ? 'bg-amber-950/60 text-amber-300 border-amber-800/50' 
                : 'bg-[#1E2538] hover:bg-red-950/80 text-slate-300 hover:text-red-300 border-[#2B354F]'
            }`}
          >
            {isSimulating ? 'Heating...' : 'Inject Fault'}
          </button>
        )}
      </div>

      <Handle 
        type="source" 
        position={Position.Right} 
        isConnectable={isConnectable} 
        className="w-3.5 h-3.5 bg-[#5B8DEF] border-2 border-[#080A0F]" 
      />
    </div>
  );
}

