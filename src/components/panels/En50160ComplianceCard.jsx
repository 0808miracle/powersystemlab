/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { 
  ShieldCheck, 
  ShieldAlert, 
  AlertTriangle, 
  CheckCircle2, 
  Activity, 
  Layers,
  HelpCircle,
  TrendingDown
} from 'lucide-react';

export default function En50160ComplianceCard({ 
  bus2VoltagePu = 1.0, 
  bus3VoltagePu = null,
  is3Bus = false 
}) {
  const checkBus2 = {
    v: bus2VoltagePu,
    isCompliant: bus2VoltagePu >= 0.90 && bus2VoltagePu <= 1.10,
    isOptimal: bus2VoltagePu >= 0.95 && bus2VoltagePu <= 1.05,
    devPercent: (bus2VoltagePu - 1.0) * 100
  };

  const checkBus3 = bus3VoltagePu !== null ? {
    v: bus3VoltagePu,
    isCompliant: bus3VoltagePu >= 0.90 && bus3VoltagePu <= 1.10,
    isOptimal: bus3VoltagePu >= 0.95 && bus3VoltagePu <= 1.05,
    devPercent: (bus3VoltagePu - 1.0) * 100
  } : null;

  const allCompliant = checkBus2.isCompliant && (checkBus3 ? checkBus3.isCompliant : true);

  return (
    <div className="space-y-3.5 text-slate-200">
      
      {/* Top Banner Status */}
      <div className={`p-4 rounded-2xl border-2 backdrop-blur-md shadow-xl space-y-2 font-mono ${
        allCompliant 
          ? 'bg-emerald-950/80 border-emerald-500 text-emerald-200' 
          : 'bg-red-950/90 border-red-500 text-red-200 animate-pulse'
      }`}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            {allCompliant ? (
              <ShieldCheck className="w-6 h-6 text-emerald-400" />
            ) : (
              <ShieldAlert className="w-6 h-6 text-red-400" />
            )}
            <div>
              <h3 className="text-base font-black tracking-tight uppercase">
                {allCompliant ? 'EN 50160 COMPLIANT' : 'EN 50160 VOLTAGE VIOLATION'}
              </h3>
              <p className="text-[11px] opacity-90 font-sans">
                Standard Limit: Nominal $U_n \pm 10\%$ (0.90 pu to 1.10 pu)
              </p>
            </div>
          </div>
          <span className="text-xs font-black px-2.5 py-1 rounded-xl bg-black/40 border border-current uppercase">
            {allCompliant ? 'PASS' : 'FAIL'}
          </span>
        </div>

        {/* Live Gauges for Bus 2 (and Bus 3 if 3-Bus) */}
        <div className="pt-2 grid grid-cols-1 md:grid-cols-2 gap-2 text-xs">
          
          {/* Bus 2 Gauge Card */}
          <div className="p-2.5 rounded-xl bg-black/40 border border-current/30 space-y-1">
            <div className="flex justify-between items-center">
              <span className="font-bold text-slate-200">Bus 2 Voltage</span>
              <span className={`font-black text-sm ${checkBus2.isCompliant ? 'text-emerald-400' : 'text-red-400'}`}>
                {checkBus2.v.toFixed(3)} pu
              </span>
            </div>
            <div className="flex justify-between text-[10px] text-slate-300">
              <span>Deviation:</span>
              <span className="font-bold">{checkBus2.devPercent >= 0 ? `+${checkBus2.devPercent.toFixed(1)}%` : `${checkBus2.devPercent.toFixed(1)}%`}</span>
            </div>
            {/* Visual Tolerance Bar */}
            <div className="relative w-full h-3 bg-slate-800 rounded-full overflow-hidden my-1">
              {/* +-10% Safe Zone Marker */}
              <div className="absolute left-[15%] right-[15%] top-0 bottom-0 bg-emerald-500/30 border-x border-emerald-500" />
              {/* Pointer */}
              <div 
                className="absolute top-0 bottom-0 w-2 bg-yellow-400 rounded-full shadow-md"
                style={{ 
                  left: `${Math.max(0, Math.min(100, ((checkBus2.v - 0.80) / 0.40) * 100))}%` 
                }} 
              />
            </div>
            <div className="flex justify-between text-[9px] text-slate-400">
              <span>0.80 pu</span>
              <span className="text-emerald-400 font-bold">0.90 ... 1.10 pu (EN 50160)</span>
              <span>1.20 pu</span>
            </div>
          </div>

          {/* Bus 3 Gauge Card (if active) */}
          {checkBus3 && (
            <div className="p-2.5 rounded-xl bg-black/40 border border-current/30 space-y-1">
              <div className="flex justify-between items-center">
                <span className="font-bold text-slate-200">Bus 3 Voltage</span>
                <span className={`font-black text-sm ${checkBus3.isCompliant ? 'text-emerald-400' : 'text-red-400'}`}>
                  {checkBus3.v.toFixed(3)} pu
                </span>
              </div>
              <div className="flex justify-between text-[10px] text-slate-300">
                <span>Deviation:</span>
                <span className="font-bold">{checkBus3.devPercent >= 0 ? `+${checkBus3.devPercent.toFixed(1)}%` : `${checkBus3.devPercent.toFixed(1)}%`}</span>
              </div>
              {/* Visual Tolerance Bar */}
              <div className="relative w-full h-3 bg-slate-800 rounded-full overflow-hidden my-1">
                <div className="absolute left-[15%] right-[15%] top-0 bottom-0 bg-emerald-500/30 border-x border-emerald-500" />
                <div 
                  className="absolute top-0 bottom-0 w-2 bg-yellow-400 rounded-full shadow-md"
                  style={{ 
                    left: `${Math.max(0, Math.min(100, ((checkBus3.v - 0.80) / 0.40) * 100))}%` 
                  }} 
                />
              </div>
              <div className="flex justify-between text-[9px] text-slate-400">
                <span>0.80 pu</span>
                <span className="text-emerald-400 font-bold">0.90 ... 1.10 pu</span>
                <span>1.20 pu</span>
              </div>
            </div>
          )}

        </div>
      </div>

      {/* Standard Rules Breakdown */}
      <div className="p-3.5 rounded-2xl bg-[#090D17] border border-[#1E2538] space-y-2.5 font-mono text-xs">
        <span className="text-sm font-bold text-cyan-300 block">EN 50160 Voltage Quality Specs</span>
        
        <div className="space-y-1.5 font-sans text-[11px] text-slate-300 leading-relaxed">
          <div className="p-2.5 rounded-xl bg-[#121622] border border-[#1E2538] flex items-start gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
            <div>
              <strong className="text-white font-mono">100% of time: Un +10% / -15%</strong>
              <p className="text-[10px] text-slate-400">All 10-minute average RMS values must not exceed +10% or drop below -15% under normal conditions.</p>
            </div>
          </div>

          <div className="p-2.5 rounded-xl bg-[#121622] border border-[#1E2538] flex items-start gap-2">
            <CheckCircle2 className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
            <div>
              <strong className="text-white font-mono">95% of week: Un ± 10% (0.90 pu - 1.10 pu)</strong>
              <p className="text-[10px] text-slate-400">The statutory continuous envelope for standard LV/MV/HV distribution networks.</p>
            </div>
          </div>

          <div className="p-2.5 rounded-xl bg-[#121622] border border-[#1E2538] flex items-start gap-2">
            <CheckCircle2 className="w-4 h-4 text-purple-400 shrink-0 mt-0.5" />
            <div>
              <strong className="text-white font-mono">Utility Operational Planning Target: ± 5% (0.95 - 1.05 pu)</strong>
              <p className="text-[10px] text-slate-400">Grid operators maintain a tight ±5% cushion to ensure customers furthest down radial feeders never breach ±10%.</p>
            </div>
          </div>
        </div>
      </div>

    </div>
  );
}
