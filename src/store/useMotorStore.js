/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { create } from 'zustand';
import {
  simulateMotorStarting,
  generateComparisonCurves,
  generateTorqueSpeedCurve,
  calculateMotorSpecs
} from '../core/physics/motor.js';
import { useLabStore } from './useLabStore.js';

export const MOTOR_TEST_SCENARIOS = [
  { id: 'normal_start', label: 'Normal Start', desc: '37 kW Star-Delta Pump (Healthy)' },
  { id: 'undersized_c_breaker', label: 'C-Curve Trip', desc: '15 kW DOL with 32A C-Curve MCB' },
  { id: 'star_delta_stall', label: 'Y-Δ Stall', desc: '37 kW Star-Delta on 140% Heavy Load' },
  { id: 'single_phase_loss', label: 'Phase Loss', desc: 'Phase C Open -> OLR Thermal Trip' },
  { id: 'weak_tx_sag', label: 'Weak Tx Sag', desc: '75 kW DOL on 150 kVA Tx (120m Cable)' }
];

export const useMotorStore = create((set, get) => ({
  motorKw: 37,
  startMethod: 'dol',
  loadProfile: 'constant_torque',
  loadTorquePercent: 100,
  voltageV: 400,
  polePairs: 2,

  txKva: 500,
  txZkPercent: 5.0,
  cableSizeMm2: null,
  cableLengthM: 30,
  breakerRatingA: null,
  mcbCurve: 'D',
  olrClass: '10',
  starDeltaTimerSec: 4.0,
  singlePhaseLoss: false,

  simTimeSec: 0,
  isPlaying: false,
  manualBreakerOpen: false,
  simSpeed: 1, // 0.05 | 0.1 | 0.25 | 0.5 | 1
  activeTab: 'current_chart', // 'current_chart' | 'speed_torque' | 'protection' | 'learn'
  showComparisonOverlay: false,
  activeScenario: 'normal_start',

  setSimSpeed: (spd) => set({ simSpeed: spd }),
  setManualBreakerOpen: (val) => set((s) => ({
    manualBreakerOpen: Boolean(val),
    isPlaying: val ? false : s.isPlaying,
    simTimeSec: val ? 0 : s.simTimeSec
  })),
  toggleManualBreaker: () => set((s) => {
    const nextOpen = !s.manualBreakerOpen;
    return {
      manualBreakerOpen: nextOpen,
      isPlaying: nextOpen ? false : s.isPlaying,
      simTimeSec: nextOpen ? 0 : s.simTimeSec
    };
  }),

  applyScenario: (scenarioId) => {
    if (scenarioId === 'undersized_c_breaker') {
      set({
        activeScenario: scenarioId,
        motorKw: 15,
        startMethod: 'dol',
        loadProfile: 'constant_torque',
        loadTorquePercent: 100,
        txKva: 500,
        txZkPercent: 5.0,
        cableSizeMm2: null,
        cableLengthM: 30,
        breakerRatingA: 32,
        mcbCurve: 'C',
        olrClass: '10',
        singlePhaseLoss: false,
        simTimeSec: 0,
        isPlaying: true
      });
    } else if (scenarioId === 'star_delta_stall') {
      set({
        activeScenario: scenarioId,
        motorKw: 37,
        startMethod: 'star_delta',
        loadProfile: 'heavy_overload',
        loadTorquePercent: 140,
        txKva: 500,
        txZkPercent: 5.0,
        cableSizeMm2: null,
        cableLengthM: 30,
        breakerRatingA: null,
        mcbCurve: 'MCCB',
        olrClass: '10A',
        singlePhaseLoss: false,
        simTimeSec: 0,
        isPlaying: true
      });
    } else if (scenarioId === 'single_phase_loss') {
      set({
        activeScenario: scenarioId,
        motorKw: 37,
        startMethod: 'dol',
        loadProfile: 'constant_torque',
        loadTorquePercent: 100,
        txKva: 500,
        txZkPercent: 5.0,
        cableSizeMm2: null,
        cableLengthM: 30,
        breakerRatingA: null,
        mcbCurve: 'MCCB',
        olrClass: '10A',
        singlePhaseLoss: true,
        simTimeSec: 0,
        isPlaying: true
      });
    } else if (scenarioId === 'weak_tx_sag') {
      set({
        activeScenario: scenarioId,
        motorKw: 75,
        startMethod: 'dol',
        loadProfile: 'constant_torque',
        loadTorquePercent: 100,
        txKva: 150,
        txZkPercent: 8.0,
        cableSizeMm2: 50,
        cableLengthM: 120,
        breakerRatingA: null,
        mcbCurve: 'MCCB',
        olrClass: '10',
        singlePhaseLoss: false,
        simTimeSec: 0,
        isPlaying: true
      });
    } else {
      set({
        activeScenario: 'normal_start',
        motorKw: 37,
        startMethod: 'star_delta',
        loadProfile: 'pump_fan',
        loadTorquePercent: 85,
        txKva: 500,
        txZkPercent: 5.0,
        cableSizeMm2: null,
        cableLengthM: 30,
        breakerRatingA: null,
        mcbCurve: 'MCCB',
        olrClass: '10',
        singlePhaseLoss: false,
        simTimeSec: 0,
        isPlaying: true
      });
    }
  },

  setMotorKw: (kw) => {
    const validKw = Math.max(5, Math.min(200, Number(kw) || 37));
    const specs = calculateMotorSpecs(validKw, get().voltageV);
    const nextCurve = specs.recommendedBreakerA > 63 ? 'MCCB' : (get().mcbCurve === 'MCCB' ? 'D' : get().mcbCurve);
    set({
      motorKw: validKw,
      cableSizeMm2: null,
      breakerRatingA: null,
      mcbCurve: nextCurve,
      simTimeSec: 0,
      isPlaying: false
    });
  },

  setStartMethod: (method) => {
    set({ startMethod: method, simTimeSec: 0, isPlaying: false });
    useLabStore.getState().completeLab('motor_lab');
  },

  setLoadProfile: (profileId, defaultPercent) => {
    set({
      loadProfile: profileId,
      loadTorquePercent: defaultPercent ?? get().loadTorquePercent,
      simTimeSec: 0,
      isPlaying: false
    });
  },

  setLoadTorquePercent: (val) => {
    set({
      loadTorquePercent: Math.max(5, Math.min(180, Number(val) || 100)),
      simTimeSec: 0,
      isPlaying: false
    });
  },

  setCableSizeMm2: (val) => set({ cableSizeMm2: val ? Number(val) : null, simTimeSec: 0, isPlaying: false }),
  setCableLengthM: (val) => set({ cableLengthM: Math.max(5, Math.min(300, Number(val) || 30)), simTimeSec: 0, isPlaying: false }),
  setTxKva: (val) => set({ txKva: Math.max(100, Math.min(2500, Number(val) || 500)), simTimeSec: 0, isPlaying: false }),
  setTxZkPercent: (val) => set({ txZkPercent: Math.max(3, Math.min(10, Number(val) || 5)), simTimeSec: 0, isPlaying: false }),

  setBreakerRatingA: (val) => {
    const rating = val ? Number(val) : null;
    const effectiveRating = rating || calculateMotorSpecs(get().motorKw, get().voltageV).recommendedBreakerA;
    const nextCurve = effectiveRating > 63 ? 'MCCB' : (get().mcbCurve === 'MCCB' ? 'D' : get().mcbCurve);
    set({ breakerRatingA: rating, mcbCurve: nextCurve, simTimeSec: 0, isPlaying: false });
  },

  setMcbCurve: (curve) => {
    const effectiveRating = get().breakerRatingA || calculateMotorSpecs(get().motorKw, get().voltageV).recommendedBreakerA;
    const compliantCurve = effectiveRating > 63 ? 'MCCB' : curve;
    set({ mcbCurve: compliantCurve, simTimeSec: 0, isPlaying: false });
  },

  setOlrClass: (olrClass) => set({ olrClass, simTimeSec: 0, isPlaying: false }),
  setStarDeltaTimerSec: (sec) => set({ starDeltaTimerSec: Math.max(1.0, Math.min(8.0, Number(sec) || 4.0)), simTimeSec: 0, isPlaying: false }),
  setSinglePhaseLoss: (val) => set({ singlePhaseLoss: Boolean(val), simTimeSec: 0, isPlaying: false }),
  setSimTimeSec: (val) => set({ simTimeSec: Math.max(0, Math.min(10.0, Number(val) || 0)) }),
  setActiveTab: (tab) => set({ activeTab: tab }),
  setShowComparisonOverlay: (val) => set({ showComparisonOverlay: val }),

  startSimulation: () => {
    const t = get().simTimeSec;
    set({ isPlaying: true, manualBreakerOpen: false, simTimeSec: t >= 9.95 ? 0 : t });
    useLabStore.getState().recordFaultInjection('motor_lab');
  },

  pauseSimulation: () => set({ isPlaying: false }),
  resumeSimulation: () => set({ isPlaying: true, manualBreakerOpen: false }),
  resetSimulation: () => set({ isPlaying: false, manualBreakerOpen: false, simTimeSec: 0, singlePhaseLoss: false }),

  stepTime: (deltaSec) => {
    const current = get().simTimeSec;
    const next = current + deltaSec;
    if (next >= 10.0) {
      set({ simTimeSec: 10.0, isPlaying: false });
    } else {
      set({ simTimeSec: next });
    }
  },

  getMotorResult: () => {
    const s = get();
    const gridFreqHz = useLabStore.getState().gridFreqHz || 50;
    return simulateMotorStarting({
      motorKw: s.motorKw,
      startMethod: s.startMethod,
      loadProfile: s.loadProfile,
      loadTorquePercent: s.loadTorquePercent,
      simTimeSec: s.simTimeSec,
      voltageV: s.voltageV,
      frequencyHz: gridFreqHz,
      cableSizeMm2: s.cableSizeMm2,
      cableLengthM: s.cableLengthM,
      txKva: s.txKva,
      txZkPercent: s.txZkPercent,
      breakerRatingA: s.breakerRatingA,
      mcbCurve: s.mcbCurve,
      olrClass: s.olrClass,
      starDeltaTimerSec: s.starDeltaTimerSec,
      singlePhaseLoss: s.singlePhaseLoss
    });
  },

  getTorqueSpeedData: () => {
    const s = get();
    const gridFreqHz = useLabStore.getState().gridFreqHz || 50;
    return generateTorqueSpeedCurve({
      motorKw: s.motorKw,
      startMethod: s.startMethod,
      loadProfile: s.loadProfile,
      loadTorquePercent: s.loadTorquePercent,
      voltageV: s.voltageV,
      frequencyHz: gridFreqHz,
      singlePhaseLoss: s.singlePhaseLoss
    });
  },

  getComparisonData: () => {
    const s = get();
    const gridFreqHz = useLabStore.getState().gridFreqHz || 50;
    return generateComparisonCurves(s.motorKw, s.loadTorquePercent, s.voltageV, gridFreqHz);
  }
}));
