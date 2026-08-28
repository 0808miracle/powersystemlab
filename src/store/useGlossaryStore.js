import { create } from 'zustand';
import GLOSSARY_DATA from '../data/glossary.json';

export const useGlossaryStore = create((set, get) => ({
  isOpen: false,
  activeTermKey: null,
  searchQuery: '',

  openGlossary: (termKey) => {
    // Attempt exact match or case-insensitive match
    let resolvedKey = termKey;
    if (termKey && !GLOSSARY_DATA[termKey]) {
      const found = Object.keys(GLOSSARY_DATA).find(
        (k) => k.toLowerCase() === termKey.toLowerCase()
      );
      if (found) resolvedKey = found;
    }
    set({ isOpen: true, activeTermKey: resolvedKey || 'In' });
  },

  closeGlossary: () => set({ isOpen: false, activeTermKey: null }),

  setSearchQuery: (query) => set({ searchQuery: query }),

  selectTerm: (termKey) => set({ activeTermKey: termKey })
}));
