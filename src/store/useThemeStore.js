import { create } from 'zustand';

const applyThemeToDocument = (theme) => {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  root.setAttribute('data-theme', theme);
  if (theme === 'dark') {
    root.classList.add('dark');
    root.classList.remove('light');
  } else {
    root.classList.remove('dark');
    root.classList.add('light');
  }
};

export const useThemeStore = create((set) => {
  const urlTheme =
    typeof window !== 'undefined'
      ? new URLSearchParams(window.location.search).get('theme')
      : null;
  const savedTheme = typeof window !== 'undefined' ? localStorage.getItem('psl_theme') : null;
  const initialTheme =
    urlTheme === 'light' || urlTheme === 'dark'
      ? urlTheme
      : savedTheme === 'light'
      ? 'light'
      : 'dark';

  applyThemeToDocument(initialTheme);

  return {
    theme: initialTheme,
    toggleTheme: () => {
      set((state) => {
        const nextTheme = state.theme === 'dark' ? 'light' : 'dark';
        if (typeof window !== 'undefined') {
          try {
            localStorage.setItem('psl_theme', nextTheme);
          } catch {}
        }
        applyThemeToDocument(nextTheme);
        return { theme: nextTheme };
      });
    },
    setTheme: (theme) => {
      const normalized = theme === 'light' ? 'light' : 'dark';
      if (typeof window !== 'undefined') {
        try {
          localStorage.setItem('psl_theme', normalized);
        } catch {}
      }
      applyThemeToDocument(normalized);
      set({ theme: normalized });
    }
  };
});
