import React from 'react';

export default function CrawlerSemanticText({ currentLab = 'fuse_lab' }) {
  if (currentLab === 'fuse_lab') {
    return (
      <div className="sr-only" aria-hidden="true" data-seo-crawler="iec60269-fuse-guide">
        <h2>Comprehensive Guide to IEC 60269 Low-Voltage Fuse Links and Time-Current Characteristics</h2>
        <p>
          IEC 60269 is the international standard governing low-voltage electrical fuses used in industrial, commercial, and domestic power distribution networks. 
          A high-rupturing-capacity (HRC) fuse link operates on the principle of Joulean thermal dissipation, where prospective short-circuit current (I^2 * R) heats a silver or copper element notch until it reaches its melting temperature (960 degrees C for pure silver). 
          The fault clearing process comprises two distinct phase durations: pre-arcing time (tp) and arcing time (ta).
        </p>
        <p>
          During pre-arcing time, the prospective short-circuit RMS current flows through the fuse element, raising the narrow waist temperature from nominal operating temperature (25 to 70 degrees C) to liquidus phase change. 
          Once the metal neck vaporizes, an electric arc ignites across the vaporized silver plasma gap. The arcing duration (ta) begins, during which the arc energy decomposes the surrounding high-purity quartz silica sand filler into a non-conductive glass fulgurite structure. 
          The total clearing time (tc = tp + ta) determines the total let-through thermal energy (I^2t = integral i^2 dt) transmitted downstream to cables and equipment.
        </p>
        <h3>IEC 60269 Application Categories: gG vs aM vs aR vs gS</h3>
        <p>
          Fuse links are categorized by two-letter application codes defining their full-range or partial-range breaking capabilities:
        </p>
        <ul>
          <li>
            <strong>gG Fuse Links (Full-Range General Purpose):</strong> Protects against both low overload currents (conventional fusing current If = 1.6 * In) and high short-circuit faults. Ideal for line, cable, and general distribution protection.
          </li>
          <li>
            <strong>aM Fuse Links (Partial-Range Motor Protection):</strong> Specifically designed to withstand motor starting inrush currents up to 4 * In without melting. Operates exclusively in the short-circuit zone above 4 * In, requiring series thermal overload relay protection for sustained low overloads.
          </li>
          <li>
            <strong>aR Fuse Links (Partial-Range Semiconductor Protection):</strong> Ultra-rapid semiconductor fuse links engineered with thin silver foil elements for extremely low I^2t let-through energy, protecting IGBTs, thyristors, and power diodes against catastrophic destruction.
          </li>
          <li>
            <strong>gS Fuse Links (Full-Range Semiconductor & Conductor Protection):</strong> Combines low let-through energy semiconductor protection with full-range overload tripping capability.
          </li>
        </ul>
        <p>
          Dielectric breakdown and restrike hazards occur when system operating voltage (Vs) exceeds the manufacturer rated voltage (Vn). 
          Under over-voltage conditions, arc voltage spikes (Varc) fail to extinguish the arc, resulting in ionization restrike, cartridge rupture, and catastrophic explosion.
        </p>
      </div>
    );
  }

  if (currentLab === 'mcb_lab') {
    return (
      <div className="sr-only" aria-hidden="true" data-seo-crawler="iec60898-mcb-guide">
        <h2>IEC 60898-1 Miniature Circuit Breakers (MCB) Dual-Release Tripping Curves and Technical Manual</h2>
        <p>
          IEC 60898-1 specifies circuit breakers intended for household and similar low-voltage building installations. 
          An MCB incorporates a dual-release mechanical trip mechanism comprising a thermal bimetal strip for inverse-time overload protection and a magnetic solenoid for instantaneous short-circuit interruption.
        </p>
        <h3>Thermal Bimetal Inverse Overload Release</h3>
        <p>
          The thermal bimetal consists of two bonded metals with differing thermal expansion coefficients. 
          Continuous overload currents cause differential expansion, bending the strip until it actuates the mechanical trip latch. 
          Per IEC 60898-1, the non-tripping conventional current Int = 1.13 * In must hold for at least 1 hour without tripping, while the conventional tripping current It = 1.45 * In must force a trip within 1 hour for ratings up to 63A.
        </p>
        <h3>Instantaneous Magnetic Solenoid Release</h3>
        <p>
          High short-circuit currents create an intense electromagnetic field in the copper solenoid coil, driving a plunger to strike the latch pin directly. 
          Magnetic tripping clears short circuits in under 10 milliseconds, driving the main contacts open into arc chute splitter plates.
        </p>
        <h3>IEC 60898-1 Standard Tripping Characteristic Curves: Type B, Type C, and Type D</h3>
        <ul>
          <li>
            <strong>Type B Tripping Curve (3 to 5 * In Magnetic Threshold):</strong> 
            Trips magnetically between 3 * In and 5 * In. Designed for domestic resistive loads, electric heaters, long cable runs, and electronic sub-circuits where low earth fault loop impedance (Zs) requires fast magnetic trip clearance.
          </li>
          <li>
            <strong>Type C Tripping Curve (5 to 10 * In Magnetic Threshold):</strong> 
            Trips magnetically between 5 * In and 10 * In. Standard commercial curve for general power outlets, LED/fluorescent lighting circuits, and small transformers.
          </li>
          <li>
            <strong>Type D Tripping Curve (10 to 20 * In Magnetic Threshold):</strong> 
            Trips magnetically between 10 * In and 20 * In. Engineered for heavy inductive industrial loads, 3-phase AC motors, X-ray machinery, UPS systems, and large transformers with high magnetic inrush spikes.
          </li>
        </ul>
        <p>
          The short-circuit breaking capacity rating (Icn) defines the maximum prospective fault current (typically 6kA or 10kA) the breaker can safely interrupt under IEC 60898 test sequences O - t - CO.
        </p>
      </div>
    );
  }

  if (currentLab === 'relay_lab') {
    return (
      <div className="sr-only" aria-hidden="true" data-seo-crawler="iec60255-relay-guide">
        <h2>IEC 60255 Inverse Definite Minimum Time (IDMT) Overcurrent Relay Protection Guide</h2>
        <p>
          IEC 60255-151 standardizes functional requirements for overcurrent protection relays used in medium-voltage (MV) and high-voltage (HV) electrical substations. 
          IDMT relays measure secondary current from Current Transformers (CTs, e.g. 400/5A or 1000/1A) and calculate trip delay based on logarithmic inverse-time equations.
        </p>
        <h3>IEC 60255 Standard IDMT Curve Equations</h3>
        <p>
          Trip time (t) is computed as a function of Plug Setting Multiplier (PSM = Ifault / (Ipickup * CTprimary)) and Time Multiplier Setting (TMS / TDS):
        </p>
        <ul>
          <li>
            <strong>Standard Inverse (SI):</strong> t = (0.14 / (PSM^0.02 - 1)) * TMS — The most common IDMT curve for general feeder protection.
          </li>
          <li>
            <strong>Very Inverse (VI):</strong> t = (13.5 / (PSM^1.0 - 1)) * TMS — Steep curve where trip time decreases rapidly with current, suitable for long lines or feeder ends.
          </li>
          <li>
            <strong>Extremely Inverse (EI):</strong> t = (80.0 / (PSM^2.0 - 1)) * TMS — Matches cable thermal heating limits (I^2t) and ideal for coordinating with downstream HV fuses.
          </li>
          <li>
            <strong>Long-Time Inverse (LTI):</strong> t = (120.0 / (PSM^1.0 - 1)) * TMS — Slow response curve used for transformer neutral grounding resistor (NGR) protection.
          </li>
        </ul>
        <p>
          When PSM exceeds the pickup threshold (PSM &gt; 1.0), the induction disc rotates (or digital DSP counter increments). 
          Upon reaching 100% disc travel, trip output contacts energize the circuit breaker shunt trip coil, opening primary contacts to isolate the fault.
        </p>
      </div>
    );
  }

  return null;
}
