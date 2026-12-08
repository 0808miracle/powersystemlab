/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * IEEE 1584-2018 Arc Flash Incident Energy & Boundary Physics Engine
 * Standard for Performing Arc-Flash Hazard Calculations
 * and NFPA 70E (Standard for Electrical Safety in the Workplace)
 */

/**
 * Electrode Configuration Coefficients for IEEE 1584-2018
 * - VCB: Vertical Conductors in Box
 * - VCBB: Vertical Terminated in Box
 * - HCB: Horizontal Conductors in Box
 */
export const electrodeConfigs = {
  VCB: {
    name: 'VCB (Vertical Conductors in Box)',
    K: -0.153,
    k1: -0.555,
    k3: 1.081,
    x: 1.473
  },
  VCBB: {
    name: 'VCBB (Vertical Terminated in Box)',
    K: -0.089,
    k1: -0.490,
    k3: 1.081,
    x: 1.473
  },
  HCB: {
    name: 'HCB (Horizontal Conductors in Box)',
    K: -0.224,
    k1: -0.410,
    k3: 1.081,
    x: 1.641
  },
  VOA: {
    name: 'VOA (Vertical Conductors in Open Air)',
    K: -0.153,
    k1: -0.792,
    k3: 1.081,
    x: 2.000
  },
  HOA: {
    name: 'HOA (Horizontal Conductors in Open Air)',
    K: -0.224,
    k1: -0.706,
    k3: 1.081,
    x: 2.000
  }
};

/**
 * Calculates IEEE 1584-2018 Arc Flash Parameters
 * 
 * @param {object} params
 * @param {number} params.voltageV System Voltage in Volts (e.g. 208, 480, 600)
 * @param {number} params.boltedFaultKa Bolted Fault Current Ibf in kA (1 to 50 kA)
 * @param {number} params.clearingTimeSec Arc Duration t in seconds (0.05 to 1.0 s)
 * @param {number} params.gapMm Conductor Gap G in mm (13 to 32 mm)
 * @param {number} params.workingDistanceMm Working Distance D in mm (300 to 1200 mm)
 * @param {string} params.electrodeConfig 'VCB', 'VCBB', or 'HCB'
 * @param {string} params.config Legacy enclosure type 'box' or 'open_air'
 * @param {string} params.grounding 'solidly_grounded' or 'ungrounded'
 * @returns {object}
 */
export function calculateArcFlash({
  voltageV = 480,
  boltedFaultKa = 25,
  clearingTimeSec = 0.20,
  gapMm = 25,
  workingDistanceMm = 450,
  electrodeConfig = 'VCB',
  config = 'box',
  grounding = 'solidly_grounded'
}) {
  const vKv = voltageV / 1000;
  const Ibf = Math.max(0.1, boltedFaultKa);
  const t = Math.max(0.01, clearingTimeSec);
  const G = Math.max(5, gapMm);
  const D = Math.max(100, workingDistanceMm);

  // Normalize electrodeConfig choice (default VCB)
  const validConfigKey = electrodeConfigs[electrodeConfig] ? electrodeConfig : 'VCB';
  const cfgParams = electrodeConfigs[validConfigKey];

  const K = cfgParams.K;
  const k1 = cfgParams.k1;
  const k3 = cfgParams.k3;
  const x = cfgParams.x;

  // 1. IEEE 1584-2018 Arcing Current (Ia) Equation:
  // lg(Ia) = K + 0.662*lg(Ibf) + 0.0966*V + 0.000526*G + 0.5588*V*lg(Ibf) - 0.00304*G*lg(Ibf)
  const lgIbf = Math.log10(Ibf);

  const lgIa = K + 
    0.662 * lgIbf + 
    0.0966 * vKv + 
    0.000526 * G + 
    0.5588 * vKv * lgIbf - 
    0.00304 * G * lgIbf;

  const arcingCurrentKa = Math.pow(10, lgIa);

  // 2. IEEE 1584-2018 Incident Energy Normalization (En):
  // lg(En) = k1 + k2 + k3*lg(Ia) + 0.0011*G
  const k2 = grounding === 'solidly_grounded' ? -0.113 : 0.0;
  const lgIaVal = Math.log10(Math.max(0.01, arcingCurrentKa));

  const lgEn = k1 + k2 + k3 * lgIaVal + 0.0011 * G;
  const En = Math.pow(10, lgEn); // Normalized energy baseline

  // 3. Incident Energy E at Working Distance D (cal/cm² & J/cm²):
  // E = En * (t / 0.2) * (610^x / D^x)
  const distFactor = Math.pow(610 / D, x);
  const timeFactor = t / 0.2;

  const incidentEnergyCal = En * timeFactor * distFactor;
  const incidentEnergyJ = incidentEnergyCal * 4.184;

  // 4. Arc Flash Boundary (DB in mm) for Eb = 1.2 cal/cm²
  const EbCal = 1.2;
  const boundaryDistMm = Math.pow(
    (En * timeFactor * Math.pow(610, x)) / EbCal,
    1 / x
  );

  // 5. Shock Boundaries per NFPA 70E Table 130.4(E)(a)
  const limitedApproachMm = 1000;
  const restrictedApproachMm = 300;

  // 6. NFPA 70E PPE Category Determination (0 to 4 & Extreme Danger)
  let ppeCategory = 0;
  let ppeRatingMinCal = 1.2;
  let ppeColor = '#10B981'; // Green
  let ppeRiskLevel = 'PPE Category 0 (≤ 1.2 cal/cm²)';
  let isDangerous = incidentEnergyCal > 40.0;
  let ppeSummary = 'Non-melting or untreated natural fiber long-sleeve shirt and long pants, safety glasses, hearing protection, leather gloves.';

  if (incidentEnergyCal <= 1.2) {
    ppeCategory = 0;
    ppeRatingMinCal = 1.2;
    ppeColor = '#10B981'; // Green
    ppeRiskLevel = 'PPE Category 0 (≤ 1.2 cal/cm²)';
    ppeSummary = 'Untreated natural fiber clothing, safety glasses, hearing protection, and leather gloves as needed.';
  } else if (incidentEnergyCal <= 4.0) {
    ppeCategory = 1;
    ppeRatingMinCal = 4;
    ppeColor = '#3B82F6'; // Blue
    ppeRiskLevel = 'PPE Category 1 (1.2 - 4 cal/cm²)';
    ppeSummary = 'Arc-rated clothing (min 4 cal/cm²), arc-rated face shield or arc hood, safety glasses, hearing protection, heavy leather gloves.';
  } else if (incidentEnergyCal <= 8.0) {
    ppeCategory = 2;
    ppeRatingMinCal = 8;
    ppeColor = '#F59E0B'; // Amber / Orange
    ppeRiskLevel = 'PPE Category 2 (4 - 8 cal/cm²)';
    ppeSummary = 'Arc-rated clothing (min 8 cal/cm²), arc flash suit hood or face shield + balaclava, heavy leather gloves, safety glasses & hearing protection.';
  } else if (incidentEnergyCal <= 25.0) {
    ppeCategory = 3;
    ppeRatingMinCal = 25;
    ppeColor = '#F97316'; // Orange-Red
    ppeRiskLevel = 'PPE Category 3 (8 - 25 cal/cm²)';
    ppeSummary = 'Arc flash suit (min 25 cal/cm²), arc flash suit hood, rubber insulating gloves with leather protectors, safety glasses & hearing protection.';
  } else if (incidentEnergyCal <= 40.0) {
    ppeCategory = 4;
    ppeRatingMinCal = 40;
    ppeColor = '#EF4444'; // Red
    ppeRiskLevel = 'PPE Category 4 (25 - 40 cal/cm²)';
    ppeSummary = 'Arc flash suit (min 40 cal/cm²), arc flash suit hood, rubber insulating gloves with leather protectors, safety glasses & hearing protection.';
  } else {
    ppeCategory = 4; // Exceeds Cat 4
    ppeRatingMinCal = 40;
    ppeColor = '#DC2626'; // Red / Crimson
    ppeRiskLevel = 'DANGER: >40 cal/cm²';
    isDangerous = true;
    ppeSummary = 'DANGER: >40 cal/cm². NFPA 70E prohibits energized work. De-energize required.';
  }

  // 7. Threshold Indicators
  let energyColor = '#10B981'; // Green
  let energyTailwindText = 'text-emerald-400';
  let energyTailwindBg = 'bg-emerald-950/80';
  let energyTailwindBorder = 'border-emerald-500/60';
  let energyThresholdLabel = 'Cat 0 (≤ 1.2 cal/cm²)';

  if (incidentEnergyCal <= 1.2) {
    energyColor = '#10B981';
    energyTailwindText = 'text-emerald-400';
    energyTailwindBg = 'bg-emerald-950/80';
    energyTailwindBorder = 'border-emerald-500/60';
    energyThresholdLabel = 'Cat 0 (≤ 1.2 cal/cm²)';
  } else if (incidentEnergyCal <= 4.0) {
    energyColor = '#3B82F6';
    energyTailwindText = 'text-blue-400';
    energyTailwindBg = 'bg-blue-950/80';
    energyTailwindBorder = 'border-blue-500/60';
    energyThresholdLabel = 'Cat 1 (1.2 - 4 cal/cm²)';
  } else if (incidentEnergyCal <= 8.0) {
    energyColor = '#EAB308';
    energyTailwindText = 'text-yellow-400';
    energyTailwindBg = 'bg-yellow-950/80';
    energyTailwindBorder = 'border-yellow-500/60';
    energyThresholdLabel = 'Cat 2 (4 - 8 cal/cm²)';
  } else if (incidentEnergyCal <= 25.0) {
    energyColor = '#F97316';
    energyTailwindText = 'text-orange-500';
    energyTailwindBg = 'bg-orange-950/80';
    energyTailwindBorder = 'border-orange-500/60';
    energyThresholdLabel = 'Cat 3 (8 - 25 cal/cm²)';
  } else if (incidentEnergyCal <= 40.0) {
    energyColor = '#EF4444';
    energyTailwindText = 'text-red-500';
    energyTailwindBg = 'bg-red-950/80';
    energyTailwindBorder = 'border-red-500/60';
    energyThresholdLabel = 'Cat 4 (25 - 40 cal/cm²)';
  } else {
    energyColor = '#DC2626';
    energyTailwindText = 'text-red-600 animate-pulse';
    energyTailwindBg = 'bg-red-950/90';
    energyTailwindBorder = 'border-red-600';
    energyThresholdLabel = 'DANGER (>40 cal/cm²)';
  }

  // Required PPE Equipment Checklist
  const ppeItems = [
    {
      id: 'hard_hat',
      name: 'Hard Hat (Class E / 20kV)',
      standard: 'ANSI Z89.1 Class E',
      required: true,
      icon: 'hard_hat',
      level: 'Mandatory',
      desc: 'Dielectric industrial safety helmet protecting head from arc blast & impact.'
    },
    {
      id: 'safety_glasses',
      name: 'Safety Glasses / Goggles',
      standard: 'ANSI Z87.1',
      required: true,
      icon: 'glasses',
      level: 'Mandatory',
      desc: 'UV-absorbing side shield protective eyewear.'
    },
    {
      id: 'face_protection',
      name: incidentEnergyCal <= 4.0 ? 'Safety Glasses' : incidentEnergyCal <= 8.0 ? 'Arc Face Shield & Balaclava' : 'Full Arc Flash Hood',
      standard: `Min ${ppeRatingMinCal} cal/cm²`,
      required: incidentEnergyCal > 1.2,
      icon: 'shield',
      level: incidentEnergyCal <= 1.2 ? 'Cat 0' : `Min ${ppeRatingMinCal} cal`,
      desc: incidentEnergyCal <= 8.0 
        ? 'Arc-rated 8 cal/cm² wrap-around face shield with balaclava hood.' 
        : 'Full 40 cal/cm² dual-lens arc flash hood with fresh air ventilation.'
    },
    {
      id: 'body_protection',
      name: incidentEnergyCal <= 1.2 ? 'Natural Fiber Clothing' : incidentEnergyCal <= 4.0 ? 'Arc-Rated Shirt & Pants' : incidentEnergyCal <= 8.0 ? 'Cat 2 Arc Coverall' : 'Arc Flash Suit Jacket & Bibs',
      standard: `NFPA 70E Cat ${ppeCategory} (min ${ppeRatingMinCal} cal)`,
      required: true,
      icon: 'suit',
      level: `Cat ${ppeCategory} (${ppeRatingMinCal} cal)`,
      desc: incidentEnergyCal <= 8.0 
        ? 'Arc-rated long-sleeve cotton/aramid clothing.' 
        : 'Multi-layer 40 cal/cm² flash suit with hook-and-loop closure.'
    },
    {
      id: 'gloves',
      name: 'Rubber Insulated Gloves + Leather Protectors',
      standard: voltageV > 500 ? 'ASTM D120 Class 0 (1000V)' : 'ASTM D120 Class 00 (500V)',
      required: true,
      icon: 'gloves',
      level: voltageV > 500 ? 'Class 0' : 'Class 00',
      desc: 'Dielectric rubber insulating gloves with heavy grain cowhide/goatskin outer protectors.'
    },
    {
      id: 'hearing_protection',
      name: 'Ear Canal Inserts / Ear Plugs',
      standard: 'NRR ≥ 25dB',
      required: true,
      icon: 'hearing',
      level: 'Mandatory',
      desc: 'Acoustic attenuation against >140dB supersonic arc blast pressure wave.'
    },
    {
      id: 'leather_boots',
      name: 'EH Rated Leather Safety Boots',
      standard: 'ASTM F2413 EH',
      required: true,
      icon: 'boots',
      level: 'Mandatory',
      desc: 'Dielectric electrical hazard steel/composite toe leather footwear.'
    }
  ];

  return {
    voltageV,
    vKv: Number(vKv.toFixed(3)),
    boltedFaultKa: Number(Ibf.toFixed(1)),
    clearingTimeSec: Number(t.toFixed(3)),
    gapMm: Number(G.toFixed(1)),
    workingDistanceMm: Number(D.toFixed(0)),
    electrodeConfig: validConfigKey,
    electrodeConfigName: cfgParams.name,
    config,
    grounding,
    arcingCurrentKa: Number(arcingCurrentKa.toFixed(2)),
    normalizedEnergyEn: Number(En.toFixed(3)),
    distExponentX: x,
    incidentEnergyJ: Number(incidentEnergyJ.toFixed(2)),
    incidentEnergyCal: Number(incidentEnergyCal.toFixed(2)),
    boundaryDistMm: Number(boundaryDistMm.toFixed(0)),
    boundaryDistInches: Number((boundaryDistMm / 25.4).toFixed(1)),
    boundaryDistFeet: Number((boundaryDistMm / 304.8).toFixed(2)),
    limitedApproachMm,
    restrictedApproachMm,
    ppeCategory,
    ppeRatingMinCal,
    ppeColor,
    ppeRiskLevel,
    ppeSummary,
    isDangerous,
    radiationColor: energyColor,
    energyColor,
    energyTailwindText,
    energyTailwindBg,
    energyTailwindBorder,
    energyThresholdLabel,
    ppeItems
  };
}

/**
 * Generates Energy vs Clearing Time Data Series for Recharts
 * @param {object} baseParams
 * @returns {Array<object>}
 */
export function generateEnergyVsTimeCurve(baseParams) {
  const steps = 25;
  const minT = 0.05;
  const maxT = 1.0;
  const data = [];

  for (let i = 0; i <= steps; i++) {
    const t = minT + (i / steps) * (maxT - minT);
    const res = calculateArcFlash({
      ...baseParams,
      clearingTimeSec: t
    });

    data.push({
      clearingTime: Number(t.toFixed(3)),
      clearingTimeMs: Number((t * 1000).toFixed(0)),
      incidentEnergyCal: res.incidentEnergyCal,
      boundaryDistMm: res.boundaryDistMm,
      cat1Limit: 4.0,
      cat2Limit: 8.0,
      cat3Limit: 25.0,
      cat4Limit: 40.0
    });
  }

  return data;
}

/**
 * Generates Energy vs Distance Data Series for Recharts
 * @param {object} baseParams
 * @returns {Array<object>}
 */
export function generateEnergyVsDistanceCurve(baseParams) {
  const steps = 30;
  const minD = 200;
  const maxD = 1800;
  const data = [];

  for (let i = 0; i <= steps; i++) {
    const d = minD + (i / steps) * (maxD - minD);
    const res = calculateArcFlash({
      ...baseParams,
      workingDistanceMm: d
    });

    data.push({
      distanceMm: Number(d.toFixed(0)),
      distanceInches: Number((d / 25.4).toFixed(1)),
      incidentEnergyCal: res.incidentEnergyCal,
      secondDegreeBurnLimit: 1.2
    });
  }

  return data;
}

/**
 * IEEE 1584-2018 Enclosure Size Correction Factor (CF)
 * Reference standard enclosure = 508 x 508 x 508 mm (20" x 20" x 20") -> CF = 1.0
 */
export function calculateEnclosureCF({ widthMm = 508, heightMm = 508, depthMm = 508, electrodeConfig = 'VCB' }) {
  if (electrodeConfig === 'VOA' || electrodeConfig === 'HOA') return 1.0;
  const ees = (Number(widthMm) + Number(heightMm)) / 2;
  const cf = Math.max(0.75, Math.min(1.35, 508 / Math.max(300, ees)));
  return +cf.toFixed(3);
}

/**
 * IEEE 1584-2018 Minimum Arcing Current (Iarc_min) for Worst-Case Clearing Time Check
 */
export function calculateReducedArcingCurrent(arcingCurrentKa, variationFactor = 0.85) {
  return +(Number(arcingCurrentKa) * Number(variationFactor)).toFixed(3);
}
