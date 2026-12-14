import { getRecentlyAdded } from '../api/tvmaze';
import { useAsync } from '../hooks/useAsync';
import { getYear } from '../utils/format';
import Loader from './Loader';
import ErrorMessage from './ErrorMessage';

export default function RecentlyAdded() {
  const { data, loading, error } = useAsync(() => getRecentlyAdded(10), []);

  return (
    <div className="rounded-xl border border-slate-700/60 bg-slate-900/60 p-4">
      <h2 className="mb-3 text-base font-bold text-slate-100">Нещодавно додані</h2>

      {loading && <Loader />}
      {error && <ErrorMessage message={error} />}

      {data && data.length > 0 && (
        <ul className="flex flex-col gap-3">
          {data.map((show) => (
            <li key={show.id} className="flex items-center gap-3">
              <div className="h-14 w-10 shrink-0 overflow-hidden rounded bg-slate-800">
                {show.image?.medium ? (
                  <img
                    src={show.image.medium}
                    alt=""
                    loading="lazy"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-slate-600">
                    🎬
                  </div>
                )}
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-slate-100" title={show.name}>
                  {show.name}
                </p>
                <p className="text-xs text-slate-400">
                  {getYear(show.premiered)} · {show.status}
                </p>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
