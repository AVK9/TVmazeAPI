import { getScheduleToday } from '../api/tvmaze';
import { useAsync } from '../hooks/useAsync';
import Loader from './Loader';
import ErrorMessage from './ErrorMessage';

export default function ScheduleToday() {
  const { data, loading, error } = useAsync(() => getScheduleToday('US'), []);

  return (
    <div className="rounded-xl border border-slate-700/60 bg-slate-900/60 p-4">
      <h2 className="mb-3 text-base font-bold text-slate-100">Розклад на сьогодні</h2>

      {loading && <Loader />}
      {error && <ErrorMessage message={error} />}

      {data && data.length === 0 && (
        <p className="text-sm text-slate-500">На сьогодні ефірів не знайдено.</p>
      )}

      {data && data.length > 0 && (
        <ul className="flex max-h-[28rem] flex-col gap-3 overflow-y-auto pr-1">
          {data.slice(0, 20).map((item) => (
            <li key={item.id} className="flex items-center gap-3">
              <div className="h-14 w-10 shrink-0 overflow-hidden rounded bg-slate-800">
                {item.show.image?.medium ? (
                  <img
                    src={item.show.image.medium}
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
                <p className="truncate text-sm font-medium text-slate-100" title={item.show.name}>
                  {item.show.name}
                </p>
                <p className="text-xs text-slate-400">
                  {item.airtime || '—'}
                  {item.season != null && item.number != null && (
                    <span className="ml-1 text-slate-500">
                      S{item.season}E{item.number}
                    </span>
                  )}
                </p>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
