import { create } from 'zustand';
import { useLabStore } from './useLabStore.js';

export const useStandardStore = create((set, get) => ({
  standardRegion: 'IEC', // 'IEC' (50Hz / mm2) | 'IEEE' (60Hz / AWG)
  freqHz: 50,
  toggleStandardRegion: () => {
    const nextRegion = get().standardRegion === 'IEC' ? 'IEEE' : 'IEC';
    const nextFreq = nextRegion === 'IEEE' ? 60 : 50;
    set({ standardRegion: nextRegion, freqHz: nextFreq });
    if (typeof useLabStore.getState().setFreqHz === 'function') {
      useLabStore.getState().setFreqHz(nextFreq);
    }
  }
}));
