import React, { useMemo, useRef } from 'react';
import {
  ReactFlow,
  Background,
  MiniMap,
  BackgroundVariant,
  Handle,
  Position,
  useReactFlow,
  useNodesState,
  ReactFlowProvider
} from '@xyflow/react';
import { Zap, Server, Activity } from 'lucide-react';
import RelayNode from './RelayNode.jsx';
import BusbarEdge from './BusbarEdge.jsx';
import CanvasZoomControls from './CanvasZoomControls.jsx';
import { useRelayStore } from '../../store/useRelayStore.js';
import { useThemeStore } from '../../store/useThemeStore.js';

function RelaySourceNode({ data, isConnectable }) {
  return (
    <div className="px-4 py-3 rounded-2xl border border-[#1E2538] bg-[#12151E] hover:border-blue-500/60 min-w-[180px] shadow-xl">
      <div className="flex items-center gap-2 mb-2">
        <div className="p-2 rounded-xl bg-blue-500/10 text-blue-400">
          <Server className="w-4 h-4" />
        </div>
        <div>
          <div className="text-xs font-bold text-slate-200">Substation Grid (11kV)</div>
          <div className="text-xs text-slate-400">11kV / 400V 3Î¦ MV Incomer</div>
        </div>
      </div>
      <div className="flex justify-between items-center text-xs font-mono bg-[#0a0d14] p-2 rounded-lg border border-[#1e2538]">
        <span className="text-slate-400">System Voltage</span>
        <span className="text-blue-400 font-semibold">11.0 kV 50Hz</span>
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

function RelayLoadNode({ data, isConnectable }) {
  const faultCurrentA = useRelayStore((s) => s.faultCurrentA);
  const injectFault = useRelayStore((s) => s.injectFault);
  const cbState = useRelayStore((s) => s.cbState);
  const ctPrimaryA = useRelayStore((s) => s.ctPrimaryA);

  const isDeEnergized = cbState === 'OPEN';
  const normalLoadA = Math.round(ctPrimaryA * 0.5);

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
          <span className="text-xs font-bold text-slate-200">Feeder Load Center</span>
        </div>
        <span className="text-xs font-mono text-slate-400">Distribution</span>
      </div>

      <div className="flex justify-between items-center text-xs font-mono bg-[#0a0d14] p-2 rounded-lg mb-2 border border-[#1e2538]">
        <span className="text-slate-400">Feeder Demand:</span>
        <span className={isDeEnergized ? 'text-slate-500' : 'text-emerald-400 font-bold'}>
          {isDeEnergized ? '0.0 A' : `${normalLoadA} A`}
        </span>
      </div>

      <button
        type="button"
        onClick={injectFault}
        disabled={isDeEnergized}
        className={`w-full py-2 px-2 text-xs font-bold rounded-xl border flex items-center justify-center gap-1.5 cursor-pointer active:scale-95 transition-all min-h-11 ${
          isDeEnergized
            ? 'bg-slate-900/50 text-slate-600 border-slate-800 cursor-not-allowed'
            : 'bg-red-950/80 hover:bg-red-900 text-red-200 border-red-800/60 shadow-md shadow-red-950/40'
        }`}
      >
        <Zap className="w-4 h-4 text-red-400" /> Apply Feeder Short-Circuit
      </button>
    </div>
  );
}

const nodeTypes = {
  relayNode: RelayNode,
  sourceNode: RelaySourceNode,
  loadNode: RelayLoadNode
};

function RelayCanvasInternal() {
  const isFaultActive = useRelayStore((s) => s.isFaultActive);
  const cbState = useRelayStore((s) => s.cbState);
  const isCbOpen = cbState === 'OPEN';

  const [nodes, , onNodesChange] = useNodesState([
    {
      id: 'src-1',
      type: 'sourceNode',
      position: { x: 20, y: 150 },
      data: {}
    },
    {
      id: 'relay-1',
      type: 'relayNode',
      position: { x: 360, y: 50 },
      data: {}
    },
    {
      id: 'load-1',
      type: 'loadNode',
      position: { x: 840, y: 150 },
      data: {}
    }
  ]);

  const edges = useMemo(() => [
    {
      id: 'e-src-relay',
      type: 'busbar',
      source: 'src-1',
      target: 'relay-1',
      animated: !isCbOpen,
      className: !isCbOpen ? 'cu-conductor-edge' : '',
      style: {
        stroke: isFaultActive ? '#F59E0B' : isCbOpen ? '#475569' : '#3B82F6',
        strokeWidth: isFaultActive ? 6 : 5
      }
    },
    {
      id: 'e-relay-load',
      type: 'busbar',
      source: 'relay-1',
      target: 'load-1',
      animated: !isCbOpen,
      className: !isCbOpen ? 'cu-conductor-edge' : '',
      style: {
        stroke: isCbOpen ? '#334155' : isFaultActive ? '#EF4444' : '#10B981',
        strokeWidth: isFaultActive ? 6 : 5
      }
    }
  ], [isFaultActive, isCbOpen]);

  const theme = useThemeStore((s) => s.theme);
  const isLight = theme === 'light';

  return (
    <div className="w-full h-full relative bg-transparent">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        nodeTypes={nodeTypes}
        edgeTypes={{ busbar: BusbarEdge }}
        onNodesChange={onNodesChange}
        fitView
        fitViewOptions={{ padding: 0.1 }}
        onInit={(inst) => setTimeout(() => inst.fitView({ padding: 0.1 }), 60)}
        minZoom={0.15}
        maxZoom={2.5}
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
          className="!rounded-xl overflow-hidden hidden lg:block" 
          maskColor={isLight ? 'rgba(241, 245, 249, 0.78)' : 'rgba(8, 10, 15, 0.75)'}
        />
        <CanvasZoomControls />
      </ReactFlow>
    </div>
  );
}

export default function RelayPowerCanvas() {
  return (
    <ReactFlowProvider>
      <RelayCanvasInternal />
    </ReactFlowProvider>
  );
}

