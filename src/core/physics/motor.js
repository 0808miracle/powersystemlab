/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * 3-Phase Induction Motor & Starting Methods Physics Engine
 * (IEC 60034 / IEC 60947-4-1 / IEEE Std 141)
 *
 * Supported Starting Methods:
 * 1. DOL (Direct-On-Line): 100% Un, Peak inrush 6.0 - 8.0x In for ~2s
 * 2. Star-Delta (Y-Δ): 2-step starting:
 *    - Step 1 (Star): Inrush reduced to 1/3 DOL (~2.2 - 2.6x In), Tstart = 1/3 T_dol
 *    - Step 2 (Delta switch): Reconnection current surge ~3.5 - 4.2x In, then settles to FLC
 * 3. Soft Starter (SCR Phase Angle): Smooth voltage ramp, current limit 2.5 - 3.2x In
 * 4. VFD (Inverter V/f): Strict current limit 1.0 - 1.2x In with 100-150% full torque from 0 RPM
 */

export const START_METHODS = {
  DOL: {
    id: 'dol',
    name: 'Direct-On-Line (DOL)',
    shortName: 'DOL',
    desc: 'Full voltage across stator at t=0. Maximum starting torque, but severe 6x inrush spike causing line voltage dips.',
    inrushFactor: 6.0,       // 6.0x In (user requirement)
    torqueFactor: 2.0,       // 2.0x Tn
    startDurationSec: 2.2,
    voltageRatio: 1.0,
    steps: 1,
    color: 'from-amber-600 to-rose-700',
    badgeColor: 'text-rose-400 bg-rose-950/80 border-rose-800'
  },
  STAR_DELTA: {
    id: 'star_delta',
    name: 'Star-Delta (Y-Δ)',
    shortName: 'Star-Delta',
    desc: 'Starts in Star (1/√3 voltage = 58%), cutting starting current to 2x In (1/3 of DOL). Switches to Delta at ~85% speed with a transition current bump.',
    inrushFactorStar: 2.0,   // 2.0x In in Star (user requirement)
    torqueFactorStar: 0.67,  // 0.67x Tn in Star
    inrushFactorDelta: 3.0,  // 3.0x In transition surge
    startDurationSec: 5.5,
    starDurationSec: 3.8,    // Transition time
    voltageRatioStar: 0.577, // 1/√3
    voltageRatioDelta: 1.0,
    steps: 2,
    color: 'from-blue-600 to-cyan-700',
    badgeColor: 'text-cyan-400 bg-cyan-950/80 border-cyan-800'
  },
  SOFT_STARTER: {
    id: 'soft_starter',
    name: 'Soft Starter (SCR Ramp)',
    shortName: 'Soft Starter',
    desc: 'Solid-state thyristor phase angle control ramps terminal voltage smoothly from 40% to 100%, limiting current to 1.5x In ramp with zero mechanical shock.',
    inrushFactor: 1.5,       // 1.5x In ramp (user requirement)
    torqueFactor: 0.5,       // Initial torque
    startDurationSec: 6.5,
    rampTimeSec: 5.5,
    steps: 1,
    color: 'from-emerald-600 to-teal-700',
    badgeColor: 'text-emerald-400 bg-emerald-950/80 border-emerald-800'
  },
  VFD: {
    id: 'vfd',
    name: 'Variable Frequency Drive (VFD)',
    shortName: 'VFD / Inverter',
    desc: 'PWM inverter maintains constant V/f ratio. Starting current strictly controlled to 1.1x In while delivering 100-150% rated torque at all speeds.',
    inrushFactor: 1.10,      // 1.1x In
    torqueFactor: 1.25,      // 1.25x Tn full torque
    startDurationSec: 7.0,
    steps: 1,
    color: 'from-purple-600 to-indigo-700',
    badgeColor: 'text-purple-400 bg-purple-950/80 border-purple-800'
  }
};

/**
 * Standard Copper XLPE Cable Current Capacities (Iz at 30°C ambient, IEC 60364-5-52)
 */
export const STANDARD_CABLES = [
  { sizeMm2: 4, izA: 36, rPerKm: 4.61 },
  { sizeMm2: 6, izA: 47, rPerKm: 3.08 },
  { sizeMm2: 10, izA: 65, rPerKm: 1.83 },
  { sizeMm2: 16, izA: 87, rPerKm: 1.15 },
  { sizeMm2: 25, izA: 114, rPerKm: 0.727 },
  { sizeMm2: 35, izA: 141, rPerKm: 0.524 },
  { sizeMm2: 50, izA: 182, rPerKm: 0.387 },
  { sizeMm2: 70, izA: 234, rPerKm: 0.268 },
  { sizeMm2: 95, izA: 289, rPerKm: 0.193 },
  { sizeMm2: 120, izA: 337, rPerKm: 0.153 },
  { sizeMm2: 150, izA: 389, rPerKm: 0.124 },
  { sizeMm2: 185, izA: 447, rPerKm: 0.099 },
  { sizeMm2: 240, izA: 530, rPerKm: 0.075 },
  { sizeMm2: 300, izA: 610, rPerKm: 0.060 },
  { sizeMm2: 400, izA: 720, rPerKm: 0.047 }
];

/**
 * Standard Motor Protection Circuit Breakers (MPCB / MCCB) Ratings (Amperes)
 */
export const STANDARD_BREAKER_RATINGS = [
  10, 16, 20, 25, 32, 40, 50, 63, 80, 100, 125, 160, 200, 250, 315, 400, 500, 630
];

/**
 * Computes Motor Specifications & Ratings from Power (kW)
 */
export function calculateMotorSpecs(kw = 37, voltageV = 400, frequencyHz = 50, polePairs = 2) {
  const pKw = Math.max(1, Math.min(500, Number(kw) || 37));
  const vLine = Math.max(100, Number(voltageV) || 400);

  // Synchronous speed: Ns = 120 * f / poles = 60 * f / p
  const syncRpm = (60 * frequencyHz) / polePairs; // e.g. 1500 RPM for 4 poles at 50Hz

  // Empirical efficiency (η) scaling from small to large industrial induction motors
  // ~85% for 5kW up to ~95.5% for 200kW
  const efficiency = 0.85 + 0.108 * (1 - Math.exp(-pKw / 45));

  // Empirical power factor (cos phi)
  // ~0.80 for 5kW up to ~0.89 for 200kW
  const cosPhi = 0.79 + 0.102 * (1 - Math.exp(-pKw / 40));

  // Full Load Current (FLC or In): In = P_kW * 1000 / (√3 * V_line * cosPhi * efficiency)
  const fullLoadCurrentA = (pKw * 1000) / (Math.sqrt(3) * vLine * cosPhi * efficiency);

  // Rated Full Load Slip (s): typically 2.5% to 4.5%
  const ratedSlip = 0.045 - 0.02 * (1 - Math.exp(-pKw / 50));
  const ratedRpm = Math.round(syncRpm * (1 - ratedSlip));

  // Rated Mechanical Output Torque: Tn = 9550 * P_kW / n_rpm (Nm)
  const ratedTorqueNm = (9550 * pKw) / ratedRpm;

  // Stator winding locked-rotor impedance magnitude per phase (approximate)
  const vPhase = vLine / Math.sqrt(3);
  const zLockedOhms = vPhase / (fullLoadCurrentA * 6.0);

  // Auto-selected cable size (Iz >= 1.25 * In)
  const targetCableIz = fullLoadCurrentA * 1.25;
  const recommendedCable = STANDARD_CABLES.find(c => c.izA >= targetCableIz) || STANDARD_CABLES[STANDARD_CABLES.length - 1];

  // Auto-selected breaker rating (nearest standard rating >= 1.15 * In)
  const targetBreakerA = fullLoadCurrentA * 1.15;
  const recommendedBreakerA = STANDARD_BREAKER_RATINGS.find(b => b >= targetBreakerA) || STANDARD_BREAKER_RATINGS[STANDARD_BREAKER_RATINGS.length - 1];

  return {
    powerKw: pKw,
    voltageV: vLine,
    frequencyHz,
    polePairs,
    poles: polePairs * 2,
    syncRpm,
    ratedRpm,
    efficiency: Number(efficiency.toFixed(3)),
    efficiencyPercent: Number((efficiency * 100).toFixed(1)),
    cosPhi: Number(cosPhi.toFixed(2)),
    fullLoadCurrentA: Number(fullLoadCurrentA.toFixed(1)),
    ratedTorqueNm: Number(ratedTorqueNm.toFixed(1)),
    ratedSlip: Number(ratedSlip.toFixed(4)),
    ratedSlipPercent: Number((ratedSlip * 100).toFixed(2)),
    zLockedOhms: Number(zLockedOhms.toFixed(4)),
    recommendedCable,
    recommendedBreakerA
  };
}

/**
 * Standard MCB / MCCB Characteristic Curves (IEC 60898-1 / IEC 60947-2)
 */
export const BREAKER_CURVES = {
  B: {
    id: 'B',
    name: 'B-Curve MCB',
    type: 'MCB',
    standard: 'IEC 60898-1',
    magTripMin: 3.0,
    magTripMax: 5.0,
    desc: 'Magnetic trip at 3-5x In. Ideal for purely resistive or long feeder runs. Nuisance trips on motor starting.',
    color: 'text-rose-400 bg-rose-950/80 border-rose-800'
  },
  C: {
    id: 'C',
    name: 'C-Curve MCB',
    type: 'MCB',
    standard: 'IEC 60898-1',
    magTripMin: 5.0,
    magTripMax: 10.0,
    desc: 'Magnetic trip at 5-10x In. General commercial/domestic. High risk of instantaneous tripping during DOL motor inrush.',
    color: 'text-amber-400 bg-amber-950/80 border-amber-800'
  },
  D: {
    id: 'D',
    name: 'D-Curve MCB',
    type: 'MCB',
    standard: 'IEC 60898-1',
    magTripMin: 10.0,
    magTripMax: 20.0,
    desc: 'Magnetic trip at 10-20x In. Specifically engineered to ride through 6x motor starting inrush without tripping.',
    color: 'text-emerald-400 bg-emerald-950/80 border-emerald-800'
  },
  MCCB: {
    id: 'MCCB',
    name: 'Industrial MCCB',
    type: 'MCCB',
    standard: 'IEC 60947-2',
    magTripMin: 10.0,
    magTripMax: 14.0,
    desc: 'Industrial Molded Case Breaker with adjustable magnetic pickup (10-14x In) or electronic LSI trip unit.',
    color: 'text-cyan-400 bg-cyan-950/80 border-cyan-800'
  }
};

/**
 * Computes Instantaneous Starting States & Time-Domain Curves
 * @param {object} params
 * @returns {object}
 */
export function simulateMotorStarting({
  motorKw = 37,
  startMethod = 'dol', // 'dol', 'star_delta', 'soft_starter', 'vfd'
  loadTorquePercent = 100, // 20% to 150%
  simTimeSec = 0, // current scrubbed or animated time (0 to 10s)
  voltageV = 400,
  cableSizeMm2 = null,
  breakerRatingA = null,
  mcbCurve = 'D' // 'B', 'C', 'D', 'MCCB'
}) {
  const motor = calculateMotorSpecs(motorKw, voltageV);
  const In = motor.fullLoadCurrentA;
  const Tn = motor.ratedTorqueNm;
  const loadRatio = Math.max(0.2, Math.min(1.8, (loadTorquePercent || 100) / 100));
  const loadTorqueNm = Tn * loadRatio;

  const methodConfig = START_METHODS[startMethod.toUpperCase()] || START_METHODS.DOL;
  const selectedCurve = BREAKER_CURVES[mcbCurve] || BREAKER_CURVES.D;

  // Actual cable and breaker in use
  const cable = cableSizeMm2 
    ? (STANDARD_CABLES.find(c => c.sizeMm2 === Number(cableSizeMm2)) || motor.recommendedCable)
    : motor.recommendedCable;
  const breakerA = breakerRatingA ? Number(breakerRatingA) : motor.recommendedBreakerA;

  // Generate Time-Domain Starting Curve (0 to 10 seconds, 200 sample points)
  const curvePoints = [];
  const maxTime = 10.0;
  const numPoints = 200;
  const dt = maxTime / numPoints;

  let peakInrushA = 0;
  let maxTorqueNm = 0;
  let totalStartingDurationSec = 2.0;

  for (let i = 0; i <= numPoints; i++) {
    const t = i * dt;
    let iInstantA = 0;
    let rpmInstant = 0;
    let torqueInstantNm = 0;
    let stageName = 'Running';

    if (startMethod === 'dol') {
      // DOL: Inrush = 6.0x In for ~2.2s decaying smoothly to load current
      totalStartingDurationSec = 2.2 * (0.8 + 0.4 * loadRatio);
      if (t < 0.05) {
        iInstantA = In * 6.0;
        rpmInstant = 0;
        torqueInstantNm = Tn * 2.0;
        stageName = 'Locked Rotor (6x In)';
      } else if (t < totalStartingDurationSec) {
        const progress = t / totalStartingDurationSec;
        // Motor accelerates (S-curve speed increase)
        const speedNorm = Math.min(1.0, Math.pow(progress, 1.8));
        rpmInstant = motor.ratedRpm * speedNorm;
        
        // Current stays high until motor approaches ~85% speed, then drops rapidly
        const currentDecay = speedNorm > 0.8 ? (1.0 - (speedNorm - 0.8) / 0.2) : 1.0;
        iInstantA = In * (loadRatio + (6.0 - loadRatio) * Math.max(0, currentDecay) * (1 - 0.15 * progress));
        torqueInstantNm = Tn * (2.0 + 0.4 * speedNorm - 1.4 * Math.pow(speedNorm, 2));
        stageName = 'DOL Accelerating';
      } else {
        rpmInstant = motor.ratedRpm * (1 - 0.01 * (loadRatio - 1.0));
        iInstantA = In * loadRatio;
        torqueInstantNm = loadTorqueNm;
        stageName = 'Steady State';
      }
    } else if (startMethod === 'star_delta') {
      // Star-Delta: 2 Steps!
      // Step 1: Star for 3.8s (Inrush = 2.0x In, Torque = 0.67x Tn)
      // Step 2: Transition at 3.8s -> Delta transition surge = 3.0x In -> settles to FLC
      const tStar = 3.8;
      totalStartingDurationSec = 5.2 * (0.8 + 0.3 * loadRatio);
      
      if (t < tStar) {
        const progressStar = t / tStar;
        const speedNormStar = Math.min(0.85, 0.85 * Math.pow(progressStar, 1.3));
        rpmInstant = motor.ratedRpm * speedNormStar;
        
        // Star Current: 2.0x In
        const starDecay = progressStar > 0.7 ? (1.0 - (progressStar - 0.7) / 0.3 * 0.25) : 1.0;
        iInstantA = In * (2.0 * starDecay);
        torqueInstantNm = Tn * (0.67 - 0.1 * speedNormStar);
        stageName = 'Star Stage (2x In)';
      } else if (t < tStar + 0.15) {
        // Contactor dead-time transition
        iInstantA = In * 0.1;
        rpmInstant = motor.ratedRpm * 0.82;
        torqueInstantNm = 0;
        stageName = 'Y-Δ Transition';
      } else if (t < totalStartingDurationSec) {
        // Delta connection surge & final acceleration to 100% speed
        const tDelta = t - (tStar + 0.15);
        const progressDelta = tDelta / (totalStartingDurationSec - tStar);
        const speedNorm = 0.82 + 0.18 * Math.min(1.0, progressDelta * 1.6);
        rpmInstant = motor.ratedRpm * speedNorm;

        // Delta transient spike decaying quickly (3.0x In peak)
        const deltaDecay = Math.exp(-tDelta / 0.35);
        iInstantA = In * (loadRatio + (3.0 - loadRatio) * deltaDecay);
        torqueInstantNm = Tn * (1.8 * deltaDecay + loadRatio * (1 - deltaDecay));
        stageName = 'Delta Stage (Δ)';
      } else {
        rpmInstant = motor.ratedRpm * (1 - 0.01 * (loadRatio - 1.0));
        iInstantA = In * loadRatio;
        torqueInstantNm = loadTorqueNm;
        stageName = 'Steady State';
      }
    } else if (startMethod === 'soft_starter') {
      // Soft Starter: Linear voltage ramp 40% -> 100% with current ramp capped at 1.5x In
      const rampTime = 5.5;
      totalStartingDurationSec = 6.2;

      if (t < rampTime) {
        const progress = t / rampTime;
        const speedNorm = Math.min(1.0, Math.pow(progress, 1.4));
        rpmInstant = motor.ratedRpm * speedNorm;

        // Current smoothly ramps from 0.8x up to 1.5x In limit, then eases to load current
        let currentFactor = 0.8 + 0.7 * progress; // ramps to 1.5x In
        if (progress > 0.85) {
          currentFactor = 1.5 * (1 - (progress - 0.85) / 0.15) + loadRatio * ((progress - 0.85) / 0.15);
        }
        iInstantA = In * currentFactor;
        torqueInstantNm = Tn * (0.4 + 0.6 * progress);
        stageName = 'SCR 1.5x In Ramp';
      } else {
        rpmInstant = motor.ratedRpm * (1 - 0.01 * (loadRatio - 1.0));
        iInstantA = In * loadRatio;
        torqueInstantNm = loadTorqueNm;
        stageName = 'Bypass Closed (Run)';
      }
    } else if (startMethod === 'vfd') {
      // VFD: Constant V/f, Current strictly 1.1x In, full torque at all speeds
      const accelTime = 7.0;
      totalStartingDurationSec = 7.0;

      if (t < accelTime) {
        const progress = t / accelTime;
        rpmInstant = motor.ratedRpm * progress;
        iInstantA = In * (1.10 + 0.05 * (loadRatio - 1.0));
        torqueInstantNm = Tn * (1.2 + 0.1 * loadRatio);
        stageName = 'VFD Ramp (1.1x In)';
      } else {
        rpmInstant = motor.ratedRpm * (1 - 0.01 * (loadRatio - 1.0));
        iInstantA = In * loadRatio;
        torqueInstantNm = loadTorqueNm;
        stageName = 'VFD Synchronized';
      }
    }

    if (iInstantA > peakInrushA) peakInrushA = iInstantA;
    if (torqueInstantNm > maxTorqueNm) maxTorqueNm = torqueInstantNm;

    curvePoints.push({
      tSec: Number(t.toFixed(2)),
      currentA: Number(iInstantA.toFixed(1)),
      currentMultiple: Number((iInstantA / In).toFixed(2)),
      rpm: Number(rpmInstant.toFixed(0)),
      torqueNm: Number(torqueInstantNm.toFixed(1)),
      stageName
    });
  }

  // Calculate current state at current simulated time
  const clampedSimTime = Math.max(0, Math.min(maxTime, simTimeSec));
  const currentSampleIdx = Math.min(
    numPoints,
    Math.max(0, Math.round((clampedSimTime / maxTime) * numPoints))
  );
  const currentSample = curvePoints[currentSampleIdx] || curvePoints[0];

  const currentInstantA = currentSample.currentA;
  const currentMultiple = currentSample.currentMultiple;
  const currentRpm = currentSample.rpm;
  const currentTorqueNm = currentSample.torqueNm;
  const currentStage = currentSample.stageName;

  // Upstream Cable & Breaker Overload / Inrush Stress Evaluation
  const cableCapacityA = cable.izA;
  const cableLoadingPercent = (currentInstantA / cableCapacityA) * 100;
  
  // Cable Glow trigger: Instantaneous current exceeds cable rated capacity, or steady overload
  const isCableOverloaded = currentInstantA > cableCapacityA;
  const cableGlowIntensity = Math.min(1.0, Math.max(0, (cableLoadingPercent - 80) / 120));

  // =========================================================================
  // MCB TRIP ON START EVALUATION (B, C, D Curve & MCCB)
  // =========================================================================
  // Peak inrush relative to the breaker's rated current (In_breaker)
  const peakInrushMultipleOnBreaker = peakInrushA / breakerA;
  const instantaneousMultipleOnBreaker = currentInstantA / breakerA;

  let willMcbTripOnStart = false;
  let mcbTripStatus = 'HOLDS'; // 'HOLDS', 'TRIPS', 'RISKY'
  let mcbTripReason = '';
  let mcbSuggestion = '';

  if (mcbCurve === 'B') {
    // B-curve magnetic trip: 3x - 5x In_breaker
    if (peakInrushMultipleOnBreaker >= 3.0) {
      willMcbTripOnStart = true;
      mcbTripStatus = 'TRIPS';
      mcbTripReason = `Peak inrush (${peakInrushMultipleOnBreaker.toFixed(1)}x In_breaker) exceeds B-curve magnetic trip pickup (3-5x In).`;
      mcbSuggestion = 'Suggest D-curve MCB or MCCB (or use Soft Starter/VFD to reduce inrush).';
    } else {
      willMcbTripOnStart = false;
      mcbTripStatus = 'HOLDS';
      mcbTripReason = `Peak inrush (${peakInrushMultipleOnBreaker.toFixed(1)}x In_breaker) is below B-curve magnetic trip threshold (3x In).`;
      mcbSuggestion = 'B-curve holds only because starter significantly limits inrush.';
    }
  } else if (mcbCurve === 'C') {
    // C-curve magnetic trip: 5x - 10x In_breaker
    if (peakInrushMultipleOnBreaker >= 5.0) {
      willMcbTripOnStart = true;
      mcbTripStatus = 'TRIPS';
      mcbTripReason = `Peak inrush (${peakInrushMultipleOnBreaker.toFixed(1)}x In_breaker) enters C-curve magnetic tripping zone (5-10x In).`;
      mcbSuggestion = 'Suggest D-curve MCB or MCCB to avoid nuisance tripping during acceleration.';
    } else {
      willMcbTripOnStart = false;
      mcbTripStatus = 'HOLDS';
      mcbTripReason = `Peak inrush (${peakInrushMultipleOnBreaker.toFixed(1)}x In_breaker) is below C-curve magnetic trip pickup (5x In).`;
      mcbSuggestion = 'C-curve holds for reduced-inrush starters (Star-Delta, Soft-Starter, VFD).';
    }
  } else if (mcbCurve === 'D') {
    // D-curve magnetic trip: 10x - 20x In_breaker
    if (peakInrushMultipleOnBreaker >= 10.0) {
      willMcbTripOnStart = true;
      mcbTripStatus = 'TRIPS';
      mcbTripReason = `Breaker is severely undersized: Peak inrush (${peakInrushMultipleOnBreaker.toFixed(1)}x In_breaker) exceeds D-curve 10x threshold.`;
      mcbSuggestion = 'Increase breaker ampere rating or upgrade to higher frame MCCB.';
    } else {
      willMcbTripOnStart = false;
      mcbTripStatus = 'HOLDS';
      mcbTripReason = `Peak inrush (${peakInrushMultipleOnBreaker.toFixed(1)}x In_breaker) is safely below D-curve magnetic trip threshold (10-20x In).`;
      mcbSuggestion = 'D-curve verified: Rides through 6x motor inrush without nuisance tripping.';
    }
  } else if (mcbCurve === 'MCCB') {
    // Industrial MCCB: 10x - 14x In_breaker magnetic withstand
    if (peakInrushMultipleOnBreaker >= 10.0) {
      willMcbTripOnStart = true;
      mcbTripStatus = 'TRIPS';
      mcbTripReason = `Peak inrush (${peakInrushMultipleOnBreaker.toFixed(1)}x In_breaker) exceeds MCCB magnetic pickup (10x In).`;
      mcbSuggestion = 'Adjust MCCB magnetic pickup dial (Ii) or increase rating.';
    } else {
      willMcbTripOnStart = false;
      mcbTripStatus = 'HOLDS';
      mcbTripReason = `Peak inrush (${peakInrushMultipleOnBreaker.toFixed(1)}x In_breaker) is well within MCCB magnetic ride-through margin (10-14x In).`;
      mcbSuggestion = 'MCCB verified for heavy industrial motor starting duty.';
    }
  }

  // Instantaneous state breaker status
  const breakerLoadingPercent = (currentInstantA / breakerA) * 100;
  const isBreakerTripped = willMcbTripOnStart && simTimeSec < totalStartingDurationSec && currentInstantA > In * 1.5;
  const isBreakerOverloaded = currentInstantA > breakerA * 1.25;
  const breakerGlowIntensity = Math.min(1.0, Math.max(0, (breakerLoadingPercent - 90) / 150));

  // Voltage Dip on Upstream Bus: ΔV ≈ (I_start * (R_sys * cos phi + X_sys * sin phi)) / V_n
  const approximateVoltageDipPercent = Math.min(30, (currentMultiple * 2.8 * (motorKw / (motorKw + 150))));

  return {
    motor,
    startMethod,
    methodConfig,
    loadTorquePercent,
    loadTorqueNm: Number(loadTorqueNm.toFixed(1)),
    cable,
    breakerA,
    mcbCurve,
    selectedCurve,
    
    // Starting Metrics
    fullLoadCurrentA: motor.fullLoadCurrentA,
    peakInrushA: Number(peakInrushA.toFixed(1)),
    peakInrushMultiple: Number((peakInrushA / In).toFixed(2)),
    startingTorqueNm: Number(maxTorqueNm.toFixed(1)),
    startingTorqueMultiple: Number((maxTorqueNm / Tn).toFixed(2)),
    totalStartingDurationSec: Number(totalStartingDurationSec.toFixed(1)),
    approximateVoltageDipPercent: Number(approximateVoltageDipPercent.toFixed(1)),

    // Live Instantaneous State (at simTimeSec)
    simTimeSec: clampedSimTime,
    currentInstantA,
    currentMultiple,
    currentRpm,
    currentTorqueNm,
    currentStage,

    // MCB / MCCB Trip on Start Audit Results
    willMcbTripOnStart,
    mcbTripStatus,
    mcbTripReason,
    mcbSuggestion,
    peakInrushMultipleOnBreaker: Number(peakInrushMultipleOnBreaker.toFixed(2)),
    instantaneousMultipleOnBreaker: Number(instantaneousMultipleOnBreaker.toFixed(2)),

    // Upstream Overheat / Glow State
    cableCapacityA,
    cableLoadingPercent: Number(cableLoadingPercent.toFixed(1)),
    isCableOverloaded,
    cableGlowIntensity,
    
    breakerLoadingPercent: Number(breakerLoadingPercent.toFixed(1)),
    isBreakerOverloaded,
    isBreakerTripped,
    breakerGlowIntensity,

    // Time-Domain Curves
    curvePoints
  };
}

/**
 * Generates Comparative Curves for ALL 4 starting methods simultaneously
 */
export function generateComparisonCurves(motorKw = 37, loadTorquePercent = 100, voltageV = 400) {
  const dol = simulateMotorStarting({ motorKw, startMethod: 'dol', loadTorquePercent, voltageV });
  const starDelta = simulateMotorStarting({ motorKw, startMethod: 'star_delta', loadTorquePercent, voltageV });
  const soft = simulateMotorStarting({ motorKw, startMethod: 'soft_starter', loadTorquePercent, voltageV });
  const vfd = simulateMotorStarting({ motorKw, startMethod: 'vfd', loadTorquePercent, voltageV });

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

/**
 * IEC 60034 Kloss Speed-Torque Equation for 3-Phase Induction Motors
 * Te / Tmax = 2 / (s / sMax + sMax / s)
 */
export function evaluateMotorKlossTorque(slip = 0.03, tMaxRatio = 2.4, sMax = 0.22) {
  const s = Math.max(0.001, Math.min(1.0, Number(slip)));
  const ratio = (2 * Number(tMaxRatio)) / (s / sMax + sMax / s);
  return +ratio.toFixed(3);
}

/**
 * IEC 60034 Locked-Rotor Thermal Withstand (I²t) Stall Check
 */
export function evaluateMotorThermalStall({ startDurationSec = 3.2, peakInrushMultiple = 6.5, lockedRotorLimitSec = 10.0 }) {
  const actualI2tPu = Math.pow(Number(peakInrushMultiple), 2) * Number(startDurationSec);
  const limitI2tPu = Math.pow(6.0, 2) * Number(lockedRotorLimitSec);
  const safe = actualI2tPu <= limitI2tPu;
  return {
    actualI2tPu: +actualI2tPu.toFixed(1),
    limitI2tPu: +limitI2tPu.toFixed(1),
    safe,
    thermalMarginPct: +(((limitI2tPu - actualI2tPu) / limitI2tPu) * 100).toFixed(1)
  };
}
