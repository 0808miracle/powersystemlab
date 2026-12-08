/**
 * IEC 60947-2 Low-Voltage Switchgear and Controlgear - Circuit Breakers (MCCB)
 * Molded Case Circuit Breaker (MCCB) Physics & LSI Trip Unit Engine
 * 
 * 3 Characteristic Trip Segments:
 * L: Inverse-time overload: t = (k / ((I/Ir)^2 - 1)) * Tr, Tr = long time delay (for I > Ir)
 * S: Definite short-time delay: if I >= Isd => trip after tsd delay (flat/horizontal segment)
 * I: Instantaneous short-circuit: if I >= Ii => 0.01s (vertical step down to 0.01s)
 * 
 * Breaking Capacity: Icu (25-70kA), Ics (% Icu)
 */

export const MCCB_RATINGS = [16, 63, 100, 250]; // Nominal frame ratings (A)
export const MCCB_ICU_OPTIONS = [25, 36, 50, 70]; // kA breaking capacity
export const MCCB_ICS_PERCENTAGES = [50, 75, 100]; // % of Icu

/**
 * Get rated 1-second short-time withstand current (Icw) for Category B MCCB
 * Typically 12 x In (IEC 60947-2)
 */
export function getMccbIcw(ratingA) {
  return Number(ratingA) * 12; // in Amperes (e.g. 100A -> 1200A = 1.2 kA for 1s)
}

export const TRIP_UNIT_TYPES = [
  {
    id: 'ELECTRONIC_LSI',
    name: 'Electronic LSI (MicroLogic)',
    badge: 'MicroLogic LSI',
    description: 'Microprocessor-based solid-state trip unit with 4 independent rotary adjustment dials (L, S, tsd, I).'
  },
  {
    id: 'THERMAL_MAGNETIC',
    name: 'Thermal-Magnetic (TMD)',
    badge: 'TMD Bimetal + Mag',
    description: 'Dual-action physical bimetallic strip for thermal inverse-time overload + electromagnetic instantaneous latch.'
  }
];

/**
 * Calculate MCCB trip time according to IEC 60947-2 LSI / TMD characteristics
 * @param {Object} params - MCCB parameters
 * @returns {Object} Trip result { tripTimeSec, tripMechanism, isTripped, isIcuExceeded, isIcwExceeded, Ir, Isd, Ii, IcuA, IcwA, tLOnlySec, sDelaySec, iTripSec, canBreak }
 */
export function calculateMccbTripTime({
  tripUnitType = 'ELECTRONIC_LSI',
  ratingA = 100,
  currentA = 500,
  irMultiplier = 0.8, // Ir = 0.4 to 1.0 x In (e.g. 0.8 * 100 = 80A)
  isdMultiplier = 6.0, // Isd = 2 to 10 x Ir (e.g. 6x = 480A)
  tsdSec = 0.2, // tsd = 0.1 to 0.5s (e.g. 0.2s)
  iiMultiplier = 10.0, // Ii = multiplier (e.g. 10x * Ir = 800A or 8x * In)
  icukA = 36,
  trSec = 10, // Tr = long time delay parameter
  kConstant = 1.0
}) {
  const current = Number(currentA);
  const In = Number(ratingA);
  const Ir = In * Number(irMultiplier);
  const Isd = Ir * Number(isdMultiplier);
  const Ii = Ir * Number(iiMultiplier);
  const IcuA = Number(icukA) * 1000;
  const IcwA = getMccbIcw(In);
  const Tr = Number(trSec);

  // Over-capacity checks
  const isIcuExceeded = current > IcuA;
  const isIcwExceeded = current > IcwA; // Exceeds 1s withstand limit
  const canBreak = !isIcuExceeded;

  // Compute theoretical pure L overload trip time
  let tLOnly = Infinity;
  if (current > Ir) {
    const ratio = current / Ir;
    const denom = Math.pow(ratio, 2) - 1;
    if (denom > 0) {
      tLOnly = Math.min(1000, Math.max(0.01, (kConstant / denom) * Tr));
    }
  }

  const sDelay = tripUnitType === 'ELECTRONIC_LSI' ? Number(tsdSec) : null;
  const iTrip = 0.01; // 10ms instantaneous

  if (current <= 0 || current <= Ir) {
    return {
      tripTimeSec: Infinity,
      tripMechanism: 'NONE',
      zone: 'Normal / Under Ir',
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
      tLOnlySec: null,
      sDelaySec: sDelay,
      iTripSec: iTrip
    };
  }

  // 1. Instantaneous Zone (I): if I >= Ii => 0.01s
  if (current >= Ii) {
    return {
      tripTimeSec: 0.01,
      tripMechanism: 'INSTANTANEOUS',
      zone: 'I (Instantaneous)',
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
      tLOnlySec: tLOnly !== Infinity ? Number(tLOnly.toFixed(3)) : null,
      sDelaySec: sDelay,
      iTripSec: iTrip
    };
  }

  // 2. Short-Time Delay Zone (S): if I >= Isd => trip after tsd delay (definite)
  if (tripUnitType === 'ELECTRONIC_LSI' && current >= Isd) {
    return {
      tripTimeSec: Number(tsdSec),
      tripMechanism: 'SHORT_TIME',
      zone: 'S (Short-Time Delay)',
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
      tLOnlySec: tLOnly !== Infinity ? Number(tLOnly.toFixed(3)) : null,
      sDelaySec: sDelay,
      iTripSec: iTrip
    };
  }

  // 3. Long-Time Overload Zone (L): t = (k / ((I/Ir)^2 - 1)) * Tr
  return {
    tripTimeSec: Number(tLOnly.toFixed(4)),
    tripMechanism: tripUnitType === 'ELECTRONIC_LSI' ? 'LONG_TIME' : 'THERMAL_OVERLOAD',
    zone: tripUnitType === 'ELECTRONIC_LSI' ? 'L (Long-Time Overload)' : 'Thermal Overload (Bimetal)',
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
    tLOnlySec: Number(tLOnly.toFixed(3)),
    sDelaySec: sDelay,
    iTripSec: iTrip
  };
}

/**
 * Generate Log-Log TCC curve coordinate points for MCCB LSI / TMD with distinct L, S, I segments
 */
export function generateMccbTccCurve({
  tripUnitType = 'ELECTRONIC_LSI',
  ratingA = 100,
  irMultiplier = 0.8,
  isdMultiplier = 6.0,
  tsdSec = 0.2,
  iiMultiplier = 10.0,
  icukA = 36,
  trSec = 10,
  kConstant = 1.0
}) {
  const In = Number(ratingA);
  const Ir = In * Number(irMultiplier);
  const Isd = Ir * Number(isdMultiplier);
  const Ii = Ir * Number(iiMultiplier);
  const IcuA = Number(icukA) * 1000;
  const Tr = Number(trSec);

  // Array of points for the full continuous curve including step corners
  const points = [];

  // Segment 1: L Zone (Inverse Curve) from 1.005 * Ir up to Isd (or Ii if TMD)
  const lCutoff = tripUnitType === 'ELECTRONIC_LSI' ? Isd : Ii;
  const lSteps = 60;
  const minL = Ir * 1.005;
  const logMinL = Math.log10(minL);
  const logMaxL = Math.log10(lCutoff);
  const stepL = (logMaxL - logMinL) / lSteps;

  for (let s = 0; s <= lSteps; s++) {
    const current = Math.pow(10, logMinL + s * stepL);
    const ratio = current / Ir;
    const denominator = Math.pow(ratio, 2) - 1;
    let t = 1000;
    if (denominator > 0) {
      t = (kConstant / denominator) * Tr;
    }
    if (t > 1000) t = 1000;
    if (t < tsdSec && tripUnitType === 'ELECTRONIC_LSI') t = tsdSec;

    points.push({
      current: Number(current.toFixed(2)),
      time: Number(t.toFixed(4)),
      zone: 'L (Long Time Overload)'
    });
  }

  // Segment 2: S Zone (Definite Time Horizontal Flat Step at tsd)
  if (tripUnitType === 'ELECTRONIC_LSI' && Isd < Ii) {
    // Corner at Isd
    points.push({
      current: Number(Isd.toFixed(2)),
      time: Number(tsdSec),
      zone: 'S (Short-Time Delay)'
    });

    // Flat line across to Ii
    const sSteps = 20;
    const logMinS = Math.log10(Isd);
    const logMaxS = Math.log10(Ii);
    const stepS = (logMaxS - logMinS) / sSteps;

    for (let s = 1; s < sSteps; s++) {
      const current = Math.pow(10, logMinS + s * stepS);
      points.push({
        current: Number(current.toFixed(2)),
        time: Number(tsdSec),
        zone: 'S (Short-Time Delay)'
      });
    }

    // Corner at Ii before instantaneous drop
    points.push({
      current: Number((Ii * 0.999).toFixed(2)),
      time: Number(tsdSec),
      zone: 'S (Short-Time Delay)'
    });
  }

  // Segment 3: I Zone (Vertical Drop to 0.01s and flat floor to 10,000A / IcuA)
  points.push({
    current: Number(Ii.toFixed(2)),
    time: 0.01,
    zone: 'I (Instantaneous)'
  });

  const maxI = Math.min(Math.max(10000, IcuA), 100000);
  const iSteps = 20;
  const logMinI = Math.log10(Ii);
  const logMaxI = Math.log10(maxI);
  const stepI = (logMaxI - logMinI) / iSteps;

  for (let s = 1; s <= iSteps; s++) {
    const current = Math.pow(10, logMinI + s * stepI);
    points.push({
      current: Number(current.toFixed(2)),
      time: 0.01,
      zone: 'I (Instantaneous)'
    });
  }

  return {
    points,
    Ir,
    Isd,
    Ii,
    IcuA
  };
}

/**
 * Generate Oscilloscope Waveform Series for MCCB Fault Clearing
 */
export function generateMccbWaveforms({
  currentA = 1200,
  systemVoltageV = 400,
  tripTimeSec = 0.2,
  tripMechanism = 'SHORT_TIME'
}) {
  const frequencyHz = 50;
  const omega = 2 * Math.PI * frequencyHz;
  const peakVoltage = Math.sqrt(2) * (systemVoltageV / Math.sqrt(3));
  const peakCurrent = Math.sqrt(2) * currentA;

  // Total window duration based on trip time
  const clearingTimeSec = tripTimeSec <= 0.05 ? 0.06 : Math.min(0.6, tripTimeSec + 0.05);
  const samplePoints = 300;
  const dt = clearingTimeSec / samplePoints;

  const timesMs = [];
  const currentSeries = [];
  const voltageSeries = [];
  const arcEnergySeries = [];

  let accumulatedI2t = 0;

  for (let index = 0; index <= samplePoints; index++) {
    const tSec = index * dt;
    const tMs = tSec * 1000;
    timesMs.push(Number(tMs.toFixed(2)));

    if (tSec < tripTimeSec) {
      // Normal / Injected current flow before contact separation
      const iVal = peakCurrent * Math.sin(omega * tSec);
      const vVal = peakVoltage * Math.sin(omega * tSec - Math.PI / 6) * 0.08; // minimal drop across closed contacts
      currentSeries.push(Number(iVal.toFixed(1)));
      voltageSeries.push(Number(vVal.toFixed(1)));

      accumulatedI2t += Math.pow(iVal, 2) * dt;
      arcEnergySeries.push(Number(accumulatedI2t.toFixed(0)));
    } else if (tSec >= tripTimeSec && tSec < tripTimeSec + 0.015) {
      // Contact parting & Arc chamber de-ion splitter action (Arc Voltage Spike)
      const arcProgress = (tSec - tripTimeSec) / 0.015;
      const decayingI = peakCurrent * Math.sin(omega * tSec) * (1 - arcProgress);
      const arcVoltage = peakVoltage * 1.8 * Math.sin(Math.PI * arcProgress); // High counter-arc voltage

      currentSeries.push(Number(decayingI.toFixed(1)));
      voltageSeries.push(Number(arcVoltage.toFixed(1)));

      accumulatedI2t += Math.pow(decayingI, 2) * dt;
      arcEnergySeries.push(Number(accumulatedI2t.toFixed(0)));
    } else {
      // Circuit fully open / isolated
      currentSeries.push(0);
      voltageSeries.push(Number((peakVoltage * Math.sin(omega * tSec)).toFixed(1))); // Full recovery voltage across open gap
      arcEnergySeries.push(Number(accumulatedI2t.toFixed(0)));
    }
  }

  return {
    timesMs,
    currentSeries,
    voltageSeries,
    arcEnergySeries,
    totalI2t: Number(accumulatedI2t.toFixed(0)),
    peakCurrent: Number(peakCurrent.toFixed(1)),
    tripTimeMs: Number((tripTimeSec * 1000).toFixed(1))
  };
}

/**
 * IEC 60947-2 Short-Time I²t Ramp (I²t ON vs Definite Time OFF) + ZSI
 */
export function calculateMccbShortTimeI2t({
  currentA,
  isdA,
  tsdSec = 0.2,
  i2tOn = false,
  zsiActive = false
}) {
  if (currentA < isdA) return Infinity;
  if (zsiActive) return 0.05;
  if (!i2tOn) return Number(tsdSec);
  const tI2t = Number(tsdSec) * Math.pow(isdA / Math.max(1, currentA), 2) * 2.5;
  return Number(Math.max(Number(tsdSec), Math.min(2.0, tI2t)).toFixed(3));
}

/**
 * IEC 60947-2 Ground Fault (G) Protection Curve
 */
export function calculateMccbGroundFaultTrip(igA, ratingA, igMultiplier = 0.4, tgSec = 0.2) {
  const Ig = ratingA * igMultiplier;
  if (igA < Ig) return Infinity;
  return Number(tgSec);
}
