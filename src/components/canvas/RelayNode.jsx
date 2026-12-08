import React from 'react';
import { Handle, Position } from '@xyflow/react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Cpu, 
  Zap, 
  RotateCcw, 
  Activity, 
  Flame, 
  ShieldAlert, 
  ShieldCheck, 
  Sliders, 
  Power,
  Clock,
  Layers,
  ArrowRight
} from 'lucide-react';
import { useRelayStore } from '../../store/useRelayStore.js';
import { RELAY_CURVES } from '../../core/relay/relayPhysics.js';

export default function RelayNode({ isConnectable }) {
  const ctRatioId = useRelayStore((s) => s.ctRatioId);
  const ctPrimaryA = useRelayStore((s) => s.ctPrimaryA);
  const ctSecondaryA = useRelayStore((s) => s.ctSecondaryA);
  const ctRatio = useRelayStore((s) => s.ctRatio);
  const pickupMultiplier = useRelayStore((s) => s.pickupMultiplier);
  const tms = useRelayStore((s) => s.tms);
  const curveId = useRelayStore((s) => s.curveId);
  const faultCurrentA = useRelayStore((s) => s.faultCurrentA);
  const relayState = useRelayStore((s) => s.relayState);
  const cbState = useRelayStore((s) => s.cbState);
  const psm = useRelayStore((s) => s.psm);
  const tripTimeSec = useRelayStore((s) => s.tripTimeSec);
  const isFaultActive = useRelayStore((s) => s.isFaultActive);
  const isSimulating = useRelayStore((s) => s.isSimulating);
  const countdownRemainingSec = useRelayStore((s) => s.countdownRemainingSec);
  const discTravelPercent = useRelayStore((s) => s.discTravelPercent);
  const injectFault = useRelayStore((s) => s.injectFault);
  const resetRelay = useRelayStore((s) => s.resetRelay);
  const toggleBreaker = useRelayStore((s) => s.toggleBreaker);

  const isTripped = relayState === 'TRIPPED';
  const isPickup = relayState === 'PICKUP';
  const isCbOpen = cbState === 'OPEN';
  const currentCurve = RELAY_CURVES[curveId] || RELAY_CURVES.SI;

  const primaryCurrent = isFaultActive ? faultCurrentA : isCbOpen ? 0 : Math.round(ctPrimaryA * 0.5);
  const secondaryCurrent = (primaryCurrent / ctRatio).toFixed(2);
  const pickupPrimaryA = Math.round(ctPrimaryA * pickupMultiplier);

  return (
    <div className="relative select-none">
      {/* Target Input Handle (Source Busbar) */}
      <Handle
        type="target"
        position={Position.Left}
        isConnectable={isConnectable}
        className="w-4 h-4 bg-amber-400 border-2 border-[#080A0F] z-30"
      />

      {/* Main Container: Complete Feeder Bay with CT + Numerical Relay + Circuit Breaker */}
      <div className={`w-[400px] sm:w-[440px] rounded-3xl border-2 transition-all duration-300 shadow-2xl p-4 flex flex-col gap-3 relative overflow-hidden backdrop-blur-xl ${
        isTripped 
          ? 'bg-linear-to-b from-[#1f1013] via-[#12151e] to-[#0a0d14] border-red-600 shadow-red-950/80 ring-2 ring-red-500/40' 
          : isFaultActive 
          ? 'bg-linear-to-b from-[#241510] via-[#12151e] to-[#0a0d14] border-amber-500 shadow-amber-950/80 animate-pulse'
          : 'bg-linear-to-b from-[#141824] via-[#10131c] to-[#0a0c12] border-[#2B354F] shadow-black/80'
      }`}>

        {/* Top Bay Header: Substation Feeder Bay Tag */}
        <div className="flex items-center justify-between pb-2 border-b border-[#232B40]">
          <div className="flex items-center gap-2">
            {/* IEC 60617 Toroidal CT + ANSI 50/51 I> Overcurrent Relay Symbol */}
            <div className="px-1.5 py-1.5 rounded-xl bg-blue-950/70 border border-blue-700/50 flex items-center justify-center shrink-0">
              <svg viewBox="0 0 38 22" className="w-9 h-5" fill="none" stroke={isTripped ? '#EF4444' : '#38BDF8'} strokeWidth="1.6" strokeLinecap="round">
                <line x1="2" y1="6" x2="36" y2="6" />
                <ellipse cx="12" cy="6" rx="3" ry="4.5" />
                <line x1="12" y1="10.5" x2="12" y2="15" />
                <line x1="12" y1="15" x2="17" y2="15" />
                <rect x="17" y="10" width="16" height="10" rx="1.5" />
                <text x="25" y="17.5" textAnchor="middle" fill={isTripped ? '#EF4444' : '#38BDF8'} stroke="none" fontSize="7.5" fontWeight="bold" fontFamily="monospace">I&gt;</text>
              </svg>
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-extrabold text-sm text-slate-100 font-mono tracking-tight">
                  SEL-751 / MiCOM P122
                </span>
                <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-blue-950/90 text-blue-300 border border-blue-700/60">
                  ANSI 50/51
                </span>
              </div>
              <span className="text-[10px] text-slate-400 font-mono">
                Feeder Bay #01 • CT {ctRatioId} • TMS {tms.toFixed(2)}
              </span>
            </div>
          </div>

          {/* Breaker & Relay Overall Status */}
          <div className="flex flex-col items-end">
            <span className={`px-2.5 py-0.5 rounded-lg text-[10px] font-bold font-mono uppercase tracking-wider border ${
              isCbOpen 
                ? 'bg-red-950 text-red-300 border-red-700' 
                : 'bg-emerald-950/90 text-emerald-300 border-emerald-700 ring-1 ring-emerald-500/30'
            }`}>
              CB 52: {isCbOpen ? 'TRIPPED OPEN' : 'CLOSED (SERVICE)'}
            </span>
            <span className="text-[9px] font-mono text-slate-400 mt-0.5">
              Trip Relay: {isTripped ? 'ANSI 86 FIRED' : 'ARMED'}
            </span>
          </div>
        </div>

        {/* SECTION 1: NUMERICAL RELAY FRONT FASCIA WITH RETRO BACKLIT LCD DISPLAY */}
        <div className="p-3.5 rounded-2xl bg-[#07090e] border-2 border-[#1E2538] shadow-inner space-y-3 relative overflow-hidden">
          {/* Top Relay Model & Status LEDs */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <div className="w-2.5 h-2.5 rounded-full bg-blue-500 shadow-sm shadow-blue-400" />
              <span className="text-[10px] font-mono font-bold text-slate-300 tracking-wider">
                DIGITAL OVERCURRENT IED
              </span>
            </div>

            {/* Hardware Status LEDs */}
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-1" title="Relay Powered & Healthy">
                <div className="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_6px_#10b981]" />
                <span className="text-[8px] font-mono text-slate-400">RUN</span>
              </div>

              <div className="flex items-center gap-1" title="Current Exceeds Pickup (PSM > 1.0)">
                <div className={`w-2 h-2 rounded-full transition-all ${
                  isPickup || psm > 1.0 
                    ? 'bg-amber-400 shadow-[0_0_8px_#f59e0b] animate-ping' 
                    : 'bg-slate-800'
                }`} />
                <span className="text-[8px] font-mono text-slate-400">PICKUP</span>
              </div>

              <div className="flex items-center gap-1" title="Trip Contact Output Energized">
                <div className={`w-2 h-2 rounded-full transition-all ${
                  isTripped 
                    ? 'bg-red-500 shadow-[0_0_10px_#ef4444] animate-pulse' 
                    : 'bg-slate-800'
                }`} />
                <span className="text-[8px] font-mono text-slate-400">TRIP</span>
              </div>
            </div>
          </div>

          {/* Backlit LCD Screen Matrix Display */}
          <div className="p-3 rounded-xl bg-[#092218] border border-[#124d35] shadow-inner font-mono text-emerald-300 space-y-2 relative overflow-hidden">
            {/* Screen Scanlines Texture */}
            <div className="absolute inset-0 bg-linear-to-b from-transparent via-emerald-950/10 to-transparent pointer-events-none opacity-40" />

            {/* Row 1: Primary & Secondary Current */}
            <div className="flex items-center justify-between text-xs font-bold border-b border-emerald-900/60 pb-1.5">
              <div>
                <span className="text-[9px] text-emerald-500 block font-normal">PHASE CURRENT (I_pri)</span>
                <span className="text-base text-emerald-200 font-extrabold tracking-tight">
                  {primaryCurrent} A <span className="text-[10px] text-emerald-400 font-normal">RMS</span>
                </span>
              </div>

              <div className="text-right">
                <span className="text-[9px] text-emerald-500 block font-normal">SECONDARY (I_sec)</span>
                <span className="text-sm text-emerald-300 font-bold">
                  {secondaryCurrent} A <span className="text-[10px] text-emerald-400 font-normal">/ 5A</span>
                </span>
              </div>
            </div>

            {/* Row 2: PSM Ratio & Curve Setting */}
            <div className="grid grid-cols-2 gap-2 text-xs pt-0.5 border-b border-emerald-900/60 pb-1.5">
              <div>
                <span className="text-[9px] text-emerald-500 block">PLUG MULTIPLIER (PSM)</span>
                <span className={`font-extrabold text-sm ${psm > 1.0 ? 'text-amber-300' : 'text-emerald-300'}`}>
                  {psm.toFixed(2)} Ã— Is
                </span>
              </div>

              <div>
                <span className="text-[9px] text-emerald-500 block">CURVE & TMS</span>
                <span className="text-xs text-emerald-200 font-bold">
                  {curveId} (TMS: {tms.toFixed(2)})
                </span>
              </div>
            </div>

            {/* Row 3: Trip Countdown & Accumulator Disk Travel */}
            <div className="flex items-center justify-between pt-1">
              <div>
                <span className="text-[9px] text-emerald-500 block">TRIP COUNTDOWN</span>
                <span className="text-sm font-extrabold text-white">
                  {isSimulating 
                    ? `${countdownRemainingSec.toFixed(3)} s` 
                    : tripTimeSec 
                    ? `${tripTimeSec.toFixed(3)} s` 
                    : 'STANDBY (PSMâ‰¤1)'}
                </span>
              </div>

              {/* Induction Disk Travel Bar (Accumulator 0 - 100%) */}
              <div className="w-32 text-right">
                <div className="flex justify-between text-[9px] text-emerald-400 mb-0.5">
                  <span>DISC TRAVEL</span>
                  <span>{discTravelPercent.toFixed(0)}%</span>
                </div>
                <div className="w-full h-2 bg-emerald-950 rounded-full overflow-hidden border border-emerald-800">
                  <motion.div
                    className={`h-full ${discTravelPercent >= 100 ? 'bg-red-500' : 'bg-emerald-400'}`}
                    animate={{ width: `${discTravelPercent}%` }}
                    transition={{ duration: 0.05 }}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* SECTION 2: SINGLE-LINE DIAGRAM (CURRENT TRANSFORMER + CIRCUIT BREAKER CONTACTS) */}
        <div className="p-3.5 rounded-2xl bg-[#07090e] border border-[#1E2538] space-y-2.5 relative overflow-hidden">
          <div className="flex items-center justify-between text-[10px] font-mono text-slate-400">
            <span className="text-slate-200 font-bold flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5 text-cyan-400" />
              Single-Line Diagram: CT &amp; Circuit Breaker (52)
            </span>
            <span className={isCbOpen ? 'text-red-400 font-bold' : 'text-emerald-400 font-bold'}>
              {isCbOpen ? 'CIRCUIT ISOLATED' : 'CIRCUIT ENERGIZED'}
            </span>
          </div>

          {/* Visual Feeder Busbar Graphic */}
          <div className="relative h-28 bg-[#0a0d14] rounded-xl border border-[#1e2538] p-3 flex items-center justify-between overflow-hidden">
            {/* Busbar Line (Copper Color) */}
            <div className={`absolute top-1/2 -translate-y-1/2 inset-x-4 h-2 rounded transition-colors ${
              isFaultActive ? 'bg-orange-500 shadow-[0_0_12px_#f97316]' : 'bg-amber-600/80'
            }`} />

            {/* Left: Source Incomer Terminals */}
            <div className="z-10 flex flex-col items-center bg-[#121622] p-1.5 rounded-lg border border-slate-700 text-center shadow-md">
              <span className="text-[8px] font-mono text-slate-400 font-bold">SOURCE</span>
              <div className="w-3 h-3 rounded-full bg-amber-400 mt-1" />
            </div>

            {/* Center-Left: Current Transformer (CT) Symbol & Secondary Leads */}
            <div className="z-10 flex flex-col items-center bg-[#0d111a] px-3 py-1.5 rounded-xl border-2 border-cyan-500/70 shadow-lg text-center">
              <div className="flex items-center gap-1">
                {/* Toroidal CT Core Symbol */}
                <div className="w-6 h-6 rounded-full border-2 border-dashed border-cyan-400 flex items-center justify-center bg-cyan-950/60">
                  <div className="w-2 h-2 rounded-full bg-cyan-300" />
                </div>
                <div className="text-left">
                  <span className="text-[9px] font-bold font-mono text-cyan-300 block">CT {ctRatioId}</span>
                  <span className="text-[8px] font-mono text-slate-400">P1-P2 / S1-S2</span>
                </div>
              </div>
              <div className="text-[8px] text-cyan-400 font-mono mt-0.5">
                I_sec = {secondaryCurrent}A
              </div>
            </div>

            {/* Arc / Fault Flash Graphic when active */}
            <AnimatePresence>
              {isFaultActive && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.5 }}
                  animate={{ opacity: 1, scale: [1, 1.2, 1] }}
                  exit={{ opacity: 0 }}
                  transition={{ repeat: Infinity, duration: 0.3 }}
                  className="absolute inset-0 flex items-center justify-center z-20 pointer-events-none"
                >
                  <div className="w-24 h-12 bg-orange-500/30 rounded-full blur-md" />
                  <Zap className="w-8 h-8 text-yellow-300 animate-bounce drop-shadow-[0_0_10px_rgba(255,255,0,1)]" />
                </motion.div>
              )}
            </AnimatePresence>

            {/* Center-Right: Circuit Breaker 52 Mechanism (Animated Contact Knife Blade) */}
            <div className="z-10 flex flex-col items-center bg-[#0d111a] px-3 py-1.5 rounded-xl border-2 border-purple-500/70 shadow-lg text-center">
              <div className="flex items-center gap-2">
                {/* Breaker Contact Box */}
                <div className="relative w-8 h-8 rounded bg-[#151926] border border-purple-400 flex items-center justify-center overflow-hidden">
                  {/* Stationary Fixed Contact */}
                  <div className="absolute left-1 w-2 h-2 bg-emerald-400 rounded-sm" />
                  {/* Moving Knife Contact (Swings Open on Trip) */}
                  <motion.div
                    animate={{ rotate: isCbOpen ? -45 : 0 }}
                    transition={{ type: 'spring', damping: 15, stiffness: 200 }}
                    className="absolute w-5 h-1.5 bg-amber-400 rounded origin-right right-1"
                  />
                  {/* Right Stationary Terminal */}
                  <div className="absolute right-1 w-2 h-2 bg-emerald-400 rounded-sm" />
                </div>
                <div className="text-left">
                  <span className="text-[9px] font-bold font-mono text-purple-300 block">CB 52</span>
                  <span className={`text-[8px] font-mono font-bold ${isCbOpen ? 'text-red-400' : 'text-emerald-400'}`}>
                    {isCbOpen ? 'OPEN (TRIPPED)' : 'CLOSED (ON)'}
                  </span>
                </div>
              </div>
              <span className="text-[8px] font-mono text-slate-400 mt-0.5">52TC Trip Coil</span>
            </div>

            {/* Right: Load Outgoing Terminals */}
            <div className="z-10 flex flex-col items-center bg-[#121622] p-1.5 rounded-lg border border-slate-700 text-center shadow-md">
              <span className="text-[8px] font-mono text-slate-400 font-bold">LOAD</span>
              <div className={`w-3 h-3 rounded-full mt-1 ${isCbOpen ? 'bg-slate-600' : 'bg-emerald-400'}`} />
            </div>
          </div>
        </div>

        {/* SECTION 3: FRONT ACTION CONTROLS ON RELAY BAY */}
        <div className="grid grid-cols-3 gap-2 pt-0.5">
          {/* Inject Fault Trigger Button */}
          <button
            type="button"
            onClick={injectFault}
            disabled={isSimulating}
            className={`py-2 px-2 rounded-xl text-xs font-bold font-mono border transition-all cursor-pointer min-h-11 flex items-center justify-center gap-1 active:scale-95 ${
              isSimulating
                ? 'bg-amber-600 text-black border-amber-400 animate-pulse'
                : 'bg-linear-to-r from-orange-500 to-red-600 hover:from-orange-400 text-white border-orange-400 shadow-md'
            }`}
          >
            <Zap className="w-3.5 h-3.5" />
            <span>{isSimulating ? 'TIMING...' : 'INJECT'}</span>
          </button>

          {/* Breaker Manual Toggle (Close / Open 52) */}
          <button
            type="button"
            onClick={toggleBreaker}
            className={`py-2 px-2 rounded-xl text-xs font-bold font-mono border transition-all cursor-pointer min-h-11 flex items-center justify-center gap-1 active:scale-95 ${
              isCbOpen
                ? 'bg-emerald-600 hover:bg-emerald-500 text-white border-emerald-400 shadow-md'
                : 'bg-[#121622] hover:bg-[#1a2030] text-slate-300 border-[#2B354F]'
            }`}
          >
            <Power className="w-3.5 h-3.5" />
            <span>{isCbOpen ? 'Close CB 52' : 'Trip CB 52'}</span>
          </button>

          {/* Reset Relay Trip (ANSI 86 Reset) */}
          <button
            type="button"
            onClick={resetRelay}
            className={`py-2 px-2 rounded-xl text-xs font-bold font-mono border transition-all cursor-pointer min-h-11 flex items-center justify-center gap-1 active:scale-95 ${
              isTripped
                ? 'bg-red-600 hover:bg-red-500 text-white border-red-400 shadow-md shadow-red-950 animate-pulse'
                : 'bg-[#121622] hover:bg-[#1a2030] text-slate-300 border-[#2B354F]'
            }`}
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>{isTripped ? 'Reset 86' : 'Reset Relay'}</span>
          </button>
        </div>
      </div>

      {/* Source Output Handle (To Substation Load Busway) */}
      <Handle
        type="source"
        position={Position.Right}
        isConnectable={isConnectable}
        className="w-4 h-4 bg-emerald-400 border-2 border-[#080A0F] z-30"
      />
    </div>
  );
}

