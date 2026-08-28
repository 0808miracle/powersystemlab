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
import CanvasZoomControls from './CanvasZoomControls.jsx';
import { useMccbStore } from '../../store/useMccbStore.js';

function MccbSourceNode({ data, isConnectable }) {
  const systemVoltageV = useMccbStore((s) => s.systemVoltageV);

  return (
    <div className="px-4 py-3 rounded-xl border border-[#1E2538] bg-[#12151E] hover:border-[#10B981]/60 min-w-[170px] shadow-lg">
      <div className="flex items-center gap-2 mb-2">
        <div className="p-1.5 rounded-lg bg-emerald-500/10 text-emerald-400">
          <Server className="w-4 h-4" />
        </div>
        <div>
          <div className="text-xs font-bold text-slate-200">Main Bus 3Φ</div>
          <div className="text-[10px] text-slate-400">LV Switchboard Substation</div>
        </div>
      </div>
      <div className="flex justify-between items-center text-xs font-mono bg-[#0a0d14] p-2 rounded border border-[#1e2538]">
        <span className="text-slate-400">{systemVoltageV} V AC</span>
        <span className="text-emerald-400 font-semibold">50 Hz</span>
      </div>
      <Handle type="source" position={Position.Right} isConnectable={isConnectable} className="w-3 h-3 bg-[#10B981] border-2 border-[#080A0F]" />
    </div>
  );
}

function MccbLoadNode({ data, isConnectable }) {
  const loadCurrentA = useMccbStore((s) => s.loadCurrentA);
  const injectFault = useMccbStore((s) => s.injectFault);
  const mccbState = useMccbStore((s) => s.mccbState);

  const isDeEnergized = mccbState === 'TRIPPED';

  return (
    <div className={`px-4 py-3 rounded-xl border transition-all min-w-[170px] shadow-lg ${
      isDeEnergized ? 'border-slate-800 bg-[#0d0f15] opacity-60' : 'border-[#1E2538] bg-[#12151E]'
    }`}>
      <Handle type="target" position={Position.Left} isConnectable={isConnectable} className="w-3 h-3 bg-[#10B981] border-2 border-[#080A0F]" />
      
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-1.5">
          <Activity className={`w-4 h-4 ${isDeEnergized ? 'text-slate-500' : 'text-emerald-400'}`} />
          <span className="text-xs font-bold text-slate-200">{data.label || 'Feeder Load'}</span>
        </div>
        <span className="text-[10px] font-mono text-slate-400">400V</span>
      </div>

      <div className="flex justify-between items-center text-xs font-mono bg-[#0a0d14] p-1.5 rounded mb-2 border border-[#1e2538]">
        <span className="text-slate-400">Demand:</span>
        <span className={isDeEnergized ? 'text-slate-500' : 'text-emerald-400'}>
          {isDeEnergized ? '0.0 A' : `${loadCurrentA} A`}
        </span>
      </div>

      <button
        type="button"
        onClick={injectFault}
        className="w-full py-1.5 px-2 bg-red-950/70 hover:bg-red-900 text-red-200 text-xs font-medium rounded border border-red-800/40 flex items-center justify-center gap-1.5 cursor-pointer active:scale-95 transition-all min-h-[38px]"
      >
        <Zap className="w-3.5 h-3.5 text-red-400" /> Apply Feeder Short-Circuit
      </button>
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

  const { fitView } = useReactFlow();
  const lastTapRef = useRef(0);

  const isTripped = mccbState === 'TRIPPED';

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

        {/* Quick Action Buttons */}
        <div className="hidden sm:flex items-center gap-2 pointer-events-auto">
          <button
            type="button"
            onClick={resetMccb}
            className="flex items-center gap-1.5 px-3 py-1.5 min-h-[44px] bg-[#12151E]/90 hover:bg-[#1E2538] text-slate-200 text-xs font-semibold rounded-xl border border-[#1E2538] shadow-lg cursor-pointer transition-all active:scale-95"
            title="Reset MCCB to ON"
          >
            <RotateCcw className="w-3.5 h-3.5 text-slate-400" />
            <span>Reset MCCB</span>
          </button>

          <button
            type="button"
            onClick={injectFault}
            disabled={isFaultActive || isTripped}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 min-h-[44px] text-xs font-bold rounded-xl shadow-lg transition-all cursor-pointer ${
              isTripped
                ? 'bg-slate-800 text-slate-500 border border-slate-700 cursor-not-allowed'
                : 'bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 text-white shadow-red-900/40 active:scale-95 border border-red-400/40'
            }`}
          >
            <Zap className="w-3.5 h-3.5 text-yellow-300" />
            <span>{isFaultActive ? 'Testing...' : 'Inject Fault'}</span>
          </button>
        </div>
      </div>

      {/* Floating Red Warning Banner for Icu Exceeded */}
      {isIcuExceeded && (
        <div className="absolute top-16 left-3 right-3 z-30 pointer-events-none flex justify-center">
          <div className="bg-red-600 text-white font-black text-xs sm:text-sm px-4 py-2.5 rounded-xl border-2 border-white/40 shadow-2xl shadow-red-950 flex items-center gap-2 animate-bounce">
            <AlertTriangle className="w-5 h-5 text-yellow-300 shrink-0" />
            <span>FAIL: Icu exceeded - MCCB will burst!</span>
          </div>
        </div>
      )}

      {/* Main React Flow Touch-friendly SLD Canvas */}
      <ReactFlow
        nodes={nodes}
        edges={edges}
        nodeTypes={nodeTypes}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        fitView
        fitViewOptions={{ padding: 0.25 }}
        minZoom={0.25}
        maxZoom={2.5}
        panOnScroll={false}
        panOnDrag={true}
        zoomOnPinch={true}
        zoomOnScroll={false}
        preventScrolling={true}
        proOptions={{ hideAttribution: true }}
      >
        <Background 
          variant={BackgroundVariant.Dots} 
          gap={24} 
          size={1.5} 
          color="#1e2538" 
        />
        <MiniMap 
          nodeStrokeWidth={3}
          nodeColor="#1e2538"
          maskColor="rgba(8, 10, 15, 0.75)"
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
