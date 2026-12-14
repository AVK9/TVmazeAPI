import { useEffect, useMemo, useState } from 'react';
import { getShows } from './api/tvmaze';
import { useAsync } from './hooks/useAsync';
import { useFavorites } from './hooks/useFavorites';
import { FavoritesProvider } from './context/FavoritesContext';
import { ThemeProvider } from './context/ThemeContext';
import { ShowDetailsProvider } from './context/ShowDetailsContext';
import type { Show } from './types/tvmaze';
import ShowSection from './components/ShowSection';
import Sidebar from './components/Sidebar';
import Loader from './components/Loader';
import ErrorMessage from './components/ErrorMessage';
import SearchBar, { type SearchMode } from './components/SearchBar';
import SearchResults from './components/SearchResults';
import ThemeToggle from './components/ThemeToggle';

const MAX_GENRE_GROUPS = 4;

/** Pick the most common genres across the catalog. */
function topGenres(shows: Show[], limit: number): string[] {
  const counts = new Map<string, number>();
  for (const show of shows) {
    for (const genre of show.genres) {
      counts.set(genre, (counts.get(genre) ?? 0) + 1);
    }
  }
  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit)
    .map(([genre]) => genre);
}

function Catalog() {
  const { data: shows, loading, error } = useAsync(() => getShows(0), []);
  const { favorites } = useFavorites();

  const [mode, setMode] = useState<SearchMode>('name');
  const [input, setInput] = useState('');
  const [query, setQuery] = useState('');

  // Debounce the typed input into the committed query (~400 ms).
  // An empty field restores the catalog immediately, with no debounce wait.
  useEffect(() => {
    const trimmed = input.trim();
    if (!trimmed) {
      setQuery('');
      return;
    }
    const id = setTimeout(() => setQuery(trimmed), 400);
    return () => clearTimeout(id);
  }, [input]);

  const popular = useMemo(
    () => (shows ? [...shows].sort((a, b) => b.weight - a.weight) : []),
    [shows],
  );

  const fresh = useMemo(
    () =>
      shows
        ? shows
            .filter((s) => s.premiered)
            .sort((a, b) => (b.premiered ?? '').localeCompare(a.premiered ?? ''))
        : [],
    [shows],
  );

  const genreGroups = useMemo(() => {
    if (!shows) return [];
    return topGenres(shows, MAX_GENRE_GROUPS).map((genre) => ({
      genre,
      shows: shows.filter((s) => s.genres.includes(genre)),
    }));
  }, [shows]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
      <header className="mb-6 flex items-center justify-between gap-4">
        <h1 className="text-2xl font-black tracking-tight text-fg sm:text-3xl">
          TVmaze <span className="text-accent">Каталог серіалів</span>
        </h1>
        <ThemeToggle />
      </header>

      <div className="mb-8">
        <SearchBar
          value={input}
          onChange={setInput}
          mode={mode}
          onModeChange={setMode}
          onSubmit={() => setQuery(input.trim())}
        />
      </div>

      <div className="flex flex-col gap-8 lg:flex-row">
        <main className="min-w-0 flex-1">
          {query ? (
            <SearchResults query={query} mode={mode} />
          ) : (
            <>
              {loading && <Loader label="Завантаження серіалів…" />}
              {error && <ErrorMessage message={error} />}

              {shows && (
                <>
                  {favorites.length > 0 && (
                    <ShowSection title="Улюблені" shows={favorites} />
                  )}
                  <ShowSection title="Популярні" shows={popular} />
                  <ShowSection title="Свіжі новинки" shows={fresh} />
                  {genreGroups.map(({ genre, shows: groupShows }) => (
                    <ShowSection key={genre} title={genre} shows={groupShows} />
                  ))}
                </>
              )}
            </>
          )}
        </main>

        <Sidebar />
      </div>
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <FavoritesProvider>
        <ShowDetailsProvider>
          <Catalog />
        </ShowDetailsProvider>
      </FavoritesProvider>
    </ThemeProvider>
  );
}
