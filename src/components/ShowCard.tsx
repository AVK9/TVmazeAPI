import { useState } from 'react';
import type { Show } from '../types/tvmaze';
import FavoriteButton from './FavoriteButton';
import { useShowDetails } from '../hooks/useShowDetails';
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
      <div className="flex h-full w-full flex-col items-center justify-center bg-surface-muted text-fg-subtle">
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
  const { openShow } = useShowDetails();

  return (
    <article className="relative flex flex-col overflow-hidden rounded-xl border border-border bg-surface/60 shadow-sm transition hover:border-border-strong hover:shadow-lg focus-within:border-border-strong focus-within:ring-2 focus-within:ring-accent">
      <div className="relative aspect-[2/3] w-full bg-surface-muted">
        <Poster src={show.image?.medium} alt={`Постер: ${show.name}`} />
        <FavoriteButton show={show} />
      </div>

      <div className="flex flex-1 flex-col gap-2 p-3">
        <h3 className="line-clamp-2 text-sm font-semibold text-fg" title={show.name}>
          {show.name}
        </h3>

        <div className="flex items-center gap-2 text-xs text-rating">
          <span>{formatRating(show.rating.average, show.weight)}</span>
        </div>

        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-fg-muted">
          <span>{getYear(show.premiered)}</span>
          <span>·</span>
          <span
            className={`rounded px-1.5 py-0.5 text-[10px] font-medium ${
              running ? 'bg-success/20 text-success' : 'bg-surface-muted text-fg-muted'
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
                className="rounded bg-accent/15 px-1.5 py-0.5 text-[10px] text-accent"
              >
                {g}
              </span>
            ))}
          </div>
        )}

        <dl className="grid grid-cols-[auto_1fr] gap-x-2 gap-y-0.5 text-[11px] text-fg-muted">
          <dt className="text-fg-subtle">Мова</dt>
          <dd>{show.language ?? '—'}</dd>
          <dt className="text-fg-subtle">Канал</dt>
          <dd className="truncate" title={getChannel(show)}>
            {getChannel(show)}
          </dd>
          <dt className="text-fg-subtle">Серія</dt>
          <dd>{formatRuntime(show.runtime, show.averageRuntime)}</dd>
        </dl>

        {summary ? (
          <p className="line-clamp-3 text-xs leading-relaxed text-fg-muted">{summary}</p>
        ) : (
          <p className="text-xs italic text-fg-subtle">Опис відсутній.</p>
        )}
      </div>

      {/* Full-card trigger. A real <button> (free Enter/Space) laid over the
          card, so the card is not role="button" wrapping interactive children.
          FavoriteButton sits above it (z-20) and stays independently clickable. */}
      <button
        type="button"
        onClick={() => openShow(show.id)}
        aria-label={`Детальніше: ${show.name}`}
        className="absolute inset-0 z-10 cursor-pointer rounded-xl focus:outline-none"
      />
    </article>
  );
}
