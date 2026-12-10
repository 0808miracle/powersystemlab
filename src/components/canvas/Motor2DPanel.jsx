import React, { useState } from 'react';
import { Play, Square, OctagonAlert, RotateCcw } from 'lucide-react';
import { useLabStore } from '../../store/useLabStore.js';
import { useMotorStore } from '../../store/useMotorStore.js';

/**
 * Senior Industrial Controls 2D Switchgear & IEC 60617 SLD + Control Ladder
 * Views:
 *  1) 'panel' — Photorealistic 2.5D DIN-Rail Panel Wiring (MCB/MCCB, KM1/KM2/KM3, OLR, Soft Starter, VFD, 6-Stud Motor Box)
 *  2) 'sld'   — IEC 60617 Power SLD + Synchronized 230V Control Circuit Ladder (dynamic per startMethod)
 */
export default function Motor2DPanel({
  result,
  isPlaying,
  simTimeSec,
  onStart,
  onPause,
  onReset,
  isLight = false
}) {
  const [subView, setSubView] = useState('panel'); // 'panel' | 'sld'
  const [colorStd, setColorStd] = useState('IEC'); // 'IEC' (Br/Bk/Gy) | 'RYB' (R/Y/B)

  const manualBreakerOpen = useMotorStore((s) => s.manualBreakerOpen);
  const setManualBreakerOpen = useMotorStore((s) => s.setManualBreakerOpen);
  const singlePhaseLoss = useMotorStore((s) => s.singlePhaseLoss);
  const gridFreqHz = useLabStore((s) => s.gridFreqHz) || 50;

  const {
    motor,
    startMethod,
    cable,
    cableLengthM,
    breakerA,
    selectedCurve,
    olrMeta,
    currentInstantA,
    currentMultiple,
    currentRpm,
    currentStage,
    terminalVoltageV,
    liveVoltageDipPercent,
    thermalCapacityPct,
    cableLoadingPercent,
    isCableOverloaded,
    isBreakerTripped
  } = result;

  // Phase colors per IEC 60446 vs Indian IS / RYB standard
  const pColors = colorStd === 'RYB'
    ? ['#EF4444', '#EAB308', '#3B82F6'] // Red, Yellow, Blue
    : ['#92400E', '#1E293B', '#64748B']; // Brown, Black, Grey
  const pNames = colorStd === 'RYB' ? ['R (L1)', 'Y (L2)', 'B (L3)'] : ['L1 (Br)', 'L2 (Bk)', 'L3 (Gy)'];

  const isRunning = !manualBreakerOpen && !isBreakerTripped && simTimeSec > 0 && !currentStage.includes('Ready');
  const isDeadTime = currentStage.includes('Dead') || currentStage.includes('60ms');
  const isStar = startMethod === 'star_delta' && currentStage.includes('Star');
  const isDelta = startMethod === 'star_delta' && (currentStage.includes('Delta') || currentStage.includes('Steady')) && !isDeadTime;

  const km1Energized = isRunning && !isDeadTime;
  const km3StarEnergized = isRunning && startMethod === 'star_delta' && isStar;
  const km2DeltaEnergized = isRunning && startMethod === 'star_delta' && isDelta;

  const isInrush = currentMultiple >= 2.2;
  const flowColor = isDeadTime || !isRunning || currentInstantA <= 0.1
    ? 'none'
    : isInrush
    ? '#F97316'
    : '#10B981';
  const flowDur = `${Math.max(0.18, 0.9 / Math.max(0.4, currentMultiple)).toFixed(2)}s`;

  const handleBreakerClick = () => {
    if (isBreakerTripped) {
      onReset();
      setManualBreakerOpen(false);
      return;
    }
    if (!manualBreakerOpen && isPlaying) {
      onReset();
    }
    setManualBreakerOpen((prev) => !prev);
  };

  const handleStartClick = () => {
    if (manualBreakerOpen) setManualBreakerOpen(false);
    if (isBreakerTripped) onReset();
    onStart();
  };

  const handleStopClick = () => {
    onPause();
  };

  const handleEStopClick = () => {
    onReset();
    setManualBreakerOpen(true);
  };

  const bgPlate = isLight ? '#F1F5F9' : '#0B101B';
  const railMetal = isLight ? '#CBD5E1' : '#334155';
  const textMain = isLight ? '#0F172A' : '#F1F5F9';
  const textSub = isLight ? '#475569' : '#94A3B8';
  const cardBg = isLight ? '#FFFFFF' : '#111827';
  const cardBorder = isLight ? '#94A3B8' : '#334155';

  // Effective VFD frequency
  const vfdHz = startMethod === 'vfd'
    ? Math.max(0, Math.round((currentRpm / Math.max(1, motor.syncRpm)) * gridFreqHz))
    : gridFreqHz;

  const renderConductor = (key, pathD, phaseIdx, width = 4, pulse = flowColor, dashed = false) => {
    const l3Open = singlePhaseLoss && phaseIdx === 2;
    return (
      <g key={key}>
        <path
          d={pathD}
          stroke={l3Open ? '#475569' : pColors[phaseIdx]}
          strokeWidth={width}
          strokeDasharray={l3Open ? '6 4' : dashed ? '4 2' : 'none'}
        />
        {pulse !== 'none' && !l3Open && (
          <path d={pathD} stroke={pulse} strokeWidth={Math.max(2, width - 1.5)} strokeDasharray="8 10">
            <animate attributeName="stroke-dashoffset" values="36;0" dur={flowDur} repeatCount="indefinite" />
          </path>
        )}
      </g>
    );
  };

  return (
    <div className={`w-full h-full flex flex-col rounded-2xl border overflow-hidden shadow-xl ${
      isLight ? 'bg-slate-50 border-slate-300' : 'bg-[#080C16] border-[#1E293B]'
    }`}>
      {/* Top Sub-View & Color Standard Controls */}
      <div className={`px-3 py-1.5 border-b flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono shrink-0 ${
        isLight ? 'bg-white border-slate-200' : 'bg-[#0D121F] border-[#1E2538]'
      }`}>
        <div className="flex items-center gap-1 bg-[#121827]/10 p-0.5 rounded-xl border border-slate-500/30">
          <button
            type="button"
            onClick={() => setSubView('panel')}
            className={`px-2.5 py-1 rounded-lg font-bold cursor-pointer transition-all ${
              subView === 'panel'
                ? 'bg-cyan-600 text-white shadow-sm'
                : isLight ? 'text-slate-600 hover:bg-slate-200' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Realistic Panel Wiring
          </button>
          <button
            type="button"
            onClick={() => setSubView('sld')}
            className={`px-2.5 py-1 rounded-lg font-bold cursor-pointer transition-all ${
              subView === 'sld'
                ? 'bg-blue-600 text-white shadow-sm'
                : isLight ? 'text-slate-600 hover:bg-slate-200' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            IEC 60617 SLD &amp; Control
          </button>
        </div>

        {/* Hands-on Panel Pushbuttons + IEC/RYB Toggle */}
        <div className="flex items-center gap-1.5 flex-wrap">
          <button
            type="button"
            onClick={handleStartClick}
            className="px-2 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold flex items-center gap-1 cursor-pointer active:scale-95"
            title="Start PB (Green NO)"
          >
            <Play className="w-3 h-3 fill-current" /> START
          </button>
          <button
            type="button"
            onClick={handleStopClick}
            className="px-2 py-1 rounded-lg bg-rose-600 hover:bg-rose-500 text-white font-bold flex items-center gap-1 cursor-pointer active:scale-95"
            title="Stop PB (Red NC)"
          >
            <Square className="w-3 h-3 fill-current" /> STOP
          </button>
          <button
            type="button"
            onClick={handleEStopClick}
            className="px-2 py-1 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-black flex items-center gap-1 cursor-pointer active:scale-95"
            title="Emergency Stop (Opens Breaker)"
          >
            <OctagonAlert className="w-3 h-3" /> E-STOP
          </button>

          <button
            type="button"
            onClick={() => setColorStd((s) => (s === 'IEC' ? 'RYB' : 'IEC'))}
            className={`px-2 py-1 rounded-lg border font-bold cursor-pointer ${
              isLight ? 'bg-slate-100 text-slate-700 border-slate-300' : 'bg-[#131A2A] text-slate-300 border-[#28334A]'
            }`}
            title="Toggle Conductor Color Standard (IEC Brown/Black/Grey vs RYB)"
          >
            {colorStd === 'IEC' ? 'IEC (Br/Bk/Gy)' : 'RYB (R/Y/B)'}
          </button>
        </div>
      </div>

      {/* Main 2D SVG Stage */}
      <div className="flex-1 min-h-0 w-full flex items-center justify-center p-1.5 overflow-hidden">
        {subView === 'panel' ? (
          <svg viewBox="0 0 920 385" className="w-full h-full max-h-[370px] select-none" fill="none">
            <defs>
              <linearGradient id="dinRailGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={isLight ? '#E2E8F0' : '#475569'} />
                <stop offset="50%" stopColor={isLight ? '#94A3B8' : '#1E293B'} />
                <stop offset="100%" stopColor={isLight ? '#CBD5E1' : '#334155'} />
              </linearGradient>
              <linearGradient id="motorBodyGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={isLight ? '#64748B' : '#334155'} />
                <stop offset="50%" stopColor={isLight ? '#475569' : '#1E293B'} />
                <stop offset="100%" stopColor={isLight ? '#334155' : '#0F172A'} />
              </linearGradient>
            </defs>

            {/* Brushed Steel Panel Backplate */}
            <rect x="8" y="8" width="904" height="369" rx="12" fill={bgPlate} stroke={cardBorder} strokeWidth="1.5" />

            {/* Top Horizontal DIN Rail (35mm EN 50022) */}
            <rect x="24" y="102" width="520" height="22" rx="3" fill="url(#dinRailGrad)" stroke="#64748B" strokeWidth="1" />
            {[40, 120, 200, 280, 360, 440, 515].map((rx) => (
              <rect key={rx} x={rx} y="109" width="12" height="8" rx="4" fill={bgPlate} opacity="0.65" />
            ))}

            {/* 3-Phase Incoming Supply Busbars at Top Left */}
            {[54, 78, 102].map((bx, i) => (
              <g key={bx}>
                <line x1={bx} y1="18" x2={bx} y2="48" stroke={pColors[i]} strokeWidth="6" strokeLinecap="round" />
                <text x={bx} y="30" textAnchor="middle" fill="#FFF" fontSize="7" fontFamily="monospace" fontWeight="bold">L{i + 1}</text>
              </g>
            ))}

            {/* 1. UPSTREAM 3-POLE MCB (<=63A) OR MCCB (>63A) — CLICKABLE TOGGLE HANDLE */}
            <g className="cursor-pointer" onClick={handleBreakerClick}>
              <rect x="30" y="48" width="96" height="145" rx="7" fill={cardBg} stroke={isBreakerTripped ? '#EF4444' : cardBorder} strokeWidth="2" />
              <text x="78" y="64" textAnchor="middle" fill={textMain} fontSize="9.5" fontFamily="monospace" fontWeight="bold">
                {breakerA <= 63 ? `MCB ${breakerA}A` : `MCCB ${breakerA}A`}
              </text>
              <text x="78" y="76" textAnchor="middle" fill={textSub} fontSize="7.5" fontFamily="monospace">
                {selectedCurve.name}
              </text>

              {/* Top & Bottom Brass Screw Terminals */}
              {[48, 78, 108].map((tx, i) => (
                <g key={tx}>
                  <circle cx={tx} cy="54" r="3.5" fill="#FBBF24" stroke="#92400E" strokeWidth="1" />
                  <circle cx={tx} cy="186" r="3.5" fill="#FBBF24" stroke="#92400E" strokeWidth="1" />
                  <rect x={tx - 6} y="82" width="12" height="10" rx="2" fill={pColors[i]} />
                </g>
              ))}

              {/* Clickable Breaker Handle (UP=ON Red, DOWN=OFF Green, MID=TRIPPED Amber) */}
              <rect x="44" y="102" width="68" height="44" rx="5" fill={isLight ? '#E2E8F0' : '#090D16'} stroke="#475569" strokeWidth="1" />
              <g transform={`translate(78, ${isBreakerTripped ? 124 : manualBreakerOpen ? 134 : 112})`}>
                <rect
                  x="-26"
                  y="-9"
                  width="52"
                  height="18"
                  rx="4"
                  fill={isBreakerTripped ? '#F59E0B' : manualBreakerOpen ? '#10B981' : '#EF4444'}
                  stroke="#FFFFFF"
                  strokeWidth="1"
                />
                <text x="0" y="3.5" textAnchor="middle" fill="#FFFFFF" fontSize="8" fontFamily="monospace" fontWeight="bold">
                  {isBreakerTripped ? 'TRIPPED' : manualBreakerOpen ? 'OFF (0)' : 'ON (I)'}
                </text>
              </g>
              <text x="78" y="164" textAnchor="middle" fill="#38BDF8" fontSize="7" fontFamily="monospace" fontWeight="bold">
                [Click Handle]
              </text>
            </g>

            {/* 2. DYNAMIC STARTER HARDWARE MOUNTED ON DIN RAIL */}
            {startMethod === 'dol' && (
              <g>
                {/* MCCB -> KM1 Power Conductors */}
                {[0, 1, 2].map((i) => {
                  const sx = 48 + i * 30;
                  const dx = 180 + i * 28;
                  return renderConductor(`dol-in-${i}`, `M ${sx} 190 C ${sx} 215, ${dx} 28, ${dx} 54`, i, 4);
                })}

                {/* KM1 Main Contactor */}
                <rect x="160" y="50" width="96" height="118" rx="6" fill={cardBg} stroke={km1Energized ? '#3B82F6' : cardBorder} strokeWidth="2" />
                <text x="208" y="65" textAnchor="middle" fill={textMain} fontSize="9.5" fontFamily="monospace" fontWeight="bold">KM1 (Main)</text>
                <text x="208" y="76" textAnchor="middle" fill={textSub} fontSize="7" fontFamily="monospace">A1/A2 • 1-3-5</text>
                {/* Animated Red Mechanical Plunger Flag */}
                <rect x="184" y="88" width="48" height="24" rx="4" fill={isLight ? '#E2E8F0' : '#090D16'} stroke="#475569" strokeWidth="1" />
                <rect
                  x={km1Energized ? 192 : 187}
                  y="92"
                  width="32"
                  height="16"
                  rx="3"
                  fill={km1Energized ? '#EF4444' : '#64748B'}
                />
                <text x="208" y="103" textAnchor="middle" fill="#FFF" fontSize="7.5" fontFamily="monospace" fontWeight="bold">
                  {km1Energized ? 'PULLED' : 'OPEN'}
                </text>
                <text x="208" y="156" textAnchor="middle" fill={textSub} fontSize="7" fontFamily="monospace">2/T1 4/T2 6/T3</text>

                {/* F1 Thermal Overload Relay (Directly Coupled Below KM1) */}
                <rect x="160" y="172" width="96" height="88" rx="6" fill={cardBg} stroke={isBreakerTripped ? '#EF4444' : cardBorder} strokeWidth="1.8" />
                <text x="208" y="187" textAnchor="middle" fill={textMain} fontSize="9" fontFamily="monospace" fontWeight="bold">F1 OLR ({olrMeta.label})</text>
                {/* Live Thermal Bar */}
                <rect x="172" y="196" width="72" height="10" rx="3" fill="#1E293B" />
                <rect x="172" y="196" width={Math.max(4, (thermalCapacityPct / 100) * 72)} height="10" rx="3" fill={thermalCapacityPct > 80 ? '#EF4444' : '#F59E0B'} />
                <text x="208" y="218" textAnchor="middle" fill={textSub} fontSize="7.5" fontFamily="monospace">I²t: {thermalCapacityPct}%</text>
                {/* TEST / RESET Buttons */}
                <rect x="172" y="228" width="32" height="18" rx="3" fill="#3B82F6" />
                <text x="188" y="240" textAnchor="middle" fill="#FFF" fontSize="7" fontFamily="monospace" fontWeight="bold">TEST</text>
                <g onClick={onReset} className="cursor-pointer">
                  <rect x="212" y="228" width="32" height="18" rx="3" fill="#10B981" />
                  <text x="228" y="240" textAnchor="middle" fill="#FFF" fontSize="7" fontFamily="monospace" fontWeight="bold">RST</text>
                </g>

                {/* 3 Curved Conductors OLR -> Motor Box (U1, V1, W1) */}
                {[0, 1, 2].map((i) => {
                  const sx = 180 + i * 28;
                  const tx = 588 + i * 32;
                  return renderConductor(`dol-out-${i}`, `M ${sx} 260 C ${sx} 335, ${tx - 70} 335, ${tx} 195`, i, isCableOverloaded ? 6 : 4.5);
                })}
              </g>
            )}

            {startMethod === 'star_delta' && (
              <g>
                {/* MCCB -> KM1 Conductors */}
                {[0, 1, 2].map((i) => {
                  const sx = 48 + i * 30;
                  const dx = 166 + i * 26;
                  return renderConductor(`yd-in-${i}`, `M ${sx} 190 C ${sx} 215, ${dx} 28, ${dx} 54`, i, 3.8);
                })}

                {/* KM1 Main + OLR (0.58*In) */}
                <rect x="148" y="50" width="90" height="114" rx="6" fill={cardBg} stroke={km1Energized ? '#3B82F6' : cardBorder} strokeWidth="2" />
                <text x="193" y="65" textAnchor="middle" fill={textMain} fontSize="9" fontFamily="monospace" fontWeight="bold">KM1 (Main)</text>
                <rect x="166" y="84" width="54" height="22" rx="4" fill={isLight ? '#E2E8F0' : '#090D16'} />
                <rect x={km1Energized ? 174 : 169} y="88" width="38" height="14" rx="3" fill={km1Energized ? '#EF4444' : '#64748B'} />
                <text x="193" y="98" textAnchor="middle" fill="#FFF" fontSize="7" fontFamily="monospace" fontWeight="bold">{km1Energized ? 'PULLED' : 'OPEN'}</text>
                {/* OLR coupled below KM1 */}
                <rect x="148" y="168" width="90" height="62" rx="6" fill={cardBg} stroke={cardBorder} strokeWidth="1.6" />
                <text x="193" y="182" textAnchor="middle" fill={textMain} fontSize="8" fontFamily="monospace" fontWeight="bold">OLR (0.58×In)</text>
                <rect x="160" y="190" width="66" height="8" rx="3" fill="#1E293B" />
                <rect x="160" y="190" width={Math.max(4, (thermalCapacityPct / 100) * 66)} height="8" rx="3" fill={thermalCapacityPct > 80 ? '#EF4444' : '#F59E0B'} />
                <text x="193" y="214" textAnchor="middle" fill={textSub} fontSize="7" fontFamily="monospace">I²t: {thermalCapacityPct}%</text>

                {/* KM2 Delta Contactor */}
                <rect x="252" y="50" width="90" height="114" rx="6" fill={cardBg} stroke={km2DeltaEnergized ? '#10B981' : cardBorder} strokeWidth="2" />
                <text x="297" y="65" textAnchor="middle" fill={textMain} fontSize="9" fontFamily="monospace" fontWeight="bold">KM2 (Delta Δ)</text>
                <rect x="270" y="84" width="54" height="22" rx="4" fill={isLight ? '#E2E8F0' : '#090D16'} />
                <rect x={km2DeltaEnergized ? 278 : 273} y="88" width="38" height="14" rx="3" fill={km2DeltaEnergized ? '#10B981' : '#64748B'} />
                <text x="297" y="98" textAnchor="middle" fill="#FFF" fontSize="7" fontFamily="monospace" fontWeight="bold">{km2DeltaEnergized ? 'CLOSED' : 'OPEN'}</text>

                {/* KM3 Star Contactor with TOP L1-L2-L3 Copper Shorting Bridge */}
                <rect x="356" y="50" width="90" height="114" rx="6" fill={cardBg} stroke={km3StarEnergized ? '#06B6D4' : cardBorder} strokeWidth="2" />
                {/* Top Copper Star Shorting Bridge */}
                <rect x="366" y="42" width="70" height="8" rx="2" fill="#F59E0B" stroke="#B45309" strokeWidth="1" />
                <text x="401" y="65" textAnchor="middle" fill={textMain} fontSize="9" fontFamily="monospace" fontWeight="bold">KM3 (Star Y)</text>
                <rect x="374" y="84" width="54" height="22" rx="4" fill={isLight ? '#E2E8F0' : '#090D16'} />
                <rect x={km3StarEnergized ? 382 : 377} y="88" width="38" height="14" rx="3" fill={km3StarEnergized ? '#06B6D4' : '#64748B'} />
                <text x="401" y="98" textAnchor="middle" fill="#FFF" fontSize="7" fontFamily="monospace" fontWeight="bold">{km3StarEnergized ? 'STAR Y' : 'OPEN'}</text>

                {/* 60ms Dead Time Flash Indicator */}
                {isDeadTime && (
                  <rect x="248" y="176" width="200" height="26" rx="6" fill="#F59E0B" />
                )}
                {isDeadTime && (
                  <text x="348" y="193" textAnchor="middle" fill="#0F172A" fontSize="9" fontFamily="monospace" fontWeight="bold">
                    ⚡ 60ms OPEN TRANSITION
                  </text>
                )}

                {/* 6 Color-Coded Wires to U1,V1,W1 (Bottom) and W2,U2,V2 (Top) */}
                {[0, 1, 2].map((i) => {
                  const sx1 = 166 + i * 26;
                  const tx1 = 588 + i * 32;
                  const p1 = `M ${sx1} 230 C ${sx1} 325, ${tx1 - 60} 325, ${tx1} 195`;

                  const sx2 = (km3StarEnergized ? 375 : 271) + i * 26;
                  const tx2 = 588 + i * 32;
                  const p2 = `M ${sx2} 164 C ${sx2} 285, ${tx2 - 60} 285, ${tx2} 145`;
                  const retPulse = flowColor === 'none' ? 'none' : km3StarEnergized ? '#06B6D4' : '#10B981';
                  return (
                    <g key={i}>
                      {renderConductor(`yd-out1-${i}`, p1, i, 3.8, flowColor)}
                      {renderConductor(`yd-out2-${i}`, p2, i, 3.2, retPulse, !km3StarEnergized)}
                    </g>
                  );
                })}
              </g>
            )}

            {(startMethod === 'soft_starter' || startMethod === 'vfd') && (
              <g>
                {/* MCCB -> Drive Input */}
                {[0, 1, 2].map((i) => {
                  const sx = 48 + i * 30;
                  const dx = 185 + i * 34;
                  return renderConductor(`drv-in-${i}`, `M ${sx} 190 C ${sx} 215, ${dx} 28, ${dx} 50`, i, 4);
                })}

                {/* Soft Starter / VFD Faceplate */}
                <rect x="162" y="50" width="142" height="190" rx="10" fill={cardBg} stroke={startMethod === 'vfd' ? '#8B5CF6' : '#10B981'} strokeWidth="2.2" />
                <text x="233" y="70" textAnchor="middle" fill={textMain} fontSize="10" fontFamily="monospace" fontWeight="bold">
                  {startMethod === 'vfd' ? 'VFD INVERTER' : 'SOFT STARTER'}
                </text>
                {/* Digital LCD Screen */}
                <rect x="176" y="80" width="114" height="58" rx="6" fill="#05080F" stroke="#334155" strokeWidth="1.2" />
                <text x="233" y="102" textAnchor="middle" fill="#38BDF8" fontSize="13" fontFamily="monospace" fontWeight="bold">
                  {startMethod === 'vfd' ? `${vfdHz}.0 Hz` : `${Math.round((terminalVoltageV / 400) * 100)}% V`}
                </text>
                <text x="233" y="124" textAnchor="middle" fill="#10B981" fontSize="10" fontFamily="monospace" fontWeight="bold">
                  {currentInstantA} A • {currentRpm} RPM
                </text>

                {/* Semiconductor / Bypass Status LEDs */}
                <text x="233" y="156" textAnchor="middle" fill={textSub} fontSize="8" fontFamily="monospace" fontWeight="bold">
                  {startMethod === 'vfd' ? 'DC BUS: 565V • 6× IGBT PWM' : '6× SCR FIRING • BYPASS'}
                </text>
                {[192, 233, 274].map((lx) => (
                  <circle key={lx} cx={lx} cy="176" r="6" fill={isRunning ? (startMethod === 'vfd' ? '#A855F7' : '#10B981') : '#334155'} />
                ))}

                {/* 3 Output Wires to Motor U1/V1/W1 */}
                {[0, 1, 2].map((i) => {
                  const sx = 185 + i * 34;
                  const tx = 588 + i * 32;
                  return renderConductor(`drv-out-${i}`, `M ${sx} 240 C ${sx} 325, ${tx - 70} 325, ${tx} 195`, i, 4.5);
                })}
              </g>
            )}

            {singlePhaseLoss && (
              <g>
                <rect x="470" y="294" width="96" height="22" rx="5" fill="#EF4444" />
                <text x="518" y="308" textAnchor="middle" fill="#FFFFFF" fontSize="8.5" fontFamily="monospace" fontWeight="bold">
                  ⚠ L3 PHASE OPEN
                </text>
              </g>
            )}

            {/* 3. 6-STUD MOTOR TERMINAL BOX (W2/U2/V2 TOP, U1/V1/W1 BOTTOM) + TEFC MOTOR */}
            <g>
              {/* Motor Frame Side-View */}
              <rect x="688" y="110" width="185" height="145" rx="18" fill="url(#motorBodyGrad)" stroke="#64748B" strokeWidth="2" />
              {[130, 148, 166, 184, 202, 220, 238].map((fy) => (
                <line key={fy} x1="698" y1={fy} x2="862" y2={fy} stroke="#94A3B8" strokeWidth="2" opacity="0.45" />
              ))}
              {/* Thermal Windings Glow */}
              {thermalCapacityPct > 25 && (
                <rect x="710" y="132" width="140" height="100" rx="12" fill="#EF4444" opacity={Math.min(0.45, thermalCapacityPct / 180)} />
              )}
              {/* Rotating Shaft on Right */}
              <rect x="873" y="170" width="32" height="24" rx="3" fill="#CBD5E1" stroke="#475569" strokeWidth="1.5" />
              <text x="780" y="176" textAnchor="middle" fill="#FFFFFF" fontSize="11" fontFamily="monospace" fontWeight="bold">
                TEFC {motor.powerKw} kW
              </text>
              <text x="780" y="196" textAnchor="middle" fill="#38BDF8" fontSize="11" fontFamily="monospace" fontWeight="bold">
                {currentRpm} RPM
              </text>
              <text x="780" y="214" textAnchor="middle" fill="#FBBF24" fontSize="9" fontFamily="monospace">
                {currentInstantA} A ({currentMultiple.toFixed(2)}× In)
              </text>

              {/* 6-Stud Motor Terminal Box */}
              <rect x="562" y="112" width="118" height="108" rx="8" fill={cardBg} stroke={cardBorder} strokeWidth="2" />
              <text x="621" y="128" textAnchor="middle" fill={textMain} fontSize="8.5" fontFamily="monospace" fontWeight="bold">
                6-STUD TERMINAL BOX
              </text>

              {/* Brass Jumper Links Installed ONLY for DOL / Soft / VFD (NOT for Star-Delta!) */}
              {startMethod !== 'star_delta' && [588, 620, 652].map((sx) => (
                <rect key={sx} x={sx - 6} y="144" width="12" height="52" rx="3" fill="#F59E0B" stroke="#92400E" strokeWidth="1.2" />
              ))}

              {/* Top Row: W2, U2, V2 | Bottom Row: U1, V1, W1 */}
              {['W2', 'U2', 'V2'].map((lbl, idx) => {
                const sx = 588 + idx * 32;
                return (
                  <g key={lbl}>
                    <circle cx={sx} cy="146" r="5.5" fill="#FBBF24" stroke="#78350F" strokeWidth="1.2" />
                    <text x={sx} y="138" textAnchor="middle" fill={textSub} fontSize="7" fontFamily="monospace" fontWeight="bold">{lbl}</text>
                  </g>
                );
              })}
              {['U1', 'V1', 'W1'].map((lbl, idx) => {
                const sx = 588 + idx * 32;
                return (
                  <g key={lbl}>
                    <circle cx={sx} cy="194" r="5.5" fill="#FBBF24" stroke="#78350F" strokeWidth="1.2" />
                    <text x={sx} y="210" textAnchor="middle" fill={textSub} fontSize="7" fontFamily="monospace" fontWeight="bold">{lbl}</text>
                  </g>
                );
              })}
              <text x="621" y="232" textAnchor="middle" fill={startMethod === 'star_delta' ? '#06B6D4' : '#F59E0B'} fontSize="7.5" fontFamily="monospace" fontWeight="bold">
                {startMethod === 'star_delta' ? 'NO LINKS (6-WIRE Y-Δ)' : 'BRASS Δ LINKS INSTALLED'}
              </text>
            </g>

            {/* Bottom Live Legend */}
            <text x="24" y="366" fill={textSub} fontSize="8.5" fontFamily="monospace">
              Phase Standard: {pNames.join('  •  ')}  |  Cable: {cable.sizeMm2}mm² ({cableLengthM}m, {cableLoadingPercent}% load, ΔV {liveVoltageDipPercent}%)
            </text>
          </svg>
        ) : (
          /* ========================================================================= */
          /* VIEW 2: IEC 60617 SLD & SYNCHRONIZED CONTROL CIRCUIT LADDER               */
          /* ========================================================================= */
          <svg viewBox="0 0 920 385" className="w-full h-full max-h-[370px] select-none" fill="none">
            <rect x="8" y="8" width="904" height="369" rx="12" fill={bgPlate} stroke={cardBorder} strokeWidth="1.5" />

            {/* LEFT HALF: IEC 60617 POWER SLD */}
            <text x="260" y="30" textAnchor="middle" fill={textMain} fontSize="11" fontFamily="monospace" fontWeight="bold">
              IEC 60617 POWER SINGLE-LINE DIAGRAM (3~ {gridFreqHz}Hz)
            </text>

            {/* 3-Phase Busbar with Live Terminal Voltage Dip */}
            <line x1="60" y1="54" x2="460" y2="54" stroke="#F59E0B" strokeWidth="5" strokeLinecap="round" />
            <text x="260" y="46" textAnchor="middle" fill="#F59E0B" fontSize="9.5" fontFamily="monospace" fontWeight="bold">
              3~ 400V BUSBAR • V_term = {terminalVoltageV} V (ΔV = {liveVoltageDipPercent}%)
            </text>

            {/* Vertical Power Path */}
            <line x1="260" y1="54" x2="260" y2="96" stroke={pColors[0]} strokeWidth="3.5" />
            {/* Q1 Breaker Symbol */}
            <g className="cursor-pointer" onClick={handleBreakerClick}>
              <rect x="234" y="88" width="52" height="36" rx="6" fill={cardBg} stroke={isBreakerTripped ? '#EF4444' : cardBorder} strokeWidth="1.5" />
              <line x1="252" y1="92" x2="268" y2="108" stroke={textMain} strokeWidth="2" />
              <line x1="268" y1="92" x2="252" y2="108" stroke={textMain} strokeWidth="2" />
              <line x1="260" y1="100" x2={!manualBreakerOpen && !isBreakerTripped ? 260 : 275} y2="120" stroke={isBreakerTripped ? '#EF4444' : '#10B981'} strokeWidth="2.5" />
              <text x="226" y="110" textAnchor="end" fill={textMain} fontSize="9" fontFamily="monospace" fontWeight="bold">Q1 ({breakerA}A)</text>
            </g>

            {/* KM1 Contactor Symbol */}
            <line x1="260" y1="124" x2="260" y2="156" stroke={pColors[0]} strokeWidth="3.5" />
            <line x1="260" y1="156" x2={km1Energized ? 260 : 276} y2="178" stroke={km1Energized ? '#10B981' : '#64748B'} strokeWidth="2.5" />
            <text x="226" y="170" textAnchor="end" fill={textMain} fontSize="9" fontFamily="monospace" fontWeight="bold">KM1</text>

            {/* F1 OLR IEC Symbol */}
            <line x1="260" y1="178" x2="260" y2="206" stroke={pColors[0]} strokeWidth="3.5" />
            <path d="M 252 206 L 268 206 L 268 220 L 252 220 L 252 232" stroke="#F59E0B" strokeWidth="2" />
            <text x="226" y="220" textAnchor="end" fill={textMain} fontSize="9" fontFamily="monospace" fontWeight="bold">F1 ({olrMeta.label})</text>

            {/* Cable Impedance Tag */}
            <line x1="260" y1="232" x2="260" y2="288" stroke={isCableOverloaded ? '#EF4444' : '#38BDF8'} strokeWidth="4" />
            {flowColor !== 'none' && (
              <line x1="260" y1="54" x2="260" y2="288" stroke={flowColor} strokeWidth="2.5" strokeDasharray="8 10">
                <animate attributeName="stroke-dashoffset" values="36;0" dur={flowDur} repeatCount="indefinite" />
              </line>
            )}
            <rect x="282" y="236" width="210" height="36" rx="6" fill={cardBg} stroke={cardBorder} strokeWidth="1" />
            <text x="387" y="251" textAnchor="middle" fill={textMain} fontSize="8.5" fontFamily="monospace" fontWeight="bold">
              {cable.sizeMm2}mm² Cu XLPE • {cableLengthM}m
            </text>
            <text x="387" y="264" textAnchor="middle" fill={isCableOverloaded ? '#EF4444' : '#38BDF8'} fontSize="8" fontFamily="monospace">
              Load: {cableLoadingPercent}% • ΔV: {liveVoltageDipPercent}%
            </text>

            {/* Star-Delta KM3 / KM2 Branch on SLD */}
            {startMethod === 'star_delta' && (
              <g>
                <line x1="260" y1="274" x2="365" y2="274" stroke={km2DeltaEnergized ? '#10B981' : '#64748B'} strokeWidth="2.5" />
                <text x="395" y="278" fill={km2DeltaEnergized ? '#10B981' : textSub} fontSize="8.5" fontFamily="monospace" fontWeight="bold">KM2 (Δ)</text>
                <line x1="260" y1="292" x2="365" y2="292" stroke={km3StarEnergized ? '#06B6D4' : '#64748B'} strokeWidth="2.5" />
                <text x="395" y="296" fill={km3StarEnergized ? '#06B6D4' : textSub} fontSize="8.5" fontFamily="monospace" fontWeight="bold">KM3 (Y)</text>
              </g>
            )}

            {/* M3~ Motor IEC Circle */}
            <circle cx="260" cy="322" r="30" fill={cardBg} stroke={isRunning ? '#10B981' : cardBorder} strokeWidth="2.5" />
            <text x="260" y="320" textAnchor="middle" fill={textMain} fontSize="13" fontFamily="monospace" fontWeight="bold">M 3~</text>
            <text x="260" y="336" textAnchor="middle" fill="#38BDF8" fontSize="8.5" fontFamily="monospace" fontWeight="bold">{currentRpm} RPM</text>

            {/* RIGHT HALF: SYNCHRONIZED 230V CONTROL CIRCUIT LADDER */}
            <line x1="520" y1="22" x2="520" y2="364" stroke={cardBorder} strokeWidth="1.5" strokeDasharray="4 4" />
            <text x="712" y="30" textAnchor="middle" fill={textMain} fontSize="11" fontFamily="monospace" fontWeight="bold">
              CONTROL LADDER (230V AC / 24V DC)
            </text>

            {/* L & N Control Rails */}
            <line x1="548" y1="54" x2="548" y2="345" stroke="#EF4444" strokeWidth="3" />
            <line x1="876" y1="54" x2="876" y2="345" stroke="#3B82F6" strokeWidth="3" />
            <text x="548" y="46" textAnchor="middle" fill="#EF4444" fontSize="8.5" fontFamily="monospace" fontWeight="bold">L (230V)</text>
            <text x="876" y="46" textAnchor="middle" fill="#3B82F6" fontSize="8.5" fontFamily="monospace" fontWeight="bold">N (0V)</text>

            {/* Rung 1: F1 (95-96 NC) -> Stop PB (NC) -> Start PB (NO) -> KM1 Coil */}
            <line x1="548" y1="90" x2="876" y2="90" stroke={km1Energized ? '#10B981' : textSub} strokeWidth="2" />
            {/* 95-96 OLR NC */}
            <rect x="572" y="76" width="44" height="28" rx="4" fill={cardBg} stroke={isBreakerTripped ? '#EF4444' : '#10B981'} strokeWidth="1.4" />
            <text x="594" y="93" textAnchor="middle" fill={isBreakerTripped ? '#EF4444' : textMain} fontSize="7.5" fontFamily="monospace" fontWeight="bold">95-96 F1</text>

            {/* Stop NC */}
            <rect x="630" y="76" width="42" height="28" rx="4" fill={cardBg} stroke="#EF4444" strokeWidth="1.4" />
            <text x="651" y="93" textAnchor="middle" fill={textMain} fontSize="7.5" fontFamily="monospace" fontWeight="bold">STOP NC</text>

            {/* Start NO + KM1 Seal-in */}
            <rect x="686" y="76" width="46" height="28" rx="4" fill={cardBg} stroke={km1Energized ? '#10B981' : '#64748B'} strokeWidth="1.4" />
            <text x="709" y="93" textAnchor="middle" fill={textMain} fontSize="7.5" fontFamily="monospace" fontWeight="bold">START</text>
            <path d="M 680 90 L 680 128 L 738 128 L 738 90" stroke={km1Energized ? '#10B981' : textSub} strokeWidth="1.8" />
            <text x="709" y="140" textAnchor="middle" fill={km1Energized ? '#10B981' : textSub} fontSize="7.5" fontFamily="monospace" fontWeight="bold">KM1 (13-14)</text>

            {/* KM1 Coil */}
            <rect x="810" y="76" width="44" height="28" rx="4" fill={km1Energized ? '#3B82F6' : cardBg} stroke="#3B82F6" strokeWidth="1.8" />
            <text x="832" y="93" textAnchor="middle" fill={km1Energized ? '#FFF' : textMain} fontSize="8.5" fontFamily="monospace" fontWeight="bold">KM1</text>

            {/* Rungs 2 & 3: Dynamic Control Ladder per Starting Topology */}
            {startMethod === 'star_delta' ? (
              <>
                <line x1="548" y1="190" x2="876" y2="190" stroke={km3StarEnergized ? '#06B6D4' : textSub} strokeWidth="2" />
                <rect x="590" y="176" width="64" height="28" rx="4" fill={cardBg} stroke={km1Energized ? '#06B6D4' : cardBorder} strokeWidth="1.4" />
                <text x="622" y="193" textAnchor="middle" fill={textMain} fontSize="7.5" fontFamily="monospace" fontWeight="bold">KT1 ({simTimeSec.toFixed(1)}s)</text>
                <rect x="690" y="176" width="68" height="28" rx="4" fill={cardBg} stroke={km2DeltaEnergized ? '#EF4444' : '#06B6D4'} strokeWidth="1.4" />
                <text x="724" y="193" textAnchor="middle" fill={textMain} fontSize="7.5" fontFamily="monospace" fontWeight="bold">KM2 NC</text>
                <rect x="810" y="176" width="44" height="28" rx="4" fill={km3StarEnergized ? '#06B6D4' : cardBg} stroke="#06B6D4" strokeWidth="1.8" />
                <text x="832" y="193" textAnchor="middle" fill={km3StarEnergized ? '#FFF' : textMain} fontSize="8.5" fontFamily="monospace" fontWeight="bold">KM3 Y</text>

                <line x1="548" y1="265" x2="876" y2="265" stroke={km2DeltaEnergized ? '#10B981' : textSub} strokeWidth="2" />
                <rect x="590" y="251" width="64" height="28" rx="4" fill={cardBg} stroke={km2DeltaEnergized ? '#10B981' : cardBorder} strokeWidth="1.4" />
                <text x="622" y="268" textAnchor="middle" fill={textMain} fontSize="7.5" fontFamily="monospace" fontWeight="bold">KT1 NO</text>
                <rect x="690" y="251" width="68" height="28" rx="4" fill={cardBg} stroke={km3StarEnergized ? '#EF4444' : '#10B981'} strokeWidth="1.4" />
                <text x="724" y="268" textAnchor="middle" fill={textMain} fontSize="7.5" fontFamily="monospace" fontWeight="bold">KM3 NC</text>
                <rect x="810" y="251" width="44" height="28" rx="4" fill={km2DeltaEnergized ? '#10B981' : cardBg} stroke="#10B981" strokeWidth="1.8" />
                <text x="832" y="268" textAnchor="middle" fill={km2DeltaEnergized ? '#FFF' : textMain} fontSize="8.5" fontFamily="monospace" fontWeight="bold">KM2 Δ</text>

                <text x="712" y="330" textAnchor="middle" fill={textSub} fontSize="8" fontFamily="monospace">
                  Electrical Interlock: KM2(NC) ⫫ KM3(NC) • Trip Contact: F1(95-96)
                </text>
              </>
            ) : startMethod === 'soft_starter' ? (
              <>
                <line x1="548" y1="190" x2="876" y2="190" stroke={km1Energized ? '#10B981' : textSub} strokeWidth="2" />
                <rect x="610" y="176" width="120" height="28" rx="4" fill={cardBg} stroke="#10B981" strokeWidth="1.4" />
                <text x="670" y="193" textAnchor="middle" fill={textMain} fontSize="7.5" fontFamily="monospace" fontWeight="bold">SCR GATE RAMP</text>
                <rect x="780" y="176" width="74" height="28" rx="4" fill={currentStage.includes('Bypass') ? '#10B981' : cardBg} stroke="#10B981" strokeWidth="1.8" />
                <text x="817" y="193" textAnchor="middle" fill={currentStage.includes('Bypass') ? '#FFF' : textMain} fontSize="8" fontFamily="monospace" fontWeight="bold">KM_BP</text>

                <line x1="548" y1="265" x2="876" y2="265" stroke={isBreakerTripped ? '#EF4444' : textSub} strokeWidth="2" />
                <rect x="610" y="251" width="90" height="28" rx="4" fill={cardBg} stroke={isBreakerTripped ? '#EF4444' : cardBorder} strokeWidth="1.4" />
                <text x="655" y="268" textAnchor="middle" fill={textMain} fontSize="7.5" fontFamily="monospace" fontWeight="bold">97-98 OLR NO</text>
                <rect x="780" y="251" width="74" height="28" rx="4" fill={isBreakerTripped ? '#EF4444' : cardBg} stroke="#EF4444" strokeWidth="1.8" />
                <text x="817" y="268" textAnchor="middle" fill={isBreakerTripped ? '#FFF' : textMain} fontSize="8" fontFamily="monospace" fontWeight="bold">H2 FAULT</text>
              </>
            ) : startMethod === 'vfd' ? (
              <>
                <line x1="548" y1="190" x2="876" y2="190" stroke={km1Energized ? '#8B5CF6' : textSub} strokeWidth="2" />
                <rect x="610" y="176" width="120" height="28" rx="4" fill={cardBg} stroke="#8B5CF6" strokeWidth="1.4" />
                <text x="670" y="193" textAnchor="middle" fill={textMain} fontSize="7.5" fontFamily="monospace" fontWeight="bold">DI1 FWD (24V DC)</text>
                <rect x="780" y="176" width="74" height="28" rx="4" fill={km1Energized ? '#8B5CF6' : cardBg} stroke="#8B5CF6" strokeWidth="1.8" />
                <text x="817" y="193" textAnchor="middle" fill={km1Energized ? '#FFF' : textMain} fontSize="8" fontFamily="monospace" fontWeight="bold">IGBT PWM</text>

                <line x1="548" y1="265" x2="876" y2="265" stroke={isBreakerTripped ? '#EF4444' : textSub} strokeWidth="2" />
                <rect x="610" y="251" width="90" height="28" rx="4" fill={cardBg} stroke={isBreakerTripped ? '#EF4444' : cardBorder} strokeWidth="1.4" />
                <text x="655" y="268" textAnchor="middle" fill={textMain} fontSize="7.5" fontFamily="monospace" fontWeight="bold">30A/30B FLT</text>
                <rect x="780" y="251" width="74" height="28" rx="4" fill={isBreakerTripped ? '#EF4444' : cardBg} stroke="#EF4444" strokeWidth="1.8" />
                <text x="817" y="268" textAnchor="middle" fill={isBreakerTripped ? '#FFF' : textMain} fontSize="8" fontFamily="monospace" fontWeight="bold">H2 TRIP</text>
              </>
            ) : (
              <>
                <line x1="548" y1="190" x2="876" y2="190" stroke={km1Energized ? '#10B981' : textSub} strokeWidth="2" />
                <rect x="610" y="176" width="100" height="28" rx="4" fill={cardBg} stroke={km1Energized ? '#10B981' : cardBorder} strokeWidth="1.4" />
                <text x="660" y="193" textAnchor="middle" fill={textMain} fontSize="7.5" fontFamily="monospace" fontWeight="bold">KM1 (53-54 NO)</text>
                <rect x="780" y="176" width="74" height="28" rx="4" fill={km1Energized ? '#10B981' : cardBg} stroke="#10B981" strokeWidth="1.8" />
                <text x="817" y="193" textAnchor="middle" fill={km1Energized ? '#FFF' : textMain} fontSize="8" fontFamily="monospace" fontWeight="bold">H1 RUN</text>

                <line x1="548" y1="265" x2="876" y2="265" stroke={isBreakerTripped ? '#EF4444' : textSub} strokeWidth="2" />
                <rect x="610" y="251" width="100" height="28" rx="4" fill={cardBg} stroke={isBreakerTripped ? '#EF4444' : cardBorder} strokeWidth="1.4" />
                <text x="660" y="268" textAnchor="middle" fill={textMain} fontSize="7.5" fontFamily="monospace" fontWeight="bold">F1 (97-98 NO)</text>
                <rect x="780" y="251" width="74" height="28" rx="4" fill={isBreakerTripped ? '#EF4444' : cardBg} stroke="#EF4444" strokeWidth="1.8" />
                <text x="817" y="268" textAnchor="middle" fill={isBreakerTripped ? '#FFF' : textMain} fontSize="8" fontFamily="monospace" fontWeight="bold">H2 FAULT</text>
              </>
            )}
          </svg>
        )}
      </div>
    </div>
  );
}
