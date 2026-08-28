import React from 'react';
import { useRelayStore } from '../../store/useRelayStore.js';
import { CT_RATIOS, RELAY_CURVES } from '../../core/relay/relayPhysics.js';
import WhyButton from '../ui/WhyButton.jsx';
import LabCompactFooter from '../layout/LabCompactFooter.jsx';
import { 
  Zap, 
  RotateCcw, 
  Activity, 
  Sliders, 
  Sparkles, 
  Flame, 
  ShieldCheck, 
  ShieldAlert, 
  TrendingUp, 
  Layers,
  Clock,
  Cpu,
  Power
} from 'lucide-react';

export default function RelayLeftPanel() {
  const ctRatioId = useRelayStore((s) => s.ctRatioId);
  const setCtRatio = useRelayStore((s) => s.setCtRatio);
  const ctPrimaryA = useRelayStore((s) => s.ctPrimaryA);
  const pickupMultiplier = useRelayStore((s) => s.pickupMultiplier);
  const setPickupMultiplier = useRelayStore((s) => s.setPickupMultiplier);
  const tms = useRelayStore((s) => s.tms);
  const setTms = useRelayStore((s) => s.setTms);
  const curveId = useRelayStore((s) => s.curveId);
  const setCurveId = useRelayStore((s) => s.setCurveId);
  const faultCurrentA = useRelayStore((s) => s.faultCurrentA);
  const setFaultCurrentA = useRelayStore((s) => s.setFaultCurrentA);
  const relayState = useRelayStore((s) => s.relayState);
  const cbState = useRelayStore((s) => s.cbState);
  const psm = useRelayStore((s) => s.psm);
  const tripTimeSec = useRelayStore((s) => s.tripTimeSec);
  const isFaultActive = useRelayStore((s) => s.isFaultActive);
  const isSimulating = useRelayStore((s) => s.isSimulating);
  const countdownRemainingSec = useRelayStore((s) => s.countdownRemainingSec);
  const injectFault = useRelayStore((s) => s.injectFault);
  const resetRelay = useRelayStore((s) => s.resetRelay);
  const toggleBreaker = useRelayStore((s) => s.toggleBreaker);

  const isTripped = relayState === 'TRIPPED';
  const isPickup = relayState === 'PICKUP';
  const pickupPrimaryA = (ctPrimaryA * pickupMultiplier).toFixed(0);
  const pickupSecA = (5 * pickupMultiplier).toFixed(2);
  const currentCurve = RELAY_CURVES[curveId] || RELAY_CURVES.SI;

  const iecCurves = Object.values(RELAY_CURVES).filter((c) => c.type === 'IEC');
  const ieeeCurves = Object.values(RELAY_CURVES).filter((c) => c.type === 'IEEE');

  return (
    <div className="flex flex-col h-full bg-[#0c0f17] border-r border-[#1E2538] overflow-y-auto p-4 space-y-4 select-none text-slate-200">
      {/* Header Banner */}
      <div className="p-3.5 rounded-2xl bg-gradient-to-r from-blue-950/80 via-slate-900 to-indigo-950/80 border border-blue-800/60 shadow-lg flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-xl bg-blue-600/30 text-blue-400 border border-blue-500/40">
            <Cpu className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xs font-black uppercase text-blue-200 tracking-wider flex items-center gap-1.5">
              <span>IDMT Protection Relay</span>
              <span className="text-[9px] px-1.5 py-0.5 rounded bg-blue-900/80 text-blue-300 border border-blue-700">
                ANSI 51
              </span>
            </div>
            <p className="text-[11px] text-slate-400 font-mono">
              Model references methods of IEC 60255 & IEEE C37.112
            </p>
          </div>
        </div>

        {/* Relay Status Chip */}
        <div className={`px-3 py-1.5 rounded-xl text-[11px] font-mono font-black uppercase border shadow-md flex items-center gap-1.5 ${
          isTripped 
            ? 'bg-red-950 text-red-300 border-red-700 animate-pulse' 
            : isPickup 
            ? 'bg-amber-950 text-amber-300 border-amber-700 animate-pulse' 
            : 'bg-emerald-950/80 text-emerald-300 border-emerald-800'
        }`}>
          <div className={`w-2 h-2 rounded-full ${isTripped ? 'bg-red-500 animate-ping' : isPickup ? 'bg-amber-400 animate-ping' : 'bg-emerald-400'}`} />
          <span>{isTripped ? 'TRIPPED (86)' : isPickup ? 'PICKUP TIMING' : 'NORMAL (52a)'}</span>
        </div>
      </div>

      {/* SECTION 1: CT RATIO SELECTOR (100/5, 200/5, 400/5, 800/5) */}
      <div className="p-3.5 rounded-2xl bg-[#121622] border border-[#1E2538] space-y-2.5">
        <div className="flex items-center justify-between text-xs font-mono">
          <span className="text-slate-300 font-bold flex items-center gap-1.5">
            <Layers className="w-4 h-4 text-blue-400" />
            Current Transformer (CT) Ratio
            <WhyButton topic="relayCurve" />
          </span>
          <span className="text-blue-400 font-bold">{ctRatioId} (Ratio = {ctPrimaryA / 5}:1)</span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {CT_RATIOS.map((ct) => (
            <button
              key={ct.id}
              type="button"
              onClick={() => setCtRatio(ct.id)}
              className={`min-h-[48px] py-2 px-2.5 rounded-xl text-xs font-mono font-bold border transition-all cursor-pointer flex flex-col items-center justify-center active:scale-95 ${
                ctRatioId === ct.id
                  ? 'bg-gradient-to-br from-blue-600 to-indigo-700 text-white border-blue-400 shadow-md shadow-blue-950'
                  : 'bg-[#0a0d14] text-slate-400 border-[#1E2538] hover:text-slate-200 hover:border-slate-700'
              }`}
            >
              <span className="text-xs">{ct.id}</span>
              <span className="text-[9px] opacity-75 font-normal">Pri: {ct.primaryA}A</span>
            </button>
          ))}
        </div>
      </div>

      {/* SECTION 2: PICKUP CURRENT Is (0.5 to 2.0x In) */}
      <div className="p-3.5 rounded-2xl bg-[#121622] border border-[#1E2538] space-y-2.5">
        <div className="flex items-center justify-between text-xs font-mono">
          <span className="text-slate-300 font-bold flex items-center gap-1.5">
            <Sliders className="w-4 h-4 text-emerald-400" />
            Pickup Setting (Is / Ipickup)
            <WhyButton topic="relayIs" />
          </span>
          <div className="flex items-center gap-2">
            <span className="text-emerald-400 font-bold text-sm">{pickupMultiplier.toFixed(2)} × In</span>
            <span className="text-[10px] text-slate-400 bg-slate-800 px-1.5 py-0.5 rounded">
              ({pickupPrimaryA}A Pri / {pickupSecA}A Sec)
            </span>
          </div>
        </div>

        <input
          type="range"
          min="0.5"
          max="2.0"
          step="0.05"
          value={pickupMultiplier}
          onChange={(e) => setPickupMultiplier(e.target.value)}
          className="w-full h-2.5 bg-[#0a0d14] rounded-lg appearance-none cursor-pointer accent-emerald-500"
        />

        <div className="flex justify-between text-[10px] font-mono text-slate-500">
          <span>0.50× ({ctPrimaryA * 0.5}A)</span>
          <span>1.00× ({ctPrimaryA * 1.0}A)</span>
          <span>1.50× ({ctPrimaryA * 1.5}A)</span>
          <span>2.00× ({ctPrimaryA * 2.0}A)</span>
        </div>
      </div>

      {/* SECTION 3: TIME DIAL SETTING (TDS / TMS: 0.05 to 1.0) - Large with Value Bubble */}
      <div className="p-4 rounded-2xl bg-gradient-to-b from-[#161a29] to-[#0f121d] border-2 border-purple-500/40 shadow-lg shadow-purple-950/30 space-y-3 relative overflow-hidden">
        <div className="flex items-center justify-between text-xs font-mono">
          <span className="text-purple-200 font-bold flex items-center gap-1.5">
            <Clock className="w-4 h-4 text-purple-400" />
            Time Dial / Multiplier Setting (TDS / TMS)
            <WhyButton topic="relayTms" />
          </span>
          <span className="text-xs px-2 py-0.5 rounded-full bg-purple-900/80 text-purple-200 border border-purple-700 font-bold">
            Live Curve Shift
          </span>
        </div>

        {/* Floating Bubble Indicator Bar */}
        <div className="relative pt-6 pb-2">
          {/* Dynamic Value Bubble pinned above thumb */}
          <div 
            className="absolute top-0 -translate-x-1/2 transition-all duration-75 flex flex-col items-center pointer-events-none z-10"
            style={{ 
              left: `${Math.min(96, Math.max(4, ((tms - 0.05) / 0.95) * 100))}%` 
            }}
          >
            <div className="bg-gradient-to-r from-purple-600 to-indigo-600 text-white text-xs font-extrabold font-mono px-2.5 py-1 rounded-xl shadow-lg shadow-purple-900 border border-purple-300 ring-2 ring-purple-500/50 whitespace-nowrap">
              TDS = {tms.toFixed(2)}
            </div>
            <div className="w-2 h-2 bg-indigo-600 rotate-45 -mt-1 border-r border-b border-purple-300"></div>
          </div>

          {/* Large Slider Track (Touch friendly minimum 48px height zone) */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setTms(Math.max(0.05, tms - 0.05))}
              className="w-10 h-10 shrink-0 rounded-xl bg-[#0a0d14] border border-purple-800/60 text-purple-300 hover:text-white hover:bg-purple-900/40 active:scale-90 font-mono font-black text-base flex items-center justify-center cursor-pointer transition-all shadow-md"
              title="Decrease TDS"
            >
              -
            </button>

            <div className="relative flex-1 flex items-center">
              <input
                type="range"
                min="0.05"
                max="1.00"
                step="0.05"
                value={tms}
                onChange={(e) => setTms(e.target.value)}
                className="w-full h-4 bg-[#080b12] rounded-xl appearance-none cursor-pointer accent-purple-400 border border-purple-800/80 shadow-inner"
              />
            </div>

            <button
              type="button"
              onClick={() => setTms(Math.min(1.00, tms + 0.05))}
              className="w-10 h-10 shrink-0 rounded-xl bg-[#0a0d14] border border-purple-800/60 text-purple-300 hover:text-white hover:bg-purple-900/40 active:scale-90 font-mono font-black text-base flex items-center justify-center cursor-pointer transition-all shadow-md"
              title="Increase TDS"
            >
              +
            </button>
          </div>
        </div>

        {/* Quick Preset Chips for Faster Grading Testing */}
        <div className="grid grid-cols-5 gap-1.5 pt-1">
          {[0.10, 0.20, 0.30, 0.50, 1.00].map((preset) => (
            <button
              key={preset}
              type="button"
              onClick={() => setTms(preset)}
              className={`py-1.5 px-1 rounded-lg text-[10px] font-mono font-bold border transition-all cursor-pointer text-center ${
                Math.abs(tms - preset) < 0.01
                  ? 'bg-purple-600 text-white border-purple-400 shadow-sm'
                  : 'bg-[#0a0d14] text-slate-400 border-[#1E2538] hover:text-purple-300'
              }`}
            >
              {preset.toFixed(2)}
            </button>
          ))}
        </div>
      </div>

      {/* SECTION 4: IDMT CURVE SELECTION CHIPS (IEC & IEEE) */}
      <div className="p-3.5 rounded-2xl bg-[#121622] border border-[#1E2538] space-y-3">
        <div className="flex items-center justify-between text-xs font-mono">
          <span className="text-slate-300 font-bold flex items-center gap-1.5">
            <TrendingUp className="w-4 h-4 text-amber-400" />
            IDMT Curve Characteristic
          </span>
          <span className="text-amber-400 font-bold text-xs">{currentCurve.name}</span>
        </div>

        {/* IEC 60255 Standard Curves (SI, VI, EI, LTI) */}
        <div className="space-y-1.5">
          <span className="text-[10px] font-mono text-slate-400 uppercase tracking-wider block">
            IEC 60255 Curves
          </span>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
            {iecCurves.map((curve) => (
              <button
                key={curve.id}
                type="button"
                onClick={() => setCurveId(curve.id)}
                className={`min-h-[44px] py-2 px-2 rounded-xl text-xs font-mono font-bold border transition-all cursor-pointer flex flex-col items-center justify-center active:scale-95 ${
                  curveId === curve.id
                    ? 'bg-blue-600 text-white border-blue-400 shadow-md shadow-blue-950'
                    : 'bg-[#0a0d14] text-slate-400 border-[#1E2538] hover:text-slate-200'
                }`}
              >
                <span>{curve.id}</span>
                <span className="text-[9px] opacity-75 font-normal">{curve.name.split(' ')[0]}</span>
              </button>
            ))}
          </div>
        </div>

        {/* IEEE C37.112 Curves (IEEE MI, IEEE VI, IEEE EI) */}
        <div className="space-y-1.5 pt-1">
          <span className="text-[10px] font-mono text-slate-400 uppercase tracking-wider block">
            IEEE C37.112 Curves (ANSI 51)
          </span>
          <div className="grid grid-cols-3 gap-1.5">
            {ieeeCurves.map((curve) => (
              <button
                key={curve.id}
                type="button"
                onClick={() => setCurveId(curve.id)}
                className={`min-h-[44px] py-2 px-2 rounded-xl text-xs font-mono font-bold border transition-all cursor-pointer flex flex-col items-center justify-center active:scale-95 ${
                  curveId === curve.id
                    ? 'bg-purple-600 text-white border-purple-400 shadow-md shadow-purple-950'
                    : 'bg-[#0a0d14] text-slate-400 border-[#1E2538] hover:text-slate-200'
                }`}
              >
                <span>{curve.id.replace('IEEE_', '')}</span>
                <span className="text-[9px] opacity-75 font-normal">IEEE {curve.name.split(' ')[1]}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Curve formula badge */}
        <div className="p-2 rounded-xl bg-[#0a0d14] border border-[#1e2538] text-[10px] font-mono text-slate-300">
          <span className="text-slate-500 block">Equation:</span>
          <code className="text-cyan-300 font-bold">{currentCurve.formula}</code>
        </div>
      </div>

      {/* SECTION 5: FAULT CURRENT INJECTION SLIDER (100 - 5000 A) & BUTTON */}
      <div className="p-3.5 rounded-2xl bg-gradient-to-b from-[#141824] to-[#0f121d] border border-blue-500/40 shadow-xl space-y-3">
        <div className="flex items-center justify-between text-xs font-mono">
          <span className="text-slate-200 font-bold flex items-center gap-1.5">
            <Flame className="w-4 h-4 text-orange-400" />
            Prospective Fault Current (Ik)
          </span>
          <span className="text-orange-400 font-extrabold text-sm">{faultCurrentA} A</span>
        </div>

        <input
          type="range"
          min="100"
          max="5000"
          step="50"
          value={faultCurrentA}
          onChange={(e) => setFaultCurrentA(e.target.value)}
          className="w-full h-2.5 bg-[#0a0d14] rounded-lg appearance-none cursor-pointer accent-orange-500"
        />

        {/* Quick Current Presets */}
        <div className="grid grid-cols-4 gap-1.5">
          {[500, 1200, 2500, 4000].map((amps) => (
            <button
              key={amps}
              type="button"
              onClick={() => setFaultCurrentA(amps)}
              className={`py-1 px-1 rounded-lg text-[10px] font-mono font-bold border transition-all cursor-pointer min-h-[36px] ${
                faultCurrentA === amps
                  ? 'bg-orange-500/30 text-orange-300 border-orange-400'
                  : 'bg-[#0a0d14] text-slate-400 border-[#1E2538] hover:text-slate-200'
              }`}
            >
              {amps} A
            </button>
          ))}
        </div>

        {/* Real-time PSM & Operating Time Indicator */}
        <div className="p-2.5 rounded-xl bg-[#090b10] border border-[#1e2538] flex items-center justify-between text-xs font-mono">
          <div>
            <span className="text-[10px] text-slate-400 block">Plug Setting Multiplier:</span>
            <span className={`font-bold ${psm > 1.0 ? 'text-amber-400' : 'text-slate-400'}`}>
              PSM = {psm.toFixed(2)}× {psm > 1.0 ? '(Pickup Exceeded)' : '(Below Pickup)'}
            </span>
          </div>

          <div className="text-right">
            <span className="text-[10px] text-slate-400 block">Calculated Trip Time:</span>
            <span className={`font-bold text-sm ${tripTimeSec ? 'text-cyan-400' : 'text-slate-500'}`}>
              {tripTimeSec ? `${tripTimeSec.toFixed(3)} s` : '∞ (No Trip)'}
            </span>
          </div>
        </div>

        {/* Action Buttons: INJECT FAULT + RESET RELAY */}
        <div className="grid grid-cols-2 gap-2 pt-1">
          <button
            type="button"
            onClick={injectFault}
            disabled={isSimulating}
            className={`min-h-[48px] py-2.5 px-4 rounded-xl text-xs font-mono font-extrabold uppercase border shadow-lg flex items-center justify-center gap-2 cursor-pointer transition-all active:scale-95 ${
              isSimulating
                ? 'bg-amber-600 text-black border-amber-400 animate-pulse'
                : 'bg-gradient-to-r from-orange-500 to-red-600 hover:from-orange-400 hover:to-red-500 text-white border-orange-400 shadow-orange-950/60'
            }`}
          >
            <Zap className="w-4 h-4" />
            <span>{isSimulating ? `TIMING: ${countdownRemainingSec}s` : 'INJECT FAULT'}</span>
          </button>

          <button
            type="button"
            onClick={resetRelay}
            className="min-h-[48px] py-2.5 px-4 rounded-xl text-xs font-mono font-bold border transition-all cursor-pointer flex items-center justify-center gap-2 bg-[#121622] hover:bg-[#1a2030] text-slate-200 border-[#2B354F] active:scale-95"
          >
            <RotateCcw className="w-4 h-4 text-blue-400" />
            <span>Reset Relay</span>
          </button>
        </div>
        <LabCompactFooter />
      </div>
    </div>
  );
}
