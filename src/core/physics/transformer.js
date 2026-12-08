/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * Standard Transformer Vector Groups (IEC 60076-1)
 */
export const VECTOR_GROUPS = {
  Dyn11: {
    id: 'Dyn11',
    name: 'Dyn11 (Delta-Star w/ Neutral, +30°)',
    primary: 'Delta (Δ)',
    secondary: 'Star with Neutral (Yn)',
    clock: 11,
    phaseShiftDeg: +30,
    desc: 'Most common industrial distribution transformer. Delta primary traps 3rd harmonics; Star secondary provides 3-phase 4-wire with grounded neutral. LV leads HV by 30°.',
    primaryConnection: 'DELTA',
    secondaryConnection: 'STAR_N'
  },
  YNd11: {
    id: 'YNd11',
    name: 'YNd11 (Star w/ Neutral-Delta, +30°)',
    primary: 'Star with Neutral (Yn)',
    secondary: 'Delta (Δ)',
    clock: 11,
    phaseShiftDeg: +30,
    desc: 'Common step-up transformer for generator / substation applications. Earthed neutral on HV side.',
    primaryConnection: 'STAR_N',
    secondaryConnection: 'DELTA'
  },
  Dyn5: {
    id: 'Dyn5',
    name: 'Dyn5 (Delta-Star w/ Neutral, -150°)',
    primary: 'Delta (Δ)',
    secondary: 'Star with Neutral (Yn)',
    clock: 5,
    phaseShiftDeg: -150,
    desc: 'Delta-Star configuration where LV lags HV by 150° (5 o\'clock position).',
    primaryConnection: 'DELTA',
    secondaryConnection: 'STAR_N'
  },
  Yy0: {
    id: 'Yy0',
    name: 'Yy0 (Star-Star, 0°)',
    primary: 'Star (Y)',
    secondary: 'Star (Y)',
    clock: 0,
    phaseShiftDeg: 0,
    desc: 'Star-Star 0° phase shift. Susceptible to 3rd harmonic neutral shifting unless tertiary delta winding is provided.',
    primaryConnection: 'STAR',
    secondaryConnection: 'STAR'
  },
  Dd0: {
    id: 'Dd0',
    name: 'Dd0 (Delta-Delta, 0°)',
    primary: 'Delta (Δ)',
    secondary: 'Delta (Δ)',
    clock: 0,
    phaseShiftDeg: 0,
    desc: 'Delta-Delta 0° phase shift. Often used in industrial plants without single-phase neutral loads.',
    primaryConnection: 'DELTA',
    secondaryConnection: 'DELTA'
  }
};

/**
 * Standard Transformer Ratings & Impedance Ranges (IEC 60076-5)
 */
export const STANDARD_MVA_RATINGS = [0.1, 0.16, 0.25, 0.4, 0.63, 0.8, 1.0, 1.25, 1.6, 2.0, 2.5];

export const STANDARD_HV_VOLTAGES = [
  { value: 11, label: '11 kV (Medium Voltage)' },
  { value: 20, label: '20 kV (Medium Voltage)' },
  { value: 22, label: '22 kV (Medium Voltage)' },
  { value: 33, label: '33 kV (Medium Voltage)' }
];

export const STANDARD_LV_VOLTAGES = [
  { value: 400, label: '400 V / 230 V (IEC Standard)' },
  { value: 415, label: '415 V / 240 V (UK / Commonwealth)' },
  { value: 480, label: '480 V / 277 V (ANSI/UL)' }
];

/**
 * Calculates Electrical Ratings & Impedances
 * @param {object} params
 * @returns {object}
 */
export function calculateTransformerSpecs({
  mva = 1.0,           // 0.1 to 2.5 MVA
  percentZ = 5.0,      // 4.0 to 6.0 %
  vHvKv = 11,          // 11 kV
  vLvV = 400,          // 400 V
  vectorGroup = 'Dyn11'
}) {
  const S_kVA = mva * 1000;
  const V_HV = vHvKv * 1000; // Volts
  const V_LV = vLvV;         // Volts

  // Rated Full Load Currents (FLC)
  const iFullLoadHvA = (mva * 1e6) / (Math.sqrt(3) * V_HV);
  const iFullLoadLvA = (mva * 1e6) / (Math.sqrt(3) * V_LV);

  // Turns Ratio
  const turnsRatio = V_HV / V_LV;

  // Base Impedance on HV side: Z_base = V_HV^2 / S
  const zBaseHv = Math.pow(V_HV, 2) / (mva * 1e6);
  const zBaseLv = Math.pow(V_LV, 2) / (mva * 1e6);

  // Transformer Short Circuit Impedance Magnitude
  const zTotalHv = zBaseHv * (percentZ / 100);
  const zTotalLv = zBaseLv * (percentZ / 100);

  // Approximate X/R Ratio for distribution transformers (typically 6 to 14)
  const xrRatio = 4.0 + mva * 4.0;
  const rHv = zTotalHv / Math.sqrt(1 + Math.pow(xrRatio, 2));
  const xHv = rHv * xrRatio;

  // Short-Circuit Capacity & Current (HV & LV)
  const sShortCircuitMva = mva / (percentZ / 100);
  const iScHvKa = iFullLoadHvA / (percentZ / 100) / 1000;
  const iScLvKa = iFullLoadLvA / (percentZ / 100) / 1000;

  // Copper Loss (P_cu) & Core Loss (P_fe) in kW
  const pCuKw = mva * 9.5 * (1 + 0.15 * (percentZ - 4.0));
  const pFeKw = mva * 1.8;
  const efficiency100Pct = ((mva * 1000 * 0.9) / (mva * 1000 * 0.9 + pCuKw + pFeKw)) * 100;

  const vec = VECTOR_GROUPS[vectorGroup] || VECTOR_GROUPS.Dyn11;

  return {
    mva,
    kVa: S_kVA,
    percentZ,
    vHvKv,
    vLvV,
    vectorGroup: vec,
    iFullLoadHvA: Number(iFullLoadHvA.toFixed(2)),
    iFullLoadLvA: Number(iFullLoadLvA.toFixed(1)),
    turnsRatio: Number(turnsRatio.toFixed(2)),
    zTotalHv: Number(zTotalHv.toFixed(3)),
    zTotalLv: Number((zTotalLv * 1000).toFixed(2)), // in mΩ
    rHv: Number(rHv.toFixed(3)),
    xHv: Number(xHv.toFixed(3)),
    xrRatio: Number(xrRatio.toFixed(1)),
    sShortCircuitMva: Number(sShortCircuitMva.toFixed(1)),
    iScHvKa: Number(iScHvKa.toFixed(2)),
    iScLvKa: Number(iScLvKa.toFixed(2)),
    pCuKw: Number(pCuKw.toFixed(2)),
    pFeKw: Number(pFeKw.toFixed(2)),
    efficiency100Pct: Number(efficiency100Pct.toFixed(2))
  };
}

/**
 * Computes Detailed Magnetizing Inrush Waveform & 2nd Harmonic FFT Decomposition
 * @param {object} params
 * @returns {object}
 */
export function calculateInrushAndHarmonics({
  mva = 1.0,
  percentZ = 5.0,
  vHvKv = 11,
  vLvV = 400,
  vectorGroup = 'Dyn11',
  inrushMultiplier = 10,  // 8 to 12x In
  switchingAngleDeg = 0, // 0° = voltage zero crossing (maximum inrush flux doubling), 90° = voltage peak (minimal)
  remanenceRatio = 0.5,  // Residual flux / rated flux (0 to 0.8)
  harmonicBlockThresholdPct = 15.0, // 15% standard 87T restraint threshold
  simTimeSec = 0.05      // timeline position
}) {
  const specs = calculateTransformerSpecs({ mva, percentZ, vHvKv, vLvV, vectorGroup });
  const InHv = specs.iFullLoadHvA;
  const f = 50; // 50 Hz
  const omega = 2 * Math.PI * f;
  const period = 1 / f; // 0.02s

  // Peak Rated Current
  const iPeakRated = InHv * Math.sqrt(2);
  // Max Inrush Peak based on multiplier and switching angle
  const peakMultiplier = inrushMultiplier * (0.3 + 0.7 * Math.cos((switchingAngleDeg * Math.PI) / 180));
  const iInrushPeak = iPeakRated * peakMultiplier * (1 + 0.35 * remanenceRatio);

  // Time Constant of Inrush Decay (tau = L / R, typically 0.15s to 0.45s)
  const tauInrush = 0.18 + 0.08 * mva;

  // Generate Sample Points for 5 Cycles (0 to 0.10s) and 0.5s overall
  const totalDuration = 0.20; // 10 cycles (200ms)
  const sampleCount = 400;
  const dt = totalDuration / sampleCount;

  const waveformPoints = [];
  const cycleSamples = []; // 1 fundamental cycle for FFT analysis at peak (cycle 1: 0 to 0.02s)

  for (let i = 0; i <= sampleCount; i++) {
    const t = i * dt;
    const theta = omega * t + (switchingAngleDeg * Math.PI) / 180;

    // Magnetizing Flux: Phi(t) = -Phi_m * cos(theta) + (Phi_m * cos(theta_0) + Phi_rem) * exp(-t/tau)
    // Saturation occurs only in the positive half cycle when Phi > Phi_sat!
    const fluxSteady = -Math.cos(theta);
    const fluxDcOffset = (Math.cos((switchingAngleDeg * Math.PI) / 180) + remanenceRatio) * Math.exp(-t / tauInrush);
    const totalFlux = fluxSteady + fluxDcOffset;

    // Non-linear iron core saturation characteristic: current spikes when flux exceeds saturation knee (~1.2 p.u.)
    const fluxSatKnee = 1.05;
    let iInstantA = 0;
    if (totalFlux > fluxSatKnee) {
      const overFlux = totalFlux - fluxSatKnee;
      // Exponential / power relationship for saturated iron permeability
      const shapeFactor = Math.pow(overFlux / 0.95, 2.2);
      iInstantA = iInrushPeak * shapeFactor * Math.exp(-t / tauInrush);
    } else {
      // Linear un-saturated magnetizing current (very small ~1-2% In)
      iInstantA = InHv * 0.015 * Math.sin(theta);
    }

    waveformPoints.push({
      timeMs: Number((t * 1000).toFixed(2)),
      timeSec: Number(t.toFixed(4)),
      currentA: Number(iInstantA.toFixed(1)),
      currentPu: Number((iInstantA / InHv).toFixed(2)),
      fluxPu: Number(totalFlux.toFixed(2)),
      isSaturated: totalFlux > fluxSatKnee
    });

    if (t <= period) {
      cycleSamples.push(iInstantA);
    }
  }

  // =========================================================================
  // DFT / FFT HARMONIC DECOMPOSITION ON FIRST CYCLE (0 to 20ms)
  // =========================================================================
  const N = cycleSamples.length;
  const harmonicComponents = [];
  const maxHarmonic = 5;

  let fundamentalMag = 0;

  for (let k = 1; k <= maxHarmonic; k++) {
    let realSum = 0;
    let imagSum = 0;

    for (let n = 0; n < N; n++) {
      const angle = (2 * Math.PI * k * n) / N;
      realSum += cycleSamples[n] * Math.cos(angle);
      imagSum -= cycleSamples[n] * Math.sin(angle);
    }

    const magnitude = (2 / N) * Math.sqrt(realSum * realSum + imagSum * imagSum);

    if (k === 1) {
      fundamentalMag = magnitude || 1;
    }

    const ratioPercent = fundamentalMag > 0 ? (magnitude / fundamentalMag) * 100 : 0;

    let desc = '';
    if (k === 1) desc = 'Fundamental Power Frequency (50 Hz)';
    if (k === 2) desc = '2nd Harmonic (100 Hz) — Inrush Signature';
    if (k === 3) desc = '3rd Harmonic (150 Hz) — Magnetic Core Non-linearity';
    if (k === 4) desc = '4th Harmonic (200 Hz)';
    if (k === 5) desc = '5th Harmonic (250 Hz) — Over-Excitation V/Hz';

    harmonicComponents.push({
      harmonic: k,
      freqHz: k * f,
      name: `${k === 1 ? '1st (Fund)' : k === 2 ? '2nd Harmonic' : `${k}th Harmonic`}`,
      magnitudeA: Number(magnitude.toFixed(1)),
      ratioPercent: Number(ratioPercent.toFixed(1)),
      description: desc
    });
  }

  // 2nd Harmonic Ratio specifically
  const secondHarmonic = harmonicComponents.find(h => h.harmonic === 2) || { ratioPercent: 40.0, magnitudeA: 0 };
  const ratio2ndPercent = secondHarmonic.ratioPercent;

  // 87T Differential Relay 2nd Harmonic Restraint / Blocking Evaluation
  const is87TRestrained = ratio2ndPercent >= harmonicBlockThresholdPct;
  const relayStatus = is87TRestrained ? 'BLOCKED (RESTRAINED)' : 'TRIP (UNBLOCKED)';
  const relayStatusMessage = is87TRestrained
    ? `2nd Harmonic (${ratio2ndPercent.toFixed(1)}%) exceeds ${harmonicBlockThresholdPct}% setting. 87T Differential Trip is BLOCKED to prevent false inrush tripping.`
    : `2nd Harmonic (${ratio2ndPercent.toFixed(1)}%) is below ${harmonicBlockThresholdPct}%. 87T will treat this as an internal fault and TRIP.`;

  // Instantaneous value at current simTimeSec
  const currentSimPoint = waveformPoints.find(p => Math.abs(p.timeSec - simTimeSec) < dt) || waveformPoints[0];

  return {
    specs,
    inrushMultiplier,
    switchingAngleDeg,
    remanenceRatio,
    harmonicBlockThresholdPct,
    iInrushPeakA: Number(iInrushPeak.toFixed(1)),
    iInrushPeakMultiple: Number((iInrushPeak / InHv).toFixed(1)),
    tauInrushSec: Number(tauInrush.toFixed(2)),
    ratio2ndPercent,
    is87TRestrained,
    relayStatus,
    relayStatusMessage,
    harmonicComponents,
    waveformPoints,
    currentSimPoint
  };
}

/**
 * Evaluates Differential Protection (87T) and Buchholz Relay Conditions
 * Differential equation: Idiff = |I_HV - I_LV * turns_ratio|
 * Criterion: If Idiff > 20% of In_HV => TRIP except if 2nd harmonic > 15% (Inrush Block / Restraint)
 * @param {object} params
 * @returns {object}
 */
export function evaluateTransformerProtection({
  specs,
  faultMode = 'inrush', // 'inrush', 'normal', 'internal_fault', 'through_fault', 'incipient_gas', 'heavy_arc_surge'
  inrushResult,
  gasVolumeMl = 0,
  oilVelocityMs = 0
}) {
  const InHv = specs.iFullLoadHvA;
  const InLv = specs.iFullLoadLvA;

  // Turns Ratio: N_LV / N_HV = V_LV / (V_HV * 1000)
  const turnsRatio = specs.vLvV / (specs.vHvKv * 1000);

  // CT Primary Ratings
  const ctPrimaryHv = Math.ceil(InHv / 50) * 50 || 100;
  const ctPrimaryLv = Math.ceil(InLv / 500) * 500 || 2000;

  // Relay Restraint & Differential Currents
  let iHvPriA = InHv;
  let iLvPriA = InLv;
  let ratio2ndPercent = inrushResult ? inrushResult.ratio2ndPercent : 42.0;

  if (faultMode === 'normal') {
    iHvPriA = InHv;
    iLvPriA = InLv;
    ratio2ndPercent = 1.2; // negligible harmonic under clean linear load
  } else if (faultMode === 'inrush') {
    iHvPriA = inrushResult.iInrushPeakA;
    iLvPriA = 0; // LV open or load disconnected on initial energization
    ratio2ndPercent = inrushResult.ratio2ndPercent; // typically 25% - 60%
  } else if (faultMode === 'internal_fault') {
    iHvPriA = specs.iScHvKa * 1000 * 0.85;
    iLvPriA = 0; // Fault inside transformer tank, no output to LV
    ratio2ndPercent = 2.4; // Real short circuit arc is purely symmetrical at fundamental frequency (< 5%)
  } else if (faultMode === 'through_fault') {
    // External short circuit on downstream LV side
    const iThroughLv = specs.iScLvKa * 1000;
    const iThroughHv = iThroughLv * turnsRatio;
    iHvPriA = iThroughHv;
    iLvPriA = iThroughLv;
    ratio2ndPercent = 3.1;
  }

  // Idiff Calculation: Idiff = |I_HV - I_LV * turns_ratio|
  const iLvReferredA = iLvPriA * turnsRatio;
  const iDiffA = Math.abs(iHvPriA - iLvReferredA);
  const iRestA = (iHvPriA + iLvReferredA) / 2;

  const iDiffPu = iDiffA / InHv;
  const iDiffPct = iDiffPu * 100;
  const iRestPu = iRestA / InHv;

  // Thresholds
  const diffTripThresholdPct = 20.0; // 20% of rated In_HV
  const harmonicBlockThresholdPct = inrushResult ? inrushResult.harmonicBlockThresholdPct : 15.0; // 15% 2nd harmonic

  const isExceedingDiffThreshold = iDiffPct > diffTripThresholdPct;
  const is2ndHarmonicRestrained = ratio2ndPercent > harmonicBlockThresholdPct;

  let diffTrip = false;
  let tripReason87T = '';

  if (isExceedingDiffThreshold) {
    if (is2ndHarmonicRestrained) {
      diffTrip = false;
      tripReason87T = `Idiff (${iDiffA.toFixed(1)}A = ${iDiffPct.toFixed(1)}% In) > 20% threshold, but 2nd Harmonic (${ratio2ndPercent.toFixed(1)}% > ${harmonicBlockThresholdPct}%) BLOCKS tripping. (Inrush Restraint active).`;
    } else {
      diffTrip = true;
      tripReason87T = `Idiff (${iDiffA.toFixed(1)}A = ${iDiffPct.toFixed(1)}% In) > 20% threshold and 2nd Harmonic (${ratio2ndPercent.toFixed(1)}% ≤ ${harmonicBlockThresholdPct}%). Severe Internal Fault → Instantaneous 87T TRIP!`;
    }
  } else {
    diffTrip = false;
    tripReason87T = `Idiff (${iDiffA.toFixed(1)}A = ${iDiffPct.toFixed(1)}% In) ≤ 20% threshold. Differential balance satisfied (Normal load / External through-fault).`;
  }

  // =========================================================================
  // BUCHHOLZ RELAY EVALUATION (IEC 60076-22-1)
  // =========================================================================
  // Gas Accumulation Chamber (Upper Float -> Alarm)
  // Oil Surge Flap / Paddle (Lower Mechanism -> Instantaneous Trip)
  const gasAlarmThresholdMl = 150; // ml
  const oilSurgeTripThresholdMs = 1.0; // m/s

  let isBuchholzAlarm = gasVolumeMl >= gasAlarmThresholdMl;
  let isBuchholzTrip = oilVelocityMs >= oilSurgeTripThresholdMs;
  let buchholzMessage = 'Buchholz normal: Oil chamber filled, floats horizontal.';

  if (faultMode === 'incipient_gas') {
    gasVolumeMl = 220;
    isBuchholzAlarm = true;
    buchholzMessage = 'Buchholz ALARM: Gas accumulation (220 ml) detected! Indicates partial discharge, loose core bolt, or local oil overheating.';
  } else if (faultMode === 'heavy_arc_surge') {
    oilVelocityMs = 1.8;
    gasVolumeMl = 280;
    isBuchholzTrip = true;
    isBuchholzAlarm = true;
    buchholzMessage = 'Buchholz TRIP: Rapid oil surge velocity (1.8 m/s > 1.0 m/s threshold) caused by high-energy internal tank arcing! Both HV & LV circuit breakers tripped.';
  }

  return {
    ctPrimaryHv,
    ctPrimaryLv,
    turnsRatio: Number(turnsRatio.toFixed(6)),
    iHvPriA: Number(iHvPriA.toFixed(1)),
    iLvPriA: Number(iLvPriA.toFixed(1)),
    iLvReferredA: Number(iLvReferredA.toFixed(1)),
    iDiffA: Number(iDiffA.toFixed(1)),
    iRestA: Number(iRestA.toFixed(1)),
    iDiffPct: Number(iDiffPct.toFixed(1)),
    iDiffPu: Number(iDiffPu.toFixed(2)),
    iRestPu: Number(iRestPu.toFixed(2)),
    diffTripThresholdPct,
    harmonicBlockThresholdPct,
    ratio2ndPercent: Number(ratio2ndPercent.toFixed(1)),
    isExceedingDiffThreshold,
    is2ndHarmonicRestrained,
    diffTrip,
    tripReason87T,
    gasVolumeMl,
    oilVelocityMs,
    isBuchholzAlarm,
    isBuchholzTrip,
    buchholzMessage
  };
}

/**
 * IEC 60076 / IEEE C37.91 87T Differential 2nd-Harmonic Restraint Check
 */
export function evaluate87THarmonicRestraint(iDiffPu = 0.5, i2OverI1Percent = 25, restraintThresholdPct = 15) {
  const diffExceedsPickup = Number(iDiffPu) >= 0.3;
  const blockedByHarmonic = Number(i2OverI1Percent) >= Number(restraintThresholdPct);
  const shouldTrip = diffExceedsPickup && !blockedByHarmonic;
  return {
    diffExceedsPickup,
    blockedByHarmonic,
    shouldTrip,
    status: !diffExceedsPickup ? 'NORMAL' : blockedByHarmonic ? 'BLOCKED (INRUSH 2nd HARM)' : '87T TRIP'
  };
}

/**
 * IEC 60076-7 Winding Hot-Spot Temperature Rise (theta_h)
 */
export function calculateIec60076HotSpotTemp(loadPu = 1.0, ambientTempC = 30, topOilRiseK = 55, hotSpotGradientK = 23) {
  const k = Math.max(0, Number(loadPu));
  const deltaOil = Number(topOilRiseK) * Math.pow((1 + 6 * k * k) / 7, 0.8);
  const deltaH = Number(hotSpotGradientK) * Math.pow(k, 1.6);
  const hotSpotC = Number(ambientTempC) + deltaOil + deltaH;
  return {
    hotSpotC: +hotSpotC.toFixed(1),
    isThermalOverload: hotSpotC > 118.0
  };
}
