import { getScheduleToday } from '../api/tvmaze';
import { useAsync } from '../hooks/useAsync';
import { useShowDetails } from '../hooks/useShowDetails';
import Loader from './Loader';
import ErrorMessage from './ErrorMessage';

export default function ScheduleToday() {
  const { data, loading, error } = useAsync(() => getScheduleToday('US'), []);
  const { openShow } = useShowDetails();

  return (
    <div className="rounded-xl border border-border bg-surface/60 p-4">
      <h2 className="mb-3 text-base font-bold text-fg">Розклад на сьогодні</h2>

      {loading && <Loader />}
      {error && <ErrorMessage message={error} />}

      {data && data.length === 0 && (
        <p className="text-sm text-fg-subtle">На сьогодні ефірів не знайдено.</p>
      )}

      {data && data.length > 0 && (
        <ul className="flex max-h-[28rem] flex-col gap-3 overflow-y-auto pr-1">
          {data.slice(0, 20).map((item) => (
            <li key={item.id}>
              <button
                type="button"
                onClick={() => openShow(item.show.id)}
                aria-label={`Детальніше: ${item.show.name}`}
                className="flex w-full items-center gap-3 rounded-lg text-left transition hover:bg-surface-muted focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                <div className="h-14 w-10 shrink-0 overflow-hidden rounded bg-surface-muted">
                  {item.show.image?.medium ? (
                    <img
                      src={item.show.image.medium}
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
                  <p className="truncate text-sm font-medium text-fg" title={item.show.name}>
                    {item.show.name}
                  </p>
                  <p className="text-xs text-fg-muted">
                    {item.airtime || '—'}
                    {item.season != null && item.number != null && (
                      <span className="ml-1 text-fg-subtle">
                        S{item.season}E{item.number}
                      </span>
                    )}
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
