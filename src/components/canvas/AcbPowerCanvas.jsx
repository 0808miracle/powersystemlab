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

function AcbSourceNode({ data, isConnectable }) {
  const systemVoltageV = useAcbStore((s) => s.systemVoltageV);

  return (
    <div className="px-4 py-3 rounded-2xl border border-[#1E2538] bg-[#12151E] hover:border-blue-500/60 min-w-[180px] shadow-xl">
      <div className="flex items-center gap-2 mb-2">
        <div className="p-2 rounded-xl bg-blue-500/10 text-blue-400">
          <Server className="w-4 h-4" />
        </div>
        <div>
          <div className="text-xs font-bold text-slate-200">Substation Transformer</div>
          <div className="text-[10px] text-slate-400">11kV / 400V 3Φ (2000kVA)</div>
        </div>
      </div>
      <div className="flex justify-between items-center text-xs font-mono bg-[#0a0d14] p-2 rounded-lg border border-[#1e2538]">
        <span className="text-slate-400">{systemVoltageV} V AC</span>
        <span className="text-blue-400 font-semibold">Ik" = 42kA</span>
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
  const injectFault = useAcbStore((s) => s.injectFault);
  const acbState = useAcbStore((s) => s.acbState);
  const drawoutPosition = useAcbStore((s) => s.drawoutPosition);

  const isDeEnergized = acbState === 'TRIPPED' || drawoutPosition !== 'CONNECTED';

  return (
    <div className={`px-4 py-3 rounded-2xl border transition-all min-w-[190px] shadow-xl ${
      isDeEnergized ? 'border-slate-800 bg-[#0d0f15] opacity-60' : 'border-[#1E2538] bg-[#12151E]'
    }`}>
      <Handle 
        type="target" 
        position={Position.Left} 
        isConnectable={isConnectable} 
        className="w-3.5 h-3.5 bg-emerald-500 border-2 border-[#080A0F]" 
      />
      
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-1.5">
          <Activity className={`w-4 h-4 ${isDeEnergized ? 'text-slate-500' : 'text-emerald-400'}`} />
          <span className="text-xs font-bold text-slate-200">Main Switchboard</span>
        </div>
        <span className="text-[10px] font-mono text-slate-400">400V 50Hz</span>
      </div>

      <div className="flex justify-between items-center text-xs font-mono bg-[#0a0d14] p-2 rounded-lg mb-2 border border-[#1e2538]">
        <span className="text-slate-400">Bus Demand:</span>
        <span className={isDeEnergized ? 'text-slate-500' : 'text-emerald-400 font-bold'}>
          {isDeEnergized ? '0.0 A' : `${loadCurrentA} A`}
        </span>
      </div>

      <button
        type="button"
        onClick={injectFault}
        disabled={isDeEnergized}
        className={`w-full py-2 px-2 text-xs font-bold rounded-xl border flex items-center justify-center gap-1.5 cursor-pointer active:scale-95 transition-all min-h-[44px] ${
          isDeEnergized
            ? 'bg-slate-900/50 text-slate-600 border-slate-800 cursor-not-allowed'
            : 'bg-red-950/80 hover:bg-red-900 text-red-200 border-red-800/60 shadow-md shadow-red-950/40'
        }`}
      >
        <Zap className="w-4 h-4 text-red-400" /> Apply Heavy Short-Circuit
      </button>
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
              IEC 60947-2 Cat B ({ratingA}A • Icu {icukA}kA • Icw 50kA {icwDurationSec}s)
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
            className="flex items-center gap-1.5 px-3.5 py-2 min-h-[44px] bg-[#12151E]/90 hover:bg-[#1E2538] text-slate-200 text-xs font-semibold rounded-xl border border-[#1E2538] shadow-lg cursor-pointer transition-all active:scale-95"
            title="Reset ACB and re-charge spring"
          >
            <RotateCcw className="w-4 h-4 text-slate-400" />
            <span>Reset & Charge</span>
          </button>

          <button
            type="button"
            onClick={injectFault}
            disabled={isFaultActive || isTripped || drawoutPosition !== 'CONNECTED'}
            className={`flex items-center gap-1.5 px-4 py-2 min-h-[44px] text-xs font-bold rounded-xl shadow-lg transition-all cursor-pointer ${
              isTripped || drawoutPosition !== 'CONNECTED'
                ? 'bg-slate-800 text-slate-500 border border-slate-700 cursor-not-allowed'
                : 'bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 text-white shadow-red-900/40 active:scale-95 border border-red-400/40'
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
        <Background variant={BackgroundVariant.Dots} gap={20} size={1.5} color="#181e2e" />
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
