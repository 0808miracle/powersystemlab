import { preserveNodePositions } from '../utils/preserveNodePositions.js';
import { create } from 'zustand';
import { applyNodeChanges, applyEdgeChanges } from '../utils/flowUtils.js';
import {
  calculateMccbTripTime,
  generateMccbWaveforms,
  MCCB_RATINGS,
  MCCB_ICU_OPTIONS,
  MCCB_ICS_PERCENTAGES
} from '../core/mccb/mccbPhysics.js';
import { useLabStore } from './useLabStore.js';
import { useFocusModeStore } from './useFocusModeStore.js';
import { triggerPhysicsFeedback } from '../utils/soundEffects.js';
import { updateLabUrlState } from '../utils/deepLink.js';

function syncMccbUrl(state) {
  updateLabUrlState('mccb_lab', {
    unit: state.tripUnitType,
    rating: state.ratingA,
    ir: state.irMultiplier,
    isd: state.isdMultiplier,
    tsd: state.tsdSec,
    ii: state.iiMultiplier,
    icu: state.icukA,
    voltage: state.systemVoltageV,
    fault: state.faultCurrentA,
    load: state.loadCurrentA,
    mode: state.tccSourceMode
  });
}

// Build initial SLD nodes specifically for MCCB Lab
const buildMccbLabNodes = ({
  systemVoltageV = 400,
  ratingA = 100,
  loadCurrentA = 60,
  mccbState = 'ON',
  tripUnitType = 'ELECTRONIC_LSI',
  irMultiplier = 0.8,
  isdMultiplier = 5.0,
  tsdSec = 0.2,
  iiMultiplier = 8.0,
  icukA = 36,
  icsPercent = 100
}) => [
    {
      id: 'source-1',
      type: 'sourceNode',
      position: { x: 20, y: 120 },
      data: {
        label: `3Φ Main Bus (${systemVoltageV}V)`,
        voltageKV: systemVoltageV / 1000,
        voltageV: systemVoltageV,
        mvaSc: 35
      }
    },
    {
      id: 'mccb-1',
      type: 'mccbNode',
      position: { x: 470, y: 80 },
      data: {
        label: `MCCB QF-1 (Frame ${ratingA}A)`,
        ratingA,
        state: mccbState,
        tripUnitType,
        irMultiplier,
        isdMultiplier,
        tsdSec,
        iiMultiplier,
        icukA,
        icsPercent,
        Ir: ratingA * irMultiplier,
        Isd: ratingA * irMultiplier * isdMultiplier,
        Ii: ratingA * irMultiplier * iiMultiplier
      }
    },
    {
      id: 'load-1',
      type: 'loadNode',
      position: { x: 1080, y: 120 },
      data: {
        label: 'Main Distribution Feeder Load',
        currentA: loadCurrentA,
        voltageV: systemVoltageV
      }
    }
  ];

const buildMccbLabEdges = (loadCurrentA = 60, isFault = false, faultCurrentA = 1500, isTripped = false) => {
  const currentVal = isTripped ? 0 : isFault ? faultCurrentA : loadCurrentA;
  const edgeLabel = isTripped
    ? '0 A (MCCB Tripped / Open)'
    : isFault
      ? `⚡ Fault: ${(faultCurrentA >= 1000 ? (faultCurrentA / 1000).toFixed(1) + ' kA' : faultCurrentA + ' A')}`
      : `${loadCurrentA} A`;

  const isGlowing = currentVal > 0;
  const strokeColor = isTripped ? '#475569' : isFault ? '#EF4444' : '#10B981';

  return [
    {
      id: 'e-source-mccb',
      type: 'busbar',
      source: 'source-1',
      target: 'mccb-1',
      animated: isGlowing,
      className: 'cu-conductor-edge',
      style: {
        stroke: strokeColor,
        strokeWidth: isFault ? 6 : 5,
        filter: isGlowing ? `drop-shadow(0 0 ${isFault ? '8px rgba(239, 68, 68, 0.7)' : '5px rgba(16, 185, 129, 0.5)'})` : 'none'
      }
    },
    {
      id: 'e-mccb-load',
      type: 'busbar',
      source: 'mccb-1',
      target: 'load-1',
      animated: isGlowing && !isTripped,
      className: 'cu-conductor-edge',
      style: {
        stroke: strokeColor,
        strokeWidth: isFault ? 6 : 5,
        filter: isGlowing ? `drop-shadow(0 0 ${isFault ? '8px rgba(239, 68, 68, 0.7)' : '5px rgba(16, 185, 129, 0.5)'})` : 'none'
      }
    }
  ];
};

let activeMccbSimInterval = null;

export const useMccbStore = create((set, get) => {
  const defaultParams = {
    tripUnitType: 'ELECTRONIC_LSI',
    ratingA: 100,
    irMultiplier: 0.8,
    isdMultiplier: 6.0,
    tsdSec: 0.2,
    iiMultiplier: 10.0,
    icukA: 36,
    icsPercent: 100,
    systemVoltageV: 400,
    loadCurrentA: 60,
    faultCurrentA: 500,
    mccbState: 'ON'
  };

  const initialTrip = calculateMccbTripTime({
    tripUnitType: defaultParams.tripUnitType,
    ratingA: defaultParams.ratingA,
    currentA: defaultParams.faultCurrentA,
    irMultiplier: defaultParams.irMultiplier,
    isdMultiplier: defaultParams.isdMultiplier,
    tsdSec: defaultParams.tsdSec,
    iiMultiplier: defaultParams.iiMultiplier,
    icukA: defaultParams.icukA
  });

  return {
    // Navigation inside MCCB Lab
    activeRightTab: 'waveform', // 'waveform' | 'tcc' | 'results' | 'learn'
    tccSourceMode: 'generic', // 'generic' | 'manufacturer'
    timeLapseSpeed: 1,
    simProgressPercent: 0,
    elapsedTimeSec: 0,
    predictedTripSec: null,
    setTccSourceMode: (mode) => set({ tccSourceMode: mode }),
    setTimeLapseSpeed: (speed) => set({ timeLapseSpeed: speed }),

    // Parameters
    tripUnitType: defaultParams.tripUnitType,
    ratingA: defaultParams.ratingA,
    irMultiplier: defaultParams.irMultiplier,
    isdMultiplier: defaultParams.isdMultiplier,
    tsdSec: defaultParams.tsdSec,
    iiMultiplier: defaultParams.iiMultiplier,
    icukA: defaultParams.icukA,
    icsPercent: defaultParams.icsPercent,
    systemVoltageV: defaultParams.systemVoltageV,
    loadCurrentA: defaultParams.loadCurrentA,
    faultCurrentA: defaultParams.faultCurrentA,

    // Circuit Graph
    nodes: buildMccbLabNodes(defaultParams),
    edges: buildMccbLabEdges(defaultParams.loadCurrentA, false, defaultParams.faultCurrentA, false),

    // Live State & Breaking / Withstand Assessment
    mccbState: 'ON',
    tripMechanism: 'NONE',
    tripZone: null,
    tripRegion: initialTrip.region,
    tripTimeSec: null,
    isFaultActive: false,
    isSimulating: false,
    hasInjectedFault: false,
    isIcuExceeded: initialTrip.isIcuExceeded,
    isIcwExceeded: initialTrip.isIcwExceeded,
    canBreak: initialTrip.canBreak,
    tLOnlySec: initialTrip.tLOnlySec,
    sDelaySec: initialTrip.sDelaySec,
    iTripSec: initialTrip.iTripSec,
    IcwA: initialTrip.IcwA,
    totalI2t: 0,
    waveformSeries: null,

    // Actions
    setActiveRightTab: (tab) => set({ activeRightTab: tab }),

    onNodesChange: (changes) => set((state) => ({
      nodes: applyNodeChanges(changes, state.nodes)
    })),
    onEdgesChange: (changes) => set((state) => ({
      edges: applyEdgeChanges(changes, state.edges)
    })),

    // Hydrate state from URL search params
    hydrateFromUrl: (params) => {
      if (!params || Object.keys(params).length === 0) return;
      set((state) => {
        const tripUnitType = params.unit || state.tripUnitType;
        const ratingA = params.rating !== undefined ? Number(params.rating) : state.ratingA;
        const irMultiplier = params.ir !== undefined ? Number(params.ir) : state.irMultiplier;
        const isdMultiplier = params.isd !== undefined ? Number(params.isd) : state.isdMultiplier;
        const tsdSec = params.tsd !== undefined ? Number(params.tsd) : state.tsdSec;
        const iiMultiplier = params.ii !== undefined ? Number(params.ii) : state.iiMultiplier;
        const icukA = params.icu !== undefined ? Number(params.icu) : state.icukA;
        const systemVoltageV = params.voltage !== undefined ? Number(params.voltage) : state.systemVoltageV;
        const faultCurrentA = params.fault !== undefined ? Number(params.fault) : state.faultCurrentA;
        const loadCurrentA = params.load !== undefined ? Number(params.load) : state.loadCurrentA;
        const tccSourceMode = params.mode || state.tccSourceMode;

        const nextState = {
          ...state,
          tripUnitType,
          ratingA,
          irMultiplier,
          isdMultiplier,
          tsdSec,
          iiMultiplier,
          icukA,
          systemVoltageV,
          faultCurrentA,
          loadCurrentA,
          tccSourceMode
        };

        return {
          ...nextState,
          nodes: preserveNodePositions(get().nodes, buildMccbLabNodes(nextState)),
          edges: buildMccbLabEdges(loadCurrentA, state.isFaultActive, faultCurrentA, state.mccbState === 'TRIPPED')
        };
      });
    },

    setTripUnitType: (type) => {
      set((state) => {
        const nextState = { ...state, tripUnitType: type };
        syncMccbUrl(nextState);
        return {
          tripUnitType: type,
          nodes: preserveNodePositions(get().nodes, buildMccbLabNodes(nextState))
        };
      });
    },

    setRatingA: (rating) => {
      set((state) => {
        const nextState = { ...state, ratingA: Number(rating) };
        syncMccbUrl(nextState);
        return {
          ratingA: Number(rating),
          nodes: preserveNodePositions(get().nodes, buildMccbLabNodes(nextState))
        };
      });
    },

    setIrMultiplier: (val) => {
      set((state) => {
        const nextState = { ...state, irMultiplier: Number(val) };
        syncMccbUrl(nextState);
        return {
          irMultiplier: Number(val),
          nodes: preserveNodePositions(get().nodes, buildMccbLabNodes(nextState))
        };
      });
    },

    setIsdMultiplier: (val) => {
      set((state) => {
        const nextState = { ...state, isdMultiplier: Number(val) };
        syncMccbUrl(nextState);
        return {
          isdMultiplier: Number(val),
          nodes: preserveNodePositions(get().nodes, buildMccbLabNodes(nextState))
        };
      });
    },

    setTsdSec: (val) => {
      set((state) => {
        const nextState = { ...state, tsdSec: Number(val) };
        syncMccbUrl(nextState);
        return {
          tsdSec: Number(val),
          nodes: preserveNodePositions(get().nodes, buildMccbLabNodes(nextState))
        };
      });
    },

    setIiMultiplier: (val) => {
      set((state) => {
        const nextState = { ...state, iiMultiplier: Number(val) };
        syncMccbUrl(nextState);
        return {
          iiMultiplier: Number(val),
          nodes: preserveNodePositions(get().nodes, buildMccbLabNodes(nextState))
        };
      });
    },

    setIcukA: (val) => {
      set((state) => {
        const nextState = { ...state, icukA: Number(val) };
        syncMccbUrl(nextState);
        return {
          icukA: Number(val),
          nodes: preserveNodePositions(get().nodes, buildMccbLabNodes(nextState))
        };
      });
    },

    setIcsPercent: (val) => {
      set((state) => {
        const nextState = { ...state, icsPercent: Number(val) };
        syncMccbUrl(nextState);
        return {
          icsPercent: Number(val),
          nodes: preserveNodePositions(get().nodes, buildMccbLabNodes(nextState))
        };
      });
    },

    setLoadCurrentA: (val) => {
      set((state) => {
        const load = Number(val);
        const nextState = { ...state, loadCurrentA: load };
        syncMccbUrl(nextState);
        return {
          loadCurrentA: load,
          edges: buildMccbLabEdges(load, state.isFaultActive, state.faultCurrentA, state.mccbState === 'TRIPPED'),
          nodes: preserveNodePositions(get().nodes, buildMccbLabNodes(nextState))
        };
      });
    },

    setFaultCurrentA: (val) => {
      set((state) => {
        const fault = Number(val);
        const tripCalc = calculateMccbTripTime({
          tripUnitType: state.tripUnitType,
          ratingA: state.ratingA,
          currentA: fault,
          irMultiplier: state.irMultiplier,
          isdMultiplier: state.isdMultiplier,
          tsdSec: state.tsdSec,
          iiMultiplier: state.iiMultiplier,
          icukA: state.icukA
        });

        const nextState = { ...state, faultCurrentA: fault };
        syncMccbUrl(nextState);

        return {
          faultCurrentA: fault,
          isIcuExceeded: tripCalc.isIcuExceeded,
          isIcwExceeded: tripCalc.isIcwExceeded,
          canBreak: tripCalc.canBreak,
          tripRegion: tripCalc.region,
          tLOnlySec: tripCalc.tLOnlySec,
          sDelaySec: tripCalc.sDelaySec,
          iTripSec: tripCalc.iTripSec,
          IcwA: tripCalc.IcwA,
          edges: buildMccbLabEdges(state.loadCurrentA, state.isFaultActive, fault, state.mccbState === 'TRIPPED')
        };
      });
    },

    // Inject Fault Simulation
    injectFault: () => {
      const state = get();
      if (activeMccbSimInterval) {
        clearInterval(activeMccbSimInterval);
      }

      // Calculate Trip Timing per LSI Engine
      const tripResult = calculateMccbTripTime({
        tripUnitType: state.tripUnitType,
        ratingA: state.ratingA,
        currentA: state.faultCurrentA,
        irMultiplier: state.irMultiplier,
        isdMultiplier: state.isdMultiplier,
        tsdSec: state.tsdSec,
        iiMultiplier: state.iiMultiplier,
        icukA: state.icukA
      });

      const multiple = (state.faultCurrentA / state.ratingA).toFixed(1);
      const tripTimeFormatted = tripResult.tripTimeSec ? (tripResult.tripTimeSec < 0.05 ? '0.02s' : tripResult.tripTimeSec < 1 ? `${(tripResult.tripTimeSec * 1000).toFixed(0)}ms` : `${tripResult.tripTimeSec.toFixed(2)}s`) : '0.20s';

      // Start Focus Mode
      useLabStore.getState().recordFaultInjection('mccb_lab');
      triggerPhysicsFeedback('normal', 'mccb');

      useFocusModeStore.getState().startFocusInjection({
        labId: 'mccb_lab',
        faultText: `Injecting ${state.faultCurrentA}A (${multiple}× In)...`,
        tripTitle: `TRIPPED in ${tripTimeFormatted} - ${tripResult.region || 'LSI TRIP'}`,
        tripMechanism: 'ELECTRONIC TRIP UNIT (LSI)',
        tripSubtitle: `Frame In = ${state.ratingA}A • Ir = ${(state.ratingA * state.irMultiplier).toFixed(0)}A • Icu = ${state.icukA}kA`,
        badges: [
          { label: 'Fault Current', val: `${state.faultCurrentA} A` },
          { label: 'Multiple', val: `${multiple}× In` },
          { label: 'Protection Zone', val: tripResult.zone || 'Short-Time (Isd)' },
          { label: 'Breaking Capacity', val: `${state.icukA} kA` }
        ],
        replayFn: () => {
          get().resetMccb();
          setTimeout(() => {
            get().injectFault();
          }, 150);
        }
      });

      // Generate Waveform series
      const waveforms = generateMccbWaveforms({
        currentA: state.faultCurrentA,
        systemVoltageV: state.systemVoltageV,
        tripTimeSec: tripResult.isTripped ? tripResult.tripTimeSec : 0.5,
        tripMechanism: tripResult.tripMechanism
      });

      set({
        isFaultActive: true,
        isSimulating: true,
        hasInjectedFault: true,
        mccbState: 'ON',
        tripMechanism: 'NONE',
        tripZone: null,
        tripRegion: tripResult.region,
        tripTimeSec: null,
        isIcuExceeded: tripResult.isIcuExceeded,
        isIcwExceeded: tripResult.isIcwExceeded,
        canBreak: tripResult.canBreak,
        tLOnlySec: tripResult.tLOnlySec,
        sDelaySec: tripResult.sDelaySec,
        iTripSec: tripResult.iTripSec,
        IcwA: tripResult.IcwA,
        waveformSeries: waveforms,
        edges: buildMccbLabEdges(state.loadCurrentA, true, state.faultCurrentA, false),
        nodes: preserveNodePositions(get().nodes, buildMccbLabNodes({ ...state, mccbState: 'ON' }))
      });

      // Animate trip delay with live slow-motion progress ticks (timeLapseSpeed: 0.1..1)
      const totalVisualMs = tripResult.isTripped
        ? Math.min(3000, Math.max(250, tripResult.tripTimeSec * 1000))
        : 2000;
      let elapsedVisualMs = 0;

      set({
        simProgressPercent: 0,
        elapsedTimeSec: 0,
        predictedTripSec: tripResult.isTripped ? tripResult.tripTimeSec : null
      });

      activeMccbSimInterval = setInterval(() => {
        const speed = get().timeLapseSpeed || 1;
        elapsedVisualMs += 50 * speed;
        const pct = Math.min(100, Math.round((elapsedVisualMs / totalVisualMs) * 100));

        if (elapsedVisualMs < totalVisualMs) {
          set({
            simProgressPercent: pct,
            elapsedTimeSec: +(elapsedVisualMs / 1000).toFixed(2)
          });
          return;
        }

        clearInterval(activeMccbSimInterval);
        activeMccbSimInterval = null;

        if (tripResult.isTripped) {
          set({
            mccbState: 'TRIPPED',
            tripMechanism: tripResult.tripMechanism,
            tripZone: tripResult.zone,
            tripRegion: tripResult.region,
            tripTimeSec: tripResult.tripTimeSec,
            isFaultActive: false,
            isSimulating: false,
            simProgressPercent: 100,
            totalI2t: waveforms.totalI2t,
            edges: buildMccbLabEdges(state.loadCurrentA, false, state.faultCurrentA, true),
            nodes: preserveNodePositions(get().nodes, buildMccbLabNodes({ ...state, mccbState: 'TRIPPED' }))
          });

          if (tripResult.isIcuExceeded) {
            triggerPhysicsFeedback('explosion', 'mccb');
          } else if (tripResult.tripMechanism === 'LONG_TIME' || tripResult.tripMechanism === 'THERMAL') {
            triggerPhysicsFeedback('thermal', 'mccb');
          } else {
            triggerPhysicsFeedback('magnetic', 'mccb');
          }

          useFocusModeStore.getState().markTripped({
            tripTitle: `TRIPPED in ${tripTimeFormatted} - ${tripResult.region || 'LSI'}`,
            tripMechanism: 'ELECTRONIC TRIP UNIT (LSI)',
            tripSubtitle: `Cleared in ${tripTimeFormatted} • ${tripResult.zone || 'Pick-up exceeded'}`
          });

          useLabStore.getState().completeLab('mccb_lab');
        } else {
          // No trip (overload below Ir boundary or normal load)
          triggerPhysicsFeedback('normal', 'mccb');
          set({
            isFaultActive: false,
            isSimulating: false,
            simProgressPercent: 0,
            tripMechanism: 'NONE',
            tripZone: 'Circuit Withstood (I < 1.05 Ir)',
            edges: buildMccbLabEdges(state.loadCurrentA, false, state.faultCurrentA, false),
            nodes: preserveNodePositions(get().nodes, buildMccbLabNodes({ ...state, mccbState: 'ON' }))
          });
        }
      }, 50);
    },

    // Reset MCCB
    resetMccb: () => {
      if (activeMccbSimInterval) {
        clearInterval(activeMccbSimInterval);
      }
      const state = get();
      const tripCalc = calculateMccbTripTime({
        tripUnitType: state.tripUnitType,
        ratingA: state.ratingA,
        currentA: state.faultCurrentA,
        irMultiplier: state.irMultiplier,
        isdMultiplier: state.isdMultiplier,
        tsdSec: state.tsdSec,
        iiMultiplier: state.iiMultiplier,
        icukA: state.icukA
      });

      set({
        mccbState: 'ON',
        tripMechanism: 'NONE',
        tripZone: null,
        tripRegion: tripCalc.region,
        tripTimeSec: null,
        isFaultActive: false,
        isSimulating: false,
        simProgressPercent: 0,
        elapsedTimeSec: 0,
        predictedTripSec: null,
        hasInjectedFault: false,
        isIcuExceeded: tripCalc.isIcuExceeded,
        isIcwExceeded: tripCalc.isIcwExceeded,
        canBreak: tripCalc.canBreak,
        tLOnlySec: tripCalc.tLOnlySec,
        sDelaySec: tripCalc.sDelaySec,
        iTripSec: tripCalc.iTripSec,
        IcwA: tripCalc.IcwA,
        edges: buildMccbLabEdges(state.loadCurrentA, false, state.faultCurrentA, false),
        nodes: preserveNodePositions(get().nodes, buildMccbLabNodes({ ...state, mccbState: 'ON' }))
      });
    }
  };
});
