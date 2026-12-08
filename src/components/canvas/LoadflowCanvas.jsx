/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo } from 'react';
import { useLoadflowStore } from '../../store/useLoadflowStore.js';
import { useThemeStore } from '../../store/useThemeStore.js';
import { solve2BusLoadFlow, solve3BusLoadFlow } from '../../core/loadflow/loadflowPhysics.js';
import { 
  Zap, 
  Activity, 
  ShieldAlert, 
  CheckCircle2, 
  ArrowRight, 
  Cpu, 
  Gauge, 
  Layers, 
  Factory,
  Radio,
  Flame,
  AlertTriangle,
  Info,
  BatteryCharging,
  Network
} from 'lucide-react';

export default function LoadflowCanvas() {
  const busCount = useLoadflowStore((s) => s.busCount);
  const sourceVoltagePu = useLoadflowStore((s) => s.sourceVoltagePu);
  const sBaseMva = useLoadflowStore((s) => s.sBaseMva);
  const rPu = useLoadflowStore((s) => s.rPu);
  const xPu = useLoadflowStore((s) => s.xPu);
  const lengthKm = useLoadflowStore((s) => s.lengthKm);
  const lineRatingMva = useLoadflowStore((s) => s.lineRatingMva);
  const loadActiveMw = useLoadflowStore((s) => s.loadActiveMw);
  const loadReactiveMvar = useLoadflowStore((s) => s.loadReactiveMvar);
  const qCapMvar = useLoadflowStore((s) => s.qCapMvar);
  const baseVoltageKv = useLoadflowStore((s) => s.baseVoltageKv);

  // 3-Bus Params
  const hasRingTie = useLoadflowStore((s) => s.hasRingTie);
  const load3Mw = useLoadflowStore((s) => s.load3Mw);
  const load3Mvar = useLoadflowStore((s) => s.load3Mvar);
  const qCap3Mvar = useLoadflowStore((s) => s.qCap3Mvar);

  const result = useMemo(() => {
    if (busCount === 3) {
      return solve3BusLoadFlow({
        sourceVoltagePu,
        sBaseMva,
        baseVoltageKv,
        r12: rPu,
        x12: xPu,
        lineRating12: lineRatingMva,
        hasRingTie,
        load2Mw: loadActiveMw,
        load2Mvar: loadReactiveMvar,
        qCap2Mvar: qCapMvar,
        load3Mw,
        load3Mvar,
        qCap3Mvar
      });
    }
    return solve2BusLoadFlow({
      sourceVoltagePu,
      sBaseMva,
      baseVoltageKv,
      rPu,
      xPu,
      lengthKm,
      lineRatingMva,
      loadActiveMw,
      loadReactiveMvar,
      qCapMvar
    });
  }, [
    busCount,
    sourceVoltagePu, 
    sBaseMva, 
    baseVoltageKv, 
    rPu, 
    xPu, 
    lengthKm, 
    lineRatingMva, 
    loadActiveMw, 
    loadReactiveMvar,
    qCapMvar,
    hasRingTie,
    load3Mw,
    load3Mvar,
    qCap3Mvar
  ]);

  // Flow Animation offset state
  const [animOffset, setAnimOffset] = useState(0);

  useEffect(() => {
    let animationFrameId;
    const speed = Math.max(0.4, ((loadActiveMw + (busCount === 3 ? load3Mw : 0)) / 25) * 1.6);
    
    const animate = () => {
      setAnimOffset((prev) => (prev + speed) % 120);
      animationFrameId = requestAnimationFrame(animate);
    };

    animationFrameId = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(animationFrameId);
  }, [loadActiveMw, load3Mw, busCount]);

  /**
   * Color determination rule:
   * Green if 0.95 - 1.05 pu
   * Red if outside (< 0.95 or > 1.05)
   */
  const getBusVoltageStyle = (vPu) => {
    const isNormal = vPu >= 0.95 && vPu <= 1.05;
    if (isNormal) {
      return {
        badgeBg: 'bg-emerald-950/90 border-emerald-500 text-emerald-300 shadow-emerald-500/25',
        barColor: '#10B981', // emerald-500 (Green)
        glowColor: 'rgba(16, 185, 129, 0.4)',
        textColor: '#10B981',
        statusLabel: 'NORMAL (0.95 - 1.05 pu)',
        isGreen: true
      };
    }
    return {
      badgeBg: 'bg-rose-950/90 border-rose-500 text-rose-300 shadow-rose-500/35 animate-pulse',
      barColor: '#EF4444', // rose-500 (Red)
      glowColor: 'rgba(239, 68, 68, 0.5)',
      textColor: '#EF4444',
      statusLabel: vPu < 0.95 ? 'UNDERVOLTAGE (< 0.95 pu)' : 'OVERVOLTAGE (> 1.05 pu)',
      isGreen: false
    };
  };

  const v1Style = getBusVoltageStyle(result.V1);
  const v2Style = getBusVoltageStyle(result.V2);
  const v3Style = busCount === 3 && result.V3 !== undefined ? getBusVoltageStyle(result.V3) : null;
  const theme = useThemeStore((s) => s.theme);
  const isLight = theme === 'light';

  // Arrow marker offset generator for continuous flow
  const arrowPositions = [0.15, 0.32, 0.50, 0.68, 0.85];

  return (
    <div className={`w-full h-full relative overflow-hidden flex flex-col justify-between select-none ${
      isLight
        ? 'bg-slate-50'
        : 'bg-[radial-gradient(ellipse_at_center,_#0E172A_0%,_#070B13_72%,_#05070C_100%)]'
    }`}>
      
      {/* CAD Engineering Substation Grid */}
      <div 
        className="absolute inset-0 pointer-events-none" 
        style={{
          backgroundImage: isLight
            ? 'linear-gradient(to right, rgba(148,163,184,0.22) 1px, transparent 1px), linear-gradient(to bottom, rgba(148,163,184,0.22) 1px, transparent 1px)'
            : 'linear-gradient(to right, rgba(56,189,248,0.07) 1px, transparent 1px), linear-gradient(to bottom, rgba(56,189,248,0.07) 1px, transparent 1px)',
          backgroundSize: '32px 32px'
        }}
      />

      {/* Top Banner Status Info */}
      <div className="p-3.5 z-10 flex items-center justify-between border-b border-[#1E2538] bg-[#0A0D15]/80 backdrop-blur-md">
        <div className="flex items-center gap-2 font-mono text-xs">
          <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping" />
          <span className="font-black text-white uppercase tracking-wider">
            {busCount}-Bus Single Line Diagram (SLD)
          </span>
          <span className="text-[10px] text-slate-400 px-2 py-0.5 rounded bg-[#141A28] border border-[#1E2538]">
            Base: {baseVoltageKv} kV • {sBaseMva} MVA
          </span>
        </div>

        {/* Live Voltage Badges */}
        <div className="flex items-center gap-2 text-xs font-mono">
          <div className={`px-3 py-1 rounded-xl border text-[11px] font-black flex items-center gap-1.5 ${v1Style.badgeBg}`}>
            <span>Bus 1: {result.V1.toFixed(2)} pu</span>
          </div>

          <div className={`px-3 py-1 rounded-xl border text-[11px] font-black flex items-center gap-1.5 ${v2Style.badgeBg}`}>
            {v2Style.isGreen ? (
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
            ) : (
              <AlertTriangle className="w-3.5 h-3.5 text-rose-400" />
            )}
            <span>Bus 2: {result.V2.toFixed(2)} pu ({v2Style.isGreen ? '0.95-1.05 pu' : 'Out of limit'})</span>
          </div>

          {busCount === 3 && v3Style && (
            <div className={`px-3 py-1 rounded-xl border text-[11px] font-black flex items-center gap-1.5 ${v3Style.badgeBg}`}>
              <span>Bus 3: {result.V3.toFixed(2)} pu</span>
            </div>
          )}
        </div>
      </div>

      {/* Main Single-Line Diagram Graphical Stage */}
      <div className="flex-1 relative flex items-center justify-center p-3 min-h-[380px]">
        
        {busCount === 2 ? (
          /* ========================================================================= */
          /* 2-BUS RADIAL SLD SVG */
          /* ========================================================================= */
          <svg className="w-full h-full max-w-4xl max-h-[460px]" viewBox="0 0 900 420">
            <defs>
              <linearGradient id="bus1Grad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={v1Style.barColor} stopOpacity="1" />
                <stop offset="100%" stopColor={v1Style.barColor} stopOpacity="0.7" />
              </linearGradient>

              <linearGradient id="bus2Grad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={v2Style.barColor} stopOpacity="1" />
                <stop offset="100%" stopColor={v2Style.barColor} stopOpacity="0.7" />
              </linearGradient>

              <linearGradient id="lineGrad" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#38BDF8" />
                <stop offset="50%" stopColor="#818CF8" />
                <stop offset="100%" stopColor="#C084FC" />
              </linearGradient>

              {/* Arrow Marker for Power Flow */}
              <marker id="flowArrow" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill="#38BDF8" />
              </marker>
            </defs>

            {/* Generator Source */}
            <g transform="translate(100, 210)">
              <circle cx="0" cy="0" r="32" fill="#0E1424" stroke="#38BDF8" strokeWidth="2.5" />
              <circle cx="0" cy="0" r="26" fill="#141E34" />
              <path d="M -16 0 Q -8 -14 0 0 T 16 0" fill="none" stroke="#38BDF8" strokeWidth="2.5" strokeLinecap="round" />
              <text x="0" y="46" fill="#94A3B8" fontSize="11" fontWeight="bold" textAnchor="middle" fontFamily="monospace">
                GRID SOURCE (Slack)
              </text>
              <text x="0" y="58" fill="#38BDF8" fontSize="9.5" textAnchor="middle" fontFamily="monospace">
                {sourceVoltagePu.toFixed(2)} pu ∠ 0.0°
              </text>
            </g>

            {/* Generator Lead */}
            <line x1="132" y1="210" x2="200" y2="210" stroke="#38BDF8" strokeWidth="3.5" />

            {/* Bus 1 Bar & Voltage Box */}
            <g>
              {/* Bus 1 Bar */}
              <rect 
                x="194" 
                y="90" 
                width="12" 
                height="240" 
                rx="6" 
                fill="url(#bus1Grad)" 
                stroke={v1Style.barColor} 
                strokeWidth="1.5"
                style={{ filter: `drop-shadow(0 0 8px ${v1Style.glowColor})` }}
              />
              
              {/* Bus 1 Label */}
              <text x="200" y="75" fill="#F8FAFC" fontSize="14" fontWeight="900" textAnchor="middle" fontFamily="monospace">
                BUS 1
              </text>

              {/* Bus 1 Voltage Box (e.g. 1.00 pu or 1.02 pu) */}
              <g transform="translate(200, 355)">
                <rect x="-48" y="-14" width="96" height="28" rx="8" fill="#090E1A" stroke={v1Style.barColor} strokeWidth="1.5" />
                <text x="0" y="4" fill={v1Style.textColor} fontSize="12" fontWeight="900" textAnchor="middle" fontFamily="monospace">
                  {result.V1.toFixed(2)} pu
                </text>
              </g>
            </g>

            {/* Transmission Line Conductor */}
            <line x1="206" y1="210" x2="694" y2="210" stroke="#1E293B" strokeWidth="8" strokeLinecap="round" />
            <line x1="206" y1="210" x2="694" y2="210" stroke="url(#lineGrad)" strokeWidth="4" strokeLinecap="round" />

            {/* Animated Flow Particles & Arrows */}
            <line 
              x1="210" 
              y1="210" 
              x2="690" 
              y2="210" 
              stroke="#38BDF8" 
              strokeWidth="3.5" 
              strokeDasharray="10 16" 
              strokeDashoffset={-animOffset} 
              strokeLinecap="round"
            />

            {/* Dynamic Animated Flow Arrow Markers */}
            <g>
              {arrowPositions.map((relPos, idx) => {
                const startX = 220;
                const endX = 680;
                const totalSpan = endX - startX;
                const currentX = startX + ((relPos * totalSpan + (animOffset * 3.8)) % totalSpan);
                return (
                  <g key={idx} transform={`translate(${currentX}, 210)`}>
                    <polygon 
                      points="-7,-5 4,0 -7,5" 
                      fill="#38BDF8" 
                      opacity={loadActiveMw > 0 ? "0.9" : "0.2"} 
                    />
                  </g>
                );
              })}
            </g>

            {/* Line Impedance Card */}
            <g transform="translate(450, 135)">
              <rect x="-135" y="-36" width="270" height="66" rx="14" fill="#0C101C" stroke="#334155" strokeWidth="1.5" />
              <text x="0" y="-18" fill="#F8FAFC" fontSize="12" fontWeight="bold" textAnchor="middle" fontFamily="monospace">
                LINE: Z = {rPu.toFixed(3)} + j{xPu.toFixed(3)} pu
              </text>
              <text x="0" y="-2" fill="#94A3B8" fontSize="10.5" textAnchor="middle" fontFamily="monospace">
                Length: {lengthKm} km • Rating: {lineRatingMva} MVA • I = {result.currentA.toFixed(0)} A
              </text>
              <text x="0" y="16" fill="#F43F5E" fontSize="10" fontWeight="bold" textAnchor="middle" fontFamily="monospace">
                Ploss = {result.PlossMw.toFixed(2)} MW • Qloss = {result.QlossMvar.toFixed(2)} Mvar
              </text>
            </g>

            {/* Line Loading Progress Bar On Line */}
            <g transform="translate(450, 275)">
              <rect x="-140" y="-30" width="280" height="60" rx="14" fill="#090D17" stroke="#1E2538" strokeWidth="1.5" />
              <text x="-125" y="-12" fill="#94A3B8" fontSize="10" fontWeight="bold" fontFamily="monospace">
                LINE LOADING
              </text>
              <text 
                x="125" 
                y="-12" 
                fill={result.loadingPercent > 100 ? "#EF4444" : result.loadingPercent > 80 ? "#F59E0B" : "#10B981"} 
                fontSize="12" 
                fontWeight="900" 
                textAnchor="end" 
                fontFamily="monospace"
              >
                {result.loadingPercent.toFixed(1)}% ({result.SlineMva.toFixed(1)} / {lineRatingMva} MVA)
              </text>
              
              {/* Progress Track */}
              <rect x="-125" y="2" width="250" height="12" rx="6" fill="#1E293B" />
              {/* Progress Fill */}
              <rect 
                x="-125" 
                y="2" 
                width={Math.min(250, (result.loadingPercent / 100) * 250)} 
                height="12" 
                rx="6" 
                fill={result.loadingPercent > 100 ? "#EF4444" : result.loadingPercent > 80 ? "#F59E0B" : "#10B981"} 
              />
            </g>

            {/* Bus 2 Bar & Voltage Box */}
            <g>
              {/* Bus 2 Bar */}
              <rect 
                x="694" 
                y="90" 
                width="12" 
                height="240" 
                rx="6" 
                fill="url(#bus2Grad)" 
                stroke={v2Style.barColor} 
                strokeWidth="1.5"
                style={{ filter: `drop-shadow(0 0 8px ${v2Style.glowColor})` }}
              />
              
              {/* Bus 2 Label */}
              <text x="700" y="75" fill="#F8FAFC" fontSize="14" fontWeight="900" textAnchor="middle" fontFamily="monospace">
                BUS 2
              </text>

              {/* Bus 2 Voltage Box (e.g. 0.96 pu or 1.02 pu) */}
              <g transform="translate(700, 355)">
                <rect x="-48" y="-14" width="96" height="28" rx="8" fill="#090E1A" stroke={v2Style.barColor} strokeWidth="1.5" />
                <text x="0" y="4" fill={v2Style.textColor} fontSize="12" fontWeight="900" textAnchor="middle" fontFamily="monospace">
                  {result.V2.toFixed(2)} pu
                </text>
              </g>
            </g>

            {/* Bus 2 Shunt Capacitor Representation (if active) */}
            {qCapMvar > 0 && (
              <g transform="translate(700, 395)">
                <line x1="0" y1="-26" x2="0" y2="-10" stroke="#06B6D4" strokeWidth="2.5" />
                <line x1="-12" y1="-10" x2="12" y2="-10" stroke="#06B6D4" strokeWidth="3" />
                <line x1="-12" y1="-5" x2="12" y2="-5" stroke="#06B6D4" strokeWidth="3" />
                <text x="0" y="10" fill="#06B6D4" fontSize="9.5" fontWeight="bold" textAnchor="middle" fontFamily="monospace">
                  +{qCapMvar} Mvar Cap
                </text>
              </g>
            )}

            {/* Load Element */}
            <line x1="706" y1="210" x2="780" y2="210" stroke="#C084FC" strokeWidth="3.5" />
            <g transform="translate(810, 210)">
              <polygon points="-24,-24 24,-24 32,0 24,24 -24,24 -16,0" fill="#12162A" stroke="#C084FC" strokeWidth="2" />
              <polygon points="-18,-18 18,-18 24,0 18,18 -18,18 -12,0" fill="#1E1E38" />
              <path d="M -12 0 L 8 0" stroke="#C084FC" strokeWidth="2.5" strokeLinecap="round" />
              <path d="M 2 -5 L 8 0 L 2 5" fill="none" stroke="#C084FC" strokeWidth="2.5" strokeLinecap="round" />

              <text x="0" y="44" fill="#F8FAFC" fontSize="11" fontWeight="bold" textAnchor="middle" fontFamily="monospace">
                PQ LOAD
              </text>
              <text x="0" y="58" fill="#C084FC" fontSize="10" fontWeight="black" textAnchor="middle" fontFamily="monospace">
                P = {loadActiveMw} MW • Q = {loadReactiveMvar} Mvar
              </text>
            </g>
          </svg>
        ) : (
          /* ========================================================================= */
          /* 3-BUS MESH / RING NETWORK SLD SVG */
          /* ========================================================================= */
          <svg className="w-full h-full max-w-4xl max-h-[460px]" viewBox="0 0 900 420">
            {/* Bus 1 (Top Left) */}
            <g transform="translate(180, 100)">
              <rect x="-6" y="-60" width="12" height="120" rx="6" fill={v1Style.barColor} />
              <text x="0" y="-70" fill="#F8FAFC" fontSize="13" fontWeight="bold" textAnchor="middle" fontFamily="monospace">
                BUS 1 (Slack)
              </text>
              <g transform="translate(0, 78)">
                <rect x="-38" y="-12" width="76" height="24" rx="6" fill="#090E1A" stroke={v1Style.barColor} strokeWidth="1" />
                <text x="0" y="4" fill={v1Style.textColor} fontSize="11" fontWeight="bold" textAnchor="middle" fontFamily="monospace">
                  {result.V1.toFixed(2)} pu
                </text>
              </g>
            </g>

            {/* Bus 2 (Top Right) */}
            <g transform="translate(720, 100)">
              <rect x="-6" y="-60" width="12" height="120" rx="6" fill={v2Style.barColor} />
              <text x="0" y="-70" fill="#F8FAFC" fontSize="13" fontWeight="bold" textAnchor="middle" fontFamily="monospace">
                BUS 2 (Load)
              </text>
              <g transform="translate(0, 78)">
                <rect x="-38" y="-12" width="76" height="24" rx="6" fill="#090E1A" stroke={v2Style.barColor} strokeWidth="1" />
                <text x="0" y="4" fill={v2Style.textColor} fontSize="11" fontWeight="bold" textAnchor="middle" fontFamily="monospace">
                  {result.V2.toFixed(2)} pu
                </text>
              </g>
            </g>

            {/* Bus 3 (Bottom Center) */}
            <g transform="translate(450, 310)">
              <rect x="-60" y="-6" width="120" height="12" rx="6" fill={v3Style?.barColor || '#818CF8'} />
              <text x="0" y="24" fill="#F8FAFC" fontSize="13" fontWeight="bold" textAnchor="middle" fontFamily="monospace">
                BUS 3 (Load / PV)
              </text>
              <g transform="translate(0, 42)">
                <rect x="-38" y="-12" width="76" height="24" rx="6" fill="#090E1A" stroke={v3Style?.barColor || '#818CF8'} strokeWidth="1" />
                <text x="0" y="4" fill={v3Style?.textColor || '#818CF8'} fontSize="11" fontWeight="bold" textAnchor="middle" fontFamily="monospace">
                  {result.V3?.toFixed(2)} pu
                </text>
              </g>
            </g>

            {/* Line 1-2 (Top) */}
            <line x1="186" y1="100" x2="714" y2="100" stroke="#334155" strokeWidth="5" />
            <line 
              x1="186" 
              y1="100" 
              x2="714" 
              y2="100" 
              stroke="#38BDF8" 
              strokeWidth="3" 
              strokeDasharray="6 10" 
              strokeDashoffset={-animOffset} 
            />

            {/* Line 2-3 */}
            <line x1="720" y1="160" x2="490" y2="304" stroke="#334155" strokeWidth="5" />
            <line 
              x1="720" 
              y1="160" 
              x2="490" 
              y2="304" 
              stroke="#A855F7" 
              strokeWidth="3" 
              strokeDasharray="6 10" 
              strokeDashoffset={-animOffset} 
            />

            {/* Line 1-3 (Ring Tie) */}
            <line 
              x1="180" 
              y1="160" 
              x2="410" 
              y2="304" 
              stroke={hasRingTie ? "#334155" : "#64748B"} 
              strokeWidth={hasRingTie ? 5 : 2} 
              strokeDasharray={hasRingTie ? "none" : "4 4"} 
            />
            {hasRingTie && (
              <line 
                x1="180" 
                y1="160" 
                x2="410" 
                y2="304" 
                stroke="#10B981" 
                strokeWidth="3" 
                strokeDasharray="6 10" 
                strokeDashoffset={-animOffset} 
              />
            )}

            {/* Center HUD Info Card */}
            <g transform="translate(450, 100)">
              <rect x="-90" y="-24" width="180" height="48" rx="10" fill="#0E131F" stroke="#334155" />
              <text x="0" y="-6" fill="#F8FAFC" fontSize="10" fontWeight="bold" textAnchor="middle" fontFamily="monospace">
                LINE 1-2
              </text>
              <text x="0" y="12" fill="#38BDF8" fontSize="10" textAnchor="middle" fontFamily="monospace">
                I = {result.I12_A?.toFixed(0) || result.currentA?.toFixed(0)} A
              </text>
            </g>
          </svg>
        )}

      </div>

      {/* Bottom Live Metrics Strip */}
      <div className="p-3 bg-[#0A0D15] border-t border-[#1E2538] flex flex-wrap items-center justify-between text-xs font-mono text-slate-400 gap-2">
        <div className="flex items-center gap-4">
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-emerald-500" />
            <strong className="text-slate-200">Normal Range:</strong> 0.95 - 1.05 pu (Green)
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-rose-500" />
            <strong className="text-slate-200">Outside Range:</strong> &lt; 0.95 or &gt; 1.05 pu (Red)
          </span>
        </div>

        <div className="flex items-center gap-3">
          <span className="text-cyan-400 font-bold">P_load: {loadActiveMw + (busCount === 3 ? load3Mw : 0)} MW</span>
          <span className="text-purple-400 font-bold">Q_load: {loadReactiveMvar + (busCount === 3 ? load3Mvar : 0)} Mvar</span>
          <span className="text-rose-400 font-bold">Line Loss: {result.PlossMw?.toFixed(2) || '0.00'} MW</span>
        </div>
      </div>

    </div>
  );
}
