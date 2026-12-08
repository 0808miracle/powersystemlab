/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import {
  Flame,
  ShieldCheck,
  ShieldAlert,
  Clock,
  Maximize2,
  TrendingUp,
  FileText,
  HelpCircle,
  AlertTriangle,
  CheckCircle2,
  Info,
  Layers,
  Sparkles,
  Zap,
  HardHat,
  Glasses,
  Eye,
  Shirt,
  Footprints,
  AlertOctagon,
  Ear,
  ArrowRight,
  Shield
} from 'lucide-react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ReferenceLine,
  ReferenceDot,
  Area,
  AreaChart
} from 'recharts';
import { useArcFlashStore } from '../../store/useArcFlashStore.js';
import { calculateArcFlash } from '../../core/physics/arcflash.js';
import ExportReportButton from '../ui/ExportReportButton.jsx';

export default function ArcFlashRightPanel() {
  const {
    voltageV,
    boltedFaultKa,
    clearingTimeSec,
    gapMm,
    workingDistanceMm,
    config,
    grounding,
    activeTab,
    setActiveTab,
    setClearingTimeSec,
    getArcFlashResult,
    getEnergyVsTimeData,
    getEnergyVsDistanceData
  } = useArcFlashStore();

  const result = getArcFlashResult();
  const timeData = getEnergyVsTimeData();
  const distData = getEnergyVsDistanceData();

  // Fast Relay Demo Calculations (0.3s vs 0.6s)
  const calc03s = calculateArcFlash({
    voltageV,
    boltedFaultKa,
    clearingTimeSec: 0.30,
    gapMm,
    workingDistanceMm,
    config,
    grounding
  });

  const calc06s = calculateArcFlash({
    voltageV,
    boltedFaultKa,
    clearingTimeSec: 0.60,
    gapMm,
    workingDistanceMm,
    config,
    grounding
  });

  const getArcFlashReportData = () => {
    return {
      labId: 'Arc_Flash_IEEE1584_Lab',
      labTitle: 'Arc Flash Hazard Analysis & NFPA 70E Safety Report',
      standard: 'IEEE 1584-2018 / NFPA 70E (Standard for Electrical Safety in the Workplace)',
      isSelectivityLab: false,
      faultCurrentA: boltedFaultKa * 1000,
      systemParams: [
        { label: 'System Voltage', value: `${voltageV} V (${config === 'box' ? 'VCB Enclosure' : 'Open Air'})` },
        { label: 'Bolted Fault Current', value: `${boltedFaultKa} kA (Arc: ${result.arcingCurrentKa} kA)` },
        { label: 'Clearing Time (t)', value: `${clearingTimeSec} s (${(clearingTimeSec * 1000).toFixed(0)} ms)` },
        { label: 'Working Distance (D)', value: `${workingDistanceMm} mm (${(workingDistanceMm/25.4).toFixed(1)}")` }
      ],
      devices: [
        {
          device: `Busbar (Gap ${gapMm}mm, ${config})`,
          rating: `Incident Energy = ${result.incidentEnergyCal} cal/cm²`,
          faultCurrent: `${boltedFaultKa} kA`,
          tripTime: `${clearingTimeSec} s`,
          result: result.isDangerous ? 'DANGER (>40 cal/cm²)' : `PPE CAT ${result.ppeCategory} (${result.ppeRatingMinCal} cal/cm²)`
        }
      ],
      engineeringNotes: [
        `• IEEE 1584-2018 Incident Energy: Calculated at ${result.incidentEnergyCal} cal/cm² at ${workingDistanceMm}mm working distance.`,
        `• Arc Flash Boundary (AFB): ${result.boundaryDistMm} mm (${result.boundaryDistInches} in) at 1.2 cal/cm² onset of 2nd degree burn threshold.`,
        `• NFPA 70E Compliance: ${result.isDangerous ? 'NO ENERGIZED WORK PERMITTED (Hazard exceeds 40 cal/cm²).' : `Mandatory PPE Category ${result.ppeCategory} (${result.ppeSummary}).`}`
      ]
    };
  };

  return (
    <div className="h-full flex flex-col bg-[#0b0e17] text-slate-200 border-l border-[#1E2538] select-none overflow-hidden">
      
      {/* 1. TOP INDUSTRIAL SAFETY WARNING BANNER */}
      {result.isDangerous ? (
        <div className="px-4 py-3 bg-red-600 border-b-2 border-red-400 text-white flex items-center justify-between text-xs font-black tracking-wide animate-pulse shadow-lg shadow-red-950/80">
          <div className="flex items-center gap-2">
            <AlertOctagon className="w-5 h-5 text-white shrink-0 animate-bounce" />
            <span className="uppercase text-xs sm:text-sm">
              DANGER: &gt;40 cal/cm2. NFPA 70E prohibits energized work. De-energize required.
            </span>
          </div>
          <span className="text-[10px] font-mono px-2 py-0.5 rounded font-black bg-black/60 border border-white shrink-0">
            NFPA 70E
          </span>
        </div>
      ) : (
        <div className={`px-3 py-2 border-b flex items-center justify-between text-xs transition-colors ${
          result.incidentEnergyCal > 8.0
            ? 'bg-red-950/70 border-red-500/70 text-red-200'
            : result.incidentEnergyCal >= 1.2
            ? 'bg-yellow-950/80 border-yellow-600/70 text-yellow-200'
            : 'bg-emerald-950/80 border-emerald-600/70 text-emerald-200'
        }`}>
          <div className="flex items-center gap-2">
            {result.incidentEnergyCal > 8.0 ? (
              <AlertOctagon className="w-4 h-4 text-red-400 shrink-0 animate-pulse" />
            ) : result.incidentEnergyCal >= 1.2 ? (
              <AlertTriangle className="w-4 h-4 text-yellow-400 shrink-0" />
            ) : (
              <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
            )}
            <span className="font-extrabold uppercase tracking-wide text-[10.5px]">
              {result.incidentEnergyCal > 8.0
                ? 'SAFETY WARNING: HIGH ARC FLASH HAZARD (PPE CAT 3-4)'
                : result.incidentEnergyCal >= 1.2
                ? 'SAFETY WARNING: ARC FLASH & SHOCK HAZARD - PPE REQUIRED'
                : 'SAFETY STATUS: LOW ENERGY HAZARD (< 1.2 CAL/CM²)'}
            </span>
          </div>
          <span className="text-[9.5px] font-mono px-2 py-0.5 rounded font-black bg-black/50 border border-current">
            NFPA 70E
          </span>
        </div>
      )}

      {/* 2. Top Header & Big Incident Energy KPI (Recessed Instrument Console) */}
      <div className="p-3.5 border-b border-[#1E2538] space-y-2.5 bg-[#060910]">
        <div className="flex items-center justify-between">
          <span className="text-xs font-black tracking-wider uppercase text-slate-400 flex items-center gap-1.5">
            <Flame className="w-4 h-4 text-amber-400" />
            <span>IEEE 1584 Calculations</span>
          </span>
          <span 
            className="text-[10px] px-2 py-0.5 rounded font-black font-mono border"
            style={{ color: result.energyColor, borderColor: result.energyColor, backgroundColor: `${result.energyColor}15` }}
          >
            {result.energyThresholdLabel}
          </span>
        </div>

        {/* Big Key Numbers Grid with Exact Threshold Colors: <1.2 Green, 1.2-8 Yellow, >8 Red */}
        <div className="grid grid-cols-2 gap-2">
          {/* KPI 1: Incident Energy (Big Number with strict color rules) */}
          <div className="p-3 rounded-2xl bg-[#0F1422] border border-[#1E273D] space-y-1 relative overflow-hidden">
            <div className="flex justify-between items-center text-[10px] text-slate-400">
              <span className="font-bold">Incident Energy (E):</span>
              <span className="font-mono text-[9px] text-slate-500">@ {workingDistanceMm}mm</span>
            </div>
            
            {/* BIG NUMBER */}
            <div className="text-3xl font-black font-mono tracking-tight flex items-baseline gap-1" style={{ color: result.energyColor }}>
              <span>{result.incidentEnergyCal}</span>
              <span className="text-xs font-bold text-slate-400">cal/cm²</span>
            </div>

            {/* Threshold Guide Badge */}
            <div className="flex items-center justify-between text-[9.5px] font-mono pt-1">
              <span className="text-slate-400">= {result.incidentEnergyJ} J/cm²</span>
              <span 
                className="text-[9px] font-black px-1.5 py-0.2 rounded"
                style={{ color: result.energyColor, backgroundColor: `${result.energyColor}20` }}
              >
                {result.incidentEnergyCal < 1.2 ? 'ðŸŸ¢ Safe' : result.incidentEnergyCal <= 8.0 ? 'ðŸŸ¡ Moderate' : 'ðŸ”´ High'}
              </span>
            </div>
          </div>

          {/* KPI 2: Arc Flash Boundary */}
          <div className="p-3 rounded-2xl bg-[#0F1422] border border-[#1E273D] space-y-1">
            <div className="flex justify-between items-center text-[10px] text-slate-400">
              <span className="font-bold">Arc Flash Boundary:</span>
              <span className="font-mono text-[9px] text-amber-400 font-bold">1.2 cal/cm²</span>
            </div>
            <div className="text-3xl font-black font-mono text-amber-300 tracking-tight flex items-baseline gap-1">
              <span>{result.boundaryDistMm}</span>
              <span className="text-xs font-bold text-slate-400">mm</span>
            </div>
            <div className="flex justify-between items-center text-[9.5px] text-slate-400 font-mono pt-1">
              <span>= {result.boundaryDistInches}"</span>
              <span className="text-amber-400 font-bold">({result.boundaryDistFeet} ft)</span>
            </div>
          </div>
        </div>

        {/* Color Legend Quick Strip (<1.2 Green | 1.2-8 Yellow | >8 Red) */}
        <div className="grid grid-cols-3 gap-1 text-[9px] font-mono text-center">
          <div className={`py-1 px-1 rounded border transition-all ${
            result.incidentEnergyCal < 1.2
              ? 'bg-emerald-950/90 text-emerald-300 border-emerald-500 font-black shadow-sm'
              : 'bg-[#0D121D] text-slate-500 border-[#1E2538]'
          }`}>
            &lt; 1.2 cal (Green)
          </div>
          <div className={`py-1 px-1 rounded border transition-all ${
            result.incidentEnergyCal >= 1.2 && result.incidentEnergyCal <= 8.0
              ? 'bg-yellow-950/90 text-yellow-300 border-yellow-500 font-black shadow-sm'
              : 'bg-[#0D121D] text-slate-500 border-[#1E2538]'
          }`}>
            1.2 â€“ 8 cal (Yellow)
          </div>
          <div className={`py-1 px-1 rounded border transition-all ${
            result.incidentEnergyCal > 8.0
              ? 'bg-red-950/90 text-red-300 border-red-500 font-black shadow-sm'
              : 'bg-[#0D121D] text-slate-500 border-[#1E2538]'
          }`}>
            &gt; 8.0 cal (Red)
          </div>
        </div>
      </div>

      {/* 3. Navigation Tabs */}
      <div className="flex border-b border-[#1E2538] bg-[#070A11] px-2 pt-1 gap-1 text-[10px] overflow-x-auto scrollbar-none">
        <button
          type="button"
          onClick={() => setActiveTab('learn_relay')}
          className={`flex items-center gap-1.5 px-3 py-2 border-b-2 font-bold cursor-pointer whitespace-nowrap transition-all ${
            activeTab === 'learn_relay'
              ? 'border-amber-400 text-amber-300 bg-[#121826]'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <Sparkles className="w-3.5 h-3.5 text-amber-400" />
          <span>Learn: Fast Relay</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('ppe_icons')}
          className={`flex items-center gap-1.5 px-3 py-2 border-b-2 font-bold cursor-pointer whitespace-nowrap transition-all ${
            activeTab === 'ppe_icons'
              ? 'border-emerald-400 text-emerald-300 bg-[#121826]'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <Shield className="w-3.5 h-3.5 text-emerald-400" />
          <span>PPE Icons &amp; Gear</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('energy_time')}
          className={`flex items-center gap-1.5 px-3 py-2 border-b-2 font-bold cursor-pointer whitespace-nowrap transition-all ${
            activeTab === 'energy_time'
              ? 'border-cyan-400 text-cyan-300 bg-[#121826]'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <TrendingUp className="w-3.5 h-3.5" />
          <span>Energy vs Time (t)</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('energy_dist')}
          className={`flex items-center gap-1.5 px-3 py-2 border-b-2 font-bold cursor-pointer whitespace-nowrap transition-all ${
            activeTab === 'energy_dist'
              ? 'border-purple-400 text-purple-300 bg-[#121826]'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <Maximize2 className="w-3.5 h-3.5" />
          <span>Energy vs Distance (D)</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('ppe_label')}
          className={`flex items-center gap-1.5 px-3 py-2 border-b-2 font-bold cursor-pointer whitespace-nowrap transition-all ${
            activeTab === 'ppe_label'
              ? 'border-rose-400 text-rose-300 bg-[#121826]'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <FileText className="w-3.5 h-3.5" />
          <span>NFPA 70E Label</span>
        </button>
      </div>

      {/* 4. Tab Content Area */}
      <div className="flex-1 p-4 overflow-y-auto space-y-4">
        
        {/* ========================================================================= */}
        {/* TAB 1: LEARN WHY FAST RELAYS MATTER (0.3s vs 0.6s) */}
        {/* ========================================================================= */}
        {activeTab === 'learn_relay' && (
          <div className="space-y-3.5">
            {/* Core Principle Headline Banner */}
            <div className="p-3.5 rounded-2xl bg-linear-to-br from-amber-500/20 via-[#121829] to-red-500/20 border-2 border-amber-500/60 shadow-xl space-y-2">
              <div className="flex items-center gap-2 text-amber-300 font-black text-xs uppercase tracking-wide">
                <Sparkles className="w-4 h-4 text-amber-400 animate-spin" style={{ animationDuration: '4s' }} />
                <span>Core Safety Principle:</span>
              </div>
              <p className="text-sm font-black text-white leading-snug">
                "If clearing time goes from 0.3s to 0.6s, energy doubles from 4 to 8 cal â€” PPE goes from Cat 2 to Cat 4. That's why fast relay matters."
              </p>
              <p className="text-[11px] text-slate-300 leading-relaxed">
                Incident energy is directly proportional to time (<strong className="text-amber-300">E âˆ t</strong>). A slow clearing protection relay turns a routine maintenance task into a deadly blast hazard.
              </p>
            </div>

            {/* Interactive Side-by-Side Comparison (0.3s vs 0.6s) */}
            <div className="p-3.5 rounded-2xl bg-[#090C13] border border-[#1E2538] space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-black text-slate-200 flex items-center gap-1.5">
                  <Clock className="w-4 h-4 text-cyan-400" />
                  <span>Interactive Speed Comparison:</span>
                </span>
                <span className="text-[10px] text-slate-400 font-mono">Live Demo</span>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                {/* 0.3s Fast Relay Card */}
                <div className={`p-3 rounded-xl border text-left cursor-pointer transition-all ${
                  Math.abs(clearingTimeSec - 0.30) < 0.02
                    ? 'bg-yellow-950/60 border-yellow-400 ring-2 ring-yellow-400/40 shadow-lg'
                    : 'bg-[#101522] border-[#222E46] hover:border-yellow-500/50'
                }`}
                onClick={() => setClearingTimeSec(0.30)}
                >
                  <div className="flex justify-between items-center pb-1">
                    <span className="font-black text-xs text-yellow-300 flex items-center gap-1">
                      <Zap className="w-3.5 h-3.5 text-yellow-400" />
                      <span>0.30s (Fast Relay)</span>
                    </span>
                    <span className="text-[9px] font-mono px-1.5 py-0.2 rounded bg-yellow-400/20 text-yellow-300 font-bold">
                      {calc03s.incidentEnergyCal} cal
                    </span>
                  </div>
                  
                  <div className="text-lg font-black font-mono text-yellow-400">
                    {calc03s.incidentEnergyCal} <span className="text-xs font-normal text-slate-400">cal/cm²</span>
                  </div>
                  <div className="text-[10px] text-yellow-200 font-bold mt-1">
                    PPE Category 2
                  </div>
                  <div className="text-[9px] text-slate-400 mt-1 leading-tight">
                    Standard face shield, balaclava &amp; 8 cal suit. Manageable and standard.
                  </div>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setClearingTimeSec(0.30);
                    }}
                    className="mt-2 w-full py-1.5 rounded-lg bg-yellow-500/20 hover:bg-yellow-500/30 text-yellow-300 font-bold text-[10px] border border-yellow-500/40 cursor-pointer"
                  >
                    Apply 0.30s Setting
                  </button>
                </div>

                {/* 0.6s Slow Relay Card */}
                <div className={`p-3 rounded-xl border text-left cursor-pointer transition-all ${
                  Math.abs(clearingTimeSec - 0.60) < 0.02
                    ? 'bg-red-950/60 border-red-500 ring-2 ring-red-500/40 shadow-lg'
                    : 'bg-[#101522] border-[#222E46] hover:border-red-500/50'
                }`}
                onClick={() => setClearingTimeSec(0.60)}
                >
                  <div className="flex justify-between items-center pb-1">
                    <span className="font-black text-xs text-red-300 flex items-center gap-1">
                      <AlertTriangle className="w-3.5 h-3.5 text-red-400" />
                      <span>0.60s (Slow Relay)</span>
                    </span>
                    <span className="text-[9px] font-mono px-1.5 py-0.2 rounded bg-red-500/20 text-red-300 font-bold">
                      {calc06s.incidentEnergyCal} cal
                    </span>
                  </div>

                  <div className="text-lg font-black font-mono text-red-500">
                    {calc06s.incidentEnergyCal} <span className="text-xs font-normal text-slate-400">cal/cm²</span>
                  </div>
                  <div className="text-[10px] text-red-300 font-bold mt-1">
                    {calc06s.incidentEnergyCal > 8.0 ? 'PPE Category 3/4 (High)' : 'PPE Category 2'}
                  </div>
                  <div className="text-[9px] text-slate-400 mt-1 leading-tight">
                    <strong className="text-red-400">2x Thermal Energy!</strong> Requires bulky 40 cal bomb suit or enters dangerous zone.
                  </div>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setClearingTimeSec(0.60);
                    }}
                    className="mt-2 w-full py-1.5 rounded-lg bg-red-500/20 hover:bg-red-500/30 text-red-300 font-bold text-[10px] border border-red-500/40 cursor-pointer"
                  >
                    Apply 0.60s Setting
                  </button>
                </div>
              </div>
            </div>

            {/* Why Upgrading Relays Matters */}
            <div className="p-3.5 rounded-2xl bg-[#090C13] border border-[#1E2538] space-y-2 text-[10.5px]">
              <span className="font-bold text-slate-300 flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                <span>Engineering Takeaways:</span>
              </span>
              <ul className="space-y-1.5 text-slate-300 list-disc list-inside">
                <li><strong className="text-amber-300">Instantaneous Relay Pickups (ANSI 50):</strong> Eliminating intentional time delays at high fault currents cuts arcing time below 0.1s.</li>
                <li><strong className="text-cyan-300">Optical Arc Flash Relays:</strong> Using point light sensors or fiber optic loops trips breakers in 2â€“4ms, slashing incident energy to &lt; 1.2 cal/cm².</li>
                <li><strong className="text-purple-300">Maintenance Switches (ARMS):</strong> Enable instantaneous trip curves during energized work to guarantee PPE Category 1 protection.</li>
              </ul>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* TAB 2: PPE ICONS & REQUIRED EQUIPMENT CHECKLIST */}
        {/* ========================================================================= */}
        {activeTab === 'ppe_icons' && (
          <div className="space-y-3">
            <div className="flex justify-between items-center text-xs">
              <span className="font-bold text-slate-300 flex items-center gap-1.5">
                <Shield className="w-4 h-4 text-emerald-400" />
                <span>Required NFPA 70E PPE Ensemble:</span>
              </span>
              <span 
                className="text-[10px] px-2 py-0.5 rounded font-black font-mono border"
                style={{ color: result.ppeColor, borderColor: result.ppeColor, backgroundColor: `${result.ppeColor}15` }}
              >
                {result.ppeRiskLevel}
              </span>
            </div>

            {/* Grid of Visual PPE Icons */}
            <div className="space-y-2">
              {result.ppeItems.map((item) => (
                <div 
                  key={item.id}
                  className="p-2.5 rounded-xl bg-[#0F1422] border border-[#1E273D] flex items-center justify-between gap-3 hover:border-slate-600 transition-colors"
                >
                  <div className="flex items-center gap-2.5">
                    <div className="p-2 rounded-xl bg-[#172033] border border-[#263553] text-amber-300 shrink-0">
                      {item.icon === 'hard_hat' ? (
                        <HardHat className="w-4 h-4 text-amber-400" />
                      ) : item.icon === 'glasses' ? (
                        <Glasses className="w-4 h-4 text-cyan-400" />
                      ) : item.icon === 'shield' ? (
                        <Shield className="w-4 h-4 text-emerald-400" />
                      ) : item.icon === 'suit' ? (
                        <Shirt className="w-4 h-4 text-purple-400" />
                      ) : item.icon === 'gloves' ? (
                        <Zap className="w-4 h-4 text-yellow-400" />
                      ) : item.icon === 'hearing' ? (
                        <Ear className="w-4 h-4 text-rose-400" />
                      ) : (
                        <Footprints className="w-4 h-4 text-amber-400" />
                      )}
                    </div>
                    <div>
                      <div className="text-xs font-bold text-white flex items-center gap-1.5">
                        <span>{item.name}</span>
                        {item.required && (
                          <span className="text-[8.5px] px-1 py-0.2 rounded bg-emerald-500/20 text-emerald-300 font-bold border border-emerald-500/30">
                            Required
                          </span>
                        )}
                      </div>
                      <div className="text-[9.5px] text-slate-400 font-mono">
                        Standard: {item.standard}
                      </div>
                    </div>
                  </div>

                  <span className="text-[9.5px] font-black font-mono px-2 py-1 rounded bg-[#172033] text-slate-200 border border-[#263553] shrink-0">
                    {item.level}
                  </span>
                </div>
              ))}
            </div>

            {/* Summary Box */}
            <div className="p-3 rounded-2xl bg-[#090C13] border border-[#1E2538] text-[10.5px] space-y-1 text-slate-300">
              <span className="font-bold text-amber-300">NFPA 70E Protocol:</span>
              <p className="text-slate-400 leading-relaxed text-[10px]">
                {result.ppeSummary}
              </p>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* TAB 3: LIVE ENERGY VS CLEARING TIME CHART */}
        {/* ========================================================================= */}
        {activeTab === 'energy_time' && (
          <div className="space-y-3">
            <div className="flex justify-between items-center text-xs">
              <span className="font-bold text-slate-300 flex items-center gap-1.5">
                <TrendingUp className="w-3.5 h-3.5 text-amber-400" />
                <span>Incident Energy vs. Clearing Time (t):</span>
              </span>
              <span className="text-[10px] text-slate-400 font-mono">
                Current t = <strong className="text-cyan-300">{clearingTimeSec.toFixed(2)}s</strong>
              </span>
            </div>

            {/* Recharts Curve */}
            <div className="h-56 w-full p-2 rounded-2xl bg-[#090C13] border border-[#1E2538]">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={timeData} margin={{ top: 10, right: 15, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="energyTimeGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#F59E0B" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="#F59E0B" stopOpacity={0.0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1A2234" />
                  <XAxis 
                    dataKey="clearingTime" 
                    tick={{ fill: '#64748B', fontSize: 9 }} 
                    unit="s"
                  />
                  <YAxis 
                    tick={{ fill: '#64748B', fontSize: 9 }} 
                    unit=" cal"
                  />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#0B0F19', borderColor: '#232E47', borderRadius: '8px', fontSize: '10px' }}
                    formatter={(val) => [`${val} cal/cm²`, 'Incident Energy']}
                    labelFormatter={(label) => `Clearing Time: ${label}s (${(label * 1000).toFixed(0)}ms)`}
                  />
                  {/* Category Threshold Reference Lines */}
                  <ReferenceLine y={1.2} stroke="#10B981" strokeDasharray="3 3" label={{ value: '1.2 cal (AFB)', fill: '#10B981', fontSize: 8, position: 'insideTopRight' }} />
                  <ReferenceLine y={4.0} stroke="#EAB308" strokeDasharray="2 2" label={{ value: 'Cat 1 (4 cal)', fill: '#EAB308', fontSize: 8, position: 'insideTopRight' }} />
                  <ReferenceLine y={8.0} stroke="#F59E0B" strokeDasharray="2 2" label={{ value: 'Cat 2 (8 cal)', fill: '#F59E0B', fontSize: 8, position: 'insideTopRight' }} />
                  <ReferenceLine y={25.0} stroke="#F97316" strokeDasharray="2 2" label={{ value: 'Cat 3 (25 cal)', fill: '#F97316', fontSize: 8, position: 'insideTopRight' }} />
                  <ReferenceLine y={40.0} stroke="#EF4444" strokeDasharray="3 3" label={{ value: 'Cat 4 / Danger (40 cal)', fill: '#EF4444', fontSize: 8, position: 'insideTopRight' }} />
                  
                  <Area 
                    type="monotone" 
                    dataKey="incidentEnergyCal" 
                    stroke="#F59E0B" 
                    strokeWidth={2.5} 
                    fillOpacity={1} 
                    fill="url(#energyTimeGrad)" 
                  />
                  
                  {/* Operating Point Marker */}
                  <ReferenceDot 
                    x={clearingTimeSec} 
                    y={result.incidentEnergyCal} 
                    r={6} 
                    fill={result.energyColor} 
                    stroke="#FFF" 
                    strokeWidth={2}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>

            <div className="p-3 rounded-2xl bg-[#090C13] border border-[#1E2538] text-[10.5px] space-y-1.5 text-slate-300">
              <span className="font-bold text-amber-300 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Linear Energy Scaling with Clearing Time:</span>
              </span>
              <p className="text-slate-400 leading-relaxed">
                Because incident energy is directly proportional to arcing duration ($E \propto t$), upgrading protection relays or reducing instantaneous pickup delay drastically cuts incident energy from lethal levels (&gt;40 cal) down to Category 1 or 2!
              </p>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* TAB 4: ENERGY VS DISTANCE DECAY */}
        {/* ========================================================================= */}
        {activeTab === 'energy_dist' && (
          <div className="space-y-3">
            <div className="flex justify-between items-center text-xs">
              <span className="font-bold text-slate-300 flex items-center gap-1.5">
                <Maximize2 className="w-3.5 h-3.5 text-purple-400" />
                <span>Energy vs. Working Distance (D):</span>
              </span>
              <span className="text-[10px] text-purple-300 font-mono">
                D = {workingDistanceMm} mm
              </span>
            </div>

            <div className="h-56 w-full p-2 rounded-2xl bg-[#090C13] border border-[#1E2538]">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={distData} margin={{ top: 10, right: 15, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="energyDistGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#A855F7" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="#A855F7" stopOpacity={0.0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1A2234" />
                  <XAxis 
                    dataKey="distanceMm" 
                    tick={{ fill: '#64748B', fontSize: 9 }} 
                    unit="mm"
                  />
                  <YAxis 
                    tick={{ fill: '#64748B', fontSize: 9 }} 
                    unit=" cal"
                  />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#0B0F19', borderColor: '#232E47', borderRadius: '8px', fontSize: '10px' }}
                    formatter={(val) => [`${val} cal/cm²`, 'Incident Energy']}
                    labelFormatter={(label) => `Distance: ${label} mm (${(label/25.4).toFixed(1)}")`}
                  />
                  <ReferenceLine y={1.2} stroke="#10B981" strokeDasharray="3 3" label={{ value: '1.2 cal (AFB Limit)', fill: '#10B981', fontSize: 8, position: 'insideTopRight' }} />
                  <Area 
                    type="monotone" 
                    dataKey="incidentEnergyCal" 
                    stroke="#A855F7" 
                    strokeWidth={2.5} 
                    fillOpacity={1} 
                    fill="url(#energyDistGrad)" 
                  />
                  <ReferenceDot 
                    x={workingDistanceMm} 
                    y={result.incidentEnergyCal} 
                    r={6} 
                    fill={result.energyColor} 
                    stroke="#FFF" 
                    strokeWidth={2}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>

            <div className="p-3 rounded-2xl bg-[#090C13] border border-[#1E2538] text-[10.5px] space-y-1.5 text-slate-300">
              <span className="font-bold text-purple-300 flex items-center gap-1.5">
                <Maximize2 className="w-3.5 h-3.5" />
                <span>Distance Exponent $1/D^x$:</span>
              </span>
              <p className="text-slate-400 leading-relaxed">
                In an enclosed switchgear box, thermal energy is focused forward with an exponent of $x = 1.473$ (compared to $x = 2.000$ in open air inverse square law). Moving from 18" (450mm) to 24" (610mm) significantly reduces energy exposure.
              </p>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* TAB 5: NFPA 70E WARNING / DANGER LABEL */}
        {/* ========================================================================= */}
        {activeTab === 'ppe_label' && (
          <div className="space-y-3">
            {/* Export Report Action */}
            <div className="flex items-center justify-between gap-2 p-2.5 rounded-2xl bg-[#0a0d14] border border-[#1E2538] shadow-md">
              <div>
                <span className="text-[11px] font-bold text-slate-200 block font-mono">
                  1-Page IEEE 1584 Report
                </span>
                <span className="text-[9.5px] text-slate-400 font-sans">
                  Export incident energy, AFB &amp; NFPA 70E PPE audit
                </span>
              </div>
              <ExportReportButton onGetReportData={getArcFlashReportData} className="w-auto shrink-0" />
            </div>

            <div className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
              <FileText className="w-3.5 h-3.5 text-cyan-400" />
              <span>ANSI Z535 / NFPA 70E Arc Flash Equipment Label:</span>
            </div>

            {/* Generated Industrial Arc Flash Label */}
            <div className="rounded-2xl border-4 border-black bg-white text-black p-3 space-y-2 shadow-2xl font-sans select-text">
              {/* Top Danger / Warning Header */}
              <div className={`p-2 rounded-lg text-center font-black text-sm tracking-wider uppercase text-white flex items-center justify-center gap-2 ${
                result.isDangerous ? 'bg-[#DC2626]' : 'bg-[#D97706]'
              }`}>
                <AlertTriangle className="w-5 h-5 text-white" />
                <span>{result.isDangerous ? 'DANGER' : 'WARNING'}</span>
              </div>
              <div className="text-center font-extrabold text-[11px] uppercase tracking-wide text-slate-900 border-b-2 border-black pb-1">
                ARC FLASH &amp; SHOCK HAZARD APPROPRIATE PPE REQUIRED
              </div>

              {/* Label Content Grid */}
              <div className="grid grid-cols-2 gap-2 text-[10px] leading-tight pt-1">
                <div className="space-y-1 border-r border-slate-300 pr-2">
                  <div className="font-black text-slate-900 uppercase text-[9.5px]">ARC FLASH HAZARD:</div>
                  <div>Incident Energy: <strong className="text-black font-black" style={{ color: result.energyColor === '#10B981' ? '#047857' : result.energyColor === '#EAB308' ? '#B45309' : '#DC2626' }}>{result.incidentEnergyCal} cal/cm²</strong></div>
                  <div>Working Distance: <strong className="text-black">{result.workingDistanceMm} mm ({(result.workingDistanceMm / 25.4).toFixed(1)}")</strong></div>
                  <div>Arc Flash Boundary: <strong className="text-black">{result.boundaryDistMm} mm ({result.boundaryDistInches}")</strong></div>
                  <div>PPE Category: <strong className="text-black">{result.isDangerous ? 'NO ENERGIZED WORK' : `Cat ${result.ppeCategory}`}</strong></div>
                  <div>Min Arc Rating: <strong className="text-black">{result.ppeRatingMinCal} cal/cm²</strong></div>
                </div>

                <div className="space-y-1 pl-1">
                  <div className="font-black text-slate-900 uppercase text-[9.5px]">SHOCK HAZARD:</div>
                  <div>Shock Hazard: <strong className="text-black">{voltageV} VAC</strong></div>
                  <div>Limited Approach: <strong className="text-black">1.0 m (42")</strong></div>
                  <div>Restricted Approach: <strong className="text-black">0.3 m (12")</strong></div>
                  <div>Glove Class: <strong className="text-black">{voltageV > 500 ? 'Class 0 (1000V)' : 'Class 00 (500V)'}</strong></div>
                  <div>Config: <strong className="text-black">{config === 'box' ? 'Enclosed Box' : 'Open Air'}</strong></div>
                </div>
              </div>

              {/* Footer Equipment Identifier */}
              <div className="border-t-2 border-black pt-1 flex justify-between items-center text-[8.5px] font-mono text-slate-700">
                <span>IEEE 1584-2018 / NFPA 70E 2024</span>
                <span>PANEL: MCC-BUS-01</span>
                <span>DATE: {new Date().toLocaleDateString()}</span>
              </div>
            </div>

            {/* PPE Checklist */}
            <div className="p-3 rounded-2xl bg-[#090C13] border border-[#1E2538] space-y-2 text-[10.5px]">
              <span className="font-bold text-slate-300 flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                <span>PPE Required by NFPA 70E:</span>
              </span>
              <p className="text-slate-300 leading-relaxed text-[10px]">
                {result.ppeSummary}
              </p>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}

