/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * 2-Bus and 3-Bus Analytical & Iterative AC Load Flow Physics Engine
 * Powered by mathjs for complex number arithmetic.
 * 
 * Core Formulas:
 *  - Line Impedance: Z = R + jX, Y = 1/Z
 *  - Line Current:   I = (V1 - V2) / Z
 *  - Load Power:     S2 = V2 * conj(I)  [P2 + jQ2]
 *  - Voltage Drop:   Vd = I * Z (I*R drop & I*X drop)
 *  - 1-Iteration:    V2_new = V1 - I * Z (or V1 - conj(S2/V2)*Z)
 *  - Capacitor Q:    Q_cap = V^2 * B_c (Supplies Q locally to boost voltage & reduce I*R drop)
 *  - EN 50160 Check: Voltage within ±10% (0.90 - 1.10 pu)
 *  - P-V Curve:      As P increases, V drops to nose point (P_max)
 */

import * as math from 'mathjs';

export const BUS_TYPES = {
  SLACK: 'SLACK',
  PV: 'PV',
  PQ: 'PQ'
};

/**
 * EN 50160 European Power Quality Standard Voltage Compliance
 * Standard requires: 95% of 10-min mean rms values within Un ± 10% (0.90 to 1.10 pu)
 * Utility normal planning range: ± 5% (0.95 to 1.05 pu)
 */
export function checkEN50160(voltagePu) {
  const v = Number(voltagePu);
  const isCompliant = v >= 0.90 && v <= 1.10;
  const isOptimal = v >= 0.95 && v <= 1.05;
  const devPercent = (v - 1.0) * 100;

  let status = 'EN 50160 Compliant (±10%)';
  let badgeColor = 'bg-emerald-950/80 border-emerald-500 text-emerald-300';
  let severity = 'success';

  if (!isCompliant) {
    status = v < 0.90 ? 'EN 50160 VIOLATION: Undervoltage (< 0.90 pu)' : 'EN 50160 VIOLATION: Overvoltage (> 1.10 pu)';
    badgeColor = 'bg-red-950/90 border-red-500 text-red-300 animate-pulse';
    severity = 'error';
  } else if (!isOptimal) {
    status = v < 0.95 ? 'EN 50160 OK (Warning: < 0.95 pu)' : 'EN 50160 OK (Warning: > 1.05 pu)';
    badgeColor = 'bg-amber-950/80 border-amber-500 text-amber-300';
    severity = 'warning';
  }

  return {
    voltagePu: v,
    devPercent,
    isCompliant,
    isOptimal,
    status,
    badgeColor,
    severity,
    minLimitPu: 0.90,
    maxLimitPu: 1.10
  };
}

/**
 * Helper to format complex numbers into polar form { mag, angleDeg, string }
 */
export function formatPolar(c) {
  const comp = typeof c === 'number' ? math.complex(c, 0) : c;
  const mag = math.abs(comp);
  const angleRad = math.arg(comp);
  const angleDeg = (angleRad * 180) / Math.PI;
  return {
    re: comp.re,
    im: comp.im,
    mag,
    angleRad,
    angleDeg,
    strRect: `${comp.re.toFixed(4)} ${comp.im >= 0 ? '+' : '-'} j${Math.abs(comp.im).toFixed(4)}`,
    strPolar: `${mag.toFixed(4)} ∠ ${angleDeg.toFixed(2)}°`
  };
}

/**
 * 1-Iteration Teaching Load Flow (Pedagogical Mode)
 * Solves exactly 1 step to clearly demonstrate:
 *  1. I = (V1 - V2) / Z
 *  2. S2 = V2 * conj(I)
 *  3. Vd = I * Z
 *  4. V2_new = V1 - I_load * Z
 *  5. Mismatches: ΔP, ΔQ, and ΔV
 */
export function calculate1IterationTeaching({
  v1Mag = 1.0,
  v1AngleDeg = 0.0,
  v2InitMag = 1.0,
  v2InitAngleDeg = 0.0,
  r = 0.05,
  x = 0.15,
  pLoad = 0.25,      // per-unit (e.g. 25 MW / 100 MVA)
  qLoad = 0.12,      // per-unit (e.g. 12 Mvar / 100 MVA)
  sBaseMva = 100,
  vBaseKv = 115,
  qCapMvar = 0       // Local shunt capacitor compensation
}) {
  const v1AngleRad = (v1AngleDeg * Math.PI) / 180;
  const v2AngleRad = (v2InitAngleDeg * Math.PI) / 180;

  // Net reactive demand at bus = Q_load - Q_cap
  const qCapPu = qCapMvar / sBaseMva;
  const qNetPu = qLoad - qCapPu;

  // 1. Define Complex Quantities using mathjs
  const V1 = math.complex({ r: v1Mag * Math.cos(v1AngleRad), i: v1Mag * Math.sin(v1AngleRad) });
  const V2 = math.complex({ r: v2InitMag * Math.cos(v2AngleRad), i: v2InitMag * Math.sin(v2AngleRad) });
  const Z = math.complex(Math.max(0.0001, r), Math.max(0.0001, x));
  const S2_spec = math.complex(pLoad, qNetPu);

  // 2. Line Current: I = (V1 - V2) / Z
  const deltaV = math.subtract(V1, V2);
  const I_line = math.divide(deltaV, Z);

  // 3. Calculated Complex Power at Bus 2: S2 = V2 * conj(I)
  const I_conj = math.conj(I_line);
  const S2_calc = math.multiply(V2, I_conj);

  // 4. Voltage Drop: Vd = I * Z
  const Vd = math.multiply(I_line, Z);

  // 5. Load Current Demand from Scheduled S2:
  //    I_load = conj(S2_spec / V2)
  const S2_div_V2 = math.divide(S2_spec, V2);
  const I_load = math.conj(S2_div_V2);
  const Vd_load = math.multiply(I_load, Z);

  // 6. Updated Bus 2 Voltage: V2_new = V1 - I_load * Z
  const V2_new = math.subtract(V1, Vd_load);

  // 7. Active, Reactive & Voltage Mismatches
  const deltaP = pLoad - S2_calc.re;
  const deltaQ = qNetPu - S2_calc.im;
  const deltaS_mag = Math.sqrt(deltaP * deltaP + deltaQ * deltaQ);
  const deltaV_diff = math.subtract(V2_new, V2);
  const deltaV_mag = math.abs(deltaV_diff);

  // 8. Power Losses in Line: S_loss = I * conj(I) * Z = |I|^2 * Z
  const Imag = math.abs(I_line);
  const Ploss = Imag * Imag * r;
  const Qloss = Imag * Imag * x;

  // Base current for unit conversions (A)
  const IbaseA = (sBaseMva * 1000) / (Math.sqrt(3) * vBaseKv);

  return {
    // Input Phasors
    V1: formatPolar(V1),
    V2_initial: formatPolar(V2),
    Z: formatPolar(Z),
    S2_spec: {
      pPu: pLoad,
      qPu: qNetPu,
      pMw: pLoad * sBaseMva,
      qMvar: qNetPu * sBaseMva,
      sMva: Math.hypot(pLoad, qNetPu) * sBaseMva
    },

    // Step 1: I = (V1 - V2) / Z
    I_line: {
      ...formatPolar(I_line),
      currentA: Imag * IbaseA
    },

    // Step 2: S2 = V2 * conj(I)
    S2_calc: {
      ...formatPolar(S2_calc),
      pPu: S2_calc.re,
      qPu: S2_calc.im,
      pMw: S2_calc.re * sBaseMva,
      qMvar: S2_calc.im * sBaseMva
    },

    // Step 3: Vd = I * Z
    Vd: formatPolar(Vd),

    // Step 4: Load current & V2_new = V1 - I*Z
    I_load: formatPolar(I_load),
    Vd_load: formatPolar(Vd_load),
    V2_new: formatPolar(V2_new),

    // Step 5: Mismatches
    mismatch: {
      deltaP_pu: deltaP,
      deltaP_mw: deltaP * sBaseMva,
      deltaQ_pu: deltaQ,
      deltaQ_mvar: deltaQ * sBaseMva,
      deltaS_mag_pu: deltaS_mag,
      deltaV_mag_pu: deltaV_mag,
      isConverged: deltaS_mag < 0.001 && deltaV_mag < 0.001
    },

    // Losses
    losses: {
      pLossPu: Ploss,
      pLossMw: Ploss * sBaseMva,
      qLossPu: Qloss,
      qLossMvar: Qloss * sBaseMva
    },

    // Teaching Insights
    qCapMvar,
    qCapPu,
    en50160: checkEN50160(math.abs(V2_new))
  };
}

/**
 * Exact Analytical 2-Bus Power Flow (Quadratic Root Solver) with Capacitor Compensation
 */
export function solve2BusAnalytical({
  sourceVoltagePu = 1.0,
  sBaseMva = 100,
  baseVoltageKv = 115,
  rPu = 0.05,
  xPu = 0.15,
  lengthKm = 25,
  lineRatingMva = 50,
  loadActiveMw = 25,
  loadReactiveMvar = 12,
  qCapMvar = 0 // Local capacitor injection at Bus 2
}) {
  const V1 = Math.max(0.5, Math.min(1.5, Number(sourceVoltagePu)));
  const PLoadMw = Math.max(0, Math.min(100, Number(loadActiveMw)));
  const RawQLoadMvar = Math.max(-50, Math.min(60, Number(loadReactiveMvar)));
  const QCapMvar = Math.max(0, Math.min(50, Number(qCapMvar) || 0));
  const QLoadMvar = RawQLoadMvar - QCapMvar; // Net reactive demand after local capacitor

  const Sbase = Number(sBaseMva) || 100;
  const Vbase = Number(baseVoltageKv) || 115;
  const ratingMva = Number(lineRatingMva) || 50;

  const R = Math.max(0.0001, Number(rPu));
  const X = Math.max(0.0001, Number(xPu));
  const Z_comp = math.complex(R, X);
  const Zmag = math.abs(Z_comp);
  const Zmag2 = Zmag * Zmag;

  const pL = PLoadMw / Sbase;
  const qL = QLoadMvar / Sbase;
  const sL2 = pL * pL + qL * qL;

  // Quadratic equation for V2^2:
  // u^2 + [2(pL*R + qL*X) - V1^2] * u + sL^2 * Zmag^2 = 0
  const bCoeff = 2 * (pL * R + qL * X) - V1 * V1;
  const cCoeff = sL2 * Zmag2;
  const discriminant = bCoeff * bCoeff - 4 * cCoeff;

  let isFeasible = true;
  let V2 = 1.0;
  let delta2Rad = 0;
  let delta2Deg = 0;

  if (discriminant >= 0) {
    const u = (-bCoeff + Math.sqrt(discriminant)) / 2;
    if (u > 0) {
      V2 = Math.sqrt(u);
      const re = (V2 * V2 + pL * R + qL * X) / (V1 * V2);
      const im = (pL * X - qL * R) / (V1 * V2);
      delta2Rad = -Math.atan2(im, re);
      delta2Deg = (delta2Rad * 180) / Math.PI;
    } else {
      isFeasible = false;
      V2 = 0.5;
    }
  } else {
    isFeasible = false;
    V2 = Math.sqrt(Math.max(0.1, -bCoeff / 2));
    delta2Rad = -Math.PI / 4;
    delta2Deg = -45;
  }

  // Complex Voltages & Currents using mathjs
  const V1_c = math.complex(V1, 0);
  const V2_c = math.complex(V2 * Math.cos(delta2Rad), V2 * Math.sin(delta2Rad));
  const I_line_c = math.divide(math.subtract(V1_c, V2_c), Z_comp);
  const ImagPu = math.abs(I_line_c);
  const IbaseA = (Sbase * 1000) / (Math.sqrt(3) * Vbase);
  const ImagA = ImagPu * IbaseA;

  // Line Power Losses
  const PlossPu = ImagPu * ImagPu * R;
  const QlossPu = ImagPu * ImagPu * X;
  const PlossMw = PlossPu * Sbase;
  const QlossMvar = QlossPu * Sbase;

  // Sending End Generation S1 = V1 * conj(I)
  const S1_c = math.multiply(V1_c, math.conj(I_line_c));
  const P1Mw = S1_c.re * Sbase;
  const Q1Mvar = S1_c.im * Sbase;
  const S1Mva = math.abs(S1_c) * Sbase;

  // Line loading %
  const SlineMva = Math.max(S1Mva, Math.hypot(PLoadMw, QLoadMvar));
  const lineLoadingPercent = (SlineMva / ratingMva) * 100;

  // Apparent Load & Power Factor
  const SloadMva = Math.hypot(PLoadMw, RawQLoadMvar);
  const powerFactor = SloadMva > 0 ? PLoadMw / SloadMva : 1.0;
  const pfType = RawQLoadMvar > 0.05 ? 'Lagging (Inductive)' : RawQLoadMvar < -0.05 ? 'Leading (Capacitive)' : 'Unity';

  // Compensated Power Factor at Bus 2
  const SnetMva = Math.hypot(PLoadMw, QLoadMvar);
  const netPowerFactor = SnetMva > 0 ? PLoadMw / SnetMva : 1.0;

  const isV2InLimits = V2 >= 0.95 && V2 <= 1.05;
  const isV1InLimits = V1 >= 0.95 && V1 <= 1.05;
  const voltageDropPercent = ((V1 - V2) / V1) * 100;

  // EN 50160 Check (±10%: 0.90 to 1.10 pu)
  const en50160 = checkEN50160(V2);

  const getVoltageColor = (v) => {
    if (v >= 0.95 && v <= 1.05) return 'text-emerald-400 border-emerald-500 bg-emerald-950/60';
    if (v >= 0.90 && v <= 1.10) return 'text-amber-400 border-amber-500 bg-amber-950/60';
    return 'text-red-400 border-red-500 bg-red-950/70 animate-pulse';
  };

  return {
    isFeasible,
    topology: '2-BUS',
    V1,
    V1Kv: V1 * Vbase,
    delta1Deg: 0,
    P1Mw,
    Q1Mvar,
    S1Mva,
    isV1InLimits,
    v1ColorClass: getVoltageColor(V1),

    V2,
    V2Kv: V2 * Vbase,
    delta2Deg,
    delta2Rad,
    isV2InLimits,
    v2ColorClass: getVoltageColor(V2),
    voltageDropPercent,
    en50160,

    R,
    X,
    Zmag,
    ZangleDeg: (Math.atan2(X, R) * 180) / Math.PI,
    lengthKm,
    lineRatingMva: ratingMva,
    ImagPu,
    ImagA,
    PlossMw,
    QlossMvar,
    PlossPercent: PLoadMw > 0 ? (PlossMw / PLoadMw) * 100 : 0,
    SlineMva,
    lineLoadingPercent,
    isLineOverloaded: lineLoadingPercent > 100,

    PLoadMw,
    RawQLoadMvar,
    QLoadMvar,
    QCapMvar,
    SloadMva,
    SnetMva,
    powerFactor,
    netPowerFactor,
    pfType,
    Sbase,
    Vbase
  };
}

/**
 * Multi-Bus Gauss-Seidel / Newton Load Flow for 3-Bus Ring/Radial Network
 * Bus 1: Slack (Generator Source)
 * Bus 2: Load / Industrial Center (PQ)
 * Bus 3: Secondary Substation / Solar/Wind Farm or Load (PQ or PV)
 */
export function solve3BusLoadFlow({
  sourceVoltagePu = 1.0,
  sBaseMva = 100,
  baseVoltageKv = 115,
  // Line 1-2
  r12 = 0.04,
  x12 = 0.12,
  lineRating12 = 50,
  // Line 2-3
  r23 = 0.03,
  x23 = 0.10,
  lineRating23 = 40,
  // Line 1-3 (Ring tie or open)
  hasRingTie = true,
  r13 = 0.05,
  x13 = 0.15,
  lineRating13 = 40,
  // Bus 2 Load & Cap
  load2Mw = 20,
  load2Mvar = 10,
  qCap2Mvar = 0,
  // Bus 3 Load & Cap
  load3Mw = 15,
  load3Mvar = 8,
  qCap3Mvar = 0
}) {
  const Sbase = Number(sBaseMva) || 100;
  const Vbase = Number(baseVoltageKv) || 115;

  // Build Y-Bus Admittance Matrix
  // Line admittances
  const y12 = math.divide(1, math.complex(Math.max(0.001, r12), Math.max(0.001, x12)));
  const y23 = math.divide(1, math.complex(Math.max(0.001, r23), Math.max(0.001, x23)));
  const y13 = hasRingTie ? math.divide(1, math.complex(Math.max(0.001, r13), Math.max(0.001, x13))) : math.complex(0, 0);

  // Y-Bus Elements
  const Y11 = math.add(y12, y13);
  const Y12 = math.multiply(-1, y12);
  const Y13 = math.multiply(-1, y13);

  const Y21 = math.multiply(-1, y12);
  const Y22 = math.add(y12, y23);
  const Y23 = math.multiply(-1, y23);

  const Y31 = math.multiply(-1, y13);
  const Y32 = math.multiply(-1, y23);
  const Y33 = math.add(y23, y13);

  // Scheduled Scheduled Bus Injections (Generation - Load)
  const netP2 = -load2Mw / Sbase;
  const netQ2 = -(load2Mvar - qCap2Mvar) / Sbase;
  const S2_spec = math.complex(netP2, netQ2);

  const netP3 = -load3Mw / Sbase;
  const netQ3 = -(load3Mvar - qCap3Mvar) / Sbase;
  const S3_spec = math.complex(netP3, netQ3);

  // Initial Voltages
  const V1 = math.complex(sourceVoltagePu, 0);
  let V2 = math.complex(1.0, 0);
  let V3 = math.complex(1.0, 0);

  const maxIter = 100;
  const tol = 1e-5;
  let iter = 0;
  let maxMismatch = 1.0;

  // Gauss-Seidel Iterative Solver
  while (iter < maxIter && maxMismatch > tol) {
    // Bus 2 update
    const sumY2 = math.add(math.multiply(Y21, V1), math.multiply(Y23, V3));
    const term2 = math.divide(math.conj(S2_spec), math.conj(V2));
    const V2_new = math.divide(math.subtract(term2, sumY2), Y22);

    // Bus 3 update
    const sumY3 = math.add(math.multiply(Y31, V1), math.multiply(Y32, V2_new));
    const term3 = math.divide(math.conj(S3_spec), math.conj(V3));
    const V3_new = math.divide(math.subtract(term3, sumY3), Y33);

    const diff2 = math.abs(math.subtract(V2_new, V2));
    const diff3 = math.abs(math.subtract(V3_new, V3));
    maxMismatch = Math.max(diff2, diff3);

    V2 = V2_new;
    V3 = V3_new;
    iter++;
  }

  const v1Mag = math.abs(V1);
  const v2Mag = math.abs(V2);
  const v3Mag = math.abs(V3);
  const delta2Deg = (math.arg(V2) * 180) / Math.PI;
  const delta3Deg = (math.arg(V3) * 180) / Math.PI;

  // Line Currents & Power Flows
  const I12 = math.multiply(y12, math.subtract(V1, V2));
  const I23 = math.multiply(y23, math.subtract(V2, V3));
  const I13 = hasRingTie ? math.multiply(y13, math.subtract(V1, V3)) : math.complex(0, 0);

  const IbaseA = (Sbase * 1000) / (Math.sqrt(3) * Vbase);

  const S12 = math.multiply(V1, math.conj(I12));
  const S21 = math.multiply(V2, math.conj(math.multiply(-1, I12)));
  const loss12_Mw = (S12.re + S21.re) * Sbase;

  const S23 = math.multiply(V2, math.conj(I23));
  const S32 = math.multiply(V3, math.conj(math.multiply(-1, I23)));
  const loss23_Mw = (S23.re + S32.re) * Sbase;

  const S13 = hasRingTie ? math.multiply(V1, math.conj(I13)) : math.complex(0, 0);
  const S31 = hasRingTie ? math.multiply(V3, math.conj(math.multiply(-1, I13))) : math.complex(0, 0);
  const loss13_Mw = hasRingTie ? (S13.re + S31.re) * Sbase : 0;

  // Total Losses & Slack Generation
  const totalPlossMw = loss12_Mw + loss23_Mw + loss13_Mw;
  const totalGenP = (load2Mw + load3Mw) + totalPlossMw;

  // Line Loadings %
  const loading12 = (math.abs(S12) * Sbase / lineRating12) * 100;
  const loading23 = (math.abs(S23) * Sbase / lineRating23) * 100;
  const loading13 = hasRingTie ? (math.abs(S13) * Sbase / lineRating13) * 100 : 0;

  const en50160_b2 = checkEN50160(v2Mag);
  const en50160_b3 = checkEN50160(v3Mag);

  const getVoltageColor = (v) => {
    if (v >= 0.95 && v <= 1.05) return 'text-emerald-400 border-emerald-500 bg-emerald-950/60';
    if (v >= 0.90 && v <= 1.10) return 'text-amber-400 border-amber-500 bg-amber-950/60';
    return 'text-red-400 border-red-500 bg-red-950/70 animate-pulse';
  };

  return {
    isFeasible: iter < maxIter,
    iterations: iter,
    topology: '3-BUS',
    hasRingTie,

    // Bus 1 (Slack)
    V1: v1Mag,
    V1Kv: v1Mag * Vbase,
    delta1Deg: 0,
    P1Mw: totalGenP,
    v1ColorClass: getVoltageColor(v1Mag),

    // Bus 2 (PQ)
    V2: v2Mag,
    V2Kv: v2Mag * Vbase,
    delta2Deg,
    delta2Rad: math.arg(V2),
    v2ColorClass: getVoltageColor(v2Mag),
    voltageDrop2Percent: ((v1Mag - v2Mag) / v1Mag) * 100,
    en50160_b2,
    load2Mw,
    load2Mvar,
    qCap2Mvar,

    // Bus 3 (PQ)
    V3: v3Mag,
    V3Kv: v3Mag * Vbase,
    delta3Deg,
    delta3Rad: math.arg(V3),
    v3ColorClass: getVoltageColor(v3Mag),
    voltageDrop3Percent: ((v1Mag - v3Mag) / v1Mag) * 100,
    en50160_b3,
    load3Mw,
    load3Mvar,
    qCap3Mvar,

    // Line 1-2
    line12: {
      I_A: math.abs(I12) * IbaseA,
      P_flowMw: S12.re * Sbase,
      Q_flowMvar: S12.im * Sbase,
      PlossMw: Math.max(0, loss12_Mw),
      loadingPercent: loading12,
      isOverloaded: loading12 > 100
    },

    // Line 2-3
    line23: {
      I_A: math.abs(I23) * IbaseA,
      P_flowMw: S23.re * Sbase,
      Q_flowMvar: S23.im * Sbase,
      PlossMw: Math.max(0, loss23_Mw),
      loadingPercent: loading23,
      isOverloaded: loading23 > 100
    },

    // Line 1-3
    line13: {
      active: hasRingTie,
      I_A: math.abs(I13) * IbaseA,
      P_flowMw: S13.re * Sbase,
      Q_flowMvar: S13.im * Sbase,
      PlossMw: Math.max(0, loss13_Mw),
      loadingPercent: loading13,
      isOverloaded: loading13 > 100
    },

    totalPlossMw,
    Sbase,
    Vbase
  };
}

/**
 * Universal Load Flow Solver Facade
 */
export function solve2BusLoadFlow(params) {
  return solve2BusAnalytical(params);
}

/**
 * Generates P-V Nose Curve points (V2 drops as P increases live)
 */
export function generatePvNoseCurve({
  sourceVoltagePu = 1.0,
  sBaseMva = 100,
  rPu = 0.05,
  xPu = 0.15,
  powerFactor = 0.9,
  maxP = 80,
  steps = 80
}) {
  const points = [];
  const V1 = sourceVoltagePu;
  const R = Math.max(0.0001, rPu);
  const X = Math.max(0.0001, xPu);
  const Z2 = R * R + X * X;
  const pf = Math.max(0.1, Math.min(1.0, powerFactor));
  const tanPhi = Math.tan(Math.acos(pf));

  const stepSize = Math.max(0.5, maxP / steps);
  let pMaxFound = null;

  for (let pMw = 0; pMw <= maxP; pMw += stepSize) {
    const pL = pMw / sBaseMva;
    const qL = pL * tanPhi;
    const sL2 = pL * pL + qL * qL;

    const b = 2 * (pL * R + qL * X) - V1 * V1;
    const c = sL2 * Z2;
    const disc = b * b - 4 * c;

    if (disc >= 0) {
      const uHigh = (-b + Math.sqrt(disc)) / 2;
      const uLow = (-b - Math.sqrt(disc)) / 2;
      const vHigh = uHigh > 0 ? Math.sqrt(uHigh) : null;
      const vLow = uLow > 0 ? Math.sqrt(uLow) : null;

      points.push({
        pMw: Number(pMw.toFixed(1)),
        vHigh: vHigh ? Number(vHigh.toFixed(4)) : null,
        vLow: vLow ? Number(vLow.toFixed(4)) : null,
        isCollapsing: disc < 0.01
      });

      pMaxFound = pMw;
    } else {
      break;
    }
  }

  return {
    points,
    pMaxMw: pMaxFound || maxP
  };
}

export const LOADFLOW_PRESETS = [
  {
    id: 'normal',
    name: 'Normal Operation (Balanced Load)',
    params: {
      sourceVoltagePu: 1.0,
      gridMva: 1000,
      sBaseMva: 100,
      baseVoltageKv: 115,
      rPu: 0.05,
      xPu: 0.15,
      lengthKm: 25,
      lineRatingMva: 50,
      loadActiveMw: 25,
      loadReactiveMvar: 12,
      qCapMvar: 0
    }
  },
  {
    id: 'heavy_inductive',
    name: 'Heavy Inductive Load (Low PF, High V Drop)',
    params: {
      sourceVoltagePu: 1.0,
      gridMva: 1000,
      sBaseMva: 100,
      baseVoltageKv: 115,
      rPu: 0.06,
      xPu: 0.20,
      lengthKm: 40,
      lineRatingMva: 50,
      loadActiveMw: 35,
      loadReactiveMvar: 25,
      qCapMvar: 0
    }
  },
  {
    id: 'compensated',
    name: 'Capacitor Compensated (Supplying Q Locally)',
    params: {
      sourceVoltagePu: 1.0,
      gridMva: 1000,
      sBaseMva: 100,
      baseVoltageKv: 115,
      rPu: 0.06,
      xPu: 0.20,
      lengthKm: 40,
      lineRatingMva: 50,
      loadActiveMw: 35,
      loadReactiveMvar: 25,
      qCapMvar: 20
    }
  },
  {
    id: 'weak_grid',
    name: 'Long Line / Weak Grid (EN 50160 Risk)',
    params: {
      sourceVoltagePu: 0.98,
      gridMva: 500,
      sBaseMva: 100,
      baseVoltageKv: 115,
      rPu: 0.12,
      xPu: 0.35,
      lengthKm: 65,
      lineRatingMva: 40,
      loadActiveMw: 28,
      loadReactiveMvar: 18,
      qCapMvar: 0
    }
  }
];

