'use client';

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useSyncExternalStore,
} from 'react';
import { flushSync } from 'react-dom';

export type ThemePreference = 'dark' | 'light' | 'system';
export type ResolvedTheme = 'dark' | 'light';

const STORAGE_KEY = 'se-theme-mode';
const THEME_EVENT = 'se-theme-change';

interface ThemeContextValue {
  preference: ThemePreference;
  resolvedTheme: ResolvedTheme;
  setTheme: (next: ThemePreference, origin?: { x: number; y: number } | null) => void;
  toggleTheme: (origin?: { x: number; y: number } | null) => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

function readPreference(): ThemePreference {
  if (typeof window === 'undefined') return 'dark';
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === 'dark' || raw === 'light' || raw === 'system') {
      return raw;
    }
  } catch {
    // Ignore storage errors
  }
  return 'dark';
}

function resolveSystemTheme(): ResolvedTheme {
  if (typeof window === 'undefined') return 'dark';
  return window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
}

function resolvePreference(pref: ThemePreference): ResolvedTheme {
  return pref === 'system' ? resolveSystemTheme() : pref;
}

function subscribeThemeStore(callback: () => void): () => void {
  if (typeof window === 'undefined') return () => {};
  const mq = window.matchMedia('(prefers-color-scheme: light)');
  window.addEventListener(THEME_EVENT, callback);
  window.addEventListener('storage', callback);
  mq.addEventListener('change', callback);
  return () => {
    window.removeEventListener(THEME_EVENT, callback);
    window.removeEventListener('storage', callback);
    mq.removeEventListener('change', callback);
  };
}

function getPreferenceSnapshot(): ThemePreference {
  return readPreference();
}

function getResolvedSnapshot(): ResolvedTheme {
  return resolvePreference(readPreference());
}

function applyThemeToDocument(resolved: ResolvedTheme) {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  root.setAttribute('data-theme', resolved);
  root.classList.toggle('dark', resolved === 'dark');
  root.classList.toggle('light', resolved === 'light');
  root.style.colorScheme = resolved;
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const preference = useSyncExternalStore<ThemePreference>(
    subscribeThemeStore,
    getPreferenceSnapshot,
    () => 'dark'
  );
  const resolvedTheme = useSyncExternalStore<ResolvedTheme>(
    subscribeThemeStore,
    getResolvedSnapshot,
    () => 'dark'
  );

  // Keep DOM attributes synchronized whenever resolvedTheme changes
  useEffect(() => {
    applyThemeToDocument(resolvedTheme);
  }, [resolvedTheme]);

  const commitTheme = useCallback((nextPref: ThemePreference) => {
    const nextResolved = resolvePreference(nextPref);
    try {
      window.localStorage.setItem(STORAGE_KEY, nextPref);
    } catch {
      // Ignore storage errors
    }
    applyThemeToDocument(nextResolved);
    window.dispatchEvent(new Event(THEME_EVENT));
  }, []);

  const setTheme = useCallback(
    (nextPref: ThemePreference, origin?: { x: number; y: number } | null) => {
      const nextResolved = resolvePreference(nextPref);
      const reducedMotion =
        typeof window !== 'undefined' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      const docWithTransition = document as Document & {
        startViewTransition?: (cb: () => void) => {
          ready: Promise<void>;
          finished: Promise<void>;
        };
      };

      if (
        typeof document === 'undefined' ||
        !docWithTransition.startViewTransition ||
        reducedMotion ||
        nextResolved === resolvedTheme
      ) {
        commitTheme(nextPref);
        return;
      }

      const x = origin?.x ?? window.innerWidth - 96;
      const y = origin?.y ?? 36;
      const endRadius = Math.hypot(
        Math.max(x, window.innerWidth - x),
        Math.max(y, window.innerHeight - y)
      );

      const root = document.documentElement;
      root.classList.add('theme-transitioning');

      const transition = docWithTransition.startViewTransition(() => {
        flushSync(() => {
          commitTheme(nextPref);
        });
      });

      transition.ready
        .then(() => {
          document.documentElement.animate(
            {
              clipPath: [
                `circle(0px at ${x}px ${y}px)`,
                `circle(${endRadius}px at ${x}px ${y}px)`,
              ],
            },
            {
              duration: 540,
              easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
              pseudoElement: '::view-transition-new(root)',
            }
          );
        })
        .catch(() => {})
        .finally(() => {
          transition.finished
            .catch(() => {})
            .finally(() => {
              root.classList.remove('theme-transitioning');
            });
        });
    },
    [commitTheme, resolvedTheme]
  );

  const toggleTheme = useCallback(
    (origin?: { x: number; y: number } | null) => {
      setTheme(resolvedTheme === 'dark' ? 'light' : 'dark', origin);
    },
    [resolvedTheme, setTheme]
  );

  return (
    <ThemeContext.Provider value={{ preference, resolvedTheme, setTheme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    return {
      preference: 'dark',
      resolvedTheme: 'dark',
      setTheme: () => {},
      toggleTheme: () => {},
    };
  }
  return ctx;
}
