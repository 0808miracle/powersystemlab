/**
 * IEC 60255 & IEEE C37.112 Protective Relay Physics Engine
 * Inverse Definite Minimum Time (IDMT) Overcurrent Protection (ANSI 50/51)
 */

export const CT_RATIOS = [
  { id: '100/5', primaryA: 100, secondaryA: 5, ratio: 20, label: '100 / 5 A' },
  { id: '200/5', primaryA: 200, secondaryA: 5, ratio: 40, label: '200 / 5 A' },
  { id: '400/5', primaryA: 400, secondaryA: 5, ratio: 80, label: '400 / 5 A' },
  { id: '800/5', primaryA: 800, secondaryA: 5, ratio: 160, label: '800 / 5 A' }
];

export const RELAY_CURVES = {
  // IEC 60255-151 Standard Curves: t = TMS * (k / (PSM^alpha - 1))
  SI: {
    id: 'SI',
    name: 'Standard Inverse (SI)',
    standard: 'IEC 60255',
    k: 0.14,
    alpha: 0.02,
    formula: 't = TMS × 0.14 / (PSM^0.02 - 1)',
    description: 'Standard inverse curve for general distribution feeders and cables with moderate fault levels.',
    color: '#3B82F6', // Blue
    type: 'IEC'
  },
  VI: {
    id: 'VI',
    name: 'Very Inverse (VI)',
    standard: 'IEC 60255',
    k: 13.5,
    alpha: 1.0,
    formula: 't = TMS × 13.5 / (PSM^1 - 1)',
    description: 'Steeper slope where fault current drops significantly with distance from substation. Great for long lines.',
    color: '#10B981', // Emerald
    type: 'IEC'
  },
  EI: {
    id: 'EI',
    name: 'Extremely Inverse (EI)',
    standard: 'IEC 60255',
    k: 80.0,
    alpha: 2.0,
    formula: 't = TMS × 80 / (PSM^2 - 1)',
    description: 'Matches thermal heating (I²t) of power transformers and power fuses. Ideal for fuse-relay coordination.',
    color: '#EC4899', // Pink
    type: 'IEC'
  },
  LTI: {
    id: 'LTI',
    name: 'Long Time Inverse (LTI)',
    standard: 'IEC 60255',
    k: 120.0,
    alpha: 1.0,
    formula: 't = TMS × 120 / (PSM^1 - 1)',
    description: 'Long operating delay for standby generator earth fault or transformer neutral overload protection.',
    color: '#F59E0B', // Amber
    type: 'IEC'
  },
  
  // IEEE C37.112 Standard Curves: t = TDS * (A / (PSM^p - 1) + B)
  IEEE_MI: {
    id: 'IEEE_MI',
    name: 'IEEE Moderately Inverse (MI)',
    standard: 'IEEE C37.112',
    A: 0.0515,
    B: 0.1140,
    p: 0.02,
    formula: 't = TDS × [0.0515 / (PSM^0.02 - 1) + 0.114]',
    description: 'North American ANSI 51 moderately inverse curve for industrial distribution.',
    color: '#8B5CF6', // Purple
    type: 'IEEE'
  },
  IEEE_VI: {
    id: 'IEEE_VI',
    name: 'IEEE Very Inverse (VI)',
    standard: 'IEEE C37.112',
    A: 19.61,
    B: 0.491,
    p: 2.0,
    formula: 't = TDS × [19.61 / (PSM^2 - 1) + 0.491]',
    description: 'North American ANSI 51 very inverse curve with steep grading gradient.',
    color: '#06B6D4', // Cyan
    type: 'IEEE'
  },
  IEEE_EI: {
    id: 'IEEE_EI',
    name: 'IEEE Extremely Inverse (EI)',
    standard: 'IEEE C37.112',
    A: 28.2,
    B: 0.1217,
    p: 2.0,
    formula: 't = TDS × [28.2 / (PSM^2 - 1) + 0.1217]',
    description: 'North American ANSI 51 extremely inverse I²t curve for transformer & recloser matching.',
    color: '#EF4444', // Red
    type: 'IEEE'
  }
};

/**
 * Calculate Plug Setting Multiplier (PSM)
 * PSM = Primary Fault Current / (Pickup Multiplier * CT Primary Rating)
 */
export function calculatePsm(faultCurrentA, ctPrimaryA, pickupMultiplier) {
  const pickupCurrentA = ctPrimaryA * pickupMultiplier;
  if (pickupCurrentA <= 0) return 0;
  return faultCurrentA / pickupCurrentA;
}

/**
 * Calculate IDMT Relay Operating Time in seconds
 * @param {string} curveId - e.g. 'SI', 'VI', 'EI', 'LTI', 'IEEE_MI', 'IEEE_VI', 'IEEE_EI'
 * @param {number} psm - Plug Setting Multiplier
 * @param {number} tms - Time Multiplier Setting / TDS (0.05 to 1.0)
 * @returns {number|null} operating time in seconds, or null if below pickup (PSM <= 1.0)
 */
export function calculateRelayTripTime(curveId, psm, tms) {
  if (psm <= 1.001) {
    return null; // Will not trip (current below pickup)
  }

  const curve = RELAY_CURVES[curveId] || RELAY_CURVES.SI;

  if (curve.type === 'IEC') {
    const denominator = Math.pow(psm, curve.alpha) - 1;
    if (denominator <= 0) return null;
    const t = tms * (curve.k / denominator);
    return Math.max(0.015, Math.min(1000, t)); // Cap between 15ms and 1000s
  } else if (curve.type === 'IEEE') {
    const denominator = Math.pow(psm, curve.p) - 1;
    if (denominator <= 0) return null;
    const t = tms * (curve.A / denominator + curve.B);
    return Math.max(0.015, Math.min(1000, t));
  }

  return null;
}

/**
 * Generate TCC data points for an IDMT Relay curve
 */
export function generateRelayTccPoints(curveId, ctPrimaryA, pickupMultiplier, tms, numPoints = 120) {
  const points = [];
  const pickupA = ctPrimaryA * pickupMultiplier;
  
  // Current range from 1.05 * pickup to 50 * pickup (or 50kA max)
  const minI = pickupA * 1.05;
  const maxI = Math.min(50000, Math.max(pickupA * 40, 10000));
  
  const logMin = Math.log10(minI);
  const logMax = Math.log10(maxI);
  const step = (logMax - logMin) / (numPoints - 1);

  for (let i = 0; i < numPoints; i++) {
    const currentA = Math.pow(10, logMin + i * step);
    const psm = currentA / pickupA;
    const timeSec = calculateRelayTripTime(curveId, psm, tms);
    
    if (timeSec !== null && isFinite(timeSec) && timeSec > 0.01 && timeSec < 1000) {
      points.push({
        currentA: parseFloat(currentA.toFixed(1)),
        timeSec: parseFloat(timeSec.toFixed(4)),
        psm: parseFloat(psm.toFixed(2))
      });
    }
  }

  return points;
}

/**
 * Generate simulated waveform data for relay fault event
 */
export function generateRelayWaveformData(faultCurrentA, ctPrimaryA, pickupMultiplier, tms, curveId, durationMs = 600) {
  const points = [];
  const psm = calculatePsm(faultCurrentA, ctPrimaryA, pickupMultiplier);
  const tripTimeSec = calculateRelayTripTime(curveId, psm, tms);
  const tripTimeMs = tripTimeSec ? tripTimeSec * 1000 : 999999;
  
  const ctRatio = ctPrimaryA / 5;
  const secondaryCurrentPeak = (faultCurrentA / ctRatio) * Math.sqrt(2);
  const primaryPeakA = faultCurrentA * Math.sqrt(2);
  
  const totalSamples = 300;
  const timeStepMs = durationMs / totalSamples;
  const freqHz = 50; // 50 Hz power system
  const omega = 2 * Math.PI * freqHz;

  let accumulator = 0; // Induction disc / digital accumulator travel (0 to 100%)
  const faultStartMs = 40; // Fault injected at 40ms

  for (let i = 0; i < totalSamples; i++) {
    const tMs = i * timeStepMs;
    const tSec = tMs / 1000;
    
    let isFaultNow = tMs >= faultStartMs && tMs < (faultStartMs + tripTimeMs + 50);
    let isBreakerOpen = tMs >= (faultStartMs + tripTimeMs + 50); // 50ms CB opening time
    let isTripContactClosed = tMs >= (faultStartMs + tripTimeMs);

    let primaryCurrent = 0;
    let secondaryCurrent = 0;

    if (tMs < faultStartMs) {
      // Normal load: 50% of CT rating
      const normalLoadPeak = (ctPrimaryA * 0.5) * Math.sqrt(2);
      primaryCurrent = normalLoadPeak * Math.sin(omega * tSec);
      secondaryCurrent = (normalLoadPeak / ctRatio) * Math.sin(omega * tSec);
    } else if (!isBreakerOpen) {
      // Fault current flowing
      // DC offset component decaying with time constant 40ms
      const dcOffset = Math.exp(-(tMs - faultStartMs) / 40);
      primaryCurrent = primaryPeakA * (Math.sin(omega * (tSec - faultStartMs / 1000)) + 0.6 * dcOffset);
      secondaryCurrent = secondaryCurrentPeak * (Math.sin(omega * (tSec - faultStartMs / 1000)) + 0.6 * dcOffset);
      
      // Update integration progress
      if (tripTimeSec && tMs >= faultStartMs) {
        accumulator = Math.min(100, ((tMs - faultStartMs) / tripTimeMs) * 100);
      }
    } else {
      // Breaker opened - current cleared
      primaryCurrent = 0;
      secondaryCurrent = 0;
      accumulator = 100;
    }

    points.push({
      timeMs: parseFloat(tMs.toFixed(1)),
      primaryCurrentA: parseFloat(primaryCurrent.toFixed(1)),
      secondaryCurrentA: parseFloat(secondaryCurrent.toFixed(2)),
      diskTravelPercent: parseFloat(accumulator.toFixed(1)),
      tripOutput: isTripContactClosed ? 1 : 0,
      cbContactClosed: isBreakerOpen ? 0 : 1
    });
  }

  return points;
}
