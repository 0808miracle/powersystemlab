import { create } from 'zustand';
import { applyNodeChanges, applyEdgeChanges } from '../utils/flowUtils.js';
import { 
  getPreArcingTime, 
  updateThermal, 
  checkConventional, 
  getFuseByRating, 
  simulateFuseTransients,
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

// Build initial SLD nodes specifically for Fuse Lab
const buildFuseLabNodes = (systemVoltageV = 400, fuseRatingA = 32, loadCurrentA = 20, fuseState = 'INTACT', fuseType = 'gG', nhSize = '00') => [
  {
    id: 'source-1',
    type: 'sourceNode',
    position: { x: 60, y: 150 },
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
    position: { x: 360, y: 150 },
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
    position: { x: 700, y: 150 },
    data: { 
      label: fuseType === 'aM' ? 'Motor Load Feeder' : 'Feeder Distribution Load', 
      currentA: loadCurrentA,
      voltageV: systemVoltageV
    }
  }
];

const buildFuseLabEdges = (loadCurrentA = 20, isFault = false, faultCurrentA = 300, isBlown = false, isExploded = false, fuseRatingA = 32) => {
  const multiple = fuseRatingA > 0 ? faultCurrentA / fuseRatingA : 1;
  const isSevere = multiple >= 3.0;
  const isOverload = multiple >= 1.13;

  const edgeLabel = isExploded 
    ? `💥 SUSTAINED FAULT: ${faultCurrentA} A (ARC RE-IGNITED)` 
    : isBlown 
    ? '0 A (Circuit Interrupted)' 
    : isFault 
    ? `⚡ FAULT: ${faultCurrentA} A` 
    : `${loadCurrentA}A → ${faultCurrentA}A`;

  const isGlowing = !isBlown && (isExploded || isFault || isOverload || loadCurrentA > 0);
  
  let strokeColor = '#5B8DEF';
  let labelTextColor = '#93C5FD';
  if (isExploded) {
    strokeColor = '#DC2626';
    labelTextColor = '#FCA5A5';
  } else if (isBlown) {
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
      id: 'e-source-fuse',
      source: 'source-1',
      target: 'fuse-1',
      animated: isGlowing,
      label: edgeLabel,
      labelStyle: { fill: labelTextColor, fontWeight: 700, fontSize: 11, fontFamily: 'JetBrains Mono' },
      labelBgStyle: { fill: '#080A0F', fillOpacity: 0.9, stroke: strokeColor, strokeWidth: 1, rx: 6, ry: 6 },
      style: {
        stroke: strokeColor,
        strokeWidth: isExploded ? 5 : isFault || isSevere ? 4 : isOverload ? 3.5 : 3,
        filter: isGlowing ? `drop-shadow(0 0 ${isExploded ? '12px rgba(220, 38, 38, 0.9)' : isFault || isSevere ? '8px rgba(239, 68, 68, 0.7)' : '5px rgba(245, 158, 11, 0.6)'})` : 'none'
      }
    },
    {
      id: 'e-fuse-load',
      source: 'fuse-1',
      target: 'load-1',
      animated: isGlowing && !isBlown,
      label: edgeLabel,
      labelStyle: { fill: labelTextColor, fontWeight: 700, fontSize: 11, fontFamily: 'JetBrains Mono' },
      labelBgStyle: { fill: '#080A0F', fillOpacity: 0.9, stroke: strokeColor, strokeWidth: 1, rx: 6, ry: 6 },
      style: {
        stroke: strokeColor,
        strokeWidth: isExploded ? 5 : isFault || isSevere ? 4 : isOverload ? 3.5 : 3,
        filter: isGlowing ? `drop-shadow(0 0 ${isExploded ? '12px rgba(220, 38, 38, 0.9)' : isFault || isSevere ? '8px rgba(239, 68, 68, 0.7)' : '5px rgba(245, 158, 11, 0.6)'})` : 'none'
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
    completedLabs: persisted.completedLabs,
    injectedLabs: persisted.injectedLabs,
    xp: persisted.xp,
    streak: persisted.streak,
    lastActiveDate: persisted.lastActiveDate,
    labTimeSpent: persisted.labTimeSpent,
    lastCompletedLabId: null,
    xpToast: null, // { amount: 50, label: "+50 XP: First Fault Injected!", timestamp: Date.now() }

    // First-time fault injection reward (+50 XP)
    recordFaultInjection: (labId) => {
      const state = get();
      if (!labId) return;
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

    // Learning Progress Actions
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

      // Fire celebratory confetti for completion
      fireLabCompletionConfetti(labConfig.name);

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
    mobileNavTab: 'fuse_lab', // 'home' | 'fuse_lab'
    activeRightTab: 'waveform', // 'waveform' | 'tcc' | 'results' | 'learn'
    tccSourceMode: 'generic', // 'generic' | 'manufacturer'
    setTccSourceMode: (mode) => set({ tccSourceMode: mode }),
    leftPanelOpen: true,
    mobileBottomSheetOpen: false,
    labMode: 'fuse',

    // Fuse Setup Parameters
    fuseType: defaultFuseType, // 'gG' | 'aM' | 'aR' | 'gS'
    nhSize: defaultNhSize, // '000' | '00' | '0' | '1' | '2'
    fuseRatingA: defaultFuseRatingA, // 16, 32, 63, 100, 160, 250, 400
    systemVoltageV: defaultVoltageV, // 230, 400, 690
    fuseVoltageRatingV: defaultFuseVoltageRatingV, // 400, 690
    breakingCapacitykA: defaultBreakingCapacitykA, // 20, 50, 120 kA

    // Injection Parameters
    loadCurrentA: defaultLoadCurrentA, // 0 - 100 A
    faultCurrentA: defaultFaultCurrentA, // 0 - 1000 A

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

    // Live Simulation State
    fuseState: 'INTACT', // 'INTACT' | 'ARCING' | 'CLEARED' | 'FAILED_EXPLODED'
    elementTempC: 25, // °C
    hasInjectedFault: false,
    isFaultActive: false,
    isSimulating: false,
    elapsedTimeSec: 0,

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

    // Set Fuse Type directly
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
          edges: buildFuseLabEdges(next.loadCurrentA, next.isFaultActive, next.faultCurrentA, next.fuseState === 'CLEARED', next.fuseState === 'FAILED_EXPLODED')
        };
        syncFuseUrl({ ...state, ...nextState });
        return nextState;
      });
    },

    // Set NH Size directly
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
          nhSpec.breakingCapacitykA * 1000
        );

        const conv = checkConventional(state.faultCurrentA, ratingA, state.fuseType);
        const comp = getComparisonMatrix(state.faultCurrentA, ratingA);

        const nextState = {
          nhSize: sizeId,
          fuseRatingA: ratingA,
          breakingCapacitykA: nhSpec.breakingCapacitykA,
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

    // Update Fuse Setup & Parameters
    updateFuseSetup: (field, value) => {
      set((state) => {
        const next = { ...state, [field]: value };
        
        // Recalculate voltage effect and breaking capability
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

    // Update Load Slider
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

    // Update Fault Slider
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

      // Evaluate voltage and breaking capacity outcome
      const bResult = getBreakingResult(sysV, fuseV, faultI, breakingCapA);
      const conv = checkConventional(faultI, fuseIn, fType);
      const comp = getComparisonMatrix(faultI, fuseIn);

      // Pre-arcing time calculated from real IEC 60269 JSON data with fuseType
      const tPreSec = getPreArcingTime(faultI, fuseIn, fType);
      const isFiniteTrip = isFinite(tPreSec) && tPreSec < 3600;
      const multiple = (faultI / fuseIn).toFixed(1);
      const preArcFormatted = tPreSec <= 0.001 ? '< 1ms' : tPreSec < 1 ? `${(tPreSec * 1000).toFixed(0)}ms` : `${tPreSec.toFixed(2)}s`;

      // Start Focus Mode for Fuse Lab
      get().recordFaultInjection('fuse_lab');
      triggerPhysicsFeedback('normal', 'fuse');

      useFocusModeStore.getState().startFocusInjection({
        labId: 'fuse_lab',
        faultText: `Injecting ${faultI}A into NH${state.nhSize} ${fType} ${fuseIn}A Fuse...`,
        tripTitle: `CLEARED in ${preArcFormatted} - PRE-ARC`,
        tripMechanism: `${fType.toUpperCase()} HRC FUSE LINK`,
        tripSubtitle: `Silver Gate Vaporized & Sand Quenched (${multiple}× In)`,
        badges: [
          { label: 'Fault Current', val: `${faultI} A` },
          { label: 'Pre-Arc Time', val: preArcFormatted },
          { label: 'Fuse Type', val: `${fType} (NH${state.nhSize})` },
          { label: 'Current Multiple', val: `${multiple}× In` }
        ],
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

      // Initialize live waveform arrays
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
        edges: buildFuseLabEdges(state.loadCurrentA, true, faultI, false, false)
      });

      // If aM and current < 4x In => fuse does NOT melt! Simulation continues without melting.
      const dt = 0.05; // 50ms physics update step
      const startTime = performance.now();

      activeSimInterval = setInterval(() => {
        const elapsedRealMs = performance.now() - startTime;
        const simTimeSec = elapsedRealMs / 1000;

        // Call real physics thermal step with fType
        thermalState = updateThermal(faultI, fuseIn, dt, thermalState, fType);
        thermalState.time = simTimeSec;

        const currentT = Math.max(0.01, +simTimeSec.toFixed(3));
        const currentTemp = thermalState.temp;
        const currentEnergy = Math.round(Math.pow(faultI, 2) * simTimeSec);

        // Generate live wave point (50Hz AC instantaneous)
        const omega = 2 * Math.PI * 0.05; // rad/ms
        const iInstant = faultI * Math.sqrt(2) * (Math.sin(omega * elapsedRealMs) + Math.exp(-elapsedRealMs / 10));
        const vInstant = sysV * 0.25 * Math.sin(omega * elapsedRealMs);

        liveTimeMs.push(Math.round(elapsedRealMs));
        liveCurrentA.push(+iInstant.toFixed(1));
        liveVoltageV.push(+vInstant.toFixed(1));

        // Update live store state
        set({
          elementTempC: Math.min(300, Math.round(currentTemp)),
          totalI2t: currentEnergy,
          elapsedTimeSec: currentT,
          liveOperatingPoint: { i: faultI, t: currentT },
          waveformSeries: { 
            timeMs: [...liveTimeMs], 
            currentA: [...liveCurrentA], 
            voltageV: [...liveVoltageV] 
          }
        });

        // If aM and I < 4xIn, timeout after 2.5 seconds of sustained overload without melting!
        if (fType === 'aM' && faultI < 4.0 * fuseIn && simTimeSec > 2.5) {
          clearInterval(activeSimInterval);
          activeSimInterval = null;
          set({
            isSimulating: false,
            fuseState: 'INTACT',
            elementTempC: Math.min(105, Math.round(currentTemp))
          });
          return;
        }

        // Check if fuse element has melted (temp >= 300°C or time >= pre-arcing time)
        if (thermalState.melted || (isFiniteTrip && simTimeSec >= tPreSec)) {
          clearInterval(activeSimInterval);
          activeSimInterval = null;

          const finalPreMs = Math.max(1, +(simTimeSec * 1000).toFixed(1));
          const calculatedArcMs = bResult.arcingTimeMs; // base 5ms * (Vs / 400)
          const finalTotalMs = +(finalPreMs + calculatedArcMs).toFixed(1);
          const finalI2t = Math.round(Math.pow(faultI, 2) * (finalTotalMs / 1000));

          // 1. Transition to ARCING state
          set((s) => ({
            fuseState: 'ARCING',
            elementTempC: 960,
            liveOperatingPoint: { i: faultI, t: Math.max(0.01, tPreSec) },
            edges: buildFuseLabEdges(s.loadCurrentA, true, s.faultCurrentA, false, false)
          }));

          // 2. Transition based on breaking capability (Voltage check & I1 breaking capacity)
          const displayArcDurationMs = Math.min(1200, Math.max(400, calculatedArcMs * 60));

          setTimeout(() => {
            if (!bResult.canBreak) {
              // CATASTROPHIC FAIL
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
                liveOperatingPoint: { i: faultI, t: Math.max(0.01, tPreSec) },
                waveformSeries: {
                  timeMs: explodedTimeMs,
                  currentA: explodedCurrentA,
                  voltageV: explodedVoltageV
                },
                nodes: buildFuseLabNodes(s.systemVoltageV, s.fuseRatingA, s.loadCurrentA, 'FAILED_EXPLODED', s.fuseType, s.nhSize),
                edges: buildFuseLabEdges(s.loadCurrentA, true, s.faultCurrentA, false, true)
              }));
              triggerPhysicsFeedback('explosion', 'fuse');
              useFocusModeStore.getState().markTripped({
                tripTitle: `CATASTROPHIC RESTRIKE - FUSE EXPLODED`,
                tripMechanism: `VOLTAGE DIELECTRIC BREAKDOWN`,
                tripSubtitle: `System ${sysV}V > Fuse ${fuseV}V Rating • Arc Restrike Hazard`
              });

              get().completeLab('fuse_lab');
            } else {
              // SUCCESS
              triggerPhysicsFeedback('fuse_pop', 'fuse');
              const fullSim = simulateFuseTransients({
                ratingA: fuseIn,
                voltageV: sysV,
                prospectiveIrmsA: faultI,
                fuseType: fType,
                durationSec: Math.max(0.04, (finalTotalMs / 1000) * 1.8)
              });

              set((s) => ({
                fuseState: 'CLEARED',
                isSimulating: false,
                isFaultActive: false,
                elementTempC: 300,
                preArcingTimeMs: finalPreMs,
                arcingTimeMs: calculatedArcMs,
                totalClearingTimeMs: finalTotalMs,
                totalI2t: finalI2t,
                breakingResult: bResult,
                canBreak: true,
                canBreakReason: bResult.reason,
                liveOperatingPoint: { i: faultI, t: Math.max(0.01, tPreSec) },
                waveformSeries: {
                  timeMs: fullSim.timeArr.map(t => +(t * 1000).toFixed(2)),
                  currentA: fullSim.currentArr,
                  voltageV: fullSim.voltageArr
                },
                nodes: buildFuseLabNodes(s.systemVoltageV, s.fuseRatingA, s.loadCurrentA, 'CLEARED', s.fuseType, s.nhSize),
                edges: buildFuseLabEdges(s.loadCurrentA, false, s.faultCurrentA, true, false)
              }));

              useFocusModeStore.getState().markTripped({
                tripTitle: `CLEARED in ${finalTotalMs}ms - FULL CUTOFF`,
                tripMechanism: `${fType.toUpperCase()} FUSE LINK`,
                tripSubtitle: `Pre-Arc ${finalPreMs}ms + Arc ${calculatedArcMs}ms • I²t = ${finalI2t} A²s`
              });

              get().completeLab('fuse_lab');
            }
          }, displayArcDurationMs);
        }
      }, 50);
    },

    // Reset Circuit & Replace Fuse Link
    resetCircuit: () => {
      if (activeSimInterval) {
        clearInterval(activeSimInterval);
        activeSimInterval = null;
      }

      set((state) => {
        const bResult = getBreakingResult(
          state.systemVoltageV,
          state.fuseVoltageRatingV,
          state.faultCurrentA,
          state.breakingCapacitykA * 1000
        );

        return {
          fuseState: 'INTACT',
          elementTempC: 25,
          isFaultActive: false,
          isSimulating: false,
          hasInjectedFault: false,
          elapsedTimeSec: 0,
          preArcingTimeMs: 0,
          arcingTimeMs: bResult.arcingTimeMs,
          totalClearingTimeMs: 0,
          totalI2t: 0,
          breakingResult: bResult,
          canBreak: bResult.canBreak,
          canBreakReason: bResult.reason,
          arcVoltageV: bResult.arcVoltageV,
          waveformSeries: null,
          liveOperatingPoint: { i: state.faultCurrentA, t: 0.01 },
          nodes: buildFuseLabNodes(state.systemVoltageV, state.fuseRatingA, state.loadCurrentA, 'INTACT', state.fuseType, state.nhSize),
          edges: buildFuseLabEdges(state.loadCurrentA, false, state.faultCurrentA, false, false)
        };
      });
    },

    // Preset compatibility helper
    applyPreset: (presetId) => {
      if (activeSimInterval) {
        clearInterval(activeSimInterval);
        activeSimInterval = null;
      }
      get().resetCircuit();
    }
  };
});
