import { create } from 'zustand';
import { applyNodeChanges, applyEdgeChanges } from '@xyflow/react';
import { 
  calculateAcbTripTime, 
  checkAcbCanClose,
  generateAcbWaveforms, 
  ACB_RATINGS,
  ACB_ICU_OPTIONS,
  ACB_ICW_OPTIONS
} from '../core/acb/acbPhysics.js';
import { useLabStore } from './useLabStore.js';
import { useFocusModeStore } from './useFocusModeStore.js';
import { triggerPhysicsFeedback } from '../utils/soundEffects.js';

let activeAcbSimInterval = null;

export const useAcbStore = create((set, get) => {
  // Initial default settings
  const initialRatingA = 1600;
  const initialIrMult = 0.8;
  const initialIsdMult = 4.0;
  const initialTsd = 0.3;
  const initialIiMult = 8.0;
  const initialIcu = 65; // kA
  const initialIcsPercent = 100;
  const initialIcwRatingkA = 50; // 50kA
  const initialIcwDuration = 1.0; // 1s
  const initialUvCoil = true; // 230V Energized
  const initialControlVoltagePercent = 100; // 100% Un
  const initialControlVoltageV = 230; // 230V
  const initialDrawout = 'CONNECTED'; // CONNECTED | TEST | DISCONNECTED
  const initialFaultA = 12000; // 12 kA
  const initialLoadA = 1050; // 1050 A

  const initialTrip = calculateAcbTripTime({
    ratingA: initialRatingA,
    currentA: initialFaultA,
    irMultiplier: initialIrMult,
    isdMultiplier: initialIsdMult,
    tsdSec: initialTsd,
    iiMultiplier: initialIiMult,
    icukA: initialIcu,
    icwkA: initialIcwRatingkA,
    icwDurationSec: initialIcwDuration,
    uvCoilEnergized: initialUvCoil,
    controlVoltagePercent: initialControlVoltagePercent,
    controlVoltageV: initialControlVoltageV,
    drawoutPosition: initialDrawout
  });

  const buildAcbNodes = (state) => [
    {
      id: 'source-1',
      type: 'sourceNode',
      position: { x: 20, y: 120 },
      data: { label: '11kV/400V Substation Tx (2000kVA)', voltageV: 400 }
    },
    {
      id: 'acb-main',
      type: 'acbNode',
      position: { x: 380, y: 75 },
      data: { label: 'Main Incomer ACB (Category B)' }
    },
    {
      id: 'load-1',
      type: 'loadNode',
      position: { x: 960, y: 120 },
      data: { label: 'Main Switchboard Busway' }
    }
  ];

  const buildAcbEdges = (loadA, isFaultActive, faultA, isTripped, drawoutPosition) => {
    const isDisconnected = drawoutPosition === 'DISCONNECTED';
    const isTest = drawoutPosition === 'TEST';
    const isDeEnergized = isTripped || isDisconnected || isTest;
    const busColor = isFaultActive ? '#EF4444' : isDisconnected ? '#475569' : '#10B981';
    const loadColor = isFaultActive ? '#EF4444' : isDeEnergized ? '#475569' : '#10B981';

    return [
      {
        id: 'e1-acb',
        type: 'busbar',
        source: 'source-1',
        target: 'acb-main',
        animated: !isDisconnected,
        className: 'cu-conductor-edge',
        style: { 
          stroke: busColor, 
          strokeWidth: isFaultActive ? 6 : 5 
        }
      },
      {
        id: 'e-acb-load',
        type: 'busbar',
        source: 'acb-main',
        target: 'load-1',
        animated: !isDeEnergized,
        className: 'cu-conductor-edge',
        style: { 
          stroke: loadColor, 
          strokeWidth: isFaultActive ? 6 : 5 
        }
      }
    ];
  };

  return {
    // ACB Ratings & Settings
    ratingA: initialRatingA, // 400, 800, 1600, 2500
    irMultiplier: initialIrMult, // 0.4 - 1.0 x In
    isdMultiplier: initialIsdMult, // 1.5 - 10 x Ir
    tsdSec: initialTsd, // 0.1 - 0.5s
    iiMultiplier: initialIiMult, // 2 - 15 x Ir
    icukA: initialIcu, // 50, 65, 85, 100 kA
    icsPercent: initialIcsPercent, // 100%
    icwkA: initialIcwRatingkA, // 50 kA
    icwDurationSec: initialIcwDuration, // 1.0s or 3.0s
    uvCoilEnergized: initialUvCoil, // 230V AC toggle (true/false)
    controlVoltagePercent: initialControlVoltagePercent, // 0 - 100%
    controlVoltageV: initialControlVoltageV, // 0 - 250V
    drawoutPosition: initialDrawout, // 'CONNECTED' | 'TEST' | 'DISCONNECTED'
    springCharged: true, // Energy storage closing spring (true/false)
    lockoutAlert: null, // Error alert if closing is blocked by interlocks

    // Circuit & Fault States
    systemVoltageV: 400,
    faultCurrentA: initialFaultA,
    loadCurrentA: initialLoadA,
    acbState: 'ON', // 'ON' | 'OFF' | 'TRIPPED'
    tripMechanism: 'NONE', // 'LONG_TIME' | 'SHORT_TIME' | 'INSTANTANEOUS' | 'UV_COIL' | 'UV_DIP' | 'NONE'
    tripZone: null,
    tripRegion: initialTrip.region,
    tripTimeSec: null,
    totalI2t: 0,
    isFaultActive: false,
    isSimulating: false,
    timeLapseSpeed: 1,
    simProgressPercent: 0,
    elapsedTimeSec: 0,
    hasInjectedFault: false,
    setTimeLapseSpeed: (speed) => set({ timeLapseSpeed: speed }),

    // Breaking & Withstand Analysis Flags
    isIcuExceeded: initialTrip.isIcuExceeded,
    isIcwExceeded: initialTrip.isIcwExceeded,
    canBreak: initialTrip.canBreak,
    tLOnlySec: initialTrip.tLOnlySec,
    sDelaySec: initialTrip.sDelaySec,
    iTripSec: initialTrip.iTripSec,

    // Active Right Tab
    activeRightTab: 'tcc', // 'waveform' | 'tcc' | 'results' | 'learn'

    // Waveform Series
    waveformSeries: null,

    // SLD Flow Elements
    nodes: buildAcbNodes({}),
    edges: buildAcbEdges(initialLoadA, false, initialFaultA, false, initialDrawout),

    // Tab switcher & Alert clearer
    setActiveRightTab: (tab) => set({ activeRightTab: tab }),
    clearLockoutAlert: () => set({ lockoutAlert: null }),

    // Setters for Settings
    setRatingA: (val) => {
      const rating = Number(val);
      set((state) => {
        const tripCalc = calculateAcbTripTime({
          ratingA: rating,
          currentA: state.faultCurrentA,
          irMultiplier: state.irMultiplier,
          isdMultiplier: state.isdMultiplier,
          tsdSec: state.tsdSec,
          iiMultiplier: state.iiMultiplier,
          icukA: state.icukA,
          icwkA: state.icwkA,
          icwDurationSec: state.icwDurationSec,
          uvCoilEnergized: state.uvCoilEnergized,
          controlVoltagePercent: state.controlVoltagePercent,
          controlVoltageV: state.controlVoltageV,
          drawoutPosition: state.drawoutPosition
        });
        return {
          ratingA: rating,
          isIcuExceeded: tripCalc.isIcuExceeded,
          isIcwExceeded: tripCalc.isIcwExceeded,
          canBreak: tripCalc.canBreak,
          tripRegion: tripCalc.region,
          tLOnlySec: tripCalc.tLOnlySec,
          sDelaySec: tripCalc.sDelaySec,
          iTripSec: tripCalc.iTripSec
        };
      });
    },

    setIrMultiplier: (val) => {
      const ir = Number(val);
      set((state) => {
        const tripCalc = calculateAcbTripTime({
          ratingA: state.ratingA,
          currentA: state.faultCurrentA,
          irMultiplier: ir,
          isdMultiplier: state.isdMultiplier,
          tsdSec: state.tsdSec,
          iiMultiplier: state.iiMultiplier,
          icukA: state.icukA,
          icwkA: state.icwkA,
          icwDurationSec: state.icwDurationSec,
          uvCoilEnergized: state.uvCoilEnergized,
          controlVoltagePercent: state.controlVoltagePercent,
          controlVoltageV: state.controlVoltageV,
          drawoutPosition: state.drawoutPosition
        });
        return {
          irMultiplier: ir,
          isIcuExceeded: tripCalc.isIcuExceeded,
          isIcwExceeded: tripCalc.isIcwExceeded,
          canBreak: tripCalc.canBreak,
          tripRegion: tripCalc.region,
          tLOnlySec: tripCalc.tLOnlySec,
          sDelaySec: tripCalc.sDelaySec,
          iTripSec: tripCalc.iTripSec
        };
      });
    },

    setIsdMultiplier: (val) => {
      const isd = Number(val);
      set((state) => {
        const tripCalc = calculateAcbTripTime({
          ratingA: state.ratingA,
          currentA: state.faultCurrentA,
          irMultiplier: state.irMultiplier,
          isdMultiplier: isd,
          tsdSec: state.tsdSec,
          iiMultiplier: state.iiMultiplier,
          icukA: state.icukA,
          icwkA: state.icwkA,
          icwDurationSec: state.icwDurationSec,
          uvCoilEnergized: state.uvCoilEnergized,
          controlVoltagePercent: state.controlVoltagePercent,
          controlVoltageV: state.controlVoltageV,
          drawoutPosition: state.drawoutPosition
        });
        return {
          isdMultiplier: isd,
          isIcuExceeded: tripCalc.isIcuExceeded,
          isIcwExceeded: tripCalc.isIcwExceeded,
          canBreak: tripCalc.canBreak,
          tripRegion: tripCalc.region,
          tLOnlySec: tripCalc.tLOnlySec,
          sDelaySec: tripCalc.sDelaySec,
          iTripSec: tripCalc.iTripSec
        };
      });
    },

    setTsdSec: (val) => {
      const tsd = Number(val);
      set((state) => {
        const tripCalc = calculateAcbTripTime({
          ratingA: state.ratingA,
          currentA: state.faultCurrentA,
          irMultiplier: state.irMultiplier,
          isdMultiplier: state.isdMultiplier,
          tsdSec: tsd,
          iiMultiplier: state.iiMultiplier,
          icukA: state.icukA,
          icwkA: state.icwkA,
          icwDurationSec: state.icwDurationSec,
          uvCoilEnergized: state.uvCoilEnergized,
          controlVoltagePercent: state.controlVoltagePercent,
          controlVoltageV: state.controlVoltageV,
          drawoutPosition: state.drawoutPosition
        });
        return {
          tsdSec: tsd,
          isIcuExceeded: tripCalc.isIcuExceeded,
          isIcwExceeded: tripCalc.isIcwExceeded,
          canBreak: tripCalc.canBreak,
          tripRegion: tripCalc.region,
          tLOnlySec: tripCalc.tLOnlySec,
          sDelaySec: tripCalc.sDelaySec,
          iTripSec: tripCalc.iTripSec
        };
      });
    },

    setIiMultiplier: (val) => {
      const ii = Number(val);
      set((state) => {
        const tripCalc = calculateAcbTripTime({
          ratingA: state.ratingA,
          currentA: state.faultCurrentA,
          irMultiplier: state.irMultiplier,
          isdMultiplier: state.isdMultiplier,
          tsdSec: state.tsdSec,
          iiMultiplier: ii,
          icukA: state.icukA,
          icwkA: state.icwkA,
          icwDurationSec: state.icwDurationSec,
          uvCoilEnergized: state.uvCoilEnergized,
          controlVoltagePercent: state.controlVoltagePercent,
          controlVoltageV: state.controlVoltageV,
          drawoutPosition: state.drawoutPosition
        });
        return {
          iiMultiplier: ii,
          isIcuExceeded: tripCalc.isIcuExceeded,
          isIcwExceeded: tripCalc.isIcwExceeded,
          canBreak: tripCalc.canBreak,
          tripRegion: tripCalc.region,
          tLOnlySec: tripCalc.tLOnlySec,
          sDelaySec: tripCalc.sDelaySec,
          iTripSec: tripCalc.iTripSec
        };
      });
    },

    setIcukA: (val) => {
      const icu = Number(val);
      set((state) => {
        const tripCalc = calculateAcbTripTime({
          ratingA: state.ratingA,
          currentA: state.faultCurrentA,
          irMultiplier: state.irMultiplier,
          isdMultiplier: state.isdMultiplier,
          tsdSec: state.tsdSec,
          iiMultiplier: state.iiMultiplier,
          icukA: icu,
          icwkA: state.icwkA,
          icwDurationSec: state.icwDurationSec,
          uvCoilEnergized: state.uvCoilEnergized,
          controlVoltagePercent: state.controlVoltagePercent,
          controlVoltageV: state.controlVoltageV,
          drawoutPosition: state.drawoutPosition
        });
        return {
          icukA: icu,
          isIcuExceeded: tripCalc.isIcuExceeded,
          isIcwExceeded: tripCalc.isIcwExceeded,
          canBreak: tripCalc.canBreak
        };
      });
    },

    setIcwDurationSec: (val) => {
      const duration = Number(val);
      set({ icwDurationSec: duration });
    },

    // UV Coil & Control Voltage Dip Handler (< 70% Un trips per IEC 60947-2)
    setControlVoltagePercent: (percent) => {
      const p = Math.max(0, Math.min(100, Number(percent)));
      const v = Math.round((p / 100) * 230);
      set((state) => {
        const isDipTrip = p < 70;
        const tripCalc = calculateAcbTripTime({
          ratingA: state.ratingA,
          currentA: state.faultCurrentA,
          irMultiplier: state.irMultiplier,
          isdMultiplier: state.isdMultiplier,
          tsdSec: state.tsdSec,
          iiMultiplier: state.iiMultiplier,
          icukA: state.icukA,
          icwkA: state.icwkA,
          icwDurationSec: state.icwDurationSec,
          uvCoilEnergized: state.uvCoilEnergized && p > 0,
          controlVoltagePercent: p,
          controlVoltageV: v,
          drawoutPosition: state.drawoutPosition
        });

        if (isDipTrip && state.acbState === 'ON') {
          // Automatic Voltage Dip Trip occurs immediately
          return {
            controlVoltagePercent: p,
            controlVoltageV: v,
            acbState: 'TRIPPED',
            tripMechanism: 'UV_DIP',
            tripZone: `Voltage Dip Trip (V = ${p}% / ${v}V < 70% Un)`,
            tripRegion: 'UV_DIP',
            tripTimeSec: 0.04,
            edges: buildAcbEdges(state.loadCurrentA, false, state.faultCurrentA, true, state.drawoutPosition)
          };
        }

        return {
          controlVoltagePercent: p,
          controlVoltageV: v,
          tripRegion: tripCalc.region
        };
      });
    },

    setControlVoltageV: (volts) => {
      const v = Math.max(0, Math.min(250, Number(volts)));
      const p = Math.round((v / 230) * 100);
      get().setControlVoltagePercent(p);
    },

    // UV Coil 230V AC Toggle (Energized vs Loss of Voltage)
    setUvCoilEnergized: (val) => {
      const energized = Boolean(val);
      set((state) => {
        if (!energized && state.acbState === 'ON') {
          // UV trip occurs
          return {
            uvCoilEnergized: false,
            controlVoltagePercent: 0,
            controlVoltageV: 0,
            acbState: 'TRIPPED',
            tripMechanism: 'UV_COIL',
            tripZone: 'Undervoltage Release (230V Coil Loss / E-Stop)',
            tripRegion: 'UV_TRIP',
            tripTimeSec: 0.04,
            edges: buildAcbEdges(state.loadCurrentA, false, state.faultCurrentA, true, state.drawoutPosition)
          };
        }
        return { 
          uvCoilEnergized: energized,
          controlVoltagePercent: energized ? 100 : 0,
          controlVoltageV: energized ? 230 : 0
        };
      });
    },

    // Drawout Position Selector: CONNECTED | TEST | DISCONNECTED with automatic racking trip interlock
    setDrawoutPosition: (pos) => {
      set((state) => {
        const wasOn = state.acbState === 'ON';
        const isRackingOutWhileClosed = wasOn && pos !== 'CONNECTED';
        
        let nextState = state.acbState;
        let mechanism = state.tripMechanism;
        let zone = state.tripZone;
        let alert = null;

        if (isRackingOutWhileClosed) {
          // Racking interlock trips ACB instantly to prevent drawing arc on disconnecting stabs
          nextState = 'TRIPPED';
          mechanism = 'RACKING_INTERLOCK';
          zone = 'Racking Interlock Trip (Carriage moved while closed)';
          alert = 'Safety Interlock: Racking ACB while closed triggered automatic safety trip to protect primary disconnect stabs!';
        }

        const tripCalc = calculateAcbTripTime({
          ratingA: state.ratingA,
          currentA: state.faultCurrentA,
          irMultiplier: state.irMultiplier,
          isdMultiplier: state.isdMultiplier,
          tsdSec: state.tsdSec,
          iiMultiplier: state.iiMultiplier,
          icukA: state.icukA,
          icwkA: state.icwkA,
          icwDurationSec: state.icwDurationSec,
          uvCoilEnergized: state.uvCoilEnergized,
          controlVoltagePercent: state.controlVoltagePercent,
          controlVoltageV: state.controlVoltageV,
          drawoutPosition: pos
        });

        return {
          drawoutPosition: pos,
          acbState: nextState,
          tripMechanism: mechanism,
          tripZone: zone,
          tripRegion: tripCalc.region,
          lockoutAlert: alert,
          edges: buildAcbEdges(state.loadCurrentA, state.isFaultActive, state.faultCurrentA, nextState !== 'ON', pos)
        };
      });
    },

    // Charge Spring mechanism
    chargeSpring: () => set({ springCharged: true, lockoutAlert: null }),

    setFaultCurrentA: (val) => {
      const fault = Number(val);
      set((state) => {
        const tripCalc = calculateAcbTripTime({
          ratingA: state.ratingA,
          currentA: fault,
          irMultiplier: state.irMultiplier,
          isdMultiplier: state.isdMultiplier,
          tsdSec: state.tsdSec,
          iiMultiplier: state.iiMultiplier,
          icukA: state.icukA,
          icwkA: state.icwkA,
          icwDurationSec: state.icwDurationSec,
          uvCoilEnergized: state.uvCoilEnergized,
          controlVoltagePercent: state.controlVoltagePercent,
          controlVoltageV: state.controlVoltageV,
          drawoutPosition: state.drawoutPosition
        });
        return {
          faultCurrentA: fault,
          isIcuExceeded: tripCalc.isIcuExceeded,
          isIcwExceeded: tripCalc.isIcwExceeded,
          canBreak: tripCalc.canBreak,
          tripRegion: tripCalc.region,
          tLOnlySec: tripCalc.tLOnlySec,
          sDelaySec: tripCalc.sDelaySec,
          iTripSec: tripCalc.iTripSec
        };
      });
    },

    // Manual ACB Close & Open Commands with Interlocking Checks
    closeAcb: () => {
      const state = get();
      const check = checkAcbCanClose({
        drawoutPosition: state.drawoutPosition,
        springCharged: state.springCharged,
        uvCoilEnergized: state.uvCoilEnergized,
        controlVoltagePercent: state.controlVoltagePercent,
        controlVoltageV: state.controlVoltageV
      });

      if (!check.canClose) {
        set({ lockoutAlert: check.reason });
        return;
      }

      set({
        acbState: 'ON',
        springCharged: false, // Spring discharges to drive heavy main contacts closed
        tripMechanism: 'NONE',
        tripZone: null,
        lockoutAlert: null,
        edges: buildAcbEdges(state.loadCurrentA, false, state.faultCurrentA, false, state.drawoutPosition)
      });
    },

    openAcb: () => {
      set((state) => ({
        acbState: 'OFF',
        tripMechanism: 'NONE',
        edges: buildAcbEdges(state.loadCurrentA, false, state.faultCurrentA, true, state.drawoutPosition)
      }));
    },

    // Inject Short-Circuit Fault Simulation
    injectFault: () => {
      const state = get();
      if (activeAcbSimInterval) {
        clearInterval(activeAcbSimInterval);
      }

      if (state.drawoutPosition !== 'CONNECTED') {
        // Cannot inject fault on disconnected or test position
        set({
          lockoutAlert: `Fault Injection Blocked: Breaker is in ${state.drawoutPosition} position. Main power bus is isolated from feeder.`
        });
        return;
      }

      if (state.acbState !== 'ON') {
        set({
          lockoutAlert: 'Fault Injection Blocked: ACB is currently Open/Tripped. Close the breaker first to inject prospective short-circuit current.'
        });
        return;
      }

      // Calculate Trip Timing per ACB Category B Engine
      const tripResult = calculateAcbTripTime({
        ratingA: state.ratingA,
        currentA: state.faultCurrentA,
        irMultiplier: state.irMultiplier,
        isdMultiplier: state.isdMultiplier,
        tsdSec: state.tsdSec,
        iiMultiplier: state.iiMultiplier,
        icukA: state.icukA,
        icwkA: state.icwkA,
        icwDurationSec: state.icwDurationSec,
        uvCoilEnergized: state.uvCoilEnergized,
        controlVoltagePercent: state.controlVoltagePercent,
        controlVoltageV: state.controlVoltageV,
        drawoutPosition: state.drawoutPosition
      });

      const multiple = (state.faultCurrentA / state.ratingA).toFixed(1);
      const tripTimeFormatted = tripResult.tripTimeSec ? (tripResult.tripTimeSec < 0.05 ? '0.03s' : tripResult.tripTimeSec < 1 ? `${(tripResult.tripTimeSec * 1000).toFixed(0)}ms` : `${tripResult.tripTimeSec.toFixed(2)}s`) : '0.30s';

      // Start Focus Mode
      useLabStore.getState().recordFaultInjection('acb_lab');
      triggerPhysicsFeedback('normal', 'acb');

      useFocusModeStore.getState().startFocusInjection({
        labId: 'acb_lab',
        faultText: `Injecting ${(state.faultCurrentA / 1000).toFixed(1)}kA (${multiple}× In)...`,
        tripTitle: `TRIPPED in ${tripTimeFormatted} - ${tripResult.region || 'ACB TRIP'}`,
        tripMechanism: 'AIR CIRCUIT BREAKER (CATEGORY B)',
        tripSubtitle: `Frame In = ${state.ratingA}A • Icw = ${state.icwkA}kA (1s) • Icu = ${state.icukA}kA`,
        badges: [
          { label: 'Fault Current', val: `${(state.faultCurrentA / 1000).toFixed(1)} kA` },
          { label: 'Multiple', val: `${multiple}× In` },
          { label: 'Short-Time Icw', val: `${state.icwkA} kA` },
          { label: 'Breaking Capacity', val: `${state.icukA} kA` }
        ],
        replayFn: () => {
          get().resetAcb();
          setTimeout(() => {
            get().injectFault();
          }, 150);
        }
      });

      // Generate Waveform series
      const waveforms = generateAcbWaveforms({
        currentA: state.faultCurrentA,
        systemVoltageV: state.systemVoltageV,
        tripTimeSec: tripResult.isTripped ? tripResult.tripTimeSec : 0.5,
        tripMechanism: tripResult.tripMechanism
      });

      set({
        isFaultActive: true,
        isSimulating: true,
        hasInjectedFault: true,
        acbState: 'ON',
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
        waveformSeries: waveforms,
        lockoutAlert: null,
        edges: buildAcbEdges(state.loadCurrentA, true, state.faultCurrentA, false, state.drawoutPosition)
      });

      // Animated trip visual delay scaled by timeLapseSpeed (0.1x..1x)
      const totalVisualMs = tripResult.isTripped 
        ? Math.min(3000, Math.max(250, tripResult.tripTimeSec * 1000))
        : 2000;
      let elapsedVisualMs = 0;

      set({ simProgressPercent: 0, elapsedTimeSec: 0 });

      activeAcbSimInterval = setInterval(() => {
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

        clearInterval(activeAcbSimInterval);
        activeAcbSimInterval = null;

        if (tripResult.isTripped) {
          set({
            acbState: 'TRIPPED',
            tripMechanism: tripResult.tripMechanism,
            tripZone: tripResult.zone,
            tripRegion: tripResult.region,
            tripTimeSec: tripResult.tripTimeSec,
            isFaultActive: false,
            isSimulating: false,
            simProgressPercent: 100,
            totalI2t: waveforms.totalI2t,
            edges: buildAcbEdges(state.loadCurrentA, false, state.faultCurrentA, true, state.drawoutPosition)
          });
          if (tripResult.isIcuExceeded) {
            triggerPhysicsFeedback('explosion', 'acb');
          } else if (tripResult.tripMechanism === 'LONG_TIME') {
            triggerPhysicsFeedback('thermal', 'acb');
          } else {
            triggerPhysicsFeedback('magnetic', 'acb');
          }

          useFocusModeStore.getState().markTripped({
            tripTitle: `TRIPPED in ${tripTimeFormatted} - ${tripResult.region || 'ACB TRIP'}`,
            tripMechanism: 'AIR CIRCUIT BREAKER (CATEGORY B)',
            tripSubtitle: `Cleared in ${tripTimeFormatted} • Main Arcing Horns Quenched Arc`
          });

          useLabStore.getState().completeLab('acb_lab');
        } else {
          triggerPhysicsFeedback('normal', 'acb');
          set({
            isFaultActive: false,
            isSimulating: false,
            simProgressPercent: 0,
            tripMechanism: 'NONE',
            tripZone: 'Circuit Withstood (I \u2264 1.05 Ir)',
            edges: buildAcbEdges(state.loadCurrentA, false, state.faultCurrentA, false, state.drawoutPosition)
          });
        }
      }, 50);
    },

    // Reset ACB to ON / Latched
    resetAcb: () => {
      if (activeAcbSimInterval) {
        clearInterval(activeAcbSimInterval);
      }
      const state = get();
      const tripCalc = calculateAcbTripTime({
        ratingA: state.ratingA,
        currentA: state.faultCurrentA,
        irMultiplier: state.irMultiplier,
        isdMultiplier: state.isdMultiplier,
        tsdSec: state.tsdSec,
        iiMultiplier: state.iiMultiplier,
        icukA: state.icukA,
        icwkA: state.icwkA,
        icwDurationSec: state.icwDurationSec,
        uvCoilEnergized: state.uvCoilEnergized,
        controlVoltagePercent: state.controlVoltagePercent,
        controlVoltageV: state.controlVoltageV,
        drawoutPosition: state.drawoutPosition
      });

      set({
        acbState: 'ON',
        springCharged: true,
        tripMechanism: 'NONE',
        tripZone: null,
        tripRegion: tripCalc.region,
        tripTimeSec: null,
        isFaultActive: false,
        isSimulating: false,
        simProgressPercent: 0,
        elapsedTimeSec: 0,
        hasInjectedFault: false,
        lockoutAlert: null,
        isIcuExceeded: tripCalc.isIcuExceeded,
        isIcwExceeded: tripCalc.isIcwExceeded,
        canBreak: tripCalc.canBreak,
        tLOnlySec: tripCalc.tLOnlySec,
        sDelaySec: tripCalc.sDelaySec,
        iTripSec: tripCalc.iTripSec,
        edges: buildAcbEdges(state.loadCurrentA, false, state.faultCurrentA, false, state.drawoutPosition)
      });
    },

    // React Flow Node / Edge Change Handlers
    onNodesChange: (changes) => set((state) => ({
      nodes: applyNodeChanges(changes, state.nodes)
    })),
    onEdgesChange: (changes) => set((state) => ({
      edges: applyEdgeChanges(changes, state.edges)
    }))
  };
});
