import { useEffect, useState } from 'react';
import type { Show } from '../types/tvmaze';
import ShowCard from './ShowCard';

const PAGE_SIZE = 12;

interface ShowSectionProps {
  title: string;
  shows: Show[];
  emptyMessage?: string;
}

export default function ShowSection({ title, shows, emptyMessage }: ShowSectionProps) {
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  // Reset paging when the underlying list shrinks (e.g. favorites removed).
  useEffect(() => {
    setVisibleCount((c) => Math.min(c, Math.max(PAGE_SIZE, shows.length)));
  }, [shows.length]);

  const visible = shows.slice(0, visibleCount);
  const hasMore = visibleCount < shows.length;

  return (
    <section className="mb-10">
      <div className="mb-4 flex items-baseline justify-between gap-3">
        <h2 className="text-lg font-bold text-fg sm:text-xl">{title}</h2>
        <span className="text-xs text-fg-subtle">{shows.length}</span>
      </div>

      {shows.length === 0 ? (
        <p className="rounded-lg border border-border bg-surface/40 px-4 py-6 text-sm text-fg-subtle">
          {emptyMessage ?? 'Поки що порожньо.'}
        </p>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {visible.map((show) => (
              <ShowCard key={show.id} show={show} />
            ))}
          </div>

          {hasMore && (
            <div className="mt-6 flex justify-center">
              <button
                type="button"
                onClick={() => setVisibleCount((c) => c + PAGE_SIZE)}
                className="rounded-full border border-border-strong bg-surface-muted px-6 py-2 text-sm font-medium text-fg transition hover:border-accent hover:text-accent"
              >
                More shows
              </button>
            </div>
          )}
        </>
      )}
    </section>
  );
}
