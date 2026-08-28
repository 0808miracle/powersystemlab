import { create } from 'zustand';
import { 
  calculateCableSizing, 
  generateVdLengthCurve, 
  checkProtectionCoordination,
  autoSizeCable,
  IEC_CABLE_SIZES,
  RHO_COPPER_20C,
  RHO_COPPER_70C
} from '../core/cable/sizing.js';
import { useLabStore } from './useLabStore.js';

export const useCableStore = create((set, get) => ({
  // Core Parameters
  lengthM: 30, // Cable route length in meters
  areaSqmm: 2.5, // Conductor size in mm²
  currentA: 16, // Load current in Amperes
  voltageV: 400, // Nominal voltage (400V 3ph or 230V 1ph)
  systemType: '3ph', // Default to '3ph' per IEC standard
  isBunched: false, // Whether bunched with other circuits (applies 0.72 grouping factor)
  powerFactor: 0.85, // cosφ
  tempC: 20, // Conductor temperature (20°C or 70°C)
  rho: RHO_COPPER_20C,

  // Upstream Protective Device Parameters (IEC 60364-4-43)
  deviceType: 'mcb_b', // 'fuse_gg' | 'mcb_b' | 'mcb_c' | 'mcb_d'
  deviceIn: 16, // Rating In (6, 10, 16, 20, 25, 32, 40, 50, 63 A)
  insulationType: 'PVC', // 'PVC' (k=115) | 'XLPE' (k=143)

  // UI state
  activeRightTab: 'chart', // 'chart' | 'results' | 'learn'

  // Actions
  setLengthM: (lengthM) => {
    set({ lengthM: Math.max(1, Math.min(150, Number(lengthM))) });
    useLabStore.getState().completeLab('cable_lab');
  },
  setAreaSqmm: (areaSqmm) => {
    set({ areaSqmm: Number(areaSqmm) });
    useLabStore.getState().completeLab('cable_lab');
  },
  setCurrentA: (currentA) => {
    set({ currentA: Math.max(1, Math.min(100, Number(currentA))) });
    useLabStore.getState().completeLab('cable_lab');
  },
  setVoltageV: (voltageV) => set({ voltageV: Number(voltageV) }),
  setSystemType: (systemType) => {
    const defaultV = systemType === '3ph' ? 400 : 230;
    set({ systemType, voltageV: defaultV });
  },
  setIsBunched: (isBunched) => set({ isBunched: Boolean(isBunched) }),
  setPowerFactor: (powerFactor) => set({ powerFactor: Math.max(0.1, Math.min(1.0, Number(powerFactor))) }),
  setTempC: (tempC) => {
    const rho = tempC === 70 ? RHO_COPPER_70C : RHO_COPPER_20C;
    set({ tempC, rho });
  },
  setDeviceType: (deviceType) => set({ deviceType }),
  setDeviceIn: (deviceIn) => set({ deviceIn: Number(deviceIn) }),
  setInsulationType: (insulationType) => set({ insulationType }),
  setActiveRightTab: (activeRightTab) => set({ activeRightTab }),

  // One-Click Auto-Size Cable Action
  autoSize: () => {
    const s = get();
    const autoResult = autoSizeCable({
      currentA: s.currentA,
      lengthM: s.lengthM,
      areaSqmm: s.areaSqmm,
      voltageV: s.voltageV,
      powerFactor: s.powerFactor,
      systemType: s.systemType,
      deviceType: s.deviceType,
      deviceIn: s.deviceIn,
      insulationType: s.insulationType,
      rho: s.rho,
      isBunched: s.isBunched
    });
    set({ areaSqmm: autoResult.recommendedSize });
    useLabStore.getState().recordFaultInjection('cable_lab');
    return autoResult;
  },

  // Computed results selector
  getSizingResults: () => {
    const s = get();
    return calculateCableSizing({
      currentA: s.currentA,
      lengthM: s.lengthM,
      areaSqmm: s.areaSqmm,
      voltageV: s.voltageV,
      powerFactor: s.powerFactor,
      systemType: s.systemType,
      rho: s.rho,
      isBunched: s.isBunched
    });
  },

  // Computed Protection Audit results selector
  getProtectionResults: () => {
    const s = get();
    return checkProtectionCoordination({
      currentA: s.currentA,
      areaSqmm: s.areaSqmm,
      systemType: s.systemType,
      deviceType: s.deviceType,
      deviceIn: s.deviceIn,
      insulationType: s.insulationType,
      isBunched: s.isBunched
    });
  },

  // Computed Auto-Sizing recommendation details
  getAutoSizingData: () => {
    const s = get();
    return autoSizeCable({
      currentA: s.currentA,
      lengthM: s.lengthM,
      areaSqmm: s.areaSqmm,
      voltageV: s.voltageV,
      powerFactor: s.powerFactor,
      systemType: s.systemType,
      deviceType: s.deviceType,
      deviceIn: s.deviceIn,
      insulationType: s.insulationType,
      rho: s.rho,
      isBunched: s.isBunched
    });
  },

  // Computed curve for bar chart
  getVdLengthData: () => {
    const s = get();
    return generateVdLengthCurve({
      currentA: s.currentA,
      areaSqmm: s.areaSqmm,
      voltageV: s.voltageV,
      powerFactor: s.powerFactor,
      systemType: s.systemType,
      rho: s.rho,
      isBunched: s.isBunched
    }, 120, 10);
  }
}));
