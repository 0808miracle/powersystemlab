import { create } from 'zustand';

export const usePerformanceStore = create((set, get) => {
  const savedLowData = typeof window !== 'undefined' ? localStorage.getItem('psl_low_data') : null;
  const initialLowData = savedLowData === 'true';

  return {
    lowDataMode: initialLowData,
    targetFps: initialLowData ? 15 : 60,
    toggleLowDataMode: () => {
      set((state) => {
        const nextState = !state.lowDataMode;
        if (typeof window !== 'undefined') {
          localStorage.setItem('psl_low_data', nextState ? 'true' : 'false');
        }
        return {
          lowDataMode: nextState,
          targetFps: nextState ? 15 : 60
        };
      });
    },
    setLowDataMode: (enabled) => {
      if (typeof window !== 'undefined') {
        localStorage.setItem('psl_low_data', enabled ? 'true' : 'false');
      }
      set({
        lowDataMode: enabled,
        targetFps: enabled ? 15 : 60
      });
    }
  };
});
