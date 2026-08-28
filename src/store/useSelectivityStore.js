import { create } from 'zustand';
import { applyNodeChanges, applyEdgeChanges } from '../utils/flowUtils.js';
import { 
  evaluateSeriesSelectivity, 
  getAutoCoordinatedSettings,
  FAULT_LOCATIONS 
} from '../core/selectivity/selectivityPhysics.js';
import { checkSelectivity } from '../core/protection/selectivity.js';
import { useLabStore } from './useLabStore.js';
import TEMPLATES_DATA from '../data/templates.json';

// Build SLD nodes for Selectivity Lab: Source (400V) -> Main Fuse 100A gG -> MCCB 63A C -> Branch MCB 16A C -> Load 10A
const buildSelectivityNodes = ({
  mainFuse,
  mccb,
  branchMcb,
  systemVoltageV = 400,
  faultLocation = 'LOAD',
  deviceStates = { fuse: 'CLOSED', mccb: 'CLOSED', mcb: 'CLOSED' },
  loadCurrentA = 10
}) => [
  {
    id: 'source-1',
    type: 'seriesSourceNode',
    position: { x: 30, y: 140 },
    data: { 
      label: `Source (${systemVoltageV}V)`,
      voltageV: systemVoltageV,
      mvaSc: 35
    }
  },
  {
    id: 'fuse-1',
    type: 'seriesFuseNode',
    position: { x: 240, y: 140 },
    data: { 
      label: `Main: Fuse ${mainFuse.ratingA}A ${mainFuse.type}`,
      ratingA: mainFuse.ratingA,
      type: mainFuse.type,
      state: deviceStates.fuse,
      isMain: true
    }
  },
  {
    id: 'mccb-1',
    type: 'seriesMccbNode',
    position: { x: 480, y: 140 },
    data: { 
      label: `MCCB ${mccb.ratingA}A ${mccb.curve || 'C'}`,
      ratingA: mccb.ratingA,
      curve: mccb.curve || 'C',
      iMult: mccb.iMult,
      tsd: mccb.tsd,
      state: deviceStates.mccb
    }
  },
  {
    id: 'mcb-1',
    type: 'seriesMcbNode',
    position: { x: 720, y: 140 },
    data: { 
      label: `Branch: MCB ${branchMcb.ratingA}A ${branchMcb.curve}`,
      ratingA: branchMcb.ratingA,
      curve: branchMcb.curve,
      state: deviceStates.mcb
    }
  },
  {
    id: 'load-1',
    type: 'seriesLoadNode',
    position: { x: 960, y: 140 },
    data: { 
      label: `Load ${loadCurrentA}A`,
      ratingA: loadCurrentA,
      voltageV: 230
    }
  }
];

const buildSelectivityEdges = ({
  faultLocation = 'LOAD',
  isFaultActive = false,
  faultCurrentA = 350,
  deviceStates = { fuse: 'CLOSED', mccb: 'CLOSED', mcb: 'CLOSED' },
  loadCurrentA = 10
}) => {
  const fuseTripped = deviceStates.fuse === 'OPEN' || deviceStates.fuse === 'BLOWN';
  const mccbTripped = deviceStates.mccb === 'TRIPPED' || deviceStates.mccb === 'OPEN';
  const mcbTripped = deviceStates.mcb === 'TRIPPED' || deviceStates.mcb === 'OPEN';

  // Section 1: Source to Fuse
  const s1Energized = !fuseTripped;
  const s1Fault = isFaultActive;
  const s1Current = fuseTripped ? 0 : s1Fault ? faultCurrentA : loadCurrentA;

  // Section 2: Fuse to MCCB
  const s2Energized = !fuseTripped && !mccbTripped;
  const s2Fault = isFaultActive && faultLocation !== 'MCCB';
  const s2Current = (fuseTripped || mccbTripped) ? 0 : isFaultActive ? (faultLocation === 'MCCB' ? 0 : faultCurrentA) : loadCurrentA;

  // Section 3: MCCB to MCB
  const s3Energized = !fuseTripped && !mccbTripped && !mcbTripped;
  const s3Fault = isFaultActive && faultLocation === 'LOAD';
  const s3Current = (fuseTripped || mccbTripped || mcbTripped) ? 0 : isFaultActive ? (faultLocation === 'LOAD' ? faultCurrentA : 0) : loadCurrentA;

  // Section 4: MCB to Load
  const s4Energized = !fuseTripped && !mccbTripped && !mcbTripped;
  const s4Current = s4Energized ? loadCurrentA : 0;

  const makeEdge = (id, source, target, energized, isFault, currentVal) => {
    const strokeColor = isFault ? '#EF4444' : energized ? '#5B8DEF' : '#334155';
    const labelText = isFault ? `⚡ Fault: ${currentVal} A` : energized ? `${currentVal} A` : '0 A (De-energized)';
    const labelColor = isFault ? '#F87171' : energized ? '#93C5FD' : '#64748B';

    return {
      id,
      source,
      target,
      animated: energized && currentVal > 0,
      label: labelText,
      labelStyle: { fill: labelColor, fontWeight: 700, fontSize: 10, fontFamily: 'JetBrains Mono' },
      labelBgStyle: { fill: '#080A0F', fillOpacity: 0.9, stroke: strokeColor, strokeWidth: 1, rx: 6, ry: 6 },
      style: {
        stroke: strokeColor,
        strokeWidth: isFault ? 4 : 3,
        filter: (energized && currentVal > 0) ? `drop-shadow(0 0 ${isFault ? '8px rgba(239, 68, 68, 0.7)' : '5px rgba(91, 141, 239, 0.5)'})` : 'none'
      }
    };
  };

  return [
    makeEdge('e-source-fuse', 'source-1', 'fuse-1', s1Energized, s1Fault, s1Current),
    makeEdge('e-fuse-mccb', 'fuse-1', 'mccb-1', s2Energized, s2Fault, s2Current),
    makeEdge('e-mccb-mcb', 'mccb-1', 'mcb-1', s3Energized, s3Fault, s3Current),
    makeEdge('e-mcb-load', 'mcb-1', 'load-1', s4Energized, false, s4Current)
  ];
};

let activeSimTimeout = null;

export const useSelectivityStore = create((set, get) => {
  const initialMainFuse = { ratingA: 100, type: 'gG' };
  const initialMccb = { ratingA: 63, curve: 'C', iMult: 8, tsd: 0.20 };
  const initialBranchMcb = { ratingA: 16, curve: 'C' };
  const initialFaultLocation = 'LOAD';
  const initialFaultCurrentA = 350;
  const initialLoadCurrentA = 10;
  const initialSystemVoltageV = 400;

  const locIndex = initialFaultLocation === 'LOAD' ? 2 : initialFaultLocation === 'MCB' ? 1 : 0;
  const initialProtectionEval = checkSelectivity(
    [initialMainFuse, initialMccb, initialBranchMcb],
    initialFaultCurrentA,
    locIndex
  );

  const initialEvaluation = evaluateSeriesSelectivity({
    faultLocation: initialFaultLocation,
    faultCurrentA: initialFaultCurrentA,
    mainFuse: initialMainFuse,
    mccb: initialMccb,
    branchMcb: initialBranchMcb
  });

  const initialStates = { fuse: 'CLOSED', mccb: 'CLOSED', mcb: 'CLOSED' };

  return {
    // Navigation inside Selectivity Lab
    activeRightTab: 'timeline', // 'timeline' | 'tcc' | 'results' | 'learn'
    setActiveRightTab: (tab) => set({ activeRightTab: tab }),

    // Active accordion focus in LeftPanel (when user taps node on canvas)
    activeSection: 'fault', // 'fuse' | 'mccb' | 'mcb' | 'fault'
    setActiveSection: (sec) => set({ activeSection: sec }),

    // Device Parameters
    activeTemplate: null, // Holds currently loaded pre-built SLD template object
    mainFuse: initialMainFuse,
    mccb: initialMccb,
    branchMcb: initialBranchMcb,
    systemVoltageV: initialSystemVoltageV,

    // Fault Scenario
    faultLocation: initialFaultLocation, // 'LOAD' | 'MCB' | 'MCCB'
    faultCurrentA: initialFaultCurrentA,
    loadCurrentA: initialLoadCurrentA,

    // Simulation States
    isSimulating: false,
    isFaultActive: false,
    hasInjected: false,
    deviceStates: initialStates, // { fuse: 'CLOSED'|'BLOWN', mccb: 'CLOSED'|'TRIPPED', mcb: 'CLOSED'|'TRIPPED' }

    // Evaluation & Coordination Analysis
    evaluation: initialEvaluation,
    protectionEval: initialProtectionEval,

    // Auto-coordinate suggested state
    suggestedCoordination: getAutoCoordinatedSettings(initialBranchMcb),

    // React Flow Graph
    nodes: buildSelectivityNodes({
      mainFuse: initialMainFuse,
      mccb: initialMccb,
      branchMcb: initialBranchMcb,
      systemVoltageV: initialSystemVoltageV,
      faultLocation: initialFaultLocation,
      deviceStates: initialStates,
      loadCurrentA: initialLoadCurrentA
    }),
    edges: buildSelectivityEdges({
      faultLocation: initialFaultLocation,
      isFaultActive: false,
      faultCurrentA: initialFaultCurrentA,
      deviceStates: initialStates,
      loadCurrentA: initialLoadCurrentA
    }),

    onNodesChange: (changes) => set((state) => ({
      nodes: applyNodeChanges(changes, state.nodes)
    })),
    onEdgesChange: (changes) => set((state) => ({
      edges: applyEdgeChanges(changes, state.edges)
    })),

    // SETTERS
    setFaultLocation: (locationId) => {
      set((state) => {
        const lIndex = locationId === 'LOAD' ? 2 : locationId === 'MCB' ? 1 : 0;
        const pEval = checkSelectivity(
          [state.mainFuse, state.mccb, state.branchMcb],
          state.faultCurrentA,
          lIndex
        );

        const evalRes = evaluateSeriesSelectivity({
          faultLocation: locationId,
          faultCurrentA: state.faultCurrentA,
          mainFuse: state.mainFuse,
          mccb: state.mccb,
          branchMcb: state.branchMcb
        });

        const newNodes = buildSelectivityNodes({
          mainFuse: state.mainFuse,
          mccb: state.mccb,
          branchMcb: state.branchMcb,
          systemVoltageV: state.systemVoltageV,
          faultLocation: locationId,
          deviceStates: state.deviceStates,
          loadCurrentA: state.loadCurrentA
        });

        const newEdges = buildSelectivityEdges({
          faultLocation: locationId,
          isFaultActive: state.isFaultActive,
          faultCurrentA: state.faultCurrentA,
          deviceStates: state.deviceStates,
          loadCurrentA: state.loadCurrentA
        });

        return {
          faultLocation: locationId,
          evaluation: evalRes,
          protectionEval: pEval,
          nodes: newNodes,
          edges: newEdges
        };
      });
    },

    setFaultCurrentA: (val) => {
      const numVal = Number(val);
      set((state) => {
        const lIndex = state.faultLocation === 'LOAD' ? 2 : state.faultLocation === 'MCB' ? 1 : 0;
        const pEval = checkSelectivity(
          [state.mainFuse, state.mccb, state.branchMcb],
          numVal,
          lIndex
        );

        const evalRes = evaluateSeriesSelectivity({
          faultLocation: state.faultLocation,
          faultCurrentA: numVal,
          mainFuse: state.mainFuse,
          mccb: state.mccb,
          branchMcb: state.branchMcb
        });

        return {
          faultCurrentA: numVal,
          evaluation: evalRes,
          protectionEval: pEval,
          edges: buildSelectivityEdges({
            faultLocation: state.faultLocation,
            isFaultActive: state.isFaultActive,
            faultCurrentA: numVal,
            deviceStates: state.deviceStates,
            loadCurrentA: state.loadCurrentA
          })
        };
      });
    },

    updateMainFuse: (updates) => {
      set((state) => {
        const newFuse = { ...state.mainFuse, ...updates };
        const lIndex = state.faultLocation === 'LOAD' ? 2 : state.faultLocation === 'MCB' ? 1 : 0;
        const pEval = checkSelectivity(
          [newFuse, state.mccb, state.branchMcb],
          state.faultCurrentA,
          lIndex
        );

        const evalRes = evaluateSeriesSelectivity({
          faultLocation: state.faultLocation,
          faultCurrentA: state.faultCurrentA,
          mainFuse: newFuse,
          mccb: state.mccb,
          branchMcb: state.branchMcb
        });

        return {
          mainFuse: newFuse,
          evaluation: evalRes,
          protectionEval: pEval,
          nodes: buildSelectivityNodes({
            mainFuse: newFuse,
            mccb: state.mccb,
            branchMcb: state.branchMcb,
            systemVoltageV: state.systemVoltageV,
            faultLocation: state.faultLocation,
            deviceStates: state.deviceStates,
            loadCurrentA: state.loadCurrentA
          })
        };
      });
    },

    updateMccb: (updates) => {
      set((state) => {
        const newMccb = { ...state.mccb, ...updates };
        const lIndex = state.faultLocation === 'LOAD' ? 2 : state.faultLocation === 'MCB' ? 1 : 0;
        const pEval = checkSelectivity(
          [state.mainFuse, newMccb, state.branchMcb],
          state.faultCurrentA,
          lIndex
        );

        const evalRes = evaluateSeriesSelectivity({
          faultLocation: state.faultLocation,
          faultCurrentA: state.faultCurrentA,
          mainFuse: state.mainFuse,
          mccb: newMccb,
          branchMcb: state.branchMcb
        });

        return {
          mccb: newMccb,
          evaluation: evalRes,
          protectionEval: pEval,
          nodes: buildSelectivityNodes({
            mainFuse: state.mainFuse,
            mccb: newMccb,
            branchMcb: state.branchMcb,
            systemVoltageV: state.systemVoltageV,
            faultLocation: state.faultLocation,
            deviceStates: state.deviceStates,
            loadCurrentA: state.loadCurrentA
          })
        };
      });
    },

    updateBranchMcb: (updates) => {
      set((state) => {
        const newMcb = { ...state.branchMcb, ...updates };
        const lIndex = state.faultLocation === 'LOAD' ? 2 : state.faultLocation === 'MCB' ? 1 : 0;
        const pEval = checkSelectivity(
          [state.mainFuse, state.mccb, newMcb],
          state.faultCurrentA,
          lIndex
        );

        const evalRes = evaluateSeriesSelectivity({
          faultLocation: state.faultLocation,
          faultCurrentA: state.faultCurrentA,
          mainFuse: state.mainFuse,
          mccb: state.mccb,
          branchMcb: newMcb
        });

        return {
          branchMcb: newMcb,
          evaluation: evalRes,
          protectionEval: pEval,
          suggestedCoordination: getAutoCoordinatedSettings(newMcb),
          nodes: buildSelectivityNodes({
            mainFuse: state.mainFuse,
            mccb: state.mccb,
            branchMcb: newMcb,
            systemVoltageV: state.systemVoltageV,
            faultLocation: state.faultLocation,
            deviceStates: state.deviceStates,
            loadCurrentA: state.loadCurrentA
          })
        };
      });
    },

    // AUTO FIX / AUTO COORDINATE: Automatically applies coordinated ratings
    applyAutoCoordination: () => {
      const state = get();
      const optimal = getAutoCoordinatedSettings(state.branchMcb);

      const lIndex = state.faultLocation === 'LOAD' ? 2 : state.faultLocation === 'MCB' ? 1 : 0;
      const pEval = checkSelectivity(
        [optimal.mainFuse, optimal.mccb, optimal.branchMcb],
        state.faultCurrentA,
        lIndex
      );

      const evalRes = evaluateSeriesSelectivity({
        faultLocation: state.faultLocation,
        faultCurrentA: state.faultCurrentA,
        mainFuse: optimal.mainFuse,
        mccb: optimal.mccb,
        branchMcb: optimal.branchMcb
      });

      set({
        mainFuse: optimal.mainFuse,
        mccb: optimal.mccb,
        branchMcb: optimal.branchMcb,
        evaluation: evalRes,
        protectionEval: pEval,
        nodes: buildSelectivityNodes({
          mainFuse: optimal.mainFuse,
          mccb: optimal.mccb,
          branchMcb: optimal.branchMcb,
          systemVoltageV: state.systemVoltageV,
          faultLocation: state.faultLocation,
          deviceStates: state.deviceStates,
          loadCurrentA: state.loadCurrentA
        }),
        edges: buildSelectivityEdges({
          faultLocation: state.faultLocation,
          isFaultActive: state.isFaultActive,
          faultCurrentA: state.faultCurrentA,
          deviceStates: state.deviceStates,
          loadCurrentA: state.loadCurrentA
        })
      });
    },

    // INJECT FAULT SIMULATION
    triggerSelectivityFault: () => {
      const state = get();
      if (state.isSimulating) return;

      useLabStore.getState().recordFaultInjection('selectivity_lab');

      if (activeSimTimeout) clearTimeout(activeSimTimeout);

      // 1. Start simulation
      set({
        isSimulating: true,
        isFaultActive: true,
        hasInjected: true,
        deviceStates: { fuse: 'CLOSED', mccb: 'CLOSED', mcb: 'CLOSED' },
        edges: buildSelectivityEdges({
          faultLocation: state.faultLocation,
          isFaultActive: true,
          faultCurrentA: state.faultCurrentA,
          deviceStates: { fuse: 'CLOSED', mccb: 'CLOSED', mcb: 'CLOSED' },
          loadCurrentA: state.loadCurrentA
        })
      });

      const lIndex = state.faultLocation === 'LOAD' ? 2 : state.faultLocation === 'MCB' ? 1 : 0;
      const pEval = checkSelectivity(
        [state.mainFuse, state.mccb, state.branchMcb],
        state.faultCurrentA,
        lIndex
      );

      const evalResult = evaluateSeriesSelectivity({
        faultLocation: state.faultLocation,
        faultCurrentA: state.faultCurrentA,
        mainFuse: state.mainFuse,
        mccb: state.mccb,
        branchMcb: state.branchMcb
      });

      // 2. Identify the fastest tripping device
      const fastest = evalResult.fastestDevice;

      // Animate tripping after realistic visual delay
      activeSimTimeout = setTimeout(() => {
        let newStates = { fuse: 'CLOSED', mccb: 'CLOSED', mcb: 'CLOSED' };

        if (fastest) {
          if (fastest.id === 'mcb') newStates.mcb = 'TRIPPED';
          else if (fastest.id === 'mccb') newStates.mccb = 'TRIPPED';
          else if (fastest.id === 'fuse') newStates.fuse = 'BLOWN';
        }

        // If miscoordinated and upstream was faster, mark downstream as unfaulted/opened
        set((s) => ({
          isSimulating: false,
          isFaultActive: false,
          deviceStates: newStates,
          protectionEval: pEval,
          nodes: buildSelectivityNodes({
            mainFuse: s.mainFuse,
            mccb: s.mccb,
            branchMcb: s.branchMcb,
            systemVoltageV: s.systemVoltageV,
            faultLocation: s.faultLocation,
            deviceStates: newStates,
            loadCurrentA: s.loadCurrentA
          }),
          edges: buildSelectivityEdges({
            faultLocation: s.faultLocation,
            isFaultActive: false,
            faultCurrentA: s.faultCurrentA,
            deviceStates: newStates,
            loadCurrentA: s.loadCurrentA
          })
        }));
        useLabStore.getState().completeLab('selectivity_lab');
      }, 500);
    },

    // Reset All Series Devices to CLOSED
    resetSelectivityLab: () => {
      if (activeSimTimeout) clearTimeout(activeSimTimeout);

      const initialStates = { fuse: 'CLOSED', mccb: 'CLOSED', mcb: 'CLOSED' };
      set((state) => ({
        isSimulating: false,
        isFaultActive: false,
        hasInjected: false,
        deviceStates: initialStates,
        nodes: buildSelectivityNodes({
          mainFuse: state.mainFuse,
          mccb: state.mccb,
          branchMcb: state.branchMcb,
          systemVoltageV: state.systemVoltageV,
          faultLocation: state.faultLocation,
          deviceStates: initialStates,
          loadCurrentA: state.loadCurrentA
        }),
        edges: buildSelectivityEdges({
          faultLocation: state.faultLocation,
          isFaultActive: false,
          faultCurrentA: state.faultCurrentA,
          deviceStates: initialStates,
          loadCurrentA: state.loadCurrentA
        })
      }));
    },

    // LOAD PRE-BUILT SLD TEMPLATE (Contractor SLD Presets)
    loadTemplate: (templateOrId) => {
      if (activeSimTimeout) clearTimeout(activeSimTimeout);

      let template = templateOrId;
      if (typeof templateOrId === 'string') {
        template = TEMPLATES_DATA.find((t) => t.id === templateOrId) || TEMPLATES_DATA[0];
      }

      if (!template || !template.labConfig) return;

      const cfg = template.labConfig;
      const mainFuse = cfg.mainFuse || { ratingA: 100, type: 'gG' };
      const mccb = cfg.mccb || { ratingA: 63, curve: 'C', iMult: 8, tsd: 0.20 };
      const branchMcb = cfg.branchMcb || { ratingA: 16, curve: 'C' };
      const systemVoltageV = cfg.systemVoltageV || 400;
      const faultCurrentA = cfg.faultCurrentA || 350;
      const faultLocation = cfg.faultLocation || 'LOAD';
      const loadCurrentA = cfg.loadCurrentA || 10;

      const lIndex = faultLocation === 'LOAD' ? 2 : faultLocation === 'MCB' ? 1 : 0;
      const pEval = checkSelectivity([mainFuse, mccb, branchMcb], faultCurrentA, lIndex);
      const evalRes = evaluateSeriesSelectivity({
        faultLocation,
        faultCurrentA,
        mainFuse,
        mccb,
        branchMcb
      });

      const initialStates = { fuse: 'CLOSED', mccb: 'CLOSED', mcb: 'CLOSED' };

      set({
        activeTemplate: template,
        mainFuse,
        mccb,
        branchMcb,
        systemVoltageV,
        faultLocation,
        faultCurrentA,
        loadCurrentA,
        isSimulating: false,
        isFaultActive: false,
        hasInjected: false,
        deviceStates: initialStates,
        evaluation: evalRes,
        protectionEval: pEval,
        suggestedCoordination: getAutoCoordinatedSettings(branchMcb),
        nodes: buildSelectivityNodes({
          mainFuse,
          mccb,
          branchMcb,
          systemVoltageV,
          faultLocation,
          deviceStates: initialStates,
          loadCurrentA
        }),
        edges: buildSelectivityEdges({
          faultLocation,
          isFaultActive: false,
          faultCurrentA,
          deviceStates: initialStates,
          loadCurrentA
        })
      });
    },

    clearActiveTemplate: () => {
      set({ activeTemplate: null });
    }
  };
});
