import { create } from 'zustand';

const AUDIO_MUTE_STORAGE_KEY = 'psl_audio_muted_v1';

function getInitialMuteState() {
  if (typeof window === 'undefined') return false;
  try {
    const val = localStorage.getItem(AUDIO_MUTE_STORAGE_KEY);
    return val === 'true';
  } catch (e) {
    return false;
  }
}

export const useAudioStore = create((set) => ({
  isMuted: getInitialMuteState(),
  toggleMute: () => set((state) => {
    const next = !state.isMuted;
    try {
      localStorage.setItem(AUDIO_MUTE_STORAGE_KEY, String(next));
    } catch (e) {}
    return { isMuted: next };
  }),
  setMuted: (muted) => set(() => {
    const next = Boolean(muted);
    try {
      localStorage.setItem(AUDIO_MUTE_STORAGE_KEY, String(next));
    } catch (e) {}
    return { isMuted: next };
  })
}));
