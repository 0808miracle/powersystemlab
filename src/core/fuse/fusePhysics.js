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
 * IEC 60269-2 Conventional Test Time t_c by rated current I_n
 */
export function getConventionalTimeLabel(ratingA) {
  const In = Number(ratingA);
  if (In <= 63) return '1 h';
  if (In <= 160) return '2 h';
  if (In <= 400) return '3 h';
  return '4 h';
}

/**
 * Checks conventional non-fusing and fusing limits per IEC 60269 by fuse type
 */
export function checkConventional(I, In, fuseType = 'gG') {
  const current = Number(I);
  const rating = Number(In);
  const tcLabel = getConventionalTimeLabel(rating);

  if (fuseType === 'aM') {
    if (current < 4.0 * rating) {
      return {
        canBreak: true,
        willMelt: false,
        conventionalTimeLabel: tcLabel,
        status: 'aM NON-MELTING (< 4×In)',
        message: `I (${current}A) < 4.0×In (${4.0 * rating}A): aM does NOT melt on overloads. Motor thermal overload relay MUST act!`
      };
    } else {
      return {
        canBreak: true,
        willMelt: true,
        conventionalTimeLabel: tcLabel,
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
        conventionalTimeLabel: tcLabel,
        status: 'aR NON-FUSING',
        message: `I (${current}A) ≤ 1.2×In: Continuous rated silicon current.`
      };
    } else {
      return {
        canBreak: true,
        willMelt: true,
        conventionalTimeLabel: tcLabel,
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
        conventionalTimeLabel: tcLabel,
        status: 'gS NON-FUSING',
        message: `I (${current}A) ≤ 1.25×In: Full-range semiconductor non-fusing zone.`
      };
    } else {
      return {
        canBreak: true,
        willMelt: true,
        conventionalTimeLabel: tcLabel,
        status: 'gS SEMICONDUCTOR CLEARING',
        message: `I (${current}A) > 1.25×In: Fast full-range clearing (balanced between gG and aR).`
      };
    }
  }

  // Default gG (IEC 60269-2 Table 2: Inf = 1.25*In, If = 1.60*In, tc = 1h/2h/3h/4h)
  const nonFusingLimit = 1.25 * rating;
  const fusingLimit = 1.60 * rating;

  if (current <= nonFusingLimit) {
    return {
      canBreak: true,
      willMelt: false,
      conventionalTimeLabel: tcLabel,
      status: `NON-FUSING (IEC 60269, tc=${tcLabel})`,
      message: `I (${current}A) ≤ 1.25×In (${nonFusingLimit}A): Must NOT melt within ${tcLabel} per IEC 60269-2.`
    };
  } else if (current >= fusingLimit) {
    return {
      canBreak: true,
      willMelt: true,
      conventionalTimeLabel: tcLabel,
      status: `CONVENTIONAL FUSING (tc=${tcLabel})`,
      message: `I (${current}A) ≥ 1.60×In (${fusingLimit}A): MUST melt within ${tcLabel} conventional test time.`
    };
  } else {
    return {
      canBreak: true,
      willMelt: true,
      conventionalTimeLabel: tcLabel,
      status: `INTERMEDIATE OVERLOAD (tc=${tcLabel})`,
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
 * R-L Circuit Differential Equation Solver: L*(di/dt) + R*i + v_arc(t) = v_s(t)
 * Integrates sub-cycle transient current, asymmetrical DC offset, cut-off peak, I²t, and arc energy (J).
 */
export function solveFuseTransientODE({
  faultCurrentA = 20000,
  loadCurrentA = 20,
  fuseRatingA = 32,
  fuseType = 'gG',
  systemVoltageV = 400,
  xrRatio = 7.0,
  powDeg = 90,
  freqHz = 50
}) {
  const faultI = Math.max(1, Number(faultCurrentA));
  const loadI = Math.max(0, Number(loadCurrentA));
  const fuseIn = Math.max(1, Number(fuseRatingA));
  const sysV = Math.max(1, Number(systemVoltageV));
  const xr = Math.max(0.5, Number(xrRatio));
  const freq = Number(freqHz) === 60 ? 60 : 50;
  const omega = 2 * Math.PI * freq;
  const thetaRad = (Number(powDeg) * Math.PI) / 180;

  const Vpk = sysV * Math.SQRT2;
  const Z = sysV / faultI;
  const R = Z / Math.sqrt(1 + xr * xr);
  const L = (xr * R) / omega;

  const t_melt = getPreArcingTime(faultI, fuseIn, fuseType);
  const isFiniteTrip = isFinite(t_melt) && t_melt < 3600;
  const fuse = getFuseByRating(fuseIn);
  const isLimiting = isFiniteTrip && t_melt < 0.005;

  const targetPreArcI2t = isLimiting
    ? Math.max(1, Math.min(fuse?.preArcingI2t || (Math.pow(faultI, 2) * t_melt), Math.pow(faultI, 2) * Math.max(t_melt, 0.0002)))
    : Math.pow(faultI, 2) * t_melt;

  const dt = 0.00002; // 20 microsecond integration step
  const maxWindowSec = isFiniteTrip && t_melt <= 0.08 ? Math.min(0.06, t_melt + 0.02) : 0.04;
  const steps = Math.min(3000, Math.max(200, Math.round(maxWindowSec / dt)));

  let iPros = loadI * Math.SQRT2 * Math.sin(thetaRad);
  let iLim = iPros;
  let simMeltSec = isFiniteTrip ? t_melt : Infinity;
  let meltedInODE = false;
  let clearedInODE = false;
  let arcStartSec = 0;
  let arcEndSec = 0;

  let i2tPre = 0;
  let i2tArc = 0;
  let arcEnergyJ = 0;
  let prosPeak = Math.abs(iPros);
  let limPeak = Math.abs(iLim);

  const tArrMs = [];
  const iProsArr = [];
  const iLimArr = [];
  const sampleEvery = Math.max(1, Math.floor(steps / 240));
  const vArcMag = isLimiting ? Vpk * 2.4 : Vpk * 1.35;

  for (let s = 0; s <= steps; s++) {
    const t = s * dt;
    const vs = Vpk * Math.sin(omega * t + thetaRad);

    // Prospective un-limited R-L step (RK2 midpoint)
    const k1p = (vs - R * iPros) / L;
    const vsMid = Vpk * Math.sin(omega * (t + 0.5 * dt) + thetaRad);
    const k2p = (vsMid - R * (iPros + 0.5 * dt * k1p)) / L;
    iPros += dt * k2p;
    if (Math.abs(iPros) > prosPeak) prosPeak = Math.abs(iPros);

    // Limited fuse current step
    if (!clearedInODE) {
      if (!meltedInODE) {
        iLim = iPros;
        i2tPre += iLim * iLim * dt;
        if (Math.abs(iLim) > limPeak) limPeak = Math.abs(iLim);

        const reachedMelt = isFiniteTrip && (isLimiting ? (t >= t_melt && i2tPre >= targetPreArcI2t * 0.25) || t >= Math.max(t_melt, 0.0004) : t >= t_melt);
        if (reachedMelt) {
          meltedInODE = true;
          simMeltSec = t;
          arcStartSec = t;
        }
      } else {
        const sign = iLim >= 0 ? 1 : -1;
        const vArc = sign * vArcMag;
        const di = ((vs - R * iLim - vArc) / L) * dt;
        const nextI = iLim + di;
        i2tArc += iLim * iLim * dt;
        arcEnergyJ += Math.abs(vArc * iLim) * dt;

        if (nextI * sign <= 0 || (t - arcStartSec) >= 0.015) {
          iLim = 0;
          clearedInODE = true;
          arcEndSec = t;
        } else {
          iLim = nextI;
          if (Math.abs(iLim) > limPeak) limPeak = Math.abs(iLim);
        }
      }
    }

    if (s % sampleEvery === 0) {
      tArrMs.push(+(t * 1000).toFixed(3));
      iProsArr.push(+iPros.toFixed(1));
      iLimArr.push(+iLim.toFixed(1));
    }
  }

  const tArcODE = clearedInODE ? Math.max(0.0005, arcEndSec - arcStartSec) : (isFiniteTrip ? 0.005 * (sysV / 400) : 0);
  const datasheetCapA = fuse?.maxCutOffkA ? Math.round(fuse.maxCutOffkA * 1000) : prosPeak;
  const finalLimPeak = isLimiting
    ? Math.min(Math.round(prosPeak), Math.max(Math.round(fuseIn * Math.SQRT2 * 2), Math.min(Math.round(limPeak), datasheetCapA)))
    : Math.round(prosPeak);

  return {
    t_melt: isFiniteTrip ? (t_melt <= 0.08 ? +simMeltSec.toFixed(6) : +t_melt.toFixed(6)) : Infinity,
    t_arc: isFiniteTrip ? +tArcODE.toFixed(6) : 0,
    prospectivePeak: Math.max(Math.round(faultI * Math.SQRT2), Math.round(prosPeak)),
    letThroughPeak: finalLimPeak,
    I2t_pre: isFiniteTrip ? Math.round(t_melt <= 0.08 ? i2tPre : Math.pow(faultI, 2) * t_melt) : 0,
    I2t_arc: isFiniteTrip ? Math.round(t_melt <= 0.08 ? i2tArc : Math.pow(faultI, 2) * tArcODE * 0.5) : 0,
    arcEnergyJ: isFiniteTrip ? Math.round(arcEnergyJ) : 0,
    tArrMs,
    iProsArr,
    iLimArr,
    freqHz: freq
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
  xrRatio = 7.0,
  powDeg = 90,
  freqHz = 50,
  breakingCapacityA = 120000
}) {
  const faultI = Number(faultCurrentA);
  const fuseIn = Number(fuseRatingA);
  const loadI = Number(loadCurrentA);
  const sysV = Number(systemVoltageV);
  const fuseV = Number(fuseVoltageRatingV);

  const t_melt_raw = getPreArcingTime(faultI, fuseIn, fuseType);
  const isFiniteTrip = isFinite(t_melt_raw) && t_melt_raw < 3600;
  const isEquilibrium = !isFiniteTrip;

  const ode = solveFuseTransientODE({
    faultCurrentA: faultI,
    loadCurrentA: loadI,
    fuseRatingA: fuseIn,
    fuseType,
    systemVoltageV: sysV,
    xrRatio,
    powDeg,
    freqHz
  });

  const t_melt = isFiniteTrip ? t_melt_raw : Infinity;
  const regime = (isFiniteTrip && t_melt < 0.005) ? 'CURRENT LIMITING' : 'THERMAL MELTING';
  const t_arc = isFiniteTrip ? Math.min(0.010, Math.max(0.0005, ode.t_arc)) : 0;
  const arcingTimeMs = +(t_arc * 1000).toFixed(1);
  const t_clear = isFiniteTrip ? (t_melt + t_arc) : Infinity;

  const Vpk = sysV * Math.SQRT2;
  const arcVpk = regime === 'CURRENT LIMITING' ? Math.round(Vpk * 3.8) : Math.round(Vpk * 1.5);
  const breaking = getBreakingResult(sysV, fuseV, faultI, breakingCapacityA);

  return {
    theta: powDeg,
    thetaRad: (powDeg * Math.PI) / 180,
    XR: xrRatio,
    freqHz,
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
    arcingTimeMs,
    totalClearingTimeMs: isFiniteTrip ? +((t_melt + t_arc) * 1000).toFixed(1) : Infinity,
    I2t_pre: ode.I2t_pre,
    I2t_arc: ode.I2t_arc,
    I2t_total: ode.I2t_pre + ode.I2t_arc,
    arcEnergyJ: ode.arcEnergyJ,
    regime,
    arcVpk,
    letThroughPeak: ode.letThroughPeak,
    prospectivePeak: ode.prospectivePeak,
    odeWaveforms: {
      tArrMs: ode.tArrMs,
      iProsArr: ode.iProsArr,
      iLimArr: ode.iLimArr
    },
    breakingResult: breaking,
    isEquilibrium
  };
}

