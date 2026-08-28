/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * IEEE 1584 Arc Flash Physics Engine Re-export Wrapper
 * Delegating calculations to /src/core/arcflash/arcFlashPhysics.js
 */

export {
  electrodeConfigs,
  calculateArcFlash,
  generateEnergyVsTimeCurve,
  generateEnergyVsDistanceCurve
} from '../arcflash/arcFlashPhysics.js';
