/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useFocusModeStore } from '../../store/useFocusModeStore.js';
import FocusModeOverlay from '../ui/FocusModeOverlay.jsx';
import LiveTeachingBadge from '../ui/LiveTeachingBadge.jsx';
import { 
  Sliders, 
  Activity, 
  X, 
  ChevronRight, 
  ChevronLeft, 
  ChevronUp, 
  ChevronDown, 
  Zap, 
  RotateCcw,
  Sparkles,
  ArrowDown
} from 'lucide-react';

export default function LandscapeLabView({
  leftPanel,
  canvas,
  rightPanel,
  leftTitle = 'Parameters & Controls',
  rightTitle = 'Waveforms & Results',
  isLandscape = false,
  bottomMobileAction = null
}) {
  // Mobile Portrait BottomSheet snap points: 0 = closed (pill bar), 1 = 55% (SLD 30vh), 2 = 92% (SLD 20vh)
  const [snapIndex, setSnapIndex] = useState(1); // Default to 55% open so both SLD and controls are immediately visible!
  const [mobileTab, setMobileTab] = useState('left'); // 'left' | 'right'

  // Focus Mode Store
  const isFocusActive = useFocusModeStore((s) => s.isFocusActive);
  const faultText = useFocusModeStore((s) => s.faultText);
  const phase = useFocusModeStore((s) => s.phase);
  const dismissFocus = useFocusModeStore((s) => s.dismissFocus);
  const replay = useFocusModeStore((s) => s.replay);

  // Desktop 3-panel open/minimize states (both Parameters & Results visible by default; user can minimize either)
  const [desktopLeftOpen, setDesktopLeftOpen] = useState(true);
  const [desktopRightOpen, setDesktopRightOpen] = useState(true);

  // Landscape Drawer States (compact mobile landscape)
  const [leftOpen, setLeftOpen] = useState(false);
  const [rightOpen, setRightOpen] = useState(false);
  const [panelCompactState, setPanelCompactState] = useState({ left: false, right: false });

  // Touch gesture tracking for smooth mobile drag handle
  const touchStartYRef = useRef(null);

  const triggerHaptic = () => {
    try {
      if (typeof navigator !== 'undefined' && navigator.vibrate) {
        navigator.vibrate(10);
      }
    } catch (e) {}
  };

  // Expand BottomSheet back to 55% with Results tab open
  const handleExpandResults = () => {
    triggerHaptic();
    setSnapIndex(1);
    setMobileTab('right'); // Open Results tab showing full physics!
  };

  // Listen to focus mode transitions: when focus activates, auto-collapse BottomSheet
  useEffect(() => {
    if (isFocusActive && !isLandscape) {
      // Focus mode active: collapse bottomsheet to 25% height pill
      setSnapIndex(0);
    }
  }, [isFocusActive, isLandscape]);

  const handleTouchStart = (e) => {
    touchStartYRef.current = e.touches[0].clientY;
  };

  const handleTouchEnd = (e) => {
    if (touchStartYRef.current === null) return;
    const touchEndY = e.changedTouches[0].clientY;
    const deltaY = touchEndY - touchStartYRef.current; // positive = dragged down

    if (deltaY > 60) {
      // Swiped down
      triggerHaptic();
      setSnapIndex((prev) => Math.max(0, prev - 1));
    } else if (deltaY < -45) {
      // Swiped up
      triggerHaptic();
      setSnapIndex((prev) => Math.min(2, prev + 1));
    }
    touchStartYRef.current = null;
  };

  const cycleSnap = () => {
    triggerHaptic();
    setSnapIndex((prev) => (prev === 0 ? 1 : prev === 1 ? 2 : 0));
  };

  const toggleLeft = () => {
    triggerHaptic();
    setLeftOpen((prev) => !prev);
    if (!leftOpen) setRightOpen(false);
  };

  const toggleRight = () => {
    triggerHaptic();
    setRightOpen((prev) => !prev);
    if (!rightOpen) setLeftOpen(false);
  };

  // Derive mobile SLD canvas height style with Framer Motion
  // When in focus mode: expand to 70vh
  // When snapIndex 0 (Closed): 42vh (or 70vh if focus)
  // When snapIndex 1 (55% Sheet): 30vh
  // When snapIndex 2 (92% Sheet): 20vh
  const getCanvasHeightStyle = () => {
    if (isFocusActive) {
      return { height: '70vh', minHeight: '380px' };
    }
    if (snapIndex === 0) {
      return { height: 'calc(100vh - 140px)', minHeight: '42vh' };
    }
    if (snapIndex === 1) {
      return { height: '30vh', minHeight: '190px' };
    }
    return { height: '20vh', minHeight: '130px' };
  };

  // Format short tab names for mobile header
  const shortLeftTitle = leftTitle?.split('&')[0]?.trim() || 'Setup';
  const shortRightTitle = rightTitle?.split('&')[0]?.trim() || 'Results';

  // Pill bar label when sheet is collapsed
  const pillLabel = isFocusActive ? faultText : `${shortLeftTitle} & Inject Fault`;

  const renderPanelShell = ({
    panel,
    title,
    accent,
    compactLabel,
    actionSlot,
    mobileOnly = false,
    compactKey = 'left'
  }) => {
    const isBlue = accent === 'blue';
    const isCompact = !!panelCompactState[compactKey];
    const quickMetrics = isBlue
      ? [
          { label: 'Fault', value: '3Ø' },
          { label: 'Load', value: '100%' },
          { label: 'Trip', value: 'Stable' }
        ]
      : [
          { label: 'Curve', value: 'TCC' },
          { label: 'Peak', value: 'Imax' },
          { label: 'Status', value: 'OK' }
        ];
    const accentClasses = isBlue
      ? {
          chip: 'bg-blue-500/10 text-blue-200 border-blue-500/30',
          dot: 'bg-blue-400',
          header: 'border-blue-500/30 bg-[#111827]/90 text-blue-200',
          action: 'from-blue-600 via-cyan-600 to-blue-700 text-white border-blue-300/30',
          ghost: 'bg-blue-500/10 text-blue-200 border-blue-500/30 hover:bg-blue-500/15',
          metric: 'border-blue-500/25 bg-blue-500/8 text-blue-200'
        }
      : {
          chip: 'bg-purple-500/10 text-purple-200 border-purple-500/30',
          dot: 'bg-purple-400',
          header: 'border-purple-500/30 bg-[#17142a]/90 text-purple-200',
          action: 'from-violet-600 via-purple-600 to-indigo-700 text-white border-purple-300/30',
          ghost: 'bg-purple-500/10 text-purple-200 border-purple-500/30 hover:bg-purple-500/15',
          metric: 'border-purple-500/25 bg-purple-500/8 text-purple-200'
        };

    // On Desktop (!mobileOnly), render the panel directly at full height with zero redundant shell chrome so all inputs/scope/results fit on one screen
    if (!mobileOnly) {
      return (
        <div className="psl-fit-panel h-full min-h-0 flex flex-col bg-[#0E111A] overflow-hidden">
          {panel}
        </div>
      );
    }

    return (
      <div className="h-full flex flex-col bg-[#0E111A]">
        <div className={`sticky top-0 z-10 border-b backdrop-blur-md ${accentClasses.header}`}>
          <div className="flex items-center justify-between gap-2 px-3 py-2.5">
            <div className="flex items-center gap-2 min-w-0">
              <div className={`w-2 h-2 rounded-full ${accentClasses.dot} shadow-[0_0_10px_rgba(96,165,250,0.8)]`} />
              <span className="text-[10px] font-mono font-black uppercase tracking-[0.18em] truncate text-white/80">
                {compactLabel}
              </span>
            </div>
            <button
              type="button"
              onClick={() => setPanelCompactState((prev) => ({ ...prev, [compactKey]: !prev[compactKey] }))}
              className={`rounded-full border px-2 py-1 text-[9px] font-mono font-bold transition-all ${accentClasses.ghost}`}
            >
              {isCompact ? 'Show all' : 'Compact'}
            </button>
          </div>
          <div className="px-3 pb-2.5">
            <div className="flex items-center justify-between gap-2 rounded-xl border border-white/5 bg-[#101827]/80 px-2.5 py-1.5">
              <span className="text-xs font-bold text-white truncate">{title}</span>
              <span className={`rounded-full border px-2 py-0.5 text-[9px] font-mono font-bold ${accentClasses.chip}`}>
                {mobileOnly ? 'Mobile' : 'Quick'}
              </span>
            </div>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-3 py-3 space-y-3 pb-24">
          <div className="grid grid-cols-3 gap-2">
            {quickMetrics.map((metric) => (
              <div
                key={metric.label}
                className={`rounded-xl border px-2 py-1.5 ${accentClasses.metric}`}
              >
                <div className="text-[9px] font-mono uppercase tracking-wider opacity-80">{metric.label}</div>
                <div className="text-[11px] font-bold mt-0.5">{metric.value}</div>
              </div>
            ))}
          </div>

          {isCompact ? (
            <div className="rounded-2xl border border-white/8 bg-[#101827]/90 p-3">
              <div className="text-[10px] font-mono font-bold uppercase tracking-[0.18em] text-slate-400">Priority view</div>
              <div className="mt-2 text-sm font-semibold text-white">Critical controls stay visible</div>
              <p className="mt-1 text-[11px] leading-relaxed text-slate-300">
                Use the quick toggle to reveal deeper settings only when you need them. This keeps the most-used actions and results in reach.
              </p>
            </div>
          ) : (
            panel
          )}
        </div>

        {actionSlot && (
          <div className="sticky bottom-0 z-10 border-t border-white/5 bg-[#0E111A]/95 backdrop-blur-md p-2">
            <div className={`rounded-2xl border bg-linear-to-r ${accentClasses.action} shadow-lg shadow-black/30`}>
              {actionSlot}
            </div>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="flex-1 min-h-0 flex overflow-hidden relative w-full h-full">
      {/* ========================================================================= */}
      {/* 1. DESKTOP / TABLET 3-PANEL VIEW (Parameters + Simulator + Results)       */}
      {/* ========================================================================= */}
      {desktopLeftOpen ? (
        <aside className={`hidden ${isLandscape ? 'hidden' : 'md:flex'} relative w-64 lg:w-72 xl:w-[19.5rem] 2xl:w-[21.5rem] shrink-0 h-full min-h-0 z-20 bg-[#0F1420] border-r border-[#26324A] flex-col`}>
          <button
            type="button"
            onClick={() => setDesktopLeftOpen(false)}
            title="Minimize Parameters Panel"
            aria-label="Minimize Parameters Panel"
            className="absolute -right-3 top-3 z-30 w-6 h-8 rounded-lg bg-[#161C2C] hover:bg-blue-600 text-slate-300 hover:text-white border border-[#2B354F] shadow-lg flex items-center justify-center cursor-pointer transition-colors"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <div className="flex-1 min-h-0 w-full">
            {renderPanelShell({
              panel: leftPanel,
              title: leftTitle,
              accent: 'blue',
              compactLabel: shortLeftTitle,
              actionSlot: bottomMobileAction,
              compactKey: 'left'
            })}
          </div>
        </aside>
      ) : (
        <button
          type="button"
          onClick={() => setDesktopLeftOpen(true)}
          title="Show Parameters Panel"
          className={`hidden ${isLandscape ? 'hidden' : 'md:flex'} shrink-0 z-20 w-9 h-full bg-[#0F1420] hover:bg-[#161E31] border-r border-[#26324A] flex-col items-center justify-center gap-2 text-blue-300 cursor-pointer transition-colors`}
        >
          <ChevronRight className="w-4 h-4" />
          <Sliders className="w-4 h-4 text-blue-400" />
          <span className="text-[11px] font-mono font-bold [writing-mode:vertical-rl] rotate-180 tracking-wider uppercase">
            Parameters
          </span>
        </button>
      )}

      <main className={`hidden ${isLandscape ? 'hidden' : 'md:flex'} flex-1 min-w-0 min-h-0 h-full relative overflow-hidden flex-col bg-[radial-gradient(ellipse_at_center,_#0E172A_0%,_#070B13_72%,_#05070C_100%)]`}>
        <div className="flex-1 relative overflow-hidden overscroll-contain">
          {canvas}
        </div>
      </main>

      {desktopRightOpen ? (
        <aside className={`hidden ${isLandscape ? 'hidden' : 'md:flex'} relative w-72 lg:w-[20.5rem] xl:w-[23rem] 2xl:w-[26rem] shrink-0 h-full min-h-0 z-20 bg-[#090C14] border-l border-[#26324A] flex-col`}>
          <button
            type="button"
            onClick={() => setDesktopRightOpen(false)}
            title="Minimize Results Panel"
            aria-label="Minimize Results Panel"
            className="absolute -left-3 top-3 z-30 w-6 h-8 rounded-lg bg-[#161C2C] hover:bg-purple-600 text-slate-300 hover:text-white border border-[#2B354F] shadow-lg flex items-center justify-center cursor-pointer transition-colors"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
          <div className="flex-1 min-h-0 w-full">
            {renderPanelShell({
              panel: rightPanel,
              title: rightTitle,
              accent: 'purple',
              compactLabel: shortRightTitle,
              actionSlot: bottomMobileAction,
              compactKey: 'right'
            })}
          </div>
        </aside>
      ) : (
        <button
          type="button"
          onClick={() => setDesktopRightOpen(true)}
          title="Show Results & Scope Panel"
          className={`hidden ${isLandscape ? 'hidden' : 'md:flex'} shrink-0 z-20 w-9 h-full bg-[#090C14] hover:bg-[#141928] border-l border-[#26324A] flex-col items-center justify-center gap-2 text-purple-300 cursor-pointer transition-colors`}
        >
          <ChevronLeft className="w-4 h-4" />
          <Activity className="w-4 h-4 text-purple-400" />
          <span className="text-[11px] font-mono font-bold [writing-mode:vertical-rl] tracking-wider uppercase">
            Results
          </span>
        </button>
      )}

      {/* ========================================================================= */}
      {/* 2. LANDSCAPE TABLET/MOBILE VIEW (Full-Screen Canvas + Slide-Out Drawers)  */}
      {/* ========================================================================= */}
      {isLandscape && (
        <div className="flex-1 h-full relative overflow-hidden flex flex-col bg-[#080A0F]">
          <div className="flex-1 relative overflow-hidden overscroll-contain">
            {canvas}
            <FocusModeOverlay onExpandResults={handleExpandResults} />

            {/* Left Drawer Trigger Tab */}
            <button
              type="button"
              onClick={toggleLeft}
              className="absolute left-2 top-14 z-30 px-3 py-2 rounded-xl bg-[#0E111A]/90 hover:bg-[#18233C] text-blue-300 border border-blue-500/40 backdrop-blur-md shadow-xl flex items-center gap-1.5 text-xs font-bold cursor-pointer transition-all active:scale-95 min-h-11"
              title="Open Left Controls Drawer"
            >
              <Sliders className="w-3.5 h-3.5 text-blue-400" />
              <span>Params</span>
              <ChevronRight className="w-3.5 h-3.5 text-blue-400" />
            </button>

            {/* Right Drawer Trigger Tab */}
            <button
              type="button"
              onClick={toggleRight}
              className="absolute right-2 top-14 z-30 px-3 py-2 rounded-xl bg-[#0E111A]/90 hover:bg-[#18233C] text-purple-300 border border-purple-500/40 backdrop-blur-md shadow-xl flex items-center gap-1.5 text-xs font-bold cursor-pointer transition-all active:scale-95 min-h-11"
              title="Open Right Results Drawer"
            >
              <ChevronLeft className="w-3.5 h-3.5 text-purple-400" />
              <span>Results</span>
              <Activity className="w-3.5 h-3.5 text-purple-400" />
            </button>
          </div>

          {/* Landscape Left Slide-Out Drawer */}
          {leftOpen && (
            <>
              <div
                onClick={() => setLeftOpen(false)}
                className="absolute inset-0 bg-black/60 backdrop-blur-xs z-40 transition-opacity"
              />
              <div className="absolute left-0 top-0 bottom-0 w-[320px] max-w-[85vw] bg-[#0D1017] border-r border-[#1E2538] shadow-2xl z-50 flex flex-col transition-transform duration-300 ease-out">
                <div className="p-3 bg-[#12151E] border-b border-[#1E2538] flex items-center justify-between shrink-0">
                  <div className="flex items-center gap-2">
                    <Sliders className="w-4 h-4 text-blue-400" />
                    <span className="text-xs font-bold text-white">{leftTitle}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setLeftOpen(false)}
                    className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-[#1E2538] cursor-pointer min-w-9 min-h-9 flex items-center justify-center"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <div className="flex-1 overflow-y-auto p-1">
                  {leftPanel}
                </div>
              </div>
            </>
          )}

          {/* Landscape Right Slide-Out Drawer */}
          {rightOpen && (
            <>
              <div
                onClick={() => setRightOpen(false)}
                className="absolute inset-0 bg-black/60 backdrop-blur-xs z-40 transition-opacity"
              />
              <div className="absolute right-0 top-0 bottom-0 w-95 max-w-[85vw] bg-[#0D1017] border-l border-[#1E2538] shadow-2xl z-50 flex flex-col transition-transform duration-300 ease-out">
                <div className="p-3 bg-[#12151E] border-b border-[#1E2538] flex items-center justify-between shrink-0">
                  <div className="flex items-center gap-2">
                    <Activity className="w-4 h-4 text-purple-400" />
                    <span className="text-xs font-bold text-white">{rightTitle}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setRightOpen(false)}
                    className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-[#1E2538] cursor-pointer min-w-9 min-h-9 flex items-center justify-center"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <div className="flex-1 overflow-y-auto p-1">
                  {rightPanel}
                </div>
              </div>
            </>
          )}
        </div>
      )}

      {/* ========================================================================= */}
      {/* 3. MOBILE PORTRAIT NEW SPLIT-LAYOUT (< md and !isLandscape)                */}
      {/* Top: 60px Header Sticky (from AppShell)                                   */}
      {/* Middle: PowerCanvas Container (Smooth Framer Motion 70vh in Focus Mode)     */}
      {/* Bottom: Controls Area / 25% Focus Pill (Scrollable 55vh-58vh, #12151E)     */}
      {/* ========================================================================= */}
      {!isLandscape && (
        <div className="md:hidden flex-1 flex flex-col w-full h-full overflow-hidden bg-[#080A0F] relative">
          
          {/* Middle: PowerCanvas container - Smooth Framer Motion height transition */}
          <motion.div 
            style={getCanvasHeightStyle()}
            transition={{ duration: 0.3, ease: 'easeOut' }}
            className="w-full relative z-10 bg-[#080A0F] border-b border-[#1E2538] shrink-0 overflow-hidden"
          >
            {canvas}
            
            {/* Floating Live Teaching Badge */}
            <div className="absolute top-2 left-2 z-20 pointer-events-none max-w-[calc(100vw-16px)]">
              <LiveTeachingBadge />
            </div>

            {/* Center Focus Mode Overlay with trip badge, replay, & see results */}
            <FocusModeOverlay onExpandResults={handleExpandResults} />
          </motion.div>

          {/* Bottom: Controls Area / Sheet */}
          {snapIndex === 0 || isFocusActive ? (
            /* Collapsed / Focus Mode State: Show 25% compact Pill Bar with active text */
            <div className="p-2.5 bg-[#0E111A] border-t border-[#1E2538] z-20 shrink-0 flex items-center justify-center">
              <button
                type="button"
                onClick={() => {
                  triggerHaptic();
                  if (isFocusActive) {
                    dismissFocus(handleExpandResults);
                  } else {
                    setSnapIndex(1);
                  }
                }}
                className={`w-full min-h-12 px-4 py-2.5 rounded-2xl flex items-center justify-between cursor-pointer transition-all border shadow-xl ${
                  isFocusActive
                    ? 'bg-linear-to-r from-red-700 via-rose-600 to-amber-600 text-white border-amber-400/50 shadow-red-950/80 animate-pulse'
                    : 'bg-linear-to-r from-red-600 via-blue-600 to-indigo-600 hover:brightness-110 active:scale-[0.98] text-white border-white/20 shadow-blue-950/40'
                }`}
              >
                <div className="flex items-center gap-2 min-w-0">
                  <div className={`w-6 h-6 rounded-lg flex items-center justify-center text-yellow-300 shrink-0 ${isFocusActive ? 'bg-black/30' : 'bg-white/20'}`}>
                    <Zap className="w-3.5 h-3.5 fill-yellow-300" />
                  </div>
                  <span className="tracking-wide font-bold text-xs truncate">
                    {pillLabel}
                  </span>
                </div>
                <div className="flex items-center gap-1 text-slate-200 text-[11px] font-mono bg-black/30 px-2 py-0.5 rounded-lg border border-white/10 shrink-0 ml-2">
                  <span>{isFocusActive ? 'Results' : 'Expand'}</span>
                  <ChevronUp className="w-3.5 h-3.5 text-yellow-300 animate-bounce" />
                </div>
              </button>
            </div>
          ) : (
            /* Open State (55% or 92% snap): Scrollable Controls Area with Live SLD above */
            <div 
              className="flex-1 flex flex-col bg-[#12151E] border-t border-[#232B40] rounded-t-2xl shadow-2xl overflow-hidden z-20 transition-all duration-300 ease-out min-h-0"
            >
              {/* Drag Handle Bar & Header */}
              <div 
                onTouchStart={handleTouchStart}
                onTouchEnd={handleTouchEnd}
                className="w-full pt-2.5 pb-2 px-3 flex flex-col items-center bg-[#151924] border-b border-[#1E2538] select-none shrink-0"
              >
                {/* Drag Indicator Pill */}
                <div 
                  onClick={cycleSnap}
                  className="w-12 h-1.5 bg-slate-500 hover:bg-[#5B8DEF] rounded-full mb-2 cursor-pointer transition-colors active:scale-95" 
                  title="Tap to resize snap point"
                />

                {/* Tab Switcher & Snap Actions */}
                <div className="w-full flex items-center justify-between gap-1">
                  {/* Tabs: Parameters vs Results */}
                  <div className="flex items-center gap-1 bg-[#0A0D14] p-1 rounded-xl border border-[#1E2538]">
                    <button
                      type="button"
                      onClick={() => {
                        triggerHaptic();
                        setMobileTab('left');
                      }}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer min-h-9 ${
                        mobileTab === 'left'
                          ? 'bg-blue-600 text-white shadow-md'
                          : 'text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      <Sliders className="w-3.5 h-3.5" />
                      <span>{shortLeftTitle}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        triggerHaptic();
                        setMobileTab('right');
                      }}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer min-h-9 ${
                        mobileTab === 'right'
                          ? 'bg-purple-600 text-white shadow-md'
                          : 'text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      <Activity className="w-3.5 h-3.5" />
                      <span>{shortRightTitle}</span>
                    </button>
                  </div>

                  {/* Right Actions: Snap indicator & Minimize */}
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        triggerHaptic();
                        setSnapIndex((prev) => (prev === 1 ? 2 : 1));
                      }}
                      className="px-2.5 py-1.5 rounded-xl bg-[#1C2234] hover:bg-[#252E46] text-blue-300 border border-blue-500/30 text-xs font-mono font-bold flex items-center gap-1 cursor-pointer min-h-9"
                      title="Toggle Snap Height"
                    >
                      <span>{snapIndex === 1 ? '55%' : '92%'}</span>
                      {snapIndex === 1 ? (
                        <ChevronUp className="w-3.5 h-3.5 text-blue-400" />
                      ) : (
                        <ChevronDown className="w-3.5 h-3.5 text-blue-400" />
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        triggerHaptic();
                        setSnapIndex(0);
                      }}
                      className="p-1.5 rounded-xl bg-[#1C2234] hover:bg-[#252E46] text-slate-400 hover:text-white border border-[#2B354F] cursor-pointer min-w-9 min-h-9 flex items-center justify-center"
                      title="Minimize Sheet to Pill Bar"
                      aria-label="Minimize Sheet"
                    >
                      <ChevronDown className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>

              {/* Scrollable Sheet Content - Shows Left or Right Panel */}
              <div className="flex-1 overflow-y-auto px-3.5 py-3 space-y-3 overscroll-contain pb-20">
                {renderPanelShell({
                  panel: mobileTab === 'left' ? leftPanel : rightPanel,
                  title: mobileTab === 'left' ? leftTitle : rightTitle,
                  accent: mobileTab === 'left' ? 'blue' : 'purple',
                  compactLabel: mobileTab === 'left' ? shortLeftTitle : shortRightTitle,
                  actionSlot: bottomMobileAction,
                  mobileOnly: true,
                  compactKey: mobileTab === 'left' ? 'left' : 'right'
                })}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
