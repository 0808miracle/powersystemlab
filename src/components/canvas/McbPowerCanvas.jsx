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
import { Zap, RotateCcw, Activity, Server } from 'lucide-react';
import McbNode from './McbNode.jsx';
import CanvasZoomControls from './CanvasZoomControls.jsx';
import { useMcbStore } from '../../store/useMcbStore.js';

function McbSourceNode({ data, isConnectable }) {
  const systemVoltageV = useMcbStore((s) => s.systemVoltageV);

  return (
    <div className="px-4 py-3 rounded-xl border border-[#1E2538] bg-[#12151E] hover:border-[#5B8DEF]/60 min-w-[170px] shadow-lg">
      <div className="flex items-center gap-2 mb-2">
        <div className="p-1.5 rounded-lg bg-blue-500/10 text-blue-400">
          <Server className="w-4 h-4" />
        </div>
        <div>
          <div className="text-xs font-bold text-slate-200">AC Supply</div>
          <div className="text-[10px] text-slate-400">Distribution Substation</div>
        </div>
      </div>
      <div className="flex justify-between items-center text-xs font-mono bg-[#0a0d14] p-2 rounded border border-[#1e2538]">
        <span className="text-slate-400">{systemVoltageV} V</span>
        <span className="text-blue-400 font-semibold">50 Hz</span>
      </div>
      <Handle type="source" position={Position.Right} isConnectable={isConnectable} className="w-3 h-3 bg-[#5B8DEF] border-2 border-[#080A0F]" />
    </div>
  );
}

function McbLoadNode({ data, isConnectable }) {
  const loadCurrentA = useMcbStore((s) => s.loadCurrentA);
  const triggerFault = useMcbStore((s) => s.triggerFault);
  const mcbState = useMcbStore((s) => s.mcbState);

  const isDeEnergized = mcbState === 'TRIPPED';

  return (
    <div className={`px-4 py-3 rounded-xl border transition-all min-w-[170px] shadow-lg ${
      isDeEnergized ? 'border-slate-800 bg-[#0d0f15] opacity-60' : 'border-[#1E2538] bg-[#12151E]'
    }`}>
      <Handle type="target" position={Position.Left} isConnectable={isConnectable} className="w-3 h-3 bg-[#5B8DEF] border-2 border-[#080A0F]" />
      
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-1.5">
          <Activity className={`w-4 h-4 ${isDeEnergized ? 'text-slate-500' : 'text-blue-400'}`} />
          <span className="text-xs font-bold text-slate-200">{data.label || 'Feeder Load'}</span>
        </div>
        <span className="text-[10px] font-mono text-slate-400">230V</span>
      </div>

      <div className="flex justify-between items-center text-xs font-mono bg-[#0a0d14] p-1.5 rounded mb-2 border border-[#1e2538]">
        <span className="text-slate-400">Current:</span>
        <span className={isDeEnergized ? 'text-slate-500' : 'text-emerald-400'}>
          {isDeEnergized ? '0.0 A' : `${loadCurrentA} A`}
        </span>
      </div>

      <button
        type="button"
        onClick={triggerFault}
        className="w-full py-1.5 px-2 bg-red-950/70 hover:bg-red-900 text-red-200 text-xs font-medium rounded border border-red-800/40 flex items-center justify-center gap-1.5 cursor-pointer active:scale-95 transition-all min-h-[38px]"
      >
        <Zap className="w-3.5 h-3.5 text-red-400" /> Apply Feeder Fault
      </button>
    </div>
  );
}

const nodeTypes = {
  mcbNode: McbNode,
  sourceNode: McbSourceNode,
  loadNode: McbLoadNode
};

function McbPowerCanvasInner() {
  const nodes = useMcbStore((s) => s.nodes);
  const edges = useMcbStore((s) => s.edges);
  const onNodesChange = useMcbStore((s) => s.onNodesChange);
  const onEdgesChange = useMcbStore((s) => s.onEdgesChange);
  const triggerFault = useMcbStore((s) => s.triggerFault);
  const resetMcb = useMcbStore((s) => s.resetMcb);
  const mcbState = useMcbStore((s) => s.mcbState);
  const tripMechanism = useMcbStore((s) => s.tripMechanism);
  const isFaultActive = useMcbStore((s) => s.isFaultActive);
  const curve = useMcbStore((s) => s.curve);
  const ratingA = useMcbStore((s) => s.ratingA);
  const icukA = useMcbStore((s) => s.icukA);

  const { fitView } = useReactFlow();
  const lastTapRef = useRef(0);

  const isTripped = mcbState === 'TRIPPED';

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
            <span className="text-[11px] font-semibold text-slate-400">MCB:</span>
            <span className="text-xs font-mono font-bold text-blue-400">
              IEC 60898 ({curve}{ratingA} • {icukA}kA)
            </span>
          </div>

          <div className="h-3.5 w-px bg-slate-700 mx-0.5 shrink-0" />

          {/* MCB State Indicator */}
          {isTripped ? (
            <div className="flex items-center gap-1 text-[11px] text-red-400 font-medium truncate">
              <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse shrink-0" />
              <span className="truncate">TRIPPED ({tripMechanism === 'MAGNETIC' ? 'Mag 10ms' : tripMechanism === 'THERMAL' ? 'Thermal Bimetal' : 'Open'})</span>
            </div>
          ) : (
            <div className="flex items-center gap-1 text-[11px] text-emerald-400 font-medium truncate">
              <span className="w-2 h-2 rounded-full bg-emerald-400 shrink-0" />
              <span>Closed (ON)</span>
            </div>
          )}
        </div>

        {/* Quick Action Buttons */}
        <div className="hidden sm:flex items-center gap-2 pointer-events-auto">
          <button
            type="button"
            onClick={resetMcb}
            className="flex items-center gap-1.5 px-3 py-1.5 min-h-[40px] bg-[#12151E]/90 hover:bg-[#1E2538] text-slate-200 text-xs font-semibold rounded-xl border border-[#1E2538] shadow-lg cursor-pointer transition-all active:scale-95"
            title="Reset MCB Lever to ON"
          >
            <RotateCcw className="w-3.5 h-3.5 text-slate-400" />
            <span>Reset MCB</span>
          </button>

          <button
            type="button"
            onClick={triggerFault}
            disabled={isFaultActive || isTripped}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 min-h-[40px] text-xs font-bold rounded-xl shadow-lg transition-all cursor-pointer ${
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

export default function McbPowerCanvas() {
  return (
    <ReactFlowProvider>
      <McbPowerCanvasInner />
    </ReactFlowProvider>
  );
}
