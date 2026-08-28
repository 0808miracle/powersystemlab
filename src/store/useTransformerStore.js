/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { create } from 'zustand';
import { 
  calculateTransformerSpecs,
  calculateInrushAndHarmonics,
  evaluateTransformerProtection
} from '../core/physics/transformer.js';
import { useLabStore } from './useLabStore.js';

export const useTransformerStore = create((set, get) => ({
  // Core Transformer Parameters
  mva: 1.0,                    // 0.1 to 2.5 MVA
  percentZ: 5.0,               // 4.0% to 6.0%
  vectorGroup: 'Dyn11',        // 'Dyn11', 'YNd11', 'Dyn5', 'Yy0', 'Dd0'
  inrushMultiplier: 10,        // 8x to 12x In
  switchingAngleDeg: 0,        // 0° to 90°
  remanenceRatio: 0.5,         // 0 to 0.8
  vHvKv: 11,                   // 11 kV
  vLvV: 400,                   // 400 V
  harmonicBlockThresholdPct: 15.0, // 15% standard 87T restraint

  // Simulation & Fault State
  faultMode: 'inrush',         // 'inrush', 'normal', 'internal_fault', 'through_fault', 'incipient_gas', 'heavy_arc_surge'
  simTimeSec: 0.02,            // 0 to 0.20s
  gasVolumeMl: 0,              // 0 to 300 ml for Buchholz
  oilVelocityMs: 0,            // 0 to 2.5 m/s for Buchholz
  isPlaying: true,

  // UI State
  activeTab: 'inrush',         // 'inrush', 'differential', 'buchholz', 'learn'
  showHarmonicBreakdown: true,
  selectedHarmonic: 2,

  // Setters
  setMva: (val) => set({ mva: Math.min(2.5, Math.max(0.1, Number(val))) }),
  setPercentZ: (val) => set({ percentZ: Math.min(6.0, Math.max(4.0, Number(val))) }),
  setVectorGroup: (vg) => set({ vectorGroup: vg }),
  setInrushMultiplier: (val) => set({ inrushMultiplier: Math.min(12, Math.max(8, Number(val))) }),
  setSwitchingAngleDeg: (val) => set({ switchingAngleDeg: Math.min(90, Math.max(0, Number(val))) }),
  setRemanenceRatio: (val) => set({ remanenceRatio: Math.min(0.8, Math.max(0, Number(val))) }),
  setVoltageHV: (val) => set({ vHvKv: Number(val) }),
  setVoltageLV: (val) => set({ vLvV: Number(val) }),
  setHarmonicBlockThresholdPct: (val) => set({ harmonicBlockThresholdPct: Number(val) }),
  
  setFaultMode: (mode) => {
    let gas = 0;
    let vel = 0;
    if (mode === 'incipient_gas') gas = 220;
    if (mode === 'heavy_arc_surge') {
      gas = 280;
      vel = 1.8;
    }
    set({ faultMode: mode, gasVolumeMl: gas, oilVelocityMs: vel });
    useLabStore.getState().recordFaultInjection('transformer_lab');
  },

  setSimTimeSec: (t) => set({ simTimeSec: t }),
  setGasVolumeMl: (v) => set({ gasVolumeMl: v }),
  setOilVelocityMs: (v) => set({ oilVelocityMs: v }),
  setIsPlaying: (val) => set({ isPlaying: typeof val === 'function' ? val(get().isPlaying) : val }),
  setActiveTab: (tab) => set({ activeTab: tab }),
  setShowHarmonicBreakdown: (val) => set({ showHarmonicBreakdown: val }),
  setSelectedHarmonic: (h) => set({ selectedHarmonic: h }),

  // Calculation Selector
  getTransformerResult: () => {
    const s = get();
    const specs = calculateTransformerSpecs({
      mva: s.mva,
      percentZ: s.percentZ,
      vHvKv: s.vHvKv,
      vLvV: s.vLvV,
      vectorGroup: s.vectorGroup
    });

    const inrush = calculateInrushAndHarmonics({
      mva: s.mva,
      percentZ: s.percentZ,
      vHvKv: s.vHvKv,
      vLvV: s.vLvV,
      vectorGroup: s.vectorGroup,
      inrushMultiplier: s.inrushMultiplier,
      switchingAngleDeg: s.switchingAngleDeg,
      remanenceRatio: s.remanenceRatio,
      harmonicBlockThresholdPct: s.harmonicBlockThresholdPct,
      simTimeSec: s.simTimeSec
    });

    const protection = evaluateTransformerProtection({
      specs,
      faultMode: s.faultMode,
      inrushResult: inrush,
      gasVolumeMl: s.gasVolumeMl,
      oilVelocityMs: s.oilVelocityMs
    });

    return {
      specs,
      inrush,
      protection
    };
  }
}));
