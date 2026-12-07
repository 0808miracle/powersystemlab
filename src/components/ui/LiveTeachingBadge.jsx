/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useLabStore } from '../../store/useLabStore.js';
import { useMcbStore } from '../../store/useMcbStore.js';
import { useMccbStore } from '../../store/useMccbStore.js';
import { useAcbStore } from '../../store/useAcbStore.js';
import { useRelayStore } from '../../store/useRelayStore.js';
import { useRcdStore } from '../../store/useRcdStore.js';
import { useShortCircuitStore } from '../../store/useShortCircuitStore.js';
import { useArcFlashStore } from '../../store/useArcFlashStore.js';
import { useMotorStore } from '../../store/useMotorStore.js';
import { useTransformerStore } from '../../store/useTransformerStore.js';
import { useCableStore } from '../../store/useCableStore.js';
import { useLoadflowStore } from '../../store/useLoadflowStore.js';
import { useSelectivityStore } from '../../store/useSelectivityStore.js';
import { 
  Zap, 
  Flame, 
  ShieldCheck, 
  AlertTriangle, 
  Info, 
  Sparkles, 
  HelpCircle, 
  ChevronRight, 
  X,
  BookOpen
} from 'lucide-react';
import { IEC_EXPLANATIONS } from '../../data/iecExplanations.js';
import { getPreArcingTime } from '../../core/fuse/fusePhysics.js';

export default function LiveTeachingBadge({ labId: explicitLabId }) {
  const activeLabNav = useLabStore((s) => s.mobileNavTab);
  const labId = explicitLabId || activeLabNav || 'fuse_lab';
  const [showDetailModal, setShowDetailModal] = useState(false);

  // Read primitive store values directly to maintain selector snapshot referential equality
  const fuseFaultCurrentA = useLabStore((s) => s.faultCurrentA);
  const fuseRatingA = useLabStore((s) => s.fuseRatingA);
  const fuseType = useLabStore((s) => s.fuseType);

  const mcbFaultCurrentA = useMcbStore((s) => s.faultCurrentA);
  const mcbRatingA = useMcbStore((s) => s.ratingA);
  const mcbCurve = useMcbStore((s) => s.curve);

  const mccbFaultCurrentA = useMccbStore((s) => s.faultCurrentA);
  const mccbRatingA = useMccbStore((s) => s.ratingA);
  const mccbIrMultiplier = useMccbStore((s) => s.irMultiplier);
  const mccbIsdMultiplier = useMccbStore((s) => s.isdMultiplier);
  const mccbIiMultiplier = useMccbStore((s) => s.iiMultiplier);

  const acbIcwkA = useAcbStore((s) => s.icwkA);

  const relayPsm = useRelayStore((s) => s.psm);
  const relayCurveId = useRelayStore((s) => s.curveId);

  const rcdLeakageCurrentMa = useRcdStore((s) => s.leakageCurrentMa);
  const rcdSensitivityMa = useRcdStore((s) => s.sensitivityMa);
  const rcdType = useRcdStore((s) => s.rcdType);
  const rcdLeakageWaveform = useRcdStore((s) => s.leakageWaveform);

  const scLineLengthKm = useShortCircuitStore((s) => s.lineLengthKm);
  const getShortCircuitResult = useShortCircuitStore((s) => s.getShortCircuitResult);

  const getArcFlashResult = useArcFlashStore((s) => s.getArcFlashResult);

  const motorKw = useMotorStore((s) => s.motorKw);
  const motorStartMethod = useMotorStore((s) => s.startMethod);

  const getSizingResults = useCableStore((s) => s.getSizingResults);

  const selectivityEvaluation = useSelectivityStore((s) => s.evaluation);

  // Dynamic Live Teaching Rules Engine
  const teachingInfo = useMemo(() => {
    switch (labId) {
      case 'mcb_lab': {
        const I = mcbFaultCurrentA || 120;
        const In = mcbRatingA || 16;
        const curve = mcbCurve || 'C';
        const multiple = I / In;

        // Specific MCB rules as requested
        if (multiple < 1.13) {
          return {
            title: "Normal load - No trip",
            sub: `Current is ${multiple.toFixed(2)}× In (< 1.13× In). Thermal bimetal does not deflect past trip latch.`,
            tag: "NORMAL LOAD",
            color: "emerald",
            icon: ShieldCheck,
            iecRef: "IEC 60898-1 Clause 8.6.1 (Conventional Non-Tripping Current Int = 1.13 In)"
          };
        } else if (multiple >= 1.13 && multiple < 3.0) {
          const approxTime = Math.round(60 / (multiple - 1.0));
          return {
            title: "Thermal bimetal heating - Will trip in ~60s",
            sub: `Overload range (${multiple.toFixed(1)}× In): Current heats the bimetallic strip (I²R). Trip expected in ~${Math.min(180, Math.max(15, approxTime))}s.`,
            tag: "THERMAL OVERLOAD",
            color: "amber",
            icon: Flame,
            iecRef: "IEC 60898-1 Clause 8.6.2 (Conventional Tripping Current It = 1.45 In)"
          };
        } else if (curve === 'D' && multiple >= 3.0 && multiple <= 10.0) {
          return {
            title: "Still thermal - MCB holds for motor start",
            sub: `Type D curve magnetic pick-up starts at 10×-20× In. At ${multiple.toFixed(1)}× In, breaker comfortably rides through motor inrush.`,
            tag: "MOTOR INRUSH HOLD",
            color: "blue",
            icon: Zap,
            iecRef: "IEC 60898-1 Type D Characteristic (Hold 10× In, Trip 20× In)"
          };
        } else if (multiple > (curve === 'B' ? 5 : curve === 'C' ? 10 : 20)) {
          return {
            title: "Magnetic trip - Instant <10ms - Short circuit",
            sub: `High fault current (${multiple.toFixed(1)}× In) exceeds magnetic solenoid threshold. Plunger operates instantaneously (<10ms).`,
            tag: "MAGNETIC SHORT-CIRCUIT",
            color: "red",
            icon: Zap,
            iecRef: `IEC 60898-1 Type ${curve} Instantaneous Range (${curve === 'B' ? '3-5×' : curve === 'C' ? '5-10×' : '10-20×'} In)`
          };
        } else {
          return {
            title: "Thermal / Magnetic Boundary",
            sub: `Current is ${multiple.toFixed(1)}× In. Operating in transition knee between inverse thermal heating and electromagnetic trip.`,
            tag: "TRANSITION ZONE",
            color: "purple",
            icon: Sparkles,
            iecRef: `IEC 60898-1 Type ${curve} TCC Curve`
          };
        }
      }

      case 'fuse_lab': {
        const I = fuseFaultCurrentA || 100;
        const In = fuseRatingA || 32;
        const fType = fuseType || 'gG';
        const multiple = I / In;
        const tMelt = getPreArcingTime(I, In, fType);
        if (!isFinite(tMelt) || tMelt >= 3600) {
          return {
            title: fType === 'aM' ? "aM Motor Inrush Hold (< 4× In)" : "Continuous Load - Element intact",
            sub: `Current is ${multiple.toFixed(2)}× In. ${fType} fuse remains in thermal equilibrium without melting.`,
            tag: "NORMAL LOAD",
            color: "emerald",
            icon: ShieldCheck,
            iecRef: "IEC 60269-1 Clause 7.3 (Conventional Non-Fusing Current Inf = 1.25 In)"
          };
        } else if (tMelt >= 0.005) {
          const tLabel = tMelt < 1 ? `${(tMelt * 1000).toFixed(0)}ms` : `${tMelt.toFixed(2)}s`;
          return {
            title: `Thermal Melting (~${tLabel}) - M-effect diffusion`,
            sub: `Overload/moderate fault (${multiple.toFixed(1)}× In). Tin bead diffuses into silver/copper strip for controlled melting.`,
            tag: "THERMAL MELTING",
            color: "amber",
            icon: Flame,
            iecRef: "IEC 60269-1 Clause 7.4 (Conventional Fusing Current If = 1.6 In)"
          };
        } else {
          return {
            title: `Sub-Cycle Adiabatic Vaporization (${(tMelt * 1000).toFixed(2)}ms)`,
            sub: `Severe fault (${multiple.toFixed(1)}× In) enters current-limiting zone (< 5ms). Quartz sand quenches arc into fulgurite glass.`,
            tag: "CURRENT LIMITING",
            color: "red",
            icon: Zap,
            iecRef: "IEC 60269-2 Breaking Capacity (Up to 120kA)"
          };
        }
      }

      case 'shortcircuit_lab': {
        const L = scLineLengthKm || 20;
        let res = null;
        try { res = getShortCircuitResult(); } catch (e) {}
        const ik = res ? res.ikInitialRmskA.toFixed(2) : '3.42';
        const ip = res ? res.ipPeakkA.toFixed(2) : '7.21';

        if (L >= 60) {
          return {
            title: `Ik'' Attenuated by Line Distance (${L}km → ${ik}kA)`,
            sub: `Because Zline = (R + jX) × L adds to grid Thevenin impedance, longer distance linearly reduces prospective short-circuit current.`,
            tag: "LINE ATTENUATION",
            color: "blue",
            icon: Info,
            iecRef: "IEC 60909-0 Clause 3.2 (Network Thevenin Source Impedance)"
          };
        } else {
          return {
            title: `Close-In Severe Fault: Ik'' = ${ik}kA • Ip = ${ip}kA`,
            sub: `Low feeder impedance causes intense prospective fault current with high DC offset (X/R = ${res?.netXr?.toFixed(1) || '12'}).`,
            tag: "SEVERE FAULT",
            color: "red",
            icon: Zap,
            iecRef: "IEC 60909-0 Peak Short-Circuit Current (Ip = κ · √2 · Ik'')"
          };
        }
      }

      case 'mccb_lab': {
        const I = mccbFaultCurrentA || 400;
        const In = mccbRatingA || 250;
        const Ir = In * (mccbIrMultiplier || 1.0);
        const Isd = Ir * (mccbIsdMultiplier || 5.0);
        const Ii = In * (mccbIiMultiplier || 10.0);

        if (I < Ir) {
          return {
            title: "Continuous Load - Within Ir Setting",
            sub: `Load current ${I}A is below long-time pickup threshold Ir (${Ir.toFixed(0)}A). Electronic trip unit remains idle.`,
            tag: "NORMAL LOAD",
            color: "emerald",
            icon: ShieldCheck,
            iecRef: "IEC 60947-2 Clause 4.7.1 (Long-Time Overload L-Characteristic)"
          };
        } else if (I < Isd) {
          return {
            title: "Long-Time Overload (L) - Cable Protection",
            sub: `Current (${(I / Ir).toFixed(1)}× Ir) triggers inverse-time thermal timing. Protects downstream cable insulation from overheating.`,
            tag: "L-ZONE OVERLOAD",
            color: "amber",
            icon: Flame,
            iecRef: "IEC 60947-2 Overload Protection"
          };
        } else if (I < Ii) {
          return {
            title: "Short-Time Delay (Isd, tsd) - Selective Grading",
            sub: `Current enters Short-Time selective zone. Breaker holds for intentional delay (tsd) to let downstream branch MCBs clear first.`,
            tag: "S-ZONE SELECTIVE DELAY",
            color: "blue",
            icon: Sparkles,
            iecRef: "IEC 60947-2 Category B (Time-Graded Discrimination)"
          };
        } else {
          return {
            title: "Instantaneous Short-Circuit (Ii) - Ultra-Fast",
            sub: `Fault current exceeds Ii (${Ii.toFixed(0)}A). Electronic trip unit bypasses all delays for immediate <20ms magnetic contact separation.`,
            tag: "I-ZONE INSTANT TRIP",
            color: "red",
            icon: Zap,
            iecRef: "IEC 60947-2 Clause 4.7.3 (Instantaneous Pick-Up)"
          };
        }
      }

      case 'acb_lab': {
        return {
          title: "Category B Substation Incomer - Master Discrimination",
          sub: `Air Circuit Breaker with high Icw rating (${acbIcwkA || 50}kA for 1.0s) guarantees master upstream selectivity during branch feeder faults.`,
          tag: "CATEGORY B ACB",
          color: "cyan",
          icon: Zap,
          iecRef: "IEC 60947-2 Clause 4.3.5.4 (Rated Short-Time Withstand Icw)"
        };
      }

      case 'relay_lab': {
        const psm = relayPsm || 1.0;
        if (psm < 1.0) {
          return {
            title: "Below Pick-Up Threshold (PSM < 1.0)",
            sub: `Current is below relay starter setting Is. IDMT microprocessor timing element is at rest.`,
            tag: "RELAY AT REST",
            color: "emerald",
            icon: ShieldCheck,
            iecRef: "IEC 60255-151 Clause 5.2"
          };
        } else if (psm < 8.0) {
          return {
            title: `IDMT Curve Timing (PSM = ${psm.toFixed(2)}×)`,
            sub: `Microprocessor integrates inverse formula t = TMS × 0.14 / (PSM^0.02 - 1). Precise grading with upstream/downstream devices.`,
            tag: "IDMT TIMING",
            color: "amber",
            icon: Sparkles,
            iecRef: `IEC 60255-151 (${relayCurveId || 'Standard Inverse'})`
          };
        } else {
          return {
            title: "High-Set Instantaneous Element (ANSI 50)",
            sub: `PSM (${psm.toFixed(1)}×) exceeds high-set threshold. Breaker trips instantly (<30ms) without intentional inverse delay.`,
            tag: "HIGH-SET INSTANT",
            color: "red",
            icon: Zap,
            iecRef: "IEC 60255-151 & IEEE C37.2 (ANSI 50 High-Set)"
          };
        }
      }

      case 'rcd_lab': {
        const I = rcdLeakageCurrentMa || 30;
        const Idn = rcdSensitivityMa || 30;
        const type = rcdType || 'AC';
        const wave = rcdLeakageWaveform || 'ac_sine';

        if (type === 'AC' && (wave === 'smooth_dc' || wave === 'rectified_half')) {
          return {
            title: "RCD Toroid Saturation Blinding",
            sub: `Type AC RCD cannot detect DC leakage. Smooth DC flux saturates magnetic core, blinding the coil to dangerous earth faults!`,
            tag: "BLINDNESS HAZARD",
            color: "red",
            icon: AlertTriangle,
            iecRef: "IEC 62423 & IEC 61008-1 (Type AC vs Type A / Type B)"
          };
        } else if (I >= Idn) {
          return {
            title: `Life Safety Disconnection (< 40ms @ ${I}mA)`,
            sub: `Differential flux ΔΦ > 0 creates secondary voltage on sensing coil, operating polarized relay to prevent ventricular fibrillation.`,
            tag: "SHOCK PROTECTION",
            color: "emerald",
            icon: ShieldCheck,
            iecRef: "IEC 60364-4-41 Clause 411.3.3 (30mA Life Safety Mandate)"
          };
        } else {
          return {
            title: `Leakage Below Sensitivity (${I}mA < ${Idn}mA)`,
            sub: `Residual leakage is within normal standing background level (capacitive cable leakage). No nuisance tripping occurs.`,
            tag: "STANDBY",
            color: "slate",
            icon: Info,
            iecRef: "IEC 61008-1 Non-Operating Threshold (0.5 IΔn)"
          };
        }
      }

      case 'arcflash_lab': {
        let res = null;
        try { res = getArcFlashResult(); } catch (e) {}
        const E = res ? res.incidentEnergyCalCm2.toFixed(1) : '12.4';
        const ppe = res ? res.ppeCategory : 'Category 2';
        return {
          title: `Arc Incident Energy E = ${E} cal/cm² (${ppe})`,
          sub: `Incident energy is directly proportional to clearing time and inverse square of working distance (E ∝ t / d²).`,
          tag: "ARC BLAST HAZARD",
          color: "red",
          icon: Flame,
          iecRef: "IEEE 1584-2018 & NFPA 70E Article 130.5"
        };
      }

      case 'motor_lab': {
        const kw = motorKw || 37;
        const method = motorStartMethod || 'dol';
        return {
          title: `Motor Starting Dynamics (${method.toUpperCase()} • ${kw}kW)`,
          sub: method === 'dol' 
            ? "Direct-On-Line draws 6×-8× full load current. Requires Type D MCB to prevent false inrush tripping." 
            : "Star-Delta / Soft-Starter reduces starting current and line voltage sag during motor acceleration.",
          tag: "STARTING DYNAMICS",
          color: "amber",
          icon: Zap,
          iecRef: "IEC 60034-1 & IEC 60947-4-1 (Motor Starting Transients)"
        };
      }

      case 'transformer_lab': {
        return {
          title: "Transformer Magnetizing Inrush & Harmonics",
          sub: `Core saturation during energization creates large 2nd harmonic (100Hz). Numerical 87T relays use 2nd harmonic restraint to block false tripping.`,
          tag: "TRANSFORMER DYNAMICS",
          color: "indigo",
          icon: Zap,
          iecRef: "IEC 60076-1 & IEC 60255-151 (Differential 87T Restraint)"
        };
      }

      case 'cable_lab': {
        let res = null;
        try { res = getSizingResults(); } catch (e) {}
        const vDrop = res ? res.voltageDropPercent.toFixed(2) : '2.10';
        const isOk = res ? res.voltageDropCompliant : true;
        return {
          title: isOk ? `Voltage Drop Compliant (ΔV = ${vDrop}% ≤ 3%)` : `Excessive Voltage Drop (ΔV = ${vDrop}% > 3%)`,
          sub: `Conductor resistance R = ρ·(L/S) causes voltage sag. Upsize cable cross-section to keep voltage drop under standard limits.`,
          tag: isOk ? "SIZING COMPLIANT" : "VOLTAGE SAG HAZARD",
          color: isOk ? "emerald" : "amber",
          icon: isOk ? ShieldCheck : AlertTriangle,
          iecRef: "IEC 60364-5-52 Table B.52.1 & Clause 525"
        };
      }

      case 'loadflow_lab': {
        return {
          title: "Reactive Power (Q) & Voltage Regulation",
          sub: `Transmission line voltage drop is primarily driven by reactive power flow (ΔV ≈ (R·P + X·Q) / V). Shunt capacitors restore bus voltage.`,
          tag: "LOAD FLOW",
          color: "cyan",
          icon: Zap,
          iecRef: "IEEE 399 & IEEE 1547 (Grid Voltage Stability)"
        };
      }

      case 'selectivity_lab': {
        const isSel = selectivityEvaluation?.isSelectivityGuaranteed;
        return {
          title: isSel ? "Total Series Selectivity Achieved" : "Partial Selectivity / Coordination Risk",
          sub: isSel 
            ? "Main Fuse (100A) > MCCB (63A) > MCB (16A) energy ratio exceeds 1.6×. Downstream device clears fault without upstream blackout."
            : "Upstream device curve overlaps downstream device. Upstream tripping may plunge the entire distribution switchboard into darkness.",
          tag: isSel ? "COORDINATED" : "MISCOORDINATED",
          color: isSel ? "emerald" : "amber",
          icon: isSel ? ShieldCheck : AlertTriangle,
          iecRef: "IEC 60947-2 Annex A (Total vs Partial Selectivity)"
        };
      }

      default:
        return {
          title: "Interactive Electrical Protection Lab",
          sub: "Adjust parameters on the left to observe real-time IEC physics and time-current characteristics.",
          tag: "LIVE PHYSICS",
          color: "blue",
          icon: Sparkles,
          iecRef: "IEC & IEEE Engineering Standards"
        };
    }
  }, [
    labId,
    fuseFaultCurrentA,
    fuseRatingA,
    mcbFaultCurrentA,
    mcbRatingA,
    mcbCurve,
    mccbFaultCurrentA,
    mccbRatingA,
    mccbIrMultiplier,
    mccbIsdMultiplier,
    mccbIiMultiplier,
    acbIcwkA,
    relayPsm,
    relayCurveId,
    rcdLeakageCurrentMa,
    rcdSensitivityMa,
    rcdType,
    rcdLeakageWaveform,
    scLineLengthKm,
    getShortCircuitResult,
    getArcFlashResult,
    motorKw,
    motorStartMethod,
    getSizingResults,
    selectivityEvaluation
  ]);

  const Icon = teachingInfo.icon;

  const colorStyles = {
    emerald: {
      bg: "bg-emerald-950/80 hover:bg-emerald-900/80",
      border: "border-emerald-500/40",
      glow: "shadow-emerald-500/10",
      tag: "bg-emerald-500/20 text-emerald-300 border-emerald-500/30",
      iconText: "text-emerald-400"
    },
    amber: {
      bg: "bg-amber-950/80 hover:bg-amber-900/80",
      border: "border-amber-500/40",
      glow: "shadow-amber-500/10",
      tag: "bg-amber-500/20 text-amber-300 border-amber-500/30",
      iconText: "text-amber-400"
    },
    blue: {
      bg: "bg-blue-950/80 hover:bg-blue-900/80",
      border: "border-blue-500/40",
      glow: "shadow-blue-500/10",
      tag: "bg-blue-500/20 text-blue-300 border-blue-500/30",
      iconText: "text-blue-400"
    },
    red: {
      bg: "bg-red-950/80 hover:bg-red-900/80",
      border: "border-red-500/50",
      glow: "shadow-red-500/20",
      tag: "bg-red-500/20 text-red-300 border-red-500/40 animate-pulse",
      iconText: "text-red-400"
    },
    cyan: {
      bg: "bg-cyan-950/80 hover:bg-cyan-900/80",
      border: "border-cyan-500/40",
      glow: "shadow-cyan-500/10",
      tag: "bg-cyan-500/20 text-cyan-300 border-cyan-500/30",
      iconText: "text-cyan-400"
    },
    purple: {
      bg: "bg-purple-950/80 hover:bg-purple-900/80",
      border: "border-purple-500/40",
      glow: "shadow-purple-500/10",
      tag: "bg-purple-500/20 text-purple-300 border-purple-500/30",
      iconText: "text-purple-400"
    },
    indigo: {
      bg: "bg-indigo-950/80 hover:bg-indigo-900/80",
      border: "border-indigo-500/40",
      glow: "shadow-indigo-500/10",
      tag: "bg-indigo-500/20 text-indigo-300 border-indigo-500/30",
      iconText: "text-indigo-400"
    },
    slate: {
      bg: "bg-slate-900/80 hover:bg-slate-800/80",
      border: "border-slate-700/50",
      glow: "shadow-slate-500/10",
      tag: "bg-slate-800 text-slate-300 border-slate-700",
      iconText: "text-slate-400"
    }
  }[teachingInfo.color || 'blue'];

  return (
    <>
      <motion.div 
        initial={{ opacity: 0, y: -10, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.25 }}
        onClick={() => setShowDetailModal(true)}
        className={`pointer-events-auto cursor-pointer flex items-center gap-2.5 px-3 py-2 rounded-2xl backdrop-blur-xl border ${colorStyles.bg} ${colorStyles.border} shadow-xl ${colorStyles.glow} max-w-[94vw] sm:max-w-md transition-all active:scale-98 group`}
        title="Click to view full IEC engineering explanation"
      >
        <div className={`w-7 h-7 rounded-xl flex items-center justify-center shrink-0 bg-black/40 ${colorStyles.iconText}`}>
          <Icon className="w-4 h-4" />
        </div>

        <div className="flex-1 min-w-0 pr-1">
          <div className="flex items-center gap-2">
            <span className={`text-[9px] font-mono font-extrabold px-1.5 py-0.2 rounded-md border uppercase tracking-wider ${colorStyles.tag}`}>
              {teachingInfo.tag}
            </span>
            <span className="text-[10px] text-slate-400 font-mono hidden xs:inline truncate">
              {teachingInfo.iecRef.split('(')[0]}
            </span>
          </div>

          <h4 className="text-xs font-bold text-white tracking-tight mt-0.5 line-clamp-1 group-hover:text-amber-200 transition-colors">
            {teachingInfo.title}
          </h4>
        </div>

        <div className="flex items-center gap-1 text-slate-400 group-hover:text-white shrink-0 pl-1">
          <HelpCircle className="w-3.5 h-3.5" />
          <ChevronRight className="w-3.5 h-3.5" />
        </div>
      </motion.div>

      {/* Expanded Teaching & Engineering Detail Modal */}
      <AnimatePresence>
        {showDetailModal && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/70 backdrop-blur-md">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              className="w-full max-w-lg bg-[#0F131D] border border-[#232B40] rounded-3xl p-5 shadow-2xl space-y-4 text-slate-200 select-none"
            >
              {/* Modal Header */}
              <div className="flex items-start justify-between gap-3 border-b border-[#1E2538] pb-3">
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-2xl flex items-center justify-center bg-black/50 ${colorStyles.iconText}`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <div>
                    <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-full border uppercase ${colorStyles.tag}`}>
                      {teachingInfo.tag}
                    </span>
                    <h3 className="text-base font-extrabold text-white mt-1">
                      {teachingInfo.title}
                    </h3>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setShowDetailModal(false)}
                  className="p-1.5 rounded-xl bg-[#181D2C] hover:bg-[#232B40] text-slate-400 hover:text-white transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Modal Body */}
              <div className="space-y-3 text-xs leading-relaxed text-slate-300">
                <div className="p-3 rounded-2xl bg-[#141824] border border-[#1E2538] space-y-1.5">
                  <span className="text-[10px] font-mono uppercase tracking-wider text-amber-400 font-bold flex items-center gap-1.5">
                    <BookOpen className="w-3.5 h-3.5" />
                    Physics & Engineering Explanation
                  </span>
                  <p className="text-slate-200">
                    {teachingInfo.sub}
                  </p>
                </div>

                <div className="p-3 rounded-2xl bg-[#141824] border border-[#1E2538] space-y-1.5">
                  <span className="text-[10px] font-mono uppercase tracking-wider text-[#5B8DEF] font-bold flex items-center gap-1.5">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    Standard & Clause Reference
                  </span>
                  <p className="text-slate-300 font-mono text-[11px]">
                    {teachingInfo.iecRef}
                  </p>
                </div>
              </div>

              {/* Modal Footer */}
              <div className="flex items-center justify-end pt-2">
                <button
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    setShowDetailModal(false);
                  }}
                  className="px-4 py-2 rounded-xl bg-[#1C2336] hover:bg-[#28324E] text-white font-bold text-xs cursor-pointer transition-colors border border-[#2B354F] active:scale-95"
                >
                  Understood (Close)
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
