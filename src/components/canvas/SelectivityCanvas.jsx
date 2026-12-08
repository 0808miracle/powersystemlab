import React, { useMemo, useRef } from 'react';
import { 
  ReactFlow, 
  Background, 
  BackgroundVariant,
  MiniMap,
  useReactFlow,
  ReactFlowProvider
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import SeriesSourceNode from './SeriesSourceNode.jsx';
import SeriesFuseNode from './SeriesFuseNode.jsx';
import SeriesMccbNode from './SeriesMccbNode.jsx';
import SeriesMcbNode from './SeriesMcbNode.jsx';
import SeriesLoadNode from './SeriesLoadNode.jsx';
import CanvasZoomControls from './CanvasZoomControls.jsx';
import { useSelectivityStore } from '../../store/useSelectivityStore.js';
import { useThemeStore } from '../../store/useThemeStore.js';
import { 
  Zap, 
  RotateCcw, 
  ShieldAlert, 
  CheckCircle2, 
  MapPin,
  Wand2
} from 'lucide-react';
import { FAULT_LOCATIONS } from '../../core/selectivity/selectivityPhysics.js';

const nodeTypes = {
  seriesSourceNode: SeriesSourceNode,
  seriesFuseNode: SeriesFuseNode,
  seriesMccbNode: SeriesMccbNode,
  seriesMcbNode: SeriesMcbNode,
  seriesLoadNode: SeriesLoadNode
};

function SelectivityFlowInner() {
  const nodes = useSelectivityStore((s) => s.nodes);
  const edges = useSelectivityStore((s) => s.edges);
  const onNodesChange = useSelectivityStore((s) => s.onNodesChange);
  const onEdgesChange = useSelectivityStore((s) => s.onEdgesChange);

  const faultLocation = useSelectivityStore((s) => s.faultLocation);
  const setFaultLocation = useSelectivityStore((s) => s.setFaultLocation);
  const faultCurrentA = useSelectivityStore((s) => s.faultCurrentA);
  const isSimulating = useSelectivityStore((s) => s.isSimulating);
  const hasInjected = useSelectivityStore((s) => s.hasInjected);
  const evaluation = useSelectivityStore((s) => s.evaluation);
  const triggerSelectivityFault = useSelectivityStore((s) => s.triggerSelectivityFault);
  const resetSelectivityLab = useSelectivityStore((s) => s.resetSelectivityLab);
  const applyAutoCoordination = useSelectivityStore((s) => s.applyAutoCoordination);

  const theme = useThemeStore((s) => s.theme);
  const isLight = theme === 'light';
  const { fitView } = useReactFlow();
  const lastTapRef = useRef(0);

  const isSelective = evaluation?.isSelective;

  const handleCanvasTouchEnd = () => {
    const now = Date.now();
    if (now - lastTapRef.current < 300) {
      fitView({ duration: 350, padding: 0.12 });
    }
    lastTapRef.current = now;
  };

  return (
    <div 
      onTouchEnd={handleCanvasTouchEnd}
      className="w-full h-full relative bg-[#080A0F] select-none overscroll-contain touch-none"
    >
      {/* Top SLD Canvas Control Bar */}
      <div className="absolute top-3 left-3 right-3 z-20 flex flex-wrap items-center justify-between gap-2 bg-[#12151E]/95 backdrop-blur-md p-2 rounded-2xl border border-[#1E2538] shadow-2xl">
        {/* Left: Fault Location Indicator */}
        <div className="flex items-center gap-1.5 overflow-x-auto">
          <div className="flex items-center gap-1 px-2 py-1 rounded-lg bg-[#080A0F] border border-[#1E2538] text-[11px] font-mono text-slate-300">
            <MapPin className="w-3.5 h-3.5 text-red-400 shrink-0" />
            <span className="hidden sm:inline text-slate-500">Fault Point:</span>
            <span className="font-bold text-amber-400">
              {faultLocation === 'LOAD' ? 'Branch Load' : faultLocation === 'MCB' ? 'Sub-Feeder' : 'Main Bus'}
            </span>
          </div>

          <div className="hidden lg:flex items-center gap-1">
            {FAULT_LOCATIONS.map((loc) => (
              <button
                key={loc.id}
                type="button"
                onClick={() => setFaultLocation(loc.id)}
                className={`px-2.5 py-1 text-[11px] font-mono rounded-lg border transition-all cursor-pointer ${
                  faultLocation === loc.id
                    ? 'bg-red-950/80 text-red-300 border-red-700/80 font-bold shadow-sm'
                    : 'bg-[#080A0F] text-slate-400 border-[#1E2538] hover:text-slate-200'
                }`}
              >
                {loc.name.split(' (')[0]}
              </button>
            ))}
          </div>
        </div>

        {/* Right: Quick Action Buttons */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={applyAutoCoordination}
            className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 min-h-9.5 rounded-xl bg-purple-950/70 hover:bg-purple-900/80 text-purple-300 border border-purple-800/60 text-xs font-bold font-sans cursor-pointer transition-all shadow-md active:scale-95"
            title="Auto-adjust upstream MCCB and Main Fuse ratings to guarantee selectivity"
          >
            <Wand2 className="w-3.5 h-3.5 text-purple-400" />
            <span className="hidden sm:inline">Auto Coordinate</span>
            <span className="sm:hidden">Auto</span>
          </button>

          <button
            type="button"
            onClick={triggerSelectivityFault}
            disabled={isSimulating}
            className={`flex items-center gap-1.5 px-3 py-1.5 min-h-9.5 rounded-xl font-bold text-xs cursor-pointer shadow-lg transition-all active:scale-95 ${
              isSimulating
                ? 'bg-amber-600 text-white cursor-wait animate-pulse'
                : 'bg-linear-to-r from-red-600 to-red-700 hover:from-red-500 hover:to-red-600 text-white shadow-red-950/60 border border-red-500/50'
            }`}
          >
            <Zap className="w-3.5 h-3.5 text-yellow-300" />
            <span>{isSimulating ? 'Evaluating...' : `Inject ${faultCurrentA}A`}</span>
          </button>

          <button
            type="button"
            onClick={resetSelectivityLab}
            className="flex items-center justify-center w-9 h-9 min-h-9.5 rounded-xl bg-[#080A0F] hover:bg-[#1E2538] text-slate-300 border border-[#1E2538] cursor-pointer transition-all active:scale-95"
            title="Reset All Series Devices to Closed"
          >
            <RotateCcw className="w-4 h-4 text-slate-400 hover:text-slate-100" />
          </button>
        </div>
      </div>

      {/* Main Warning / Success Banner overlay on SLD */}
      {hasInjected && (
        <div className={`absolute bottom-4 left-3 right-16 z-20 p-2.5 sm:p-3 rounded-2xl border backdrop-blur-md shadow-2xl transition-all flex items-center justify-between ${
          isSelective
            ? 'bg-emerald-950/85 border-emerald-700/80 text-emerald-100'
            : 'bg-red-950/90 border-red-700/80 text-red-100'
        }`}>
          <div className="flex items-center gap-2.5 overflow-hidden">
            <div className={`w-7 h-7 rounded-xl flex items-center justify-center shrink-0 ${
              isSelective ? 'bg-emerald-800 text-emerald-200' : 'bg-red-800 text-red-200 shadow-md shadow-red-900/60'
            }`}>
              {isSelective ? <CheckCircle2 className="w-4 h-4" /> : <ShieldAlert className="w-4 h-4" />}
            </div>
            <div className="overflow-hidden">
              <span className="text-[11px] sm:text-xs font-bold block uppercase tracking-wider font-mono truncate">
                {evaluation.verdictTitle}
              </span>
              <p className="text-[10px] sm:text-xs text-slate-200 font-sans leading-tight line-clamp-1 max-w-2xl">
                {evaluation.verdictMessage}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* React Flow Component with touch handlers */}
      <ReactFlow
        nodes={nodes}
        edges={edges}
        nodeTypes={nodeTypes}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        fitView
        fitViewOptions={{ padding: 0.12 }}
        minZoom={0.25}
        maxZoom={2.5}
        panOnScroll={false}
        panOnDrag={true}
        zoomOnPinch={true}
        zoomOnScroll={false}
        preventScrolling={true}
        className="bg-transparent"
        proOptions={{ hideAttribution: true }}
      >
        <Background
          variant={BackgroundVariant.Lines}
          color={isLight ? 'rgba(148, 163, 184, 0.25)' : 'rgba(56, 189, 248, 0.07)'}
          gap={32}
          lineWidth={1}
        />
        <MiniMap 
          nodeColor={(node) => {
            if (node.id.includes('fuse')) return '#10B981';
            if (node.id.includes('mccb')) return '#F59E0B';
            if (node.id.includes('mcb')) return '#3B82F6';
            return '#64748B';
          }}
          className="!rounded-xl overflow-hidden hidden lg:block" 
          maskColor={isLight ? 'rgba(241, 245, 249, 0.78)' : 'rgba(8, 10, 15, 0.75)'}
          position="bottom-left"
        />
      </ReactFlow>

      {/* Floating 44px Zoom Controls at Bottom Right */}
      <CanvasZoomControls />
    </div>
  );
}

export default function SelectivityCanvas() {
  return (
    <ReactFlowProvider>
      <SelectivityFlowInner />
    </ReactFlowProvider>
  );
}

