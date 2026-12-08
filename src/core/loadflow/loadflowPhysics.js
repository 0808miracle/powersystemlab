/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * 2-Bus AC Load Flow Physics Engine & Preset Configurations
 * Re-exports mathjs-backed exact analytical solver, 1-iteration teaching mode,
 * and P-V curve generator.
 */

import { 
  solve2BusAnalytical, 
  solve3BusLoadFlow as solve3BusLoadFlowCore,
  calculate1IterationTeaching, 
  generatePvNoseCurve as generatePvNoseCurveCore,
  checkEN50160
} from '../physics/loadflow.js';

export { calculate1IterationTeaching, checkEN50160 } from '../physics/loadflow.js';

export const LOADFLOW_PRESETS = [
  {
    id: 'normal_industrial',
    name: 'Normal Industrial Load (30MW / 15Mvar)',
    desc: 'Standard commercial & motor load. Normal line voltage drop ~4%.',
    params: {
      sourceVoltagePu: 1.0,
      gridMva: 1000,
      sBaseMva: 100,
      baseVoltageKv: 115,
      rPu: 0.05,
      xPu: 0.15,
      lengthKm: 25,
      lineRatingMva: 60,
      loadActiveMw: 30,
      loadReactiveMvar: 15
    }
  },
  {
    id: 'heavy_load',
    name: 'Heavy Load Near Limit (48MW / 28Mvar)',
    desc: 'High active and reactive draw causing significant voltage drop < 0.95 pu.',
    params: {
      sourceVoltagePu: 1.0,
      gridMva: 1000,
      sBaseMva: 100,
      baseVoltageKv: 115,
      rPu: 0.08,
      xPu: 0.25,
      lengthKm: 40,
      lineRatingMva: 55,
      loadActiveMw: 48,
      loadReactiveMvar: 28
    }
  },
  {
    id: 'high_x_r_trans',
    name: 'High X/R Transmission Line (X=0.4pu, R=0.04pu)',
    desc: 'Overhead long line (X/R = 10). Reactive power drives voltage drop.',
    params: {
      sourceVoltagePu: 1.02,
      gridMva: 2500,
      sBaseMva: 100,
      baseVoltageKv: 115,
      rPu: 0.04,
      xPu: 0.40,
      lengthKm: 65,
      lineRatingMva: 75,
      loadActiveMw: 35,
      loadReactiveMvar: 18
    }
  },
  {
    id: 'voltage_collapse',
    name: 'Voltage Collapse Critical Boundary (50MW / 30Mvar)',
    desc: 'Overloaded line exceeding maximum power transfer nose limit.',
    params: {
      sourceVoltagePu: 0.98,
      gridMva: 500,
      sBaseMva: 100,
      baseVoltageKv: 115,
      rPu: 0.18,
      xPu: 0.55,
      lengthKm: 80,
      lineRatingMva: 50,
      loadActiveMw: 50,
      loadReactiveMvar: 30
    }
  },
  {
    id: 'compensated_pf',
    name: 'Power Factor Compensated (35MW / 2Mvar)',
    desc: 'Capacitor bank installed at Bus 2 boosting voltage to 1.01 pu.',
    params: {
      sourceVoltagePu: 1.0,
      gridMva: 1000,
      sBaseMva: 100,
      baseVoltageKv: 115,
      rPu: 0.05,
      xPu: 0.20,
      lengthKm: 30,
      lineRatingMva: 60,
      loadActiveMw: 35,
      loadReactiveMvar: 2
    }
  }
];

/**
 * Solves 2-bus exact AC power flow
 */
export function solve2BusLoadFlow(params) {
  return solve2BusAnalytical(params);
}

/**
 * Solves 3-bus network AC power flow
 */
export function solve3BusLoadFlow(params) {
  return solve3BusLoadFlowCore(params);
}

/**
 * Generates P-V Nose Curve points
 */
export function generatePvNoseCurve(params) {
  const res = generatePvNoseCurveCore(params);
  return res.points;
}

/**
 * PV -> PQ Bus Switching Enforcement when Generator Reactive Limits Saturate
 */
export function enforcePvReactiveLimit({ qGenMvar = 25, qMinMvar = -20, qMaxMvar = 40 }) {
  const q = Number(qGenMvar);
  if (q > qMaxMvar) return { busType: 'PQ', clampedQMvar: qMaxMvar, saturated: 'Qmax' };
  if (q < qMinMvar) return { busType: 'PQ', clampedQMvar: qMinMvar, saturated: 'Qmin' };
  return { busType: 'PV', clampedQMvar: q, saturated: null };
}

/**
 * OLTC Tap-Changer Voltage Regulation (+/-10% tap range)
 */
export function applyOltcTapRatio(vBusPu = 0.94, tapPu = 1.05) {
  const clampedTap = Math.max(0.90, Math.min(1.10, Number(tapPu)));
  return +(Number(vBusPu) * clampedTap).toFixed(4);
}
