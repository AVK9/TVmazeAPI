import { useState } from 'react';
import type { Show } from '../types/tvmaze';
import FavoriteButton from './FavoriteButton';
import {
  formatRating,
  formatRuntime,
  getChannel,
  getYear,
  stripHtml,
} from '../utils/format';

function Poster({ src, alt }: { src?: string; alt: string }) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div className="flex h-full w-full flex-col items-center justify-center bg-slate-800 text-slate-500">
        <span className="text-4xl">🎬</span>
        <span className="mt-1 px-2 text-center text-xs">Немає постера</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      onError={() => setFailed(true)}
      className="h-full w-full object-cover"
    />
  );
}

export default function ShowCard({ show }: { show: Show }) {
  const summary = stripHtml(show.summary);
  const running = show.status === 'Running';

  return (
    <article className="flex flex-col overflow-hidden rounded-xl border border-slate-700/60 bg-slate-900/60 shadow-sm transition hover:border-slate-600 hover:shadow-lg">
      <div className="relative aspect-[2/3] w-full bg-slate-800">
        <Poster src={show.image?.medium} alt={`Постер: ${show.name}`} />
        <FavoriteButton show={show} />
      </div>

      <div className="flex flex-1 flex-col gap-2 p-3">
        <h3 className="line-clamp-2 text-sm font-semibold text-slate-100" title={show.name}>
          {show.name}
        </h3>

        <div className="flex items-center gap-2 text-xs text-amber-300">
          <span>{formatRating(show.rating.average, show.weight)}</span>
        </div>

        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-400">
          <span>{getYear(show.premiered)}</span>
          <span>·</span>
          <span
            className={`rounded px-1.5 py-0.5 text-[10px] font-medium ${
              running ? 'bg-emerald-500/20 text-emerald-300' : 'bg-slate-600/40 text-slate-300'
            }`}
          >
            {show.status}
          </span>
        </div>

        {show.genres.length > 0 && (
          <div className="flex flex-wrap gap-1">
            {show.genres.map((g) => (
              <span
                key={g}
                className="rounded bg-sky-500/15 px-1.5 py-0.5 text-[10px] text-sky-300"
              >
                {g}
              </span>
            ))}
          </div>
        )}

        <dl className="grid grid-cols-[auto_1fr] gap-x-2 gap-y-0.5 text-[11px] text-slate-400">
          <dt className="text-slate-500">Мова</dt>
          <dd>{show.language ?? '—'}</dd>
          <dt className="text-slate-500">Канал</dt>
          <dd className="truncate" title={getChannel(show)}>
            {getChannel(show)}
          </dd>
          <dt className="text-slate-500">Серія</dt>
          <dd>{formatRuntime(show.runtime, show.averageRuntime)}</dd>
        </dl>

        {summary ? (
          <p className="line-clamp-3 text-xs leading-relaxed text-slate-400">{summary}</p>
        ) : (
          <p className="text-xs italic text-slate-600">Опис відсутній.</p>
        )}
      </div>
    </article>
  );
}
