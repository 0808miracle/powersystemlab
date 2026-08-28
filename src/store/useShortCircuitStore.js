/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { create } from 'zustand';
import { 
  calculateShortCircuitLab, 
  calculateKappa, 
  getKappaCurvePoints, 
  generateFaultWaveform 
} from '../core/physics/shortcircuit.js';
import { useLabStore } from './useLabStore.js';

export const SHORT_CIRCUIT_PRESETS = [
  {
    id: 'heavy_grid',
    name: 'Heavy 115kV Grid (1000 MVA)',
    desc: 'High short-circuit capacity, X/R = 15, severe bolted 3-phase fault @ Bus 1',
    gridMvaSc: 1000,
    xrRatio: 15,
    faultLocation: 'bus1',
    faultType: '3ph',
    baseVoltageKv: 115,
    lineLengthKm: 20
  },
  {
    id: 'line_midpoint_lg',
    name: 'Line 50% Asymmetrical (L-G)',
    desc: 'Typical single line-to-ground flashover on transmission line midpoint',
    gridMvaSc: 500,
    xrRatio: 10,
    faultLocation: 'line50',
    faultType: 'lg',
    baseVoltageKv: 115,
    lineLengthKm: 30
  },
  {
    id: 'distant_bus2_3ph',
    name: 'Bus 2 Receiving Substation',
    desc: 'Distant 3-phase short circuit attenuated by transmission line impedance',
    gridMvaSc: 400,
    xrRatio: 8,
    faultLocation: 'bus2',
    faultType: '3ph',
    baseVoltageKv: 115,
    lineLengthKm: 40
  },
  {
    id: 'rural_feeder',
    name: 'Rural Feeder (100 MVA, X/R=5)',
    desc: 'Weak grid feeder with low X/R ratio and reduced peak factor κ',
    gridMvaSc: 100,
    xrRatio: 5,
    faultLocation: 'bus2',
    faultType: 'lg',
    baseVoltageKv: 22,
    lineLengthKm: 15
  },
  {
    id: 'line_to_line',
    name: 'Phase-to-Phase (L-L) Fault',
    desc: 'Line-to-line conductor collision (86.6% of 3-phase fault level)',
    gridMvaSc: 750,
    xrRatio: 12,
    faultLocation: 'line50',
    faultType: 'll',
    baseVoltageKv: 115,
    lineLengthKm: 25
  }
];

export const useShortCircuitStore = create((set, get) => ({
  // Grid Parameters (Left Panel)
  gridMvaSc: 500,           // 100 - 1000 MVA
  xrRatio: 10.0,            // 5 - 20
  baseVoltageKv: 115,       // 115, 22, 33, 132, 0.4 kV
  cFactor: 1.10,            // 1.10 max fault, 1.00 min fault

  // Fault Configuration
  faultLocation: 'line50',  // 'bus1', 'line50', 'bus2'
  faultType: '3ph',         // '3ph', 'lg', 'll', 'llg'

  // Transmission Line Parameters
  lineLengthKm: 20,         // 5 - 100 km
  lineRPerKm: 0.12,         // Positive sequence R (Ω/km)
  lineXPerKm: 0.40,         // Positive sequence X (Ω/km)
  lineR0PerKm: 0.36,        // Zero sequence R0 (Ω/km)
  lineX0PerKm: 1.20,        // Zero sequence X0 (Ω/km)

  // Protection / Thermal Parameters
  faultDurationSec: 1.0,    // 0.05s to 2.0s
  breakerIcuKa: 25,         // Standard breaker rated breaking capacity Icu in kA (e.g. 16, 25, 31.5, 40, 50, 63)
  circuitBreakerRatingKA: 25, // Alias

  // UI Navigation Tabs (Right Panel)
  activeTab: 'results',     // 'results', 'kappa_chart', 'waveform', 'sequence', 'theory'

  // Interactive Animation Trigger
  isArcActive: true,

  // Setters
  setGridMvaSc: (val) => set({ gridMvaSc: Math.max(100, Math.min(1000, Number(val))) }),
  setXrRatio: (val) => set({ xrRatio: Math.max(5, Math.min(20, Number(val))) }),
  setBaseVoltageKv: (val) => set({ baseVoltageKv: Number(val) }),
  setFaultLocation: (val) => set({ faultLocation: val }),
  setFaultType: (val) => set({ faultType: val }),
  setLineLengthKm: (val) => set({ lineLengthKm: Math.max(5, Math.min(100, Number(val))) }),
  setLineRPerKm: (val) => set({ lineRPerKm: Math.max(0.01, Number(val)) }),
  setLineXPerKm: (val) => set({ lineXPerKm: Math.max(0.01, Number(val)) }),
  setFaultDurationSec: (val) => set({ faultDurationSec: Math.max(0.05, Math.min(3.0, Number(val))) }),
  setBreakerIcuKa: (val) => set({ breakerIcuKa: Number(val), circuitBreakerRatingKA: Number(val) }),
  setCircuitBreakerRatingKA: (val) => set({ breakerIcuKa: Number(val), circuitBreakerRatingKA: Number(val) }),
  setActiveTab: (tab) => set({ activeTab: tab }),
  toggleArcActive: () => {
    set((state) => ({ isArcActive: !state.isArcActive }));
    useLabStore.getState().recordFaultInjection('shortcircuit_lab');
  },

  triggerFaultSimulation: () => {
    const res = get().getShortCircuitResult();
    const state = get();
    useLabStore.getState().recordFaultInjection('shortcircuit_lab');
    
    useFocusModeStore.getState().startFocusInjection({
      labId: 'shortcircuit_lab',
      faultText: `Injecting ${state.faultType.toUpperCase()} Fault (${res.ikInitialRmskA.toFixed(2)}kA RMS)...`,
      tripTitle: `BOLTED FAULT: Ik'' = ${res.ikInitialRmskA.toFixed(2)}kA • Ip = ${res.ipPeakkA.toFixed(2)}kA`,
      tripMechanism: `IEC 60909 SHORT-CIRCUIT CALCULATION`,
      tripSubtitle: `Line: ${state.lineLengthKm}km • Grid: ${state.gridMvaSc}MVA • X/R: ${res.netXr.toFixed(1)} • κ: ${res.kappa.toFixed(2)}`,
      badges: [
        { label: "Initial RMS Ik''", val: `${res.ikInitialRmskA.toFixed(2)} kA` },
        { label: 'Peak Current Ip', val: `${res.ipPeakkA.toFixed(2)} kA` },
        { label: 'Thermal Joule Ith', val: `${res.ithKa.toFixed(2)} kA` },
        { label: 'Breaking Cap Check', val: res.breakerAdequate ? 'PASS (<= Icu)' : 'OVERLOAD (> Icu)' }
      ],
      replayFn: () => {
        get().triggerFaultSimulation();
      }
    });

    setTimeout(() => {
      useFocusModeStore.getState().markTripped({
        tripTitle: `FAULT ISOLATED: Ik'' = ${res.ikInitialRmskA.toFixed(2)}kA`,
        tripMechanism: `IEC 60909 PROSPECTIVE CURRENT`,
        tripSubtitle: `Calculated at Location: ${state.faultLocation.toUpperCase()}`
      });
    }, 1200);
  },

  // Apply Preset
  applyPreset: (presetId) => {
    const preset = SHORT_CIRCUIT_PRESETS.find((p) => p.id === presetId);
    if (preset) {
      set({
        gridMvaSc: preset.gridMvaSc,
        xrRatio: preset.xrRatio,
        faultLocation: preset.faultLocation,
        faultType: preset.faultType,
        baseVoltageKv: preset.baseVoltageKv,
        lineLengthKm: preset.lineLengthKm
      });
      useLabStore.getState().completeLab('shortcircuit_lab');
    }
  },

  // Compute Results
  getShortCircuitResult: () => {
    const state = get();
    return calculateShortCircuitLab({
      gridMvaSc: state.gridMvaSc,
      xrRatio: state.xrRatio,
      faultLocation: state.faultLocation,
      faultType: state.faultType,
      baseVoltageKv: state.baseVoltageKv,
      lineLengthKm: state.lineLengthKm,
      lineRPerKm: state.lineRPerKm,
      lineXPerKm: state.lineXPerKm,
      lineR0PerKm: state.lineR0PerKm,
      lineX0PerKm: state.lineX0PerKm,
      faultDurationSec: state.faultDurationSec,
      cFactor: state.cFactor,
      breakerIcuKa: state.breakerIcuKa || state.circuitBreakerRatingKA || 25
    });
  },

  // Get Kappa Chart Points
  getKappaCurve: () => {
    return getKappaCurvePoints();
  },

  // Get Waveform Points
  getWaveformData: () => {
    const res = get().getShortCircuitResult();
    return generateFaultWaveform({
      ikInitialRmskA: res.ikInitialRmskA,
      netXr: res.netXr,
      cycles: 6,
      frequencyHz: 50,
      alphaDeg: 0
    });
  }
}));
