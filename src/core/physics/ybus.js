/**
 * Y-Bus Admittance Matrix Engine
 * Builds node admittance matrix [Ybus] for power flow and short circuit analysis.
 * Uses mathjs complex numbers for high precision.
 */

import * as math from 'mathjs';

/**
 * Builds Y-bus from bus list and branch list
 * 
 * @param {Array} buses - [{ id: 1, name: 'Bus 1', shuntG: 0, shuntB: 0 }]
 * @param {Array} branches - [{ from: 1, to: 2, r: 0.02, x: 0.08, b: 0.02, tap: 1.0 }]
 */
export function buildYBus(buses, branches) {
  const n = buses.length;
  // Map bus ID to zero-based matrix index
  const busIndexMap = new Map();
  buses.forEach((b, idx) => {
    busIndexMap.set(b.id, idx);
  });

  // Initialize n x n complex zero matrix
  const Y = Array.from({ length: n }, () => 
    Array.from({ length: n }, () => math.complex(0, 0))
  );

  // 1. Add branch series admittances and line charging susceptances
  branches.forEach(branch => {
    const fromIdx = busIndexMap.get(branch.from);
    const toIdx = busIndexMap.get(branch.to);
    if (fromIdx === undefined || toIdx === undefined) return;

    const r = branch.r || 0.001;
    const x = branch.x || 0.01;
    const zSeries = math.complex(r, x);
    const ySeries = math.divide(math.complex(1, 0), zSeries); // y = 1 / (r + jx)
    const bShuntHalf = math.complex(0, (branch.b || 0) / 2);
    const tap = branch.tap || 1.0;

    // Off-diagonal elements: Y_ij = -y_ij / tap
    const yOffDiag = math.multiply(math.complex(-1, 0), math.divide(ySeries, tap));
    Y[fromIdx][toIdx] = math.add(Y[fromIdx][toIdx], yOffDiag);
    Y[toIdx][fromIdx] = math.add(Y[toIdx][fromIdx], yOffDiag);

    // Diagonal elements:
    // From-bus: Y_ii += y_series / tap^2 + j*b/2
    const yFromSelf = math.add(math.divide(ySeries, Math.pow(tap, 2)), bShuntHalf);
    Y[fromIdx][fromIdx] = math.add(Y[fromIdx][fromIdx], yFromSelf);

    // To-bus: Y_jj += y_series + j*b/2
    const yToSelf = math.add(ySeries, bShuntHalf);
    Y[toIdx][toIdx] = math.add(Y[toIdx][toIdx], yToSelf);
  });

  // 2. Add bus shunt admittances (e.g. shunt capacitor / reactor banks)
  buses.forEach((bus, idx) => {
    const gShunt = bus.shuntG || 0;
    const bShunt = bus.shuntB || 0;
    if (gShunt !== 0 || bShunt !== 0) {
      const yShunt = math.complex(gShunt, bShunt);
      Y[idx][idx] = math.add(Y[idx][idx], yShunt);
    }
  });

  // Format matrices for easy consumption in UI and numerical solvers
  const gMatrix = Y.map(row => row.map(c => c.re));
  const bMatrix = Y.map(row => row.map(c => c.im));
  const magMatrix = Y.map(row => row.map(c => Math.sqrt(c.re * c.re + c.im * c.im)));
  const angleMatrix = Y.map(row => row.map(c => Math.atan2(c.im, c.re) * (180 / Math.PI)));

  return {
    dimension: n,
    complexMatrix: Y,
    gMatrix,
    bMatrix,
    magMatrix,
    angleMatrix,
    busIndexMap
  };
}
