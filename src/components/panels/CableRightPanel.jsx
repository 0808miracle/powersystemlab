import React, { useMemo } from 'react';
import { useCableStore } from '../../store/useCableStore.js';
import { 
  IEC_CABLE_SIZES, 
  calculateCableSizing, 
  checkProtectionCoordination, 
  autoSizeCable 
} from '../../core/cable/sizing.js';
import CableVdBarChart from '../charts/CableVdBarChart.jsx';
import ExportReportButton from '../ui/ExportReportButton.jsx';
import { 
  BarChart3, 
  CheckCircle2, 
  BookOpen, 
  ShieldCheck, 
  ShieldAlert,
  AlertTriangle, 
  Zap, 
  Flame, 
  Activity, 
  Sliders,
  Scale,
  Sparkles,
  Layers,
  ArrowRight,
  Wand2,
  Cpu,
  AlertCircle
} from 'lucide-react';

export default function CableRightPanel() {
  const activeTab = useCableStore((s) => s.activeRightTab);
  const setActiveTab = useCableStore((s) => s.setActiveRightTab);
  
  const lengthM = useCableStore((s) => s.lengthM);
  const setLengthM = useCableStore((s) => s.setLengthM);
  const areaSqmm = useCableStore((s) => s.areaSqmm);
  const setAreaSqmm = useCableStore((s) => s.setAreaSqmm);
  const currentA = useCableStore((s) => s.currentA);
  const setCurrentA = useCableStore((s) => s.setCurrentA);
  const voltageV = useCableStore((s) => s.voltageV);
  const setVoltageV = useCableStore((s) => s.setVoltageV);
  const systemType = useCableStore((s) => s.systemType);
  const setSystemType = useCableStore((s) => s.setSystemType);
  const isBunched = useCableStore((s) => s.isBunched);
  const powerFactor = useCableStore((s) => s.powerFactor);
  const setPowerFactor = useCableStore((s) => s.setPowerFactor);
  const tempC = useCableStore((s) => s.tempC);
  const rho = useCableStore((s) => s.rho);

  const deviceType = useCableStore((s) => s.deviceType);
  const setDeviceType = useCableStore((s) => s.setDeviceType);
  const deviceIn = useCableStore((s) => s.deviceIn);
  const setDeviceIn = useCableStore((s) => s.setDeviceIn);
  const insulationType = useCableStore((s) => s.insulationType);
  const setInsulationType = useCableStore((s) => s.setInsulationType);

  const autoSize = useCableStore((s) => s.autoSize);

  const results = useMemo(() => calculateCableSizing({
    currentA,
    lengthM,
    areaSqmm,
    voltageV,
    powerFactor,
    systemType,
    rho,
    isBunched
  }), [currentA, lengthM, areaSqmm, voltageV, powerFactor, systemType, rho, isBunched]);

  const protection = useMemo(() => checkProtectionCoordination({
    currentA,
    areaSqmm,
    systemType,
    deviceType,
    deviceIn,
    insulationType,
    isBunched
  }), [currentA, areaSqmm, systemType, deviceType, deviceIn, insulationType, isBunched]);

  const autoData = useMemo(() => autoSizeCable({
    currentA,
    lengthM,
    areaSqmm,
    voltageV,
    powerFactor,
    systemType,
    deviceType,
    deviceIn,
    insulationType,
    rho,
    isBunched
  }), [currentA, lengthM, areaSqmm, voltageV, powerFactor, systemType, deviceType, deviceIn, insulationType, rho, isBunched]);

  const getCableReportData = () => {
    const isOverallPass = results.isPassed && protection.isCoordinated;
    return {
      labId: 'Cable_Sizing_Protection_Lab',
      labTitle: 'Cable Sizing & Upstream Protection Coordination Report',
      standard: 'IEC 60364-5-52 / IEC 60364-4-43 (Low-Voltage Installations)',
      isSelectivityLab: false,
      faultCurrentA: currentA,
      systemParams: [
        { label: 'System Type', value: `${systemType === '3P' ? 'Three Phase (400V)' : 'Single Phase (230V)'}` },
        { label: 'Design Current (Ib)', value: `${currentA} A (PF: ${powerFactor})` },
        { label: 'Cable Length / Size', value: `${lengthM} m / ${areaSqmm} mmÂ² (${insulationType})` },
        { label: 'Upstream Device', value: `${deviceType} ${deviceIn} A` }
      ],
      devices: [
        {
          device: `Cable ${areaSqmm} mmÂ² (${insulationType})`,
          rating: `Iz=${results.iz}A, Vd=${results.voltageDropPercent.toFixed(2)}%, kÂ²SÂ²=${protection.k2s2.toLocaleString()} AÂ²s`,
          faultCurrent: `${currentA} A (Load)`,
          tripTime: `Let-Through: ${protection.i2tDevice.toLocaleString()} AÂ²s`,
          result: isOverallPass ? 'PASS (IEC 60364 Compliant)' : 'FAIL (Non-Compliant)'
        }
      ],
      engineeringNotes: [
        `â€¢ Current-Carrying Capacity: Ib (${currentA}A) â‰¤ In (${deviceIn}A) â‰¤ Iz (${results.iz}A) â€” ${protection.isOverloadProtected ? 'PASS' : 'FAIL (Overload Risk)'}.`,
        `â€¢ Voltage Drop Verification: Calculated ${results.voltageDropV.toFixed(1)}V (${results.voltageDropPercent.toFixed(2)}%) vs Max Allowable 5.0% (${results.isVoltageDropPassed ? 'PASS' : 'FAIL'}).`,
        `â€¢ Short-Circuit Adiabatic Withstand: Protective device let-through IÂ²t (${protection.i2tDevice.toLocaleString()} AÂ²s) vs Cable kÂ²SÂ² (${protection.k2s2.toLocaleString()} AÂ²s) â€” ${protection.isAdiabaticProtected ? 'PASS (Protected)' : 'FAIL (Thermal Damage Risk)'}.`
      ]
    };
  };

  // Load Preset Case Studies for Contractors
  const loadScenario = (scenario) => {
    setLengthM(scenario.lengthM);
    setAreaSqmm(scenario.areaSqmm);
    setCurrentA(scenario.currentA);
    setSystemType(scenario.systemType);
    setDeviceType(scenario.deviceType);
    setDeviceIn(scenario.deviceIn);
    setInsulationType(scenario.insulationType || 'PVC');
    setPowerFactor(scenario.powerFactor || 0.95);
    setActiveTab('results');
  };

  return (
    <div className="flex flex-col h-full bg-[#12151E] border-l border-[#1E2538] overflow-hidden select-none">
      {/* Top 3-Tab Switcher - 48px Touch Target for Mobile */}
      <div className="flex items-center border-b border-[#1E2538] bg-[#0c0f17] p-1.5 gap-1 shrink-0 overflow-x-auto">
        <button
          type="button"
          onClick={() => setActiveTab('chart')}
          className={`flex-1 min-h-12 py-2.5 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap active:scale-95 ${
            activeTab === 'chart'
              ? 'bg-[#1E2538] text-white shadow-md border border-[#2B354F]'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <BarChart3 className="w-4 h-4 text-blue-400" />
          <span>Vd vs Length Chart</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('results')}
          className={`flex-1 min-h-12 py-2.5 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap active:scale-95 ${
            activeTab === 'results'
              ? 'bg-[#1E2538] text-white shadow-md border border-[#2B354F]'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <CheckCircle2 className="w-4 h-4 text-purple-400" />
          <span>Results &amp; Protection</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('learn')}
          className={`flex-1 min-h-12 py-2.5 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap active:scale-95 ${
            activeTab === 'learn'
              ? 'bg-[#1E2538] text-white shadow-md border border-[#2B354F]'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <BookOpen className="w-4 h-4 text-amber-400" />
          <span>Contractor Guide</span>
        </button>
      </div>

      {/* Main Tab Content */}
      <div className="flex-1 overflow-y-auto p-3 sm:p-4 space-y-4">
        {/* TAB 1: Chart View */}
        {activeTab === 'chart' && (
          <div className="space-y-3">
            <CableVdBarChart />
          </div>
        )}

        {/* TAB 2: Results Breakdown & Protection Checks */}
        {activeTab === 'results' && (
          <div className="space-y-3">
            {/* Export Report Action */}
            <div className="flex items-center justify-between gap-2 p-2.5 rounded-2xl bg-[#0a0d14] border border-[#1E2538] shadow-md">
              <div>
                <span className="text-[11px] font-bold text-slate-200 block font-mono">
                  1-Page IEC 60364 Report
                </span>
                <span className="text-[9.5px] text-slate-400 font-sans">
                  Export cable sizing, Vd &amp; adiabatic protection audit
                </span>
              </div>
              <ExportReportButton onGetReportData={getCableReportData} className="w-auto shrink-0" />
            </div>
            
            {/* 1. UPSTREAM PROTECTION AUDIT BANNER (IEC 60364-4-43) */}
            {!protection.isOverloadProtected ? (
              <div className="p-4 rounded-2xl bg-linear-to-br from-red-950 via-rose-950 to-red-900 border-2 border-red-500 shadow-xl space-y-2 animate-pulse">
                <div className="flex items-center gap-2 text-xs font-black text-red-200 uppercase tracking-wider">
                  <ShieldAlert className="w-5 h-5 text-red-400 shrink-0" />
                  <span>FAIL: Cable not protected - fuse/MCB too big</span>
                </div>
                <div className="p-2.5 rounded-xl bg-black/60 border border-red-500/40 text-xs font-mono text-red-200 leading-relaxed">
                  Device rating <strong className="text-amber-300">In = {deviceIn}A</strong> exceeds cable capacity <strong className="text-red-400">Iz = {results.iz}A</strong>. Under sustained overcurrent between {results.iz}A and {deviceIn}A, the cable will overheat and degrade without the protective device tripping!
                </div>
                <div className="flex items-center justify-between pt-1">
                  <span className="text-[11px] text-red-200">Rule: In â‰¤ Iz (IEC 60364-4-43)</span>
                  <button
                    type="button"
                    onClick={autoSize}
                    className="px-3 py-1 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-black font-mono text-xs font-black transition-all cursor-pointer"
                  >
                    Auto-Fix Size
                  </button>
                </div>
              </div>
            ) : !protection.isAdiabaticProtected ? (
              <div className="p-4 rounded-2xl bg-linear-to-br from-red-950 via-rose-950 to-red-900 border-2 border-red-500 shadow-xl space-y-2 animate-pulse">
                <div className="flex items-center gap-2 text-xs font-black text-red-200 uppercase tracking-wider">
                  <AlertTriangle className="w-5 h-5 text-red-400 shrink-0" />
                  <span>FAIL: IÂ²t fuse &gt; kÂ²SÂ² (Adiabatic Limit Exceeded)</span>
                </div>
                <div className="p-2.5 rounded-xl bg-black/60 border border-red-500/40 text-xs font-mono text-red-200 leading-relaxed">
                  Device let-through energy <strong className="text-amber-300">{protection.i2tDevice.toLocaleString()} AÂ²s</strong> &gt; cable thermal withstand <strong className="text-white">kÂ²SÂ² = {protection.k2s2.toLocaleString()} AÂ²s</strong>. The cable will suffer permanent insulation breakdown during short-circuits.
                </div>
                <div className="flex items-center justify-between pt-1">
                  <span className="text-[11px] text-red-200">Rule: IÂ²t â‰¤ kÂ²SÂ² (IEC 60364-4-43)</span>
                  <button
                    type="button"
                    onClick={autoSize}
                    className="px-3 py-1 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-black font-mono text-xs font-black transition-all cursor-pointer"
                  >
                    Upgrade Size
                  </button>
                </div>
              </div>
            ) : (
              <div className="p-3.5 rounded-2xl bg-linear-to-br from-emerald-950/80 to-[#0c1a14] border-2 border-emerald-500 shadow-lg text-xs font-mono flex items-center justify-between text-emerald-300">
                <div className="flex items-center gap-2 font-bold">
                  <ShieldCheck className="w-5 h-5 text-emerald-400" />
                  <div>
                    <div className="text-white font-bold">Protection Coordination: PASS</div>
                    <div className="text-[10px] text-emerald-400/90">
                      In ({deviceIn}A) &le; Iz ({results.iz}A) &bull; IÂ²t ({protection.i2tDevice.toLocaleString()} AÂ²s) &le; kÂ²SÂ² ({protection.k2s2.toLocaleString()} AÂ²s)
                    </div>
                  </div>
                </div>
                <span className="px-2.5 py-1 rounded-full bg-emerald-600 text-white font-bold text-[10px]">
                  PROTECTED
                </span>
              </div>
            )}

            {/* 2. VOLTAGE DROP COMPLIANCE CHECK (IEC 60364-5-52) */}
            {results.isVdExceeded3Percent ? (
              <div className="p-4 rounded-2xl bg-linear-to-br from-amber-950 via-rose-950 to-red-950 border-2 border-amber-500 shadow-xl space-y-2">
                <div className="flex items-center gap-2 text-xs font-black text-amber-200 uppercase tracking-wider">
                  <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0" />
                  <span>Voltage Drop Check: FAIL (&gt; 3% per IEC 60364-5-52)</span>
                </div>
                <div className="p-2.5 rounded-xl bg-black/60 border border-amber-500/40 text-xs font-mono text-amber-200 leading-relaxed">
                  Voltage drop <strong className="text-white">{results.percentVd.toFixed(2)}%</strong> ({results.vdVolts.toFixed(2)} V) exceeds the <strong className="text-amber-300">3.00% maximum limit</strong> ({((3.0 / 100) * voltageV).toFixed(1)}V).
                </div>
                <div className="flex items-center justify-between pt-1">
                  <p className="text-[11px] text-amber-200/90">
                    Why: High loop resistance at {lengthM}m ({((results.R * 2) || 0).toFixed(3)}Î©).
                  </p>
                  <button
                    type="button"
                    onClick={autoSize}
                    className="px-3 py-1 rounded-lg bg-amber-500 hover:bg-amber-400 text-black font-mono text-xs font-black transition-all cursor-pointer"
                  >
                    Auto-Size Cable
                  </button>
                </div>
              </div>
            ) : (
              <div className="p-3.5 rounded-2xl bg-linear-to-br from-blue-950/80 to-[#0c1424] border border-blue-500/60 shadow-lg text-xs font-mono flex items-center justify-between text-cyan-300">
                <div className="flex items-center gap-2 font-bold">
                  <CheckCircle2 className="w-5 h-5 text-cyan-400" />
                  <div>
                    <div className="text-white font-bold">Voltage Drop: PASS (â‰¤ 3% IEC Limit)</div>
                    <div className="text-[10px] text-cyan-400/90">
                      %Vd = {results.percentVd.toFixed(2)}% ({results.vdVolts.toFixed(2)} V) &le; 3.00%
                    </div>
                  </div>
                </div>
                <span className="px-2.5 py-1 rounded-full bg-cyan-700 text-white font-bold text-[10px]">
                  COMPLIANT
                </span>
              </div>
            )}

            {/* 3. AUTO-SIZE RECOMMENDATION BANNER */}
            <div className="p-3.5 rounded-2xl bg-[#0a0e1a] border border-[#1e2538] space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
                  <Wand2 className="w-4 h-4 text-cyan-400" />
                  Optimal Sizing Recommendation
                </span>
                <span className="text-[10px] font-mono text-cyan-400">
                  Target: &le; 3% Vd &amp; In &le; Iz
                </span>
              </div>
              
              <p className="text-xs text-slate-300 font-mono leading-relaxed bg-[#121622] p-2.5 rounded-xl border border-[#1e2538]">
                {autoData.reason}
              </p>

              {areaSqmm !== autoData.recommendedSize && (
                <button
                  type="button"
                  onClick={autoSize}
                  className="w-full min-h-11 py-2 px-3 rounded-xl bg-linear-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-black font-mono text-xs font-black uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer active:scale-95 shadow-md shadow-cyan-950/60"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>Apply Recommended {autoData.recommendedSize} mmÂ²</span>
                </button>
              )}
            </div>

            {/* 4. PRIMARY METRICS GRID (6 TILES) */}
            <div className="p-4 rounded-2xl bg-[#0a0d14] border border-[#1E2538] space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-blue-400" />
                  Key Cable Sizing Results
                </span>
                <span className="text-[10px] font-mono text-slate-400">
                  {systemType === '3ph' ? 'Three Phase (400V)' : 'Single Phase (230V)'}
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 text-xs font-mono">
                {/* 1. Iz */}
                <div className="p-3 rounded-xl bg-[#121622] border border-[#1e2538] flex flex-col justify-between">
                  <span className="text-[10px] text-slate-400 block font-bold">Cable Capacity (Iz)</span>
                  <span className="text-lg font-black text-cyan-400 my-1">{results.iz} A</span>
                  <span className="text-[9px] text-slate-500">Method B1 (in conduit)</span>
                </div>

                {/* 2. I load */}
                <div className="p-3 rounded-xl bg-[#121622] border border-[#1e2538] flex flex-col justify-between">
                  <span className="text-[10px] text-slate-400 block font-bold">Load Current (I)</span>
                  <span className="text-lg font-black text-amber-400 my-1">{currentA} A</span>
                  <span className="text-[9px] text-slate-500">Device In = {deviceIn}A</span>
                </div>

                {/* 3. Is Cable Overloaded? YES/NO */}
                <div className={`p-3 rounded-xl border flex flex-col justify-between ${
                  results.isOverloaded 
                    ? 'bg-red-950/40 border-red-500/80 text-red-200' 
                    : 'bg-emerald-950/30 border-emerald-600/60 text-emerald-200'
                }`}>
                  <span className="text-[10px] text-slate-400 block font-bold">Cable Overloaded?</span>
                  <span className={`text-lg font-black my-1 ${results.isOverloaded ? 'text-red-400' : 'text-emerald-400'}`}>
                    {results.isOverloaded ? 'YES' : 'NO'}
                  </span>
                  <span className="text-[9px] text-slate-500">
                    {results.isOverloaded ? 'I > Iz (Dangerous)' : 'I â‰¤ Iz (Safe)'}
                  </span>
                </div>

                {/* 4. %Vd */}
                <div className={`p-3 rounded-xl border flex flex-col justify-between ${
                  results.isVdExceeded3Percent 
                    ? 'bg-red-950/40 border-red-500 text-red-200' 
                    : 'bg-[#121622] border-[#1e2538]'
                }`}>
                  <span className="text-[10px] text-slate-400 block font-bold">Voltage Drop (%Vd)</span>
                  <span className={`text-lg font-black my-1 ${
                    results.isVdExceeded3Percent ? 'text-red-400' : 'text-emerald-400'
                  }`}>
                    {results.percentVd.toFixed(2)} %
                  </span>
                  <span className="text-[9px] text-slate-500">
                    {results.isVdExceeded3Percent ? 'FAIL (> 3%)' : 'PASS (â‰¤ 3%)'}
                  </span>
                </div>

                {/* 5. Vd in Volts */}
                <div className="p-3 rounded-xl bg-[#121622] border border-[#1e2538] flex flex-col justify-between">
                  <span className="text-[10px] text-slate-400 block font-bold">Voltage Drop (Vd)</span>
                  <span className="text-lg font-black text-rose-400 my-1">{results.vdVolts.toFixed(2)} V</span>
                  <span className="text-[9px] text-slate-500">V_load = {results.receivingEndVoltageV.toFixed(1)}V</span>
                </div>

                {/* 6. Losses IÂ²R */}
                <div className="p-3 rounded-xl bg-[#121622] border border-[#1e2538] flex flex-col justify-between">
                  <span className="text-[10px] text-slate-400 block font-bold">Joule Losses (IÂ²R)</span>
                  <span className="text-lg font-black text-yellow-400 my-1">
                    {results.lossesWatts >= 1000 
                      ? `${(results.lossesWatts / 1000).toFixed(2)} kW` 
                      : `${results.lossesWatts.toFixed(1)} W`}
                  </span>
                  <span className="text-[9px] text-slate-500">{systemType === '3ph' ? '3 Ã— IÂ² Ã— R' : '2 Ã— IÂ² Ã— R'}</span>
                </div>
              </div>
            </div>

            {/* 5. PROTECTION & ADIABATIC WITHSTAND DETAILS */}
            <div className="p-4 rounded-2xl bg-[#0a0d14] border border-[#1E2538] space-y-3">
              <div className="text-xs font-bold text-slate-300 flex items-center justify-between">
                <span className="flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-purple-400" />
                  Adiabatic Short-Circuit Withstand (kÂ²SÂ²)
                </span>
                <span className="text-[10px] font-mono text-purple-300">
                  {insulationType} (k={protection.k})
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs font-mono">
                <div className="p-2.5 rounded-xl bg-[#121622] border border-[#1e2538]">
                  <span className="text-[10px] text-slate-400 block">Cable Energy Limit (kÂ²SÂ²)</span>
                  <span className="text-sm font-bold text-cyan-300">{protection.k2s2.toLocaleString()} AÂ²s</span>
                  <span className="text-[9px] text-slate-500 block">({protection.k} Ã— {areaSqmm})Â²</span>
                </div>

                <div className="p-2.5 rounded-xl bg-[#121622] border border-[#1e2538]">
                  <span className="text-[10px] text-slate-400 block">Device Let-Through (IÂ²t)</span>
                  <span className={`text-sm font-bold ${protection.isAdiabaticProtected ? 'text-emerald-300' : 'text-red-400'}`}>
                    {protection.i2tDevice.toLocaleString()} AÂ²s
                  </span>
                  <span className="text-[9px] text-slate-500 block">
                    {deviceType.toUpperCase()} ({deviceIn}A)
                  </span>
                </div>
              </div>
            </div>

            {/* 6. LINE IMPEDANCE PARAMETERS */}
            <div className="p-4 rounded-2xl bg-[#0a0d14] border border-[#1E2538] space-y-3">
              <div className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                <Sliders className="w-4 h-4 text-purple-400" />
                Line Impedance &amp; Physical Parameters
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs font-mono">
                <div className="p-2.5 rounded-xl bg-[#121622] border border-[#1e2538]">
                  <span className="text-[10px] text-slate-400 block">Resistance R = ÏÂ·L/A</span>
                  <span className="text-sm font-bold text-cyan-300">{(results.R * 1000).toFixed(2)} mÎ©</span>
                  <span className="text-[9px] text-slate-500 block">
                    ({results.R.toFixed(4)} Î© @ {tempC}Â°C)
                  </span>
                </div>

                <div className="p-2.5 rounded-xl bg-[#121622] border border-[#1e2538]">
                  <span className="text-[10px] text-slate-400 block">Reactance X = 0.08mÎ©/m Â· L</span>
                  <span className="text-sm font-bold text-purple-300">{(results.X * 1000).toFixed(2)} mÎ©</span>
                  <span className="text-[9px] text-slate-500 block">({results.X.toFixed(4)} Î©)</span>
                </div>
              </div>
            </div>

          </div>
        )}

        {/* TAB 3: Learn Dynamic Theory & Contractor Case Studies */}
        {activeTab === 'learn' && (
          <div className="space-y-4">
            
            {/* Real-World Case Study Highlight Box */}
            <div className="p-4 rounded-2xl bg-linear-to-br from-amber-950 via-slate-900 to-indigo-950 border-2 border-amber-500 shadow-xl space-y-3">
              <div className="flex items-center gap-2 text-xs font-black text-amber-300 uppercase tracking-wide">
                <AlertCircle className="w-5 h-5 text-amber-400 shrink-0" />
                <span>Contractor FAQ: Why 2.5 mmÂ² fails at 100m for 16A?</span>
              </div>

              <div className="p-3.5 rounded-xl bg-[#080b12]/90 border border-amber-400/40 font-mono text-xs text-slate-200 space-y-2 leading-relaxed">
                <p>
                  <strong className="text-white">The Setup:</strong> You install a 16A garden office socket run at 100m using standard 2.5 mmÂ² copper cable.
                </p>
                <p>
                  <strong className="text-red-400">1. Thermal Iz Check:</strong> 2.5 mmÂ² Iz = 21A &gt; 16A (<span className="text-emerald-400">PASSES thermal rating</span>).
                </p>
                <p>
                  <strong className="text-red-400">2. Voltage Drop Physics:</strong>
                  <br />
                  R = 0.0175 &times; 100 / 2.5 = 0.70 &Omega; per core (Loop R_loop = 1.40 &Omega;).
                  <br />
                  Vd = 16A &times; (1.40 &times; 0.85 + 0.016 &times; 0.53) = 19.2 V.
                  <br />
                  %Vd = (19.2 / 230) &times; 100% = <strong className="text-red-400">8.35% &gt; 3.0%</strong> (<span className="text-red-400 font-bold">FAILS IEC 60364-5-52</span>).
                </p>
                <p className="text-cyan-300">
                  <strong className="text-white">Solution:</strong> Upgrade to <strong className="text-emerald-400">4.0 mmÂ²</strong> (Vd = 2.1%) or <strong className="text-emerald-400">6.0 mmÂ²</strong> to bring %Vd safely under 3% and prevent electronic reset or motor burnout!
                </p>
              </div>

              <button
                type="button"
                onClick={() => loadScenario({
                  lengthM: 100,
                  areaSqmm: 2.5,
                  currentA: 16,
                  systemType: '1ph',
                  deviceType: 'mcb_b',
                  deviceIn: 16
                })}
                className="w-full min-h-11 px-3 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-mono text-xs font-black uppercase tracking-wider flex items-center justify-center gap-1.5 cursor-pointer active:scale-95 transition-all shadow-md"
              >
                <span>Simulate 100m 16A Garden Office Case</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            {/* 4 Interactive Contractor Scenarios */}
            <div className="p-4 rounded-2xl bg-[#0a0d14] border border-[#1E2538] space-y-3">
              <div className="text-xs font-bold text-slate-300 flex items-center justify-between">
                <span className="flex items-center gap-1.5">
                  <Zap className="w-4 h-4 text-cyan-400" />
                  Real-World Contractor Test Presets
                </span>
                <span className="text-[10px] font-mono text-slate-400">Click to load</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {[
                  {
                    title: 'EV Fast Charger (7.4 kW)',
                    specs: '32A â€¢ 40m â€¢ MCB Type C 32A',
                    desc: 'Checks 6mmÂ² vs 10mmÂ² continuous duty',
                    preset: { lengthM: 40, areaSqmm: 6.0, currentA: 32, systemType: '1ph', deviceType: 'mcb_c', deviceIn: 32, powerFactor: 0.98 }
                  },
                  {
                    title: '100m Garden Studio',
                    specs: '16A â€¢ 100m â€¢ MCB Type B 16A',
                    desc: 'Severe voltage drop test case',
                    preset: { lengthM: 100, areaSqmm: 2.5, currentA: 16, systemType: '1ph', deviceType: 'mcb_b', deviceIn: 16, powerFactor: 0.9 }
                  },
                  {
                    title: 'Electric Shower Circuit',
                    specs: '40A â€¢ 25m â€¢ MCB Type B 40A',
                    desc: 'High current domestic feeder',
                    preset: { lengthM: 25, areaSqmm: 6.0, currentA: 40, systemType: '1ph', deviceType: 'mcb_b', deviceIn: 40, powerFactor: 1.0 }
                  },
                  {
                    title: 'Sub-Panel 3-Phase Feeder',
                    specs: '50A â€¢ 60m â€¢ Fuse gG 50A',
                    desc: 'Industrial distribution line',
                    preset: { lengthM: 60, areaSqmm: 10.0, currentA: 50, systemType: '3ph', deviceType: 'fuse_gg', deviceIn: 50, powerFactor: 0.85 }
                  }
                ].map((sc, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => loadScenario(sc.preset)}
                    className="p-3 rounded-xl bg-[#121622] hover:bg-[#1b2234] border border-[#1e2538] hover:border-cyan-500/50 text-left transition-all cursor-pointer flex flex-col justify-between gap-1 group active:scale-95"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-100 group-hover:text-cyan-300">{sc.title}</span>
                      <ArrowRight className="w-3.5 h-3.5 text-slate-500 group-hover:text-cyan-400" />
                    </div>
                    <span className="text-[10px] font-mono text-cyan-400">{sc.specs}</span>
                    <span className="text-[10px] text-slate-400">{sc.desc}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Core Golden Rule Box */}
            <div className="p-4 rounded-2xl bg-[#0a0d14] border border-[#1E2538] space-y-2.5">
              <div className="flex items-center gap-2 text-xs font-extrabold text-blue-300 uppercase tracking-wide">
                <Zap className="w-5 h-5 text-cyan-400 shrink-0" />
                <span>The 3 Pillars of IEC Cable Sizing</span>
              </div>
              <div className="p-3.5 rounded-xl bg-[#121622] border border-[#1e2538] font-mono text-xs text-slate-200 space-y-2">
                <div><strong>1. Thermal Continuous:</strong> Ib &le; In &le; Iz (Method B1)</div>
                <div><strong>2. Voltage Drop:</strong> &Delta;V &le; 3.0% (IEC 60364-5-52 Sec 525)</div>
                <div><strong>3. Adiabatic Short-Circuit:</strong> IÂ²t &le; kÂ²SÂ² (IEC 60364-4-43)</div>
              </div>
            </div>

            {/* IEC 60364-5-52 Table B.52.2 Reference (Method B1) */}
            <div className="p-4 rounded-2xl bg-[#0a0d14] border border-[#1E2538] space-y-2.5">
              <div className="text-xs font-bold text-slate-300 flex items-center justify-between">
                <span className="flex items-center gap-1.5">
                  <Layers className="w-4 h-4 text-emerald-400" />
                  IEC Current-Carrying Capacity (Iz) â€” Method B1
                </span>
                <span className="text-[10px] text-slate-400">Copper / PVC 70Â°C</span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-[11px] font-mono text-left border-collapse">
                  <thead>
                    <tr className="border-b border-[#1e2538] text-slate-400">
                      <th className="py-1.5 px-2">Size (mmÂ²)</th>
                      <th className="py-1.5 px-2">1-Phase Iz</th>
                      <th className="py-1.5 px-2">3-Phase Iz</th>
                      <th className="py-1.5 px-2">kÂ²SÂ² (PVC k=115)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#1e2538]">
                    {IEC_CABLE_SIZES.map((row) => (
                      <tr 
                        key={row.size}
                        className={row.size === areaSqmm ? 'bg-blue-950/60 font-bold text-cyan-300' : 'text-slate-300'}
                      >
                        <td className="py-1.5 px-2">{row.name}</td>
                        <td className="py-1.5 px-2">{row.izSinglePhase} A</td>
                        <td className="py-1.5 px-2">{row.izThreePhase} A</td>
                        <td className="py-1.5 px-2">{Math.pow(115 * row.size, 2).toLocaleString()} AÂ²s</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

          </div>
        )}
      </div>
    </div>
  );
}

