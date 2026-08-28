import React, { useState } from 'react';
import { useReactFlow } from '@xyflow/react';
import { Plus, Minus, Maximize, HelpCircle, X } from 'lucide-react';

export default function CanvasZoomControls({ className = '' }) {
  const { zoomIn, zoomOut, fitView } = useReactFlow();
  const [showInfo, setShowInfo] = useState(false);

  return (
    <div className={`absolute bottom-3 right-3 z-20 flex flex-col items-end gap-1.5 pointer-events-auto ${className}`}>
      {/* Interactive Gestures Tooltip (replacing raw static text) */}
      {showInfo && (
        <div className="mb-1 p-2.5 max-w-[220px] bg-[#121622]/95 border border-[#2B354F] rounded-xl shadow-2xl backdrop-blur-md text-[11px] text-slate-200 animate-in fade-in slide-in-from-bottom-2 duration-200">
          <div className="flex items-center justify-between gap-1 mb-1 font-bold text-blue-400">
            <span>SLD Touch Gestures</span>
            <button 
              type="button" 
              onClick={() => setShowInfo(false)} 
              className="text-slate-400 hover:text-white p-0.5"
            >
              <X className="w-3 h-3" />
            </button>
          </div>
          <ul className="space-y-1 text-[10px] text-slate-300">
            <li>• <b>Pinch:</b> Zoom in / out</li>
            <li>• <b>Double-tap:</b> Auto-fit diagram</li>
            <li>• <b>Drag:</b> Pan one-line diagram</li>
          </ul>
        </div>
      )}

      <div className="flex flex-col gap-1.5 bg-[#0E111A]/90 p-1 rounded-2xl border border-[#232B40] shadow-2xl backdrop-blur-md">
        {/* Zoom In 44px */}
        <button
          type="button"
          onClick={() => zoomIn({ duration: 250 })}
          className="w-11 h-11 rounded-xl bg-[#161B28] hover:bg-[#20293D] active:scale-95 text-slate-200 hover:text-white flex items-center justify-center cursor-pointer transition-all min-w-[44px] min-h-[44px]"
          title="Zoom In"
          aria-label="Zoom In"
        >
          <Plus className="w-5 h-5 stroke-[2.5]" />
        </button>

        {/* Zoom Out 44px */}
        <button
          type="button"
          onClick={() => zoomOut({ duration: 250 })}
          className="w-11 h-11 rounded-xl bg-[#161B28] hover:bg-[#20293D] active:scale-95 text-slate-200 hover:text-white flex items-center justify-center cursor-pointer transition-all min-w-[44px] min-h-[44px]"
          title="Zoom Out"
          aria-label="Zoom Out"
        >
          <Minus className="w-5 h-5 stroke-[2.5]" />
        </button>

        {/* Fit View / Reset View 44px */}
        <button
          type="button"
          onClick={() => fitView({ duration: 350, padding: 0.25 })}
          className="w-11 h-11 rounded-xl bg-[#161B28] hover:bg-[#20293D] active:scale-95 text-blue-400 hover:text-blue-300 flex items-center justify-center cursor-pointer transition-all min-w-[44px] min-h-[44px]"
          title="Fit SLD View"
          aria-label="Fit SLD View"
        >
          <Maximize className="w-4 h-4 stroke-[2.5]" />
        </button>

        {/* Info Icon Button (44px touch target) */}
        <button
          type="button"
          onClick={() => setShowInfo((prev) => !prev)}
          className={`w-11 h-11 rounded-xl flex items-center justify-center cursor-pointer transition-all min-w-[44px] min-h-[44px] ${
            showInfo 
              ? 'bg-blue-600 text-white shadow-md' 
              : 'bg-[#161B28] hover:bg-[#20293D] text-slate-400 hover:text-slate-200'
          }`}
          title="Touch Gestures Info"
          aria-label="Touch Gestures Info"
        >
          <HelpCircle className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}

