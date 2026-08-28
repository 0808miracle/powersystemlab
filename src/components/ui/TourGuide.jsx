import React, { useState, useEffect } from 'react';
import { 
  Sliders, 
  Layers, 
  Activity, 
  ArrowRight, 
  ArrowLeft, 
  Check, 
  X, 
  Sparkles,
  Zap,
  Info
} from 'lucide-react';

const TOUR_STEPS = [
  {
    step: 1,
    title: '1. Set Protection Ratings',
    subtitle: 'Left Control Panel',
    icon: Sliders,
    color: 'from-blue-600 to-indigo-600',
    description: 'Configure your Fuse Type (gG, aM, aR), DIN body size (NH000 to NH2), rated current (In), and system voltage. Adjust prospective fault current (Ik) and tap "INJECT FAULT".',
    positionClasses: 'top-16 left-4 md:left-6 max-w-sm'
  },
  {
    step: 2,
    title: '2. Watch Dynamic SLD',
    subtitle: 'Center Physics Canvas',
    icon: Layers,
    color: 'from-amber-600 to-rose-600',
    description: 'Observe real-time power flow in the Single-Line Diagram, heat accumulation on the fuse link, sand silica quenching, and arc extinction dynamics during short-circuit interruption.',
    positionClasses: 'top-1/3 left-1/2 -translate-x-1/2 max-w-sm'
  },
  {
    step: 3,
    title: '3. Inspect TCC & Waveforms',
    subtitle: 'Right Telemetry Panel',
    icon: Activity,
    color: 'from-purple-600 to-pink-600',
    description: 'Analyze log-log Time-Current Characteristic (TCC) curves with your live operating point, view 50Hz oscilloscope transient waveforms, and check I²t energy let-through.',
    positionClasses: 'top-16 right-4 md:right-6 max-w-sm'
  }
];

export default function TourGuide({ isFuseLab, forceOpen, onCloseTour }) {
  const [isOpen, setIsOpen] = useState(false);
  const [currentStepIndex, setCurrentStepIndex] = useState(0);

  useEffect(() => {
    if (forceOpen) {
      setIsOpen(true);
      setCurrentStepIndex(0);
      return;
    }

    if (isFuseLab) {
      const tourCompleted = localStorage.getItem('fuse_lab_tour_completed');
      if (!tourCompleted) {
        // Small delay to let canvas render smoothly before showing tour
        const timer = setTimeout(() => {
          setIsOpen(true);
        }, 600);
        return () => clearTimeout(timer);
      }
    }
  }, [isFuseLab, forceOpen]);

  const handleComplete = () => {
    localStorage.setItem('fuse_lab_tour_completed', 'true');
    setIsOpen(false);
    if (onCloseTour) onCloseTour();
  };

  const handleNext = () => {
    if (currentStepIndex < TOUR_STEPS.length - 1) {
      setCurrentStepIndex(prev => prev + 1);
    } else {
      handleComplete();
    }
  };

  const handlePrev = () => {
    if (currentStepIndex > 0) {
      setCurrentStepIndex(prev => prev - 1);
    }
  };

  if (!isOpen) return null;

  const currentStep = TOUR_STEPS[currentStepIndex];
  const StepIcon = currentStep.icon;

  return (
    <div className="fixed inset-0 z-50 pointer-events-auto flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200">
      {/* Tour Card */}
      <div 
        className="w-full max-w-md bg-[#12151E] border border-[#2B354F] rounded-3xl shadow-2xl p-5 sm:p-6 space-y-4 text-left animate-in zoom-in-95 duration-150 relative overflow-hidden"
      >
        {/* Top Gradient Banner */}
        <div className={`h-1.5 w-full bg-gradient-to-r ${currentStep.color} absolute top-0 left-0`} />

        {/* Step Indicator & Skip Button */}
        <div className="flex items-center justify-between pt-1">
          <div className="flex items-center gap-1.5">
            {TOUR_STEPS.map((s, idx) => (
              <button
                key={s.step}
                type="button"
                onClick={() => setCurrentStepIndex(idx)}
                className={`h-2 rounded-full transition-all cursor-pointer ${
                  idx === currentStepIndex 
                    ? 'w-6 bg-[#5B8DEF]' 
                    : idx < currentStepIndex 
                    ? 'w-2 bg-slate-500' 
                    : 'w-2 bg-[#1E2538]'
                }`}
                title={`Step ${s.step}`}
              />
            ))}
            <span className="text-[11px] font-mono font-bold text-slate-400 ml-1.5">
              Step {currentStep.step} of 3
            </span>
          </div>

          <button
            type="button"
            onClick={handleComplete}
            className="text-xs font-semibold text-slate-400 hover:text-slate-200 px-2 py-1 rounded-lg hover:bg-[#1E2538] transition-colors cursor-pointer"
          >
            Skip Tour
          </button>
        </div>

        {/* Step Header */}
        <div className="flex items-start gap-3 pt-1">
          <div className={`w-10 h-10 rounded-2xl bg-gradient-to-br ${currentStep.color} flex items-center justify-center shadow-lg text-white shrink-0`}>
            <StepIcon className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] font-bold font-mono uppercase tracking-wider text-[#5B8DEF]">
              {currentStep.subtitle}
            </span>
            <h3 className="text-base sm:text-lg font-bold text-slate-100 leading-snug">
              {currentStep.title}
            </h3>
          </div>
        </div>

        {/* Step Content */}
        <p className="text-xs sm:text-sm text-slate-300 leading-relaxed bg-[#0a0d14] p-3.5 rounded-2xl border border-[#1E2538]">
          {currentStep.description}
        </p>

        {/* Navigation Actions */}
        <div className="flex items-center justify-between pt-2 border-t border-[#1E2538]">
          <button
            type="button"
            onClick={handlePrev}
            disabled={currentStepIndex === 0}
            className={`flex items-center gap-1 px-3 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
              currentStepIndex === 0
                ? 'opacity-0 pointer-events-none'
                : 'bg-[#1E2538] text-slate-300 hover:text-white hover:bg-[#2B354F]'
            }`}
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back</span>
          </button>

          <button
            type="button"
            onClick={handleNext}
            className="flex items-center gap-1.5 px-4 py-2 bg-gradient-to-r from-[#5B8DEF] to-blue-600 hover:from-blue-500 hover:to-blue-600 text-white text-xs font-bold rounded-xl shadow-lg shadow-blue-950/50 transition-all cursor-pointer active:scale-95"
          >
            <span>{currentStepIndex === TOUR_STEPS.length - 1 ? 'Got it! Start Lab' : 'Next Step'}</span>
            {currentStepIndex === TOUR_STEPS.length - 1 ? (
              <Check className="w-3.5 h-3.5" />
            ) : (
              <ArrowRight className="w-3.5 h-3.5" />
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
