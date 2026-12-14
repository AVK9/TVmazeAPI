import { getRecentlyAdded } from '../api/tvmaze';
import { useAsync } from '../hooks/useAsync';
import { useShowDetails } from '../hooks/useShowDetails';
import { getYear } from '../utils/format';
import Loader from './Loader';
import ErrorMessage from './ErrorMessage';

export default function RecentlyAdded() {
  const { data, loading, error } = useAsync(() => getRecentlyAdded(10), []);
  const { openShow } = useShowDetails();

  return (
    <div className="rounded-xl border border-border bg-surface/60 p-4">
      <h2 className="mb-3 text-base font-bold text-fg">Нещодавно додані</h2>

      {loading && <Loader />}
      {error && <ErrorMessage message={error} />}

      {data && data.length > 0 && (
        <ul className="flex flex-col gap-3">
          {data.map((show) => (
            <li key={show.id}>
              <button
                type="button"
                onClick={() => openShow(show.id)}
                aria-label={`Детальніше: ${show.name}`}
                className="flex w-full items-center gap-3 rounded-lg text-left transition hover:bg-surface-muted focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                <div className="h-14 w-10 shrink-0 overflow-hidden rounded bg-surface-muted">
                  {show.image?.medium ? (
                    <img
                      src={show.image.medium}
                      alt=""
                      loading="lazy"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-fg-subtle">
                      🎬
                    </div>
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-fg" title={show.name}>
                    {show.name}
                  </p>
                  <p className="text-xs text-fg-muted">
                    {getYear(show.premiered)} · {show.status}
                  </p>
                </div>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
