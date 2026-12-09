import React, { useMemo, useRef } from 'react';
import {
  ReactFlow,
  Background,
  MiniMap,
  BackgroundVariant,
  Handle,
  Position,
  useReactFlow,
  ReactFlowProvider
} from '@xyflow/react';
import { Zap, RotateCcw, Activity, Server, AlertTriangle } from 'lucide-react';
import MccbNode from './MccbNode.jsx';
import BusbarEdge from './BusbarEdge.jsx';
import CanvasZoomControls from './CanvasZoomControls.jsx';
import { useMccbStore } from '../../store/useMccbStore.js';
import { useLabStore } from '../../store/useLabStore.js';
import { useThemeStore } from '../../store/useThemeStore.js';

function MccbSourceNode({ data, isConnectable }) {
  const systemVoltageV = useMccbStore((s) => s.systemVoltageV);
  const gridFreqHz = useLabStore((s) => s.gridFreqHz) || 50;

  return (
    <div className="px-4 py-3 rounded-2xl border border-[#24304A] bg-linear-to-b from-[#151A28] to-[#0E121D] hover:border-[#10B981]/70 min-w-[245px] shadow-2xl">
      <div className="flex items-center justify-between gap-2 mb-2">
        <div>
          <div className="text-sm font-bold text-slate-100 tracking-tight">Main Bus 3Φ Incomer</div>
          <div className="text-xs font-mono text-slate-400">IEC 60617 • LV Switchboard</div>
        </div>
        <span className="px-2 py-0.5 rounded-md bg-emerald-500/15 border border-emerald-500/30 text-xs font-mono font-bold text-emerald-300">
          {gridFreqHz} Hz
        </span>
      </div>

      <div className="my-2 p-2 rounded-xl bg-[#070A11] border border-[#1E273B] shadow-inner">
        <svg viewBox="0 0 220 72" className="w-full h-18 select-none" fill="none">
          <rect x="4" y="4" width="212" height="64" rx="6" fill="#0B101B" stroke="#1E293B" strokeWidth="1" />
          <circle cx="36" cy="34" r="16" fill="#0F172A" stroke="#10B981" strokeWidth="2.2" />
          <path d="M 26 34 C 30 27, 33 27, 36 34 C 39 41, 42 41, 46 34" stroke="#10B981" strokeWidth="2" strokeLinecap="round" />
          <line x1="52" y1="34" x2="80" y2="34" stroke="#34D399" strokeWidth="2.2" />
          <circle cx="94" cy="34" r="13" stroke="#34D399" strokeWidth="2" fill="#081C15" />
          <circle cx="122" cy="34" r="13" stroke="#F59E0B" strokeWidth="2" fill="#171209" />
          <line x1="122" y1="47" x2="122" y2="56" stroke="#10B981" strokeWidth="1.5" />
          <line x1="115" y1="56" x2="129" y2="56" stroke="#10B981" strokeWidth="1.5" />
          <line x1="118" y1="59.5" x2="126" y2="59.5" stroke="#10B981" strokeWidth="1.3" />
          <line x1="135" y1="34" x2="216" y2="34" stroke="#F59E0B" strokeWidth="5" />
          <rect x="196" y="21" width="12" height="26" rx="2" fill="#1E293B" stroke="#64748B" strokeWidth="1.2" />
          <line x1="196" y1="28" x2="208" y2="28" stroke="#64748B" strokeWidth="1" />
          <line x1="196" y1="40" x2="208" y2="40" stroke="#64748B" strokeWidth="1" />
        </svg>
      </div>

      <div className="flex justify-between items-center text-sm font-mono bg-[#070A11] px-3 py-1.5 rounded-lg border border-[#1E273B]">
        <span className="text-slate-200 font-bold">{systemVoltageV} V AC</span>
        <span className="text-emerald-400 font-bold">TN-S Earth</span>
      </div>
      <Handle type="source" position={Position.Right} isConnectable={isConnectable} className="!w-3.5 !h-6 !rounded-sm !bg-amber-600 !border-2 !border-slate-400" />
    </div>
  );
}

function MccbLoadNode({ data, isConnectable }) {
  const loadCurrentA = useMccbStore((s) => s.loadCurrentA);
  const systemVoltageV = useMccbStore((s) => s.systemVoltageV);
  const mccbState = useMccbStore((s) => s.mccbState);

  const isDeEnergized = mccbState === 'TRIPPED';

  return (
    <div className={`px-4 py-3 rounded-2xl border transition-all min-w-[245px] shadow-2xl ${
      isDeEnergized ? 'border-slate-800 bg-[#0d0f15] opacity-75' : 'border-[#24304A] bg-linear-to-b from-[#151A28] to-[#0E121D]'
    }`}>
      <Handle type="target" position={Position.Left} isConnectable={isConnectable} className="!w-3.5 !h-6 !rounded-sm !bg-amber-600 !border-2 !border-slate-400" />

      <div className="flex items-center justify-between gap-2 mb-2">
        <div>
          <div className="text-sm font-bold text-slate-100 tracking-tight">{data.label || 'Feeder Load'}</div>
          <div className="text-xs font-mono text-slate-400">IEC 60617 • {systemVoltageV}V Panel</div>
        </div>
        <span className={`px-2 py-0.5 rounded-md text-xs font-mono font-bold border ${
          isDeEnergized ? 'bg-slate-900 text-slate-400 border-slate-700' : 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
        }`}>
          {isDeEnergized ? '0V OFF' : 'LIVE'}
        </span>
      </div>

      <div className="my-2 p-2 rounded-xl bg-[#070A11] border border-[#1E273B] shadow-inner">
        <svg viewBox="0 0 220 72" className="w-full h-18 select-none" fill="none">
          <rect x="4" y="4" width="212" height="64" rx="6" fill="#0B101B" stroke="#1E293B" strokeWidth="1" />
          <line x1="4" y1="34" x2="72" y2="34" stroke={isDeEnergized ? '#475569' : '#10B981'} strokeWidth="5" />
          <rect x="10" y="21" width="12" height="26" rx="2" fill="#1E293B" stroke="#64748B" strokeWidth="1.2" />
          <line x1="10" y1="28" x2="22" y2="28" stroke="#64748B" strokeWidth="1" />
          <line x1="10" y1="40" x2="22" y2="40" stroke="#64748B" strokeWidth="1" />
          <rect x="72" y="14" width="84" height="36" rx="7" fill="#0F172A" stroke={isDeEnergized ? '#334155' : '#10B981'} strokeWidth="2" />
          <circle cx="114" cy="32" r="13" fill="#090D16" stroke={isDeEnergized ? '#475569' : '#34D399'} strokeWidth="2" />
          <text x="114" y="36" textAnchor="middle" fill={isDeEnergized ? '#64748B' : '#34D399'} fontSize="12" fontFamily="IBM Plex Mono, monospace" fontWeight="bold">M3~</text>
          {/* Chassis PE Earth connected ONLY to outer frame bottom */}
          <line x1="114" y1="50" x2="114" y2="57" stroke="#10B981" strokeWidth="1.6" />
          <line x1="105" y1="57" x2="123" y2="57" stroke="#10B981" strokeWidth="1.6" />
          <line x1="108" y1="60.5" x2="120" y2="60.5" stroke="#10B981" strokeWidth="1.4" />
          <line x1="111" y1="64" x2="117" y2="64" stroke="#10B981" strokeWidth="1.2" />
          <circle cx="188" cy="28" r="6" fill={isDeEnergized ? '#1E293B' : '#10B981'} />
          <text x="188" y="48" textAnchor="middle" fill={isDeEnergized ? '#64748B' : '#34D399'} fontSize="11" fontFamily="IBM Plex Mono, monospace" fontWeight="bold">
            {isDeEnergized ? 'OFF' : 'LIVE'}
          </text>
        </svg>
      </div>

      <div className="flex justify-between items-center text-sm font-mono bg-[#070A11] px-3 py-1.5 rounded-lg border border-[#1E273B]">
        <span className="text-slate-400">Demand:</span>
        <span className={isDeEnergized ? 'text-slate-500 font-bold' : 'text-emerald-400 font-bold'}>
          {isDeEnergized ? '0.0 A (Isolated)' : `${loadCurrentA} A RMS`}
        </span>
      </div>
    </div>
  );
}

const nodeTypes = {
  mccbNode: MccbNode,
  sourceNode: MccbSourceNode,
  loadNode: MccbLoadNode
};

function MccbPowerCanvasInner() {
  const nodes = useMccbStore((s) => s.nodes);
  const edges = useMccbStore((s) => s.edges);
  const onNodesChange = useMccbStore((s) => s.onNodesChange);
  const onEdgesChange = useMccbStore((s) => s.onEdgesChange);
  const injectFault = useMccbStore((s) => s.injectFault);
  const resetMccb = useMccbStore((s) => s.resetMccb);
  const mccbState = useMccbStore((s) => s.mccbState);
  const tripMechanism = useMccbStore((s) => s.tripMechanism);
  const tripZone = useMccbStore((s) => s.tripZone);
  const isFaultActive = useMccbStore((s) => s.isFaultActive);
  const ratingA = useMccbStore((s) => s.ratingA);
  const icukA = useMccbStore((s) => s.icukA);
  const tripUnitType = useMccbStore((s) => s.tripUnitType);
  const isIcuExceeded = useMccbStore((s) => s.isIcuExceeded);

  const timeLapseSpeed = useMccbStore((s) => s.timeLapseSpeed ?? 1);
  const setTimeLapseSpeed = useMccbStore((s) => s.setTimeLapseSpeed);
  const theme = useThemeStore((s) => s.theme);
  const isLight = theme === 'light';
  const { fitView } = useReactFlow();
  const lastTapRef = useRef(0);

  const isTripped = mccbState === 'TRIPPED';

  const handleCanvasTouchEnd = () => {
    const now = Date.now();
    if (now - lastTapRef.current < 300) {
      fitView({ duration: 350, padding: 0.1 });
    }
    lastTapRef.current = now;
  };

  return (
    <div 
      onTouchEnd={handleCanvasTouchEnd}
      className="relative w-full h-full bg-transparent overflow-hidden select-none overscroll-contain touch-none"
    >
      {/* Top Floating SLD Overlay Bar */}
      <div className="absolute top-3 left-3 right-3 z-20 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
        {/* Left Status Badges */}
        <div className="flex items-center gap-2 pointer-events-auto bg-[#12151E]/90 backdrop-blur-md px-3 py-1.5 rounded-xl border border-[#1E2538] shadow-lg max-w-full overflow-hidden">
          <div className="flex items-center gap-1.5 shrink-0">
            <span className="text-[11px] font-semibold text-slate-400">MCCB:</span>
            <span className="text-xs font-mono font-bold text-emerald-400">
              IEC 60947-2 (NSX{ratingA} • {icukA}kA)
            </span>
          </div>

          <div className="h-3.5 w-px bg-slate-700 mx-0.5 shrink-0" />

          {/* MCCB State Indicator */}
          {isTripped ? (
            <div className="flex items-center gap-1 text-[11px] text-red-400 font-medium truncate">
              <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse shrink-0" />
              <span className="truncate">TRIPPED ({tripZone || tripMechanism})</span>
            </div>
          ) : (
            <div className="flex items-center gap-1 text-[11px] text-emerald-400 font-medium truncate">
              <span className="w-2 h-2 rounded-full bg-emerald-400 shrink-0" />
              <span>Closed & Latched</span>
            </div>
          )}
        </div>

        {/* Quick Action Buttons + Slow Motion */}
        <div className="hidden sm:flex items-center gap-2 pointer-events-auto">
          <div className="flex items-center gap-0.5 bg-[#12151E]/95 p-1 rounded-xl border border-[#1E2538] shadow-lg font-mono text-[11px]">
            <span className="text-slate-400 px-1.5 font-semibold">Speed:</span>
            {[0.1, 0.25, 0.5, 1].map((spd) => (
              <button
                key={spd}
                type="button"
                onClick={() => setTimeLapseSpeed(spd)}
                className={`px-2 py-1 rounded-lg font-bold cursor-pointer transition-all ${
                  timeLapseSpeed === spd ? 'bg-cyan-600 text-white shadow-sm' : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
                }`}
              >
                {spd}×
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={resetMccb}
            className="flex items-center gap-1.5 px-3 py-1.5 min-h-11 bg-[#12151E]/90 hover:bg-[#1E2538] text-slate-200 text-xs font-semibold rounded-xl border border-[#1E2538] shadow-lg cursor-pointer transition-all active:scale-95"
            title="Reset MCCB to ON"
          >
            <RotateCcw className="w-3.5 h-3.5 text-slate-400" />
            <span>Reset MCCB</span>
          </button>

          <button
            type="button"
            onClick={injectFault}
            disabled={isFaultActive || isTripped}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 min-h-11 text-xs font-bold rounded-xl shadow-lg transition-all cursor-pointer ${
              isTripped
                ? 'bg-slate-800 text-slate-500 border border-slate-700 cursor-not-allowed'
                : 'bg-linear-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 text-white shadow-red-900/40 active:scale-95 border border-red-400/40'
            }`}
          >
            <Zap className="w-3.5 h-3.5 text-yellow-300" />
            <span>{isFaultActive ? 'Testing...' : 'Inject Fault'}</span>
          </button>
        </div>
      </div>

      {/* Main React Flow Touch-friendly SLD Canvas */}
      <ReactFlow
        nodes={nodes}
        edges={edges}
        nodeTypes={nodeTypes}
        edgeTypes={{ busbar: BusbarEdge }}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        fitView
        fitViewOptions={{ padding: 0.1 }}
        onInit={(inst) => setTimeout(() => inst.fitView({ padding: 0.1 }), 60)}
        minZoom={0.15}
        maxZoom={2.5}
        panOnScroll={false}
        panOnDrag={true}
        zoomOnPinch={true}
        zoomOnScroll={false}
        preventScrolling={true}
        proOptions={{ hideAttribution: true }}
      >
        <Background 
          variant={BackgroundVariant.Lines} 
          gap={32} 
          lineWidth={1} 
          color={isLight ? 'rgba(148, 163, 184, 0.25)' : 'rgba(56, 189, 248, 0.07)'} 
        />
        <MiniMap 
          nodeStrokeWidth={3}
          nodeColor={isLight ? '#cbd5e1' : '#1e2538'}
          maskColor={isLight ? 'rgba(241, 245, 249, 0.78)' : 'rgba(8, 10, 15, 0.75)'}
          position="bottom-left"
          className="hidden lg:block m-4 !w-36 !h-24"
        />
      </ReactFlow>

      {/* Floating 44px Zoom Controls at Bottom Right */}
      <CanvasZoomControls />
    </div>
  );
}

export default function MccbPowerCanvas() {
  return (
    <ReactFlowProvider>
      <MccbPowerCanvasInner />
    </ReactFlowProvider>
  );
}

