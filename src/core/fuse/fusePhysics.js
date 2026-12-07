/**
 * IEC 60269-1 / IEC 60269-2 / IEC 60269-4 Low-Voltage Fuse Physics Engine
 * Multi-type support: gG (Full-range cable), aM (Motor circuit), aR (Ultra-rapid semiconductor), gS (Full-range semiconductor)
 * Real log-log interpolation, thermal mass dynamics, Joule integral (I^2*t),
 * and conventional fusing checks.
 */

import fuseDataJson from './iec60269-gG.json';
import { getBreakingResult } from './voltageEffect.js';

export const FUSE_CATALOG = fuseDataJson.fuses;
export const FUSE_TYPES = fuseDataJson.fuseTypes;
export const NH_SIZES = fuseDataJson.nhSizes;

/**
 * Find fuse spec by nominal current rating
 */
export function getFuseByRating(ratingA) {
  const rating = Number(ratingA);
  const found = FUSE_CATALOG.find((f) => f.ratingA === rating);
  if (found) return found;
  return FUSE_CATALOG.reduce((prev, curr) => 
    Math.abs(curr.ratingA - rating) < Math.abs(prev.ratingA - rating) ? curr : prev
  , FUSE_CATALOG[0]);
}

/**
 * Get curve points for specific fuse type and rating
 */
export function getCurvePointsForType(ratingA, fuseType = 'gG') {
  const fuse = getFuseByRating(ratingA);
  if (!fuse) return [];
  if (fuse.curvesByType && fuse.curvesByType[fuseType]) {
    return fuse.curvesByType[fuseType];
  }
  return fuse.gates || fuse.curvePoints || [];
}

/**
 * Calculates pre-arcing time using log-log interpolation across IEC 60269 gates
 * @param {number} currentA - Injected fault or prospective current in Amperes RMS
 * @param {number} ratingA - Nominal fuse rating (16, 32, 63, 100, 160, 250, 400)
 * @param {string} fuseType - 'gG' | 'aM' | 'aR' | 'gS'
 * @returns {number} Pre-arcing time in seconds
 */
export function getPreArcingTime(currentA, ratingA, fuseType = 'gG') {
  const I = Number(currentA);
  const In = Number(ratingA);
  if (!Number.isFinite(I) || !Number.isFinite(In) || I <= 0 || In <= 0) return Infinity;
  const fuse = getFuseByRating(In);
  if (!fuse) return Infinity;

  // 1. TYPE aM: Partial Range Motor Circuit
  // For I < 4 * In, return Infinity (does NOT melt on overloads)
  if (fuseType === 'aM') {
    if (I < 4.0 * In) {
      return Infinity;
    }
  } else if (fuseType === 'gG') {
    // Conventional non-fusing threshold for gG (1.25 * In)
    if (I <= fuse.infA || I <= In * 1.25) {
      return Infinity;
    }
  } else if (fuseType === 'aR') {
    // aR semiconductor: non-fusing below 1.20 * In
    if (I <= In * 1.20) {
      return Infinity;
    }
  } else if (fuseType === 'gS') {
    // gS full-range semiconductor: non-fusing below 1.25 * In
    if (I <= In * 1.25) {
      return Infinity;
    }
  }

  const points = getCurvePointsForType(In, fuseType);
  if (!points || points.length === 0) return Infinity;

  // Format points with normalized {I, t}
  const normPoints = points.map(p => ({
    I: p.I !== undefined ? p.I : p.i,
    t: p.t
  })).sort((a, b) => a.I - b.I);

  // If current is below the lowest gate point
  if (I <= normPoints[0].I) {
    // Extrapolate from first two points if possible, else clamp to first gate time
    if (normPoints.length >= 2 && normPoints[0].I > 0 && normPoints[1].I > normPoints[0].I) {
      const p1 = normPoints[0];
      const p2 = normPoints[1];
      const logI = Math.log10(I);
      const logI1 = Math.log10(p1.I);
      const logI2 = Math.log10(p2.I);
      const logT1 = Math.log10(p1.t);
      const logT2 = Math.log10(p2.t);
      const slope = (logT2 - logT1) / (logI2 - logI1);
      const logT = logT1 + slope * (logI - logI1);
      return Math.max(p1.t, Math.pow(10, logT));
    }
    return normPoints[0].t;
  }

  // If current exceeds highest gate point
  if (I >= normPoints[normPoints.length - 1].I) {
    const last = normPoints[normPoints.length - 1];
    const prev = normPoints[normPoints.length - 2] || normPoints[0];
    if (last.I === prev.I) return last.t;

    const logI = Math.log10(I);
    const logI_last = Math.log10(last.I);
    const logI_prev = Math.log10(prev.I);
    const logT_last = Math.log10(last.t);
    const logT_prev = Math.log10(prev.t);

    const slope = (logT_last - logT_prev) / (logI_last - logI_prev);
    const logT = logT_last + slope * (logI - logI_last);
    return Math.max(0.00001, Math.pow(10, logT));
  }

  // Bounding segment log-log interpolation
  for (let idx = 0; idx < normPoints.length - 1; idx++) {
    const p1 = normPoints[idx];
    const p2 = normPoints[idx + 1];

    if (I >= p1.I && I <= p2.I) {
      const logI = Math.log10(I);
      const logI1 = Math.log10(p1.I);
      const logI2 = Math.log10(p2.I);
      const logT1 = Math.log10(p1.t);
      const logT2 = Math.log10(p2.t);

      const ratio = (logI - logI1) / (logI2 - logI1);
      const logT = logT1 + ratio * (logT2 - logT1);
      return Math.max(0.00001, Math.pow(10, logT));
    }
  }

  return 0.001;
}

/**
 * Dynamic thermal update step
 * Updates state { temp, energy, time, melted }
 */
export function updateThermal(I, In, dt, state, fuseType = 'gG') {
  const currentI = Math.max(0, Number(I));
  const ratingIn = Math.max(1, Number(In));
  const timeStep = Math.max(0.0001, Number(dt));

  const currentState = state || {
    temp: 25,
    energy: 0,
    time: 0,
    melted: false
  };

  if (currentState.melted) {
    return { ...currentState, temp: 300, melted: true };
  }

  const preArcingSec = getPreArcingTime(currentI, ratingIn, fuseType);
  const fuse = getFuseByRating(ratingIn);
  const preArcI2t = (fuse && Number.isFinite(fuse.preArcingI2t)) ? fuse.preArcingI2t : (Math.pow(ratingIn, 2) * 10);
  const ambientTemp = 25;
  const meltTempThreshold = 960; // Silver/copper element melting point (232°C M-effect inflection -> 960°C vaporize)

  let newTemp = currentState.temp;
  let newEnergy = currentState.energy + (currentI * currentI * timeStep);
  let newTime = currentState.time + timeStep;
  let isMelted = false;

  if (!isFinite(preArcingSec) || preArcingSec > 3600) {
    // Non-melting zone: equilibrium temp with exponential thermal cooling
    const targetEquilibriumTemp = ambientTemp + Math.pow(currentI / ratingIn, 2) * (fuseType === 'aM' ? 35 : 45);
    const thermalTimeConstant = 60.0;
    newTemp += ((targetEquilibriumTemp - newTemp) / thermalTimeConstant) * timeStep;
    newTemp = Math.min(115, Math.max(ambientTemp, newTemp));
    isMelted = false;
    newEnergy = Math.max(0, newEnergy * Math.exp(-timeStep / 5.0));
  } else {
    // Active heating: melt when accumulated I²t reaches pre-arcing I²t
    if (newEnergy >= preArcI2t) {
      newTemp = meltTempThreshold;
      isMelted = true;
    } else {
      const progress = Math.min(1, newEnergy / preArcI2t);
      // Two-stage thermal curve: rapid rise to 232°C M-effect eutectic, then accelerating climb to 960°C
      newTemp = progress < 0.35
        ? ambientTemp + (progress / 0.35) * (232 - ambientTemp)
        : 232 + ((progress - 0.35) / 0.65) * (meltTempThreshold - 232);
    }
  }

  return {
    temp: +newTemp.toFixed(1),
    energy: Math.round(newEnergy),
    time: +newTime.toFixed(4),
    melted: isMelted
  };
}

/**
 * Checks conventional non-fusing and fusing limits per IEC 60269 by fuse type
 */
export function checkConventional(I, In, fuseType = 'gG') {
  const current = Number(I);
  const rating = Number(In);

  if (fuseType === 'aM') {
    if (current < 4.0 * rating) {
      return {
        canBreak: true,
        willMelt: false,
        status: 'aM NON-MELTING (< 4×In)',
        message: `I (${current}A) < 4.0×In (${4.0 * rating}A): aM does NOT melt on overloads. Motor thermal overload relay MUST act!`
      };
    } else {
      return {
        canBreak: true,
        willMelt: true,
        status: 'aM SHORT-CIRCUIT (≥ 4×In)',
        message: `I (${current}A) ≥ 4.0×In (${4.0 * rating}A): Short-circuit range. aM fuse clears rapidly.`
      };
    }
  }

  if (fuseType === 'aR') {
    if (current <= 1.2 * rating) {
      return {
        canBreak: true,
        willMelt: false,
        status: 'aR NON-FUSING',
        message: `I (${current}A) ≤ 1.2×In: Continuous rated silicon current.`
      };
    } else {
      return {
        canBreak: true,
        willMelt: true,
        status: 'aR ULTRA-FAST CLEARING',
        message: `I (${current}A) > 1.2×In: Ultra-fast 10x clearing to protect power semiconductor junctions.`
      };
    }
  }

  if (fuseType === 'gS') {
    if (current <= 1.25 * rating) {
      return {
        canBreak: true,
        willMelt: false,
        status: 'gS NON-FUSING',
        message: `I (${current}A) ≤ 1.25×In: Full-range semiconductor non-fusing zone.`
      };
    } else {
      return {
        canBreak: true,
        willMelt: true,
        status: 'gS SEMICONDUCTOR CLEARING',
        message: `I (${current}A) > 1.25×In: Fast full-range clearing (balanced between gG and aR).`
      };
    }
  }

  // Default gG
  const nonFusingLimit = 1.25 * rating;
  const fusingLimit = 1.60 * rating;

  if (current <= nonFusingLimit) {
    return {
      canBreak: true,
      willMelt: false,
      status: 'NON-FUSING (IEC 60269)',
      message: `I (${current}A) < 1.25×In (${nonFusingLimit}A): Must NOT melt within 1 hour per IEC 60269.`
    };
  } else if (current >= fusingLimit) {
    return {
      canBreak: true,
      willMelt: true,
      status: 'CONVENTIONAL FUSING',
      message: `I (${current}A) > 1.60×In (${fusingLimit}A): MUST melt within conventional testing time.`
    };
  } else {
    return {
      canBreak: true,
      willMelt: true,
      status: 'INTERMEDIATE OVERLOAD',
      message: `I (${current}A) is between 1.25×In and 1.60×In: Eventual thermal clearance.`
    };
  }
}

/**
 * Returns dynamic comparison matrix across all 4 fuse types for a given current & rating
 */
export function getComparisonMatrix(currentA, ratingA) {
  const types = ['gG', 'aM', 'aR', 'gS'];
  const I = Number(currentA);
  const In = Number(ratingA);

  return types.map((type) => {
    const t = getPreArcingTime(I, In, type);
    const info = FUSE_TYPES[type];

    let outcomeText = '';
    let willMelt = isFinite(t);

    if (type === 'aM') {
      if (I < 4.0 * In) {
        outcomeText = 'Will NOT melt (motor overload relay must act)';
        willMelt = false;
      } else {
        outcomeText = `Melts in ${t < 1 ? (t * 1000).toFixed(1) + ' ms' : t.toFixed(2) + ' s'}`;
      }
    } else if (type === 'gG') {
      if (I <= 1.25 * In) {
        outcomeText = 'Will NOT melt (≤ 1.25×In non-fusing)';
        willMelt = false;
      } else {
        outcomeText = `Melts in ${t < 1 ? (t * 1000).toFixed(1) + ' ms' : t >= 60 ? (t / 60).toFixed(1) + ' min' : t.toFixed(1) + ' s'}`;
      }
    } else if (type === 'aR') {
      if (I <= 1.20 * In) {
        outcomeText = 'Will NOT melt (Continuous load)';
        willMelt = false;
      } else {
        outcomeText = `Ultra-fast: ${t < 1 ? (t * 1000).toFixed(2) + ' ms' : t.toFixed(2) + ' s'}`;
      }
    } else if (type === 'gS') {
      if (I <= 1.25 * In) {
        outcomeText = 'Will NOT melt';
        willMelt = false;
      } else {
        outcomeText = `Fast: ${t < 1 ? (t * 1000).toFixed(1) + ' ms' : t.toFixed(2) + ' s'}`;
      }
    }

    return {
      type,
      name: info?.name || type,
      category: info?.category,
      timeSec: t,
      outcomeText,
      willMelt,
      teachingNote: info?.teachingNote
    };
  });
}

/**
 * Legacy alias helper for compatibility
 */
export function getMeltingTime(ratingA, currentA, fuseType = 'gG') {
  return getPreArcingTime(currentA, ratingA, fuseType);
}

/**
 * Full transient generation helper
 */
export function simulateFuseTransients({
  ratingA = 32,
  voltageV = 400,
  prospectiveIrmsA = 300,
  loadCurrentA = 20,
  fuseType = 'gG',
  durationSec = 0.6,
  timeSteps = 600
}) {
  const fuse = getFuseByRating(ratingA);
  const tPreSec = getPreArcingTime(prospectiveIrmsA, ratingA, fuseType);
  const preArcI2t = isFinite(tPreSec) ? Math.pow(prospectiveIrmsA, 2) * tPreSec : (fuse.preArcingI2t || 1000);
  const totalI2t = preArcI2t * 2.2;

  const tArcSec = isFinite(tPreSec) ? Math.max(0.002, tPreSec * 0.25) : 0.005;
  const tTotalSec = isFinite(tPreSec) ? tPreSec + tArcSec : 0.1;

  const timeMs = [];
  const currentA = [];
  const voltageVArr = [];

  const totalMs = Math.min(durationSec * 1000, Math.max(30, (tTotalSec * 1000) + 15));
  const dt = totalMs / timeSteps;
  const omega = 2 * Math.PI * 0.05; // rad/ms for 50Hz

  for (let step = 0; step <= timeSteps; step++) {
    const t = step * dt;
    timeMs.push(+t.toFixed(3));

    if (t < 2.0) {
      // Pre-fault steady-state load
      const iVal = loadCurrentA * Math.sqrt(2) * Math.sin(omega * t);
      const vVal = voltageV * Math.sqrt(2) * Math.sin(omega * t);
      currentA.push(+iVal.toFixed(1));
      voltageVArr.push(+vVal.toFixed(1));
    } else if (t >= 2.0 && t <= 2.0 + (tPreSec * 1000)) {
      // Fault pre-arcing
      const tf = t - 2.0;
      const iVal = prospectiveIrmsA * Math.sqrt(2) * (Math.sin(omega * tf) + Math.exp(-tf / 8));
      const vVal = voltageV * 0.2 * Math.sin(omega * tf);
      currentA.push(+iVal.toFixed(1));
      voltageVArr.push(+vVal.toFixed(1));
    } else if (t > 2.0 + (tPreSec * 1000) && t <= 2.0 + (tTotalSec * 1000)) {
      // Arcing
      const ta = (t - (2.0 + tPreSec * 1000)) / (tArcSec * 1000);
      const iPeak = prospectiveIrmsA * Math.sqrt(2);
      const iVal = Math.max(0, iPeak * Math.cos((ta * Math.PI) / 2));
      const vArc = voltageV * 1.8 * Math.sin(ta * Math.PI);
      currentA.push(+iVal.toFixed(1));
      voltageVArr.push(+vArc.toFixed(1));
    } else {
      // Cleared
      currentA.push(0);
      const vVal = voltageV * Math.sqrt(2) * Math.sin(omega * t);
      voltageVArr.push(+vVal.toFixed(1));
    }
  }

  return {
    timeArr: timeMs.map(t => t / 1000),
    voltageArr: voltageVArr,
    currentArr: currentA,
    i2tArr: [totalI2t],
    fuseState: 'CLEARED',
    meltingTimeSec: tPreSec,
    clearingTimeSec: tTotalSec,
    peakLetThroughA: prospectiveIrmsA * 1.4,
    totalI2tLetThrough: totalI2t,
    fuse
  };
}

/**
 * SINGLE SOURCE OF TRUTH EVENT GENERATOR FOR FUSE LAB
 * Emits ONE unified Event Record consumed by Predictor, Results tab, DFR Envelope, Scope, and Element Notch Glow.
 */
export function generateFuseEventRecord({
  faultCurrentA,
  loadCurrentA = 20,
  fuseRatingA = 32,
  fuseType = 'gG',
  systemVoltageV = 400,
   fuseVoltageRatingV = 400,
   xrRatio = 5.0,
   powDeg = 90,
   breakingCapacityA = 120000
 }) {
  const faultI = Number(faultCurrentA);
  const fuseIn = Number(fuseRatingA);
  const loadI = Number(loadCurrentA);
  const sysV = Number(systemVoltageV);
  const fuseV = Number(fuseVoltageRatingV);
  const prospectivePeak = Math.round(faultI * Math.SQRT2);

  const fuse = getFuseByRating(fuseIn);
  const t_melt = getPreArcingTime(faultI, fuseIn, fuseType);
  const isFiniteTrip = isFinite(t_melt) && t_melt < 3600;
  const isEquilibrium = !isFiniteTrip;

  const arcingTimeMs = isFiniteTrip ? Math.min(15, Math.max(1, 5.0 * (sysV / 400))) : 0;
  const t_arc = arcingTimeMs / 1000;
  const t_clear = isFiniteTrip ? (t_melt + t_arc) : Infinity;

  const regime = (isFiniteTrip && t_melt < 0.005) ? 'CURRENT LIMITING' : 'THERMAL MELTING';

  // Current-limiting cut-off physics: i(t) rises along prospective slope and is capped before reaching Ip_pk
  const omega50 = 2 * Math.PI * 50;
  const rawCutOffPeak = isFiniteTrip && regime === 'CURRENT LIMITING'
    ? Math.round(prospectivePeak * Math.min(0.75, Math.max(0.12, Math.sin(Math.min(Math.PI / 2, omega50 * t_melt)) + 0.15)))
    : prospectivePeak;
  const datasheetCapA = fuse?.maxCutOffkA ? Math.round(fuse.maxCutOffkA * 1000) : prospectivePeak;
  const letThroughPeak = regime === 'CURRENT LIMITING'
    ? Math.min(prospectivePeak, Math.max(Math.round(fuseIn * Math.SQRT2 * 2), Math.min(rawCutOffPeak, datasheetCapA)))
    : prospectivePeak;

  // Accurate I²t: in current-limiting regime, triangular/ramp integral ∫i(t)²dt ≈ (i_c² * t) / 3
  const I2t_pre = !isFiniteTrip
    ? 0
    : regime === 'CURRENT LIMITING'
    ? Math.round((Math.pow(letThroughPeak, 2) * t_melt) / 3)
    : Math.round(Math.pow(faultI, 2) * t_melt);
  const I2t_arc = !isFiniteTrip
    ? 0
    : regime === 'CURRENT LIMITING'
    ? Math.round((Math.pow(letThroughPeak, 2) * t_arc) / 3)
    : Math.round(Math.pow(faultI, 2) * t_arc * 0.5);
  const I2t_total = I2t_pre + I2t_arc;

  const Vpk = sysV * Math.SQRT2;
  const arcVpk = regime === 'CURRENT LIMITING' ? Math.round(Vpk * 3.8) : Math.round(Vpk * 1.5);

   const breaking = getBreakingResult(sysV, fuseV, faultI, breakingCapacityA);

  return {
    theta: powDeg,
    thetaRad: (powDeg * Math.PI) / 180,
    XR: xrRatio,
    Ipros: faultI,
    Iload: loadI,
    fuseRatingA: fuseIn,
    fuseType,
    systemVoltageV: sysV,
    fuseVoltageRatingV: fuseV,
    t_melt: isFiniteTrip ? +t_melt.toFixed(6) : Infinity,
    t_arc: +t_arc.toFixed(6),
    t_clear: isFiniteTrip ? +t_clear.toFixed(6) : Infinity,
    preArcingTimeMs: isFiniteTrip ? +(t_melt * 1000).toFixed(1) : Infinity,
    arcingTimeMs: +arcingTimeMs.toFixed(1),
    totalClearingTimeMs: isFiniteTrip ? +((t_melt + t_arc) * 1000).toFixed(1) : Infinity,
    I2t_pre,
    I2t_arc,
    I2t_total,
    regime,
    arcVpk,
    letThroughPeak,
     prospectivePeak,
     breakingResult: breaking,
     isEquilibrium
  };
}

