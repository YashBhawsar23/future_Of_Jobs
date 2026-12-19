import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type {
  BookmarkItem,
  ExplanationLevel,
  ResolvedTheme,
  ThemePreference,
} from '@/types';

function resolveThemeValue(pref: ThemePreference): ResolvedTheme {
  if (pref === 'light' || pref === 'dark') return pref;
  if (typeof window !== 'undefined' && window.matchMedia) {
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }
  return 'light';
}

export function applyThemeToDocument(pref: ThemePreference): ResolvedTheme {
  const resolved = resolveThemeValue(pref);
  if (typeof document !== 'undefined') {
    document.documentElement.dataset.theme = resolved;
    document.documentElement.style.colorScheme = resolved;
  }
  if (typeof localStorage !== 'undefined') {
    if (pref === 'system') {
      localStorage.removeItem('fw2032_theme');
    } else {
      localStorage.setItem('fw2032_theme', pref);
    }
  }
  return resolved;
}

interface PreferencesState {
  theme: ThemePreference;
  resolvedTheme: ResolvedTheme;
  explanationLevel: ExplanationLevel;
  bookmarks: BookmarkItem[];
  setTheme: (theme: ThemePreference) => void;
  toggleTheme: () => void;
  setExplanationLevel: (level: ExplanationLevel) => void;
  toggleBookmark: (item: Omit<BookmarkItem, 'savedAt'>) => void;
  removeBookmark: (id: string) => void;
  clearBookmarks: () => void;
}

export const usePreferencesStore = create<PreferencesState>()(
  persist(
    (set, get) => ({
      theme: 'system',
      resolvedTheme: resolveThemeValue('system'),
      explanationLevel: 'simplified',
      bookmarks: [],
      setTheme: (theme) => {
        const resolvedTheme = applyThemeToDocument(theme);
        set({ theme, resolvedTheme });
      },
      toggleTheme: () => {
        const next: ThemePreference = get().resolvedTheme === 'dark' ? 'light' : 'dark';
        const resolvedTheme = applyThemeToDocument(next);
        set({ theme: next, resolvedTheme });
      },
      setExplanationLevel: (explanationLevel) => set({ explanationLevel }),
      toggleBookmark: (item) =>
        set((state) => {
          const exists = state.bookmarks.some((b) => b.id === item.id);
          if (exists) {
            return { bookmarks: state.bookmarks.filter((b) => b.id !== item.id) };
          }
          return {
            bookmarks: [{ ...item, savedAt: new Date().toISOString() }, ...state.bookmarks],
          };
        }),
      removeBookmark: (id) =>
        set((state) => ({ bookmarks: state.bookmarks.filter((b) => b.id !== id) })),
      clearBookmarks: () => set({ bookmarks: [] }),
    }),
    {
      name: 'fw2032_preferences',
      partialize: (state) => ({
        theme: state.theme,
        explanationLevel: state.explanationLevel,
        bookmarks: state.bookmarks,
      }),
      onRehydrateStorage: () => (state) => {
        if (state) {
          state.resolvedTheme = applyThemeToDocument(state.theme);
        }
      },
    },
  ),
);
