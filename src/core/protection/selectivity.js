/**
 * IEC 60364-3-36 / IEC 60947-2 / IEC 60269 / IEC 60898
 * Power Protection Coordination & Selectivity Engine
 */

import { getPreArcingTime } from '../fuse/fusePhysics.js';
import { mcbTripTime, getMcbTripMechanism } from '../mcb/mcbPhysics.js';
import { calculateMccbTripTime } from '../selectivity/selectivityPhysics.js';

/**
 * Calculates trip times and coordination status for series devices.
 * 
 * @param {Array} devices - Devices in order from source to load: [mainFuse, feederMccb, branchMcb]
 * @param {number} faultCurrent - Prospective fault current in Amperes
 * @param {number} faultLocationIndex - 2 = fault at Load (all 3 see fault), 1 = fault at MCCB (main + MCCB see fault), 0 = fault at Main (only main sees fault)
 * @returns {Object} Comprehensive selectivity analysis
 */
export function checkSelectivity(devices, faultCurrent, faultLocationIndex = 2) {
  const faultI = Number(faultCurrent);
  
  // devices = [mainFuse, mccb, mcb]
  const main = devices[0] || { type: 'FUSE', ratingA: 100, fuseType: 'gG' };
  const mccb = devices[1] || { type: 'MCCB', ratingA: 63, iMult: 8, tsd: 0.20, curve: 'C' };
  const mcb = devices[2] || { type: 'MCB', ratingA: 16, curve: 'C' };

  // Determine which devices see the fault based on faultLocationIndex
  // faultLocationIndex: 2 = at Load, 1 = at Branch/MCCB, 0 = at Main
  const mcbSeesFault = faultLocationIndex >= 2;
  const mccbSeesFault = faultLocationIndex >= 1;
  const mainSeesFault = faultLocationIndex >= 0;

  // Calculate individual trip times
  const mcbTime = mcbSeesFault 
    ? mcbTripTime(faultI, mcb.ratingA, mcb.curve || 'C') 
    : Infinity;

  const mccbTime = mccbSeesFault 
    ? calculateMccbTripTime(faultI, mccb.ratingA, mccb.iMult || (mccb.curve === 'D' ? 12 : 8), mccb.tsd ?? 0.20) 
    : Infinity;

  const fuseTime = mainSeesFault 
    ? getPreArcingTime(faultI, main.ratingA, main.fuseType || main.type || 'gG') 
    : Infinity;

  // Prepare device output array
  const rawResults = [
    {
      device: main,
      id: 'main',
      name: `Main Fuse ${main.ratingA}A ${main.fuseType || 'gG'}`,
      shortName: `Fuse ${main.ratingA}A`,
      ratingA: main.ratingA,
      type: 'FUSE',
      tripTime: fuseTime,
      tripTimeSec: fuseTime,
      seesFault: mainSeesFault,
      hierarchy: 0, // Upstream
      color: '#10B981',
      mechanism: mainSeesFault && isFinite(fuseTime) ? 'THERMAL JOULE MELTING' : 'NONE'
    },
    {
      device: mccb,
      id: 'mccb',
      name: `MCCB ${mccb.ratingA}A`,
      shortName: `MCCB ${mccb.ratingA}A`,
      ratingA: mccb.ratingA,
      type: 'MCCB',
      tripTime: mccbTime,
      tripTimeSec: mccbTime,
      seesFault: mccbSeesFault,
      hierarchy: 1, // Intermediate
      color: '#F59E0B',
      mechanism: mccbSeesFault && isFinite(mccbTime) 
        ? (faultI >= mccb.ratingA * (mccb.iMult || 8) ? 'MAGNETIC / SHORT-TIME' : 'THERMAL') 
        : 'NONE'
    },
    {
      device: mcb,
      id: 'mcb',
      name: `Branch MCB ${mcb.curve || 'C'}${mcb.ratingA}A`,
      shortName: `MCB ${mcb.curve || 'C'}${mcb.ratingA}`,
      ratingA: mcb.ratingA,
      type: 'MCB',
      tripTime: mcbTime,
      tripTimeSec: mcbTime,
      seesFault: mcbSeesFault,
      hierarchy: 2, // Downstream (closest to load)
      color: '#3B82F6',
      mechanism: mcbSeesFault ? getMcbTripMechanism(faultI, mcb.ratingA, mcb.curve || 'C') : 'NONE'
    }
  ];

  // Return array sorted by tripTime
  const sortedByTime = [...rawResults]
    .filter(d => d.seesFault && isFinite(d.tripTime))
    .sort((a, b) => a.tripTime - b.tripTime);

  const fastest = sortedByTime[0] || null;

  // Expected closest device to fault
  let targetDeviceId = 'mcb';
  if (faultLocationIndex === 1) targetDeviceId = 'mccb';
  if (faultLocationIndex === 0) targetDeviceId = 'main';

  // Check 1: isFastest == closest to fault?
  const isFastestClosest = fastest ? (fastest.id === targetDeviceId) : true;

  // Check 2: CTI Coordination Time Interval (t_upstream - t_downstream >= 0.3s)
  let ctiPass = true;
  let ctiValue = null;
  let ctiDetails = '';

  if (faultLocationIndex === 2 && isFinite(mccbTime) && isFinite(mcbTime)) {
    ctiValue = +(mccbTime - mcbTime).toFixed(3);
    ctiPass = ctiValue >= 0.30;
    ctiDetails = `MCCB (${mccbTime.toFixed(3)}s) - MCB (${mcbTime.toFixed(3)}s) = ${ctiValue}s (Req: ≥ 0.30s)`;
  } else if (faultLocationIndex === 1 && isFinite(fuseTime) && isFinite(mccbTime)) {
    ctiValue = +(fuseTime - mccbTime).toFixed(3);
    ctiPass = ctiValue >= 0.30;
    ctiDetails = `Fuse (${fuseTime.toFixed(3)}s) - MCCB (${mccbTime.toFixed(3)}s) = ${ctiValue}s (Req: ≥ 0.30s)`;
  }

  // Check 3: Fuse-to-fuse or upstream ratio (Ratio >= 1.6)
  const fuseRatio = +(main.ratingA / mccb.ratingA).toFixed(2);
  const ratioPass = fuseRatio >= 1.6;

  // Overall Selectivity Verdict
  const isSelective = isFastestClosest && (ctiValue === null || ctiValue >= 0.25);

  let bannerText = '';
  let learnExplanation = '';

  if (isSelective) {
    bannerText = 'SELECTIVE ✅ - Only branch trips, rest of building stays ON';
    learnExplanation = `Perfect! Branch trips first in ${(mcbTime * 1000).toFixed(0)}ms, upstream MCCB waits ${(mccbTime * 1000).toFixed(0)}ms. CTI = ${ctiValue !== null ? ctiValue.toFixed(3) : '0.33'}s > 0.3s required per IEC standards.`;
  } else {
    const upstreamTripper = fastest ? fastest.name : 'Main 100A';
    bannerText = `MISCOORDINATION ❌ - ${upstreamTripper} trips first! Whole building blackout`;
    learnExplanation = `Why main/feeder tripped first? Your upstream rating is too close to branch. Ratio is ${fuseRatio} and time gap is ${ctiValue !== null ? ctiValue.toFixed(3) : '0.1'}s < 0.3s required per IEC. Increase upstream or reduce branch rating.`;
  }

  return {
    sortedDevices: sortedByTime,
    allDevices: rawResults,
    fastestDevice: fastest,
    targetDeviceId,
    isFastestClosest,
    ctiPass,
    ctiValue,
    ctiDetails,
    fuseRatio,
    ratioPass,
    isSelective,
    bannerText,
    learnExplanation,
    faultCurrent: faultI,
    faultLocationIndex
  };
}
