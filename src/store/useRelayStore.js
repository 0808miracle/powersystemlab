import { create } from 'zustand';
import { curves, tripTime, calculatePSM } from '../core/relay/idmt.js';
import { 
  CT_RATIOS, 
  RELAY_CURVES, 
  calculatePsm, 
  calculateRelayTripTime, 
  generateRelayTccPoints, 
  generateRelayWaveformData 
} from '../core/relay/relayPhysics.js';
import { useLabStore } from './useLabStore.js';
import { useFocusModeStore } from './useFocusModeStore.js';
import { triggerPhysicsFeedback } from '../utils/soundEffects.js';

export const useRelayStore = create((set, get) => {
  // Default parameters
  const initialCt = CT_RATIOS[2]; // 400/5 A
  const initialPickup = 1.0; // 1.0x In
  const initialTms = 0.30; // 0.30 TDS/TMS
  const initialCurve = 'SI';
  const initialFaultA = 4000; // 10x In = 4000A for 400A CT

  const initialPsm = calculatePSM(initialFaultA, initialPickup, initialCt.primaryA, initialCt.secondaryA);
  const initialTripTimeRaw = tripTime(initialFaultA, initialPickup * initialCt.primaryA, initialTms, initialCurve);
  const initialTripTime = isFinite(initialTripTimeRaw) ? initialTripTimeRaw : null;

  let simulationInterval = null;

  return {
    // CT Configurations
    ctRatioId: initialCt.id,
    ctPrimaryA: initialCt.primaryA,
    ctSecondaryA: initialCt.secondaryA,
    ctRatio: initialCt.ratio,

    // Relay Protection Settings
    pickupMultiplier: initialPickup, // 0.5 to 2.0x In
    tms: initialTms, // 0.05 to 1.0 (TDS)
    curveId: initialCurve, // SI, VI, EI, LTI, IEEE_MI, IEEE_VI, IEEE_EI

    // Operating & Fault State
    faultCurrentA: initialFaultA, // 100 to 5000 A
    psm: initialPsm,
    tripTimeSec: initialTripTime,
    
    // Status
    relayState: 'NORMAL', // 'NORMAL', 'PICKUP', 'TRIPPED'
    cbState: 'CLOSED', // 'CLOSED', 'OPEN'
    isFaultActive: false,
    isSimulating: false,
    countdownRemainingSec: 0,
    discTravelPercent: 0,
    
    // UI Tabs & Overlays
    activeRightTab: 'tcc', // 'tcc', 'waveform', 'results', 'learn'
    overlayCurves: false, // true to plot SI, VI, EI together

    // Setters & Actions
    setActiveRightTab: (tab) => set({ activeRightTab: tab }),
    setOverlayCurves: (val) => set({ overlayCurves: val }),
    toggleOverlayCurves: () => set((s) => ({ overlayCurves: !s.overlayCurves })),

    setCtRatio: (id) => {
      const ct = CT_RATIOS.find((c) => c.id === id) || CT_RATIOS[0];
      const { faultCurrentA, pickupMultiplier, tms, curveId } = get();
      const psm = calculatePSM(faultCurrentA, pickupMultiplier, ct.primaryA, ct.secondaryA);
      const tripRaw = tripTime(faultCurrentA, pickupMultiplier * ct.primaryA, tms, curveId);
      const tripTimeSec = isFinite(tripRaw) ? tripRaw : null;
      
      set({
        ctRatioId: ct.id,
        ctPrimaryA: ct.primaryA,
        ctSecondaryA: ct.secondaryA,
        ctRatio: ct.ratio,
        psm,
        tripTimeSec
      });
    },

    setPickupMultiplier: (val) => {
      const num = parseFloat(Number(val).toFixed(2));
      const { faultCurrentA, ctPrimaryA, ctSecondaryA, tms, curveId } = get();
      const psm = calculatePSM(faultCurrentA, num, ctPrimaryA, ctSecondaryA);
      const tripRaw = tripTime(faultCurrentA, num * ctPrimaryA, tms, curveId);
      const tripTimeSec = isFinite(tripRaw) ? tripRaw : null;
      
      set({
        pickupMultiplier: num,
        psm,
        tripTimeSec
      });
    },

    setTms: (val) => {
      const num = parseFloat(Number(val).toFixed(2));
      const { faultCurrentA, ctPrimaryA, ctSecondaryA, pickupMultiplier, curveId } = get();
      const psm = calculatePSM(faultCurrentA, pickupMultiplier, ctPrimaryA, ctSecondaryA);
      const tripRaw = tripTime(faultCurrentA, pickupMultiplier * ctPrimaryA, num, curveId);
      const tripTimeSec = isFinite(tripRaw) ? tripRaw : null;
      
      set({
        tms: num,
        tripTimeSec
      });
    },

    setCurveId: (id) => {
      const { faultCurrentA, ctPrimaryA, ctSecondaryA, pickupMultiplier, tms } = get();
      const psm = calculatePSM(faultCurrentA, pickupMultiplier, ctPrimaryA, ctSecondaryA);
      const tripRaw = tripTime(faultCurrentA, pickupMultiplier * ctPrimaryA, tms, id);
      const tripTimeSec = isFinite(tripRaw) ? tripRaw : null;
      
      set({
        curveId: id,
        tripTimeSec
      });
    },

    setFaultCurrentA: (val) => {
      const num = Math.round(Number(val));
      const { ctPrimaryA, ctSecondaryA, pickupMultiplier, tms, curveId } = get();
      const psm = calculatePSM(num, pickupMultiplier, ctPrimaryA, ctSecondaryA);
      const tripRaw = tripTime(num, pickupMultiplier * ctPrimaryA, tms, curveId);
      const tripTimeSec = isFinite(tripRaw) ? tripRaw : null;
      
      set({
        faultCurrentA: num,
        psm,
        tripTimeSec
      });
    },

    // Inject Fault Animation & Trip Countdown
    injectFault: () => {
      if (simulationInterval) {
        clearInterval(simulationInterval);
      }

      const { faultCurrentA, ctPrimaryA, ctSecondaryA, pickupMultiplier, tms, curveId } = get();
      const psm = calculatePSM(faultCurrentA, pickupMultiplier, ctPrimaryA, ctSecondaryA);
      const tripRaw = tripTime(faultCurrentA, pickupMultiplier * ctPrimaryA, tms, curveId);
      const tripTimeSec = isFinite(tripRaw) ? tripRaw : null;

      if (!tripTimeSec || psm <= 1.0) {
        // Current is below pickup threshold
        set({
          isFaultActive: true,
          relayState: 'NORMAL',
          cbState: 'CLOSED',
          discTravelPercent: 0,
          countdownRemainingSec: 0
        });

        setTimeout(() => {
          set({ isFaultActive: false });
        }, 1500);
        return;
      }

      // Start timing simulation
      const startTime = Date.now();
      const durationMs = Math.max(100, Math.min(6000, tripTimeSec * 1000)); // clamp display duration between 0.1s and 6s for snappy UI feel
      const actualTripTime = tripTimeSec;
      const tripFormatted = actualTripTime < 0.05 ? '0.03s' : actualTripTime < 1 ? `${(actualTripTime * 1000).toFixed(0)}ms` : `${actualTripTime.toFixed(2)}s`;

      useLabStore.getState().recordFaultInjection('relay_lab');
      triggerPhysicsFeedback('normal', 'relay');

      useFocusModeStore.getState().startFocusInjection({
        labId: 'relay_lab',
        faultText: `Injecting ${faultCurrentA}A (PSM = ${psm.toFixed(2)})...`,
        tripTitle: `TRIPPED in ${tripFormatted} - IDMT ${curveId}`,
        tripMechanism: `IEC 60255 OVERCURRENT RELAY`,
        tripSubtitle: `PSM = ${psm.toFixed(2)} • TMS/TDS = ${tms.toFixed(2)} • CT ${ctPrimaryA}/${ctSecondaryA}A`,
        badges: [
          { label: 'Fault Current', val: `${faultCurrentA} A` },
          { label: 'PSM Ratio', val: `${psm.toFixed(2)}×` },
          { label: 'Curve Type', val: curveId },
          { label: 'Time Multiplier', val: `${tms.toFixed(2)}` }
        ],
        replayFn: () => {
          get().resetRelay();
          setTimeout(() => {
            get().injectFault();
          }, 150);
        }
      });

      set({
        isFaultActive: true,
        isSimulating: true,
        relayState: 'PICKUP',
        cbState: 'CLOSED',
        countdownRemainingSec: actualTripTime,
        discTravelPercent: 0
      });

      const intervalStepMs = 50;
      simulationInterval = setInterval(() => {
        const elapsedMs = Date.now() - startTime;
        const progress = Math.min(1.0, elapsedMs / durationMs);
        const remainingSec = Math.max(0, actualTripTime * (1 - progress));
        const travel = progress * 100;

        if (progress >= 1.0) {
          clearInterval(simulationInterval);
          simulationInterval = null;
          set({
            isFaultActive: false,
            isSimulating: false,
            relayState: 'TRIPPED',
            cbState: 'OPEN',
            countdownRemainingSec: 0,
            discTravelPercent: 100
          });

          triggerPhysicsFeedback('instant', 'relay');

          useFocusModeStore.getState().markTripped({
            tripTitle: `TRIPPED in ${tripFormatted} - IDMT ${curveId}`,
            tripMechanism: `IEC 60255 OVERCURRENT RELAY`,
            tripSubtitle: `Relay Picked Up • Trip Contact Energized Shunt Trip Coil`
          });

          useLabStore.getState().completeLab('relay_lab');
        } else {
          set({
            countdownRemainingSec: parseFloat(remainingSec.toFixed(3)),
            discTravelPercent: parseFloat(travel.toFixed(1))
          });
        }
      }, intervalStepMs);
    },

    resetRelay: () => {
      if (simulationInterval) {
        clearInterval(simulationInterval);
        simulationInterval = null;
      }
      set({
        relayState: 'NORMAL',
        cbState: 'CLOSED',
        isFaultActive: false,
        isSimulating: false,
        countdownRemainingSec: 0,
        discTravelPercent: 0
      });
    },

    toggleBreaker: () => {
      const { cbState } = get();
      set({
        cbState: cbState === 'CLOSED' ? 'OPEN' : 'CLOSED',
        relayState: cbState === 'CLOSED' ? 'NORMAL' : 'NORMAL'
      });
    }
  };
});
