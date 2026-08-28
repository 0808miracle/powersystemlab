import React, { useState, useRef, useEffect } from 'react';
import WhyButton from './WhyButton.jsx';

export default function TouchSlider({
  label,
  value,
  min = 0,
  max = 100,
  step = 1,
  unit = '',
  onChange,
  onInput,
  disabled = false,
  color = 'blue', // 'blue' | 'red' | 'emerald' | 'amber' | 'purple'
  subtitle = null,
  presets = null,
  valueFormatter = null,
  whyKey = null,
  hapticThresholds = null, // Array of numeric threshold boundaries e.g. [18.08, 48, 80, 160]
  hapticBase = null,       // Base rating (e.g. In = 16)
  hapticMultipliers = [1.13, 3, 5, 10] // Default multipliers to test against hapticBase
}) {
  const [isDragging, setIsDragging] = useState(false);
  const [localValue, setLocalValue] = useState(value);
  const trackRef = useRef(null);
  const onChangeRef = useRef(onChange);
  const onInputRef = useRef(onInput);
  const lastThresholdIndexRef = useRef(-1);

  useEffect(() => {
    onChangeRef.current = onChange;
  }, [onChange]);

  useEffect(() => {
    onInputRef.current = onInput;
  }, [onInput]);

  // Compute active thresholds for haptic vibration
  const activeThresholds = React.useMemo(() => {
    if (Array.isArray(hapticThresholds) && hapticThresholds.length > 0) {
      return [...hapticThresholds].sort((a, b) => a - b);
    }
    if (typeof hapticBase === 'number' && hapticBase > 0 && Array.isArray(hapticMultipliers)) {
      return hapticMultipliers.map((m) => Number((m * hapticBase).toFixed(1))).sort((a, b) => a - b);
    }
    return null;
  }, [hapticThresholds, hapticBase, hapticMultipliers]);

  // Calculate bracket index for a given value
  const getThresholdIndex = (val) => {
    if (!activeThresholds || activeThresholds.length === 0) return -1;
    let idx = 0;
    while (idx < activeThresholds.length && val >= activeThresholds[idx]) {
      idx++;
    }
    return idx;
  };

  // Sync external value when not dragging
  useEffect(() => {
    if (!isDragging) {
      setLocalValue(value);
      lastThresholdIndexRef.current = getThresholdIndex(value);
    }
  }, [value, isDragging]);

  const triggerThresholdHaptic = (val) => {
    if (!activeThresholds) return;
    const newIdx = getThresholdIndex(val);
    if (lastThresholdIndexRef.current !== -1 && lastThresholdIndexRef.current !== newIdx) {
      if (typeof navigator !== 'undefined' && navigator.vibrate) {
        try {
          navigator.vibrate(10);
        } catch {
          // ignore if vibration disabled/unsupported
        }
      }
    }
    lastThresholdIndexRef.current = newIdx;
  };

  const handleValueUpdate = (rawVal) => {
    const clamped = Math.min(max, Math.max(min, Number(rawVal)));
    const stepped = Math.round((clamped - min) / step) * step + min;
    const finalVal = Number(stepped.toFixed(step < 1 ? 2 : 0));
    setLocalValue(finalVal);
    triggerThresholdHaptic(finalVal);
    
    // Live immediate notification without debouncing delay
    onInputRef.current?.(finalVal);
    onChangeRef.current?.(finalVal);
  };

  const percentage = Math.min(100, Math.max(0, ((localValue - min) / (max - min)) * 100));

  const colorStyles = {
    blue: {
      track: 'bg-blue-500',
      thumb: 'border-[#5B8DEF] bg-[#5B8DEF] shadow-blue-500/50',
      bubble: 'bg-blue-600 text-white border-blue-400',
      badge: 'bg-blue-950/80 text-blue-300 border-blue-800/60'
    },
    red: {
      track: 'bg-red-500',
      thumb: 'border-red-500 bg-red-500 shadow-red-500/50',
      bubble: 'bg-red-600 text-white border-red-400',
      badge: 'bg-red-950/80 text-red-300 border-red-800/60'
    },
    emerald: {
      track: 'bg-emerald-500',
      thumb: 'border-emerald-500 bg-emerald-500 shadow-emerald-500/50',
      bubble: 'bg-emerald-600 text-white border-emerald-400',
      badge: 'bg-emerald-950/80 text-emerald-300 border-emerald-800/60'
    },
    amber: {
      track: 'bg-amber-500',
      thumb: 'border-amber-500 bg-amber-500 shadow-amber-500/50',
      bubble: 'bg-amber-600 text-white border-amber-400',
      badge: 'bg-amber-950/80 text-amber-300 border-amber-800/60'
    },
    purple: {
      track: 'bg-purple-500',
      thumb: 'border-purple-500 bg-purple-500 shadow-purple-500/50',
      bubble: 'bg-purple-600 text-white border-purple-400',
      badge: 'bg-purple-950/80 text-purple-300 border-purple-800/60'
    }
  }[color] || {
    track: 'bg-blue-500',
    thumb: 'border-[#5B8DEF] bg-[#5B8DEF] shadow-blue-500/50',
    bubble: 'bg-blue-600 text-white border-blue-400',
    badge: 'bg-blue-950/80 text-blue-300 border-blue-800/60'
  };

  const formattedDisplay = valueFormatter ? valueFormatter(localValue) : `${localValue} ${unit}`;

  return (
    <div className="space-y-2 select-none w-full">
      {/* Label and Current Value Badge */}
      <div className="flex items-center justify-between text-xs">
        <div className="flex flex-col">
          <div className="flex items-center gap-1.5">
            <span className="font-semibold text-slate-200 text-[13px]">{label}</span>
            {whyKey && <WhyButton topicKey={whyKey} />}
          </div>
          {subtitle && <span className="text-[11px] text-slate-400 leading-tight">{subtitle}</span>}
        </div>
        <span className={`font-mono font-bold text-xs px-2.5 py-0.5 rounded-lg border shadow-sm ${colorStyles.badge}`}>
          {formattedDisplay}
        </span>
      </div>

      {/* Slider Track and Thumb Container */}
      <div className="relative pt-6 pb-2 px-1">
        {/* Floating Value Bubble above thumb during drag / active */}
        {isDragging && (
          <div
            className="absolute -top-1 pointer-events-none transition-transform duration-75 z-30"
            style={{
              left: `calc(${percentage}% - 28px)`,
              transform: 'translateY(-100%)'
            }}
          >
            <div className={`px-2.5 py-1 rounded-xl font-mono text-xs font-black shadow-2xl border flex items-center justify-center whitespace-nowrap ${colorStyles.bubble}`}>
              {formattedDisplay}
              {/* Downward triangle arrow */}
              <div 
                className="absolute top-full left-1/2 -translate-x-1/2 w-0 h-0 border-x-4 border-x-transparent border-t-4 border-t-current"
                style={{ color: 'inherit' }}
              />
            </div>
          </div>
        )}

        {/* Interactive Track Area */}
        <div 
          ref={trackRef}
          className="relative w-full h-11 flex items-center cursor-pointer touch-none"
        >
          {/* Background Track (12px height) */}
          <div className="w-full h-3 bg-[#1A202F] rounded-full overflow-hidden border border-[#2B354F] relative shadow-inner">
            {/* Active Fill Track */}
            <div
              className={`h-full transition-all duration-75 rounded-full ${colorStyles.track}`}
              style={{ width: `${percentage}%` }}
            />
          </div>

          {/* Large 32px Thumb */}
          <div
            className={`absolute w-8 h-8 rounded-full border-2 bg-slate-900 shadow-xl flex items-center justify-center transition-transform active:scale-110 pointer-events-none z-20 ${
              isDragging ? 'ring-4 ring-white/30 scale-110' : ''
            }`}
            style={{
              left: `calc(${percentage}% - 16px)`
            }}
          >
            <div className={`w-3.5 h-3.5 rounded-full ${colorStyles.track} shadow-sm`} />
          </div>

          {/* Native Invisible Range Input for Full Accessibility & Touch Events */}
          <input
            type="range"
            min={min}
            max={max}
            step={step}
            value={localValue}
            disabled={disabled}
            onPointerDown={() => setIsDragging(true)}
            onPointerUp={() => {
              setIsDragging(false);
              onChangeRef.current?.(localValue);
            }}
            onTouchStart={() => setIsDragging(true)}
            onTouchEnd={() => {
              setIsDragging(false);
              onChangeRef.current?.(localValue);
            }}
            onInput={(e) => handleValueUpdate(e.target.value)}
            onChange={(e) => handleValueUpdate(e.target.value)}
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer disabled:cursor-not-allowed z-25 m-0"
            aria-label={label}
          />
        </div>
      </div>

      {/* Optional Preset Buttons with 48px Touch Targets for Mobile */}
      {presets && presets.length > 0 && (
        <div className="flex items-center gap-2 pt-1 overflow-x-auto pb-1 scrollbar-none">
          {presets.map((preset) => {
            const isSelected = localValue === preset.value;
            return (
              <button
                key={preset.label || preset.value}
                type="button"
                onClick={() => {
                  handleValueUpdate(preset.value);
                  onChangeRef.current?.(preset.value);
                }}
                className={`flex-1 py-2 px-3 rounded-xl text-xs font-mono font-semibold border transition-all cursor-pointer whitespace-nowrap min-h-[48px] flex items-center justify-center text-center active:scale-95 ${
                  isSelected
                    ? `${colorStyles.badge} font-bold shadow-md ring-2 ring-white/20`
                    : 'bg-[#12151E] text-slate-400 border-[#1E2538] hover:text-slate-200 hover:bg-[#181d2a]'
                }`}
              >
                {preset.label || `${preset.value}${unit}`}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
