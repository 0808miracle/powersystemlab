/**
 * Voltage Rating & Arc Physics Engine for IEC 60269 Fuses
 * Evaluates dielectric restrike, recovery voltage, and breaking capacity (I1).
 */

/**
 * Evaluates whether the fuse can safely interrupt and extinguish the arc
 * based on system voltage vs fuse voltage rating, and prospective current vs I1 breaking capacity.
 * 
 * @param {number} systemVoltage - System operating voltage (e.g. 230, 400, 690 V)
 * @param {number} fuseVoltageRating - Rated voltage of the fuse (e.g. 400, 690 V)
 * @param {number} prospectiveI - Prospective fault current in Amperes RMS (e.g. 500 A)
 * @param {number} breakingCapacityA - Rated breaking capacity I1 in Amperes (e.g. 20000, 50000, 120000 A)
 * @returns {object} Breaking outcome with electrical parameters and status
 */
export function getBreakingResult(
  systemVoltage = 400,
  fuseVoltageRating = 400,
  prospectiveI = 500,
  breakingCapacityA = 120000
) {
  const Vs = Number(systemVoltage);
  const Vr = Number(fuseVoltageRating);
  const Ip = Number(prospectiveI);
  const I1 = Number(breakingCapacityA);

  const baseArcTimeMs = 5.0; // 5ms base arcing time at 400V
  const arcingTimeMs = +(baseArcTimeMs * (Vs / 400)).toFixed(2);
  const arcVoltageV = +(Vs * 1.5).toFixed(1);

  // 1. Voltage Exceeded Condition -> Sustained Arc / Catastrophic Flashover
  if (Vs > Vr) {
    return {
      canBreak: false,
      status: 'VOLTAGE_FAIL',
      sustainedArc: true,
      reason: `Voltage rating exceeded: System voltage (${Vs}V) exceeds Fuse rated voltage (${Vr}V). The sand cannot withstand the recovery voltage; arc will restrike and sustain, causing cartridge explosion.`,
      shortReason: `Voltage rating exceeded (${Vs}V > ${Vr}V)`,
      learnExplanation: `FAIL: ${Vs}V system needs ${Vs}V fuse, your ${Vr}V fuse will sustain arc and explode. This is why voltage rating matters - current melts it, voltage decides if arc dies.`,
      systemVoltage: Vs,
      fuseVoltageRating: Vr,
      arcingTimeMs,
      arcVoltageV,
      breakingCapacityA: I1,
      prospectiveI: Ip
    };
  }

  // 2. Breaking Capacity (I1) Exceeded Condition
  if (Ip > I1) {
    return {
      canBreak: false,
      status: 'CAPACITY_FAIL',
      sustainedArc: true,
      reason: `Breaking capacity exceeded: Fault current (${(Ip / 1000).toFixed(1)} kA) exceeds rated breaking capacity I1 (${(I1 / 1000).toFixed(0)} kA). Risk of violent rupture.`,
      shortReason: `Breaking capacity I1 exceeded (${(Ip / 1000).toFixed(1)}kA > ${(I1 / 1000).toFixed(0)}kA)`,
      learnExplanation: `FAIL: Fault current ${(Ip / 1000).toFixed(1)}kA exceeds the ${ (I1 / 1000).toFixed(0)}kA breaking capacity (I1). High pressure inside the ceramic body will cause structural rupture.`,
      systemVoltage: Vs,
      fuseVoltageRating: Vr,
      arcingTimeMs,
      arcVoltageV,
      breakingCapacityA: I1,
      prospectiveI: Ip
    };
  }

  // 3. Normal Safe Clearance
  return {
    canBreak: true,
    status: 'PASS',
    sustainedArc: false,
    reason: `Verified Safe: System voltage (${Vs}V ≤ ${Vr}V) and prospective fault current (${Ip}A ≤ ${(I1 / 1000).toFixed(0)}kA) are within safe IEC 60269 breaking limits.`,
    shortReason: `Safe Interrupt (${Vs}V ≤ ${Vr}V, Ik ≤ ${(I1 / 1000).toFixed(0)}kA)`,
    learnExplanation: `PASS: System voltage (${Vs}V) ≤ Fuse rated voltage (${Vr}V) and prospective current within ${(I1 / 1000).toFixed(0)}kA rating. Quartz sand effectively quenches the arc within ${arcingTimeMs} ms.`,
    systemVoltage: Vs,
    fuseVoltageRating: Vr,
    arcingTimeMs,
    arcVoltageV,
    breakingCapacityA: I1,
    prospectiveI: Ip
  };
}
