/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { create } from 'zustand';
import { 
  simulateMotorStarting, 
  generateComparisonCurves, 
  calculateMotorSpecs 
} from '../core/physics/motor.js';
import { useLabStore } from './useLabStore.js';

export const useMotorStore = create((set, get) => ({
  // Core Parameters
  motorKw: 37,              // 5 to 200 kW
  startMethod: 'dol',       // 'dol', 'star_delta', 'soft_starter', 'vfd'
  loadTorquePercent: 100,   // 20% to 150%
  voltageV: 400,            // 400V 3-Phase
  frequencyHz: 50,          // 50Hz
  polePairs: 2,             // 4-Pole (1500 RPM sync)

  // Upstream Infrastructure
  cableSizeMm2: null,       // null = auto based on 1.25x In
  breakerRatingA: null,     // null = auto based on 1.15x In
  mcbCurve: 'D',            // 'B', 'C', 'D', 'MCCB' (default D-curve for motors)

  // Simulation & Animation State
  simTimeSec: 0.1,          // 0 to 10.0s timeline position
  isPlaying: false,         // Auto-playing time evolution
  playbackSpeed: 1.0,       // 0.5x, 1.0x, 2.0x
  activeTab: 'current_chart', // 'current_chart', 'comparison', 'thermal', 'learn'
  showComparisonOverlay: false, // Overlay all 4 starting curves

  // Setters & Actions
  setMotorKw: (kw) => {
    const validKw = Math.max(5, Math.min(200, Number(kw) || 37));
    set({ motorKw: validKw, cableSizeMm2: null, breakerRatingA: null });
  },

  setStartMethod: (method) => {
    set({ startMethod: method, simTimeSec: 0.1 });
    useLabStore.getState().completeLab('motor_lab');
  },

  setLoadTorquePercent: (val) => {
    set({ loadTorquePercent: Math.max(20, Math.min(150, Number(val) || 100)) });
  },

  setSimTimeSec: (val) => {
    set({ simTimeSec: Math.max(0, Math.min(10.0, Number(val) || 0)) });
  },

  setCableSizeMm2: (val) => {
    set({ cableSizeMm2: val ? Number(val) : null });
  },

  setBreakerRatingA: (val) => {
    set({ breakerRatingA: val ? Number(val) : null });
  },

  setMcbCurve: (curve) => {
    set({ mcbCurve: curve });
  },

  setActiveTab: (tab) => set({ activeTab: tab }),
  setShowComparisonOverlay: (val) => set({ showComparisonOverlay: val }),

  // Simulation Controls
  startSimulation: () => {
    set({ isPlaying: true, simTimeSec: 0 });
    useLabStore.getState().recordFaultInjection('motor_lab');
  },

  pauseSimulation: () => {
    set({ isPlaying: false });
  },

  resumeSimulation: () => {
    set({ isPlaying: true });
  },

  resetSimulation: () => {
    set({ isPlaying: false, simTimeSec: 0.1 });
  },

  stepTime: (deltaSec) => {
    const current = get().simTimeSec;
    const next = current + deltaSec;
    if (next >= 10.0) {
      set({ simTimeSec: 10.0, isPlaying: false });
    } else {
      set({ simTimeSec: next });
    }
  },

  // Computed Evaluation Selectors
  getMotorResult: () => {
    const state = get();
    return simulateMotorStarting({
      motorKw: state.motorKw,
      startMethod: state.startMethod,
      loadTorquePercent: state.loadTorquePercent,
      simTimeSec: state.simTimeSec,
      voltageV: state.voltageV,
      cableSizeMm2: state.cableSizeMm2,
      breakerRatingA: state.breakerRatingA,
      mcbCurve: state.mcbCurve
    });
  },

  getComparisonData: () => {
    const state = get();
    return generateComparisonCurves(state.motorKw, state.loadTorquePercent, state.voltageV);
  }
}));
