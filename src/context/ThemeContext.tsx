import { createContext, useCallback, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';

// Keep STORAGE_KEY and the light/dark/system resolution in sync with the
// anti-FOUC bootstrap script in index.html, which must duplicate this logic
// because it runs before the bundle loads.
const STORAGE_KEY = 'tv-theme';

export type Theme = 'light' | 'dark' | 'system';

export interface ThemeContextValue {
  theme: Theme;
  /** `origin` (viewport px) anchors the circular reveal animation to the click point. */
  setTheme: (theme: Theme, origin?: { x: number; y: number }) => void;
}

export const ThemeContext = createContext<ThemeContextValue | null>(null);

function loadTheme(): Theme {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored === 'light' || stored === 'dark' || stored === 'system') {
      return stored;
    }
  } catch {
    // localStorage unavailable (private mode) — fall through.
  }
  return 'system';
}

function prefersDark(): boolean {
  try {
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  } catch {
    // matchMedia unavailable (old WebView, test env) — default to light.
    return false;
  }
}

/** Apply the effective theme to <html>: toggle the `dark` class and set color-scheme. */
function applyTheme(theme: Theme): void {
  const effective = theme === 'system' ? (prefersDark() ? 'dark' : 'light') : theme;
  document.documentElement.classList.toggle('dark', effective === 'dark');
  document.documentElement.style.colorScheme = effective;
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setThemeState] = useState<Theme>(loadTheme);

  const setTheme = useCallback((next: Theme, origin?: { x: number; y: number }) => {
    const apply = () => {
      setThemeState(next);
      try {
        localStorage.setItem(STORAGE_KEY, next);
      } catch {
        // Ignore quota / privacy-mode write errors.
      }
      // Apply synchronously so a View Transition captures the new theme.
      applyTheme(next);
    };

    let reduceMotion = false;
    try {
      reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    } catch {
      // matchMedia unavailable — treat as no motion preference.
    }
    const doc = document as Document & {
      startViewTransition?: (cb: () => void) => {
        finished?: Promise<void>;
        ready?: Promise<void>;
      };
    };

    // Circular reveal from the clicked control; falls back to an instant swap
    // when the API is unavailable or the user prefers reduced motion.
    if (origin && !reduceMotion && typeof doc.startViewTransition === 'function') {
      const root = document.documentElement;
      const radius = Math.hypot(
        Math.max(origin.x, window.innerWidth - origin.x),
        Math.max(origin.y, window.innerHeight - origin.y),
      );
      root.style.setProperty('--vt-x', `${origin.x}px`);
      root.style.setProperty('--vt-y', `${origin.y}px`);
      root.style.setProperty('--vt-r', `${radius}px`);
      const transition = doc.startViewTransition(apply);
      // A rapid re-click supersedes this transition; its promises then reject
      // with AbortError. Swallow them so they don't surface as console errors.
      transition?.finished?.catch(() => {});
      transition?.ready?.catch(() => {});
    } else {
      apply();
    }
  }, []);

  // Apply on mount and whenever the mode changes.
  useEffect(() => {
    applyTheme(theme);
  }, [theme]);

  // While in "system" mode, follow live OS theme changes.
  useEffect(() => {
    if (theme !== 'system') return;
    let media: MediaQueryList;
    try {
      media = window.matchMedia('(prefers-color-scheme: dark)');
    } catch {
      return; // matchMedia unavailable — no live OS updates to subscribe to.
    }
    const onChange = () => applyTheme('system');
    media.addEventListener('change', onChange);
    return () => media.removeEventListener('change', onChange);
  }, [theme]);

  const value = useMemo<ThemeContextValue>(() => ({ theme, setTheme }), [theme, setTheme]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}
