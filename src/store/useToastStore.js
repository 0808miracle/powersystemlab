import { create } from 'zustand';

export const useToastStore = create((set) => ({
  toast: null,
  showToast: (message, type = 'success') => {
    const id = Date.now();
    set({ toast: { id, message, type } });
    setTimeout(() => {
      set((state) => (state.toast?.id === id ? { toast: null } : state));
    }, 4000);
  },
  hideToast: () => set({ toast: null })
}));
