import React, { useMemo, useRef } from 'react';
import {
  ReactFlow,
  Background,
  MiniMap,
  BackgroundVariant,
  useReactFlow,
  ReactFlowProvider
} from '@xyflow/react';
import { Zap, RotateCcw, AlertTriangle, ShieldCheck, HelpCircle } from 'lucide-react';
import FuseNode from './FuseNode.jsx';
import { SourceNode, BreakerNode, BusNode, LoadNode } from './CustomNodes.jsx';
import CanvasZoomControls from './CanvasZoomControls.jsx';
import { useLabStore } from '../../store/useLabStore.js';

const nodeTypes = {
  fuseNode: FuseNode,
  sourceNode: SourceNode,
  breakerNode: BreakerNode,
  busNode: BusNode,
  loadNode: LoadNode
};

function PowerCanvasInner() {
  const nodes = useLabStore((s) => s.nodes);
  const edges = useLabStore((s) => s.edges);
  const onNodesChange = useLabStore((s) => s.onNodesChange);
  const onEdgesChange = useLabStore((s) => s.onEdgesChange);
  const triggerFault = useLabStore((s) => s.triggerFault);
  const resetCircuit = useLabStore((s) => s.resetCircuit);
  const fuseState = useLabStore((s) => s.fuseState);
  const isFaultActive = useLabStore((s) => s.isFaultActive);
  const shortCircuitResults = useLabStore((s) => s.shortCircuitResults);
  const transientResults = useLabStore((s) => s.transientResults);

  const { fitView } = useReactFlow();
  const lastTapRef = useRef(0);

  // Double-tap on canvas to fit view
  const handleCanvasTouchEnd = (e) => {
    const now = Date.now();
    const DOUBLE_TAP_DELAY = 300;
    if (now - lastTapRef.current < DOUBLE_TAP_DELAY) {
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
            <span className="text-[11px] font-semibold text-slate-400">SLD:</span>
            <span className="text-xs font-mono font-bold text-blue-400">
              {shortCircuitResults ? `${shortCircuitResults.ikInitialRmskA}kA` : '400V Feeder'}
            </span>
          </div>

          <div className="h-3.5 w-px bg-slate-700 mx-0.5 shrink-0" />

          {/* Fault State Indicator */}
          {fuseState === 'CLEARED' ? (
            <div className="flex items-center gap-1 text-[11px] text-red-400 font-medium truncate">
              <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse shrink-0" />
              <span className="truncate">Cleared ({transientResults?.clearingTimeSec ? `${(transientResults.clearingTimeSec * 1000).toFixed(1)}ms` : '12ms'})</span>
            </div>
          ) : fuseState === 'ARCING' ? (
            <div className="flex items-center gap-1 text-[11px] text-amber-400 font-medium truncate">
              <span className="w-2 h-2 rounded-full bg-amber-400 animate-ping shrink-0" />
              <span>Arcing...</span>
            </div>
          ) : (
            <div className="flex items-center gap-1 text-[11px] text-emerald-400 font-medium truncate">
              <span className="w-2 h-2 rounded-full bg-emerald-400 shrink-0" />
              <span>Grid Active</span>
            </div>
          )}
        </div>

        {/* Quick Action Buttons (hidden on very small screens since bottom sheet/bar has it) */}
        <div className="hidden sm:flex items-center gap-2 pointer-events-auto">
          <button
            type="button"
            onClick={resetCircuit}
            className="flex items-center gap-1.5 px-3 py-1.5 min-h-[40px] bg-[#12151E]/90 hover:bg-[#1E2538] text-slate-200 text-xs font-semibold rounded-xl border border-[#1E2538] shadow-lg cursor-pointer transition-all active:scale-95"
            title="Reset circuit breakers and replace blown fuse links"
          >
            <RotateCcw className="w-3.5 h-3.5 text-slate-400" />
            <span>Reset Grid</span>
          </button>

          <button
            type="button"
            onClick={triggerFault}
            disabled={isFaultActive || fuseState === 'CLEARED'}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 min-h-[40px] text-xs font-bold rounded-xl shadow-lg transition-all cursor-pointer ${
              fuseState === 'CLEARED'
                ? 'bg-slate-800 text-slate-500 border border-slate-700 cursor-not-allowed'
                : 'bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 text-white shadow-red-900/40 active:scale-95 border border-red-400/40'
            }`}
          >
            <Zap className="w-3.5 h-3.5 text-yellow-300" />
            <span>{isFaultActive ? 'Heating...' : 'Inject Fault'}</span>
          </button>
        </div>
      </div>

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
        panOnDrag={true} // single finger drag to pan
        zoomOnPinch={true} // two finger pinch zoom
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

export default function PowerCanvas() {
  return (
    <ReactFlowProvider>
      <PowerCanvasInner />
    </ReactFlowProvider>
  );
}
