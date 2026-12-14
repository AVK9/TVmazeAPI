import { searchShowsByName, searchShowsByActor } from '../api/tvmaze';
import { useAsync } from '../hooks/useAsync';
import type { SearchMode } from './SearchBar';
import ShowSection from './ShowSection';
import Loader from './Loader';
import ErrorMessage from './ErrorMessage';

interface SearchResultsProps {
  query: string;
  mode: SearchMode;
}

export default function SearchResults({ query, mode }: SearchResultsProps) {
  const { data, loading, error } = useAsync(
    () => (mode === 'actor' ? searchShowsByActor(query) : searchShowsByName(query)),
    [query, mode],
  );

  return (
    <>
      {loading && <Loader label="Пошук…" />}
      {error && <ErrorMessage message={error} />}
      {data && (
        <ShowSection
          key={`${mode}:${query}`}
          title="Результати пошуку"
          shows={data}
          emptyMessage={`За запитом "${query}" нічого не знайдено`}
        />
      )}
    </>
  );
}
