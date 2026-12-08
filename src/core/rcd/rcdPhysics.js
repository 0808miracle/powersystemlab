/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * RCD Physics & Standards Engine (IEC 61008-1, IEC 61009-1, IEC 62423, IEC 60479-1)
 * Models Core Balance CT flux, residual differential current Id = IL - IN,
 * tripping thresholds, tripping times, and human ventricular fibrillation risk zones.
 */

export const RCD_TYPES = {
  AC: {
    id: 'AC',
    name: 'Type AC',
    standard: 'IEC 61008-1',
    symbol: '∿',
    label: 'Sinusoidal AC Only',
    description: 'Trips for sudden or slowly rising sinusoidal AC residual currents. Blinded/saturated by DC.',
    detectsAc: true,
    detectsPulsedDc: false,
    detectsSmoothDc: false,
    detectsHighFreq: false,
    color: '#3B82F6',
    allowedApplications: 'Resistive loads (heaters, incandescent lamps). Prohibited in several EU countries for modern appliances with electronics.'
  },
  A: {
    id: 'A',
    name: 'Type A',
    standard: 'IEC 61008-1 / IEC 61009-1',
    symbol: '∿ + ⎍',
    label: 'AC + Pulsed DC',
    description: 'Trips for sinusoidal AC and pulsating DC residual currents with smooth DC up to 6 mA.',
    detectsAc: true,
    detectsPulsedDc: true,
    detectsSmoothDc: false,
    detectsHighFreq: false,
    color: '#10B981',
    allowedApplications: 'Standard modern domestic & commercial circuits (computers, TVs, LED drivers, washing machines).'
  },
  F: {
    id: 'F',
    name: 'Type F',
    standard: 'IEC 62423',
    symbol: '∿ + ⎍ + ≋',
    label: 'Type A + Mixed Frequency (10Hz–1kHz)',
    description: 'Trips for Type A plus composite residual currents from single-phase frequency converters.',
    detectsAc: true,
    detectsPulsedDc: true,
    detectsSmoothDc: false,
    detectsHighFreq: true,
    color: '#8B5CF6',
    allowedApplications: 'Heat pumps, variable speed washing machines, swimming pool pumps, single-phase VFDs.'
  },
  B: {
    id: 'B',
    name: 'Type B',
    standard: 'IEC 62423',
    symbol: '∿ + ⎍ + ⎓',
    label: 'All AC/DC + Smooth DC + High Freq',
    description: 'Trips for sinusoidal AC, pulsating DC, composite frequencies, and smooth pure DC up to 100 kHz.',
    detectsAc: true,
    detectsPulsedDc: true,
    detectsSmoothDc: true,
    detectsHighFreq: true,
    color: '#EC4899',
    allowedApplications: 'EV chargers (mode 3/4), 3-phase inverters, Solar PV battery storage, MRI medical equipment.'
  }
};

export const RCD_RATINGS_IN = [25, 40, 63]; // Rated operational current (A)

export const RCD_SENSITIVITIES = [
  {
    valueMa: 30,
    valueA: 0.030,
    label: '30 mA',
    category: 'Life Safety (Direct & Indirect Contact)',
    purpose: 'Mandatory for socket-outlets ≤ 32A and bathrooms (IEC 60364-4-41)',
    color: '#10B981',
    isPersonalProtection: true
  },
  {
    valueMa: 100,
    valueA: 0.100,
    label: '100 mA',
    category: 'Supplementary Equipment Protection',
    purpose: 'Sub-distribution feeders, fixed equipment with high earth leakage',
    color: '#3B82F6',
    isPersonalProtection: false
  },
  {
    valueMa: 300,
    valueA: 0.300,
    label: '300 mA',
    category: 'Fire Hazard Protection (IEC 60364-4-42)',
    purpose: 'Prevents electrical fires caused by insulation arc faults (500A/300mA limit)',
    color: '#F59E0B',
    isPersonalProtection: false
  }
];

export const FAULT_WAVEFORMS = {
  ac: {
    id: 'ac',
    label: 'Pure AC Sine (50 Hz)',
    desc: 'Standard resistive insulation breakdown',
    typeCompatibility: ['AC', 'A', 'F', 'B']
  },
  pulsed_dc: {
    id: 'pulsed_dc',
    label: 'Pulsated Half-Wave DC',
    desc: 'Rectified electronic power supply fault (Type AC fails to trip)',
    typeCompatibility: ['A', 'F', 'B']
  },
  high_freq: {
    id: 'high_freq',
    label: 'Composite Multi-Frequency (VFD Inverter)',
    desc: 'Variable speed heat pump/inverter fault (Type AC & A blind)',
    typeCompatibility: ['F', 'B']
  },
  smooth_dc: {
    id: 'smooth_dc',
    label: 'Smooth Pure DC',
    desc: 'EV Battery / Solar PV DC bus fault (Only Type B detects)',
    typeCompatibility: ['B']
  }
};

/**
 * Calculates whether the RCD detects the specific leakage waveform given its Type
 */
export function canRcdDetectWaveform(rcdTypeId, waveformId) {
  const rcd = RCD_TYPES[rcdTypeId];
  if (!rcd) return false;

  if (waveformId === 'ac') return rcd.detectsAc;
  if (waveformId === 'pulsed_dc') return rcd.detectsPulsedDc;
  if (waveformId === 'high_freq') return rcd.detectsHighFreq;
  if (waveformId === 'smooth_dc') return rcd.detectsSmoothDc;
  return true;
}

/**
 * Evaluates physiological hazard zone for human body per IEC 60479-1
 * based on body current in mA and duration in ms.
 */
export function getIec60479BodyZone(bodyCurrentMa, durationMs = 40) {
  if (bodyCurrentMa < 0.5) {
    return {
      zone: 'AC-1',
      name: 'Imperceptible',
      dangerLevel: 'SAFE',
      description: 'Threshold of perception. No physiological reaction.',
      color: '#10B981',
      bgClass: 'bg-emerald-950 text-emerald-300 border-emerald-700'
    };
  }
  if (bodyCurrentMa <= 10) {
    return {
      zone: 'AC-2',
      name: 'Perceptible (Safe)',
      dangerLevel: 'LOW RISK',
      description: 'Perception threshold. Involuntary tingling, but can let go freely. No harmful effect.',
      color: '#3B82F6',
      bgClass: 'bg-blue-950 text-blue-300 border-blue-700'
    };
  }
  if (bodyCurrentMa <= 30) {
    return {
      zone: 'AC-3',
      name: 'Muscular Contraction',
      dangerLevel: 'MODERATE RISK',
      description: 'Involuntary muscular contractions ("can\'t let go" threshold). Reversible with no ventricular fibrillation.',
      color: '#F59E0B',
      bgClass: 'bg-amber-950 text-amber-300 border-amber-700'
    };
  }
  // Above 30mA: Danger of ventricular fibrillation
  return {
    zone: 'AC-4',
    name: 'Ventricular Fibrillation Hazard!',
    dangerLevel: 'FATAL / CRITICAL',
    description: 'High probability of ventricular fibrillation, cardiac arrest, and burns if not disconnected within 40 ms.',
    color: '#EF4444',
    bgClass: 'bg-red-950 text-red-300 border-red-700'
  };
}

/**
 * Calculates RCD tripping time in ms per IEC 61008-1 Table 1 & user specifications
 * Logic: if leakage >= IΔn => trip 0.03s (30 ms) for 30mA.
 * Type AC only AC leak, Type A AC+pulsating DC, Type B smooth DC.
 */
export function calculateRcdTripTime(leakageMa, sensitivityMa, isTypeDetected = true) {
  if (!isTypeDetected) {
    return {
      willTrip: false,
      tripTimeMs: null,
      tripTimeSec: null,
      reason: 'RCD Blinded: Current waveform not detectable by selected RCD Type (e.g. Type AC blinded by DC, Type A blinded by smooth DC).'
    };
  }

  // If leakage >= IΔn => trip
  if (leakageMa >= sensitivityMa) {
    // 30mA RCD standard disconnection time: 0.03s (30 ms)
    const tripTimeMs = sensitivityMa === 30 ? 30 : (sensitivityMa === 100 ? 35 : 40);
    const tripTimeSec = (tripTimeMs / 1000).toFixed(3);

    return {
      willTrip: true,
      tripTimeMs,
      tripTimeSec: parseFloat(tripTimeSec),
      reason: `Leakage (${leakageMa.toFixed(1)} mA) ≥ IΔn (${sensitivityMa} mA). Toroid flux triggered polarized trip latch in ${tripTimeSec}s (${tripTimeMs} ms).`
    };
  }

  // Non-tripping range: below IΔn
  return {
    willTrip: false,
    tripTimeMs: null,
    tripTimeSec: null,
    reason: `Leakage (${leakageMa.toFixed(1)} mA) < IΔn (${sensitivityMa} mA). Toroid residual flux below magnetic trip threshold.`
  };
}

/**
 * Evaluates RCD compliance against IEC 61008-1 Table 1 operating time limits:
 * - 0.5 x IΔn: Must NOT trip (non-operating threshold)
 * - 1.0 x IΔn: Must trip <= 300 ms
 * - 2.0 x IΔn: Must trip <= 150 ms
 * - 5.0 x IΔn: Must trip <= 40 ms
 */
export function evaluateIec61008Compliance(leakageMa, sensitivityMa, tripTimeMs = null, isTypeDetected = true) {
  const ratio = sensitivityMa > 0 ? leakageMa / sensitivityMa : 0;
  if (!isTypeDetected) {
    return { compliant: false, maxLimitMs: null, gate: 'Waveform Blindness', status: 'FAIL: RCD Blinded' };
  }
  if (ratio <= 0.5) {
    const ok = tripTimeMs === null;
    return { compliant: ok, maxLimitMs: null, gate: '0.5×IΔn Non-Trip', status: ok ? 'PASS: Holds Safely' : 'FAIL: Nuisance Trip' };
  }
  const maxLimitMs = ratio >= 5 ? 40 : ratio >= 2 ? 150 : 300;
  if (ratio < 1.0) {
    return { compliant: true, maxLimitMs: 300, gate: '0.5–1.0×IΔn Band', status: 'PASS: Permissible Band' };
  }
  const ok = tripTimeMs !== null && tripTimeMs <= maxLimitMs;
  return {
    compliant: ok,
    maxLimitMs,
    gate: ratio >= 5 ? '5×IΔn (≤40ms)' : ratio >= 2 ? '2×IΔn (≤150ms)' : '1×IΔn (≤300ms)',
    status: ok ? `PASS (${tripTimeMs}ms ≤ ${maxLimitMs}ms)` : `FAIL (>${maxLimitMs}ms)`
  };
}

/**
 * Direct Contact Protection Evaluation per IEC 60364-4-41:
 * Only 30mA (IΔn ≤ 30mA) provides protection against direct contact!
 * 100mA and 300mA provide fire & indirect contact protection only.
 */
export function getDirectContactProtection(sensitivityMa) {
  if (sensitivityMa <= 30) {
    return {
      protected: true,
      badge: 'YES',
      badgeClass: 'bg-emerald-950 text-emerald-300 border-emerald-500',
      title: 'Protection against direct contact: YES',
      summary: '30 mA sensitivity provides human life safety against direct contact (IEC 60364-4-41).',
      detail: 'Trips in 0.03s before ventricular fibrillation can occur in human body.'
    };
  }

  return {
    protected: false,
    badge: 'NO',
    badgeClass: 'bg-red-950 text-red-300 border-red-500',
    title: 'Protection against direct contact: NO',
    summary: `${sensitivityMa} mA is too high for direct contact protection (IEC 60364-4-41 requires ≤ 30 mA).`,
    detail: `${sensitivityMa} mA is designed for fire hazard prevention (300mA) or equipment/indirect contact (100mA).`
  };
}

/**
 * Type Detection Status Evaluation:
 * - Type AC: only AC leak
 * - Type A: AC + pulsating DC
 * - Type B: smooth DC (all AC, pulsating DC, smooth DC)
 * - Type F: AC + pulsating DC + mixed frequency
 */
export function getTypeDetectionStatus(rcdType, waveformId) {
  const isDetected = canRcdDetectWaveform(rcdType, waveformId);

  let typeRuleDesc = '';
  if (rcdType === 'AC') {
    typeRuleDesc = 'Type AC only detects AC leak';
  } else if (rcdType === 'A') {
    typeRuleDesc = 'Type A detects AC + pulsating DC';
  } else if (rcdType === 'B') {
    typeRuleDesc = 'Type B detects smooth DC (plus AC & pulsating DC)';
  } else if (rcdType === 'F') {
    typeRuleDesc = 'Type F detects AC + pulsating DC + composite frequency';
  }

  if (isDetected) {
    return {
      isDetected: true,
      badge: 'DETECTED',
      badgeClass: 'bg-emerald-950 text-emerald-300 border-emerald-500',
      title: `Type ${rcdType}: Waveform Detected`,
      typeRuleDesc,
      detail: `RCD Type ${rcdType} successfully senses the ${FAULT_WAVEFORMS[waveformId]?.label || waveformId} fault current.`
    };
  }

  return {
    isDetected: false,
    badge: 'BLINDED (NO TRIP)',
    badgeClass: 'bg-red-950 text-red-300 border-red-500 animate-pulse',
    title: `Type ${rcdType}: Blinded by Fault Waveform`,
    typeRuleDesc,
    detail: `Type ${rcdType} cannot detect ${FAULT_WAVEFORMS[waveformId]?.label || waveformId}! ${rcdType === 'AC' ? 'Type AC only detects AC leak.' : rcdType === 'A' ? 'Type A cannot detect smooth DC (Type B needed).' : ''}`
  };
}

/**
 * Learn Core Takeaways:
 * "30mA protects person, 300mA protects fire. Type B needed for EV chargers with DC leakage"
 */
export const RCD_LEARN_CORE_LESSONS = {
  quote: "30mA protects person, 300mA protects fire. Type B needed for EV chargers with DC leakage",
  points: [
    {
      title: "30mA Protects Person",
      desc: "Mandatory for general socket outlets. 30mA trips in 0.03s (30ms), preventing human heart ventricular fibrillation.",
      color: "text-emerald-400 border-emerald-500/60 bg-emerald-950/40"
    },
    {
      title: "300mA Protects Fire",
      desc: "Mandatory at installation incomers. Prevents arc fault thermal energy from igniting building structures (500A/300mA limit).",
      color: "text-amber-400 border-amber-500/60 bg-amber-950/40"
    },
    {
      title: "Type B Needed for EV Chargers with DC Leakage",
      desc: "EV onboard chargers and PV inverters create smooth DC leakage. Smooth DC blinds Type AC & A. Type B uses fluxgate sensors to detect pure DC.",
      color: "text-purple-400 border-purple-500/60 bg-purple-950/40"
    }
  ]
};

/**
 * Generates sample waveform points for the Oscilloscope display
 * IL(t), IN(t), and Id(t) = IL(t) - IN(t)
 */
export function generateRcdWaveformPoints({
  loadCurrentA = 10,
  leakageCurrentMa = 0,
  waveformType = 'ac',
  sensitivityMa = 30,
  isTripped = false,
  tripTimeMs = 28,
  numCycles = 3,
  pointsPerCycle = 60
}) {
  const points = [];
  const totalPoints = numCycles * pointsPerCycle;
  const periodMs = 20; // 50 Hz = 20ms per cycle
  const totalTimeMs = numCycles * periodMs;
  const timeStepMs = totalTimeMs / totalPoints;

  const leakageA = leakageCurrentMa / 1000;
  const sensitivityA = sensitivityMa / 1000;

  for (let i = 0; i <= totalPoints; i++) {
    const tMs = i * timeStepMs;
    const tSec = tMs / 1000;
    const omega = 2 * Math.PI * 50; // 50 Hz

    // If circuit is tripped after tripTimeMs, current falls to zero
    const isAfterTrip = isTripped && tMs >= tripTimeMs;

    let baseLoadCurrent = loadCurrentA * Math.SQRT2 * Math.sin(omega * tSec);
    let leakageSample = 0;

    if (!isAfterTrip) {
      if (waveformType === 'ac') {
        leakageSample = leakageA * Math.SQRT2 * Math.sin(omega * tSec);
      } else if (waveformType === 'pulsed_dc') {
        // Half-wave rectified sine
        const raw = Math.sin(omega * tSec);
        leakageSample = raw > 0 ? leakageA * Math.SQRT2 * raw : 0;
      } else if (waveformType === 'high_freq') {
        // Composite multi-frequency (50Hz + 1kHz harmonic)
        leakageSample = (leakageA * Math.SQRT2 * 0.7 * Math.sin(omega * tSec)) + 
                        (leakageA * Math.SQRT2 * 0.3 * Math.sin(omega * 20 * tSec));
      } else if (waveformType === 'smooth_dc') {
        // Pure smooth DC offset
        leakageSample = leakageA;
      }
    }

    if (isAfterTrip) {
      baseLoadCurrent = 0;
      leakageSample = 0;
    }

    const liveCurrentA = isAfterTrip ? 0 : baseLoadCurrent + leakageSample;
    const neutralCurrentA = isAfterTrip ? 0 : baseLoadCurrent;
    const residualCurrentA = isAfterTrip ? 0 : liveCurrentA - neutralCurrentA;
    const residualCurrentMa = residualCurrentA * 1000;

    points.push({
      tMs: parseFloat(tMs.toFixed(2)),
      liveCurrentA: parseFloat(liveCurrentA.toFixed(3)),
      neutralCurrentA: parseFloat(neutralCurrentA.toFixed(3)),
      residualCurrentA: parseFloat(residualCurrentA.toFixed(4)),
      residualCurrentMa: parseFloat(residualCurrentMa.toFixed(2)),
      thresholdMa: sensitivityMa,
      negThresholdMa: -sensitivityMa,
      isAfterTrip
    });
  }

  return points;
}
