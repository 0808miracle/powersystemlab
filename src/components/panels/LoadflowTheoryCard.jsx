/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { 
  Zap, 
  HelpCircle, 
  BatteryCharging, 
  TrendingDown, 
  ShieldCheck,
  CheckCircle2,
  Lightbulb
} from 'lucide-react';

export default function LoadflowTheoryCard({ 
  currentA = 125, 
  rPu = 0.05, 
  loadMw = 25, 
  loadMvar = 12,
  qCapMvar = 0,
  v2Pu = 0.965
}) {
  return (
    <div className="space-y-4 text-slate-200">
      
      {/* 1. KEY TAKEAWAY HERO QUESTION: Why voltage drops when load increases? */}
      <div className="p-4 rounded-2xl bg-linear-to-br from-indigo-950/90 via-[#0D1222] to-slate-900 border-2 border-indigo-500/50 shadow-xl space-y-3">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-indigo-500/20 border border-indigo-400/50 flex items-center justify-center shrink-0">
            <HelpCircle className="w-5 h-5 text-indigo-400" />
          </div>
          <div>
            <h3 className="text-sm font-black text-white font-mono uppercase tracking-wide">
              Why Voltage Drops When Load Increases?
            </h3>
            <span className="text-[11px] text-amber-400 font-bold font-mono">
              Direct Answer: I Â· R &amp; I Â· X Line Drop
            </span>
          </div>
        </div>

        <div className="p-3 rounded-xl bg-[#070A12] border border-[#1E2538] space-y-2 text-xs leading-relaxed font-sans">
          <p>
            When customers demand more active power (<strong className="text-emerald-400">P</strong>) or inductive reactive power (<strong className="text-purple-400">Q</strong>), the transmission/distribution line must carry a significantly higher <strong>line current (I)</strong>.
          </p>
          
          <div className="p-2.5 rounded-lg bg-[#111728] border border-indigo-900/60 font-mono text-[11px] text-cyan-300 space-y-1">
            <div className="font-bold text-white flex items-center gap-1.5">
              <TrendingDown className="w-3.5 h-3.5 text-rose-400" />
              <span>Voltage Drop Equation:</span>
            </div>
            <div className="text-sm font-black text-amber-300">
              Î”V = Vâ‚ - Vâ‚‚ â‰ˆ I Â· R + I Â· X = (PÂ·R + QÂ·X) / Vâ‚
            </div>
            <div className="text-[10px] text-slate-400 font-sans">
              As I surges from higher MW demand, the I Â· R series resistance drop burns watts as heat, while I Â· X inductive drop collapses voltage magnitude.
            </div>
          </div>
        </div>
      </div>

      {/* 2. KEY TAKEAWAY HERO QUESTION: Why Need Capacitor? */}
      <div className="p-4 rounded-2xl bg-linear-to-br from-purple-950/90 via-[#130E24] to-slate-900 border-2 border-purple-500/50 shadow-xl space-y-3">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-purple-500/20 border border-purple-400/50 flex items-center justify-center shrink-0">
            <BatteryCharging className="w-5 h-5 text-purple-400" />
          </div>
          <div>
            <h3 className="text-sm font-black text-white font-mono uppercase tracking-wide">
              Why Do We Need A Capacitor?
            </h3>
            <span className="text-[11px] text-emerald-400 font-bold font-mono">
              Direct Answer: To Supply Q Locally
            </span>
          </div>
        </div>

        <div className="p-3 rounded-xl bg-[#070A12] border border-[#1E2538] space-y-2 text-xs leading-relaxed font-sans">
          <p>
            Inductive motors, transformers, and industrial loads consume reactive power (Q) to build magnetic fields.
          </p>
          
          <div className="space-y-2 font-mono text-[11px]">
            <div className="p-2.5 rounded-lg bg-[#18112C] border border-purple-800/60 text-slate-200 space-y-1">
              <div className="font-bold text-purple-300 flex items-center gap-1.5">
                <Lightbulb className="w-3.5 h-3.5 text-yellow-400" />
                <span>Without Local Capacitor:</span>
              </div>
              <p className="text-[10px] text-slate-300 font-sans">
                All Q must travel hundreds of km from the central power plant generator through the transmission lines. This causes high line current I, massive IÂ²R heat losses, and severe bus voltage sag.
              </p>
            </div>

            <div className="p-2.5 rounded-lg bg-emerald-950/60 border border-emerald-700/60 text-emerald-200 space-y-1">
              <div className="font-bold text-emerald-300 flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                <span>With Local Shunt Capacitor (Q_cap):</span>
              </div>
              <p className="text-[10px] text-slate-200 font-sans">
                The capacitor supplies the lagging VARs <strong>locally directly at the customer bus</strong> (Q_net = Q_load - Q_cap). The line current drops, reducing line I Â· R losses and boosting receiving voltage Vâ‚‚ back to nominal 1.0 pu.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* 3. EN 50160 Power Quality Standard Summary Box */}
      <div className="p-3.5 rounded-2xl bg-[#090D17] border border-cyan-500/40 space-y-2 text-xs font-mono">
        <div className="flex items-center justify-between">
          <span className="font-black text-cyan-300 flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-cyan-400" />
            <span>EN 50160 European Grid Standard</span>
          </span>
          <span className="text-[10px] px-2 py-0.5 rounded bg-cyan-950 border border-cyan-700 text-cyan-300">
            Â±10% Range
          </span>
        </div>
        <p className="text-[11px] text-slate-300 font-sans leading-relaxed">
          Under standard <strong>EN 50160</strong>, 95% of 10-minute rms voltage measurements must stay within <strong>Un Â± 10% (0.90 pu to 1.10 pu)</strong> during normal operations. Voltages below 0.90 pu trip industrial undervoltage relays and overheat AC induction motors.
        </p>
      </div>

    </div>
  );
}

