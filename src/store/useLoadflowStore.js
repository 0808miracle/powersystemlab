/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { create } from 'zustand';
import { 
  solve2BusLoadFlow, 
  solve3BusLoadFlow,
  LOADFLOW_PRESETS, 
  generatePvNoseCurve,
  calculate1IterationTeaching,
  checkEN50160
} from '../core/loadflow/loadflowPhysics.js';
import { useLabStore } from './useLabStore.js';

export const useLoadflowStore = create((set, get) => ({
  // Topology Mode: '2-BUS' | '3-BUS'
  busCount: 2, // 2 or 3
  setBusCount: (val) => set({ busCount: Number(val) }),

  // Grid / Source (Bus 1 - Slack)
  sourceVoltagePu: 1.0,
  gridMva: 1000,
  sBaseMva: 100,
  baseVoltageKv: 115,

  // Transmission Line 1-2 (2-Bus and 3-Bus)
  rPu: 0.05,
  xPu: 0.15,
  lengthKm: 25,
  lineRatingMva: 50,

  // Bus 2 Load Demand & Local Shunt Capacitor
  loadActiveMw: 25,
  loadReactiveMvar: 12,
  qCapMvar: 0, // Shunt capacitor supplying Q locally

  // 3-Bus Specific Parameters
  hasRingTie: true, // Ring connection between Bus 1 and Bus 3
  r23: 0.03,
  x23: 0.10,
  lineRating23: 40,
  r13: 0.05,
  x13: 0.15,
  lineRating13: 40,
  load3Mw: 15,
  load3Mvar: 8,
  qCap3Mvar: 0,

  // Animation & UI State
  animationSpeed: 1,
  showPhasorModal: false,
  activeTab: 'summary', // 'summary' | 'iteration' | 'nose_curve' | 'theory' | 'en50160'

  // Actions
  setSourceVoltagePu: (val) => set({ sourceVoltagePu: Number(val) }),
  setGridMva: (val) => set({ gridMva: Number(val) }),
  setBaseVoltageKv: (val) => set({ baseVoltageKv: Number(val) }),
  setRPu: (val) => set({ rPu: Number(val) }),
  setXPu: (val) => set({ xPu: Number(val) }),
  setLengthKm: (val) => set({ lengthKm: Number(val) }),
  setLineRatingMva: (val) => set({ lineRatingMva: Number(val) }),
  setLoadActiveMw: (val) => set({ loadActiveMw: Number(val) }),
  setLoadReactiveMvar: (val) => set({ loadReactiveMvar: Number(val) }),
  setQCapMvar: (val) => set({ qCapMvar: Number(val) }),
  
  // 3-Bus Actions
  setHasRingTie: (val) => set({ hasRingTie: Boolean(val) }),
  setLoad3Mw: (val) => set({ load3Mw: Number(val) }),
  setLoad3Mvar: (val) => set({ load3Mvar: Number(val) }),
  setQCap3Mvar: (val) => set({ qCap3Mvar: Number(val) }),
  
  setActiveTab: (tab) => set({ activeTab: tab }),

  loadPreset: (presetId) => {
    const preset = LOADFLOW_PRESETS.find((p) => p.id === presetId);
    if (preset) {
      set({
        sourceVoltagePu: preset.params.sourceVoltagePu,
        gridMva: preset.params.gridMva,
        sBaseMva: preset.params.sBaseMva,
        baseVoltageKv: preset.params.baseVoltageKv,
        rPu: preset.params.rPu,
        xPu: preset.params.xPu,
        lengthKm: preset.params.lengthKm,
        lineRatingMva: preset.params.lineRatingMva,
        loadActiveMw: preset.params.loadActiveMw,
        loadReactiveMvar: preset.params.loadReactiveMvar,
        qCapMvar: preset.params.qCapMvar || 0
      });
      useLabStore.getState().recordFaultInjection('loadflow_lab');
    }
  },

  resetDefaults: () => {
    set({
      busCount: 2,
      sourceVoltagePu: 1.0,
      gridMva: 1000,
      sBaseMva: 100,
      baseVoltageKv: 115,
      rPu: 0.05,
      xPu: 0.15,
      lengthKm: 25,
      lineRatingMva: 50,
      loadActiveMw: 25,
      loadReactiveMvar: 12,
      qCapMvar: 0,
      hasRingTie: true,
      load3Mw: 15,
      load3Mvar: 8,
      qCap3Mvar: 0
    });
  },

  getLoadFlowResult: () => {
    const state = get();
    if (state.busCount === 3) {
      return solve3BusLoadFlow({
        sourceVoltagePu: state.sourceVoltagePu,
        sBaseMva: state.sBaseMva,
        baseVoltageKv: state.baseVoltageKv,
        r12: state.rPu,
        x12: state.xPu,
        lineRating12: state.lineRatingMva,
        r23: state.r23,
        x23: state.x23,
        lineRating23: state.lineRating23,
        hasRingTie: state.hasRingTie,
        r13: state.r13,
        x13: state.x13,
        lineRating13: state.lineRating13,
        load2Mw: state.loadActiveMw,
        load2Mvar: state.loadReactiveMvar,
        qCap2Mvar: state.qCapMvar,
        load3Mw: state.load3Mw,
        load3Mvar: state.load3Mvar,
        qCap3Mvar: state.qCap3Mvar
      });
    }

    return solve2BusLoadFlow({
      sourceVoltagePu: state.sourceVoltagePu,
      sBaseMva: state.sBaseMva,
      baseVoltageKv: state.baseVoltageKv,
      rPu: state.rPu,
      xPu: state.xPu,
      lengthKm: state.lengthKm,
      lineRatingMva: state.lineRatingMva,
      loadActiveMw: state.loadActiveMw,
      loadReactiveMvar: state.loadReactiveMvar,
      qCapMvar: state.qCapMvar
    });
  },

  get1IterationResult: () => {
    const state = get();
    return calculate1IterationTeaching({
      v1Mag: state.sourceVoltagePu,
      v1AngleDeg: 0.0,
      v2InitMag: 1.0,
      v2InitAngleDeg: 0.0,
      r: state.rPu,
      x: state.xPu,
      pLoad: state.loadActiveMw / state.sBaseMva,
      qLoad: state.loadReactiveMvar / state.sBaseMva,
      sBaseMva: state.sBaseMva,
      vBaseKv: state.baseVoltageKv,
      qCapMvar: state.qCapMvar
    });
  },

  getPvCurve: () => {
    const state = get();
    const res = get().getLoadFlowResult();
    return generatePvNoseCurve({
      sourceVoltagePu: state.sourceVoltagePu,
      sBaseMva: state.sBaseMva,
      rPu: state.rPu,
      xPu: state.xPu,
      powerFactor: res.powerFactor || 0.9,
      maxP: 80,
      steps: 80
    });
  }
}));

