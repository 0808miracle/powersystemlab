/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * 
 * Right Panel for MCB Lab with ScopePro, TCC Curves, Results & Learn tabs
 */

import React, { useState } from 'react';
import { useMcbStore } from '../../store/useMcbStore.js';
import { useLabStore } from '../../store/useLabStore.js';
import McbScopePro from '../charts/McbScopePro.jsx';
import McbTccChart from '../charts/McbTccChart.jsx';
import GlossaryTerm from '../ui/GlossaryTerm.jsx';
import ExportReportButton from '../ui/ExportReportButton.jsx';
import ShareScenarioButton from '../ui/ShareScenarioButton.jsx';
import ShareModal from '../ui/ShareModal.jsx';
import { WhyLink } from '../ui/WhyButton.jsx';
import {
  Activity,
  LineChart,
  FileText,
  BookOpen,
  ShieldCheck,
  AlertTriangle,
  Zap,
  CheckCircle2,
  ShieldAlert,
  Thermometer,
  Clock,
  Flame,
  Cpu,
  Layers,
  Scale,
  Info,
  Magnet,
  ArrowRight,
  Compass,
  Sparkles,
  Share2
} from 'lucide-react';
import { MCB_CURVES, mcbTripTime } from '../../core/mcb/mcbPhysics.js';

export default function McbRightPanel() {
  const activeRightTab = useMcbStore((s) => s.activeRightTab);
  const setActiveRightTab = useMcbStore((s) => s.setActiveRightTab);
  const setMobileNavTab = useLabStore((s) => s.setMobileNavTab);

  const mcbState = useMcbStore((s) => s.mcbState);
  const curve = useMcbStore((s) => s.curve);
  const ratingA = useMcbStore((s) => s.ratingA);
  const icukA = useMcbStore((s) => s.icukA);
  const systemVoltageV = useMcbStore((s) => s.systemVoltageV);
  const faultCurrentA = useMcbStore((s) => s.faultCurrentA);
  const tripMechanism = useMcbStore((s) => s.tripMechanism);
  const tripTimeSec = useMcbStore((s) => s.tripTimeSec);
  const bimetalTempC = useMcbStore((s) => s.bimetalTempC);
  const totalI2t = useMcbStore((s) => s.totalI2t);
  const hasInjectedFault = useMcbStore((s) => s.hasInjectedFault);
  const comparisonMatrix = useMcbStore((s) => s.comparisonMatrix);

  const [shareModalOpen, setShareModalOpen] = useState(false);

  const isTripped = mcbState === 'TRIPPED';
  const multipleOfIn = +(faultCurrentA / ratingA).toFixed(2);
  const curveData = MCB_CURVES.find(c => c.id === curve) || MCB_CURVES[1];
  const magThreshA = curveData.magneticThreshold * ratingA;

  // Icu Breaking capacity check
  const isWithinIcu = faultCurrentA <= (icukA * 1000);

  const getMcbReportData = () => {
    return {
      labId: 'MCB_Miniature_Breaker_Lab',
      labTitle: 'Miniature Circuit Breaker (MCB) Trip Characteristics Report',
      standard: 'IEC 60898-1 / EN 60898 (Domestic & Commercial Breakers)',
      isSelectivityLab: false,
      faultCurrentA: faultCurrentA,
      systemParams: [
        { label: 'System Voltage', value: `${systemVoltageV} V (50 Hz)` },
        { label: 'MCB Characteristic', value: `Type ${curve} (${curveData.name})` },
        { label: 'Prospective Fault', value: `${faultCurrentA} A (${multipleOfIn}x In)` },
        { label: 'Breaking Capacity (Icu)', value: `${icukA} kA` }
      ],
      devices: [
        {
          device: `MCB Type ${curve}${ratingA}`,
          rating: `${ratingA}A Type ${curve} (Mag: ${curveData.magneticThreshold}xIn, Icu=${icukA}kA)`,
          faultCurrent: `${faultCurrentA} A`,
          tripTime: hasInjectedFault && isFinite(tripTimeSec) ? `${(tripTimeSec).toFixed(4)} s (${(tripTimeSec * 1000).toFixed(0)} ms)` : 'Hold (No Trip)',
          result: !isWithinIcu ? 'BURST (Icu Exceeded)' : isTripped ? `TRIPPED (${tripMechanism})` : 'HOLDING (PASS)'
        }
      ],
      engineeringNotes: [
        `• IEC 60898-1 Tripping: Operating under ${tripMechanism || 'Normal'} mode with magnetic instantaneous trip point at ${magThreshA}A (${curveData.magneticThreshold}x In).`,
        `• Breaking Capacity: Rated at ${icukA}kA (Energy Limiting Class 3), prospective short-circuit fault of ${faultCurrentA}A is ${isWithinIcu ? 'within rated limit (SAFE)' : 'EXCEEDS RATED ICU (DANGEROUS)'}.`,
        `• Bimetal Thermal State: Equilibrium element temperature ${bimetalTempC}°C with total I²t let-through energy ${totalI2t.toLocaleString()} A²s.`
      ]
    };
  };

  const tabs = [
    { id: 'waveform', label: 'Waveform', icon: Activity },
    { id: 'tcc', label: 'TCC Curve', icon: LineChart },
    { id: 'results', label: 'Results', icon: FileText },
    { id: 'learn', label: 'Learn', icon: BookOpen }
  ];

  return (
    <div className="flex flex-col h-full bg-[#090C14] border-l border-[#1E2538] overflow-hidden select-none relative">
      {/* Top Tab Switcher */}
      <div className="flex items-center border-b border-[#1E2538] bg-[#060910] p-1.5 gap-1 shrink-0 overflow-x-auto">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeRightTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveRightTab(tab.id)}
              className={`flex-1 flex items-center justify-center gap-1.5 px-2.5 py-2 text-xs font-semibold rounded-xl transition-all whitespace-nowrap cursor-pointer min-h-11 ${isActive
                ? 'bg-[#1E2538] text-white shadow-md border border-[#2B354F]'
                : 'text-slate-400 hover:text-slate-200 hover:bg-[#151924]'
                }`}
            >
              <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-[#5B8DEF]' : 'text-slate-400'}`} />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Docked Share Buttons Row (Requirement 3) */}
      <div className="px-3 py-1.5 bg-[#090C13] border-b border-[#1E2538] flex items-center gap-2 shrink-0">
        <ShareScenarioButton variant="docked" />
        <button
          type="button"
          onClick={() => setShareModalOpen(true)}
          className="flex-1 px-3 py-1.5 rounded-xl bg-blue-950/60 hover:bg-blue-900/60 text-blue-300 border border-blue-800/60 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-all active:scale-95 shadow-sm"
        >
          <Share2 className="w-3.5 h-3.5 text-blue-400" />
          <span>Share TCC (PNG)</span>
        </button>
      </div>

      {/* Always-Visible 4-KPI Telemetry Strip (Recessed Instrument Console) */}
      <div className="grid grid-cols-4 gap-1 px-2 py-1.5 bg-[#060910] border-b border-[#1E273B] shrink-0 font-mono">
        <div className="px-2 py-1 rounded-lg bg-[#101522] border border-[#1E2538]">
          <span className="text-[9px] text-slate-400 block uppercase">Release</span>
          <span className="text-[11px] font-bold text-slate-100 truncate block">
            {isTripped ? (tripMechanism === 'MAGNETIC' ? 'Mag 10ms' : 'Thermal') : `Type ${curve}${ratingA}`}
          </span>
        </div>
        <div className="px-2 py-1 rounded-lg bg-[#101522] border border-[#1E2538]">
          <span className="text-[9px] text-slate-400 block uppercase">Trip t</span>
          <span className="text-[11px] font-bold text-cyan-300">
            {hasInjectedFault && isFinite(tripTimeSec) ? `${(tripTimeSec * 1000).toFixed(0)} ms` : isFinite(mcbTripTime(faultCurrentA, ratingA, curve)) ? `${(mcbTripTime(faultCurrentA, ratingA, curve) * 1000).toFixed(0)} ms` : 'Hold'}
          </span>
        </div>
        <div className="px-2 py-1 rounded-lg bg-[#101522] border border-[#1E2538]">
          <span className="text-[9px] text-slate-400 block uppercase">I²t Energy</span>
          <span className="text-[11px] font-bold text-amber-300">
            {totalI2t > 0 ? totalI2t.toLocaleString() : '0'} A²s
          </span>
        </div>
        <div className="px-2 py-1 rounded-lg bg-[#101522] border border-[#1E2538]">
          <span className="text-[9px] text-slate-400 block uppercase">Bimetal</span>
          <span className={`text-[11px] font-bold ${!isWithinIcu ? 'text-red-400' : isTripped ? 'text-amber-300' : 'text-emerald-400'}`}>
            {!isWithinIcu ? 'Icu FAIL' : `${Math.round(bimetalTempC)}°C`}
          </span>
        </div>
      </div>

      {/* Tab Content Body (zero scroll for Waveform & TCC) */}
      <div className={`flex-1 min-h-0 p-2 sm:p-2.5 ${activeRightTab === 'waveform' || activeRightTab === 'tcc' ? 'overflow-hidden flex flex-col' : 'overflow-y-auto'}`}>
        {/* Tab 1: Waveform (ScopePro Clone) */}
        {activeRightTab === 'waveform' && (
          <div className="flex-1 min-h-0 h-full">
            <McbScopePro />
          </div>
        )}

        {/* Tab 2: TCC Curve */}
        {activeRightTab === 'tcc' && (
          <div className="h-full">
            <McbTccChart />
          </div>
        )}

        {/* Tab 3: Results Cards */}
        {activeRightTab === 'results' && (
          <div className="space-y-3.5">
            {/* Export Report Action */}
            <div className="flex items-center justify-between gap-2 p-2.5 rounded-2xl bg-[#0a0d14] border border-[#1E2538] shadow-md">
              <div>
                <span className="text-[11px] font-bold text-slate-200 block font-mono">
                  1-Page IEC 60898 Report
                </span>
                <span className="text-[9.5px] text-slate-400 font-sans">
                  Export PDF summary with TCC curves &amp; breaking capacity checks.
                </span>
              </div>
              <ExportReportButton reportData={getMcbReportData()} />
            </div>

            {/* DYNAMIC COMPARISON MATRIX */}
            <div className="bg-[#0a0d14] p-4 rounded-2xl border border-[#1E2538] shadow-lg space-y-3">
              <div className="flex items-center justify-between pb-2 border-b border-[#1E2538]">
                <div className="flex items-center gap-2">
                  <Scale className="w-3.5 h-3.5 text-purple-400" />
                  <h4 className="text-xs font-bold text-slate-100 uppercase tracking-wider">
                    Dynamic Curve Response (Active: {faultCurrentA}A)
                  </h4>
                </div>
                <span className="text-[10px] font-mono text-amber-400 bg-amber-950/60 px-2 py-0.5 rounded border border-amber-800/40">
                  {multipleOfIn}Ã—<GlossaryTerm term="In">In</GlossaryTerm>
                </span>
              </div>

              {/* Matrix list */}
              <div className="space-y-2 font-mono text-[11px]">
                {comparisonMatrix && comparisonMatrix.map((item) => {
                  const isSelected = item.curve === curve;
                  return (
                    <div
                      key={item.curve}
                      className={`p-2.5 rounded-xl border transition-all ${isSelected
                        ? 'bg-[#181f33] border-[#5B8DEF] ring-1 ring-[#5B8DEF]/60'
                        : 'bg-[#12151E] border-[#1E2538]'
                        }`}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <div className="flex items-center gap-1.5">
                          <span className="font-bold text-slate-100"><GlossaryTerm term={`Type ${item.curve}`}>Type {item.curve}</GlossaryTerm></span>
                          <span className="text-[10px] text-slate-400 font-sans">(Mag: &ge;{item.magneticThreshold}Ã—<GlossaryTerm term="In">In</GlossaryTerm>)</span>
                          {isSelected && (
                            <span className="text-[9px] px-1.5 py-0.2 rounded bg-blue-600 text-white font-sans font-bold">
                              ACTIVE
                            </span>
                          )}
                        </div>
                        <span className={`font-bold ${item.mechanism === 'MAGNETIC' ? 'text-amber-400' : item.mechanism === 'THERMAL' ? 'text-emerald-400' : 'text-slate-400'
                          }`}>
                          {item.outcomeText}
                        </span>
                      </div>

                      <p className="text-[10px] font-sans text-slate-400 leading-tight">
                        {item.teachingNote}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Cross-Lab Navigation Button */}
            <div className="pt-2">
              <button
                type="button"
                onClick={() => {
                  setMobileNavTab('selectivity_lab');
                  window.history.pushState(null, '', '/lab/selectivity');
                }}
                className="w-full min-h-12 p-3.5 rounded-2xl bg-linear-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-bold text-xs flex items-center justify-between shadow-xl shadow-purple-950/60 border border-purple-400/40 cursor-pointer active:scale-95 transition-all"
              >
                <div className="flex items-center gap-2">
                  <Layers className="w-4 h-4 text-purple-200" />
                  <span>Next: Learn Selectivity â†’</span>
                </div>
                <ArrowRight className="w-4 h-4 text-white" />
              </button>
            </div>
          </div>
        )}

        {/* Tab 4: Learn */}
        {activeRightTab === 'learn' && (
          <div className="space-y-4 font-sans text-xs text-slate-300 leading-relaxed">
            <div className="p-4 rounded-2xl bg-[#0a0d14] border border-[#1E2538] space-y-2">
              <h3 className="font-bold text-sm text-white flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-blue-400" />
                MCB Operating Physics (IEC 60898-1)
              </h3>
              <p>
                A Miniature Circuit Breaker (MCB) protects conductors from thermal overload and short-circuit faults using two complementary mechanical trip releases:
              </p>
              <ul className="list-disc list-inside space-y-1.5 text-slate-400 font-mono text-[11px] pt-1">
                <li><strong className="text-amber-300">1. Thermal Bimetal (Overload):</strong> Inverse-time bimetallic strip bends as Joule heating accumulates, unlatching the toggle mechanism.</li>
                <li><strong className="text-red-400">2. Magnetic Solenoid (Short-Circuit):</strong> Electromagnetic coil snaps a plunger instantaneously (&lt;10ms) when fault current exceeds the magnetic pickup threshold.</li>
              </ul>
            </div>
          </div>
        )}
      </div>

      {/* Share TCC Modal */}
      <ShareModal
        isOpen={shareModalOpen}
        onClose={() => setShareModalOpen(false)}
        labTitle="Miniature Circuit Breaker (MCB) Lab"
        labId="mcb_lab"
      />
    </div>
  );
}

