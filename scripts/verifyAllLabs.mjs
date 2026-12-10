import { runFuseEngineAssertions } from '../src/core/fuse/fuseAssertions.js';
import { runMcbEngineAssertions } from '../src/core/mcb/mcbAssertions.js';
import { calculateRcdTripTime, evaluateIec61008Compliance, canRcdDetectWaveform, getIec60479BodyZone } from '../src/core/rcd/rcdPhysics.js';
import { calculateCableSizing, checkProtectionCoordination, getAmbientDeratingFactor, getThermalResistivity } from '../src/core/cable/sizing.js';
import { calculateMccbTripTime, calculateMccbShortTimeI2t, calculateMccbGroundFaultTrip } from '../src/core/mccb/mccbPhysics.js';
import { evaluateSeriesSelectivity, getAutoCoordinatedSettings, evaluateEnergySelectivity, evaluateBackupCascading } from '../src/core/selectivity/selectivityPhysics.js';
import { evaluateAcbIcwThermalWithstand, evaluateAcbMakingCapacity, checkAcbCanClose } from '../src/core/acb/acbPhysics.js';
import { generateComparisonCurves, evaluateMotorKlossTorque, evaluateMotorThermalStall, simulateMotorStarting } from '../src/core/physics/motor.js';
import { tripTime, resetTime, checkCtSaturation, calculatePSM } from '../src/core/relay/idmt.js';
import { calculateKappa, calculateIk, calculateThermalFactors, calculateBreakingCurrentIb, calculateThermalFactorN } from '../src/core/physics/shortcircuit.js';
import { calculateInrushAndHarmonics, evaluate87THarmonicRestraint, calculateIec60076HotSpotTemp } from '../src/core/physics/transformer.js';
import { LOADFLOW_PRESETS, solve2BusLoadFlow, checkEN50160, enforcePvReactiveLimit, applyOltcTapRatio } from '../src/core/loadflow/loadflowPhysics.js';
import { electrodeConfigs, calculateArcFlash, calculateEnclosureCF, calculateReducedArcingCurrent } from '../src/core/arcflash/arcFlashPhysics.js';

let passed = 0;
let failed = 0;
function check(lab, name, cond) {
  if (cond) {
    passed++;
  } else {
    failed++;
    console.error(`FAIL [${lab}] ${name}`);
  }
}

// 01 Fuse
for (const r of runFuseEngineAssertions()) check('01 Fuse', r.test, r.passed);
// 02 MCB
for (const r of runMcbEngineAssertions()) check('02 MCB', r.test, r.passed);
// 03 RCD
check('03 RCD', '0.5xIn hold', evaluateIec61008Compliance(15, 30, null, true).compliant);
check('03 RCD', '1xIn <=300ms', evaluateIec61008Compliance(30, 30, calculateRcdTripTime(30, 30, true).tripTimeMs, true).compliant);
check('03 RCD', 'Type AC blinded by smooth_dc', !canRcdDetectWaveform('AC', 'smooth_dc'));
check('03 RCD', 'Zone AC-4 >30mA', getIec60479BodyZone(50, 40).zone === 'AC-4');
// 04 Cable
const cs = calculateCableSizing({ currentA: 16, lengthM: 30, areaSqmm: 2.5, voltageV: 400, powerFactor: 0.85, systemType: '3ph' });
const cp = checkProtectionCoordination({ currentA: 16, areaSqmm: 2.5, systemType: '3ph', deviceType: 'mcb_b', deviceIn: 16, insulationType: 'PVC' });
check('04 Cable', '3ph %Vd in (0,10)', cs.percentVd > 0 && cs.percentVd < 10);
check('04 Cable', 'In<=Iz & I2t<=k2S2', cp.isOverloadProtected && cp.isAdiabaticProtected);
check('04 Cable', 'Ambient k1@40C ~0.87', Math.abs(getAmbientDeratingFactor(40, 'PVC') - 0.866) < 0.02);
check('04 Cable', 'Thermal rho@70C', getThermalResistivity(70) > 0.020);
// 05 MCCB
const tS = calculateMccbTripTime({ tripUnitType: 'ELECTRONIC_LSI', ratingA: 100, irMultiplier: 1.0, isdMultiplier: 6.0, tsdSec: 0.2, iiMultiplier: 10.0, currentA: 700 });
check('05 MCCB', 'Short-Time S trip', tS.region === 'S' && tS.tripTimeSec === 0.2);
check('05 MCCB', 'ZSI fast clear 0.05s', calculateMccbShortTimeI2t({ currentA: 700, isdA: 600, tsdSec: 0.2, zsiActive: true }) === 0.05);
check('05 MCCB', 'Ground fault G trip', calculateMccbGroundFaultTrip(50, 100, 0.4, 0.2) === 0.2);
// 06 Motor
const cmp = generateComparisonCurves(37, 100, 400);
check('06 Motor', 'DOL > StarDelta > VFD inrush', cmp.summaries.dol.peakMultiple > cmp.summaries.starDelta.peakMultiple && cmp.summaries.vfd.peakMultiple < 2.0);
check('06 Motor', 'Kloss peak @ s=sMax', Math.abs(evaluateMotorKlossTorque(0.22, 2.4, 0.22) - 2.4) < 0.01);
check('06 Motor', 'Rotor thermal stall check', !evaluateMotorThermalStall({ startDurationSec: 12.0, peakInrushMultiple: 6.5, lockedRotorLimitSec: 10.0 }).safe);
const mInit = simulateMotorStarting({ motorKw: 37, startMethod: 'dol', simTimeSec: 0 });
check('06 Motor', 't=0 clean init (0 RPM, 0 A)', mInit.currentRpm === 0 && mInit.currentInstantA === 0 && mInit.currentStage.includes('Ready'));
const mDolSteady = simulateMotorStarting({ motorKw: 37, startMethod: 'dol', loadProfile: 'constant_torque', loadTorquePercent: 100, breakerRatingA: 100, mcbCurve: 'MCCB', simTimeSec: 8 });
check('06 Motor', 'Realistic full-load slip (1450-1488 RPM)', !mDolSteady.isBreakerTripped && mDolSteady.currentRpm >= 1450 && mDolSteady.currentRpm <= 1488);
const mYdStall = simulateMotorStarting({ motorKw: 37, startMethod: 'star_delta', loadProfile: 'heavy_overload', loadTorquePercent: 140, breakerRatingA: 100, mcbCurve: 'MCCB', simTimeSec: 6 });
check('06 Motor', 'Star-Delta 0.58xIn OLR & heavy stall', Math.abs(mYdStall.olrPickupA - mYdStall.motor.fullLoadCurrentA / Math.sqrt(3)) < 0.2 && mYdStall.didStall);
const mCurveCTrip = simulateMotorStarting({ motorKw: 37, startMethod: 'dol', breakerRatingA: 63, mcbCurve: 'C', simTimeSec: 2 });
check('06 Motor', 'Under-sized C-Curve trips on DOL', mCurveCTrip.isBreakerTripped);
// 07 Selectivity
const autoCfg = getAutoCoordinatedSettings({ ratingA: 16, curve: 'C' });
const evalRes = evaluateSeriesSelectivity({ faultLocation: 'LOAD', faultCurrentA: 500, branchMcb: autoCfg.branchMcb, mccb: autoCfg.mccb, mainFuse: autoCfg.mainFuse });
check('07 Selectivity', 'Auto-coord LOAD selective', evalRes.isSelective && evalRes.fastestDevice?.id === 'mcb');
check('07 Selectivity', 'I2t energy margin', evaluateEnergySelectivity(42000, 120000).isEnergySelective);
check('07 Selectivity', 'Backup cascading', evaluateBackupCascading(20, 6, 50).isBackedUp);
// 08 ACB
check('08 ACB', '40kA 0.4s within Icw2t', evaluateAcbIcwThermalWithstand(40000, 0.4, 50, 1.0).withinWithstand);
check('08 ACB', 'Making Icm >= 42kA peak', evaluateAcbMakingCapacity(42, 65, 2.2).canMake);
check('08 ACB', 'UV coil interlock', !checkAcbCanClose({ drawoutPosition: 'CONNECTED', uvCoilEnergized: false, springCharged: true }).canClose);
// 09 Short-Circuit
check('09 ShortCircuit', 'kappa(X/R=14) ~1.81', calculateKappa(14) > 1.75 && calculateKappa(14) < 1.85);
check('09 ShortCircuit', 'Ik ~13.97kA', Math.abs(calculateIk(1.10, 11, 0.5) - 13971.9) < 5);
check('09 ShortCircuit', 'kappa=2.0 singularity m=1.0', calculateThermalFactors(2.0, 1000, 1.0, 50).m === 1.0);
check('09 ShortCircuit', 'Ib & decay n', calculateBreakingCurrentIb(10, 0.05, 0.9) === 9 && calculateThermalFactorN(0.75, 1.0) < 1.0);
// 10 Load Flow
check('10 LoadFlow', 'Normal preset EN 50160', checkEN50160(solve2BusLoadFlow(LOADFLOW_PRESETS[0].params).V2).isCompliant);
check('10 LoadFlow', 'PV->PQ Qmax clamp', enforcePvReactiveLimit({ qGenMvar: 55, qMaxMvar: 40 }).busType === 'PQ');
check('10 LoadFlow', 'OLTC tap 1.05', Math.abs(applyOltcTapRatio(0.94, 1.05) - 0.987) < 0.001);
// 11 Relay
check('11 Relay', 'PSM = 5', Math.abs(calculatePSM(500, 1.0, 100, 5) - 5) < 0.01);
check('11 Relay', 'SI trip ~1.28s', tripTime(500, 100, 0.3, 'SI') > 1.2 && tripTime(500, 100, 0.3, 'SI') < 1.4);
check('11 Relay', 'SI reset @ M=0.5', resetTime(50, 100, 0.3, 'SI') > 4);
check('11 Relay', 'CT saturation @4kA', checkCtSaturation({ faultCurrentA: 4000, ctPrimaryA: 100, ctSecondaryA: 5, rctOhms: 0.4, burdenOhms: 1.0, kneeVoltageV: 150 }).isSaturated);
// 12 Transformer
check('12 Transformer', 'Inrush >15% 2nd harm', calculateInrushAndHarmonics({ mva: 1.0, switchingAngleDeg: 0, remanenceRatio: 0.7 }).ratio2ndPercent >= 15);
check('12 Transformer', '87T blocks inrush', evaluate87THarmonicRestraint(1.2, 28, 15).blockedByHarmonic);
check('12 Transformer', 'Hot-spot 108C @ 1pu', calculateIec60076HotSpotTemp(1.0, 30, 55, 23).hotSpotC === 108);
// 13 Arc Flash
const af = calculateArcFlash({ voltageV: 480, boltedFaultKa: 25, clearingTimeSec: 0.2, gapMm: 25, workingDistanceMm: 450, electrodeConfig: 'VCB', grounding: 'solidly_grounded' });
check('13 ArcFlash', 'All 5 electrode configs', ['VCB', 'VCBB', 'HCB', 'VOA', 'HOA'].every((k) => !!electrodeConfigs[k]));
check('13 ArcFlash', 'Positive E & AFB', af.incidentEnergyCal > 0 && af.boundaryDistMm > 0);
check('13 ArcFlash', 'CF=1.0 @508mm', calculateEnclosureCF({ widthMm: 508, heightMm: 508, electrodeConfig: 'VCB' }) === 1.0);
check('13 ArcFlash', 'Iarc_min = 0.85 Ia', Math.abs(calculateReducedArcingCurrent(af.arcingCurrentKa, 0.85) - 0.85 * af.arcingCurrentKa) < 0.02);

console.log(`ALL_13_LABS_PHYSICS_SUITE: ${passed} passed, ${failed} failed`);
if (failed > 0) process.exit(1);
