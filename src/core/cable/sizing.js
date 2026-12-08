/**
 * Cable Sizing & Voltage Drop Core Physics Engine
 * Compliant with IEC 60364-5-52 (Wiring systems, current-carrying capacities Iz)
 * and IEC 60364-5-52 Section 525 (Voltage drop limits in consumer installations).
 */

// Copper Resistivity at reference operating temperatures (ohm*mm^2 / m)
export const RHO_COPPER_20C = 0.0175; // Standard 20°C ambient
export const RHO_COPPER_70C = 0.0225; // 70°C PVC operating temp
export const RHO_DEFAULT = 0.0175;

// Line Reactance per meter (0.08 mΩ/m)
export const REACTANCE_PER_METER = 0.08e-3; // Ω/m

// Adiabatic k factors for Copper conductors (IEC 60364-4-43 / IEC 60364-5-54)
export const K_FACTOR_PVC = 115;  // 70°C PVC insulation (initial 70°C, final 160°C)
export const K_FACTOR_XLPE = 143; // 90°C XLPE/EPR insulation (initial 90°C, final 250°C)

// Protective Device Let-Through Energy (I²t in A²s)
// IEC 60269 gG Fuses total clearing energy I²t
export const FUSE_GG_I2T = {
  6: 180,
  10: 580,
  16: 2400,
  20: 4200,
  25: 9500,
  32: 18000,
  40: 35000,
  50: 65000,
  63: 110000,
  80: 220000,
  100: 420000
};

// IEC 60898 MCB Class 3 Energy Limiting Let-Through I²t (Energy class 3 worst-case peak let-through)
export const MCB_CLASS3_I2T = {
  6: 15000,
  10: 22000,
  16: 32000,
  20: 45000,
  25: 55000,
  32: 75000,
  40: 95000,
  50: 140000,
  63: 220000
};

// Standard Protective Device Ratings In (Amperes)
export const STANDARD_DEVICE_RATINGS = [6, 10, 16, 20, 25, 32, 40, 50, 63];

// IEC 60364-5-52 Table B.52.2 / B.52.4: Current Carrying Capacities Iz (Amperes)
// Installation Method B1: Insulated conductors in conduit on a wall
export const IEC_CABLE_SIZES = [
  {
    size: 1.5,
    name: '1.5 mm²',
    izSinglePhase: 15.5,
    izThreePhase: 13.5,
    maxCurrent: 15.5
  },
  {
    size: 2.5,
    name: '2.5 mm²',
    izSinglePhase: 21.0,
    izThreePhase: 18.0,
    maxCurrent: 21.0
  },
  {
    size: 4.0,
    name: '4.0 mm²',
    izSinglePhase: 28.0,
    izThreePhase: 24.0,
    maxCurrent: 28.0
  },
  {
    size: 6.0,
    name: '6.0 mm²',
    izSinglePhase: 36.0,
    izThreePhase: 31.0,
    maxCurrent: 36.0
  },
  {
    size: 10.0,
    name: '10.0 mm²',
    izSinglePhase: 50.0,
    izThreePhase: 44.0,
    maxCurrent: 50.0
  },
  {
    size: 16.0,
    name: '16.0 mm²',
    izSinglePhase: 68.0,
    izThreePhase: 59.0,
    maxCurrent: 68.0
  }
];

/**
 * Get device let-through energy I²t in A²s
 * @param {string} deviceType - 'fuse_gg' | 'mcb_b' | 'mcb_c' | 'mcb_d'
 * @param {number} deviceIn - Rating In in Amperes
 * @returns {number} Let-through energy I²t in A²s
 */
export function getDeviceLetThroughI2t(deviceType = 'mcb_b', deviceIn = 16) {
  if (deviceType === 'fuse_gg') {
    return FUSE_GG_I2T[deviceIn] || Math.round(10 * Math.pow(deviceIn, 2.2));
  }
  // MCB Type B / C / D
  const base = MCB_CLASS3_I2T[deviceIn] || Math.round(150 * Math.pow(deviceIn, 1.7));
  if (deviceType === 'mcb_d') return Math.round(base * 1.25);
  if (deviceType === 'mcb_c') return Math.round(base * 1.1);
  return base;
}

/**
 * Calculate Cable Thermal Withstand Limit k²S² in A²s
 * @param {number} areaSqmm - Conductor cross-section in mm²
 * @param {string} insulationType - 'PVC' (k=115) | 'XLPE' (k=143)
 * @returns {number} k²S² in A²s
 */
export function calculateK2S2(areaSqmm, insulationType = 'PVC') {
  const k = insulationType === 'XLPE' ? K_FACTOR_XLPE : K_FACTOR_PVC;
  return Math.pow(k * areaSqmm, 2);
}

/**
 * Check Protection Coordination & Adiabatic Short-Circuit Withstand
 * Compliant with IEC 60364-4-43 (Protection against overcurrent)
 * 
 * Condition 1 (Continuous Overload): In <= Iz (and Ib <= In)
 * Condition 2 (Adiabatic Short-Circuit): I²t_device <= k²S²
 * 
 * @param {Object} params
 * @param {number} params.currentA - Load current Ib
 * @param {number} params.areaSqmm - Cable cross-section S
 * @param {string} params.systemType - '1ph' | '3ph'
 * @param {string} params.deviceType - 'fuse_gg' | 'mcb_b' | 'mcb_c' | 'mcb_d'
 * @param {number} params.deviceIn - Rating In in Amperes
 * @param {string} params.insulationType - 'PVC' | 'XLPE'


/**
 * Calculate Conductor Resistance
 * R = rho * L / A
 * @param {number} lengthMeters - Cable route length in meters
 * @param {number} areaSqmm - Cross-sectional area in mm²
 * @param {number} rho - Resistivity in Ω·mm²/m (default 0.0175)
 * @returns {number} Resistance in Ohms (Ω)
 */
export function calculateResistance(lengthMeters, areaSqmm, rho = RHO_DEFAULT) {
  if (!areaSqmm || areaSqmm <= 0) return 0;
  return (rho * lengthMeters) / areaSqmm;
}

/**
 * Calculate Conductor Reactance
 * X = 0.08 mΩ/m * L
 * @param {number} lengthMeters - Cable route length in meters
 * @returns {number} Reactance in Ohms (Ω)
 */
export function calculateReactance(lengthMeters) {
  return REACTANCE_PER_METER * lengthMeters;
}

/**
 * Get Iz from IEC table for given cross-section and system type (Method B1)
 * Applies a 0.72 grouping factor if bunched with other circuits.
 * @param {number} areaSqmm - Conductor size (1.5 - 16 mm²)
 * @param {string} systemType - '1ph' or '3ph'
 * @param {boolean} isBunched - Whether bunched with other circuits (applies 0.72 grouping factor)
 * @returns {number} Current capacity Iz in Amperes
 */
export function getIz(areaSqmm, systemType = '3ph', isBunched = false) {
  const match = IEC_CABLE_SIZES.find((c) => Math.abs(c.size - areaSqmm) < 0.1) || IEC_CABLE_SIZES[0];
  const rawIz = systemType === '3ph' ? match.izThreePhase : match.izSinglePhase;
  const groupingFactor = isBunched ? 0.72 : 1.0;
  return Number((rawIz * groupingFactor).toFixed(2));
}

/**
 * Check Protection Coordination & Adiabatic Short-Circuit Withstand
 * Compliant with IEC 60364-4-43 (Protection against overcurrent)
 * 
 * Condition 1 (Continuous Overload): In <= Iz (and Ib <= In)
 * Condition 2 (Adiabatic Short-Circuit): I²t_device <= k²S²
 * 
 * @param {Object} params
 * @param {number} params.currentA - Load current Ib
 * @param {number} params.areaSqmm - Cable cross-section S
 * @param {string} params.systemType - '1ph' | '3ph'
 * @param {string} params.deviceType - 'fuse_gg' | 'mcb_b' | 'mcb_c' | 'mcb_d'
 * @param {number} params.deviceIn - Rating In in Amperes
 * @param {string} params.insulationType - 'PVC' | 'XLPE'
 * @param {boolean} params.isBunched - Whether bunched with other circuits (0.72 factor)
 * @returns {Object} Protection audit results
 */
export function checkProtectionCoordination({
  currentA = 16,
  areaSqmm = 2.5,
  systemType = '3ph',
  deviceType = 'mcb_b',
  deviceIn = 16,
  insulationType = 'PVC',
  isBunched = false
}) {
  const iz = getIz(areaSqmm, systemType, isBunched);
  const k = insulationType === 'XLPE' ? K_FACTOR_XLPE : K_FACTOR_PVC;
  const k2s2 = calculateK2S2(areaSqmm, insulationType);
  const i2tDevice = getDeviceLetThroughI2t(deviceType, deviceIn);

  // 1. Overload Rule: In <= Iz
  // If fuse/MCB In > Iz => Cable will overheat during continuous overload before device trips
  const isOverloadProtected = deviceIn <= iz;
  const isLoadWithinDeviceIn = currentA <= deviceIn;

  // 2. Adiabatic Rule: I²t <= k²S²
  // Under short-circuit, energy let through by device must not exceed cable thermal capacity
  const isAdiabaticProtected = i2tDevice <= k2s2;

  // Overall Protection Status
  const isFullyProtected = isOverloadProtected && isAdiabaticProtected;

  // Generate clear diagnostic failure messages
  let failureReason = null;
  if (!isOverloadProtected && !isAdiabaticProtected) {
    failureReason = `Cable not protected - Fuse/MCB In (${deviceIn}A) > Iz (${iz}A) AND I²t (${i2tDevice.toLocaleString()} A²s) > k²S² (${k2s2.toLocaleString()} A²s)`;
  } else if (!isOverloadProtected) {
    failureReason = `Cable not protected - fuse/MCB rating too big (In = ${deviceIn}A > Iz = ${iz}A)`;
  } else if (!isAdiabaticProtected) {
    failureReason = `Adiabatic limit exceeded - Fuse/MCB let-through I²t (${i2tDevice.toLocaleString()} A²s) > k²S² (${k2s2.toLocaleString()} A²s)`;
  }

  return {
    iz,
    deviceIn,
    currentA,
    k,
    k2s2,
    i2tDevice,
    isOverloadProtected,
    isLoadWithinDeviceIn,
    isAdiabaticProtected,
    isFullyProtected,
    failureReason
  };
}

/**
 * Calculate Voltage Drop (Vd) and Percentage (%Vd)
 * 1-Phase: Vd = I * (R*cosφ + X*sinφ) * 2
 * 3-Phase: Vd = I * (R*cosφ + X*sinφ) * Math.sqrt(3)
 * %Vd = (Vd / V) * 100
 * 
 * @param {Object} params
 * @param {number} params.currentA - Load current in Amperes
 * @param {number} params.lengthM - Cable length in meters
 * @param {number} params.areaSqmm - Cable cross-section in mm²
 * @param {number} params.voltageV - Nominal system voltage (e.g. 230V or 400V)
 * @param {number} params.powerFactor - Load power factor cosφ (0.1 - 1.0, e.g. 0.85)
 * @param {string} params.systemType - '1ph' (single phase) or '3ph' (three phase)
 * @param {number} params.rho - Resistivity Ω·mm²/m (default 0.0175)
 * @param {boolean} params.isBunched - Whether bunched with other circuits (0.72 factor)
 * @returns {Object} Comprehensive calculation results
 */
export function calculateCableSizing({
  currentA = 16,
  lengthM = 30,
  areaSqmm = 2.5,
  voltageV = 400,
  powerFactor = 0.85,
  systemType = '3ph',
  rho = RHO_DEFAULT,
  isBunched = false
}) {
  const R = calculateResistance(lengthM, areaSqmm, rho);
  const X = calculateReactance(lengthM);
  const cosPhi = Math.max(0.1, Math.min(1.0, powerFactor));
  const sinPhi = Math.sqrt(Math.max(0, 1 - cosPhi * cosPhi));

  // Impedance projection per conductor: (R*cosφ + X*sinφ)
  const zEff = R * cosPhi + X * sinPhi;

  // Voltage drop formula
  let vdVolts = 0;
  if (systemType === '3ph') {
    // 3-Phase: Vd = I * (R*cosφ + X*sinφ) * Math.sqrt(3)
    vdVolts = currentA * zEff * Math.sqrt(3);
  } else {
    // 1-Phase: Vd = I * (R*cosφ + X*sinφ) * 2
    vdVolts = currentA * zEff * 2;
  }

  const percentVd = voltageV > 0 ? (vdVolts / voltageV) * 100 : 0;
  const iz = getIz(areaSqmm, systemType, isBunched);
  const isOverloaded = currentA > iz;

  // Losses: P = N * I² * R (N=2 for 1ph loop, N=3 for 3ph)
  const numConductors = systemType === '3ph' ? 3 : 2;
  const lossesWatts = numConductors * Math.pow(currentA, 2) * R;

  // IEC 60364-5-52 Section 525 Limit Check (3% for Lighting / Final Sub-circuits, 5% for Other loads)
  const isVdExceeded3Percent = percentVd > 3.0;
  const isVdExceeded5Percent = percentVd > 5.0;

  return {
    R,
    X,
    zEff,
    vdVolts,
    percentVd,
    iz,
    currentA,
    isOverloaded,
    lossesWatts,
    isVdExceeded3Percent,
    isVdExceeded5Percent,
    receivingEndVoltageV: Math.max(0, voltageV - vdVolts)
  };
}

/**
 * IEC 60364-5-52 Table B.52.14 Ambient Temperature Derating Factor (ref = 30°C)
 */
export function getAmbientDeratingFactor(ambientTempC = 30, insulationType = 'PVC') {
  const maxTemp = insulationType === 'XLPE' ? 90 : 70;
  const tAmb = Math.min(maxTemp - 5, Math.max(10, Number(ambientTempC) || 30));
  return +Math.sqrt((maxTemp - tAmb) / (maxTemp - 30)).toFixed(3);
}

/**
 * IEC copper resistivity at operating temperature theta (alpha_20 = 0.00393 /°C)
 */
export function getThermalResistivity(tempC = 70) {
  return +(RHO_COPPER_20C * (1 + 0.00393 * (Number(tempC) - 20))).toFixed(5);
}

/**
 * Generate Vd vs Length Bar Chart Points for visualization
 * Evaluates voltage drop across a range of lengths (e.g. from 5m to 150m)
 * @param {Object} params - Cable and load configuration
 * @param {number} maxLen - Maximum length to simulate
 * @param {number} step - Step size in meters
 * @returns {Array} List of { lengthM, vdVolts, percentVd, isOverLimit }
 */
export function generateVdLengthCurve(params, maxLen = 120, step = 10) {
  const points = [];
  for (let l = step; l <= maxLen; l += step) {
    const res = calculateCableSizing({ ...params, lengthM: l });
    points.push({
      lengthM: l,
      vdVolts: parseFloat(res.vdVolts.toFixed(2)),
      percentVd: parseFloat(res.percentVd.toFixed(2)),
      isOverLimit: res.percentVd > 3.0
    });
  }
  return points;
}

/**
 * Auto-Size Cable: Suggests and selects the optimal standard cable size
 * that simultaneously satisfies:
 * 1. Iz >= I_load (Thermal continuous capacity with 0.72 factor if bunched)
 * 2. Iz >= In (Overload protection coordination)
 * 3. %Vd <= 3.0% (IEC 60364-5-52 Section 525 limit)
 * 4. k²S² >= I²t (Adiabatic short-circuit withstand)
 * 
 * @param {Object} params
 * @returns {Object} { recommendedSize, isCurrentSizeValid, candidateDetails, reason }
 */
export function autoSizeCable({
  currentA = 16,
  lengthM = 30,
  areaSqmm = 2.5,
  voltageV = 400,
  powerFactor = 0.85,
  systemType = '3ph',
  deviceType = 'mcb_b',
  deviceIn = 16,
  insulationType = 'PVC',
  rho = RHO_DEFAULT,
  isBunched = false
}) {
  const candidates = IEC_CABLE_SIZES.map((cable) => {
    const sizing = calculateCableSizing({
      currentA,
      lengthM,
      areaSqmm: cable.size,
      voltageV,
      powerFactor,
      systemType,
      rho,
      isBunched
    });

    const protection = checkProtectionCoordination({
      currentA,
      areaSqmm: cable.size,
      systemType,
      deviceType,
      deviceIn,
      insulationType,
      isBunched
    });

    const passThermal = !sizing.isOverloaded;
    const passVd = !sizing.isVdExceeded3Percent;
    const passProtectionIn = protection.isOverloadProtected;
    const passAdiabatic = protection.isAdiabaticProtected;

    const passAll = passThermal && passVd && passProtectionIn && passAdiabatic;

    return {
      size: cable.size,
      name: cable.name,
      iz: sizing.iz,
      percentVd: sizing.percentVd,
      vdVolts: sizing.vdVolts,
      k2s2: protection.k2s2,
      i2tDevice: protection.i2tDevice,
      passThermal,
      passVd,
      passProtectionIn,
      passAdiabatic,
      passAll
    };
  });

  const optimalCandidate = candidates.find((c) => c.passAll);
  const currentCandidate = candidates.find((c) => c.size === areaSqmm) || candidates[0];

  let reason = '';
  if (optimalCandidate) {
    if (optimalCandidate.size === areaSqmm) {
      reason = `${areaSqmm} mm² is already optimal and fully compliant (Vd = ${currentCandidate.percentVd.toFixed(2)}% ≤ 3%, Iz = ${currentCandidate.iz}A${isBunched ? ' [0.72 bunched]' : ''}, k²S² = ${currentCandidate.k2s2.toLocaleString()} A²s).`;
    } else {
      reason = `${optimalCandidate.size} mm² is the minimum size that passes all checks: Iz = ${optimalCandidate.iz}A${isBunched ? ' [0.72 bunched]' : ''} ≥ ${Math.max(currentA, deviceIn)}A, %Vd = ${optimalCandidate.percentVd.toFixed(2)}% ≤ 3%, and k²S² = ${optimalCandidate.k2s2.toLocaleString()} A²s ≥ ${optimalCandidate.i2tDevice.toLocaleString()} A²s.`;
    }
  } else {
    reason = `No standard single cable up to 16 mm² satisfies all conditions at ${lengthM}m / ${currentA}A. Consider parallel runs, shortening the route, or step-up distribution.`;
  }

  return {
    recommendedSize: optimalCandidate ? optimalCandidate.size : 16.0,
    isCurrentSizeValid: currentCandidate.passAll,
    currentCandidate,
    optimalCandidate,
    candidates,
    reason
  };
}
