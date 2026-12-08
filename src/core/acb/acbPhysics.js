/**
 * IEC 60947-2 Low-Voltage Switchgear and Controlgear - Circuit Breakers
 * Air Circuit Breaker (ACB) Category B Physics & Microprocessor Trip Unit Engine
 * 
 * Key Industrial ACB Characteristics:
 * - High Frame Ratings: 400A, 800A, 1600A, 2500A (up to 6300A in LV distribution)
 * - Category B Selective Withstand: Rated short-time withstand current Icw = 50kA for 1s or 3s
 * - Undervoltage Release (UV Coil): 230V AC - trips ACB on voltage collapse or emergency stop
 * - Drawout Mechanism: 3 Positions (CONNECTED, TEST, DISCONNECTED) with safety shutters
 * - Heavy-duty Arc Chute: De-ion metal splitter plates with magnetic blowout runners
 */

export const ACB_RATINGS = [400, 800, 1600, 2500]; // Frame ratings in Amperes
export const ACB_ICU_OPTIONS = [50, 65, 85, 100]; // kA breaking capacity
export const ACB_ICW_OPTIONS = [
  { durationSec: 1.0, currentkA: 50, label: '50kA for 1.0s (Standard)' },
  { durationSec: 3.0, currentkA: 50, label: '50kA for 3.0s (Heavy Duty)' }
];

export const ACB_DRAWOUT_POSITIONS = [
  {
    id: 'CONNECTED',
    name: 'Connected (Service)',
    badge: 'Service Position',
    desc: 'Main power stabs and secondary control circuits fully engaged. Circuit energized.',
    conductsPower: true,
    controlActive: true,
    canClose: true,
    lockoutReason: null
  },
  {
    id: 'TEST',
    name: 'Test (Testing)',
    badge: 'Test Position',
    desc: 'Main power stabs isolated by safety shutters. Secondary auxiliary control circuits connected for testing. Breaker can close in test without feeding load.',
    conductsPower: false,
    controlActive: true,
    canClose: true,
    lockoutReason: null
  },
  {
    id: 'DISCONNECTED',
    name: 'Disconnected (Isolated)',
    badge: 'Isolated Position',
    desc: 'Both main power and auxiliary control circuits completely disconnected. Carriage racked out on rails. Mechanically locked open.',
    conductsPower: false,
    controlActive: false,
    canClose: false,
    lockoutReason: 'Racking Interlock: Breaker is mechanically locked open while in Disconnected position. Rack carriage to Connected or Test to close.'
  }
];

export const ACB_TRIP_UNIT_TYPES = [
  {
    id: 'MICROLOGIC_LSI',
    name: 'MicroLogic 6.0A (LSI + Icw)',
    badge: 'Digital RMS LSI',
    description: 'High-end microprocessor trip unit with full harmonic True RMS measurement and Category B coordination.'
  }
];

/**
 * Check if ACB can be closed given drawout position, spring status, and control voltage
 */
export function checkAcbCanClose({
  drawoutPosition = 'CONNECTED',
  springCharged = true,
  uvCoilEnergized = true,
  controlVoltagePercent = 100,
  controlVoltageV = 230
}) {
  const isDisconnected = drawoutPosition === 'DISCONNECTED';
  const isUvTripped = !uvCoilEnergized || controlVoltagePercent < 70 || controlVoltageV < 161;

  if (isDisconnected) {
    return {
      canClose: false,
      reason: 'Mechanical Interlock: Breaker is racked out in Disconnected position. Safety shutters are closed and mechanism is locked open. Rack into Connected or Test position to close.'
    };
  }

  if (isUvTripped) {
    return {
      canClose: false,
      reason: `UV Coil Lockout: Control voltage is at ${controlVoltagePercent}% (${controlVoltageV}V), below the 70% IEC 60947-2 pick-up threshold (min 85% required to close). Restore control voltage.`
    };
  }

  if (!springCharged) {
    return {
      canClose: false,
      reason: 'Spring Discharged: Energy storage closing spring is not charged. Charge spring via manual lever or motor operator (MCH).'
    };
  }

  return {
    canClose: true,
    reason: null
  };
}

/**
 * Calculate ACB trip time according to IEC 60947-2 Category B LSI characteristic
 * @param {Object} params - ACB parameters
 * @returns {Object} Trip result object
 */
export function calculateAcbTripTime({
  ratingA = 1600,
  currentA = 8000,
  irMultiplier = 0.8, // Ir = 0.4 to 1.0 x In (e.g. 0.8 * 1600 = 1280A)
  isdMultiplier = 4.0, // Isd = 1.5 to 10 x Ir (e.g. 4x = 5120A)
  tsdSec = 0.3, // tsd = 0.1 to 0.5s (e.g. 0.3s)
  iiMultiplier = 8.0, // Ii = 2 to 15 x Ir (e.g. 8x = 10240A)
  icukA = 65, // Ultimate breaking capacity
  icwkA = 50, // Short-time withstand current (50kA)
  icwDurationSec = 1.0, // 1s or 3s
  uvCoilEnergized = true, // 230V AC UV coil
  controlVoltagePercent = 100, // 0 - 100% Un
  controlVoltageV = 230, // 0 - 250V
  drawoutPosition = 'CONNECTED',
  trSec = 12, // Long time delay reference parameter at 6 x Ir
  kConstant = 1.0
}) {
  const current = Number(currentA);
  const In = Number(ratingA);
  const Ir = In * Number(irMultiplier);
  const Isd = Ir * Number(isdMultiplier);
  const Ii = Ir * Number(iiMultiplier);
  const IcuA = Number(icukA) * 1000;
  const IcwA = Number(icwkA) * 1000;
  const Tr = Number(trSec);

  // Check drawout position
  const isConnected = drawoutPosition === 'CONNECTED';
  const isTest = drawoutPosition === 'TEST';
  const isDisconnected = drawoutPosition === 'DISCONNECTED';

  // Check UV Coil state & Voltage Dip (< 70% Un per IEC 60947-2)
  const isVoltageDip = uvCoilEnergized && (controlVoltagePercent < 70 || controlVoltageV < 161);
  const isUvLoss = !uvCoilEnergized || controlVoltagePercent === 0 || controlVoltageV === 0;

  if (isUvLoss || isVoltageDip) {
    return {
      tripTimeSec: 0.04, // 40ms mechanical latch release
      tripMechanism: isVoltageDip ? 'UV_DIP' : 'UV_COIL',
      zone: isVoltageDip 
        ? `Voltage Dip Trip (V = ${controlVoltagePercent}% / ${controlVoltageV}V < 70% Un)` 
        : 'Undervoltage Release (230V Coil Loss / E-Stop)',
      region: isVoltageDip ? 'UV_DIP' : 'UV_TRIP',
      isTripped: true,
      isIcuExceeded: false,
      isIcwExceeded: false,
      canBreak: true,
      Ir,
      Isd,
      Ii,
      IcuA,
      IcwA,
      icwDurationSec,
      tLOnlySec: null,
      sDelaySec: Number(tsdSec),
      iTripSec: 0.015,
      drawoutPosition,
      controlVoltagePercent,
      controlVoltageV
    };
  }

  // If breaker is disconnected or in test, main current is 0
  if (!isConnected) {
    return {
      tripTimeSec: Infinity,
      tripMechanism: 'NONE',
      zone: isTest ? 'Test Position (Aux Control Active, Main Power Isolated)' : 'Disconnected (Physically Isolated on Rails)',
      region: 'ISOLATED',
      isTripped: false,
      isIcuExceeded: false,
      isIcwExceeded: false,
      canBreak: true,
      Ir,
      Isd,
      Ii,
      IcuA,
      IcwA,
      icwDurationSec,
      tLOnlySec: null,
      sDelaySec: Number(tsdSec),
      iTripSec: 0.015,
      drawoutPosition,
      controlVoltagePercent,
      controlVoltageV
    };
  }

  // Capacity and Withstand Checks
  const isIcuExceeded = current > IcuA;
  const isIcwExceeded = current > IcwA; // Exceeds 50kA short-time withstand
  const canBreak = !isIcuExceeded;

  // Theoretical L overload inverse time
  let tLOnly = Infinity;
  if (current > Ir) {
    const ratio = current / Ir;
    const denom = Math.pow(ratio, 2) - 1;
    if (denom > 0) {
      tLOnly = Math.min(1200, Math.max(0.02, (kConstant / denom) * Tr));
    }
  }

  const sDelay = Number(tsdSec);
  const iTrip = 0.015; // 15ms instantaneous clearing for large heavy ACB contacts

  // Normal load operating zone
  if (current <= 0 || current <= Ir) {
    return {
      tripTimeSec: Infinity,
      tripMechanism: 'NONE',
      zone: 'Normal Continuous Load (I \u2264 Ir)',
      region: 'NORMAL',
      isTripped: false,
      isIcuExceeded,
      isIcwExceeded,
      canBreak,
      Ir,
      Isd,
      Ii,
      IcuA,
      IcwA,
      icwDurationSec,
      tLOnlySec: null,
      sDelaySec: sDelay,
      iTripSec: iTrip,
      drawoutPosition
    };
  }

  // 1. Instantaneous Zone (I): I >= Ii
  if (current >= Ii) {
    return {
      tripTimeSec: 0.015, // 15ms
      tripMechanism: 'INSTANTANEOUS',
      zone: 'I (Instantaneous Electromagnetic)',
      region: 'I',
      isTripped: true,
      isIcuExceeded,
      isIcwExceeded,
      canBreak,
      Ir,
      Isd,
      Ii,
      IcuA,
      IcwA,
      icwDurationSec,
      tLOnlySec: tLOnly !== Infinity ? Number(tLOnly.toFixed(3)) : null,
      sDelaySec: sDelay,
      iTripSec: iTrip,
      drawoutPosition
    };
  }

  // 2. Short-Time Delay Zone (S): Isd <= I < Ii (Category B Selective Withstand)
  if (current >= Isd) {
    return {
      tripTimeSec: sDelay,
      tripMechanism: 'SHORT_TIME',
      zone: 'S (Short-Time Delay Selective)',
      region: 'S',
      isTripped: true,
      isIcuExceeded,
      isIcwExceeded,
      canBreak,
      Ir,
      Isd,
      Ii,
      IcuA,
      IcwA,
      icwDurationSec,
      tLOnlySec: tLOnly !== Infinity ? Number(tLOnly.toFixed(3)) : null,
      sDelaySec: sDelay,
      iTripSec: iTrip,
      drawoutPosition
    };
  }

  // 3. Long-Time Overload Zone (L): Ir < I < Isd (Inverse-Time I\u00b2t)
  const actualTripTime = Math.min(1200, Math.max(sDelay, tLOnly));
  return {
    tripTimeSec: Number(actualTripTime.toFixed(3)),
    tripMechanism: 'LONG_TIME',
    zone: 'L (Long-Time Overload)',
    region: 'L',
    isTripped: true,
    isIcuExceeded,
    isIcwExceeded,
    canBreak,
    Ir,
    Isd,
    Ii,
    IcuA,
    IcwA,
    icwDurationSec,
    tLOnlySec: Number(tLOnly.toFixed(3)),
    sDelaySec: sDelay,
    iTripSec: iTrip,
    drawoutPosition
  };
}

/**
 * Generate high-current ACB waveform time-series data
 */
export function generateAcbWaveforms({
  currentA = 10000,
  systemVoltageV = 400,
  tripTimeSec = 0.3,
  tripMechanism = 'SHORT_TIME'
}) {
  const current = Number(currentA);
  const Vpeak = Number(systemVoltageV) * Math.SQRT2;
  const freqHz = 50;
  const omega = 2 * Math.PI * freqHz;
  const numCycles = 12;
  const totalDurationSec = Math.max(tripTimeSec * 1.3, (numCycles / freqHz));
  const samples = 180;
  const dt = totalDurationSec / samples;

  const timeSeries = [];
  const voltageSeries = [];
  const currentSeries = [];
  const arcVoltageSeries = [];
  const i2tAccumulatedSeries = [];

  let accumulatedI2t = 0;
  const asymmetryFactor = 1.6; // DC offset asymmetry for high fault currents

  for (let i = 0; i <= samples; i++) {
    const t = i * dt;
    timeSeries.push(Number((t * 1000).toFixed(2))); // in ms

    // System Voltage (with dip during heavy short-circuit)
    const isFaultPeriod = t <= tripTimeSec;
    const voltageDip = isFaultPeriod ? 0.25 : 1.0;
    const v = Vpeak * Math.sin(omega * t) * voltageDip;
    voltageSeries.push(Number(v.toFixed(1)));

    // Current Waveform
    let iVal = 0;
    let arcV = 0;

    if (t < tripTimeSec) {
      // Sub-transient DC decay component + steady AC fault current
      const dcDecay = Math.exp(-t / 0.04) * (asymmetryFactor - 1.0);
      const acComponent = Math.sin(omega * t - Math.PI / 2);
      iVal = current * Math.SQRT2 * (acComponent + dcDecay);
      arcV = 0; // Contacts closed
      accumulatedI2t += Math.pow(iVal, 2) * dt;
    } else if (t >= tripTimeSec && t < tripTimeSec + 0.012) {
      // Arc Interruption Period (heavy de-ion arc chute extinction ~12ms)
      const arcElapsed = t - tripTimeSec;
      const arcDecay = 1.0 - (arcElapsed / 0.012);
      iVal = current * Math.SQRT2 * Math.sin(omega * t - Math.PI / 2) * Math.max(0, arcDecay);
      // High arc voltage generated across de-ion splitter plates (~150V - 450V)
      arcV = 380 * Math.sin(omega * t) * (1 - arcDecay * 0.5);
      accumulatedI2t += Math.pow(iVal, 2) * dt;
    } else {
      // Cleared / Open circuit
      iVal = 0;
      arcV = 0;
    }

    currentSeries.push(Number(iVal.toFixed(1)));
    arcVoltageSeries.push(Number(arcV.toFixed(1)));
    i2tAccumulatedSeries.push(Number(accumulatedI2t.toFixed(0)));
  }

  return {
    timeMs: timeSeries,
    voltageV: voltageSeries,
    currentA: currentSeries,
    arcVoltageV: arcVoltageSeries,
    i2tA2s: i2tAccumulatedSeries,
    totalI2t: accumulatedI2t
  };
}

/**
 * IEC 60947-2 Cat B Short-Time Withstand Thermal Energy Check:
 * Actual let-through energy I²t <= Rated Icw² * t_rated (default 1s)
 */
export function evaluateAcbIcwThermalWithstand(faultCurrentA, holdTimeSec = 0.4, icwKa = 50, icwRatingSec = 1.0) {
  const actualI2t = Math.pow(Number(faultCurrentA) || 0, 2) * Math.max(0.01, Number(holdTimeSec) || 0.4);
  const ratedI2t = Math.pow((Number(icwKa) || 50) * 1000, 2) * Math.max(0.5, Number(icwRatingSec) || 1.0);
  const withinWithstand = actualI2t <= ratedI2t;
  const thermalUsedPct = +((actualI2t / ratedI2t) * 100).toFixed(1);
  return {
    actualI2t,
    ratedI2t,
    withinWithstand,
    thermalUsedPct,
    status: withinWithstand ? `PASS (${thermalUsedPct}% Icw²t)` : 'FAIL: Icw²t Exceeded'
  };
}

/**
 * IEC 60947-2 Table 2 Making Capacity Check: Icm = n * Icu (n=2.2 for >=50kA)
 */
export function evaluateAcbMakingCapacity(faultCurrentkA, icukA = 65, nFactor = 2.2) {
  const peakFaultkA = (Number(faultCurrentkA) || 0) * Math.SQRT2 * 1.15;
  const ratedIcmkA = (Number(icukA) || 65) * Number(nFactor);
  return {
    peakFaultkA: +peakFaultkA.toFixed(1),
    ratedIcmkA: +ratedIcmkA.toFixed(1),
    canMake: peakFaultkA <= ratedIcmkA
  };
}
