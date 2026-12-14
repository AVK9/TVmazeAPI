import { useMemo, useState, type ReactNode } from 'react';
import type {
  ShowDetailsBundle,
  Episode,
  CrewMember,
  ImageSet,
} from '../types/tvmaze';
import { pickBannerUrl } from '../api/tvmaze';
import { useFavorites } from '../hooks/useFavorites';
import { formatRating, formatRuntime, getChannel, getYear, stripHtml } from '../utils/format';

const CAST_PREVIEW = 12;
const AKA_LIMIT = 8;
const KEY_CREW_ROLES = ['Creator', 'Executive Producer'];

/** Image with the shared 🎬 fallback (mirrors the catalog card's Poster). */
function PosterImage({
  image,
  alt,
  className,
}: {
  image: ImageSet | null | undefined;
  alt: string;
  className: string;
}) {
  const [failed, setFailed] = useState(false);
  const src = image?.original ?? image?.medium;

  if (!src || failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-surface-muted text-fg-subtle ${className}`}
      >
        <span className="text-3xl">🎬</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      onError={() => setFailed(true)}
      className={`object-cover ${className}`}
    />
  );
}

/** A label/value meta row. Renders nothing when the value is empty. */
function DetailRow({ label, value }: { label: string; value: ReactNode }) {
  if (value == null || value === '' || (Array.isArray(value) && value.length === 0)) {
    return null;
  }
  return (
    <>
      <dt className="text-fg-subtle">{label}</dt>
      <dd className="text-fg">{value}</dd>
    </>
  );
}

/** A titled block. */
function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="border-t border-border pt-4">
      <h3 className="mb-3 text-sm font-bold uppercase tracking-wide text-fg-subtle">
        {title}
      </h3>
      {children}
    </section>
  );
}

/** "S2E5 · Name · 2010-03-21", omitting missing parts. */
function episodeLine(ep: Episode): string {
  const code =
    ep.season != null && ep.number != null ? `S${ep.season}E${ep.number}` : '';
  const parts = [code, ep.name, ep.airdate].filter(Boolean);
  return parts.join(' · ');
}

export default function ShowDetailsContent({ bundle }: { bundle: ShowDetailsBundle }) {
  const { show, akas } = bundle;
  const { isFavorite, toggleFavorite } = useFavorites();
  const [showAllCast, setShowAllCast] = useState(false);

  const banner = useMemo(() => pickBannerUrl(bundle.images), [bundle.images]);

  // Unique alternate titles (the /akas endpoint repeats the same name per country).
  const akaNames = useMemo(() => {
    const seen = new Set<string>();
    const out: string[] = [];
    for (const a of akas) {
      const n = a.name.trim();
      if (n && !seen.has(n)) {
        seen.add(n);
        out.push(n);
      }
    }
    return out;
  }, [akas]);

  const cast = show._embedded?.cast ?? [];
  const seasons = show._embedded?.seasons ?? [];
  // Wrapped in useMemo so the downstream useMemo deps stay stable (the `?? []`
  // otherwise makes a new array every render).
  const episodes = useMemo(() => show._embedded?.episodes ?? [], [show._embedded?.episodes]);
  const crew = useMemo(() => show._embedded?.crew ?? [], [show._embedded?.crew]);
  const nextEp = show._embedded?.nextepisode;
  const prevEp = show._embedded?.previousepisode;

  // Episodes per season number.
  const episodesBySeason = useMemo(() => {
    const map = new Map<number, number>();
    for (const ep of episodes) {
      if (ep.season != null) map.set(ep.season, (map.get(ep.season) ?? 0) + 1);
    }
    return map;
  }, [episodes]);

  // Key crew (Creator / Executive Producer), deduped by person + role.
  const keyCrew = useMemo(() => {
    const seen = new Set<string>();
    const out: CrewMember[] = [];
    for (const c of crew) {
      if (!KEY_CREW_ROLES.includes(c.type)) continue;
      const k = `${c.person.id}:${c.type}`;
      if (seen.has(k)) continue;
      seen.add(k);
      out.push(c);
    }
    return out;
  }, [crew]);

  const fav = isFavorite(show.id);
  const summary = stripHtml(show.summary);

  // Years of broadcast.
  const startYear = show.premiered ? getYear(show.premiered) : '';
  const endYear = show.ended ? getYear(show.ended) : '';
  const running = show.status === 'Running';
  const years = startYear
    ? endYear && endYear !== startYear
      ? `${startYear}–${endYear}`
      : running && !endYear
        ? `${startYear} – дотепер`
        : startYear
    : '';

  // Channel + country.
  const channelName = getChannel(show);
  const channelCountry =
    show.network?.country?.name ?? show.webChannel?.country?.name ?? null;
  const channel =
    channelName !== '—'
      ? `${channelName}${channelCountry ? ` · ${channelCountry}` : ''}`
      : '';

  // Air schedule.
  const sched = show.schedule;
  const schedule =
    sched && (sched.days.length > 0 || sched.time)
      ? `${sched.days.join(', ')}${sched.time ? ` о ${sched.time}` : ''}`
      : '';

  // Links.
  const links: { label: string; href: string }[] = [];
  if (show.officialSite) links.push({ label: 'Офіційний сайт', href: show.officialSite });
  if (show.externals?.imdb)
    links.push({ label: 'IMDb', href: `https://www.imdb.com/title/${show.externals.imdb}` });
  if (show.url) links.push({ label: 'TVmaze', href: show.url });

  const visibleCast = showAllCast ? cast : cast.slice(0, CAST_PREVIEW);

  return (
    <div>
      {/* Banner */}
      {banner && (
        <div className="relative h-36 w-full overflow-hidden bg-surface-muted sm:h-48 sm:rounded-t-2xl">
          <img src={banner} alt="" className="h-full w-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-surface to-transparent" />
        </div>
      )}

      <div className="p-4 sm:p-6">
        {/* Header */}
        <div className="flex flex-col gap-4 sm:flex-row">
          <div className="relative mx-auto w-40 shrink-0 sm:mx-0">
            <PosterImage
              image={show.image}
              alt={`Постер: ${show.name}`}
              className="aspect-[2/3] w-full rounded-xl"
            />
          </div>

          <div className="min-w-0 flex-1">
            <h2 id="show-details-title" className="text-2xl font-black text-fg">
              {show.name}
            </h2>

            {akaNames.length > 0 && (
              <p className="mt-1 text-sm text-fg-muted">
                {akaNames.slice(0, AKA_LIMIT).join(' · ')}
                {akaNames.length > AKA_LIMIT && ` · +${akaNames.length - AKA_LIMIT}`}
              </p>
            )}

            {show.rating.average != null && (
              <p className="mt-2 text-sm font-medium text-rating">
                {formatRating(show.rating.average, show.weight)}
              </p>
            )}

            <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-sm">
              <DetailRow label="Тип" value={show.type} />
              <DetailRow
                label="Жанри"
                value={show.genres.length > 0 ? show.genres.join(', ') : null}
              />
              <DetailRow label="Мова" value={show.language} />
              <DetailRow label="Статус" value={show.status} />
              <DetailRow label="Роки" value={years} />
              <DetailRow label="Канал" value={channel} />
              <DetailRow label="Розклад" value={schedule} />
              <DetailRow
                label="Серія"
                value={
                  show.runtime != null || show.averageRuntime != null
                    ? formatRuntime(show.runtime, show.averageRuntime)
                    : null
                }
              />
            </dl>

            <button
              type="button"
              onClick={() => toggleFavorite(show)}
              aria-pressed={fav}
              className={`mt-4 inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition focus:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                fav
                  ? 'bg-fav text-white'
                  : 'border border-border-strong text-fg hover:border-accent hover:text-accent'
              }`}
            >
              <span className="text-lg leading-none">{fav ? '♥' : '♡'}</span>
              {fav ? 'В улюбленому' : 'В улюблене'}
            </button>
          </div>
        </div>

        <div className="mt-6 flex flex-col gap-6">
          {/* Summary */}
          {summary && (
            <Section title="Опис">
              <p className="text-sm leading-relaxed text-fg-muted">{summary}</p>
            </Section>
          )}

          {/* Next / previous episode */}
          {(nextEp || prevEp) && (
            <Section title="Серії">
              <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-sm">
                <DetailRow label="Наступна" value={nextEp ? episodeLine(nextEp) : null} />
                <DetailRow label="Попередня" value={prevEp ? episodeLine(prevEp) : null} />
              </dl>
            </Section>
          )}

          {/* Seasons */}
          {seasons.length > 0 && (
            <Section title="Сезони">
              <p className="mb-2 text-sm text-fg-muted">
                Сезонів: {seasons.length}
                {episodes.length > 0 && ` · Серій: ${episodes.length}`}
              </p>
              <ul className="flex flex-col gap-1 text-sm">
                {seasons.map((s) => {
                  const sStart = s.premiereDate ? getYear(s.premiereDate) : '';
                  const sEnd = s.endDate ? getYear(s.endDate) : '';
                  const yearText = sStart
                    ? sEnd && sEnd !== sStart
                      ? `${sStart}–${sEnd}`
                      : sStart
                    : '';
                  const epCount = episodesBySeason.get(s.number) ?? s.episodeOrder ?? null;
                  return (
                    <li key={s.id} className="flex flex-wrap gap-x-2 text-fg">
                      <span className="font-medium">Сезон {s.number}</span>
                      {yearText && <span className="text-fg-subtle">{yearText}</span>}
                      {epCount != null && (
                        <span className="text-fg-muted">· {epCount} серій</span>
                      )}
                    </li>
                  );
                })}
              </ul>
            </Section>
          )}

          {/* Cast */}
          {cast.length > 0 && (
            <Section title="Актори">
              <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {visibleCast.map((c, i) => (
                  <li key={`${c.person.id}-${c.character.id}-${i}`} className="flex items-center gap-2">
                    <PosterImage
                      image={c.person.image}
                      alt={c.person.name}
                      className="h-14 w-10 shrink-0 rounded"
                    />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-fg" title={c.person.name}>
                        {c.person.name}
                      </p>
                      <p className="truncate text-xs text-fg-muted" title={c.character.name}>
                        {c.character.name}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
              {cast.length > CAST_PREVIEW && (
                <button
                  type="button"
                  onClick={() => setShowAllCast((v) => !v)}
                  className="mt-3 rounded-lg border border-border-strong px-3 py-1.5 text-sm text-fg transition hover:border-accent hover:text-accent focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                >
                  {showAllCast ? 'Згорнути' : `Показати всіх (${cast.length})`}
                </button>
              )}
            </Section>
          )}

          {/* Key crew */}
          {keyCrew.length > 0 && (
            <Section title="Творці і команда">
              <ul className="flex flex-col gap-1 text-sm">
                {keyCrew.map((c) => (
                  <li key={`${c.person.id}-${c.type}`} className="text-fg">
                    <span className="font-medium">{c.person.name}</span>
                    <span className="text-fg-subtle"> — {c.type}</span>
                  </li>
                ))}
              </ul>
            </Section>
          )}

          {/* Links */}
          {links.length > 0 && (
            <Section title="Посилання">
              <ul className="flex flex-wrap gap-2 text-sm">
                {links.map((l) => (
                  <li key={l.href}>
                    <a
                      href={l.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-block rounded-lg border border-border-strong px-3 py-1.5 text-accent transition hover:border-accent focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                    >
                      {l.label} ↗
                    </a>
                  </li>
                ))}
              </ul>
            </Section>
          )}
        </div>
      </div>
    </div>
  );
}
