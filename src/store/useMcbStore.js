import { create } from 'zustand';
import { applyNodeChanges, applyEdgeChanges } from '../utils/flowUtils.js';
import { 
  mcbTripTime, 
  getMcbTripMechanism, 
  getMcbComparisonMatrix,
  MCB_CURVES 
} from '../core/mcb/mcbPhysics.js';
import { useLabStore } from './useLabStore.js';
import { useFocusModeStore } from './useFocusModeStore.js';
import { triggerPhysicsFeedback } from '../utils/soundEffects.js';
import { updateLabUrlState } from '../utils/deepLink.js';

function syncMcbUrl(state) {
  updateLabUrlState('mcb_lab', {
    curve: state.curve,
    rating: state.ratingA,
    icu: state.icukA,
    voltage: state.systemVoltageV,
    fault: state.faultCurrentA,
    load: state.loadCurrentA,
    mode: state.tccSourceMode
  });
}

// Build initial SLD nodes specifically for MCB Lab
const buildMcbLabNodes = (systemVoltageV = 230, ratingA = 16, loadCurrentA = 10, mcbState = 'ON', curve = 'C', icukA = 6) => [
  {
    id: 'source-1',
    type: 'sourceNode',
    position: { x: 20, y: 120 },
    data: { 
      label: `AC Supply (${systemVoltageV}V)`, 
      voltageKV: systemVoltageV / 1000, 
      voltageV: systemVoltageV,
      mvaSc: 25 
    }
  },
  {
    id: 'mcb-1',
    type: 'mcbNode',
    position: { x: 480, y: 95 },
    data: { 
      label: `MCB Q-1 (Type ${curve})`, 
      ratingA, 
      state: mcbState,
      curve,
      icukA
    }
  },
  {
    id: 'load-1',
    type: 'loadNode',
    position: { x: 1080, y: 120 },
    data: { 
      label: curve === 'D' ? 'Motor / Inrush Load' : curve === 'B' ? 'Electronic Sensitive Feeder' : 'General Sub-Circuit Load', 
      currentA: loadCurrentA,
      voltageV: systemVoltageV
    }
  }
];

const buildMcbLabEdges = (loadCurrentA = 10, isFault = false, faultCurrentA = 120, isTripped = false, ratingA = 16) => {
  const multiple = ratingA > 0 ? faultCurrentA / ratingA : 1;
  const isSevere = multiple >= 3.0;
  const isOverload = multiple >= 1.13;

  const edgeLabel = isTripped 
    ? 'Cu Busbar: 0 A (MCB Open)' 
    : isFault 
    ? `Cu Busbar: ⚡ ${faultCurrentA} A` 
    : `Cu Busbar: ${loadCurrentA} A`;

  const loadEdgeLabel = isTripped
    ? 'XLPE Feeder: 0 A'
    : isFault
    ? `XLPE Feeder: ⚡ ${faultCurrentA} A`
    : `XLPE Feeder: ${loadCurrentA} A`;

  const isGlowing = !isTripped && (isFault || isOverload || loadCurrentA > 0);
  
  let strokeColor = '#5B8DEF';
  let labelTextColor = '#93C5FD';
  if (isTripped) {
    strokeColor = '#475569';
    labelTextColor = '#94A3B8';
  } else if (isFault || isSevere) {
    strokeColor = '#EF4444';
    labelTextColor = '#F87171';
  } else if (isOverload) {
    strokeColor = '#F59E0B';
    labelTextColor = '#FBBF24';
  }

  return [
    {
      id: 'e-source-mcb',
      source: 'source-1',
      target: 'mcb-1',
      animated: isGlowing && !isTripped,
      className: 'cu-conductor-edge',
      label: edgeLabel,
      labelStyle: { fill: labelTextColor, fontWeight: 700, fontFamily: 'IBM Plex Mono, monospace' },
      labelBgPadding: [8, 5],
      labelBgBorderRadius: 6,
      labelBgStyle: { fill: '#0D1322', stroke: strokeColor, strokeWidth: 1 },
      style: {
        stroke: strokeColor,
        strokeWidth: isFault || isSevere ? 6 : 5
      }
    },
    {
      id: 'e-mcb-load',
      source: 'mcb-1',
      target: 'load-1',
      animated: isGlowing && !isTripped,
      className: 'cu-conductor-edge',
      label: loadEdgeLabel,
      labelStyle: { fill: labelTextColor, fontWeight: 700, fontFamily: 'IBM Plex Mono, monospace' },
      labelBgPadding: [8, 5],
      labelBgBorderRadius: 6,
      labelBgStyle: { fill: '#0D1322', stroke: strokeColor, strokeWidth: 1 },
      style: {
        stroke: strokeColor,
        strokeWidth: isFault || isSevere ? 6 : 5
      }
    }
  ];
};

let activeMcbSimInterval = null;

export const useMcbStore = create((set, get) => {
  const defaultCurve = 'C';
  const defaultIn = 16;
  const defaultIcu = 6;
  const defaultSystemVoltageV = 230;
  const defaultLoadCurrentA = 10;
  const defaultFaultCurrentA = 120;

  return {
    // Navigation & View inside MCB Lab
    activeRightTab: 'waveform', // 'waveform' | 'tcc' | 'results' | 'learn'
    tccSourceMode: 'generic', // 'generic' | 'manufacturer'
    setTccSourceMode: (mode) => set({ tccSourceMode: mode }),

    // MCB Setup Parameters
    curve: defaultCurve, // 'B' | 'C' | 'D'
    ratingA: defaultIn, // 6, 10, 16, 20, 32, 63
    icukA: defaultIcu, // 6, 10
    systemVoltageV: defaultSystemVoltageV, // 230, 400

    // Injection Parameters
    loadCurrentA: defaultLoadCurrentA, // 0 - 100 A
    faultCurrentA: defaultFaultCurrentA, // 0 - 1000 A

    // Circuit Graph
    nodes: buildMcbLabNodes(defaultSystemVoltageV, defaultIn, defaultLoadCurrentA, 'ON', defaultCurve, defaultIcu),
    edges: buildMcbLabEdges(defaultLoadCurrentA, false, defaultFaultCurrentA, false),

    // Live State
    mcbState: 'ON', // 'ON' | 'TRIPPED'
    tripMechanism: 'NONE', // 'NONE' | 'THERMAL' | 'MAGNETIC'
    tripTimeSec: null,
    hasInjectedFault: false,
    isFaultActive: false,
    isSimulating: false,
    elapsedTimeSec: 0,
    bimetalTempC: 30, // 25°C to 150°C
    totalI2t: 0,
    timeLapseSpeed: 1, // 0.1 | 0.25 | 0.5 | 1

    // Live TCC marker point
    liveOperatingPoint: { i: defaultFaultCurrentA, t: 0.01 },
    waveformSeries: {
      timeMs: [0, 5, 10, 15, 20],
      currentA: [10, 14.1, 0, -14.1, 0],
      voltageV: [0, 325.2, 0, -325.2, 0]
    },

    // Dynamic Comparison Matrix
    comparisonMatrix: getMcbComparisonMatrix(defaultFaultCurrentA, defaultIn),

    // Setters
    setActiveRightTab: (tab) => set({ activeRightTab: tab }),
    setTimeLapseSpeed: (speed) => set({ timeLapseSpeed: speed }),

    // React Flow handlers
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
        const curve = params.curve || params.type || state.curve;
        const ratingA = params.rating !== undefined ? Number(params.rating) : state.ratingA;
        const icukA = params.icu !== undefined ? Number(params.icu) : state.icukA;
        const systemVoltageV = params.voltage !== undefined ? Number(params.voltage) : state.systemVoltageV;
        const faultCurrentA = params.fault !== undefined ? Number(params.fault) : state.faultCurrentA;
        const loadCurrentA = params.load !== undefined ? Number(params.load) : state.loadCurrentA;
        const tccSourceMode = params.mode || state.tccSourceMode;

        const comp = getMcbComparisonMatrix(faultCurrentA, ratingA);
        const updatedNodes = buildMcbLabNodes(systemVoltageV, ratingA, loadCurrentA, state.mcbState, curve, icukA);
        const updatedEdges = buildMcbLabEdges(loadCurrentA, state.isFaultActive, faultCurrentA, state.mcbState === 'TRIPPED', ratingA);

        return {
          curve,
          ratingA,
          icukA,
          systemVoltageV,
          faultCurrentA,
          loadCurrentA,
          tccSourceMode,
          comparisonMatrix: comp,
          liveOperatingPoint: { i: faultCurrentA, t: 0.01 },
          nodes: updatedNodes,
          edges: updatedEdges
        };
      });
    },

    // Set Curve directly ('B', 'C', 'D')
    setCurve: (curve) => {
      set((state) => {
        const comp = getMcbComparisonMatrix(state.faultCurrentA, state.ratingA);
        const updatedNodes = buildMcbLabNodes(state.systemVoltageV, state.ratingA, state.loadCurrentA, state.mcbState, curve, state.icukA);
        const nextState = { curve, comparisonMatrix: comp, nodes: updatedNodes };
        syncMcbUrl({ ...state, ...nextState });
        return nextState;
      });
    },

    // Set In rating directly
    setRatingA: (ratingA) => {
      set((state) => {
        const numRating = Number(ratingA);
        const comp = getMcbComparisonMatrix(state.faultCurrentA, numRating);
        const updatedNodes = buildMcbLabNodes(state.systemVoltageV, numRating, state.loadCurrentA, state.mcbState, state.curve, state.icukA);
        const nextState = { ratingA: numRating, comparisonMatrix: comp, nodes: updatedNodes };
        syncMcbUrl({ ...state, ...nextState });
        return nextState;
      });
    },

    // Set Icu directly
    setIcu: (icukA) => {
      set((state) => {
        const numIcu = Number(icukA);
        const updatedNodes = buildMcbLabNodes(state.systemVoltageV, state.ratingA, state.loadCurrentA, state.mcbState, state.curve, numIcu);
        const nextState = { icukA: numIcu, nodes: updatedNodes };
        syncMcbUrl({ ...state, ...nextState });
        return nextState;
      });
    },

    // Set System Voltage
    setSystemVoltage: (systemVoltageV) => {
      set((state) => {
        const numV = Number(systemVoltageV);
        const updatedNodes = buildMcbLabNodes(numV, state.ratingA, state.loadCurrentA, state.mcbState, state.curve, state.icukA);
        const nextState = { systemVoltageV: numV, nodes: updatedNodes };
        syncMcbUrl({ ...state, ...nextState });
        return nextState;
      });
    },

    // Update Load Slider
    updateLoadCurrent: (val) => {
      const currentA = Number(val);
      set((state) => {
        const isTripped = state.mcbState === 'TRIPPED';
        const temp = 25 + Math.pow(currentA / state.ratingA, 2) * 20;
        const nextState = {
          loadCurrentA: currentA,
          bimetalTempC: isTripped ? 25 : Math.min(65, Math.round(temp)),
          nodes: buildMcbLabNodes(state.systemVoltageV, state.ratingA, currentA, state.mcbState, state.curve, state.icukA),
          edges: buildMcbLabEdges(currentA, state.isFaultActive, state.faultCurrentA, isTripped, state.ratingA)
        };
        syncMcbUrl({ ...state, ...nextState });
        return nextState;
      });
    },

    // Update Fault Slider
    updateFaultCurrent: (val) => {
      const faultA = Number(val);
      set((state) => {
        const comp = getMcbComparisonMatrix(faultA, state.ratingA);
        const nextState = {
          faultCurrentA: faultA,
          comparisonMatrix: comp,
          liveOperatingPoint: { i: faultA, t: state.elapsedTimeSec > 0 ? state.elapsedTimeSec : 0.01 },
          edges: buildMcbLabEdges(state.loadCurrentA, state.isFaultActive, faultA, state.mcbState === 'TRIPPED', state.ratingA)
        };
        syncMcbUrl({ ...state, ...nextState });
        return nextState;
      });
    },

    // Toggle manual lever on McbNode
    toggleMcbLever: () => {
      const state = get();
      if (state.mcbState === 'ON') {
        // Manually switch OFF/TRIP
        set({
          mcbState: 'TRIPPED',
          isFaultActive: false,
          isSimulating: false,
          tripMechanism: 'NONE',
          nodes: buildMcbLabNodes(state.systemVoltageV, state.ratingA, state.loadCurrentA, 'TRIPPED', state.curve, state.icukA),
          edges: buildMcbLabEdges(state.loadCurrentA, false, state.faultCurrentA, true, state.ratingA)
        });
      } else {
        // Reset lever back to ON
        get().resetMcb();
      }
    },

    // Real Physics MCB Fault Simulation
    triggerFault: () => {
      const state = get();
      if (state.mcbState === 'TRIPPED' || state.isSimulating) return;

      if (activeMcbSimInterval) {
        clearInterval(activeMcbSimInterval);
        activeMcbSimInterval = null;
      }

      const faultI = state.faultCurrentA;
      const In = state.ratingA;
      const curve = state.curve;
      const sysV = state.systemVoltageV;

      // Determine expected trip time & mechanism from physics model
      const expectedTripSec = mcbTripTime(faultI, In, curve);
      const mechanism = getMcbTripMechanism(faultI, In, curve);
      const willTrip = isFinite(expectedTripSec) && expectedTripSec < 3600;
      const multiple = (faultI / In).toFixed(1);
      const timeFormatted = expectedTripSec <= 0.02 ? '0.01s' : (expectedTripSec < 1 ? `${(expectedTripSec * 1000).toFixed(0)}ms` : `${expectedTripSec.toFixed(2)}s`);

      // Initiate Focus Mode with live physics metadata
      useLabStore.getState().recordFaultInjection('mcb_lab');
      triggerPhysicsFeedback('normal', 'mcb');

      useFocusModeStore.getState().startFocusInjection({
        labId: 'mcb_lab',
        faultText: `Injecting ${faultI}A (${multiple}× In)...`,
        tripTitle: `TRIPPED in ${timeFormatted} - ${mechanism}`,
        tripMechanism: mechanism === 'MAGNETIC' ? 'MAGNETIC SOLENOID' : 'BIMETAL THERMAL',
        tripSubtitle: `Curve ${curve} • In = ${In}A • Breaking Capacity ${state.icukA}kA`,
        badges: [
          { label: 'Fault Current', val: `${faultI} A` },
          { label: 'Multiple', val: `${multiple}× In` },
          { label: 'Trip Type', val: mechanism === 'MAGNETIC' ? '⚡ Instantaneous' : '🔥 Bimetal Thermal' },
          { label: 'Arc Energy I²t', val: `${Math.round(Math.pow(faultI, 2) * Math.min(expectedTripSec, 0.05))} A²s` }
        ],
        replayFn: () => {
          get().resetMcb();
          setTimeout(() => {
            get().triggerFault();
          }, 150);
        }
      });

      // Initialize live waveform
      const liveTimeMs = [0];
      const liveCurrentA = [state.loadCurrentA];
      const liveVoltageV = [sysV * Math.sqrt(2)];

      set({
        isFaultActive: true,
        isSimulating: true,
        mcbState: 'ON',
        hasInjectedFault: true,
        bimetalTempC: 30,
        elapsedTimeSec: 0,
        totalI2t: 0,
        tripMechanism: mechanism,
        liveOperatingPoint: { i: faultI, t: 0.01 },
        waveformSeries: { timeMs: liveTimeMs, currentA: liveCurrentA, voltageV: liveVoltageV },
        edges: buildMcbLabEdges(state.loadCurrentA, true, faultI, false, In)
      });

      // Requirement 4: Check if prospective fault current exceeds rated breaking capacity (Icu)
      const isIcuExceeded = faultI > (state.icukA * 1000);
      if (isIcuExceeded) {
        setTimeout(() => {
          set((s) => ({
            mcbState: 'FAILED_EXPLODED',
            isSimulating: false,
            isFaultActive: false,
            tripMechanism: 'ICU_EXCEEDED',
            tripTimeSec: 0.005,
            elapsedTimeSec: 0.005,
            totalI2t: Math.round(Math.pow(faultI, 2) * 0.005),
            bimetalTempC: 300,
            liveOperatingPoint: { i: faultI, t: 0.005 },
            nodes: buildMcbLabNodes(s.systemVoltageV, s.ratingA, s.loadCurrentA, 'TRIPPED', s.curve, s.icukA),
            edges: buildMcbLabEdges(s.loadCurrentA, false, s.faultCurrentA, true, s.ratingA)
          }));
          triggerPhysicsFeedback('explosion', 'mcb');
          useFocusModeStore.getState().markTripped({
            tripTitle: `💥 CATASTROPHIC FAIL — ICU EXCEEDED`,
            tripMechanism: 'EQUIPMENT DESTRUCTION',
            tripSubtitle: `Prospective fault ${faultI}A exceeds rated Icu (${state.icukA}kA)`
          });
        }, 100);
        return;
      }

      // If magnetic trip, it snaps instantaneously (~10ms)
      if (mechanism === 'MAGNETIC') {
        setTimeout(() => {
          const tripTimeMs = 10;
          const finalI2t = Math.round(Math.pow(faultI, 2) * (tripTimeMs / 1000));

          // Generate waveform for instantaneous trip (clears on first current zero crossing)
          const tripWaveTime = [];
          const tripWaveI = [];
          const tripWaveV = [];

          for (let t = 0; t <= 40; t += 0.5) {
            tripWaveTime.push(t);
            if (t <= 10) {
              const i = faultI * Math.sqrt(2) * Math.sin(omega * t);
              const v = sysV * 0.3 * Math.sin(omega * t);
              tripWaveI.push(+i.toFixed(1));
              tripWaveV.push(+v.toFixed(1));
            } else {
              tripWaveI.push(0);
              tripWaveV.push(+(sysV * Math.sqrt(2) * Math.sin(omega * t)).toFixed(1));
            }
          }

          set((s) => ({
            mcbState: 'TRIPPED',
            isSimulating: false,
            isFaultActive: false,
            tripMechanism: 'MAGNETIC',
            tripTimeSec: 0.01,
            elapsedTimeSec: 0.01,
            totalI2t: finalI2t,
            bimetalTempC: 45,
            liveOperatingPoint: { i: faultI, t: 0.01 },
            waveformSeries: {
              timeMs: tripWaveTime,
              currentA: tripWaveI,
              voltageV: tripWaveV
            },
            nodes: buildMcbLabNodes(s.systemVoltageV, s.ratingA, s.loadCurrentA, 'TRIPPED', s.curve, s.icukA),
            edges: buildMcbLabEdges(s.loadCurrentA, false, s.faultCurrentA, true, s.ratingA)
          }));
          
          triggerPhysicsFeedback('magnetic', 'mcb');

          useFocusModeStore.getState().markTripped({
            tripTitle: `TRIPPED in ≤10ms - MAGNETIC`,
            tripMechanism: 'MAGNETIC SOLENOID',
            tripSubtitle: `Instantaneous Clearance • In = ${In}A (${multiple}× In)`
          });

          useLabStore.getState().completeLab('mcb_lab');
        }, 150);
        return;
      }

      // Thermal Overload Simulation Loop (scaled time for good UX: max 3s simulation time)
      const simSpeedMultiplier = expectedTripSec > 3 ? expectedTripSec / 2.5 : 1.0;
      const stepMs = 50;

      activeMcbSimInterval = setInterval(() => {
        const elapsedRealMs = performance.now() - startTime;
        const speed = get().timeLapseSpeed || 1;
        const simTimeSec = (elapsedRealMs / 1000) * simSpeedMultiplier * speed;

        const currentT = Math.max(0.01, +simTimeSec.toFixed(3));
        const currentTemp = 30 + (simTimeSec / Math.max(1, expectedTripSec)) * 95;
        const currentEnergy = Math.round(Math.pow(faultI, 2) * simTimeSec);

        // Generate AC waveform point
        const iInstant = faultI * Math.sqrt(2) * (Math.sin(omega * elapsedRealMs) + 0.1);
        const vInstant = sysV * 0.25 * Math.sin(omega * elapsedRealMs);

        liveTimeMs.push(Math.round(elapsedRealMs));
        liveCurrentA.push(+iInstant.toFixed(1));
        liveVoltageV.push(+vInstant.toFixed(1));

        set({
          bimetalTempC: Math.min(130, Math.round(currentTemp)),
          totalI2t: currentEnergy,
          elapsedTimeSec: currentT,
          liveOperatingPoint: { i: faultI, t: currentT },
          waveformSeries: {
            timeMs: [...liveTimeMs],
            currentA: [...liveCurrentA],
            voltageV: [...liveVoltageV]
          }
        });

        // If current <= 1.13 In, timeout after 2.5s without tripping
        if (!willTrip && simTimeSec > 2.5) {
          clearInterval(activeMcbSimInterval);
          activeMcbSimInterval = null;
          set({
            isSimulating: false,
            mcbState: 'ON',
            tripMechanism: 'NONE',
            bimetalTempC: 50
          });
          triggerPhysicsFeedback('normal', 'mcb');
          return;
        }

        // Trip condition reached
        if (willTrip && simTimeSec >= expectedTripSec) {
          clearInterval(activeMcbSimInterval);
          activeMcbSimInterval = null;

          const finalTripMs = +(expectedTripSec * 1000).toFixed(1);
          const finalI2t = Math.round(Math.pow(faultI, 2) * expectedTripSec);

          set((s) => ({
            mcbState: 'TRIPPED',
            isSimulating: false,
            isFaultActive: false,
            tripMechanism: 'THERMAL',
            tripTimeSec: expectedTripSec,
            elapsedTimeSec: expectedTripSec,
            totalI2t: finalI2t,
            bimetalTempC: 125,
            liveOperatingPoint: { i: faultI, t: expectedTripSec },
            nodes: buildMcbLabNodes(s.systemVoltageV, s.ratingA, s.loadCurrentA, 'TRIPPED', s.curve, s.icukA),
            edges: buildMcbLabEdges(s.loadCurrentA, false, s.faultCurrentA, true, s.ratingA)
          }));

          triggerPhysicsFeedback('thermal', 'mcb');

          useFocusModeStore.getState().markTripped({
            tripTitle: `TRIPPED in ${timeFormatted} - THERMAL`,
            tripMechanism: 'BIMETAL THERMAL DELAY',
            tripSubtitle: `Inverse-Time Clearance • In = ${In}A (${multiple}× In)`
          });

          useLabStore.getState().completeLab('mcb_lab');
        }
      }, stepMs);
    },

    // Reset MCB Lever to ON
    resetMcb: () => {
      if (activeMcbSimInterval) {
        clearInterval(activeMcbSimInterval);
        activeMcbSimInterval = null;
      }

      set((state) => ({
        mcbState: 'ON',
        tripMechanism: 'NONE',
        bimetalTempC: 30,
        isFaultActive: false,
        isSimulating: false,
        hasInjectedFault: false,
        elapsedTimeSec: 0,
        tripTimeSec: null,
        totalI2t: 0,
        waveformSeries: null,
        liveOperatingPoint: { i: state.faultCurrentA, t: 0.01 },
        nodes: buildMcbLabNodes(state.systemVoltageV, state.ratingA, state.loadCurrentA, 'ON', state.curve, state.icukA),
        edges: buildMcbLabEdges(state.loadCurrentA, false, state.faultCurrentA, false, state.ratingA)
      }));
    }
  };
});
