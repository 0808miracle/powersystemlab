/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { create } from 'zustand';
import {
  calculateArcFlash,
  generateEnergyVsTimeCurve,
  generateEnergyVsDistanceCurve
} from '../core/physics/arcflash.js';
import { useLabStore } from './useLabStore.js';
import { useFocusModeStore } from './useFocusModeStore.js';

export const useArcFlashStore = create((set, get) => ({
  // Core Electrical Parameters
  voltageV: 480,              // 208V to 600V
  boltedFaultKa: 25,          // 1 kA to 50 kA
  clearingTimeSec: 0.20,      // 0.05 s to 1.0 s
  gapMm: 25,                  // 13 mm to 32 mm
  workingDistanceMm: 450,     // 300 mm to 1200 mm (default 450mm = 18")
  electrodeConfig: 'VCB',      // 'VCB', 'VCBB', or 'HCB'
  config: 'box',              // 'box' (VCB/Switchgear/Panel) or 'open_air' (VOA)
  grounding: 'solidly_grounded', // 'solidly_grounded' or 'ungrounded'

  // Dynamic Blast Simulation State
  isBlasting: false,
  blastProgress: 0,           // 0 to 1
  autoResetTimer: null,
  soundEnabled: true,

  // UI State
  activeTab: 'energy_time',   // 'energy_time', 'energy_dist', 'ppe_label', 'standards'
  activeScenarioId: 'mcc_480v',

  // Setters
  setVoltageV: (val) => set({ voltageV: Number(val), activeScenarioId: 'custom' }),
  setBoltedFaultKa: (val) => set({ boltedFaultKa: Math.min(50, Math.max(1, Number(val))), activeScenarioId: 'custom' }),
  setClearingTimeSec: (val) => set({ clearingTimeSec: Math.min(1.0, Math.max(0.05, Number(val))), activeScenarioId: 'custom' }),
  setGapMm: (val) => set({ gapMm: Math.min(35, Math.max(10, Number(val))), activeScenarioId: 'custom' }),
  setWorkingDistanceMm: (val) => set({ workingDistanceMm: Math.min(1200, Math.max(300, Number(val))), activeScenarioId: 'custom' }),
  setElectrodeConfig: (val) => set({ electrodeConfig: val, activeScenarioId: 'custom' }),
  setConfig: (val) => set({ config: val, activeScenarioId: 'custom' }),
  setGrounding: (val) => set({ grounding: val, activeScenarioId: 'custom' }),
  setActiveTab: (tab) => set({ activeTab: tab }),
  setSoundEnabled: (val) => set({ soundEnabled: typeof val === 'function' ? val(get().soundEnabled) : val }),

  // Presets
  applyScenario: (scenarioId) => {
    if (scenarioId === 'mcc_480v') {
      set({
        voltageV: 480,
        boltedFaultKa: 22,
        clearingTimeSec: 0.15,
        gapMm: 25,
        workingDistanceMm: 450,
        electrodeConfig: 'VCB',
        config: 'box',
        grounding: 'solidly_grounded',
        activeScenarioId: 'mcc_480v'
      });
    } else if (scenarioId === 'switchgear_main') {
      set({
        voltageV: 480,
        boltedFaultKa: 40,
        clearingTimeSec: 0.50,
        gapMm: 32,
        workingDistanceMm: 610,
        electrodeConfig: 'VCB',
        config: 'box',
        grounding: 'solidly_grounded',
        activeScenarioId: 'switchgear_main'
      });
    } else if (scenarioId === 'panelboard_208v') {
      set({
        voltageV: 208,
        boltedFaultKa: 12,
        clearingTimeSec: 0.08,
        gapMm: 25,
        workingDistanceMm: 450,
        electrodeConfig: 'VCB',
        config: 'box',
        grounding: 'solidly_grounded',
        activeScenarioId: 'panelboard_208v'
      });
    } else if (scenarioId === 'open_air_feeder') {
      set({
        voltageV: 600,
        boltedFaultKa: 30,
        clearingTimeSec: 0.25,
        gapMm: 25,
        workingDistanceMm: 450,
        electrodeConfig: 'VCB',
        config: 'open_air',
        grounding: 'solidly_grounded',
        activeScenarioId: 'open_air_feeder'
      });
    } else if (scenarioId === 'optical_relay') {
      set({
        voltageV: 480,
        boltedFaultKa: 35,
        clearingTimeSec: 0.04,
        gapMm: 25,
        workingDistanceMm: 450,
        electrodeConfig: 'VCB',
        config: 'box',
        grounding: 'solidly_grounded',
        activeScenarioId: 'optical_relay'
      });
    }
  },

  // Interactive Blast Simulation Trigger
  triggerArcFlash: () => {
    const s = get();
    if (s.isBlasting) return;

    // Web Audio Sound synthesis for realistic electrical explosion
    if (s.soundEnabled && typeof window !== 'undefined') {
      try {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) {
          const ctx = new AudioCtx();
          
          // Noise buffer for blast rush
          const bufferSize = ctx.sampleRate * 0.4;
          const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
          const data = buffer.getChannelData(0);
          for (let i = 0; i < bufferSize; i++) {
            data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 0.15));
          }

          const noise = ctx.createBufferSource();
          noise.buffer = buffer;

          // Low-pass filter for thunderous explosion boom
          const filter = ctx.createBiquadFilter();
          filter.type = 'lowpass';
          filter.frequency.setValueAtTime(350, ctx.currentTime);
          filter.frequency.exponentialRampToValueAtTime(40, ctx.currentTime + 0.35);

          // Sub-bass oscillator
          const osc = ctx.createOscillator();
          osc.type = 'sawtooth';
          osc.frequency.setValueAtTime(120, ctx.currentTime);
          osc.frequency.exponentialRampToValueAtTime(30, ctx.currentTime + 0.35);

          const gainNode = ctx.createGain();
          gainNode.gain.setValueAtTime(0.8, ctx.currentTime);
          gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.4);

          noise.connect(filter);
          filter.connect(gainNode);
          osc.connect(gainNode);
          gainNode.connect(ctx.destination);

          noise.start();
          osc.start();
          noise.stop(ctx.currentTime + 0.4);
          osc.stop(ctx.currentTime + 0.4);
        }
      } catch (e) {
        console.warn('Audio Context blast error:', e);
      }
    }

    const result = get().getArcFlashResult();
    const incidentEnergy = result?.incidentEnergyCal?.toFixed(1) || '12.4';
    const arcFlashBoundary = result?.arcFlashBoundaryMm ? (result.arcFlashBoundaryMm / 1000).toFixed(2) : '1.85';
    const ppeCategory = result?.ppeCategory ? `Category ${result.ppeCategory}` : 'Category 2';

    useLabStore.getState().recordFaultInjection('arcflash_lab');

    useFocusModeStore.getState().startFocusInjection({
      labId: 'arcflash_lab',
      faultText: `Simulating ${s.boltedFaultKa}kA Arc Blast @ ${s.voltageV}V (${(s.clearingTimeSec * 1000).toFixed(0)}ms)...`,
      tripTitle: `ARC BLAST DETONATED • ${incidentEnergy} cal/cm²`,
      tripMechanism: `IEEE 1584-2018 ARC INCIDENT`,
      tripSubtitle: `PPE Level: ${ppeCategory} • Arc Boundary: ${arcFlashBoundary}m • Distance: ${s.workingDistanceMm}mm`,
      badges: [
        { label: 'Incident Energy', val: `${incidentEnergy} cal/cm²` },
        { label: 'PPE Required', val: ppeCategory },
        { label: 'Arc Flash Boundary', val: `${arcFlashBoundary} m` },
        { label: 'Clearing Time', val: `${(s.clearingTimeSec * 1000).toFixed(0)} ms` }
      ],
      replayFn: () => {
        get().triggerArcFlash();
      }
    });

    set({ isBlasting: true, blastProgress: 0 });

    const startTime = Date.now();
    const duration = 1200; // 1.2 seconds animation

    const interval = setInterval(() => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(1, elapsed / duration);
      set({ blastProgress: progress });

      if (progress >= 1) {
        clearInterval(interval);
        set({ isBlasting: false, blastProgress: 0 });
        useFocusModeStore.getState().markTripped({
          tripTitle: `ARC QUENCHED • ${incidentEnergy} cal/cm²`,
          tripMechanism: `IEEE 1584 INCIDENT RELEASE`,
          tripSubtitle: `Thermal Flash Hazard Cleared • Boundary ${arcFlashBoundary}m`
        });
        useLabStore.getState().completeLab('arcflash_lab');
      }
    }, 30);
  },

  // Calculation Selector
  getArcFlashResult: () => {
    const s = get();
    return calculateArcFlash({
      voltageV: s.voltageV,
      boltedFaultKa: s.boltedFaultKa,
      clearingTimeSec: s.clearingTimeSec,
      gapMm: s.gapMm,
      workingDistanceMm: s.workingDistanceMm,
      electrodeConfig: s.electrodeConfig,
      config: s.config,
      grounding: s.grounding
    });
  },

  // Chart Data Selectors
  getEnergyVsTimeData: () => {
    const s = get();
    return generateEnergyVsTimeCurve({
      voltageV: s.voltageV,
      boltedFaultKa: s.boltedFaultKa,
      gapMm: s.gapMm,
      workingDistanceMm: s.workingDistanceMm,
      electrodeConfig: s.electrodeConfig,
      config: s.config,
      grounding: s.grounding
    });
  },

  getEnergyVsDistanceData: () => {
    const s = get();
    return generateEnergyVsDistanceCurve({
      voltageV: s.voltageV,
      boltedFaultKa: s.boltedFaultKa,
      clearingTimeSec: s.clearingTimeSec,
      gapMm: s.gapMm,
      electrodeConfig: s.electrodeConfig,
      config: s.config,
      grounding: s.grounding
    });
  }
}));
