/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * Short-Circuit Calculation Engine (IEC 60909 / IEEE Std 551)
 *
 * Core Physics Equations:
 * - Zth = Thevenin impedance at fault = sqrt(Rth^2 + Xth^2)
 * - Ik = c * Un / (sqrt(3) * Zth), with c = 1.1 (max for HV/MV)
 * - Ip = kappa * sqrt(2) * Ik, where kappa = 1.02 + 0.98 * exp(-3 * R/X)
 * - tau = X / (2 * pi * f * R) = DC offset decay time constant
 * - Waveform: i(t) = sqrt(2) * Ik * [ sin(omega*t + alpha - phi) - sin(alpha - phi) * exp(-t / tau) ]
 * - Breaker Verification: Breaker Icu >= Ik
 */

/**
 * Standard MV/HV Circuit Breaker Ratings (IEC 62271-100 / IEC 60947-2)
 */
export const STANDARD_CIRCUIT_BREAKERS = [
  { id: 'cb_16', label: '16 kA (Distribution)', icuKa: 16, icmKa: 40 },
  { id: 'cb_20', label: '20 kA (Industrial)', icuKa: 20, icmKa: 50 },
  { id: 'cb_25', label: '25 kA (Substation Standard)', icuKa: 25, icmKa: 63 },
  { id: 'cb_31_5', label: '31.5 kA (High Voltage Primary)', icuKa: 31.5, icmKa: 80 },
  { id: 'cb_40', label: '40 kA (Heavy Substation)', icuKa: 40, icmKa: 100 },
  { id: 'cb_50', label: '50 kA (EHV Bulk Power)', icuKa: 50, icmKa: 125 },
  { id: 'cb_63', label: '63 kA (Heavy Industrial/Gen)', icuKa: 63, icmKa: 160 }
];

/**
 * Calculates peak factor kappa (IEC 60909-0 Method C) from X/R or R/X ratio.
 * Formula: kappa = 1.02 + 0.98 * exp(-3 * R/X) = 1.02 + 0.98 * exp(-3 / (X/R))
 */
export function calculateKappa(xrRatio) {
  const xr = Math.max(0.1, Number(xrRatio) || 10);
  const rx = 1 / xr; // R / X
  return 1.02 + 0.98 * Math.exp(-3 * rx);
}

/**
 * Calculates initial symmetrical short-circuit current Ik according to IEC 60909:
 * Ik = c * Un / (sqrt(3) * Zth)
 * @param {number} cFactor - Voltage factor c (1.10 max for HV/MV)
 * @param {number} unKv - Nominal system phase-to-phase voltage in kV
 * @param {number} zThOhms - Thevenin equivalent impedance magnitude in Ohms
 * @returns {number} Ik in Amperes
 */
export function calculateIk(cFactor = 1.10, unKv = 115, zThOhms = 1.0) {
  const unV = unKv * 1000;
  const z = Math.max(1e-6, zThOhms);
  return (cFactor * unV) / (Math.sqrt(3) * z);
}

/**
 * Calculates peak make short-circuit current Ip:
 * Ip = kappa * sqrt(2) * Ik
 * @param {number} kappa - Peak factor (1.02 to 2.00)
 * @param {number} ikA - Symmetrical short-circuit current Ik in Amperes
 * @returns {number} Ip in Amperes
 */
export function calculateIp(kappa = 1.8, ikA = 10000) {
  return kappa * Math.SQRT2 * ikA;
}

/**
 * Verifies if selected circuit breaker rated breaking capacity Icu > Ik
 * @param {number} ikKa - Fault current Ik in kA
 * @param {number} breakerIcuKa - Rated breaking capacity Icu in kA
 * @returns {object} Verification status, margin, utilization
 */
export function checkBreakerIcu(ikKa, breakerIcuKa) {
  const ik = Number(ikKa) || 0;
  const icu = Number(breakerIcuKa) || 25;
  const isAdequate = icu >= ik;
  const utilizationPercent = (ik / Math.max(0.01, icu)) * 100;
  const marginPercent = ((icu - ik) / Math.max(0.01, icu)) * 100;

  let status = 'safe';
  let message = 'Circuit breaker Icu exceeds Ik with safe margin.';
  if (utilizationPercent > 100) {
    status = 'danger';
    message = `CRITICAL: Breaker under-rated! Fault Ik (${ik.toFixed(2)} kA) exceeds Icu (${icu.toFixed(1)} kA). Risk of explosive failure!`;
  } else if (utilizationPercent > 85) {
    status = 'warning';
    message = `WARNING: Heavy loading! Fault Ik (${ik.toFixed(2)} kA) is ${utilizationPercent.toFixed(1)}% of breaker Icu (${icu.toFixed(1)} kA).`;
  }

  return {
    ikKa: Number(ik.toFixed(3)),
    breakerIcuKa: Number(icu.toFixed(1)),
    isAdequate,
    utilizationPercent: Number(utilizationPercent.toFixed(1)),
    marginPercent: Number(marginPercent.toFixed(1)),
    status,
    message
  };
}

/**
 * Generates data points for the standard IEC 60909 kappa vs X/R curve
 */
export function getKappaCurvePoints() {
  const points = [];
  const xrValues = [
    1, 1.5, 2, 2.5, 3, 4, 5, 6, 7, 8, 9, 10, 
    12, 14, 16, 18, 20, 25, 30, 35, 40, 45, 50
  ];
  for (const xr of xrValues) {
    points.push({
      xr,
      kappa: calculateKappa(xr),
      rx: 1 / xr
    });
  }
  return points;
}

/**
 * Calculates thermal factors m and n according to IEC 60909-0
 */
export function calculateThermalFactors(kappa, xrRatio, tkSec = 1.0, fHz = 50) {
  const tk = Math.max(0.01, tkSec);
  const kappaMinus1 = Math.max(0.001, kappa - 1.0);
  // IEC 60909-0 Eq. (94): m = [exp(2 * f * tk * ln(kappa - 1)) - 1] / [2 * f * tk * ln(kappa - 1)]
  // As kappa -> 2.0, ln(kappa - 1) -> 0 and limit is exp(0)-1/0 -> 1.0 if unbounded, or 0 for pure DC non-decay;
  // for physical kappa <= 1.9999, ln(kappa-1) < 0 so exp(denom) -> 0 and m = -1 / denom > 0.
  let m = 0;
  if (kappaMinus1 >= 0.9999) {
    m = 1.0; // Non-decaying pure inductive DC limit (R -> 0)
  } else {
    const denom = 2 * fHz * tk * Math.log(kappaMinus1);
    if (Math.abs(denom) > 1e-4) {
      m = (Math.exp(denom) - 1) / denom;
      if (!isFinite(m) || m < 0) m = 0;
    }
  }
  m = Math.min(2.5, Math.max(0, m));
  const n = 1.0; // Far-from-generator AC factor (n=1.0; use calculateThermalFactorN for near-to-generator)
  return { m, n };
}

/**
 * IEC 60909-0 Symmetrical Breaking Current Ib = mu * Ik''
 */
export function calculateBreakingCurrentIb(ikKa, tMinSec = 0.05, muFactor = 1.0) {
  return Number((Number(ikKa) * Math.max(0.6, Math.min(1.0, Number(muFactor)))).toFixed(3));
}

/**
 * IEC 60909-0 Near-to-Generator AC Thermal Decay Factor n (<= 1.0)
 */
export function calculateThermalFactorN(ikSteadyOverIkInitial = 1.0, tkSec = 1.0) {
  const ratio = Math.max(0.2, Math.min(1.0, Number(ikSteadyOverIkInitial)));
  if (ratio >= 0.99) return 1.0;
  return Number(Math.max(ratio, 1.0 - (1.0 - ratio) * (1 - Math.exp(-tkSec / 0.5))).toFixed(3));
}

/**
 * Computes Short Circuit according to IEC 60909 at specified bus / location
 */
export function calculateShortCircuitLab({
  gridMvaSc = 500,          // Grid Short-circuit MVA (100 - 1000 MVA)
  xrRatio = 10.0,           // Grid X/R ratio (5 - 20)
  faultLocation = 'line50', // 'bus1', 'line50', 'bus2'
  faultType = '3ph',        // '3ph', 'lg', 'll', 'llg'
  baseVoltageKv = 115,      // Nominal system voltage in kV (Un)
  lineLengthKm = 20,        // Total transmission line length in km
  lineRPerKm = 0.12,        // Positive sequence R (Ω/km)
  lineXPerKm = 0.40,        // Positive sequence X (Ω/km)
  lineR0PerKm = 0.36,       // Zero sequence R0 (Ω/km)
  lineX0PerKm = 1.20,       // Zero sequence X0 (Ω/km)
  faultDurationSec = 1.0,   // Fault clearing time in seconds (tk)
  cFactor = 1.10,           // Voltage factor c (1.10 max for HV/MV maximum short circuit)
  breakerIcuKa = 25,        // Selected Circuit Breaker Icu rating in kA
  frequencyHz = 50
}) {
  const vNominalV = baseVoltageKv * 1000;
  // Phase voltage with voltage factor c: c * Un / sqrt(3)
  const vPhaseV = (cFactor * vNominalV) / Math.sqrt(3);

  // 1. Source / Grid Thevenin Impedance
  // Z_grid = c * Un^2 / S_sc''
  const zGridMag = (cFactor * Math.pow(vNominalV, 2)) / (gridMvaSc * 1e6); // Ohms
  const thetaGrid = Math.atan(xrRatio);
  const rGrid1 = zGridMag * Math.cos(thetaGrid);
  const xGrid1 = zGridMag * Math.sin(thetaGrid);

  // Grid Zero sequence impedance (Z0_grid ≈ 2.0 * Z1_grid to 2.5 * Z1_grid)
  const rGrid0 = 2.0 * rGrid1;
  const xGrid0 = 2.5 * xGrid1;

  // 2. Line Impedance based on Fault Location
  let locFactor = 0.5;
  let locationLabel = "Transmission Line 50% (Midpoint)";
  if (faultLocation === 'bus1') {
    locFactor = 0.0;
    locationLabel = "Bus 1 (Substation Source Bus)";
  } else if (faultLocation === 'bus2') {
    locFactor = 1.0;
    locationLabel = "Bus 2 (Receiving / Load Bus)";
  }

  const effectiveLineKm = lineLengthKm * locFactor;
  const rLine1 = effectiveLineKm * lineRPerKm;
  const xLine1 = effectiveLineKm * lineXPerKm;
  const rLine0 = effectiveLineKm * lineR0PerKm;
  const xLine0 = effectiveLineKm * lineX0PerKm;

  // Total Positive Sequence Thevenin Impedance Z1 = R1 + jX1
  const r1 = rGrid1 + rLine1;
  const x1 = xGrid1 + xLine1;
  const z1Mag = Math.sqrt(r1 * r1 + x1 * x1);
  const z1AngleDeg = (Math.atan2(x1, r1) * 180) / Math.PI;

  // Negative Sequence Impedance Z2 (For static networks, Z2 = Z1)
  const r2 = r1;
  const x2 = x1;
  const z2Mag = z1Mag;

  // Zero Sequence Impedance Z0 = R0 + jX0
  const r0 = rGrid0 + rLine0;
  const x0 = xGrid0 + xLine0;
  const z0Mag = Math.sqrt(r0 * r0 + x0 * x0);
  const z0AngleDeg = (Math.atan2(x0, r0) * 180) / Math.PI;

  // Net X/R ratio at fault point
  const netXr = r1 > 0 ? x1 / r1 : xrRatio;

  // Peak factor kappa = 1.02 + 0.98 * exp(-3 * R/X)
  const kappa = calculateKappa(netXr);

  // Short circuit current calculation based on Fault Type (IEC 60909)
  let ikInitialRmsA = 0;
  let faultTypeLabel = "3-Phase Symmetrical Fault";
  let faultTypeDesc = "Bolted three-phase fault involving phases A, B, and C. High symmetrical fault current.";
  let seqNetworkDesc = "Positive-sequence network only: Ik'' = c·Un / (√3·|Z₁|)";

  // Sequence Currents (I1, I2, I0)
  let i1A = 0;
  let i2A = 0;
  let i0A = 0;
  let zTheveninAtFault = z1Mag; // Zth

  switch (faultType) {
    case 'lg':
    case 'slg':
      // Single Line-to-Ground Fault:
      // I1 = I2 = I0 = c * Un / (sqrt(3) * (Z1 + Z2 + Z0))
      // Fault current If = 3 * I0
      const rTotalLg = r1 + r2 + r0;
      const xTotalLg = x1 + x2 + x0;
      const zTotalLgMag = Math.sqrt(rTotalLg * rTotalLg + xTotalLg * xTotalLg);
      zTheveninAtFault = zTotalLgMag / 3; // Equivalent loop Zth per phase
      
      const iSeqLg = vPhaseV / zTotalLgMag;
      i1A = iSeqLg;
      i2A = iSeqLg;
      i0A = iSeqLg;
      ikInitialRmsA = 3 * iSeqLg;
      
      faultTypeLabel = "Single Line-to-Ground (L-G)";
      faultTypeDesc = "Phase A touches Ground. Most common power system fault (~70% of all grid faults).";
      seqNetworkDesc = "Series connection of Z₁, Z₂, and Z₀: Ik'' = 3·c·Un / [√3·|Z₁ + Z₂ + Z₀|]";
      break;

    case 'll':
      // Line-to-Line Fault:
      // I1 = -I2 = c * Un / (Z1 + Z2) = c * Un / (2 * Z1)
      // I0 = 0
      // Fault current If = sqrt(3) * I1 = (sqrt(3)/2) * Ik3'' = 0.866 * Ik3''
      const zTotalLlMag = Math.sqrt(Math.pow(r1 + r2, 2) + Math.pow(x1 + x2, 2));
      zTheveninAtFault = zTotalLlMag / Math.sqrt(3);
      i1A = (Math.sqrt(3) * vPhaseV) / zTotalLlMag;
      i2A = i1A;
      i0A = 0;
      ikInitialRmsA = i1A;
      
      faultTypeLabel = "Line-to-Line (L-L)";
      faultTypeDesc = "Phase B touches Phase C without ground contact. Ik'' ≈ 86.6% of 3-Phase fault.";
      seqNetworkDesc = "Parallel connection of Z₁ and Z₂: Ik'' = √3·c·Un / [2·|Z₁|]";
      break;

    case 'llg':
    case '2lg':
      // Double Line-to-Ground Fault:
      // Z_parallel = (Z2 * Z0) / (Z2 + Z0)
      // Total Z = Z1 + (Z2 // Z0)
      const denomZ20 = Math.sqrt(Math.pow(r2 + r0, 2) + Math.pow(x2 + x0, 2));
      const z20ParallelMag = (z2Mag * z0Mag) / Math.max(1e-6, denomZ20);
      const zTotalLlgMag = z1Mag + z20ParallelMag;
      zTheveninAtFault = zTotalLlgMag;

      i1A = vPhaseV / zTotalLlgMag;
      i2A = i1A * (z0Mag / Math.max(1e-6, denomZ20));
      i0A = i1A * (z2Mag / Math.max(1e-6, denomZ20));
      ikInitialRmsA = Math.sqrt(3) * i1A;
      
      faultTypeLabel = "Double Line-to-Ground (L-L-G)";
      faultTypeDesc = "Phases B and C touch each other and ground. Severe asymmetrical fault.";
      seqNetworkDesc = "Z₁ in series with parallel (Z₂ // Z₀): Ik'' = √3·I₁";
      break;

    case '3ph':
    default:
      // Three-Phase Symmetrical Fault:
      // Ik = c * Un / (sqrt(3) * Z1) = c * Un / (sqrt(3) * Zth)
      zTheveninAtFault = z1Mag;
      i1A = vPhaseV / z1Mag;
      i2A = 0;
      i0A = 0;
      ikInitialRmsA = i1A;
      
      faultTypeLabel = "Three-Phase Symmetrical (3-PH)";
      faultTypeDesc = "Balanced fault involving phases A, B, and C. Baseline for maximum switchgear sizing.";
      seqNetworkDesc = "Positive-sequence network only: Ik'' = c·Un / [√3·|Z₁|]";
      break;
  }

  // Peak short-circuit current (ip) according to IEC 60909:
  // Ip = kappa * sqrt(2) * Ik''
  const ipPeakA = calculateIp(kappa, ikInitialRmsA);

  // Thermal equivalent current (Ith)
  // Ith = Ik'' * sqrt(m + n)
  const { m, n } = calculateThermalFactors(kappa, netXr, faultDurationSec, frequencyHz);
  const ithThermalA = ikInitialRmsA * Math.sqrt(m + n);

  // Symmetrical breaking current (Ib)
  const ibBreakingA = 0.99 * ikInitialRmsA;

  // Short-circuit apparent power Sk'' (MVA)
  const skMva = (Math.sqrt(3) * baseVoltageKv * (ikInitialRmsA / 1000));

  // DC decaying component time constant tau (seconds)
  // tau = L / R = X / (2 * pi * f * R)
  const tauSec = netXr / (2 * Math.PI * frequencyHz);
  const tauMs = tauSec * 1000;

  // Joule Integral (I^2 * t) in A^2·s and kA^2·s
  const i2t = Math.pow(ithThermalA, 2) * faultDurationSec;

  // Check Breaker Icu Adequacy
  const ikInitialRmskA = ikInitialRmsA / 1000;
  const breakerCheck = checkBreakerIcu(ikInitialRmskA, breakerIcuKa);

  return {
    gridMvaSc,
    xrRatio,
    faultLocation,
    locationLabel,
    locFactor,
    faultType,
    faultTypeLabel,
    faultTypeDesc,
    seqNetworkDesc,
    baseVoltageKv,
    cFactor,
    vPhaseV,
    breakerIcuKa,
    breakerCheck,
    
    // Key Thevenin Impedance & Calculation Values
    zTh: Number(zTheveninAtFault.toFixed(4)),
    zThevenin: Number(zTheveninAtFault.toFixed(4)),
    rTh: Number(r1.toFixed(4)),
    xTh: Number(x1.toFixed(4)),

    // Key Results
    ikInitialRmsA: Number(ikInitialRmsA.toFixed(1)),
    ikInitialRmskA: Number(ikInitialRmskA.toFixed(3)),
    ipPeakA: Number(ipPeakA.toFixed(1)),
    ipPeakkA: Number((ipPeakA / 1000).toFixed(3)),
    ithThermalA: Number(ithThermalA.toFixed(1)),
    ithThermalkA: Number((ithThermalA / 1000).toFixed(3)),
    ibBreakingA: Number(ibBreakingA.toFixed(1)),
    ibBreakingkA: Number((ibBreakingA / 1000).toFixed(3)),
    skMva: Number(skMva.toFixed(2)),

    // Physics Factors
    netXr: Number(netXr.toFixed(2)),
    kappa: Number(kappa.toFixed(3)),
    mFactor: Number(m.toFixed(3)),
    nFactor: Number(n.toFixed(3)),
    tauSec: Number(tauSec.toFixed(5)),
    tauMs: Number(tauMs.toFixed(2)),
    faultDurationSec,
    i2tKA2s: Number((i2t / 1e6).toFixed(3)),

    // Symmetrical Component Currents
    i1A: Number(i1A.toFixed(1)),
    i1kA: Number((i1A / 1000).toFixed(3)),
    i2A: Number(i2A.toFixed(1)),
    i2kA: Number((i2A / 1000).toFixed(3)),
    i0A: Number(i0A.toFixed(1)),
    i0kA: Number((i0A / 1000).toFixed(3)),

    // Impedances (Ohms)
    z1Mag: Number(z1Mag.toFixed(4)),
    r1: Number(r1.toFixed(4)),
    x1: Number(x1.toFixed(4)),
    z2Mag: Number(z2Mag.toFixed(4)),
    r2: Number(r2.toFixed(4)),
    x2: Number(x2.toFixed(4)),
    z0Mag: Number(z0Mag.toFixed(4)),
    r0: Number(r0.toFixed(4)),
    x0: Number(x0.toFixed(4)),

    // Substation / Grid & Line Breakdown
    zGridMag: Number(zGridMag.toFixed(4)),
    rGrid1: Number(rGrid1.toFixed(4)),
    xGrid1: Number(xGrid1.toFixed(4)),
    rLine1: Number(rLine1.toFixed(4)),
    xLine1: Number(xLine1.toFixed(4)),
    lineLengthKm,
    effectiveLineKm
  };
}

/**
 * Generates instantaneous time-domain waveform data points for short circuit current
 * i(t) = sqrt(2) * Ik'' * [ sin(omega*t + alpha - phi) - sin(alpha - phi) * exp(-t/tau) ]
 */
export function generateFaultWaveform({
  ikInitialRmskA = 10,
  netXr = 10,
  cycles = 6,
  frequencyHz = 50,
  alphaDeg = 0 // Fault inception angle (0 deg gives maximum DC offset)
}) {
  const omega = 2 * Math.PI * frequencyHz;
  const phiRad = Math.atan(netXr);
  const alphaRad = (alphaDeg * Math.PI) / 180;
  const tauSec = netXr / omega;
  const peakAc = Math.SQRT2 * ikInitialRmskA;

  const totalTimeSec = cycles / frequencyHz; // e.g. 6 cycles at 50Hz = 0.12s
  const numPoints = 180;
  const dt = totalTimeSec / numPoints;

  const points = [];
  for (let i = 0; i <= numPoints; i++) {
    const t = i * dt;
    const tMs = t * 1000;
    
    // AC component: sqrt(2) * Ik'' * sin(omega*t + alpha - phi)
    const iAc = peakAc * Math.sin(omega * t + alphaRad - phiRad);
    
    // Decaying DC offset: -sqrt(2) * Ik'' * sin(alpha - phi) * exp(-t/tau)
    const iDc = -peakAc * Math.sin(alphaRad - phiRad) * Math.exp(-t / tauSec);
    
    // Total instantaneous current
    const iTotal = iAc + iDc;

    points.push({
      tMs: Number(tMs.toFixed(2)),
      iTotal: Number(iTotal.toFixed(2)),
      iAc: Number(iAc.toFixed(2)),
      iDc: Number(iDc.toFixed(2)),
      upperEnvelope: Number((Math.abs(iDc) + peakAc).toFixed(2)),
      lowerEnvelope: Number((-Math.abs(iDc) - peakAc).toFixed(2))
    });
  }

  return points;
}
