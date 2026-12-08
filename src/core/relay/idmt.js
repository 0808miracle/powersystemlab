/**
 * IEC 60255 & IEEE C37.112 IDMT Relay Curve Engine
 * Inverse Definite Minimum Time (IDMT) Overcurrent Protection
 */

export const curves = {
  SI: { 
    a: 0.02, 
    b: 0.14, 
    name: 'Standard Inverse (SI)', 
    formula: 't = TDS × 0.14 / (PSM^0.02 - 1) + 0.03',
    color: '#3B82F6' // Blue
  },
  VI: { 
    a: 1.0, 
    b: 13.5, 
    name: 'Very Inverse (VI)', 
    formula: 't = TDS × 13.5 / (PSM^1.0 - 1) + 0.03',
    color: '#10B981' // Emerald
  },
  EI: { 
    a: 2.0, 
    b: 80.0, 
    name: 'Extremely Inverse (EI)', 
    formula: 't = TDS × 80.0 / (PSM^2.0 - 1) + 0.03',
    color: '#EC4899' // Pink
  },
  LTI: { 
    a: 1.0, 
    b: 120.0, 
    name: 'Long Time Inverse (LTI)', 
    formula: 't = TDS × 120.0 / (PSM^1.0 - 1) + 0.03',
    color: '#F59E0B' // Amber
  },
  IEEE_MI: {
    a: 0.02,
    b: 0.0515,
    c: 0.114,
    name: 'IEEE Moderately Inverse',
    formula: 't = TDS × [0.0515 / (PSM^0.02 - 1) + 0.114]',
    color: '#8B5CF6'
  },
  IEEE_VI: {
    a: 2.0,
    b: 19.61,
    c: 0.491,
    name: 'IEEE Very Inverse',
    formula: 't = TDS × [19.61 / (PSM^2 - 1) + 0.491]',
    color: '#06B6D4'
  },
  IEEE_EI: {
    a: 2.0,
    b: 28.2,
    c: 0.1217,
    name: 'IEEE Extremely Inverse',
    formula: 't = TDS × [28.2 / (PSM^2 - 1) + 0.1217]',
    color: '#EF4444'
  }
};

/**
 * Calculate Relay Trip Time (IEC 60255 Standard formula + mechanism time)
 * @param {number} I - Current (Amperes or PSM if Ipickup is 1)
 * @param {number} Ipickup - Pickup Current Setting in same unit as I
 * @param {number} TDS - Time Dial Setting / Time Multiplier Setting (0.05 to 1.0)
 * @param {string} curve - 'SI' | 'VI' | 'EI' | 'LTI' | 'IEEE_MI' | 'IEEE_VI' | 'IEEE_EI'
 * @returns {number} Operating time in seconds, or Infinity if M <= 1
 */
export function tripTime(I, Ipickup, TDS, curve = 'SI') {
  const M = I / Ipickup;
  if (M <= 1.0001) return Infinity;
  
  const curveConfig = curves[curve] || curves.SI;
  const { a, b, c } = curveConfig;

  // Standard IEC formula with 30ms mechanism/breaker offset
  if (c !== undefined) {
    // IEEE formulation
    return (b / (Math.pow(M, a) - 1) + c) * TDS + 0.03;
  }
  
  return (b / (Math.pow(M, a) - 1)) * TDS + 0.03;
}

/**
 * Calculate Plug Setting Multiplier (PSM)
 * PSM = I / (Is * (CTprimary / CTsecondary))
 * Or if Is is a multiplier of CT primary: PSM = I / (Is * CTprimary)
 */
export function calculatePSM(I, Is, CTprimary = 100, CTsecondary = 5) {
  // If Is is in secondary amps (e.g. 2.5A to 10A):
  // pickupPrimary = Is * (CTprimary / CTsecondary)
  // If Is is already a normalized per-unit multiplier (e.g. 0.5 to 2.0):
  // pickupPrimary = Is * CTprimary
  const pickupPrimary = Is <= 3.0 
    ? Is * CTprimary 
    : Is * (CTprimary / CTsecondary);

  if (pickupPrimary <= 0) return 0;
  return I / pickupPrimary;
}

/**
 * Generate TCC Curve Points mapped by PSM (X: 1.05 to 20, Y: Time)
 * Perfect for log-log PSM 1-20 vs 0.1-10s live responsive charts
 */
export function generatePsmTccPoints(curve = 'SI', TDS = 0.3, numPoints = 80) {
  const points = [];
  const minPsm = 1.05;
  const maxPsm = 20.0;
  
  const logMin = Math.log10(minPsm);
  const logMax = Math.log10(maxPsm);
  const step = (logMax - logMin) / (numPoints - 1);

  for (let i = 0; i < numPoints; i++) {
    const psm = Math.pow(10, logMin + i * step);
    const timeSec = tripTime(psm, 1.0, TDS, curve);
    
    if (isFinite(timeSec) && timeSec > 0.01 && timeSec < 100) {
      points.push({
        psm: parseFloat(psm.toFixed(3)),
        timeSec: parseFloat(timeSec.toFixed(4))
      });
    }
  }

  return points;
}

/**
 * IEC 60255-151 / IEEE C37.112 IDMT Reset Time (when M = I/Ipickup < 1.0)
 * tr = TDS * kr / (1 - M^2)
 */
export function resetTime(I, Ipickup, TDS = 0.3, curve = 'SI') {
  const M = Ipickup > 0 ? I / Ipickup : 0;
  if (M >= 1.0) return Infinity;
  const krMap = { SI: 13.5, VI: 43.2, EI: 58.2, LTI: 80.0, IEEE_MI: 4.85, IEEE_VI: 21.6, IEEE_EI: 29.1 };
  const kr = krMap[curve] || 13.5;
  return Number(((TDS * kr) / Math.max(0.05, 1 - M * M)).toFixed(3));
}

/**
 * CT Knee-Point Saturation Check (Vk >= Isec * (Rct + Rb))
 */
export function checkCtSaturation({ faultCurrentA = 1000, ctPrimaryA = 100, ctSecondaryA = 5, rctOhms = 0.4, burdenOhms = 1.0, kneeVoltageV = 150 }) {
  const iSec = (Number(faultCurrentA) / Math.max(1, Number(ctPrimaryA))) * Number(ctSecondaryA);
  const vRequired = iSec * (Number(rctOhms) + Number(burdenOhms));
  const isSaturated = vRequired > Number(kneeVoltageV);
  return {
    iSec: +iSec.toFixed(1),
    vRequired: +vRequired.toFixed(1),
    kneeVoltageV: Number(kneeVoltageV),
    isSaturated,
    marginPct: +(((Number(kneeVoltageV) - vRequired) / Math.max(1, Number(kneeVoltageV))) * 100).toFixed(1)
  };
}
