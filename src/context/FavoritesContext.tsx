import { createContext, useCallback, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import type { Show } from '../types/tvmaze';

const STORAGE_KEY = 'tvmaze:favorites';

export interface FavoritesContextValue {
  favorites: Show[];
  isFavorite: (id: number) => boolean;
  toggleFavorite: (show: Show) => void;
}

export const FavoritesContext = createContext<FavoritesContextValue | null>(null);

/** Guard against malformed/legacy stored items that would crash ShowCard render. */
function isValidShow(x: unknown): x is Show {
  const s = x as Partial<Show> | null;
  return (
    !!s &&
    typeof s.id === 'number' &&
    typeof s.name === 'string' &&
    Array.isArray(s.genres) &&
    typeof s.rating === 'object' &&
    s.rating !== null
  );
}

function loadFromStorage(): Show[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter(isValidShow) : [];
  } catch {
    return [];
  }
}

export function FavoritesProvider({ children }: { children: ReactNode }) {
  // Store full show objects so the "Улюблені" group renders without refetching.
  const [favorites, setFavorites] = useState<Show[]>(loadFromStorage);

  // Persist on every change so favorites survive a page reload.
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(favorites));
    } catch {
      // Ignore quota / privacy-mode write errors.
    }
  }, [favorites]);

  const isFavorite = useCallback(
    (id: number) => favorites.some((s) => s.id === id),
    [favorites],
  );

  const toggleFavorite = useCallback((show: Show) => {
    setFavorites((prev) =>
      prev.some((s) => s.id === show.id)
        ? prev.filter((s) => s.id !== show.id)
        : [show, ...prev],
    );
  }, []);

  const value = useMemo<FavoritesContextValue>(
    () => ({ favorites, isFavorite, toggleFavorite }),
    [favorites, isFavorite, toggleFavorite],
  );

  return <FavoritesContext.Provider value={value}>{children}</FavoritesContext.Provider>;
}
