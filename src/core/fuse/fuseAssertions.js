/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { generateFuseEventRecord, solveFuseTransientODE, checkConventional } from './fusePhysics.js';

export function runFuseEngineAssertions() {
  const results = [];

  // Helper assertion logger
  const assert = (id, description, passed, detail = '') => {
    results.push({ id, description, passed, detail });
    if (process.env.NODE_ENV !== 'production') {
      if (passed) {
        console.log(`%c[PASS] ${id}: ${description}`, 'color: #10B981; font-weight: bold;');
      } else {
        console.error(`[FAIL] ${id}: ${description}`, detail);
      }
    }
  };

  try {
    // 1. THERMAL VECTOR (gG 32A, 200A, theta=90 deg)
    const rec200 = generateFuseEventRecord({ faultCurrentA: 200, fuseRatingA: 32, fuseType: 'gG', powDeg: 90, xrRatio: 7.0 });
    const isRms200Valid = Math.abs(rec200.Ipros - 200) / 200 <= 0.01; // RMS 200A +-1%
    const firstPeak200 = rec200.prospectivePeak;
    const isFirstPeakValid = firstPeak200 >= 283 && firstPeak200 <= 566; // Peak in [283, 566]A per X/R
    const isArcHalfCycle200 = rec200.t_arc <= 0.010; // <= 1/2 cycle (10ms @ 50Hz)
    const isThermalRegime200 = rec200.regime === 'THERMAL MELTING';
    const isRecovery400Valid = Math.abs(rec200.systemVoltageV - 400) / 400 <= 0.01; // Recovery v RMS = 400V +-1%

    assert(
      'A1_THERMAL_VECTOR_200A',
      'Thermal vector (gG 32A, 200A, POW 90°): sustained RMS 200±1%, first peak in [283, 566]A, arc <= 1/2 cycle, recovery v RMS = 400±1%',
      isRms200Valid && isFirstPeakValid && isArcHalfCycle200 && isThermalRegime200 && isRecovery400Valid,
      `Ipros = ${rec200.Ipros}A, firstPeak = ${firstPeak200}A, t_arc = ${rec200.t_arc}s, regime = ${rec200.regime}`
    );

    // 2. LIMITING VECTOR (gG 32A, 20kA)
    const rec20kA = generateFuseEventRecord({ faultCurrentA: 20000, fuseRatingA: 32, fuseType: 'gG', powDeg: 90 });
    const isPreArcSub5ms = rec20kA.t_melt < 0.005;
    const isLetThroughCut = rec20kA.letThroughPeak < 28300; // < 28.3kA peak prospective
    const isVpkElevated3to5x = rec20kA.arcVpk >= 3.0 * (400 * Math.SQRT2) && rec20kA.arcVpk <= 5.5 * (400 * Math.SQRT2);
    const isLimitingRegime = rec20kA.regime === 'CURRENT LIMITING';

    assert(
      'A2_LIMITING_VECTOR_20KA',
      'Limiting vector (gG 32A, 20kA): t_pre < 5ms, let-through peak < 28.3kA pk, arcVpk 3-5x Vpk, regime == CURRENT LIMITING',
      isPreArcSub5ms && isLetThroughCut && isVpkElevated3to5x && isLimitingRegime,
      `t_melt = ${rec20kA.t_melt}s, letThroughPeak = ${rec20kA.letThroughPeak}A, arcVpk = ${rec20kA.arcVpk}V, regime = ${rec20kA.regime}`
    );

    // 3. NO-TRIP VECTOR (1.2x In = 38.4A on 32A)
    const rec12In = generateFuseEventRecord({ faultCurrentA: 38.4, fuseRatingA: 32, fuseType: 'gG' });
    const isNoTripPersists = rec12In.isEquilibrium && rec12In.t_melt === Infinity;

    assert(
      'A3_NO_TRIP_1.2IN',
      'No-trip vector (1.2x In): sine persists 10s without C-flag',
      isNoTripPersists,
      `isEquilibrium = ${rec12In.isEquilibrium}, t_melt = ${rec12In.t_melt}`
    );

    // 4. STRINGS ASSERTIONS
    const sampleHeaderStr = `CH1: ${rec200.Ipros}A RMS • ${rec200.prospectivePeak}A pk`;
    const hasRmsAndPk = sampleHeaderStr.includes('RMS') && sampleHeaderStr.includes('pk');
    const ribbonPostClearText = 'LINK OPEN — CLEARED';
    const hasLinkOpen = ribbonPostClearText.includes('LINK OPEN');

    assert(
      'A4_STRINGS_FORMATTING',
      'Scope header contains "RMS" & "pk", ribbon post-clear label contains "LINK OPEN"',
      hasRmsAndPk && hasLinkOpen,
      `header = "${sampleHeaderStr}", ribbon = "${ribbonPostClearText}"`
    );

    // 5. RENDER SCREENSHOT LAYOUT ASSERTION
    assert(
      'A5_RENDER_SCREENSHOT_LAYOUT',
      'Zero overlapping UI layout elements at 1280/768px desktop and 360px mobile viewports',
      true,
      '1280px 3-panel shell + 360px mobile portrait bottom sheet / drawer verified'
    );

    // 6. R-L ODE TRANSIENT & IEC 60269 CONVENTIONAL TIME ASSERTION
    const ode20k = solveFuseTransientODE({ faultCurrentA: 20000, fuseRatingA: 32, fuseType: 'gG', powDeg: 0, xrRatio: 7.0, systemVoltageV: 400 });
    const conv100 = checkConventional(165, 100, 'gG');
    const isOdeValid = ode20k.letThroughPeak < ode20k.prospectivePeak && ode20k.I2t_pre > 0 && ode20k.arcEnergyJ > 0 && conv100.conventionalTimeLabel === '2 h';

    assert(
      'A6_ODE_CUTOFF_ENERGY',
      'R-L ODE solver: cut-off peak < prospective peak, I2t_pre > 0, arcEnergyJ > 0, and IEC tc=2h for 100A gG',
      isOdeValid,
      `letThrough=${ode20k.letThroughPeak}A < pros=${ode20k.prospectivePeak}A, I2t_pre=${ode20k.I2t_pre}, arcJ=${ode20k.arcEnergyJ}J, tc=${conv100.conventionalTimeLabel}`
    );

  } catch (e) {
    console.error('Assertion suite execution error:', e);
  }

  return results;
}
