import React from 'react';
import { Handle, Position } from '@xyflow/react';
import { motion, AnimatePresence } from 'motion/react';
import { Zap, ShieldAlert, CheckCircle2, RotateCcw, Flame, AlertOctagon, Skull, Shield } from 'lucide-react';
import { useLabStore } from '../../store/useLabStore.js';
import { NH_SIZES } from '../../core/fuse/fusePhysics.js';

export default function FuseNode({ data, isConnectable }) {
  const fuseState = useLabStore((state) => state.fuseState);
  const fuseRatingA = useLabStore((state) => state.fuseRatingA);
  const fuseVoltageRatingV = useLabStore((state) => state.fuseVoltageRatingV);
  const systemVoltageV = useLabStore((state) => state.systemVoltageV);
  const elementTempC = useLabStore((state) => state.elementTempC);
  const fuseType = useLabStore((state) => state.fuseType);
  const nhSize = useLabStore((state) => state.nhSize);
  const resetCircuit = useLabStore((state) => state.resetCircuit);
  const triggerFault = useLabStore((state) => state.triggerFault);
  const isSimulating = useLabStore((state) => state.isSimulating);

  const isBlown = fuseState === 'CLEARED';
  const isArcing = fuseState === 'ARCING';
  const isExploded = fuseState === 'FAILED_EXPLODED';

  // Size scaling derived from NH Size specification
  const nhSpec = NH_SIZES.find((s) => s.id === nhSize) || NH_SIZES[1];
  const bodyWidth = nhSpec.widthPx || 220;
  const bladeScale = nhSpec.bladeScale || 1.0;

  // Type badge styling
  const typeBadgeColors = {
    gG: 'bg-emerald-950/80 text-emerald-300 border-emerald-800/60',
    aM: 'bg-amber-950/80 text-amber-300 border-amber-800/60',
    aR: 'bg-purple-950/80 text-purple-300 border-purple-800/60',
    gS: 'bg-cyan-950/80 text-cyan-300 border-cyan-800/60'
  };

  return (
    <div 
      style={{ minWidth: `${Math.max(220, bodyWidth)}px` }}
      className={`relative px-4 py-3 rounded-2xl border transition-all duration-300 shadow-2xl ${
        isExploded
          ? 'bg-[#220a0a] border-red-600 shadow-red-900/80 ring-2 ring-red-500/80 animate-pulse'
          : isBlown 
          ? 'bg-[#181116] border-red-500/80 shadow-red-950/60 ring-1 ring-red-500/40' 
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

      {/* Header Info: NH Size + Rating + Type */}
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
          <span className="text-xs font-bold tracking-wider text-slate-200 uppercase font-mono">
            NH{nhSize} • {fuseType}
          </span>
        </div>

        <div className="flex items-center gap-1">
          <span className={`text-[11px] font-mono px-2 py-0.5 rounded-md font-bold border ${
            typeBadgeColors[fuseType] || typeBadgeColors.gG
          }`}>
            {fuseRatingA}A / {fuseVoltageRatingV}V
          </span>
          <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded border ${
            elementTempC >= 900 ? 'text-red-400 bg-red-950 border-red-800' : 'text-slate-400 bg-[#080A0F] border-[#1E2538]'
          }`}>
            {elementTempC}°C
          </span>
        </div>
      </div>

      {/* Fuse Element SVG Graphic with Dynamic NH Size Scale */}
      <div 
        style={{ height: `${Math.round(56 * Math.min(1.4, Math.max(0.9, bladeScale)))}px` }}
        className="relative my-2 py-1 flex items-center justify-center bg-[#07090e] rounded-xl border border-[#1e2538] overflow-hidden shadow-inner"
      >
        {/* Explosion overlay if voltage exceeded */}
        {isExploded && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: [0.9, 1, 0.85], scale: [1, 1.1, 1] }}
            transition={{ repeat: Infinity, duration: 0.3 }}
            className="absolute inset-0 bg-gradient-to-r from-red-600/60 via-orange-600/70 to-red-700/60 flex items-center justify-center z-30 pointer-events-none"
          >
            <div className="flex items-center gap-1 text-white font-black text-xs uppercase tracking-widest drop-shadow-[0_0_8px_rgba(0,0,0,1)]">
              <Flame className="w-5 h-5 text-yellow-300 animate-bounce" />
              <span>EXPLODED (ARC RESTRIKE)</span>
            </div>
          </motion.div>
        )}

        {/* Arc Flash & Sparks Overlay during normal Arcing */}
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
              className="absolute inset-0 bg-gradient-to-r from-amber-500/40 via-yellow-400/60 to-orange-500/40 flex items-center justify-center z-20 pointer-events-none"
            >
              <Zap className="w-8 h-8 text-yellow-200 drop-shadow-[0_0_12px_rgba(251,191,36,0.9)] animate-pulse" />
            </motion.div>
          )}
        </AnimatePresence>

        <svg viewBox="0 0 160 36" className="w-full h-full select-none px-2">
          {/* Left metal terminal contact blade */}
          <line x1="8" y1="18" x2="35" y2="18" stroke="#94A3B8" strokeWidth={3.5 * bladeScale} strokeLinecap="round" />

          {/* Ceramic Cartridge Body */}
          <rect 
            x="35" 
            y={4 - (bladeScale - 1) * 2} 
            width="90" 
            height={28 + (bladeScale - 1) * 4} 
            rx="6" 
            fill={isExploded ? '#3a1010' : '#151b28'} 
            stroke={isExploded ? '#EF4444' : '#334155'} 
            strokeWidth="1.5" 
          />
          
          {/* Gripping Lugs on Heavy NH sizes */}
          {bladeScale >= 1.2 && (
            <g>
              <rect x="74" y="2" width="12" height="3" fill="#64748B" rx="1" />
              <rect x="74" y="31" width="12" height="3" fill="#64748B" rx="1" />
            </g>
          )}

          {/* Quartz Sand texture dots inside cartridge */}
          <circle cx="48" cy="12" r="1" fill="#475569" opacity="0.6" />
          <circle cx="58" cy="24" r="1" fill="#475569" opacity="0.6" />
          <circle cx="102" cy="12" r="1" fill="#475569" opacity="0.6" />
          <circle cx="112" cy="24" r="1" fill="#475569" opacity="0.6" />

          {/* FUSE ELEMENT WIRE STATES */}
          {isExploded ? (
            /* Sustained Violent Arc & Severed Link */
            <g>
              <motion.g
                initial={{ x: 0, rotate: 0 }}
                animate={{ x: -8, y: 3, rotate: -25 }}
                style={{ transformOrigin: '38px 18px' }}
              >
                <path d="M 38 18 L 64 18 L 68 13" fill="none" stroke="#EF4444" strokeWidth="3" strokeLinecap="round" />
                <circle cx="68" cy="13" r="3.5" fill="#DC2626" />
              </motion.g>

              <motion.g
                initial={{ x: 0, rotate: 0 }}
                animate={{ x: 8, y: -3, rotate: 25 }}
                style={{ transformOrigin: '122px 18px' }}
              >
                <path d="M 92 23 L 96 18 L 122 18" fill="none" stroke="#EF4444" strokeWidth="3" strokeLinecap="round" />
                <circle cx="92" cy="23" r="3.5" fill="#DC2626" />
              </motion.g>

              {/* Sustained High Voltage Yellow/Orange Zigzag Arc */}
              <motion.path 
                d="M 68 13 L 73 24 L 79 10 L 84 25 L 89 12 L 92 23" 
                fill="none" 
                stroke="#FACC15" 
                strokeWidth="3.5" 
                strokeLinecap="round"
                strokeLinejoin="round"
                animate={{
                  d: [
                    "M 68 13 L 73 24 L 79 10 L 84 25 L 89 12 L 92 23",
                    "M 68 13 L 74 8 L 80 26 L 85 9 L 88 24 L 92 23",
                    "M 68 13 L 72 22 L 78 12 L 83 26 L 89 14 L 92 23"
                  ],
                  stroke: ["#FACC15", "#F97316", "#EF4444", "#FACC15"]
                }}
                transition={{ repeat: Infinity, duration: 0.15 }}
              />
              <circle cx="80" cy="18" r="6" fill="#F59E0B" opacity="0.6" className="animate-ping" />
            </g>
          ) : isBlown ? (
            /* Cleanly Cleared / Quenched Fuse Link */
            <g>
              <motion.g
                initial={{ x: 0, y: 0, rotate: 0 }}
                animate={{ x: -6, y: 2, rotate: -15 }}
                transition={{ type: 'spring', stiffness: 450, damping: 20 }}
                style={{ transformOrigin: '38px 18px' }}
              >
                <path d="M 38 18 L 68 18 L 72 15" fill="none" stroke="#EF4444" strokeWidth="3" strokeLinecap="round" />
                <circle cx="72" cy="15" r="3" fill="#DC2626" />
              </motion.g>

              <motion.g
                initial={{ x: 0, y: 0, rotate: 0 }}
                animate={{ x: 6, y: -2, rotate: 15 }}
                transition={{ type: 'spring', stiffness: 450, damping: 20 }}
                style={{ transformOrigin: '122px 18px' }}
              >
                <path d="M 88 21 L 92 18 L 122 18" fill="none" stroke="#EF4444" strokeWidth="3" strokeLinecap="round" />
                <circle cx="88" cy="21" r="3" fill="#DC2626" />
              </motion.g>

              <circle cx="80" cy="18" r="4.5" fill="#7F1D1D" opacity="0.8" />
              <line x1="77" y1="18" x2="83" y2="18" stroke="#EF4444" strokeWidth="1" strokeDasharray="1 1" />
            </g>
          ) : isArcing ? (
            /* Temporary Arcing: Yellow Zigzag Line */
            <g>
              <path d="M 38 18 L 68 18 L 72 15" fill="none" stroke="#F59E0B" strokeWidth="3" strokeLinecap="round" />
              <path d="M 88 21 L 92 18 L 122 18" fill="none" stroke="#F59E0B" strokeWidth="3" strokeLinecap="round" />
              
              <motion.path 
                d="M 72 15 L 75 22 L 80 11 L 85 24 L 88 21" 
                fill="none" 
                stroke="#FACC15" 
                strokeWidth="3" 
                strokeLinecap="round"
                strokeLinejoin="round"
                animate={{
                  d: [
                    "M 72 15 L 75 22 L 80 11 L 85 24 L 88 21",
                    "M 72 15 L 76 9 L 81 25 L 84 10 L 88 21",
                    "M 72 15 L 75 21 L 79 12 L 85 22 L 88 21"
                  ]
                }}
                transition={{ repeat: Infinity, duration: 0.1 }}
              />
            </g>
          ) : (
            /* Intact Fuse Wire with Silver Notches */
            <g>
              <line 
                x1="38" 
                y1="18" 
                x2="122" 
                y2="18" 
                stroke={fuseType === 'aM' ? '#F59E0B' : fuseType === 'aR' ? '#A855F7' : '#22C55E'} 
                strokeWidth="3" 
                strokeLinecap="round" 
              />
              <circle cx="65" cy="18" r="2" fill="#15803D" />
              <circle cx="80" cy="18" r="2.5" fill="#16A34A" />
              <circle cx="95" cy="18" r="2" fill="#15803D" />
            </g>
          )}

          {/* Right metal terminal contact blade */}
          <line x1="125" y1="18" x2="152" y2="18" stroke="#94A3B8" strokeWidth={3.5 * bladeScale} strokeLinecap="round" />
        </svg>
      </div>

      {/* Live Status & Controls */}
      <div className="flex items-center justify-between text-xs pt-1">
        <div>
          {isExploded ? (
            <span className="text-red-400 font-bold flex items-center gap-1 text-[11px] animate-pulse">
              <Skull className="w-3.5 h-3.5 text-red-500" /> FAIL: RESTRIKE EXPLOSION
            </span>
          ) : isBlown ? (
            <span className="text-red-400 font-bold flex items-center gap-1 text-[11px]">
              <ShieldAlert className="w-3.5 h-3.5" /> FUSE CLEARED
            </span>
          ) : isArcing ? (
            <span className="text-amber-400 font-bold flex items-center gap-1 text-[11px] animate-pulse">
              <Zap className="w-3.5 h-3.5" /> ARCING (Zigzag Arc Active)
            </span>
          ) : (
            <span className="text-emerald-400 font-semibold flex items-center gap-1 text-[11px]">
              <CheckCircle2 className="w-3.5 h-3.5" /> Link Intact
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
