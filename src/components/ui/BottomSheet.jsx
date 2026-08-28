import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Sliders, ChevronUp, ChevronDown } from 'lucide-react';

export default function BottomSheet({ 
  isOpen, 
  onClose, 
  title, 
  children,
  defaultSnapIndex = 1 // 0: 30%, 1: 70%, 2: 95%
}) {
  // Snap heights in percentage or vh
  const SNAP_HEIGHTS = [32, 72, 95]; // 32vh (peek), 72vh (normal), 95vh (full)
  const [snapIndex, setSnapIndex] = useState(defaultSnapIndex);
  const touchStartYRef = useRef(null);
  const touchStartHeightRef = useRef(null);

  useEffect(() => {
    if (isOpen) {
      setSnapIndex(defaultSnapIndex);
    }
  }, [isOpen, defaultSnapIndex]);

  const currentHeightVh = SNAP_HEIGHTS[snapIndex];

  // Native touch gesture handlers for smooth snapping
  const handleTouchStart = (e) => {
    touchStartYRef.current = e.touches[0].clientY;
    touchStartHeightRef.current = currentHeightVh;
  };

  const handleTouchEnd = (e) => {
    if (touchStartYRef.current === null) return;
    const touchEndY = e.changedTouches[0].clientY;
    const deltaY = touchEndY - touchStartYRef.current; // positive = dragged down

    if (deltaY > 80) {
      // Swiped down
      if (snapIndex === 0) {
        onClose?.();
      } else {
        setSnapIndex((prev) => Math.max(0, prev - 1));
      }
    } else if (deltaY < -60) {
      // Swiped up
      setSnapIndex((prev) => Math.min(SNAP_HEIGHTS.length - 1, prev + 1));
    }
    touchStartYRef.current = null;
  };

  const cycleSnap = () => {
    setSnapIndex((prev) => (prev + 1) % SNAP_HEIGHTS.length);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop for closing */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/75 backdrop-blur-md z-40 md:hidden"
          />

          {/* Gesture-Aware Bottom Sheet with Snap Points */}
          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', damping: 28, stiffness: 320 }}
            style={{ height: `${currentHeightVh}vh` }}
            className="fixed bottom-0 left-0 right-0 z-50 bg-[#12151E] border-t border-[#232B40] rounded-t-3xl shadow-2xl flex flex-col md:hidden transition-[height] duration-250 ease-out pb-[env(safe-area-inset-bottom,16px)]"
          >
            {/* Drag Handle Bar with native touch listener */}
            <div 
              onTouchStart={handleTouchStart}
              onTouchEnd={handleTouchEnd}
              className="w-full pt-3.5 pb-2.5 flex flex-col items-center justify-center cursor-grab active:cursor-grabbing border-b border-[#1E2538] select-none shrink-0"
            >
              {/* Drag indicator pill */}
              <div 
                onClick={cycleSnap}
                className="w-14 h-1.5 bg-slate-500 hover:bg-[#5B8DEF] rounded-full mb-2 cursor-pointer transition-colors active:scale-95" 
                title="Tap to resize snap point"
              />
              
              <div className="flex items-center justify-between w-full px-4">
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded-lg bg-blue-500/20 text-blue-400 flex items-center justify-center">
                    <Sliders className="w-3.5 h-3.5" />
                  </div>
                  <span className="text-xs font-bold text-slate-100 uppercase tracking-wider">
                    {title || 'Parameters & Control'}
                  </span>
                  <span className="text-[10px] font-mono font-semibold px-2 py-0.5 rounded bg-[#1C2234] text-slate-400 border border-[#2B354F]">
                    {currentHeightVh}%
                  </span>
                </div>

                <div className="flex items-center gap-1.5">
                  {/* Snap point cycle toggle */}
                  <button
                    type="button"
                    onClick={cycleSnap}
                    className="px-2.5 py-1 rounded-xl text-slate-300 hover:text-white bg-[#1C2234] border border-[#2B354F] cursor-pointer text-xs font-mono flex items-center gap-1 min-h-[36px]"
                  >
                    {snapIndex === 2 ? (
                      <>
                        <ChevronDown className="w-3.5 h-3.5 text-blue-400" />
                        <span>Min</span>
                      </>
                    ) : (
                      <>
                        <ChevronUp className="w-3.5 h-3.5 text-blue-400" />
                        <span>{snapIndex === 0 ? 'Normal' : 'Full'}</span>
                      </>
                    )}
                  </button>

                  <button 
                    type="button"
                    onClick={onClose}
                    className="p-1.5 rounded-xl text-slate-400 hover:text-white bg-[#1C2234] border border-[#2B354F] cursor-pointer min-w-[36px] min-h-[36px] flex items-center justify-center"
                    aria-label="Close panel"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>

            {/* Scrollable Sheet Content */}
            <div className="flex-1 overflow-y-auto px-3.5 py-3 space-y-3 pb-24 overscroll-contain">
              {children}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
