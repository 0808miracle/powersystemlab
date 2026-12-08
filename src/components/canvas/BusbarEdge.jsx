import React from 'react';
import { getSmoothStepPath } from '@xyflow/react';

/**
 * Rigid Industrial Copper Busbar Edge (IEC 61439)
 * - Uses 90-degree orthogonal geometry (borderRadius: 0) instead of flexible bezier cables.
 * - Renders rigid copper busbar cross-section, epoxy stand-off insulators, bolted terminal lugs,
 *   and animated current flow strictly confined inside the insulated conductor core.
 */
export default function BusbarEdge({
  id,
  sourceX,
  sourceY,
  targetX,
  targetY,
  sourcePosition,
  targetPosition,
  style = {},
  animated = false,
  data = {}
}) {
  const [edgePath] = getSmoothStepPath({
    sourceX,
    sourceY,
    sourcePosition,
    targetX,
    targetY,
    targetPosition,
    borderRadius: 0,
    offset: 20
  });

  const strokeColor = style?.stroke || '#10B981';
  const strokeWidth = Math.max(8, (style?.strokeWidth || 5) + 3);
  const isFault = strokeColor.toUpperCase() === '#EF4444' || strokeColor.toUpperCase() === '#F59E0B';
  const isDeEnergized = strokeColor.toUpperCase() === '#475569' || strokeColor.toUpperCase() === '#334155';

  // Midpoint for stand-off insulator cleat
  const midX = (sourceX + targetX) / 2;
  const midY = (sourceY + targetY) / 2;
  const isHorizontalMid = Math.abs(targetY - sourceY) < 12;

  return (
    <g className="react-flow__edge-busbar" data-testid={`busbar-edge-${id}`}>
      {/* Invisible wide hit-area */}
      <path d={edgePath} fill="none" stroke="transparent" strokeWidth={24} />

      {/* Outer Dielectric Sleeve / Busbar Shadow */}
      <path
        d={edgePath}
        fill="none"
        stroke="#090D16"
        strokeWidth={strokeWidth + 6}
        strokeLinecap="square"
        strokeLinejoin="miter"
      />

      {/* Solid Rigid Copper / Conductor Bar */}
      <path
        d={edgePath}
        fill="none"
        stroke={isDeEnergized ? '#334155' : isFault ? '#991B1B' : '#B45309'}
        strokeWidth={strokeWidth}
        strokeLinecap="square"
        strokeLinejoin="miter"
      />

      {/* Metallic Copper Bevel Highlight */}
      <path
        d={edgePath}
        fill="none"
        stroke={isDeEnergized ? '#475569' : isFault ? '#EF4444' : '#F59E0B'}
        strokeWidth={Math.max(3, strokeWidth - 4)}
        strokeLinecap="square"
        strokeLinejoin="miter"
        opacity={isDeEnergized ? 0.45 : 0.9}
      />

      {/* Animated Current Pulses Strictly Inside Conductor Core */}
      {animated && !isDeEnergized && (
        <path
          d={edgePath}
          fill="none"
          stroke={isFault ? '#FEF08A' : strokeColor === '#10B981' ? '#6EE7B7' : '#93C5FD'}
          strokeWidth={3}
          strokeLinecap="butt"
          strokeLinejoin="miter"
          strokeDasharray="10 14"
          className="cu-busbar-flow"
          style={{
            filter: `drop-shadow(0 0 ${isFault ? '6px #EF4444' : '4px ' + strokeColor})`
          }}
        />
      )}

      {/* Epoxy / Porcelain Stand-Off Insulator Cleat at Mid-Span */}
      {isHorizontalMid && Math.abs(targetX - sourceX) > 70 && (
        <g transform={`translate(${midX}, ${midY})`}>
          {/* Ribbed Epoxy Insulator Body */}
          <rect x="-7" y="-12" width="14" height="24" rx="2" fill="#1E293B" stroke="#475569" strokeWidth="1.2" />
          <line x1="-7" y1="-6" x2="7" y2="-6" stroke="#64748B" strokeWidth="1" />
          <line x1="-7" y1="6" x2="7" y2="6" stroke="#64748B" strokeWidth="1" />
          {/* Mounting Bracket to Grounded Backplate */}
          <rect x="-10" y="12" width="20" height="4" rx="1" fill="#334155" />
          <circle cx="-6" cy="14" r="1.2" fill="#94A3B8" />
          <circle cx="6" cy="14" r="1.2" fill="#94A3B8" />
        </g>
      )}

      {/* Bolted Copper Terminal Lugs at Source & Target Bushings */}
      <g transform={`translate(${sourceX}, ${sourceY})`}>
        <rect x="-2" y="-8" width="10" height="16" rx="2" fill={isDeEnergized ? '#475569' : '#D97706'} stroke="#FBBF24" strokeWidth="1" />
        <circle cx="3" cy="0" r="2.2" fill="#0F172A" stroke="#FDE68A" strokeWidth="0.9" />
      </g>
      <g transform={`translate(${targetX}, ${targetY})`}>
        <rect x="-8" y="-8" width="10" height="16" rx="2" fill={isDeEnergized ? '#475569' : '#D97706'} stroke="#FBBF24" strokeWidth="1" />
        <circle cx="-3" cy="0" r="2.2" fill="#0F172A" stroke="#FDE68A" strokeWidth="0.9" />
      </g>
    </g>
  );
}
