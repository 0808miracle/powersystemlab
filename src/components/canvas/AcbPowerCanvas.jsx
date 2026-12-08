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
import { Zap, RotateCcw, Activity, Server, AlertTriangle, ShieldCheck, Power } from 'lucide-react';
import AcbNode from './AcbNode.jsx';
import CanvasZoomControls from './CanvasZoomControls.jsx';
import { useAcbStore } from '../../store/useAcbStore.js';
import { useThemeStore } from '../../store/useThemeStore.js';

function AcbSourceNode({ data, isConnectable }) {
  const systemVoltageV = useAcbStore((s) => s.systemVoltageV);

  return (
    <div className="px-4 py-3 rounded-2xl border border-[#24304A] bg-linear-to-b from-[#151A28] to-[#0E121D] hover:border-blue-500/70 min-w-[245px] shadow-2xl">
      <div className="flex items-center justify-between gap-2 mb-2">
        <div>
          <div className="text-sm font-bold text-slate-100 tracking-tight">Substation Transformer</div>
          <div className="text-[11px] font-mono text-slate-400">IEC 60617 • 11kV / 400V 3Φ</div>
        </div>
        <span className="px-2 py-0.5 rounded-md bg-blue-500/15 border border-blue-500/30 text-[11px] font-mono font-bold text-blue-300">
          2000 kVA
        </span>
      </div>

      <div className="my-2 p-2 rounded-xl bg-[#070A11] border border-[#1E273B] shadow-inner">
        <svg viewBox="0 0 220 72" className="w-full h-18 select-none" fill="none">
          <rect x="4" y="4" width="212" height="64" rx="6" fill="#0B101B" stroke="#1E293B" strokeWidth="1" />
          <circle cx="36" cy="34" r="16" fill="#0F172A" stroke="#3B82F6" strokeWidth="2.2" />
          <path d="M 26 34 C 30 27, 33 27, 36 34 C 39 41, 42 41, 46 34" stroke="#3B82F6" strokeWidth="2" strokeLinecap="round" />
          <line x1="52" y1="34" x2="80" y2="34" stroke="#60A5FA" strokeWidth="2.2" />
          <circle cx="94" cy="34" r="13" stroke="#60A5FA" strokeWidth="2" fill="#0B1324" />
          <circle cx="122" cy="34" r="13" stroke="#F59E0B" strokeWidth="2" fill="#171209" />
          <line x1="122" y1="47" x2="122" y2="56" stroke="#10B981" strokeWidth="1.5" />
          <line x1="115" y1="56" x2="129" y2="56" stroke="#10B981" strokeWidth="1.5" />
          <line x1="135" y1="34" x2="192" y2="34" stroke="#F59E0B" strokeWidth="4.5" strokeLinecap="round" />
          <rect x="188" y="25" width="20" height="18" rx="3" fill="#D97706" stroke="#FBBF24" strokeWidth="1" />
        </svg>
      </div>

      <div className="flex justify-between items-center text-sm font-mono bg-[#070A11] px-3 py-1.5 rounded-lg border border-[#1E273B]">
        <span className="text-slate-200 font-bold">{systemVoltageV} V AC</span>
        <span className="text-blue-400 font-bold">Ik&quot; = 42 kA</span>
      </div>
      <Handle 
        type="source" 
        position={Position.Right} 
        isConnectable={isConnectable} 
        className="w-3.5 h-3.5 bg-blue-500 border-2 border-[#080A0F]" 
      />
    </div>
  );
}

function AcbLoadNode({ data, isConnectable }) {
  const loadCurrentA = useAcbStore((s) => s.loadCurrentA);
  const acbState = useAcbStore((s) => s.acbState);
  const drawoutPosition = useAcbStore((s) => s.drawoutPosition);

  const isDeEnergized = acbState === 'TRIPPED' || drawoutPosition !== 'CONNECTED';

  return (
    <div className={`px-4 py-3 rounded-2xl border transition-all min-w-[245px] shadow-2xl ${
      isDeEnergized ? 'border-slate-800 bg-[#0d0f15] opacity-75' : 'border-[#24304A] bg-linear-to-b from-[#151A28] to-[#0E121D]'
    }`}>
      <Handle 
        type="target" 
        position={Position.Left} 
        isConnectable={isConnectable} 
        className="w-3.5 h-3.5 bg-emerald-500 border-2 border-[#080A0F]" 
      />
      
      <div className="flex items-center justify-between gap-2 mb-2">
        <div>
          <div className="text-sm font-bold text-slate-100 tracking-tight">Main Switchboard</div>
          <div className="text-[11px] font-mono text-slate-400">IEC 60617 • 400V 50Hz</div>
        </div>
        <span className={`px-2 py-0.5 rounded-md text-[11px] font-mono font-bold border ${
          isDeEnergized ? 'bg-slate-900 text-slate-400 border-slate-700' : 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
        }`}>
          {isDeEnergized ? 'ISOLATED' : 'LIVE BUS'}
        </span>
      </div>

      <div className="my-2 p-2 rounded-xl bg-[#070A11] border border-[#1E273B] shadow-inner">
        <svg viewBox="0 0 220 72" className="w-full h-18 select-none" fill="none">
          <rect x="4" y="4" width="212" height="64" rx="6" fill="#0B101B" stroke="#1E293B" strokeWidth="1" />
          <rect x="12" y="25" width="20" height="18" rx="3" fill={isDeEnergized ? '#334155' : '#D97706'} stroke={isDeEnergized ? '#475569' : '#FBBF24'} strokeWidth="1" />
          <line x1="32" y1="34" x2="72" y2="34" stroke={isDeEnergized ? '#475569' : '#10B981'} strokeWidth="4.5" strokeLinecap="round" />
          <rect x="72" y="14" width="76" height="40" rx="7" fill="#0F172A" stroke={isDeEnergized ? '#334155' : '#10B981'} strokeWidth="2" />
          <circle cx="110" cy="34" r="13" fill="#090D16" stroke={isDeEnergized ? '#475569' : '#34D399'} strokeWidth="2" />
          <text x="110" y="38" textAnchor="middle" fill={isDeEnergized ? '#64748B' : '#34D399'} fontSize="10" fontFamily="IBM Plex Mono, monospace" fontWeight="bold">BUS</text>
          <line x1="148" y1="34" x2="174" y2="34" stroke="#10B981" strokeWidth="1.6" />
          <line x1="174" y1="34" x2="174" y2="52" stroke="#10B981" strokeWidth="1.6" />
          <line x1="167" y1="52" x2="181" y2="52" stroke="#10B981" strokeWidth="1.5" />
          <circle cx="198" cy="34" r="5" fill={isDeEnergized ? '#1E293B' : '#10B981'} />
        </svg>
      </div>

      <div className="flex justify-between items-center text-sm font-mono bg-[#070A11] px-3 py-1.5 rounded-lg border border-[#1E273B]">
        <span className="text-slate-400">Bus Demand:</span>
        <span className={isDeEnergized ? 'text-slate-500 font-bold' : 'text-emerald-400 font-bold'}>
          {isDeEnergized ? '0.0 A (Open)' : `${loadCurrentA} A RMS`}
        </span>
      </div>
    </div>
  );
}

const nodeTypes = {
  acbNode: AcbNode,
  sourceNode: AcbSourceNode,
  loadNode: AcbLoadNode
};

function AcbPowerCanvasInner() {
  const nodes = useAcbStore((s) => s.nodes);
  const edges = useAcbStore((s) => s.edges);
  const onNodesChange = useAcbStore((s) => s.onNodesChange);
  const onEdgesChange = useAcbStore((s) => s.onEdgesChange);
  const injectFault = useAcbStore((s) => s.injectFault);
  const resetAcb = useAcbStore((s) => s.resetAcb);
  const acbState = useAcbStore((s) => s.acbState);
  const tripMechanism = useAcbStore((s) => s.tripMechanism);
  const tripZone = useAcbStore((s) => s.tripZone);
  const isFaultActive = useAcbStore((s) => s.isFaultActive);
  const ratingA = useAcbStore((s) => s.ratingA);
  const icukA = useAcbStore((s) => s.icukA);
  const icwkA = useAcbStore((s) => s.icwkA);
  const icwDurationSec = useAcbStore((s) => s.icwDurationSec);
  const uvCoilEnergized = useAcbStore((s) => s.uvCoilEnergized);
  const drawoutPosition = useAcbStore((s) => s.drawoutPosition);
  const isIcuExceeded = useAcbStore((s) => s.isIcuExceeded);
  const isIcwExceeded = useAcbStore((s) => s.isIcwExceeded);

  const { fitView } = useReactFlow();
  const lastTapRef = useRef(0);

  const isTripped = acbState === 'TRIPPED';
  const isClosed = acbState === 'ON';

  const handleCanvasTouchEnd = () => {
    const now = Date.now();
    if (now - lastTapRef.current < 300) {
      fitView({ duration: 350, padding: 0.25 });
    }
    lastTapRef.current = now;
  };

  return (
    <div 
      onTouchEnd={handleCanvasTouchEnd}
      className="relative w-full h-full bg-[#080A0F] overflow-hidden select-none overscroll-contain touch-none"
    >
      {/* Top Floating SLD Overlay Bar */}
      <div className="absolute top-3 left-3 right-3 z-20 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
        {/* Left Status Badges */}
        <div className="flex items-center gap-2 pointer-events-auto bg-[#12151E]/95 backdrop-blur-md px-3.5 py-2 rounded-2xl border border-[#1E2538] shadow-xl max-w-full overflow-hidden">
          <div className="flex items-center gap-1.5 shrink-0">
            <span className="text-[11px] font-semibold text-slate-400">ACB:</span>
            <span className="text-xs font-mono font-bold text-blue-400">
              IEC 60947-2 Cat B ({ratingA}A â€¢ Icu {icukA}kA â€¢ Icw 50kA {icwDurationSec}s)
            </span>
          </div>

          <div className="h-3.5 w-px bg-slate-700 mx-0.5 shrink-0" />

          {/* ACB State Indicator */}
          {isTripped ? (
            <div className="flex items-center gap-1.5 text-[11px] text-red-400 font-bold truncate">
              <span className="w-2.5 h-2.5 rounded-full bg-red-500 animate-pulse shrink-0" />
              <span className="truncate">TRIPPED ({tripZone || tripMechanism})</span>
            </div>
          ) : isClosed ? (
            <div className="flex items-center gap-1.5 text-[11px] text-emerald-400 font-bold truncate">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 shrink-0" />
              <span>Closed & Latched ({drawoutPosition})</span>
            </div>
          ) : (
            <div className="flex items-center gap-1.5 text-[11px] text-slate-400 font-medium truncate">
              <span className="w-2.5 h-2.5 rounded-full bg-slate-500 shrink-0" />
              <span>Open</span>
            </div>
          )}
        </div>

        {/* Quick Action Buttons */}
        <div className="hidden sm:flex items-center gap-2 pointer-events-auto">
          <button
            type="button"
            onClick={resetAcb}
            className="flex items-center gap-1.5 px-3.5 py-2 min-h-11 bg-[#12151E]/90 hover:bg-[#1E2538] text-slate-200 text-xs font-semibold rounded-xl border border-[#1E2538] shadow-lg cursor-pointer transition-all active:scale-95"
            title="Reset ACB and re-charge spring"
          >
            <RotateCcw className="w-4 h-4 text-slate-400" />
            <span>Reset & Charge</span>
          </button>

          <button
            type="button"
            onClick={injectFault}
            disabled={isFaultActive || isTripped || drawoutPosition !== 'CONNECTED'}
            className={`flex items-center gap-1.5 px-4 py-2 min-h-11 text-xs font-bold rounded-xl shadow-lg transition-all cursor-pointer ${
              isTripped || drawoutPosition !== 'CONNECTED'
                ? 'bg-slate-800 text-slate-500 border border-slate-700 cursor-not-allowed'
                : 'bg-linear-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 text-white shadow-red-900/40 active:scale-95 border border-red-400/40'
            }`}
          >
            <Zap className="w-4 h-4 text-yellow-300" />
            <span>{isFaultActive ? 'Testing Fault...' : 'Inject Fault'}</span>
          </button>
        </div>
      </div>

      {/* Floating Red Warning Banner for Icu Exceeded */}
      {isIcuExceeded && (
        <div className="absolute top-16 left-3 right-3 z-30 pointer-events-none flex justify-center">
          <div className="bg-red-600 text-white font-black text-xs sm:text-sm px-4 py-2.5 rounded-xl border-2 border-white/40 shadow-2xl shadow-red-950 flex items-center gap-2 animate-bounce">
            <AlertTriangle className="w-5 h-5 text-yellow-300 shrink-0" />
            <span>FAIL: Icu exceeded - ACB will burst!</span>
          </div>
        </div>
      )}

      {/* Floating Warning for UV Coil Drop */}
      {!uvCoilEnergized && (
        <div className="absolute top-16 left-3 right-3 z-30 pointer-events-none flex justify-center">
          <div className="bg-amber-600 text-black font-black text-xs sm:text-sm px-4 py-2 rounded-xl border-2 border-yellow-200 shadow-2xl flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-black shrink-0" />
            <span>UV Release Trip: 230V Coil De-energized!</span>
          </div>
        </div>
      )}

      {/* Main React Flow Touch-friendly SLD Canvas */}
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        nodeTypes={nodeTypes}
        fitView
        fitViewOptions={{ padding: 0.35, maxZoom: 1.1 }}
        minZoom={0.35}
        maxZoom={1.8}
        zoomOnPinch
        zoomOnScroll
        panOnDrag
        preventScrolling
        nodesDraggable={false}
        elementsSelectable={false}
        proOptions={{ hideAttribution: true }}
      >
        <Background
          variant={BackgroundVariant.Lines}
          gap={32}
          lineWidth={1}
          color={useThemeStore.getState().theme === 'light' ? 'rgba(148, 163, 184, 0.25)' : 'rgba(56, 189, 248, 0.07)'}
        />
        <MiniMap
          nodeStrokeWidth={3}
          zoomable
          pannable
          className="!bottom-4 !right-4 !bg-[#0b0e17] !border !border-[#1E2538] !rounded-xl !overflow-hidden hidden md:block"
          nodeColor={(n) => (n.id === 'acb-main' ? '#3B82F6' : '#10B981')}
          maskColor="rgba(8, 10, 15, 0.75)"
        />
      </ReactFlow>

      {/* Touch-Friendly Bottom Floating Canvas Controls */}
      <div className="absolute bottom-4 left-4 z-20 pointer-events-auto">
        <CanvasZoomControls />
      </div>
    </div>
  );
}

export default function AcbPowerCanvas() {
  return (
    <ReactFlowProvider>
      <AcbPowerCanvasInner />
    </ReactFlowProvider>
  );
}

