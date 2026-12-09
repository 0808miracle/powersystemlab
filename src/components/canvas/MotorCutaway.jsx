import React from 'react';

/**
 * Engineering-grade 3-Phase Starter Power Circuit Schematic (IEC 60947-4-1)
 * Shows actual L1/L2/L3 power conductors, KM1/KM2/KM3 contactors, 6-terminal
 * motor stator block (U1/V1/W1 & W2/U2/V2), Star-Delta interlock, Soft-Starter SCRs,
 * and VFD Rectifier -> DC Link -> IGBT Inverter.
 */
export function MotorStarterSchematic({ startMethod, currentStage = '', isLight = false }) {
  const isStar = currentStage.includes('Star');
  const isDelta = currentStage.includes('Delta') || currentStage.includes('Steady') || currentStage.includes('Run');
  const isStopped = currentStage.includes('Standby') || currentStage.includes('Idle') || currentStage.includes('Stopped');

  const frameFill = isLight ? '#F8FAFC' : '#070B13';
  const frameStroke = isLight ? '#CBD5E1' : '#1E293B';
  const mutedStroke = isLight ? '#94A3B8' : '#334155';
  const labelColor = isLight ? '#334155' : '#CBD5E1';

  const km1Closed = !isStopped;
  const km2Closed = startMethod === 'star_delta' && isStar && !isStopped;
  const km3Closed = startMethod === 'star_delta' && isDelta && !isStopped;

  if (startMethod === 'star_delta') {
    const l1Color = km1Closed ? '#EF4444' : mutedStroke;
    const l2Color = km1Closed ? '#F59E0B' : mutedStroke;
    const l3Color = km1Closed ? '#3B82F6' : mutedStroke;
    const starColor = km2Closed ? '#06B6D4' : mutedStroke;
    const deltaColor = km3Closed ? '#10B981' : mutedStroke;

    return (
      <svg viewBox="0 0 240 128" className="w-full h-[118px] select-none" fill="none">
        <rect x="2" y="2" width="236" height="124" rx="8" fill={frameFill} stroke={frameStroke} strokeWidth="1" />

        {/* 3-Phase Supply Busbars (Top) */}
        <text x="12" y="14" fill={labelColor} fontSize="8" fontFamily="IBM Plex Mono, monospace" fontWeight="bold">L1 L2 L3</text>
        <line x1="22" y1="18" x2="22" y2="34" stroke={l1Color} strokeWidth="2.2" />
        <line x1="38" y1="18" x2="38" y2="34" stroke={l2Color} strokeWidth="2.2" />
        <line x1="54" y1="18" x2="54" y2="34" stroke={l3Color} strokeWidth="2.2" />

        {/* KM1 Main Contactor (3-Pole) */}
        <rect x="13" y="28" width="50" height="14" rx="3" fill={km1Closed ? (isLight ? '#DBEAFE' : '#1E3A8A') : 'transparent'} stroke={km1Closed ? '#3B82F6' : mutedStroke} strokeWidth="1.2" />
        <text x="38" y="38" textAnchor="middle" fill={km1Closed ? (isLight ? '#1D4ED8' : '#93C5FD') : labelColor} fontSize="7.5" fontFamily="IBM Plex Mono, monospace" fontWeight="bold">
          KM1 {km1Closed ? 'ON' : 'OFF'}
        </text>

        {/* Conductors KM1 -> U1, V1, W1 */}
        <line x1="22" y1="42" x2="22" y2="58" stroke={l1Color} strokeWidth="2.2" />
        <line x1="38" y1="42" x2="38" y2="58" stroke={l2Color} strokeWidth="2.2" />
        <line x1="54" y1="42" x2="54" y2="58" stroke={l3Color} strokeWidth="2.2" />

        {/* 6-Terminal Stator Winding Block (U1-U2, V1-V2, W1-W2) */}
        <rect x="10" y="58" width="110" height="44" rx="5" fill={isLight ? '#FFFFFF' : '#0B111E'} stroke={frameStroke} strokeWidth="1.2" />
        <text x="22" y="67" textAnchor="middle" fill={labelColor} fontSize="7" fontFamily="IBM Plex Mono, monospace" fontWeight="bold">U1</text>
        <text x="54" y="67" textAnchor="middle" fill={labelColor} fontSize="7" fontFamily="IBM Plex Mono, monospace" fontWeight="bold">V1</text>
        <text x="86" y="67" textAnchor="middle" fill={labelColor} fontSize="7" fontFamily="IBM Plex Mono, monospace" fontWeight="bold">W1</text>

        {/* 3 Stator Winding Coils */}
        <path d="M 22 69 C 28 74, 28 79, 22 83 C 16 87, 16 91, 22 93" stroke={l1Color} strokeWidth="2" />
        <path d="M 54 69 C 60 74, 60 79, 54 83 C 48 87, 48 91, 54 93" stroke={l2Color} strokeWidth="2" />
        <path d="M 86 69 C 92 74, 92 79, 86 83 C 80 87, 80 91, 86 93" stroke={l3Color} strokeWidth="2" />

        {/* Staggered Bottom Terminals: W2, U2, V2 */}
        <text x="22" y="100" textAnchor="middle" fill={labelColor} fontSize="7" fontFamily="IBM Plex Mono, monospace" fontWeight="bold">W2</text>
        <text x="54" y="100" textAnchor="middle" fill={labelColor} fontSize="7" fontFamily="IBM Plex Mono, monospace" fontWeight="bold">U2</text>
        <text x="86" y="100" textAnchor="middle" fill={labelColor} fontSize="7" fontFamily="IBM Plex Mono, monospace" fontWeight="bold">V2</text>

        {/* KM2 Star Contactor (Right Top) - Shorts W2-U2-V2 to Neutral Point Y */}
        <rect x="136" y="20" width="92" height="40" rx="5" fill={km2Closed ? (isLight ? '#CFFAFE' : '#083344') : (isLight ? '#F1F5F9' : '#0E1320')} stroke={km2Closed ? '#06B6D4' : mutedStroke} strokeWidth={km2Closed ? '1.8' : '1'} />
        <text x="182" y="32" textAnchor="middle" fill={km2Closed ? (isLight ? '#0E7490' : '#67E8F9') : labelColor} fontSize="8" fontFamily="IBM Plex Mono, monospace" fontWeight="bold">
          KM2 (STAR Y) {km2Closed ? '●' : '○'}
        </text>
        {/* Star Neutral Bridge */}
        <line x1="150" y1="44" x2="214" y2="44" stroke={starColor} strokeWidth="2.4" />
        <line x1="158" y1="44" x2="158" y2="53" stroke={starColor} strokeWidth="1.8" />
        <line x1="182" y1="44" x2="182" y2="53" stroke={starColor} strokeWidth="1.8" />
        <line x1="206" y1="44" x2="206" y2="53" stroke={starColor} strokeWidth="1.8" />
        <text x="182" y="56" textAnchor="middle" fill={starColor} fontSize="6.5" fontFamily="IBM Plex Mono, monospace">W2–U2–V2 = N (230V)</text>

        {/* Mechanical & Electrical Interlock Symbol */}
        <text x="182" y="70" textAnchor="middle" fill={isLight ? '#B45309' : '#FBBF24'} fontSize="7" fontFamily="IBM Plex Mono, monospace" fontWeight="bold">
          ▲ INTERLOCK (KM2 ⫫ KM3) ▼
        </text>

        {/* KM3 Delta Contactor (Right Bottom) - Bridges U1-W2, V1-U2, W1-V2 */}
        <rect x="136" y="76" width="92" height="42" rx="5" fill={km3Closed ? (isLight ? '#D1FAE5' : '#052E16') : (isLight ? '#F1F5F9' : '#0E1320')} stroke={km3Closed ? '#10B981' : mutedStroke} strokeWidth={km3Closed ? '1.8' : '1'} />
        <text x="182" y="88" textAnchor="middle" fill={km3Closed ? (isLight ? '#047857' : '#6EE7B7') : labelColor} fontSize="8" fontFamily="IBM Plex Mono, monospace" fontWeight="bold">
          KM3 (DELTA Δ) {km3Closed ? '●' : '○'}
        </text>
        {/* Delta Closed Loop Symbol */}
        <polygon points="164,111 182,95 200,111" fill="none" stroke={deltaColor} strokeWidth="2" />
        <text x="182" y="114" textAnchor="middle" fill={deltaColor} fontSize="6.5" fontFamily="IBM Plex Mono, monospace">400V L-L</text>

        {/* Bus tie from bottom terminals to KM2/KM3 */}
        <path d="M 22 102 L 22 114 L 136 114" stroke={km3Closed ? deltaColor : km2Closed ? starColor : mutedStroke} strokeWidth="1.6" />
        <path d="M 54 102 L 54 109 L 136 109" stroke={km3Closed ? deltaColor : km2Closed ? starColor : mutedStroke} strokeWidth="1.6" />
        <path d="M 86 102 L 86 105 L 136 105" stroke={km3Closed ? deltaColor : km2Closed ? starColor : mutedStroke} strokeWidth="1.6" />
      </svg>
    );
  }

  if (startMethod === 'dol') {
    const lineColor = km1Closed ? '#F59E0B' : mutedStroke;
    return (
      <svg viewBox="0 0 240 128" className="w-full h-[118px] select-none" fill="none">
        <rect x="2" y="2" width="236" height="124" rx="8" fill={frameFill} stroke={frameStroke} strokeWidth="1" />
        <text x="120" y="16" textAnchor="middle" fill={labelColor} fontSize="8" fontFamily="IBM Plex Mono, monospace" fontWeight="bold">
          DOL DIRECT FEEDER (400V 3Φ)
        </text>
        {[65, 120, 175].map((x, idx) => (
          <g key={x}>
            <text x={x} y="28" textAnchor="middle" fill={labelColor} fontSize="7.5" fontFamily="IBM Plex Mono, monospace">L{idx + 1}</text>
            <line x1={x} y1="31" x2={x} y2="48" stroke={lineColor} strokeWidth="2.4" />
            <line x1={x} y1="62" x2={x} y2="104" stroke={lineColor} strokeWidth="2.4" />
          </g>
        ))}
        {/* KM1 Main Contactor */}
        <rect x="40" y="45" width="160" height="18" rx="4" fill={km1Closed ? (isLight ? '#FEF3C7' : '#451A03') : 'transparent'} stroke={km1Closed ? '#F59E0B' : mutedStroke} strokeWidth="1.4" />
        <text x="120" y="57" textAnchor="middle" fill={km1Closed ? (isLight ? '#B45309' : '#FCD34D') : labelColor} fontSize="8" fontFamily="IBM Plex Mono, monospace" fontWeight="bold">
          KM1 MAIN CONTACTOR ({km1Closed ? 'CLOSED' : 'OPEN'})
        </text>
        {/* F2 Thermal Overload Relay */}
        <rect x="46" y="74" width="148" height="16" rx="3" fill={isLight ? '#EFF6FF' : '#0F172A'} stroke="#3B82F6" strokeWidth="1.2" />
        <text x="120" y="85" textAnchor="middle" fill={isLight ? '#1D4ED8' : '#93C5FD'} fontSize="7.5" fontFamily="IBM Plex Mono, monospace" fontWeight="bold">
          F2 BIMETAL OVERLOAD (Class 10)
        </text>
        <text x="120" y="116" textAnchor="middle" fill={lineColor} fontSize="8" fontFamily="IBM Plex Mono, monospace" fontWeight="bold">
          → U1 / V1 / W1 (100% V_line)
        </text>
      </svg>
    );
  }

  if (startMethod === 'soft_starter') {
    const scrColor = km1Closed ? '#10B981' : mutedStroke;
    return (
      <svg viewBox="0 0 240 128" className="w-full h-[118px] select-none" fill="none">
        <rect x="2" y="2" width="236" height="124" rx="8" fill={frameFill} stroke={frameStroke} strokeWidth="1" />
        <text x="120" y="16" textAnchor="middle" fill={labelColor} fontSize="8" fontFamily="IBM Plex Mono, monospace" fontWeight="bold">
          6× SCR ANTIPARALLEL SOFT STARTER
        </text>
        {[58, 120, 182].map((x, idx) => (
          <g key={x}>
            <line x1={x} y1="24" x2={x} y2="44" stroke={scrColor} strokeWidth="2.2" />
            {/* Back-to-back SCR symbol */}
            <rect x={x - 16} y="44" width="32" height="32" rx="4" fill={isLight ? '#ECFDF5' : '#052E16'} stroke={scrColor} strokeWidth="1.4" />
            <polygon points={`${x - 9},54 ${x - 2},54 ${x - 5.5},64`} fill={scrColor} />
            <polygon points={`${x + 2},66 ${x + 9},66 ${x + 5.5},56`} fill={scrColor} />
            <line x1={x} y1="76" x2={x} y2="104" stroke={scrColor} strokeWidth="2.2" />
            <text x={x} y="116" textAnchor="middle" fill={labelColor} fontSize="7.5" fontFamily="IBM Plex Mono, monospace">T{idx + 1}</text>
          </g>
        ))}
        <text x="120" y="94" textAnchor="middle" fill={isLight ? '#047857' : '#6EE7B7'} fontSize="7.5" fontFamily="IBM Plex Mono, monospace" fontWeight="bold">
          Phase Angle α Firing (40% → 100% V)
        </text>
      </svg>
    );
  }

  // VFD Schematic
  const vfdColor = km1Closed ? '#8B5CF6' : mutedStroke;
  return (
    <svg viewBox="0 0 240 128" className="w-full h-[118px] select-none" fill="none">
      <rect x="2" y="2" width="236" height="124" rx="8" fill={frameFill} stroke={frameStroke} strokeWidth="1" />
      <text x="120" y="16" textAnchor="middle" fill={labelColor} fontSize="8" fontFamily="IBM Plex Mono, monospace" fontWeight="bold">
        VFD: RECTIFIER → DC BUS → IGBT PWM
      </text>
      {/* 3-Stage Power Electronics Blocks */}
      <rect x="14" y="32" width="58" height="46" rx="5" fill={isLight ? '#EFF6FF' : '#0F172A'} stroke="#3B82F6" strokeWidth="1.4" />
      <text x="43" y="50" textAnchor="middle" fill={isLight ? '#1D4ED8' : '#93C5FD'} fontSize="7.5" fontFamily="IBM Plex Mono, monospace" fontWeight="bold">3Φ DIODE</text>
      <text x="43" y="62" textAnchor="middle" fill={labelColor} fontSize="7" fontFamily="IBM Plex Mono, monospace">RECTIFIER</text>

      <line x1="72" y1="45" x2="94" y2="45" stroke="#EF4444" strokeWidth="2.2" />
      <line x1="72" y1="65" x2="94" y2="65" stroke="#3B82F6" strokeWidth="2.2" />

      <rect x="94" y="32" width="52" height="46" rx="5" fill={isLight ? '#FEF3C7' : '#1E1B12'} stroke="#F59E0B" strokeWidth="1.4" />
      <text x="120" y="48" textAnchor="middle" fill={isLight ? '#B45309' : '#FCD34D'} fontSize="7.5" fontFamily="IBM Plex Mono, monospace" fontWeight="bold">DC LINK</text>
      <line x1="112" y1="56" x2="128" y2="56" stroke="#F59E0B" strokeWidth="2" />
      <line x1="112" y1="61" x2="128" y2="61" stroke="#F59E0B" strokeWidth="2" />
      <text x="120" y="73" textAnchor="middle" fill={labelColor} fontSize="6.5" fontFamily="IBM Plex Mono, monospace">565V DC</text>

      <line x1="146" y1="45" x2="166" y2="45" stroke="#EF4444" strokeWidth="2.2" />
      <line x1="146" y1="65" x2="166" y2="65" stroke="#3B82F6" strokeWidth="2.2" />

      <rect x="166" y="32" width="60" height="46" rx="5" fill={isLight ? '#F5F3FF' : '#1E1035'} stroke={vfdColor} strokeWidth="1.4" />
      <text x="196" y="50" textAnchor="middle" fill={isLight ? '#6D28D9' : '#C4B5FD'} fontSize="7.5" fontFamily="IBM Plex Mono, monospace" fontWeight="bold">6× IGBT</text>
      <text x="196" y="62" textAnchor="middle" fill={labelColor} fontSize="7" fontFamily="IBM Plex Mono, monospace">PWM V/f</text>

      <text x="120" y="102" textAnchor="middle" fill={vfdColor} fontSize="8" fontFamily="IBM Plex Mono, monospace" fontWeight="bold">
        Constant Torque • Soft Ramp 0 → 50Hz
      </text>
    </svg>
  );
}

/**
 * High-Grade TEFC 3-Phase Squirrel-Cage Induction Motor CAD Cutaway (IEC 60034-1)
 * Shows cast-iron finned stator housing, terminal box, PE frame ground,
 * 12 copper stator end-windings, rotating magnetic flux, squirrel-cage rotor, and shaft.
 */
export function MotorCutawaySvg({ currentRpm = 0, currentMultiple = 1, spinDuration = '1s', isLight = false }) {
  const isOverloaded = currentMultiple >= 5.0;
  const isStarting = currentMultiple >= 2.0 && currentMultiple < 5.0;
  const coilColor = isOverloaded ? '#EF4444' : isStarting ? '#F59E0B' : '#D97706';
  const fluxColor = currentRpm > 0 ? '#38BDF8' : (isLight ? '#94A3B8' : '#334155');
  const frameBg = isLight ? '#F1F5F9' : '#0B111E';
  const frameStroke = isLight ? '#64748B' : '#475569';

  return (
    <svg viewBox="0 0 210 124" className="w-full h-[114px] select-none" fill="none">
      {/* Top Terminal Box (U1, V1, W1) */}
      <rect x="84" y="3" width="42" height="14" rx="3" fill={isLight ? '#E2E8F0' : '#1E293B'} stroke={frameStroke} strokeWidth="1.3" />
      <text x="105" y="12.5" textAnchor="middle" fill={isLight ? '#0F172A' : '#E2E8F0'} fontSize="7" fontFamily="IBM Plex Mono, monospace" fontWeight="bold">U1 V1 W1</text>

      {/* Left Cast-Iron TEFC Cooling Fins & Housing */}
      <rect x="26" y="18" width="158" height="86" rx="14" fill={frameBg} stroke={frameStroke} strokeWidth="2.2" />
      {[28, 38, 48, 58, 68, 78, 88].map((y) => (
        <g key={y}>
          <line x1="20" y1={y} x2="34" y2={y} stroke={frameStroke} strokeWidth="2.4" strokeLinecap="round" />
          <line x1="176" y1={y} x2="190" y2={y} stroke={frameStroke} strokeWidth="2.4" strokeLinecap="round" />
        </g>
      ))}

      {/* Mounting Feet + Chassis PE Earth (Isolated from Phase Windings) */}
      <rect x="42" y="104" width="24" height="7" rx="2" fill={frameStroke} />
      <rect x="144" y="104" width="24" height="7" rx="2" fill={frameStroke} />
      <line x1="168" y1="108" x2="184" y2="108" stroke="#10B981" strokeWidth="1.5" />
      <line x1="184" y1="108" x2="184" y2="115" stroke="#10B981" strokeWidth="1.5" />
      <line x1="178" y1="115" x2="190" y2="115" stroke="#10B981" strokeWidth="1.5" />
      <line x1="180" y1="118" x2="188" y2="118" stroke="#10B981" strokeWidth="1.2" />
      <text x="196" y="114" fill="#10B981" fontSize="6.5" fontFamily="IBM Plex Mono, monospace" fontWeight="bold">PE</text>

      {/* Laminated Silicon-Steel Stator Core */}
      <circle cx="105" cy="61" r="37" fill={isLight ? '#CBD5E1' : '#1E293B'} stroke={frameStroke} strokeWidth="1.8" />

      {/* 12 Copper Stator Winding Slots */}
      {Array.from({ length: 12 }).map((_, i) => {
        const angle = (i * 30 * Math.PI) / 180;
        const cx = 105 + Math.cos(angle) * 30;
        const cy = 61 + Math.sin(angle) * 30;
        return (
          <circle
            key={i}
            cx={cx}
            cy={cy}
            r="4.2"
            fill={coilColor}
            stroke="#FDE68A"
            strokeWidth="0.9"
            style={isOverloaded ? { filter: 'drop-shadow(0 0 4px #EF4444)' } : undefined}
          />
        );
      })}

      {/* Rotating Air-Gap Magnetic Flux Ring */}
      <circle
        cx="105"
        cy="61"
        r="23"
        fill={isLight ? '#0F172A' : '#060A12'}
        stroke={fluxColor}
        strokeWidth="1.6"
        strokeDasharray="6 4"
      />

      {/* Rotating Squirrel-Cage Rotor + Copper/Aluminum Bars + Keyed Shaft */}
      <g
        style={{
          transformOrigin: '105px 61px',
          animation: currentRpm > 20 ? `spin ${spinDuration} linear infinite` : 'none'
        }}
      >
        <circle cx="105" cy="61" r="19" fill={isLight ? '#475569' : '#334155'} stroke="#94A3B8" strokeWidth="1.5" />
        {/* 8 Squirrel-Cage Rotor Bars */}
        {Array.from({ length: 8 }).map((_, i) => {
          const angle = (i * 45 * Math.PI) / 180;
          const bx = 105 + Math.cos(angle) * 14.5;
          const by = 61 + Math.sin(angle) * 14.5;
          return <circle key={i} cx={bx} cy={by} r="2" fill="#FBBF24" />;
        })}
        {/* Shaft & Keyway */}
        <circle cx="105" cy="61" r="6.5" fill="#CBD5E1" stroke="#0F172A" strokeWidth="1.2" />
        <rect x="103.5" y="54" width="3" height="4" fill="#F59E0B" />
      </g>

      {/* IEC 60034-1 IE3 Badge */}
      <text x="105" y="116" textAnchor="middle" fill={isLight ? '#475569' : '#94A3B8'} fontSize="7" fontFamily="IBM Plex Mono, monospace" fontWeight="bold">
        IEC 60034-1 • IE3 • 3Φ TEFC
      </text>
    </svg>
  );
}
