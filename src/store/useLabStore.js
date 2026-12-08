import { create } from 'zustand';
import { applyNodeChanges, applyEdgeChanges } from '../utils/flowUtils.js';
import { 
  getPreArcingTime, 
  updateThermal, 
  checkConventional, 
  getFuseByRating, 
  simulateFuseTransients,
  generateFuseEventRecord,
  getComparisonMatrix,
  NH_SIZES,
  FUSE_TYPES
} from '../core/fuse/fusePhysics.js';
import { getBreakingResult } from '../core/fuse/voltageEffect.js';
import { LAB_XP_CONFIG } from '../core/learning/progressConfig.js';
import { fireLabCompletionConfetti } from '../utils/confetti.js';
import { useFocusModeStore } from './useFocusModeStore.js';
import { triggerPhysicsFeedback } from '../utils/soundEffects.js';
import { updateLabUrlState } from '../utils/deepLink.js';
import { trackGaEvent } from '../utils/analytics.js';

function syncFuseUrl(state) {
  updateLabUrlState('fuse_lab', {
    type: state.fuseType,
    nh: state.nhSize,
    rating: state.fuseRatingA,
    voltage: state.systemVoltageV,
    fault: state.faultCurrentA,
    load: state.loadCurrentA,
    mode: state.tccSourceMode
  });
}

const PROGRESS_STORAGE_KEY = 'powercalc_learning_progress_v1';

function loadPersistedProgress() {
  try {
    const raw = typeof window !== 'undefined' ? localStorage.getItem(PROGRESS_STORAGE_KEY) : null;
    if (!raw) {
      return {
        completedLabs: [],
        injectedLabs: [],
        xp: 0,
        streak: 1,
        lastActiveDate: new Date().toISOString().split('T')[0],
        labTimeSpent: {}
      };
    }
    const data = JSON.parse(raw);
    const today = new Date().toISOString().split('T')[0];
    let streak = data.streak || 1;
    const lastDate = data.lastActiveDate;
    
    if (lastDate && lastDate !== today) {
      const last = new Date(lastDate);
      const curr = new Date(today);
      const diffDays = Math.floor((curr - last) / (1000 * 60 * 60 * 24));
      if (diffDays === 1) {
        streak += 1;
      } else if (diffDays > 1) {
        streak = 1;
      }
    }

    return {
      completedLabs: Array.isArray(data.completedLabs) ? data.completedLabs : [],
      injectedLabs: Array.isArray(data.injectedLabs) ? data.injectedLabs : [],
      xp: typeof data.xp === 'number' ? data.xp : 0,
      streak,
      lastActiveDate: today,
      labTimeSpent: typeof data.labTimeSpent === 'object' && data.labTimeSpent !== null ? data.labTimeSpent : {}
    };
  } catch (e) {
    return {
      completedLabs: [],
      injectedLabs: [],
      xp: 0,
      streak: 1,
      lastActiveDate: new Date().toISOString().split('T')[0],
      labTimeSpent: {}
    };
  }
}

function savePersistedProgress(state) {
  try {
    if (typeof window === 'undefined') return;
    const payload = {
      completedLabs: state.completedLabs,
      injectedLabs: state.injectedLabs,
      xp: state.xp,
      streak: state.streak,
      lastActiveDate: state.lastActiveDate,
      labTimeSpent: state.labTimeSpent
    };
    localStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(payload));
  } catch (e) {
    console.warn('Failed to save learning progress to localStorage', e);
  }
}

// Build initial SLD nodes specifically for Fuse Lab (compact spacing so fitView renders larger, readable text)
const buildFuseLabNodes = (systemVoltageV = 400, fuseRatingA = 32, loadCurrentA = 20, fuseState = 'INTACT', fuseType = 'gG', nhSize = '00') => [
  {
    id: 'source-1',
    type: 'sourceNode',
    position: { x: 20, y: 110 },
    data: { 
      label: `AC Supply (${systemVoltageV}V)`, 
      voltageKV: systemVoltageV / 1000, 
      voltageV: systemVoltageV,
      mvaSc: 50 
    }
  },
  {
    id: 'fuse-1',
    type: 'fuseNode',
    position: { x: 500, y: 75 },
    data: { 
      label: `Fuse F-1 (${fuseType})`, 
      ratingA: fuseRatingA, 
      state: fuseState,
      fuseType,
      nhSize
    }
  },
  {
    id: 'load-1',
    type: 'loadNode',
    position: { x: 1140, y: 110 },
    data: { 
      label: fuseType === 'aM' ? 'Motor Load Feeder' : 'Feeder Load', 
      currentA: loadCurrentA,
      voltageV: systemVoltageV
    }
  }
];

const buildFuseLabEdges = (loadCurrentA = 20, isFault = false, faultCurrentA = 300, isBlown = false, isExploded = false, fuseRatingA = 32) => {
  const activeCurrentA = isBlown ? 0 : isFault ? faultCurrentA : loadCurrentA;
  const multiple = fuseRatingA > 0 ? activeCurrentA / fuseRatingA : 1;
  
  // Edge flow stroke color: Blue <1.13x In, Amber 1.13-3x In, Red >3x In, Grey 0A post-clear
  let edgeStroke = '#3B82F6'; // Blue normal load
  if (isBlown) {
    edgeStroke = '#475569'; // Grey post-clear
  } else if (isExploded || multiple >= 3.0) {
    edgeStroke = '#EF4444'; // Red fault surge
  } else if (multiple >= 1.13) {
    edgeStroke = '#F59E0B'; // Amber overload
  }

  const edgeLabel = isExploded 
    ? `Cu Busbar: ${faultCurrentA}A (ARC RESTRIKE)` 
    : isBlown 
    ? 'Cu Busbar: 0A (Open)' 
    : isFault 
    ? `Cu Busbar: ⚡ ${faultCurrentA}A` 
    : `Cu Busbar: ${loadCurrentA}A`;

  const isAnimated = !isBlown && activeCurrentA > 0;

  return [
    {
      id: 'e-source-fuse',
      source: 'source-1',
      target: 'fuse-1',
      animated: isAnimated,
      className: 'cu-conductor-edge',
      style: { 
        stroke: edgeStroke, 
        strokeWidth: isFault || isExploded ? 6 : 5 
      },
      label: edgeLabel,
      labelStyle: { fill: '#E2E8F0', fontWeight: 700, fontFamily: 'IBM Plex Mono, monospace' },
      labelBgPadding: [8, 5],
      labelBgBorderRadius: 6,
      labelBgStyle: { fill: '#0D1322', stroke: '#334155', strokeWidth: 1 }
    },
    {
      id: 'e-fuse-load',
      source: 'fuse-1',
      target: 'load-1',
      animated: !isBlown && !isExploded && loadCurrentA > 0,
      className: 'cu-conductor-edge',
      label: isBlown || isExploded ? 'XLPE Feeder: 0A' : `XLPE Feeder: ${loadCurrentA}A`,
      labelStyle: { fill: '#E2E8F0', fontWeight: 700, fontFamily: 'IBM Plex Mono, monospace' },
      labelBgPadding: [8, 5],
      labelBgBorderRadius: 6,
      labelBgStyle: { fill: '#0D1322', stroke: '#334155', strokeWidth: 1 },
      style: { 
        stroke: isBlown || isExploded ? '#475569' : loadCurrentA > 0 ? '#3B82F6' : '#475569', 
        strokeWidth: 5 
      }
    }
  ];
};

let activeSimInterval = null;

export const useLabStore = create((set, get) => {
  const defaultVoltageV = 400;
  const defaultFuseRatingA = 32;
  const defaultFuseVoltageRatingV = 400;
  const defaultBreakingCapacitykA = 120;
  const defaultLoadCurrentA = 20;
  const defaultFaultCurrentA = 300;
  const defaultFuseType = 'gG';
  const defaultNhSize = '00';

  const initialBreakingResult = getBreakingResult(
    defaultVoltageV,
    defaultFuseVoltageRatingV,
    defaultFaultCurrentA,
    defaultBreakingCapacitykA * 1000
  );

  const persisted = loadPersistedProgress();

  return {
    // Learning Progress State (localStorage backed)
    powDeg: 90,
    setPowDeg: (deg) => set({ powDeg: Number(deg) }),
    freqHz: 50,
    setFreqHz: (hz) => set({ freqHz: Number(hz) === 60 ? 60 : 50 }),
    completedLabs: persisted.completedLabs,
    injectedLabs: persisted.injectedLabs,
    xp: persisted.xp,
    streak: persisted.streak,
    lastActiveDate: persisted.lastActiveDate,
    labTimeSpent: persisted.labTimeSpent,
    lastCompletedLabId: null,
    xpToast: null,

    recordFaultInjection: (labId) => {
      const state = get();
      if (!labId) return;
      trackGaEvent('fault_injected', { lab_id: labId });
      const alreadyInjected = (state.injectedLabs || []).includes(labId);
      if (alreadyInjected) return;

      const labConfig = LAB_XP_CONFIG[labId] || { name: labId };
      const newInjected = [...(state.injectedLabs || []), labId];
      const newXp = (state.xp || 0) + 50;
      const today = new Date().toISOString().split('T')[0];

      const nextState = {
        injectedLabs: newInjected,
        xp: newXp,
        lastActiveDate: today,
        xpToast: {
          amount: 50,
          label: `+50 XP: First Fault Injected in ${labConfig.name || labId}!`,
          timestamp: Date.now()
        }
      };

      set(nextState);
      savePersistedProgress({
        ...state,
        ...nextState
      });
    },

    completeLab: (labId) => {
      const state = get();
      const labConfig = LAB_XP_CONFIG[labId] || { xp: 100, name: labId };
      const alreadyCompleted = state.completedLabs.includes(labId);

      if (alreadyCompleted) {
        return { firstTime: false, xpEarned: 0 };
      }

      const newCompletedLabs = [...state.completedLabs, labId];
      const awardXp = labConfig.xp || 100;
      const newXp = state.xp + awardXp;
      const today = new Date().toISOString().split('T')[0];

      fireLabCompletionConfetti(labConfig.name);
      trackGaEvent('lab_completed', { lab_id: labId, xp: awardXp });

      const nextState = {
        completedLabs: newCompletedLabs,
        xp: newXp,
        lastActiveDate: today,
        lastCompletedLabId: labId,
        xpToast: {
          amount: awardXp,
          label: `+${awardXp} XP: Lab Completed! 🎓`,
          timestamp: Date.now()
        }
      };

      set(nextState);
      savePersistedProgress({
        ...state,
        ...nextState
      });

      return { firstTime: true, xpEarned: awardXp };
    },

    trackLabTime: (labId, deltaSeconds = 1) => {
      set((state) => {
        const current = state.labTimeSpent[labId] || 0;
        const nextLabTimeSpent = {
          ...state.labTimeSpent,
          [labId]: Math.round(current + deltaSeconds)
        };
        const nextState = {
          ...state,
          labTimeSpent: nextLabTimeSpent
        };
        savePersistedProgress(nextState);
        return { labTimeSpent: nextLabTimeSpent };
      });
    },

    resetProgress: () => {
      const emptyProgress = {
        completedLabs: [],
        xp: 0,
        streak: 1,
        lastActiveDate: new Date().toISOString().split('T')[0],
        labTimeSpent: {}
      };
      set(emptyProgress);
      savePersistedProgress(emptyProgress);
    },

    // Navigation & View
    mobileNavTab: 'fuse_lab',
    activeRightTab: 'waveform',
    tccSourceMode: 'generic',
    setTccSourceMode: (mode) => set({ tccSourceMode: mode }),
    leftPanelOpen: true,
    mobileBottomSheetOpen: false,
    labMode: 'fuse',

    // Fuse Setup Parameters
    fuseType: defaultFuseType,
    nhSize: defaultNhSize,
    fuseRatingA: defaultFuseRatingA,
    systemVoltageV: defaultVoltageV,
    fuseVoltageRatingV: defaultFuseVoltageRatingV,
    breakingCapacitykA: defaultBreakingCapacitykA,

    // Injection Parameters
    loadCurrentA: defaultLoadCurrentA,
    faultCurrentA: defaultFaultCurrentA,

    // Extra System Parameters
    voltageKV: defaultVoltageV / 1000,
    systemMVAsc: 50,
    xrRatio: 5.0,
    upstreamBreakerRatingA: 160,
    upstreamTMS: 0.15,
    frequencyHz: 50,

    // Circuit Graph
    nodes: buildFuseLabNodes(defaultVoltageV, defaultFuseRatingA, defaultLoadCurrentA, 'INTACT', defaultFuseType, defaultNhSize),
    edges: buildFuseLabEdges(defaultLoadCurrentA, false, defaultFaultCurrentA, false),

    // Live Simulation & Trip Predictor State
    fuseState: 'INTACT',
    elementTempC: 25,
    hasInjectedFault: false,
    isFaultActive: false,
    isSimulating: false,
    elapsedTimeSec: 0,

    // Live Predictor Additions
    predictedTripSec: null, // number | Infinity | null
    measuredTripSec: null, // number | null
    isEquilibrium: false,
    simProgressPercent: 0,
    timeLapseSpeed: 1, // 1 | 10 | 60

    // Live TCC marker point
    liveOperatingPoint: { i: defaultFaultCurrentA, t: 0.01 },

    // Fuse Physics & Voltage Effect Results
    breakingResult: initialBreakingResult,
    canBreak: initialBreakingResult.canBreak,
    canBreakReason: initialBreakingResult.reason,
    arcingTimeMs: initialBreakingResult.arcingTimeMs,
    arcVoltageV: initialBreakingResult.arcVoltageV,

    preArcingTimeMs: 0,
    totalClearingTimeMs: 0,
    totalI2t: 0,
    waveformSeries: null,

    // Conventional fusing check & Multi-type comparison matrix
    conventionalCheck: checkConventional(defaultFaultCurrentA, defaultFuseRatingA, defaultFuseType),
    comparisonMatrix: getComparisonMatrix(defaultFaultCurrentA, defaultFuseRatingA),

    // Navigation Actions
    setMobileNavTab: (tab) => set({ mobileNavTab: tab }),
    setActiveRightTab: (tab) => set({ activeRightTab: tab }),
    setLeftPanelOpen: (open) => set({ leftPanelOpen: open }),
    setMobileBottomSheetOpen: (open) => set({ mobileBottomSheetOpen: open }),
    setLabMode: (mode) => set({ labMode: mode }),

    // Time-Lapse Control
    setTimeLapseSpeed: (speed) => {
      set({ timeLapseSpeed: speed });
      useFocusModeStore.getState().setTimeLapseSpeed(speed);
    },

    // Abort active simulation
    abortSimulation: () => {
      if (activeSimInterval) {
        clearInterval(activeSimInterval);
        activeSimInterval = null;
      }
      set((state) => {
        const loadTemp = 25 + Math.pow(state.loadCurrentA / state.fuseRatingA, 2) * (state.fuseType === 'aM' ? 35 : 45);
        return {
          isSimulating: false,
          isFaultActive: false,
          fuseState: 'INTACT',
          elementTempC: Math.min(105, Math.round(loadTemp)),
          elapsedTimeSec: 0,
          simProgressPercent: 0,
          nodes: buildFuseLabNodes(state.systemVoltageV, state.fuseRatingA, state.loadCurrentA, 'INTACT', state.fuseType, state.nhSize),
          edges: buildFuseLabEdges(state.loadCurrentA, false, state.faultCurrentA, false, false, state.fuseRatingA)
        };
      });
    },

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
        const fuseType = params.type || state.fuseType;
        const nhSize = params.nh || state.nhSize;
        const fuseRatingA = params.rating !== undefined ? Number(params.rating) : state.fuseRatingA;
        const systemVoltageV = params.voltage !== undefined ? Number(params.voltage) : state.systemVoltageV;
        const faultCurrentA = params.fault !== undefined ? Number(params.fault) : state.faultCurrentA;
        const loadCurrentA = params.load !== undefined ? Number(params.load) : state.loadCurrentA;
        const tccSourceMode = params.mode || state.tccSourceMode;

        const bResult = getBreakingResult(
          systemVoltageV,
          state.fuseVoltageRatingV,
          faultCurrentA,
          state.breakingCapacitykA * 1000
        );
        const conv = checkConventional(faultCurrentA, fuseRatingA, fuseType);
        const comp = getComparisonMatrix(faultCurrentA, fuseRatingA);

        const updatedNodes = buildFuseLabNodes(systemVoltageV, fuseRatingA, loadCurrentA, state.fuseState, fuseType, nhSize);
        const updatedEdges = buildFuseLabEdges(loadCurrentA, state.isFaultActive, faultCurrentA, state.fuseState === 'CLEARED', state.fuseState === 'FAILED_EXPLODED', fuseRatingA);

        return {
          fuseType,
          nhSize,
          fuseRatingA,
          systemVoltageV,
          faultCurrentA,
          loadCurrentA,
          tccSourceMode,
          breakingResult: bResult,
          canBreak: bResult.canBreak,
          canBreakReason: bResult.reason,
          conventionalCheck: conv,
          comparisonMatrix: comp,
          liveOperatingPoint: { i: faultCurrentA, t: 0.01 },
          nodes: updatedNodes,
          edges: updatedEdges
        };
      });
    },

    setFuseType: (type) => {
      set((state) => {
        const next = { ...state, fuseType: type };
        const bResult = getBreakingResult(
          next.systemVoltageV,
          next.fuseVoltageRatingV,
          next.faultCurrentA,
          next.breakingCapacitykA * 1000
        );
        const conv = checkConventional(next.faultCurrentA, next.fuseRatingA, type);
        const comp = getComparisonMatrix(next.faultCurrentA, next.fuseRatingA);

        const nextState = {
          fuseType: type,
          breakingResult: bResult,
          canBreak: bResult.canBreak,
          canBreakReason: bResult.reason,
          conventionalCheck: conv,
          comparisonMatrix: comp,
          nodes: buildFuseLabNodes(next.systemVoltageV, next.fuseRatingA, next.loadCurrentA, next.fuseState, type, next.nhSize),
          edges: buildFuseLabEdges(next.loadCurrentA, next.isFaultActive, next.faultCurrentA, next.fuseState === 'CLEARED', next.fuseState === 'FAILED_EXPLODED', next.fuseRatingA)
        };
        syncFuseUrl({ ...state, ...nextState });
        return nextState;
      });
    },

    setNhSize: (sizeId) => {
      const nhSpec = NH_SIZES.find(s => s.id === sizeId) || NH_SIZES[1];
      set((state) => {
        let ratingA = state.fuseRatingA;
        if (sizeId === '000' && ratingA > 35) {
          ratingA = 32;
        } else if (sizeId === '1' && ratingA < 160) {
          ratingA = 250;
        } else if (sizeId === '2' && ratingA < 250) {
          ratingA = 400;
        }

        const bResult = getBreakingResult(
          state.systemVoltageV,
          state.fuseVoltageRatingV,
          state.faultCurrentA,
          state.breakingCapacitykA * 1000
        );

        const conv = checkConventional(state.faultCurrentA, ratingA, state.fuseType);
        const comp = getComparisonMatrix(state.faultCurrentA, ratingA);

        const nextState = {
          nhSize: sizeId,
          fuseRatingA: ratingA,
          breakingResult: bResult,
          canBreak: bResult.canBreak,
          canBreakReason: bResult.reason,
          conventionalCheck: conv,
          comparisonMatrix: comp,
          nodes: buildFuseLabNodes(state.systemVoltageV, ratingA, state.loadCurrentA, state.fuseState, state.fuseType, sizeId),
          edges: buildFuseLabEdges(state.loadCurrentA, state.isFaultActive, state.faultCurrentA, state.fuseState === 'CLEARED', state.fuseState === 'FAILED_EXPLODED', ratingA)
        };
        syncFuseUrl({ ...state, ...nextState });
        return nextState;
      });
    },

    updateFuseSetup: (field, value) => {
      set((state) => {
        const next = { ...state, [field]: value };
        
        const bResult = getBreakingResult(
          next.systemVoltageV,
          next.fuseVoltageRatingV,
          next.faultCurrentA,
          next.breakingCapacitykA * 1000
        );

        const isBlown = next.fuseState === 'CLEARED';
        const isExploded = next.fuseState === 'FAILED_EXPLODED';
        const updatedNodes = buildFuseLabNodes(next.systemVoltageV, next.fuseRatingA, next.loadCurrentA, next.fuseState, next.fuseType, next.nhSize);
        const updatedEdges = buildFuseLabEdges(next.loadCurrentA, next.isFaultActive, next.faultCurrentA, isBlown, isExploded, next.fuseRatingA);
        const conv = checkConventional(next.faultCurrentA, next.fuseRatingA, next.fuseType);
        const comp = getComparisonMatrix(next.faultCurrentA, next.fuseRatingA);

        const nextState = {
          [field]: value,
          breakingResult: bResult,
          canBreak: bResult.canBreak,
          canBreakReason: bResult.reason,
          arcingTimeMs: bResult.arcingTimeMs,
          arcVoltageV: bResult.arcVoltageV,
          conventionalCheck: conv,
          comparisonMatrix: comp,
          voltageKV: next.systemVoltageV / 1000,
          nodes: updatedNodes,
          edges: updatedEdges,
          liveOperatingPoint: { i: next.faultCurrentA, t: 0.01 }
        };
        syncFuseUrl({ ...state, ...nextState });
        return nextState;
      });
    },

    updateLoadCurrent: (val) => {
      set((state) => {
        const isBlown = state.fuseState === 'CLEARED';
        const isExploded = state.fuseState === 'FAILED_EXPLODED';
        const currentA = Number(val);
        const temp = 25 + Math.pow(currentA / state.fuseRatingA, 2) * (state.fuseType === 'aM' ? 35 : 45);
        const nextState = {
          loadCurrentA: currentA,
          elementTempC: state.fuseState === 'INTACT' ? Math.min(105, Math.round(temp)) : state.elementTempC,
          nodes: buildFuseLabNodes(state.systemVoltageV, state.fuseRatingA, currentA, state.fuseState, state.fuseType, state.nhSize),
          edges: buildFuseLabEdges(currentA, state.isFaultActive, state.faultCurrentA, isBlown, isExploded, state.fuseRatingA)
        };
        syncFuseUrl({ ...state, ...nextState });
        return nextState;
      });
    },

    updateFaultCurrent: (val) => {
      const faultA = Number(val);
      set((state) => {
        const bResult = getBreakingResult(
          state.systemVoltageV,
          state.fuseVoltageRatingV,
          faultA,
          state.breakingCapacitykA * 1000
        );

        return {
          faultCurrentA: faultA,
          breakingResult: bResult,
          canBreak: bResult.canBreak,
          canBreakReason: bResult.reason,
          arcingTimeMs: bResult.arcingTimeMs,
          arcVoltageV: bResult.arcVoltageV,
          conventionalCheck: checkConventional(faultA, state.fuseRatingA, state.fuseType),
          comparisonMatrix: getComparisonMatrix(faultA, state.fuseRatingA),
          liveOperatingPoint: { i: faultA, t: state.elapsedTimeSec > 0 ? state.elapsedTimeSec : 0.01 },
          edges: buildFuseLabEdges(state.loadCurrentA, state.isFaultActive, faultA, state.fuseState === 'CLEARED', state.fuseState === 'FAILED_EXPLODED', state.fuseRatingA)
        };
      });
    },

    // Real Physics Live Simulation Loop
    triggerFault: () => {
      const state = get();
      if (state.fuseState === 'CLEARED' || state.fuseState === 'FAILED_EXPLODED' || state.isSimulating) return;

      if (activeSimInterval) {
        clearInterval(activeSimInterval);
        activeSimInterval = null;
      }

      const faultI = state.faultCurrentA;
      const fuseIn = state.fuseRatingA;
      const sysV = state.systemVoltageV;
      const fuseV = state.fuseVoltageRatingV;
      const breakingCapA = state.breakingCapacitykA * 1000;
      const fType = state.fuseType;

      const bResult = getBreakingResult(sysV, fuseV, faultI, breakingCapA);
      const conv = checkConventional(faultI, fuseIn, fType);
      const comp = getComparisonMatrix(faultI, fuseIn);

      // Pre-arcing time calculated from real IEC 60269 JSON data with fuseType
      const tPreSec = getPreArcingTime(faultI, fuseIn, fType);
      const isFiniteTrip = isFinite(tPreSec) && tPreSec < 3600;
      const isEquilibrium = !isFiniteTrip || (fType === 'aM' && faultI < 4.0 * fuseIn);
      const multiple = (faultI / fuseIn).toFixed(1);
      const preArcFormatted = !isFiniteTrip ? '∞ (No Trip)' : tPreSec <= 0.001 ? '< 1ms' : tPreSec < 1 ? `${(tPreSec * 1000).toFixed(0)}ms` : `${tPreSec.toFixed(2)}s`;

      const isSubCycleLimiting = isFiniteTrip && tPreSec < 0.005;
      const regimeSubtitle = isSubCycleLimiting 
        ? 'Sub-cycle adiabatic vaporization' 
        : 'M-effect diffusion — notch melts at current zero';

      get().recordFaultInjection('fuse_lab');
      triggerPhysicsFeedback('normal', 'fuse');

      // Start Focus Mode for Fuse Lab with Live Trip Predictor parameters
      useFocusModeStore.getState().startFocusInjection({
        labId: 'fuse_lab',
        faultText: isEquilibrium 
          ? `HOLDING at ${multiple}× In — Thermal Equilibrium` 
          : `Injecting ${faultI}A into NH${state.nhSize} ${fType} ${fuseIn}A Fuse...`,
        tripTitle: `CLEARED in ${preArcFormatted} - PRE-ARC`,
        tripMechanism: isSubCycleLimiting ? 'CURRENT LIMITING' : 'THERMAL MELTING',
        tripSubtitle: regimeSubtitle,
        badges: [
          { label: 'Fault Current', val: `${faultI} A` },
          { label: 'Pre-Arc Time', val: preArcFormatted },
          { label: 'Fuse Type', val: `${fType} (NH${state.nhSize})` },
          { label: 'Current Multiple', val: `${multiple}× In` }
        ],
        predictedTripSec: isFiniteTrip ? tPreSec : Infinity,
        isEquilibrium,
        abortSimulationFn: () => get().abortSimulation(),
        replayFn: () => {
          get().resetCircuit();
          setTimeout(() => {
            get().triggerFault();
          }, 150);
        }
      });

      // Initialize thermal state
      let thermalState = {
        temp: 25,
        energy: 0,
        time: 0,
        melted: false
      };

      const liveTimeMs = [0];
      const liveCurrentA = [state.loadCurrentA];
      const liveVoltageV = [sysV * Math.sqrt(2)];

      set({ 
        isFaultActive: true, 
        isSimulating: true, 
        fuseState: 'INTACT',
        hasInjectedFault: true,
        elementTempC: 25,
        elapsedTimeSec: 0,
        predictedTripSec: isFiniteTrip ? tPreSec : Infinity,
        measuredTripSec: null,
        isEquilibrium,
        simProgressPercent: 0,
        totalI2t: 0,
        breakingResult: bResult,
        canBreak: bResult.canBreak,
        canBreakReason: bResult.reason,
        arcingTimeMs: bResult.arcingTimeMs,
        arcVoltageV: bResult.arcVoltageV,
        conventionalCheck: conv,
        comparisonMatrix: comp,
        liveOperatingPoint: { i: faultI, t: 0.01 },
        waveformSeries: { timeMs: liveTimeMs, currentA: liveCurrentA, voltageV: liveVoltageV },
        edges: buildFuseLabEdges(state.loadCurrentA, true, faultI, false, false, fuseIn)
      });

      const dt = 0.05; // 50ms physics update step
      let simulatedMs = 0;
      let lastHapticPct = 0;

      activeSimInterval = setInterval(() => {
        const speed = get().timeLapseSpeed || 1;
        const tickStepMs = 50 * speed;
        simulatedMs += tickStepMs;
        const simTimeSec = simulatedMs / 1000;

        // Call real physics thermal step with fType
        thermalState = updateThermal(faultI, fuseIn, dt * speed, thermalState, fType);
        thermalState.time = simTimeSec;

        const currentT = Math.max(0.01, +simTimeSec.toFixed(3));
        const currentTemp = thermalState.temp;
        const currentEnergy = Math.round(Math.pow(faultI, 2) * simTimeSec);

        // Progress Calculation
        let progressPct = 0;
        if (isEquilibrium) {
          // Equilibrium: Bar plateaus at thermal balance % (max 48%)
          const maxEqPct = Math.min(48, Math.round(((currentTemp - 25) / 275) * 48));
          progressPct = Math.min(maxEqPct, Math.round((simTimeSec / 2.5) * maxEqPct));
        } else {
          progressPct = Math.min(99, Math.round((simTimeSec / tPreSec) * 100));
        }

        // Haptic feedback at 25%, 50%, 75%, 90% threshold crossings
        if (typeof navigator !== 'undefined' && navigator.vibrate) {
          if (progressPct >= 25 && lastHapticPct < 25) navigator.vibrate(10);
          else if (progressPct >= 50 && lastHapticPct < 50) navigator.vibrate(10);
          else if (progressPct >= 75 && lastHapticPct < 75) navigator.vibrate(10);
          else if (progressPct >= 90 && lastHapticPct < 90) navigator.vibrate(15);
        }
        lastHapticPct = progressPct;

        // Generate live wave point (50Hz AC instantaneous)
        const omega = 2 * Math.PI * 0.05;
        const iInstant = faultI * Math.sqrt(2) * (Math.sin(omega * simulatedMs) + Math.exp(-simulatedMs / 10));
        const vInstant = sysV * 0.25 * Math.sin(omega * simulatedMs);

        liveTimeMs.push(Math.round(simulatedMs));
        liveCurrentA.push(+iInstant.toFixed(1));
        liveVoltageV.push(+vInstant.toFixed(1));

        // Update live store state
        set({
          elementTempC: Math.min(960, Math.round(currentTemp)),
          totalI2t: currentEnergy,
          elapsedTimeSec: currentT,
          simProgressPercent: progressPct,
          liveOperatingPoint: { i: faultI, t: currentT },
          waveformSeries: { 
            timeMs: [...liveTimeMs], 
            currentA: [...liveCurrentA], 
            voltageV: [...liveVoltageV] 
          }
        });

        useFocusModeStore.getState().updatePredictor({
          simProgressPercent: progressPct,
          elementTempC: Math.min(960, Math.round(currentTemp)),
          isEquilibrium
        });

        // If equilibrium (aM < 4xIn or no-trip overload), hold equilibrium state without melting!
        if (isEquilibrium && simTimeSec >= 2.5) {
          clearInterval(activeSimInterval);
          activeSimInterval = null;
          set({
            isSimulating: false,
            fuseState: 'INTACT',
            simProgressPercent: progressPct,
            elementTempC: Math.min(105, Math.round(currentTemp))
          });
          return;
        }

        // Check if fuse element has melted (temp >= 300°C or time >= pre-arcing time)
        if (!isEquilibrium && (thermalState.melted || (isFiniteTrip && simTimeSec >= tPreSec))) {
          clearInterval(activeSimInterval);
          activeSimInterval = null;

          const finalPreMs = Math.max(1, +(tPreSec * 1000).toFixed(1));
          const calculatedArcMs = bResult.arcingTimeMs;
          const finalTotalMs = +(finalPreMs + calculatedArcMs).toFixed(1);
          const eventRec = generateFuseEventRecord({
            faultCurrentA: faultI,
            loadCurrentA: state.loadCurrentA,
            fuseRatingA: fuseIn,
            fuseType: fType,
            systemVoltageV: sysV,
            fuseVoltageRatingV: fuseV,
            powDeg: state.powDeg ?? 90,
            freqHz: state.freqHz ?? 50,
            breakingCapacityA: breakingCapA
          });
          const finalI2t = eventRec.I2t_total;
          const measuredSec = +(tPreSec).toFixed(2);

          // 1. Transition to ARCING state
          set((s) => ({
            fuseState: 'ARCING',
            elementTempC: 960,
            simProgressPercent: 100,
            measuredTripSec: measuredSec,
            liveOperatingPoint: { i: faultI, t: Math.max(0.01, tPreSec) },
            edges: buildFuseLabEdges(s.loadCurrentA, true, s.faultCurrentA, false, false, s.fuseRatingA)
          }));

          // 2. Transition based on breaking capability
          const displayArcDurationMs = Math.min(1200, Math.max(400, calculatedArcMs * 60));

          setTimeout(() => {
            if (!bResult.canBreak) {
              const explodedTimeMs = [];
              const explodedCurrentA = [];
              const explodedVoltageV = [];
              const durationMs = 80;
              for (let ms = 0; ms <= durationMs; ms += 0.5) {
                explodedTimeMs.push(ms);
                const iDist = faultI * Math.sqrt(2) * (Math.sin(omega * ms) + (Math.random() - 0.5) * 0.4);
                const vArcSpike = (Math.random() > 0.3 ? 1 : -1) * (sysV * 1.5 + Math.random() * 200);
                explodedCurrentA.push(+iDist.toFixed(1));
                explodedVoltageV.push(+vArcSpike.toFixed(1));
              }

              set((s) => ({
                fuseState: 'FAILED_EXPLODED',
                isSimulating: false,
                isFaultActive: true,
                elementTempC: 1200,
                preArcingTimeMs: finalPreMs,
                arcingTimeMs: calculatedArcMs,
                totalClearingTimeMs: Infinity,
                totalI2t: finalI2t * 4,
                breakingResult: bResult,
                canBreak: false,
                canBreakReason: bResult.reason,
                nodes: buildFuseLabNodes(s.systemVoltageV, s.fuseRatingA, s.loadCurrentA, 'FAILED_EXPLODED', s.fuseType, s.nhSize),
                edges: buildFuseLabEdges(s.loadCurrentA, true, s.faultCurrentA, false, true, s.fuseRatingA)
              }));

              useFocusModeStore.getState().markTripped({
                tripTitle: 'FAILED: ARC RESTRIKE EXPLOSION',
                tripMechanism: 'DIELECTRIC BREAKDOWN',
                tripSubtitle: bResult.reason || `System Voltage (${sysV}V) > Fuse Rating (${fuseV}V)`,
                badges: [
                  { label: 'System Voltage', val: `${sysV} V` },
                  { label: 'Fuse Voltage', val: `${fuseV} V` },
                  { label: 'Status', val: 'CATASTROPHIC EXPLOSION' }
                ]
              });
            } else {
              set((s) => ({
                fuseState: 'CLEARED',
                isSimulating: false,
                isFaultActive: false,
                elementTempC: 25,
                preArcingTimeMs: finalPreMs,
                arcingTimeMs: calculatedArcMs,
                totalClearingTimeMs: finalTotalMs,
                totalI2t: finalI2t,
                breakingResult: bResult,
                canBreak: true,
                nodes: buildFuseLabNodes(s.systemVoltageV, s.fuseRatingA, s.loadCurrentA, 'CLEARED', s.fuseType, s.nhSize),
                edges: buildFuseLabEdges(s.loadCurrentA, false, s.faultCurrentA, true, false, s.fuseRatingA)
              }));

              useFocusModeStore.getState().markTripped({
                tripTitle: `CLEARED in ${preArcFormatted} - PRE-ARC`,
                tripMechanism: `${fType.toUpperCase()} HRC FUSE LINK`,
                tripSubtitle: `Silver Gate Vaporized & Sand Quenched (${multiple}× In)`,
                badges: [
                  { label: 'Fault Current', val: `${faultI} A` },
                  { label: 'Pre-Arc Time', val: preArcFormatted },
                  { label: 'Total Clearing', val: `${finalTotalMs} ms` },
                  { label: 'Total I²t Energy', val: `${finalI2t.toLocaleString()} A²s` }
                ]
              });
            }
          }, displayArcDurationMs);
        }
      }, 50);
    },

    // Reset Circuit Back to Intact
    resetCircuit: () => {
      if (activeSimInterval) {
        clearInterval(activeSimInterval);
        activeSimInterval = null;
      }
      set((state) => {
        const loadTemp = 25 + Math.pow(state.loadCurrentA / state.fuseRatingA, 2) * (state.fuseType === 'aM' ? 35 : 45);
        return {
          fuseState: 'INTACT',
          isSimulating: false,
          isFaultActive: false,
          elementTempC: Math.min(105, Math.round(loadTemp)),
          elapsedTimeSec: 0,
          simProgressPercent: 0,
          predictedTripSec: null,
          measuredTripSec: null,
          isEquilibrium: false,
          totalI2t: 0,
          waveformSeries: null,
          nodes: buildFuseLabNodes(state.systemVoltageV, state.fuseRatingA, state.loadCurrentA, 'INTACT', state.fuseType, state.nhSize),
          edges: buildFuseLabEdges(state.loadCurrentA, false, state.faultCurrentA, false, false, state.fuseRatingA)
        };
      });
    }
  };
});
