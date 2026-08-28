import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Check, X, ChevronDown } from 'lucide-react';

export default function ActionSheet({
  isOpen,
  onClose,
  title,
  subtitle,
  options = [], // [{ value, label, subtext, icon: LucideIcon, badge }]
  selectedValue,
  onSelect
}) {
  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/75 backdrop-blur-md z-50 transition-opacity"
          />

          {/* Action Sheet Modal */}
          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', damping: 28, stiffness: 320 }}
            className="fixed bottom-0 left-0 right-0 z-50 bg-[#121622] border-t border-[#232B40] rounded-t-3xl shadow-2xl p-4 pb-8 max-h-[85vh] flex flex-col"
          >
            {/* Header & Drag Indicator */}
            <div className="flex flex-col items-center mb-3">
              <div className="w-12 h-1.5 bg-slate-600 rounded-full mb-3" />
              <div className="flex items-center justify-between w-full px-1">
                <div>
                  <h3 className="text-base font-bold text-slate-100">{title}</h3>
                  {subtitle && <p className="text-xs text-slate-400 mt-0.5">{subtitle}</p>}
                </div>
                <button
                  type="button"
                  onClick={onClose}
                  className="p-2 rounded-xl bg-[#1C2234] text-slate-400 hover:text-white border border-[#2B354F] cursor-pointer min-w-[44px] min-h-[44px] flex items-center justify-center"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Scrollable Option List */}
            <div className="overflow-y-auto space-y-2 py-1 flex-1">
              {options.map((opt) => {
                const isSelected = selectedValue === opt.value;
                const IconComponent = opt.icon;

                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => {
                      onSelect?.(opt.value);
                      onClose?.();
                    }}
                    className={`w-full min-h-[52px] p-3.5 rounded-2xl border text-left flex items-center justify-between transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-blue-600/20 border-blue-500/80 text-blue-100 ring-1 ring-blue-500/50 shadow-lg'
                        : 'bg-[#181D2D] border-[#22293C] text-slate-300 hover:bg-[#1E253A]'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      {IconComponent && (
                        <div className={`w-8 h-8 rounded-xl flex items-center justify-center ${
                          isSelected ? 'bg-blue-500/30 text-blue-300' : 'bg-slate-800 text-slate-400'
                        }`}>
                          <IconComponent className="w-4 h-4" />
                        </div>
                      )}
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-sm text-slate-100">{opt.label}</span>
                          {opt.badge && (
                            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#0B0D14] border border-white/10 text-slate-300 font-bold">
                              {opt.badge}
                            </span>
                          )}
                        </div>
                        {opt.subtext && (
                          <p className="text-xs text-slate-400 mt-0.5">{opt.subtext}</p>
                        )}
                      </div>
                    </div>

                    {isSelected && (
                      <div className="w-6 h-6 rounded-full bg-blue-500 text-white flex items-center justify-center shrink-0">
                        <Check className="w-3.5 h-3.5 stroke-[3]" />
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

// Helper trigger button for mobile action sheet
export function ActionSheetTrigger({
  label,
  valueDisplay,
  sublabel,
  onClick,
  icon: Icon,
  className = ''
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`w-full min-h-[48px] px-3.5 py-2.5 rounded-xl bg-[#12151E] border border-[#1E2538] hover:border-slate-600 text-left flex items-center justify-between transition-all cursor-pointer ${className}`}
    >
      <div className="flex items-center gap-2.5">
        {Icon && <Icon className="w-4 h-4 text-blue-400" />}
        <div className="flex flex-col">
          <span className="text-[11px] text-slate-400 font-medium">{label}</span>
          <span className="text-xs sm:text-sm font-bold text-slate-100 font-mono">{valueDisplay}</span>
        </div>
      </div>
      <ChevronDown className="w-4 h-4 text-slate-400" />
    </button>
  );
}
