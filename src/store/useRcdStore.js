/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { create } from 'zustand';
import { 
  RCD_TYPES, 
  RCD_RATINGS_IN, 
  RCD_SENSITIVITIES,
  FAULT_WAVEFORMS,
  canRcdDetectWaveform,
  calculateRcdTripTime,
  getIec60479BodyZone,
  generateRcdWaveformPoints,
  getDirectContactProtection,
  getTypeDetectionStatus
} from '../core/rcd/rcdPhysics.js';
import { useLabStore } from './useLabStore.js';
import { useFocusModeStore } from './useFocusModeStore.js';

let activeRcdTimeout = null;

export const useRcdStore = create((set, get) => ({
  // RCD Specification State
  rcdType: 'A', // 'AC' | 'A' | 'F' | 'B'
  ratingIn: 40, // 25 | 40 | 63 A
  sensitivityMa: 30, // 30 | 100 | 300 mA

  // Simulation & Fault Parameters
  leakageCurrentMa: 0, // 0 to 500 mA
  leakageWaveform: 'ac', // 'ac' | 'pulsed_dc' | 'high_freq' | 'smooth_dc'
  loadCurrentA: 10, // Normal appliance current (A)
  systemVoltageV: 230, // Phase-to-Neutral Voltage (V)
  bodyResistanceOhm: 1000, // Standard body impedance (wet/dry touch) per IEC 60479

  // Circuit & Physical States
  rcdState: 'CLOSED', // 'CLOSED' | 'TRIPPED' | 'TEST_TRIP'
  personTouching: true, // Person touching the metallic appliance casing
  isInsulationFaultActive: false, // Internal L to chassis fault
  isInjecting: false,
  tripTimeMs: null,
  tripReason: '',
  tripTimestamp: null,
  isTestButtonPressed: false,

  // Actions
  setRcdType: (type) => {
    const valid = RCD_TYPES[type] ? type : 'A';
    set({ rcdType: valid });
    get().recalculateState();
  },

  setRatingIn: (rating) => {
    set({ ratingIn: rating });
  },

  setSensitivityMa: (sensitivity) => {
    set({ sensitivityMa: sensitivity });
    get().recalculateState();
  },

  setLeakageCurrentMa: (val) => {
    const num = Math.max(0, Math.min(500, Number(val)));
    set({ 
      leakageCurrentMa: num,
      isInsulationFaultActive: num > 0
    });
    get().recalculateState();
  },

  setLeakageWaveform: (wf) => {
    set({ leakageWaveform: wf });
    get().recalculateState();
  },

  setPersonTouching: (touching) => {
    set({ personTouching: touching });
  },

  setIsInsulationFaultActive: (active) => {
    set({ 
      isInsulationFaultActive: active,
      leakageCurrentMa: active ? (get().leakageCurrentMa === 0 ? 45 : get().leakageCurrentMa) : 0
    });
    get().recalculateState();
  },

  // Recalculates live status without immediately latching a trip unless injecting or active
  recalculateState: () => {
    const { rcdType, sensitivityMa, leakageCurrentMa, leakageWaveform, rcdState } = get();
    
    if (rcdState === 'TRIPPED' || rcdState === 'TEST_TRIP') {
      return;
    }

    const isDetectable = canRcdDetectWaveform(rcdType, leakageWaveform);
    const tripEval = calculateRcdTripTime(leakageCurrentMa, sensitivityMa, isDetectable);

    if (tripEval.willTrip && leakageCurrentMa >= sensitivityMa) {
      // Automatic trip when leakage exceeds sensitivity
      set({
        rcdState: 'TRIPPED',
        tripTimeMs: tripEval.tripTimeMs,
        tripReason: tripEval.reason,
        tripTimestamp: Date.now()
      });
    }
  },

  // Injects leakage current with animation and precise millisecond trip timing
  injectLeakage: (customMa = null) => {
    if (activeRcdTimeout) {
      clearTimeout(activeRcdTimeout);
    }

    const currentMa = customMa !== null ? customMa : (get().leakageCurrentMa === 0 ? 50 : get().leakageCurrentMa);
    const { rcdType, sensitivityMa, leakageWaveform } = get();

    const isDetectable = canRcdDetectWaveform(rcdType, leakageWaveform);
    const tripEval = calculateRcdTripTime(currentMa, sensitivityMa, isDetectable);
    const tripFormatted = tripEval.tripTimeMs ? `${tripEval.tripTimeMs}ms` : '30ms';

    useLabStore.getState().recordFaultInjection('rcd_lab');

    useFocusModeStore.getState().startFocusInjection({
      labId: 'rcd_lab',
      faultText: `Injecting ${currentMa}mA (${leakageWaveform.toUpperCase()}) Leakage...`,
      tripTitle: tripEval.willTrip ? `TRIPPED in ${tripFormatted} - RESIDUAL CURRENT` : `NO TRIP - BLIND TO WAVEFORM`,
      tripMechanism: `TYPE ${rcdType} RCD (IΔn = ${sensitivityMa}mA)`,
      tripSubtitle: tripEval.reason,
      badges: [
        { label: 'Leakage Current', val: `${currentMa} mA` },
        { label: 'Sensitivity IΔn', val: `${sensitivityMa} mA` },
        { label: 'Waveform Type', val: leakageWaveform.toUpperCase() },
        { label: 'RCD Core Type', val: `Type ${rcdType}` }
      ],
      replayFn: () => {
        get().resetRcd();
        setTimeout(() => {
          get().injectLeakage(currentMa);
        }, 150);
      }
    });

    set({
      leakageCurrentMa: currentMa,
      isInsulationFaultActive: true,
      isInjecting: true,
      rcdState: 'CLOSED',
      tripTimeMs: null,
      tripReason: 'Evaluating toroid core flux imbalance ΔΦ...'
    });

    if (tripEval.willTrip) {
      // Simulate realistic physical trip latency (e.g., 20-35ms scaled visually for human eye)
      activeRcdTimeout = setTimeout(() => {
        set({
          rcdState: 'TRIPPED',
          isInjecting: false,
          tripTimeMs: tripEval.tripTimeMs,
          tripReason: tripEval.reason,
          tripTimestamp: Date.now()
        });
        useFocusModeStore.getState().markTripped({
          tripTitle: `TRIPPED in ${tripFormatted} - RESIDUAL CURRENT`,
          tripMechanism: `TYPE ${rcdType} TOROID FLUX TRIP`,
          tripSubtitle: `Current imbalance ΔI = ${currentMa}mA tripped sensitive polarized relay in ${tripFormatted}`
        });
        useLabStore.getState().completeLab('rcd_lab');
      }, Math.max(80, tripEval.tripTimeMs * 3));
    } else {
      activeRcdTimeout = setTimeout(() => {
        set({
          isInjecting: false,
          tripReason: tripEval.reason
        });
        useFocusModeStore.getState().markTripped({
          tripTitle: `RCD BLIND / NO TRIP`,
          tripMechanism: `TYPE ${rcdType} SATURATION / BLINDNESS`,
          tripSubtitle: `Type ${rcdType} core cannot detect ${leakageWaveform.toUpperCase()} DC component. Shock hazard!`
        });
      }, 300);
    }
  },

  // Simulates pressing the physical "T" test resistor button
  pressTestButton: () => {
    if (activeRcdTimeout) clearTimeout(activeRcdTimeout);
    
    set({
      isTestButtonPressed: true,
      isInjecting: true,
      rcdState: 'CLOSED'
    });

    activeRcdTimeout = setTimeout(() => {
      set({
        rcdState: 'TEST_TRIP',
        isTestButtonPressed: false,
        isInjecting: false,
        tripTimeMs: 18,
        tripReason: 'Test "T" button depressed: bypassed 1.4× IΔn current through toroid. Mechanical release latch verified OK.',
        tripTimestamp: Date.now()
      });
    }, 120);
  },

  // Resets the RCD lever back to ON (Closed)
  resetRcd: () => {
    if (activeRcdTimeout) clearTimeout(activeRcdTimeout);
    set({
      rcdState: 'CLOSED',
      isInjecting: false,
      tripTimeMs: null,
      tripReason: '',
      isTestButtonPressed: false
    });
  },

  // Quick scenario loader for contractors & apprentices
  loadPreset: (preset) => {
    if (activeRcdTimeout) clearTimeout(activeRcdTimeout);
    set({
      ...preset,
      rcdState: 'CLOSED',
      isInjecting: false,
      tripTimeMs: null,
      tripReason: ''
    });
    // Trigger injection for the preset
    setTimeout(() => {
      get().injectLeakage(preset.leakageCurrentMa);
    }, 50);
  },

  // Computed state getters
  getComputedStatus: () => {
    const { 
      rcdType, 
      ratingIn, 
      sensitivityMa, 
      leakageCurrentMa, 
      leakageWaveform, 
      rcdState, 
      loadCurrentA, 
      systemVoltageV, 
      tripTimeMs,
      personTouching
    } = get();

    const isTripped = rcdState === 'TRIPPED' || rcdState === 'TEST_TRIP';
    const isDetectable = canRcdDetectWaveform(rcdType, leakageWaveform);
    const tripEval = calculateRcdTripTime(leakageCurrentMa, sensitivityMa, isDetectable);
    
    // Physical currents
    const liveCurrentA = isTripped ? 0 : loadCurrentA + (leakageCurrentMa / 1000);
    const neutralCurrentA = isTripped ? 0 : loadCurrentA;
    const residualCurrentMa = isTripped ? 0 : leakageCurrentMa;
    const residualCurrentA = residualCurrentMa / 1000;

    // Body shock physics (if person is touching)
    const bodyCurrentMa = personTouching ? (isTripped ? 0 : leakageCurrentMa) : 0;
    const bodyHazard = getIec60479BodyZone(bodyCurrentMa, tripTimeMs || 40);

    // Toroid Core Balance Flux Imbalance ΔΦ (relative arbitrary units)
    const fluxImbalance = isTripped ? 0 : (residualCurrentMa / 30); // 1.0 at 30mA

    const directContact = getDirectContactProtection(sensitivityMa);
    const typeDetection = getTypeDetectionStatus(rcdType, leakageWaveform);

    return {
      isTripped,
      isDetectable,
      tripEval,
      liveCurrentA,
      neutralCurrentA,
      residualCurrentMa,
      residualCurrentA,
      bodyCurrentMa,
      bodyHazard,
      fluxImbalance,
      directContact,
      typeDetection,
      rcdTypeData: RCD_TYPES[rcdType] || RCD_TYPES.A
    };
  },

  getWaveformPoints: () => {
    const { 
      loadCurrentA, 
      leakageCurrentMa, 
      leakageWaveform, 
      sensitivityMa, 
      rcdState, 
      tripTimeMs 
    } = get();

    return generateRcdWaveformPoints({
      loadCurrentA,
      leakageCurrentMa,
      waveformType: leakageWaveform,
      sensitivityMa,
      isTripped: rcdState === 'TRIPPED' || rcdState === 'TEST_TRIP',
      tripTimeMs: tripTimeMs || 28,
      numCycles: 3,
      pointsPerCycle: 60
    });
  }
}));
