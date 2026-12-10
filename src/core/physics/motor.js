/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * 3-Phase Squirrel-Cage Induction Motor RK4 ODE & Protection Engine
 * Standards: IEC 60034-1, IEC 60947-2, IEC 60947-4-1, IEC 60364-5-52, IEEE 242
 *
 * Single Source of Truth for:
 * - Steinmetz equivalent-circuit parameters (Rs, Xs, Rr', Xr', Xm, J_total)
 * - 4th-order Runge-Kutta (RK4, dt = 5ms) electromechanical & thermal integration
 * - Vector impedance voltage dip coupling (Transformer Zk% + Cable R/X)
 * - 60ms open-transition Star-Delta dead-time & re-closing transient spike
 * - Standards-enforced MCB (<= 63A) / MCCB (> 63A) magnetic trip & OLR Class 10A/10/20/30 I²t trip
 */

export const START_METHODS = {
  DOL: {
    id: 'dol',
    name: 'Direct-On-Line (DOL)',
    shortName: 'DOL',
    desc: 'Full line voltage across delta-connected stator at t=0. Maximum starting torque, 6–7× FLC LRC, highest voltage dip.',
    steps: 1,
    color: 'from-amber-600 to-rose-700',
    badgeColor: 'text-rose-400 bg-rose-950/80 border-rose-800'
  },
  STAR_DELTA: {
    id: 'star_delta',
    name: 'Star-Delta (Y-Δ)',
    shortName: 'Star-Delta',
    desc: 'Starts in Star (230V/coil, 1/3 I_DOL & 1/3 T_DOL). Open-transitions (60ms dead time) to Delta at 80% speed or timer.',
    steps: 2,
    color: 'from-blue-600 to-cyan-700',
    badgeColor: 'text-cyan-400 bg-cyan-950/80 border-cyan-800'
  },
  SOFT_STARTER: {
    id: 'soft_starter',
    name: 'Soft Starter (SCR Ramp)',
    shortName: 'Soft Starter',
    desc: 'Antiparallel SCR thyristors ramp stator voltage (35%→100% V) with active current limit and bypass contactor.',
    steps: 1,
    color: 'from-emerald-600 to-teal-700',
    badgeColor: 'text-emerald-400 bg-emerald-950/80 border-emerald-800'
  },
  VFD: {
    id: 'vfd',
    name: 'Variable Frequency Drive (VFD)',
    shortName: 'VFD / Inverter',
    desc: 'Constant V/f scalar ramp (0→50/60 Hz). Current capped at 1.1–1.4× FLC with high starting torque and <1% bus dip.',
    steps: 1,
    color: 'from-purple-600 to-indigo-700',
    badgeColor: 'text-purple-400 bg-purple-950/80 border-purple-800'
  }
};

export const LOAD_PROFILES = {
  unloaded: {
    id: 'unloaded',
    label: 'Unloaded (10%)',
    shortLabel: 'Unloaded',
    defaultPercent: 10,
    inertiaMultiplier: 1.2
  },
  pump_fan: {
    id: 'pump_fan',
    label: 'Pump / Fan (Quadratic)',
    shortLabel: 'Pump/Fan',
    defaultPercent: 85,
    inertiaMultiplier: 2.2
  },
  constant_torque: {
    id: 'constant_torque',
    label: 'Conveyor / Comp (100%)',
    shortLabel: 'Const Torque',
    defaultPercent: 100,
    inertiaMultiplier: 2.0
  },
  heavy_overload: {
    id: 'heavy_overload',
    label: 'Heavy Stall Load (140%)',
    shortLabel: 'Heavy 140%',
    defaultPercent: 140,
    inertiaMultiplier: 3.5
  }
};

export const OLR_CLASSES = {
  '10A': { id: '10A', label: 'Class 10A', maxTripAt7_2xSec: 10.0, coldTripAt6xSec: 6.5 },
  '10': { id: '10', label: 'Class 10', maxTripAt7_2xSec: 10.0, coldTripAt6xSec: 8.5 },
  '20': { id: '20', label: 'Class 20', maxTripAt7_2xSec: 20.0, coldTripAt6xSec: 16.0 },
  '30': { id: '30', label: 'Class 30', maxTripAt7_2xSec: 30.0, coldTripAt6xSec: 24.0 }
};

/**
 * Standard Copper XLPE Cable Ampacity & Impedance (IEC 60364-5-52, 30°C tray/conduit)
 */
export const STANDARD_CABLES = [
  { sizeMm2: 4, izA: 36, rPerKm: 4.61, xPerKm: 0.105 },
  { sizeMm2: 6, izA: 47, rPerKm: 3.08, xPerKm: 0.098 },
  { sizeMm2: 10, izA: 65, rPerKm: 1.83, xPerKm: 0.091 },
  { sizeMm2: 16, izA: 85, rPerKm: 1.15, xPerKm: 0.086 },
  { sizeMm2: 25, izA: 112, rPerKm: 0.727, xPerKm: 0.082 },
  { sizeMm2: 35, izA: 138, rPerKm: 0.524, xPerKm: 0.079 },
  { sizeMm2: 50, izA: 168, rPerKm: 0.387, xPerKm: 0.077 },
  { sizeMm2: 70, izA: 213, rPerKm: 0.268, xPerKm: 0.075 },
  { sizeMm2: 95, izA: 258, rPerKm: 0.193, xPerKm: 0.073 },
  { sizeMm2: 120, izA: 299, rPerKm: 0.153, xPerKm: 0.072 },
  { sizeMm2: 150, izA: 344, rPerKm: 0.124, xPerKm: 0.071 },
  { sizeMm2: 185, izA: 392, rPerKm: 0.099, xPerKm: 0.070 },
  { sizeMm2: 240, izA: 461, rPerKm: 0.075, xPerKm: 0.069 },
  { sizeMm2: 300, izA: 530, rPerKm: 0.060, xPerKm: 0.068 },
  { sizeMm2: 400, izA: 620, rPerKm: 0.047, xPerKm: 0.067 }
];

export const STANDARD_BREAKER_RATINGS = [
  16, 20, 25, 32, 40, 50, 63, 80, 100, 125, 160, 200, 250, 315, 400, 500, 630
];

export const BREAKER_CURVES = {
  B: {
    id: 'B',
    name: 'B-Curve MCB',
    type: 'MCB',
    maxRatingA: 63,
    standard: 'IEC 60898-1',
    magTripMin: 3.0,
    magTripMax: 5.0,
    desc: 'Magnetic trip 3–5× In (≤63A only). Trips instantaneously on motor starting inrush.',
    color: 'text-rose-400 bg-rose-950/80 border-rose-800'
  },
  C: {
    id: 'C',
    name: 'C-Curve MCB',
    type: 'MCB',
    maxRatingA: 63,
    standard: 'IEC 60898-1',
    magTripMin: 5.0,
    magTripMax: 10.0,
    desc: 'Magnetic trip 5–10× In (≤63A only). High risk of nuisance trip on DOL asymmetrical peak.',
    color: 'text-amber-400 bg-amber-950/80 border-amber-800'
  },
  D: {
    id: 'D',
    name: 'D-Curve MCB',
    type: 'MCB',
    maxRatingA: 63,
    standard: 'IEC 60898-1',
    magTripMin: 10.0,
    magTripMax: 20.0,
    desc: 'Magnetic trip 10–20× In (≤63A). Rides through motor LRC without nuisance tripping.',
    color: 'text-emerald-400 bg-emerald-950/80 border-emerald-800'
  },
  MCCB: {
    id: 'MCCB',
    name: 'Motor MCCB / MPCB',
    type: 'MCCB',
    maxRatingA: 630,
    standard: 'IEC 60947-2',
    magTripMin: 10.0,
    magTripMax: 14.0,
    desc: 'Industrial IEC 60947-2 MCCB / MPCB (10–14× In magnetic pickup). Required above 63A.',
    color: 'text-cyan-400 bg-cyan-950/80 border-cyan-800'
  }
};

/**
 * Enforces IEC 60898-1 (MCB <= 63A) vs IEC 60947-2 (MCCB > 63A) switchgear rules.
 */
export function resolveCompliantBreakerCurve(requestedCurveId = 'D', breakerRatingA = 80) {
  if (breakerRatingA > 63) {
    return BREAKER_CURVES.MCCB;
  }
  return BREAKER_CURVES[requestedCurveId] || BREAKER_CURVES.D;
}

/**
 * Computes realistic Steinmetz Equivalent-Circuit Parameters (IEC 60034-1, 4-pole TEFC)
 */
export function calculateMotorSpecs(kw = 37, voltageV = 400, frequencyHz = 50, polePairs = 2) {
  const pKw = Math.max(5, Math.min(200, Number(kw) || 37));
  const vLine = Math.max(200, Number(voltageV) || 400);
  const fHz = frequencyHz === 60 ? 60 : 50;

  const syncRpm = (60 * fHz) / polePairs; // 1500 @ 50Hz, 1800 @ 60Hz
  const omegaSync = (2 * Math.PI * syncRpm) / 60;

  // IE3 industrial efficiency & power factor scaling
  const efficiency = 0.89 + 0.068 * (1 - Math.exp(-pKw / 40));
  const cosPhi = 0.81 + 0.08 * (1 - Math.exp(-pKw / 45));

  const fullLoadCurrentA = (pKw * 1000) / (Math.sqrt(3) * vLine * cosPhi * efficiency);

  // Realistic full-load slip: ~2.5% (7.5 kW) down to ~1.2% (160 kW) => 1462-1482 RPM @ 50Hz
  const ratedSlip = 0.026 - 0.014 * (1 - Math.exp(-pKw / 65));
  const ratedRpm = Math.round(syncRpm * (1 - ratedSlip));
  const omegaRated = (2 * Math.PI * ratedRpm) / 60;
  const ratedTorqueNm = (9550 * pKw) / ratedRpm;

  // Steinmetz Per-Phase Parameters calibrated to match Tn at ratedSlip & ~6.5x LRC at s=1
  const vPhase = vLine / Math.sqrt(3);
  const zBase = vPhase / fullLoadCurrentA;

  // Rotor resistance Rr' directly determines rated electromagnetic torque at ratedSlip:
  // T_em ≈ (3 * V_ph^2 * s_n) / (omegaSync * Rr')  => Rr' ≈ 3 * V_ph^2 * s_n / (omegaSync * T_n)
  const rrPrime = (3 * vPhase * vPhase * ratedSlip) / (omegaSync * ratedTorqueNm * 1.08);
  const rs = rrPrime * 0.85;

  // Leakage reactanceXs + Xr' sets locked-rotor current (~6.4x In) & breakdown torque (~2.3x Tn)
  const zLockedTarget = vPhase / (fullLoadCurrentA * 6.4);
  const xTotal = Math.sqrt(Math.max(0.0001, zLockedTarget * zLockedTarget - Math.pow(rs + rrPrime, 2)));
  const xs = xTotal * 0.48;
  const xrPrime = xTotal * 0.52;

  // Magnetizing reactance Xm sets no-load magnetizing current (~30% of FLC)
  const xm = zBase * 3.2;

  // Rotor moment of inertia J_motor (kg·m²) empirical industrial TEFC scaling
  const jMotor = 0.035 * Math.pow(pKw, 1.38);

  // Sub-transient L/R DC offset time constant (ms)
  const omegaElec = 2 * Math.PI * fHz;
  const tauDcSec = xTotal / (omegaElec * Math.max(0.0005, rs + rrPrime));

  // Auto-selected Cu XLPE cable >= 1.25 * FLC (IEC 60364-5-52)
  const targetCableIz = fullLoadCurrentA * 1.25;
  const recommendedCable = STANDARD_CABLES.find((c) => c.izA >= targetCableIz) || STANDARD_CABLES[STANDARD_CABLES.length - 1];

  // Auto-selected breaker >= 1.15 * FLC
  const targetBreakerA = fullLoadCurrentA * 1.15;
  const recommendedBreakerA = STANDARD_BREAKER_RATINGS.find((b) => b >= targetBreakerA) || STANDARD_BREAKER_RATINGS[STANDARD_BREAKER_RATINGS.length - 1];

  return {
    powerKw: pKw,
    voltageV: vLine,
    frequencyHz: fHz,
    polePairs,
    poles: polePairs * 2,
    syncRpm,
    omegaSync,
    ratedRpm,
    omegaRated,
    efficiency: Number(efficiency.toFixed(3)),
    efficiencyPercent: Number((efficiency * 100).toFixed(1)),
    cosPhi: Number(cosPhi.toFixed(2)),
    fullLoadCurrentA: Number(fullLoadCurrentA.toFixed(1)),
    ratedTorqueNm: Number(ratedTorqueNm.toFixed(1)),
    ratedSlip: Number(ratedSlip.toFixed(4)),
    ratedSlipPercent: Number((ratedSlip * 100).toFixed(2)),
    steinmetz: { rs, xs, rrPrime, xrPrime, xm, tauDcSec, jMotor },
    zLockedOhms: Number(zLockedTarget.toFixed(4)),
    recommendedCable,
    recommendedBreakerA
  };
}

/**
 * Evaluates Steinmetz Steady-State Equivalent Circuit at slip s, terminal voltage vLineTerm, and V/f ratio.
 */
function solveSteinmetzPoint(motor, slip, vLineTerm, freqRatio = 1.0) {
  const { rs, xs, rrPrime, xrPrime, xm } = motor.steinmetz;
  const s = Math.max(0.0015, Math.min(1.5, slip));
  const fRatio = Math.max(0.06, Math.min(1.2, freqRatio));
  const vPhase = Math.max(5, vLineTerm / Math.sqrt(3));

  const xsF = xs * fRatio;
  // IEC Design N deep-bar / double-cage rotor skin effect: higher Rr' at high slip for authentic ~1.8-2.1x Tn breakaway torque
  const rrSkin = rrPrime * (1 + 1.15 * Math.pow(Math.min(1, s), 1.35));
  const xrF = xrPrime * (1 - 0.12 * Math.pow(Math.min(1, s), 1.2)) * fRatio;
  const xmF = xm * fRatio;
  const rrOverS = rrSkin / s;

  // Parallel branch: j*Xm || (Rr'/s + j*Xr')
  const denomZ2 = rrOverS * rrOverS + xrF * xrF;
  // Admittance of rotor + magnetizing branch
  const gR = rrOverS / denomZ2;
  const bR = -xrF / denomZ2;
  const bM = -1 / xmF;
  const gTot = gR;
  const bTot = bR + bM;
  const yMag2 = gTot * gTot + bTot * bTot;

  const rEq = gTot / yMag2;
  const xEq = -bTot / yMag2;

  const rIn = rs + rEq;
  const xIn = xsF + xEq;
  const zIn = Math.sqrt(rIn * rIn + xIn * xIn);

  const iStatorA = vPhase / Math.max(0.0001, zIn);
  const cosPhi = Math.max(0.12, Math.min(0.96, rIn / Math.max(0.0001, zIn)));
  const sinPhi = Math.sqrt(Math.max(0, 1 - cosPhi * cosPhi));

  // Rotor current magnitude via current divider
  const z2Mag = Math.sqrt(denomZ2);
  const vAirGap = iStatorA * Math.sqrt(rEq * rEq + xEq * xEq);
  const iRotorA = vAirGap / Math.max(0.0001, z2Mag);

  const omegaSyncEffective = motor.omegaSync * fRatio;
  const torqueEmNm = (3 * iRotorA * iRotorA * rrOverS) / Math.max(1, omegaSyncEffective);
  const activePowerKw = (Math.sqrt(3) * vLineTerm * iStatorA * cosPhi) / 1000;

  return { iStatorA, torqueEmNm, cosPhi, sinPhi, activePowerKw };
}

/**
 * Evaluates Physical Mechanical Load Torque T_L(w)
 */
export function evaluateLoadTorque(loadProfileId, loadTorquePercent, omega, motor) {
  const ratio = Math.max(0.05, Math.min(1.8, (loadTorquePercent || 100) / 100));
  const Tn = motor.ratedTorqueNm;
  const wNorm = Math.max(0, Math.min(1.1, omega / Math.max(1, motor.omegaRated)));

  if (loadProfileId === 'unloaded') {
    return Tn * (0.05 + 0.05 * wNorm);
  }
  if (loadProfileId === 'pump_fan') {
    return Tn * ratio * (0.12 + 0.88 * wNorm * wNorm);
  }
  if (loadProfileId === 'heavy_overload') {
    return Tn * Math.max(1.35, ratio);
  }
  // constant_torque (Conveyor/Compressor with 1.15x breakaway stiction at rest)
  const stiction = wNorm < 0.04 ? 1.15 : 1.0;
  return Tn * ratio * stiction;
}

/**
 * Coupled Voltage Dip Calculation (Transformer Zk% + Feeder Cable R/X)
 */
function computeBusTerminalVoltage(vBus, iA, cosPhi, sinPhi, cable, cableLengthM, txKva, txZkPercent) {
  const zTx = (txZkPercent / 100) * ((vBus * vBus) / (Math.max(50, txKva) * 1000));
  const rTx = zTx * 0.16; // X/R ~ 6
  const xTx = zTx * 0.987;

  const km = Math.max(1, cableLengthM) / 1000;
  const rTot = rTx + cable.rPerKm * km;
  const xTot = xTx + cable.xPerKm * km;

  const dvVolts = Math.sqrt(3) * iA * (rTot * cosPhi + xTot * sinPhi);
  const dvPercent = Math.min(45, Math.max(0, (dvVolts / vBus) * 100));
  return {
    vTerm: Math.max(vBus * 0.55, vBus - dvVolts),
    dvPercent
  };
}

/**
 * Runs Full Time-Domain RK4 ODE Simulation (0 to 10.0s, dt = 5ms)
 * Single Source of Truth for curves, peak inrush, voltage dip, tripping, and current state.
 */
export function simulateMotorStarting({
  motorKw = 37,
  startMethod = 'dol',
  loadProfile = 'constant_torque',
  loadTorquePercent = 100,
  simTimeSec = 0,
  voltageV = 400,
  frequencyHz = 50,
  cableSizeMm2 = null,
  cableLengthM = 30,
  txKva = 500,
  txZkPercent = 5.0,
  breakerRatingA = null,
  mcbCurve = 'D',
  olrClass = '10',
  starDeltaTimerSec = 4.0,
  softRampSec = 5.0,
  vfdRampSec = 5.0,
  singlePhaseLoss = false
}) {
  const motor = calculateMotorSpecs(motorKw, voltageV, frequencyHz);
  const In = motor.fullLoadCurrentA;
  const Tn = motor.ratedTorqueNm;

  const profileMeta = LOAD_PROFILES[loadProfile] || LOAD_PROFILES.constant_torque;
  const olrMeta = OLR_CLASSES[olrClass] || OLR_CLASSES['10'];

  const cable = cableSizeMm2
    ? (STANDARD_CABLES.find((c) => c.sizeMm2 === Number(cableSizeMm2)) || motor.recommendedCable)
    : motor.recommendedCable;
  const breakerA = breakerRatingA ? Number(breakerRatingA) : motor.recommendedBreakerA;
  const selectedCurve = resolveCompliantBreakerCurve(mcbCurve, breakerA);

  const jTotal = motor.steinmetz.jMotor * profileMeta.inertiaMultiplier;

  const dt = 0.005; // 5 ms RK4 internal integration step
  const maxTime = 10.0;
  const steps = Math.round(maxTime / dt);
  const sampleStride = 10; // Store 200 points (every 50ms) for smooth charts

  let omega = 0;
  let thermalIntegral = 0; // 1.0 = OLR trips
  let windingTempC = 40.0; // Ambient 40°C (IEC 60034-1 Class F limit = 155°C)
  let tripped = false;
  let tripTimeSec = null;
  let tripReason = null;
  let tripType = null; // 'MAGNETIC' | 'OLR_THERMAL'

  let starDeltaPhase = 'STAR'; // 'STAR' | 'DEAD_TIME' | 'DELTA'
  let deadTimeElapsed = 0;
  let deltaSwitchTime = null;

  let peakInrushA = 0;
  let peakAsymA = 0;
  let peakTorqueNm = 0;
  let maxVoltageDipPercent = 0;
  let totalStartingDurationSec = null;

  const curvePoints = [];
  let targetSample = null;
  const clampedTargetT = Math.max(0, Math.min(maxTime, Number(simTimeSec) || 0));

  const magThresholdPeakA = breakerA * selectedCurve.magTripMin * Math.SQRT2;
  const olrTauSec = olrMeta.coldTripAt6xSec * 36; // Calibrated I^2*t integral constant
  const olrPickupA = startMethod === 'star_delta' ? +(In / Math.sqrt(3)).toFixed(1) : In;

  const evalStep = (t, w) => {
    if (tripped) {
      return {
        iRms: 0,
        iPeakAsym: 0,
        tEm: 0,
        tLoad: evaluateLoadTorque(loadProfile, loadTorquePercent, w, motor),
        cosPhi: 0,
        activeKw: 0,
        vTerm: voltageV,
        dvPct: 0,
        stage: `TRIPPED (${tripType === 'MAGNETIC' ? 'Magnetic' : 'OLR'})`,
        freqRatio: 1
      };
    }

    let vEffectiveBus = voltageV;
    let freqRatio = 1.0;
    let stage = 'Accelerating';
    let isStarDeltaDead = false;

    if (startMethod === 'star_delta') {
      if (starDeltaPhase === 'STAR') {
        vEffectiveBus = voltageV; // Solve Delta-equivalent first, then apply exact 1/3 I_line & 1/3 T_em Star scaling
        stage = 'Step 1: Star (Y • 230V/coil)';
      } else if (starDeltaPhase === 'DEAD_TIME') {
        isStarDeltaDead = true;
        stage = 'Open Transition (60ms Dead)';
      } else {
        vEffectiveBus = voltageV;
        stage = 'Step 2: Delta (Δ • 400V/coil)';
      }
    } else if (startMethod === 'soft_starter') {
      const rampFrac = Math.min(1, t / Math.max(0.5, softRampSec));
      const vRatio = 0.38 + 0.62 * rampFrac;
      vEffectiveBus = voltageV * vRatio;
      stage = rampFrac < 1 ? `SCR Ramp (${Math.round(vRatio * 100)}% V)` : 'Bypass Contactor (100% V)';
    } else if (startMethod === 'vfd') {
      const rampFrac = Math.min(1, t / Math.max(0.5, vfdRampSec));
      freqRatio = Math.max(0.06, rampFrac);
      vEffectiveBus = voltageV * freqRatio;
      stage = rampFrac < 1 ? `V/f Ramp (${Math.round(frequencyHz * freqRatio)} Hz)` : `Steady Run (${frequencyHz} Hz)`;
    } else {
      stage = 'DOL Direct (400V Δ)';
    }

    if (isStarDeltaDead) {
      return {
        iRms: 0,
        iPeakAsym: 0,
        tEm: 0,
        tLoad: evaluateLoadTorque(loadProfile, loadTorquePercent, w, motor),
        cosPhi: 0,
        activeKw: 0,
        vTerm: voltageV,
        dvPct: 0,
        stage,
        freqRatio
      };
    }

    const wSyncEff = motor.omegaSync * freqRatio;
    const slip = (wSyncEff - w) / Math.max(1, wSyncEff);

    // 2-iteration fixed point coupling for V_term <-> I_stator
    let vTerm = vEffectiveBus;
    let em = solveSteinmetzPoint(motor, slip, vTerm, freqRatio);
    let busInfo = computeBusTerminalVoltage(vEffectiveBus, em.iStatorA, em.cosPhi, em.sinPhi, cable, cableLengthM, txKva, txZkPercent);
    vTerm = busInfo.vTerm;
    em = solveSteinmetzPoint(motor, slip, vTerm, freqRatio);

    // VFD closed-loop current limit (caps stator current at ~1.35x In)
    let iRms = em.iStatorA;
    let tEm = em.torqueEmNm;
    if (startMethod === 'vfd') {
      const iLimit = In * 1.35;
      if (iRms > iLimit) {
        const capScale = iLimit / iRms;
        iRms = iLimit;
        tEm = em.torqueEmNm * capScale;
      }
    } else if (startMethod === 'soft_starter') {
      const iLimit = In * 3.2;
      if (iRms > iLimit) {
        const capScale = iLimit / iRms;
        iRms = iLimit;
        tEm = em.torqueEmNm * capScale * capScale;
      }
    }

    // Star-Delta reduces line current to 1/3 DOL and torque to 1/3 DOL in Star
    if (startMethod === 'star_delta' && starDeltaPhase === 'STAR') {
      iRms = iRms / 3;
      tEm = tEm / 3;
    }

    // Single-Phase Loss (IEC 60947-4-1 Phase Failure): Line current rises ~1.73x on remaining phases, torque drops ~50%
    if (singlePhaseLoss) {
      iRms = iRms * 1.65;
      tEm = tEm * 0.48;
    }

    busInfo = computeBusTerminalVoltage(voltageV, iRms, em.cosPhi, em.sinPhi, cable, cableLengthM, txKva, txZkPercent);

    // Asymmetrical sub-transient peak (Cycle 1 DC offset decay + Delta re-closing spike)
    const tauDc = motor.steinmetz.tauDcSec;
    const dcDecay = startMethod === 'vfd' ? 0 : Math.exp(-t / Math.max(0.008, tauDc));
    let recloseSpike = 0;
    if (startMethod === 'star_delta' && starDeltaPhase === 'DELTA' && deltaSwitchTime !== null) {
      const dtSinceClose = t - deltaSwitchTime;
      if (dtSinceClose >= 0 && dtSinceClose < 0.08) {
        recloseSpike = Math.exp(-dtSinceClose / 0.018) * 0.45;
      }
    }
    const iPeakAsym = iRms * Math.SQRT2 * (1 + 0.78 * dcDecay + recloseSpike);

    if (slip <= motor.ratedSlip * 1.35 && stage !== 'Open Transition (60ms Dead)') {
      stage = startMethod === 'star_delta' ? 'Steady State (Delta Δ)' : 'Steady State (Running)';
    }

    return {
      iRms,
      iPeakAsym,
      tEm,
      tLoad: evaluateLoadTorque(loadProfile, loadTorquePercent, w, motor),
      cosPhi: em.cosPhi,
      activeKw: em.activePowerKw,
      vTerm: busInfo.vTerm,
      dvPct: busInfo.dvPercent,
      stage,
      freqRatio
    };
  };

  for (let step = 0; step <= steps; step++) {
    const t = +(step * dt).toFixed(4);

    // Star-Delta Automatic Transition State Machine (80% speed OR timer, 60ms dead time)
    if (!tripped && startMethod === 'star_delta') {
      const rpmNow = (omega * 60) / (2 * Math.PI);
      if (starDeltaPhase === 'STAR' && (rpmNow >= motor.syncRpm * 0.8 || t >= starDeltaTimerSec)) {
        starDeltaPhase = 'DEAD_TIME';
        deadTimeElapsed = 0;
      } else if (starDeltaPhase === 'DEAD_TIME') {
        deadTimeElapsed += dt;
        if (deadTimeElapsed >= 0.06) {
          starDeltaPhase = 'DELTA';
          deltaSwitchTime = t;
        }
      }
    }

    const st = evalStep(t, omega);
    const rpmNow = Math.max(0, Math.round((omega * 60) / (2 * Math.PI)));

    // Track peaks
    if (!tripped) {
      if (st.iRms > peakInrushA) peakInrushA = st.iRms;
      if (st.iPeakAsym > peakAsymA) peakAsymA = st.iPeakAsym;
      if (st.tEm > peakTorqueNm) peakTorqueNm = st.tEm;
      if (st.dvPct > maxVoltageDipPercent) maxVoltageDipPercent = st.dvPct;
      if (totalStartingDurationSec === null && rpmNow >= motor.ratedRpm * 0.96 && t > 0.1) {
        totalStartingDurationSec = t;
      }
    }

    // Protection Evaluation: Magnetic Instantaneous & OLR Thermal I^2*t
    // In Star-Delta, OLR is mounted in the motor phase branch (set to 0.58 * In):
    //   Star => I_olr = I_line; Delta => I_olr = I_line / sqrt(3)
    const olrBranchCurrentA =
      startMethod === 'star_delta'
        ? (starDeltaPhase === 'DELTA' ? st.iRms / Math.sqrt(3) : st.iRms)
        : st.iRms;

    if (!tripped && t >= 0.01) {
      if (st.iPeakAsym >= magThresholdPeakA) {
        tripped = true;
        tripType = 'MAGNETIC';
        tripTimeSec = t;
        tripReason = `TRIPPED: ${selectedCurve.name} Magnetic Instantaneous at t=${t.toFixed(3)}s (Peak ${Math.round(st.iPeakAsym)}A ≥ ${Math.round(magThresholdPeakA)}A)`;
      } else {
        const iRatio = olrBranchCurrentA / olrPickupA;
        if (iRatio > 1.05) {
          thermalIntegral += ((iRatio * iRatio - 1) / olrTauSec) * dt;
        } else {
          thermalIntegral = Math.max(0, thermalIntegral - (0.04 * dt));
        }
        if (thermalIntegral >= 1.0) {
          tripped = true;
          tripType = 'OLR_THERMAL';
          tripTimeSec = t;
          tripReason = singlePhaseLoss
            ? `TRIPPED: OLR ${olrMeta.label} Phase-Loss Trip at t=${t.toFixed(2)}s (Phase C = 0A)`
            : `TRIPPED: OLR ${olrMeta.label} Thermal Overload/Stall at t=${t.toFixed(2)}s (100% I²t)`;
        }
      }
    }

    // Instantaneous 3-phase waveforms (iA, iB, iC) — Phase C = 0 during single-phase loss
    const thetaElec = 2 * Math.PI * (frequencyHz * st.freqRatio) * t;
    const iA = +(st.iRms * Math.SQRT2 * Math.sin(thetaElec)).toFixed(1);
    const iB = +(st.iRms * Math.SQRT2 * Math.sin(thetaElec - (2 * Math.PI) / 3)).toFixed(1);
    const iC = singlePhaseLoss ? 0 : +(st.iRms * Math.SQRT2 * Math.sin(thetaElec + (2 * Math.PI) / 3)).toFixed(1);

    // Real 1st-Order Lumped Thermal ODE: dT/dt = (heating(I^2) - fanCooling(Nr)) / C_th
    const iPu = st.iRms / In;
    const fanCoolingFactor = 0.3 + 0.7 * (rpmNow / Math.max(1, motor.syncRpm));
    const heatGainPerSec = iPu * iPu * (singlePhaseLoss ? 0.85 : 0.35);
    const coolLossPerSec = ((windingTempC - 40.0) / 140.0) * fanCoolingFactor;
    windingTempC = Math.max(40.0, Math.min(220.0, windingTempC + (heatGainPerSec - coolLossPerSec) * dt));

    const point = {
      tSec: +t.toFixed(2),
      currentA: +st.iRms.toFixed(1),
      currentMultiple: +(st.iRms / In).toFixed(2),
      peakAsymA: +st.iPeakAsym.toFixed(1),
      rpm: rpmNow,
      torqueNm: +st.tEm.toFixed(1),
      loadTorqueNm: +st.tLoad.toFixed(1),
      vTermV: +st.vTerm.toFixed(1),
      dvPct: +st.dvPct.toFixed(2),
      cosPhi: +st.cosPhi.toFixed(2),
      activeKw: +st.activeKw.toFixed(1),
      thermalPct: +Math.min(100, thermalIntegral * 100).toFixed(1),
      windingTempC: +windingTempC.toFixed(1),
      iA,
      iB,
      iC,
      stage: st.stage
    };

    if (step % sampleStride === 0) {
      curvePoints.push(point);
    }
    if (targetSample === null && t >= clampedTargetT) {
      targetSample = point;
    }

    // Advance angular velocity omega via RK4 (4th-order Runge-Kutta)
    const k1 = (st.tEm - st.tLoad) / jTotal;
    const st2 = evalStep(t + 0.5 * dt, Math.max(0, omega + 0.5 * dt * k1));
    const k2 = (st2.tEm - st2.tLoad) / jTotal;
    const st3 = evalStep(t + 0.5 * dt, Math.max(0, omega + 0.5 * dt * k2));
    const k3 = (st3.tEm - st3.tLoad) / jTotal;
    const st4 = evalStep(t + dt, Math.max(0, omega + dt * k3));
    const k4 = (st4.tEm - st4.tLoad) / jTotal;

    omega = Math.max(0, Math.min(motor.omegaSync * 1.01, omega + (dt / 6) * (k1 + 2 * k2 + 2 * k3 + k4)));
  }

  const finalSample = targetSample || curvePoints[curvePoints.length - 1];
  const isAtRest = clampedTargetT === 0;
  const activeCurrentA = isAtRest ? 0 : finalSample.currentA;
  const activeRpm = isAtRest ? 0 : finalSample.rpm;
  const activeTorqueNm = isAtRest ? 0 : finalSample.torqueNm;
  const activeMultiple = isAtRest ? 0 : finalSample.currentMultiple;
  const activeStage = isAtRest ? 'Ready (Stopped)' : finalSample.stage;

  // Dynamic cable loading at current simTimeSec (NOT frozen at peak!)
  const cableLoadingPercent = Number(((activeCurrentA / cable.izA) * 100).toFixed(1));
  const isCableOverloaded = activeCurrentA > cable.izA;

  const breakerLoadingPercent = Number(((activeCurrentA / breakerA) * 100).toFixed(1));
  const peakInrushMultipleOnBreaker = Number((peakInrushA / breakerA).toFixed(2));
  const isTrippedAtSimTime = tripped && tripTimeSec !== null && clampedTargetT >= tripTimeSec;

  const lastPt = curvePoints[curvePoints.length - 1];
  const didStall = !tripped && lastPt.rpm < motor.ratedRpm * 0.5;

  return {
    motor,
    startMethod,
    loadProfile,
    loadTorquePercent,
    loadTorqueNm: +(Tn * (loadTorquePercent / 100)).toFixed(1),
    cable,
    cableLengthM,
    txKva,
    txZkPercent,
    breakerA,
    selectedCurve,
    olrMeta,
    olrPickupA,
    simTimeSec: clampedTargetT,

    // Live instantaneous state at simTimeSec (Single Source of Truth)
    currentInstantA: activeCurrentA,
    currentMultiple: activeMultiple,
    currentRpm: activeRpm,
    currentTorqueNm: activeTorqueNm,
    currentStage: activeStage,
    terminalVoltageV: isAtRest ? voltageV : finalSample.vTermV,
    liveVoltageDipPercent: isAtRest ? 0 : finalSample.dvPct,
    liveCosPhi: isAtRest ? 0 : finalSample.cosPhi,
    liveActiveKw: isAtRest ? 0 : finalSample.activeKw,
    thermalCapacityPct: isAtRest ? 0 : finalSample.thermalPct,
    windingTempC: isAtRest ? 40.0 : finalSample.windingTempC,
    threePhaseCurrents: isAtRest ? { iA: 0, iB: 0, iC: 0 } : { iA: finalSample.iA, iB: finalSample.iB, iC: finalSample.iC },

    // Cable & Breaker dynamic state
    cableLoadingPercent,
    isCableOverloaded,
    cableGlowIntensity: Math.min(1, activeCurrentA / Math.max(1, cable.izA * 2.5)),
    breakerLoadingPercent,
    isBreakerOverloaded: activeCurrentA > breakerA,
    isBreakerTripped: isTrippedAtSimTime,
    tripped,
    tripType,
    tripTimeSec,
    tripReason,
    didStall,
    breakerGlowIntensity: Math.min(1, activeCurrentA / Math.max(1, breakerA * 4)),

    // Overall run metrics
    peakInrushA: +peakInrushA.toFixed(1),
    peakInrushMultiple: +(peakInrushA / In).toFixed(2),
    peakAsymA: +peakAsymA.toFixed(1),
    peakInrushMultipleOnBreaker,
    willMcbTripOnStart: tripped,
    maxTorqueNm: +peakTorqueNm.toFixed(1),
    totalStartingDurationSec: +(totalStartingDurationSec || 10.0).toFixed(2),
    approximateVoltageDipPercent: +maxVoltageDipPercent.toFixed(1),
    singlePhaseLoss,
    curvePoints
  };
}

/**
 * Generates Torque vs. Speed (T-N) Curves for Motor T_em(N) vs Load T_L(N)
 */
export function generateTorqueSpeedCurve({
  motorKw = 37,
  startMethod = 'dol',
  loadProfile = 'constant_torque',
  loadTorquePercent = 100,
  voltageV = 400,
  frequencyHz = 50,
  singlePhaseLoss = false
}) {
  const motor = calculateMotorSpecs(motorKw, voltageV, frequencyHz);
  const points = [];
  const numPts = 50;
  for (let i = 0; i <= numPts; i++) {
    const rpm = Math.round((i / numPts) * motor.syncRpm);
    const omega = (rpm * 2 * Math.PI) / 60;
    const slip = Math.max(0.002, (motor.syncRpm - rpm) / motor.syncRpm);
    const emFull = solveSteinmetzPoint(motor, slip, voltageV, 1.0);
    let tEm = emFull.torqueEmNm;
    if (startMethod === 'star_delta') {
      // Show Star torque below 80% speed, Delta torque above 80% speed
      tEm = rpm < motor.syncRpm * 0.8 ? tEm / 3 : tEm;
    } else if (startMethod === 'soft_starter') {
      tEm = tEm * (0.45 + 0.55 * (rpm / motor.syncRpm));
    } else if (startMethod === 'vfd') {
      tEm = Math.min(motor.ratedTorqueNm * 1.45, tEm);
    }
    if (singlePhaseLoss) tEm *= 0.48;
    const tLoad = evaluateLoadTorque(loadProfile, loadTorquePercent, omega, motor);
    points.push({
      rpm,
      motorTorqueNm: +tEm.toFixed(1),
      loadTorqueNm: +tLoad.toFixed(1),
      accelMarginNm: +(tEm - tLoad).toFixed(1)
    });
  }
  return points;
}

/**
 * Generates Comparative Curves for ALL 4 starting methods simultaneously
 */
export function generateComparisonCurves(motorKw = 37, loadTorquePercent = 100, voltageV = 400, frequencyHz = 50, loadProfile = 'pump_fan') {
  const dol = simulateMotorStarting({ motorKw, startMethod: 'dol', loadProfile, loadTorquePercent, voltageV, frequencyHz });
  const starDelta = simulateMotorStarting({ motorKw, startMethod: 'star_delta', loadProfile, loadTorquePercent, voltageV, frequencyHz });
  const soft = simulateMotorStarting({ motorKw, startMethod: 'soft_starter', loadProfile, loadTorquePercent, voltageV, frequencyHz });
  const vfd = simulateMotorStarting({ motorKw, startMethod: 'vfd', loadProfile, loadTorquePercent, voltageV, frequencyHz });

  const numPoints = dol.curvePoints.length;
  const combined = [];

  for (let i = 0; i < numPoints; i++) {
    const t = dol.curvePoints[i].tSec;
    combined.push({
      tSec: t,
      dolCurrent: dol.curvePoints[i].currentA,
      dolMultiple: dol.curvePoints[i].currentMultiple,
      starDeltaCurrent: starDelta.curvePoints[i].currentA,
      starDeltaMultiple: starDelta.curvePoints[i].currentMultiple,
      softCurrent: soft.curvePoints[i].currentA,
      softMultiple: soft.curvePoints[i].currentMultiple,
      vfdCurrent: vfd.curvePoints[i].currentA,
      vfdMultiple: vfd.curvePoints[i].currentMultiple,
      dolRpm: dol.curvePoints[i].rpm,
      starDeltaRpm: starDelta.curvePoints[i].rpm,
      softRpm: soft.curvePoints[i].rpm,
      vfdRpm: vfd.curvePoints[i].rpm
    });
  }

  return {
    motor: dol.motor,
    combined,
    summaries: {
      dol: { peakMultiple: dol.peakInrushMultiple, duration: dol.totalStartingDurationSec, vDip: dol.approximateVoltageDipPercent },
      starDelta: { peakMultiple: starDelta.peakInrushMultiple, duration: starDelta.totalStartingDurationSec, vDip: starDelta.approximateVoltageDipPercent },
      soft: { peakMultiple: soft.peakInrushMultiple, duration: soft.totalStartingDurationSec, vDip: soft.approximateVoltageDipPercent },
      vfd: { peakMultiple: vfd.peakInrushMultiple, duration: vfd.totalStartingDurationSec, vDip: vfd.approximateVoltageDipPercent }
    }
  };
}

export function evaluateMotorKlossTorque(slip = 0.03, tMaxRatio = 2.4, sMax = 0.22) {
  const s = Math.max(0.001, Math.min(1.0, Number(slip)));
  const ratio = (2 * Number(tMaxRatio)) / (s / sMax + sMax / s);
  return +ratio.toFixed(3);
}

export function evaluateMotorThermalStall({ startDurationSec = 3.2, peakInrushMultiple = 6.5, lockedRotorLimitSec = 10.0, lockedRotorSafeSec }) {
  const safeLimitSec = lockedRotorSafeSec || lockedRotorLimitSec;
  const actualI2tPu = Math.pow(Number(peakInrushMultiple), 2) * Number(startDurationSec);
  const limitI2tPu = Math.pow(6.0, 2) * Number(safeLimitSec);
  const safe = actualI2tPu <= limitI2tPu;
  return {
    actualI2tPu: +actualI2tPu.toFixed(1),
    limitI2tPu: +limitI2tPu.toFixed(1),
    safe,
    isThermalSafe: safe,
    thermalMarginPct: +(((limitI2tPu - actualI2tPu) / limitI2tPu) * 100).toFixed(1)
  };
}
