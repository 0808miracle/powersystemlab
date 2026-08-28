/**
 * Power Systems Lab - Engineering Standards & Constants
 * Standards: IEC 60909 (Short-circuit calculation), IEC 60269 (Low-voltage fuses),
 * IEEE C37.010, IEEE 1584 (Arc Flash), ANSI C37.2 (Device Numbers)
 */

export const ANSI_DEVICES = {
  "50": { code: "50", name: "Instantaneous Overcurrent", description: "Operates with no intentional time delay when current exceeds pickup." },
  "51": { code: "51", name: "AC Inverse Time Overcurrent", description: "Operates with inverse time characteristic (IEC/IEEE standard curves)." },
  "52": { code: "52", name: "AC Circuit Breaker", description: "Switching device capable of making, carrying, and breaking currents under normal & fault conditions." },
  "27": { code: "27", name: "Undervoltage Relay", description: "Detects bus or feeder voltage dropping below threshold." },
  "59": { code: "59", name: "Overvoltage Relay", description: "Detects bus voltage exceeding allowable rating." },
  "81": { code: "81", name: "Frequency Relay", description: "Under/over-frequency protection for grid stability." },
  "87": { code: "87", name: "Differential Relay", description: "Unit protection for transformers, generators, and buses based on Kirchhoff current balance." }
};

export const IEC_60909_VOLTAGE_FACTORS = {
  LV_LOW_TOLERANCE: { cMax: 1.05, cMin: 0.95, desc: "Low Voltage (100V..1000V) +6% tolerance" },
  LV_HIGH_TOLERANCE: { cMax: 1.10, cMin: 0.95, desc: "Low Voltage (100V..1000V) +10% tolerance" },
  MEDIUM_VOLTAGE: { cMax: 1.10, cMin: 1.00, desc: "Medium Voltage (>1kV..35kV)" },
  HIGH_VOLTAGE: { cMax: 1.10, cMin: 1.00, desc: "High Voltage (>35kV)" }
};

export const FAULT_TYPES = {
  THREE_PHASE: { id: "3ph", name: "3-Phase Symmetrical Fault", severity: "Highest balanced current", factor: 1.0 },
  LINE_TO_GROUND: { id: "slg", name: "Single Line-to-Ground (SLG)", severity: "Most frequent fault (~70%)", factor: 0.85 },
  LINE_TO_LINE: { id: "ll", name: "Line-to-Line Fault (L-L)", severity: "Phase-phase short circuit", factor: 0.866 },
  DOUBLE_LINE_TO_GROUND: { id: "2lg", name: "Double Line-to-Ground (2LG)", severity: "Severe unsymmetrical fault", factor: 0.95 }
};

export const SYSTEM_PRESETS = [
  {
    id: "industrial_feeder",
    name: "Industrial 400V Feeder (Fuse & Breaker)",
    category: "Fuse Lab",
    description: "400V Substation transformer supplying a motor control center through gG fuse and upstream MCCB.",
    voltageKV: 0.4,
    systemMVAsc: 50,
    xrRatio: 5.0,
    defaultFuseRating: 63,
    loadCurrentA: 42,
    faultLocation: "Load Terminal (Bus 2)"
  },
  {
    id: "substation_11kv",
    name: "11kV Distribution Network",
    category: "Short Circuit",
    description: "Medium-voltage distribution ring feeder with 11kV/400V distribution step-down transformers.",
    voltageKV: 11.0,
    systemMVAsc: 250,
    xrRatio: 12.0,
    defaultFuseRating: 160,
    loadCurrentA: 120,
    faultLocation: "Feeder Branch"
  },
  {
    id: "five_bus_transmission",
    name: "IEEE 5-Bus Benchmark System",
    category: "Load Flow",
    description: "Standard power flow test case with 2 generators, 3 load buses, and transmission lines.",
    voltageKV: 230,
    systemMVAsc: 1500,
    xrRatio: 15.0,
    defaultFuseRating: 250,
    loadCurrentA: 350,
    faultLocation: "Bus 3"
  }
];

export const IEC_INVERSE_CURVE_TYPES = {
  STANDARD_INVERSE: { k: 0.14, alpha: 0.02, name: "Standard Inverse (IEC SI)" },
  VERY_INVERSE: { k: 13.5, alpha: 1.0, name: "Very Inverse (IEC VI)" },
  EXTREMELY_INVERSE: { k: 80.0, alpha: 2.0, name: "Extremely Inverse (IEC EI)" },
  LONG_TIME_INVERSE: { k: 120.0, alpha: 1.0, name: "Long Time Inverse (IEC LTI)" }
};

/**
 * Calculates relay trip time based on IEC 60255-151 IDMT formula:
 * t = TMS * [ k / ((I / I_pickup)^alpha - 1) ]
 */
export function calculateIdmtTripTime(iActual, iPickup, tms = 0.1, curveType = IEC_INVERSE_CURVE_TYPES.STANDARD_INVERSE) {
  if (iActual <= iPickup) return Infinity;
  const ratio = iActual / iPickup;
  const denominator = Math.pow(ratio, curveType.alpha) - 1;
  if (denominator <= 0) return Infinity;
  return tms * (curveType.k / denominator);
}
