/**
 * MCB Physics Engine according to IEC 60898-1 / IEC 60947-2
 * Models dual-mechanism tripping:
 * 1. Bimetallic Thermal Strip: Inverse-time curve for overload (1.13x In to magnetic threshold)
 * 2. Electromagnetic Solenoid: Instantaneous magnetic trip band for short-circuit
 */

export const MCB_CURVES = [
  {
    id: 'B',
    name: 'Type B',
    magneticThreshold: 3, // 3 - 5 x In
    magneticMax: 5,
    multiplierRange: '3–5×',
    description: 'Fast Magnetic Trip (3–5 × In)',
    applications: 'Domestic, resistive loads, sensitive electronics, long cable runs with low fault current.'
  },
  {
    id: 'C',
    name: 'Type C',
    magneticThreshold: 5, // 5 - 10 x In
    magneticMax: 10,
    multiplierRange: '5–10×',
    description: 'General Purpose (5–10 × In)',
    applications: 'Standard commercial & domestic circuits, fluorescent lighting, small appliances.'
  },
  {
    id: 'D',
    name: 'Type D',
    magneticThreshold: 10, // 10 - 20 x In
    magneticMax: 20,
    multiplierRange: '10–20×',
    description: 'High Inrush (10–20 × In)',
    applications: 'Transformers, large induction motors, welders, X-ray equipment with high starting surge.'
  }
];

export const MCB_RATINGS = [6, 10, 16, 32, 63];
export const MCB_ICU_OPTIONS = [6, 10]; // kA (6kA domestic / 10kA commercial)

/**
 * Validates MCB compliance against strict IEC 60898-1 standard gates
 */
export function checkIEC60898Compliance(In, faultCurrent, tripTime) {
  if (In <= 0 || faultCurrent <= 0) {
    return {
      compliant: false,
      status: 'INVALID_INPUT',
      message: 'Rated current and fault current must be greater than zero.',
      testGate: 'N/A'
    };
  }

  const ratio = faultCurrent / In;
  const isSmallRating = In <= 32;
  const conventionalTime = isSmallRating ? 3600 : 7200; // 1h (3600s) for In<=32A, 2h (7200s) for In>32A
  const max255Time = isSmallRating ? 60 : 120; // 60s for In<=32A, 120s for In>32A

  // 1. Non-tripping Gate: at 1.13x In (ratio <= 1.13)
  if (ratio <= 1.13) {
    if (isFinite(tripTime) && tripTime < conventionalTime) {
      return {
        compliant: false,
        status: 'FAIL: Nuisance Trip (Too Sensitive)',
        message: `Current ${faultCurrent}A (${ratio.toFixed(2)}×In ≤ 1.13×In) tripped (must hold indefinitely).`,
        testGate: '1.13×In Non-Tripping'
      };
    }
    return {
      compliant: true,
      status: 'PASS: Non-Tripping Gate Satisfied',
      message: `Current ${faultCurrent}A holds indefinitely per IEC 60898-1.`,
      testGate: '1.13×In Non-Tripping'
    };
  }

  // 2. Conventional Tripping Gate: at 1.45x In (1.13 < ratio <= 1.45)
  if (ratio <= 1.45) {
    if (tripTime > conventionalTime) {
      return {
        compliant: false,
        status: 'FAIL: Overload not cleared',
        message: `Current ${faultCurrent}A (1.45×In) took ${tripTime.toFixed(1)}s to trip (must clear within ${conventionalTime}s).`,
        testGate: '1.45×In Conventional Tripping'
      };
    }
    return {
      compliant: true,
      status: 'PASS: Conventional Tripping Gate Satisfied',
      message: `Current ${faultCurrent}A cleared overload in ${tripTime.toFixed(1)}s (within ${conventionalTime}s limit).`,
      testGate: '1.45×In Conventional Tripping'
    };
  }

  // 3. 2.55x In Tripping Gate (1.45 < ratio <= 2.55)
  if (ratio <= 2.55 || Math.abs(ratio - 2.55) < 0.2) {
    if (tripTime < 1.0) {
      return {
        compliant: false,
        status: 'FAIL: Nuisance Trip (Too Sensitive)',
        message: `Trip time ${tripTime.toFixed(2)}s at 2.55×In is below 1s lower limit.`,
        testGate: '2.55×In Tripping Gate'
      };
    }
    if (tripTime > max255Time) {
      return {
        compliant: false,
        status: 'FAIL: Overload not cleared',
        message: `Trip time ${tripTime.toFixed(1)}s at 2.55×In exceeds upper limit of ${max255Time}s.`,
        testGate: '2.55×In Tripping Gate'
      };
    }
    return {
      compliant: true,
      status: 'PASS: 2.55×In Gate Satisfied',
      message: `Trip time ${tripTime.toFixed(1)}s is within required 1s–${max255Time}s gate.`,
      testGate: '2.55×In Tripping Gate'
    };
  }

  // General Operating Point
  return {
    compliant: true,
    status: 'PASS: IEC 60898-1 Compliant',
    message: `Operating point ${faultCurrent}A (${ratio.toFixed(2)}×In) complies with standard envelope.`,
    testGate: 'General Operating Point'
  };
}

/**
 * Calculates MCB Trip Time (seconds) based on IEC 60898-1 dual-release model
 */
export function mcbTripTime(I, In, curve = 'C') {
  if (I <= 0 || In <= 0) return Infinity;

  const curveData = MCB_CURVES.find(c => c.id === curve) || MCB_CURVES[1];
  const magneticMin = curveData.magneticThreshold;

  // 1. Non-tripping zone (IEC 60898-1: I <= 1.13 * In will not trip)
  if (I <= 1.13 * In) {
    return Infinity;
  }

  // 2. Instantaneous Magnetic Solenoid trip zone (I >= magneticThreshold * In)
  if (I >= magneticMin * In) {
    return 0.01; // 10ms instantaneous magnetic clearing
  }

  // 3. Thermal Bimetal overload trip zone calibrated to IEC 60898-1 gates
  const ratio = I / In;
  const denominator = Math.pow(ratio, 2) - 1.2769; // 1.13^2 = 1.2769
  if (denominator <= 0) return Infinity;

  const tThermal = 120 / denominator;
  return Math.max(0.015, tThermal);
}

/**
 * Determines trip mechanism: 'NONE' | 'THERMAL' | 'MAGNETIC'
 */
export function getMcbTripMechanism(I, In, curve = 'C') {
  const curveData = MCB_CURVES.find(c => c.id === curve) || MCB_CURVES[1];
  const magneticMin = curveData.magneticThreshold;

  if (I <= 1.13 * In) return 'NONE';
  if (I >= magneticMin * In) return 'MAGNETIC';
  return 'THERMAL';
}

/**
 * Requirement 2: Evaluates band-edge tolerance for magnetic trip range
 */
export function getMcbToleranceBandInfo(I, In, curve = 'C') {
  const curveData = MCB_CURVES.find(c => c.id === curve) || MCB_CURVES[1];
  const ratio = +(I / In).toFixed(2);
  const minThreshold = curveData.magneticThreshold;
  const maxThreshold = curveData.magneticMax;

  if (ratio >= minThreshold && ratio <= maxThreshold) {
    const isBoundary = Math.abs(ratio - minThreshold) < 0.05;
    return {
      isInBand: true,
      chipLabel: 'IN TOLERANCE BAND — worst-case magnetic shown',
      explanation: isBoundary
        ? `At exact ${minThreshold}.0×In boundary, solenoid trip is probability-dependent per IEC 60898-1 band.`
        : `Current ${ratio}×In lies within standard Type ${curve} magnetic band (${minThreshold}–${maxThreshold}×In).`
    };
  }

  return {
    isInBand: false,
    chipLabel: null,
    explanation: ratio > maxThreshold ? 'Definite instantaneous solenoid tripping' : 'Thermal bimetal region'
  };
}

/**
 * Generates discrete log-log points for plotting MCB TCC curves
 */
export function getMcbCurvePoints(In, curve = 'C') {
  const points = [];
  const curveData = MCB_CURVES.find(c => c.id === curve) || MCB_CURVES[1];
  const magneticMin = curveData.magneticThreshold;
  const magneticMax = curveData.magneticMax;

  // 1. Thermal Region Points
  const thermalMultiples = [1.15, 1.25, 1.45, 1.75, 2.0, 2.55, 3.0, 3.5, 4.0, 4.5, 5.0, 6.0, 7.0, 8.0, 9.0, 9.9, 10.0];
  
  for (const m of thermalMultiples) {
    if (m < magneticMin) {
      const current = +(m * In).toFixed(1);
      const t = mcbTripTime(current, In, curve);
      if (isFinite(t)) {
        points.push({ I: current, t: +t.toFixed(3), zone: 'THERMAL' });
      }
    }
  }

  // 2. Transition Point at Magnetic Min Threshold
  const thresholdCurrentMin = magneticMin * In;
  const tAtMin = mcbTripTime(thresholdCurrentMin - 0.1, In, curve);
  const tValMin = isFinite(tAtMin) ? tAtMin : 1.0;
  points.push({ I: thresholdCurrentMin, t: +tValMin.toFixed(3), zone: 'TRANSITION' });

  // 3. Instantaneous Magnetic Drop (Vertical plunge down to 0.01s)
  points.push({ I: thresholdCurrentMin, t: 0.01, zone: 'MAGNETIC' });

  // 4. Instantaneous flat line across magnetic tolerance band
  const highMultiples = [magneticMax, magneticMax * 1.5, 20, 50, 100];
  for (const m of highMultiples) {
    const current = Math.round(m * In);
    if (current <= 15000) {
      points.push({ I: current, t: 0.01, zone: 'MAGNETIC' });
    }
  }

  return points;
}

/**
 * Dynamic comparison matrix across B, C, D curves for active current
 */
export function getMcbComparisonMatrix(I, In) {
  const ratio = +(I / In).toFixed(2);

  return MCB_CURVES.map((c) => {
    const t = mcbTripTime(I, In, c.id);
    const mechanism = getMcbTripMechanism(I, In, c.id);
    const willTrip = isFinite(t);
    const compliance = checkIEC60898Compliance(In, I, t);

    let outcomeText = '';
    let teachingNote = '';

    if (!willTrip) {
      outcomeText = 'Hold (No Trip)';
      teachingNote = `Current ${I}A is within non-tripping threshold (≤1.13×In). Continuous operation.`;
    } else if (mechanism === 'MAGNETIC') {
      outcomeText = `≤10 ms — INSTANTANEOUS (solenoid)`;
      teachingNote = `Current ${I}A exceeds magnetic pickup (${c.magneticThreshold}×In = ${c.magneticThreshold * In}A). Solenoid snaps instantaneously.`;
    } else {
      outcomeText = `Thermal Trip (~${t.toFixed(1)}s)`;
      teachingNote = `Overload within bimetal zone (${ratio}×In). Heated bimetallic strip bends to unlatch toggle. Status: ${compliance.status}`;
    }

    return {
      curve: c.id,
      name: c.name,
      magneticThreshold: c.magneticThreshold,
      magneticMax: c.magneticMax,
      multiplierRange: c.multiplierRange,
      tripTimeSec: t,
      mechanism,
      willTrip,
      outcomeText,
      teachingNote,
      compliance,
      applications: c.applications
    };
  });
}

/**
 * IEC 60898-1 Ambient Temperature Derating (Reference calibration = 30°C)
 * Typical thermal bimetal derating ~0.55% per °C above 30°C, +0.4% below 30°C.
 */
export function getAmbientDeratedIn(In, ambientTempC = 30) {
  const delta = Number(ambientTempC) - 30;
  const factor = delta >= 0
    ? Math.max(0.70, 1 - 0.0055 * delta)
    : Math.min(1.12, 1 - 0.004 * delta);
  return +(In * factor).toFixed(2);
}

/**
 * IEC 60898-1 Energy Limiting Class 3 maximum permissible I²t (A²s) for B/C curves
 */
export function getMcbClass3I2tLimit(In, icukA = 6) {
  const table6kA = { 6: 29000, 10: 36000, 16: 45000, 32: 65000, 63: 110000 };
  const table10kA = { 6: 35000, 10: 44000, 16: 55000, 32: 85000, 63: 150000 };
  const tbl = Number(icukA) >= 10 ? table10kA : table6kA;
  return tbl[Number(In)] || Math.round(2800 * Number(In));
}

/**
 * Generates IEC 60898-1 upper & lower tolerance envelope bands for TCC shading
 */
export function getMcbToleranceBandPoints(In, curve = 'C') {
  const base = getMcbCurvePoints(In, curve);
  const curveData = MCB_CURVES.find(c => c.id === curve) || MCB_CURVES[1];
  const minBand = base.map((p) => ({
    I: +(p.zone === 'MAGNETIC' ? Math.max(p.I * 0.92, curveData.magneticThreshold * In) : p.I * 0.92).toFixed(1),
    t: +(p.zone === 'MAGNETIC' ? 0.005 : Math.max(0.012, p.t * 0.72)).toFixed(3)
  }));
  const maxBand = base.map((p) => ({
    I: +(p.zone === 'MAGNETIC' ? Math.max(p.I, curveData.magneticMax * In) : p.I * 1.08).toFixed(1),
    t: +(p.zone === 'MAGNETIC' ? 0.02 : p.t * 1.35).toFixed(3)
  }));
  return { minBand, maxBand };
}
