import React from 'react';
import { useSelectivityStore } from '../../store/useSelectivityStore.js';
import SelectivityTimelineChart from '../charts/SelectivityTimelineChart.jsx';
import SelectivityTccChart from '../charts/SelectivityTccChart.jsx';
import ExportReportButton from '../ui/ExportReportButton.jsx';
import { 
  Clock, 
  LineChart, 
  FileText, 
  BookOpen, 
  ShieldCheck, 
  ShieldAlert, 
  CheckCircle2, 
  AlertTriangle, 
  Wand2, 
  Layers, 
  Activity, 
  Zap, 
  Sparkles,
  Scale
} from 'lucide-react';
import { FAULT_LOCATIONS } from '../../core/selectivity/selectivityPhysics.js';

export default function SelectivityRightPanel() {
  const activeRightTab = useSelectivityStore((s) => s.activeRightTab);
  const setActiveRightTab = useSelectivityStore((s) => s.setActiveRightTab);

  const mainFuse = useSelectivityStore((s) => s.mainFuse);
  const mccb = useSelectivityStore((s) => s.mccb);
  const branchMcb = useSelectivityStore((s) => s.branchMcb);
  const faultLocation = useSelectivityStore((s) => s.faultLocation);
  const faultCurrentA = useSelectivityStore((s) => s.faultCurrentA);
  const evaluation = useSelectivityStore((s) => s.evaluation);
  const applyAutoCoordination = useSelectivityStore((s) => s.applyAutoCoordination);

  const isSelective = evaluation?.isSelective;

  const getReportData = () => {
    return {
      labId: 'Selectivity_Coordination',
      labTitle: 'Series Selectivity & Discrimination Coordination Report',
      standard: 'IEC 60269-1 / IEC 60898-1 / IEC 60947-2 (Cat B) / IEEE 242',
      isSelectivityLab: true,
      isSelective: !!isSelective,
      verdictTitle: evaluation?.verdictTitle || (isSelective ? 'Full Series Discrimination Achieved (100% Selective)' : 'Miscoordination Detected'),
      verdictMessage: evaluation?.verdictMessage || (isSelective 
        ? 'Downstream branch MCB clears prospective fault current without tripping upstream feeder MCCB or main fuse.' 
        : 'Upstream breaker trips simultaneously with downstream branch breaker.'),
      faultCurrentA: faultCurrentA,
      systemParams: [
        { label: 'System Voltage', value: '400 V / 230 V (50 Hz)' },
        { label: 'Fault Location', value: FAULT_LOCATIONS[faultLocation]?.label || faultLocation },
        { label: 'Prospective Fault', value: `${faultCurrentA} A` },
        { label: 'MCCB vs MCB CTI', value: evaluation?.ctiMccbMcb !== null ? `+${evaluation.ctiMccbMcb.toFixed(3)} s` : 'N/A' }
      ],
      devices: [
        {
          device: 'Main Service Fuse',
          rating: `${mainFuse.ratingA}A gG (NH00, Icu=120kA)`,
          faultCurrent: `${faultCurrentA} A`,
          tripTime: evaluation?.devices?.find(d => d.id === 'fuse')?.tripTimeSec === Infinity ? 'âˆž (Hold)' : `${evaluation?.devices?.find(d => d.id === 'fuse')?.tripTimeSec?.toFixed(3)} s`,
          result: evaluation?.devices?.find(d => d.id === 'fuse')?.tripTimeSec === Infinity ? 'HOLD (PASS)' : (isSelective ? 'BACKUP HOLD' : 'FAIL (TRIPPED)')
        },
        {
          device: 'Feeder MCCB',
          rating: `${mccb.ratingA}A Cat B (Isd=${mccb.iMult || 6}x, tsd=${mccb.tsd || 0.3}s)`,
          faultCurrent: `${faultCurrentA} A`,
          tripTime: evaluation?.devices?.find(d => d.id === 'mccb')?.tripTimeSec === Infinity ? 'âˆž (Hold)' : `${evaluation?.devices?.find(d => d.id === 'mccb')?.tripTimeSec?.toFixed(3)} s`,
          result: evaluation?.devices?.find(d => d.id === 'mccb')?.tripTimeSec === Infinity ? 'HOLD (PASS)' : (isSelective ? 'DISCRIMINATED' : 'FAIL (TRIPPED)')
        },
        {
          device: 'Branch MCB',
          rating: `${branchMcb.ratingA}A Type ${branchMcb.curve || 'C'} (IEC 60898)`,
          faultCurrent: `${faultCurrentA} A`,
          tripTime: `${evaluation?.devices?.find(d => d.id === 'mcb')?.tripTimeSec?.toFixed(3) || '0.010'} s`,
          result: 'CLEARED (PASS)'
        }
      ],
      ctiTable: [
        {
          pair: 'Feeder MCCB vs Branch MCB',
          req: 'CTI ≥ 0.250 s',
          calc: evaluation?.ctiMccbMcb !== null ? `+${evaluation.ctiMccbMcb.toFixed(3)} s` : 'N/A',
          status: evaluation?.ctiMccbMcb !== null && evaluation.ctiMccbMcb >= 0.25 ? 'PASS' : 'FAIL'
        },
        {
          pair: 'Main Fuse vs Feeder MCCB',
          req: 'IEC 60269 Ratio ≥ 1.6 : 1',
          calc: `${evaluation?.fuseRatio || (mainFuse.ratingA / mccb.ratingA).toFixed(2)} : 1`,
          status: (evaluation?.fuseRatio || (mainFuse.ratingA / mccb.ratingA)) >= 1.6 ? 'PASS' : 'WARNING'
        },
        {
          pair: 'Energy Let-Through (I²t)',
          req: 'I²t (Pre-arc up) > I²t (Total down)',
          calc: isSelective ? 'Pre-arc > Total' : 'Overlap detected',
          status: isSelective ? 'PASS' : 'FAIL'
        }
      ],
      engineeringNotes: [
        '• IEC 60947-2 Category B: Incorporates intentional short-time delay (tsd = 0.3s) for downstream energy selectivity without nuisance tripping.',
        '• IEC 60898-1: MCB magnetic trip threshold guarantees sub-cycle (10ms) disconnection under branch prospective short-circuit.',
        '• IEC 60269-1 / 60269-2: High Rupturing Capacity (HRC) fuse ensures ultimate breaking capacity (Icu = 120kA) backing up the installation.'
      ]
    };
  };

  const tabs = [
    { id: 'timeline', label: 'Timeline', icon: Clock },
    { id: 'tcc', label: 'TCC Curve', icon: LineChart },
    { id: 'results', label: 'Results', icon: FileText },
    { id: 'learn', label: 'Learn', icon: BookOpen }
  ];

  return (
    <div className="flex flex-col h-full bg-[#090C14] border-l border-[#1E2538] overflow-hidden select-none">
      {/* Top Tab Switcher */}
      <div className="flex items-center border-b border-[#1E2538] bg-[#060910] p-1.5 gap-1 shrink-0 overflow-x-auto">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeRightTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveRightTab(tab.id)}
              className={`flex-1 flex items-center justify-center gap-1.5 px-2.5 py-2 text-xs font-semibold rounded-xl transition-all whitespace-nowrap cursor-pointer min-h-10 ${
                isActive
                  ? 'bg-[#1E2538] text-white shadow-md border border-[#2B354F]'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-[#151924]'
              }`}
            >
              <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-purple-400' : 'text-slate-400'}`} />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Always-Visible 4-KPI Telemetry Strip (Recessed Instrument Console) */}
      <div className="grid grid-cols-4 gap-1 px-2 py-1.5 bg-[#060910] border-b border-[#1E273B] shrink-0 font-mono">
        <div className="px-2 py-1 rounded-lg bg-[#101522] border border-[#1E2538]">
          <span className="text-[9px] text-slate-400 block uppercase">Verdict</span>
          <span className={`text-[11px] font-bold truncate block ${evaluation?.isSelective ? 'text-emerald-400' : 'text-red-400'}`}>
            {evaluation?.isSelective ? 'SELECTIVE' : 'MISCOORD'}
          </span>
        </div>
        <div className="px-2 py-1 rounded-lg bg-[#101522] border border-[#1E2538]">
          <span className="text-[9px] text-slate-400 block uppercase">1st Trip</span>
          <span className="text-[11px] font-bold text-cyan-300 truncate block">
            {evaluation?.fastestDevice?.shortName || 'Hold'}
          </span>
        </div>
        <div className="px-2 py-1 rounded-lg bg-[#101522] border border-[#1E2538]">
          <span className="text-[9px] text-slate-400 block uppercase">CTI Gap</span>
          <span className="text-[11px] font-bold text-amber-300">
            {evaluation?.ctiMccbMcb !== null && evaluation?.ctiMccbMcb !== undefined ? `${evaluation.ctiMccbMcb}s` : '—'}
          </span>
        </div>
        <div className="px-2 py-1 rounded-lg bg-[#101522] border border-[#1E2538]">
          <span className="text-[9px] text-slate-400 block uppercase">Fuse/MCCB</span>
          <span className="text-[11px] font-bold text-slate-100">
            {evaluation?.fuseRatio ? `${evaluation.fuseRatio}:1` : '—'}
          </span>
        </div>
      </div>

      {/* Tab Content Body */}
      <div className="flex-1 overflow-y-auto p-3 sm:p-4">
        {/* Tab 1: Timeline */}
        {activeRightTab === 'timeline' && (
          <div className="h-full">
            <SelectivityTimelineChart />
          </div>
        )}

        {/* Tab 2: TCC Curve */}
        {activeRightTab === 'tcc' && (
          <div className="h-full">
            <SelectivityTccChart />
          </div>
        )}

        {/* Tab 3: Results */}
        {activeRightTab === 'results' && (
          <div className="space-y-3.5">
            {/* Export Report Action Button */}
            <div className="flex items-center justify-between gap-2 p-2.5 rounded-2xl bg-[#090C13] border border-[#1E2538] shadow-md">
              <div className="text-left">
                <span className="text-[11px] font-bold text-slate-200 block font-mono">
                  1-Page IEC Protection Report
                </span>
                <span className="text-[9.5px] text-slate-400 font-sans">
                  Export CTI matrix &amp; discrimination audit
                </span>
              </div>
              <ExportReportButton onGetReportData={getReportData} className="w-auto shrink-0" />
            </div>

            {/* 1. Main Selectivity Verdict Banner */}
            <div className={`rounded-2xl border p-4 shadow-lg space-y-2 ${
              isSelective 
                ? 'bg-emerald-950/30 border-emerald-800/80' 
                : 'bg-red-950/40 border-red-800/80 shadow-red-950/40'
            }`}>
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold text-slate-400 block font-mono">
                  Coordination Verdict
                </span>
                <span className={`text-xs font-bold px-2.5 py-1 rounded-xl border flex items-center gap-1.5 font-mono ${
                  isSelective 
                    ? 'bg-emerald-950 text-emerald-400 border-emerald-800' 
                    : 'bg-red-950 text-red-400 border-red-800 animate-pulse'
                }`}>
                  {isSelective ? <CheckCircle2 className="w-4 h-4" /> : <ShieldAlert className="w-4 h-4" />}
                  {isSelective ? 'IS SELECTIVE: YES' : 'IS SELECTIVE: NO'}
                </span>
              </div>

              <h4 className="text-sm font-bold text-slate-100 font-mono">
                {evaluation?.verdictTitle}
              </h4>
              <p className="text-xs text-slate-300 leading-relaxed font-sans">
                {evaluation?.verdictMessage}
              </p>

              {!isSelective && (
                <div className="pt-2">
                  <button
                    onClick={applyAutoCoordination}
                    className="w-full py-2.5 px-3 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs flex items-center justify-center gap-2 cursor-pointer shadow-lg active:scale-95 transition-all"
                  >
                    <Wand2 className="w-4 h-4" />
                    <span>Auto-Grade Ratings for 100% Selectivity</span>
                  </button>
                </div>
              )}
            </div>

            {/* 2. Device Trip Speeds Matrix */}
            <div className="bg-[#0a0d14] rounded-2xl border border-[#1E2538] p-4 shadow-lg space-y-3 font-mono text-xs">
              <div className="flex items-center justify-between pb-2 border-b border-[#1E2538]">
                <h4 className="text-xs font-bold text-slate-200 uppercase tracking-wider flex items-center gap-1.5 font-sans">
                  <Clock className="w-3.5 h-3.5 text-[#5B8DEF]" />
                  Calculated Trip Speed Summary
                </h4>
                <span className="text-[10px] text-amber-400">Ik = {faultCurrentA}A</span>
              </div>

              <div className="space-y-2">
                {evaluation?.devices.map((d) => {
                  const isFiniteTime = isFinite(d.tripTimeSec);
                  return (
                    <div 
                      key={d.id} 
                      className="p-2.5 rounded-xl bg-[#12151E] border border-[#1E2538] flex items-center justify-between"
                    >
                      <div className="flex items-center gap-2">
                        <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: d.color }} />
                        <span className="font-bold text-slate-200">{d.name}</span>
                      </div>
                      <div className="text-right">
                        <span className={`font-bold ${isFiniteTime ? 'text-blue-400' : 'text-slate-500'}`}>
                          {isFiniteTime ? `${d.tripTimeSec.toFixed(3)}s` : 'âˆž (Hold)'}
                        </span>
                        <span className="text-[9px] text-slate-500 block font-sans">{d.mechanism}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* 3. Detailed Engineering Compliance Checks */}
            <div className="bg-[#0a0d14] rounded-2xl border border-[#1E2538] p-4 shadow-lg space-y-2.5 text-xs font-mono">
              <span className="text-xs font-bold text-slate-200 uppercase tracking-wider flex items-center gap-1.5 font-sans">
                <Scale className="w-3.5 h-3.5 text-emerald-400" />
                Coordination Margins & Ratios
              </span>

              <div className="grid grid-cols-2 gap-2">
                <div className="bg-[#12151E] p-2.5 rounded-xl border border-[#1E2538]">
                  <span className="text-[10px] text-slate-400 block font-sans">MCCB vs MCB CTI</span>
                  <span className={`text-sm font-bold ${
                    evaluation?.ctiMccbMcb !== null && evaluation.ctiMccbMcb >= 0.25 ? 'text-emerald-400' : 'text-red-400'
                  }`}>
                    {evaluation?.ctiMccbMcb !== null ? `+${evaluation.ctiMccbMcb.toFixed(3)} s` : 'N/A'}
                  </span>
                  <span className="text-[9px] text-slate-500 block font-sans">Req: &ge; 0.25s</span>
                </div>

                <div className="bg-[#12151E] p-2.5 rounded-xl border border-[#1E2538]">
                  <span className="text-[10px] text-slate-400 block font-sans">Fuse to MCCB Ratio</span>
                  <span className={`text-sm font-bold ${
                    evaluation?.fuseRatio >= 1.6 ? 'text-emerald-400' : 'text-amber-400'
                  }`}>
                    {evaluation?.fuseRatio} : 1
                  </span>
                  <span className="text-[9px] text-slate-500 block font-sans">IEC 60269: &ge; 1.6:1</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Tab 4: Learn */}
        {activeRightTab === 'learn' && (
          <div className="space-y-4 text-xs text-slate-300 leading-relaxed font-sans">
            {/* Core Card */}
            <div className="bg-[#0a0d14] p-4 rounded-2xl border border-[#1E2538] shadow-lg space-y-2.5">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-xl bg-purple-950/80 border border-purple-800/60 flex items-center justify-center">
                  <BookOpen className="w-4 h-4 text-purple-400" />
                </div>
                <h4 className="text-sm font-bold text-slate-100">
                  What is Protection Selectivity?
                </h4>
              </div>
              <p className="text-xs text-slate-300">
                Selectivity (also known as <strong>discrimination</strong>) is the ability of protective devices to isolate only the faulted circuit while keeping all upstream healthy circuits fully energized.
              </p>
            </div>

            {/* Miscoordination Impact */}
            <div className="bg-[#0a0d14] p-4 rounded-2xl border border-red-900/60 shadow-lg space-y-2">
              <div className="flex items-center gap-2 text-red-400">
                <ShieldAlert className="w-4 h-4" />
                <h4 className="text-xs font-bold uppercase tracking-wider font-mono">
                  Why Miscoordination is Dangerous
                </h4>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                If a 16A branch fault triggers the <strong>100A Main Fuse</strong> or <strong>63A Feeder MCCB</strong> instead of the local MCB, the entire building or distribution panel experiences an unnecessary blackout. This results in costly factory shutdowns, data center drops, and safety hazards.
              </p>
            </div>

            {/* Key Engineering Rules */}
            <div className="bg-[#0a0d14] p-4 rounded-2xl border border-[#1E2538] shadow-lg space-y-2.5 font-mono text-xs">
              <h4 className="text-xs font-bold text-slate-100 uppercase tracking-wider font-sans">
                Three Golden Rules of Selectivity:
              </h4>

              <div className="p-2.5 rounded-xl bg-[#12151E] border border-[#1E2538] space-y-1">
                <div className="font-bold text-emerald-400">1. Coordination Time Interval (CTI &ge; 0.25â€“0.30s)</div>
                <p className="text-[11px] text-slate-400 font-sans">
                  The upstream circuit breaker must incorporate a delay buffer ($t_{'{sd}'}$) sufficient to cover downstream opening time, arc extinction, and relay overshoot.
                </p>
              </div>

              <div className="p-2.5 rounded-xl bg-[#12151E] border border-[#1E2538] space-y-1">
                <div className="font-bold text-amber-400">2. Fuse-to-Fuse 1.6 : 1 Ratio Rule</div>
                <p className="text-[11px] text-slate-400 font-sans">
                  Under IEC 60269, full selectivity between two series gG fuses is guaranteed if the upstream rating is at least 1.6Ã— the downstream rating ($I^2t_{'{pre-arc, up}'} &gt; I^2t_{'{total, down}'}$).
                </p>
              </div>

              <div className="p-2.5 rounded-xl bg-[#12151E] border border-[#1E2538] space-y-1">
                <div className="font-bold text-blue-400">3. Current (Amperometric) vs Time Grading</div>
                <p className="text-[11px] text-slate-400 font-sans">
                  In distribution networks, current selectivity operates near the load where feeder impedance creates a sharp difference in fault current, while time grading ($t_{'{sd}'}$) ensures selectivity during high-level bus faults.
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

