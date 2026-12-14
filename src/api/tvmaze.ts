import type {
  Show,
  ScheduleItem,
  SearchShowResult,
  SearchPersonResult,
  CastCredit,
  ShowDetails,
  ShowImage,
  Aka,
  ShowDetailsBundle,
} from '../types/tvmaze';

const BASE = 'https://api.tvmaze.com';

/**
 * Shared fetch helper. Throws an Error with a readable message on a non-OK
 * response or a network failure, so callers can surface it in the error UI.
 */
async function request<T>(path: string): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`${BASE}${path}`);
  } catch {
    throw new Error('Мережева помилка. Перевірте підключення до інтернету.');
  }
  if (!res.ok) {
    throw new Error(`Запит не вдався: ${res.status} ${res.statusText}`);
  }
  return (await res.json()) as T;
}

/** Full catalog page (~240 shows, index-ordered). */
export function getShows(page = 0): Promise<Show[]> {
  return request<Show[]>(`/shows?page=${page}`);
}

/** A single show by id. */
export function getShowById(id: number): Promise<Show> {
  return request<Show>(`/shows/${id}`);
}

/**
 * Full show details in one call. Multiple embeds require the repeated
 * `embed[]=` array form; a comma-joined `embed=a,b` silently drops embeds.
 */
export function getShowDetails(id: number): Promise<ShowDetails> {
  return request<ShowDetails>(
    `/shows/${id}?embed[]=cast&embed[]=seasons&embed[]=episodes` +
      `&embed[]=crew&embed[]=nextepisode&embed[]=previousepisode`,
  );
}

/** All images for a show (posters, backgrounds). */
export function getShowImages(id: number): Promise<ShowImage[]> {
  return request<ShowImage[]>(`/shows/${id}/images`);
}

/** Alternate titles (akas) for a show. */
export function getShowAkas(id: number): Promise<Aka[]> {
  return request<Aka[]>(`/shows/${id}/akas`);
}

/**
 * Details + images + akas in parallel. Only the main request is required: if it
 * rejects, the error propagates (the modal shows it + a retry). Images and akas
 * degrade to empty arrays when they fail, so a broken extra never blanks the
 * modal. Mirrors the allSettled pattern in getRecentlyAdded.
 */
export async function getShowDetailsBundle(id: number): Promise<ShowDetailsBundle> {
  const [mainRes, imagesRes, akasRes] = await Promise.allSettled([
    getShowDetails(id),
    getShowImages(id),
    getShowAkas(id),
  ]);

  if (mainRes.status === 'rejected') {
    throw mainRes.reason;
  }

  return {
    show: mainRes.value,
    images: imagesRes.status === 'fulfilled' ? imagesRes.value : [],
    akas: akasRes.status === 'fulfilled' ? akasRes.value : [],
  };
}

/**
 * URL of the background banner from an images array, preferring the original
 * resolution. Returns undefined when the show has no background image.
 */
export function pickBannerUrl(images: ShowImage[]): string | undefined {
  const bg = images.find((img) => img.type === 'background');
  return bg?.resolutions.original?.url ?? bg?.resolutions.medium?.url;
}

/** Search shows by title: /search/shows?q=. Returns scored, show-wrapped hits. */
export function searchShows(query: string): Promise<SearchShowResult[]> {
  return request<SearchShowResult[]>(`/search/shows?q=${encodeURIComponent(query)}`);
}

/** Search people (actors) by name: /search/people?q=. Scored, person-wrapped. */
export function searchPeople(query: string): Promise<SearchPersonResult[]> {
  return request<SearchPersonResult[]>(`/search/people?q=${encodeURIComponent(query)}`);
}

/** A person's cast credits with the show embedded on each credit. */
export function getPersonCastCredits(personId: number): Promise<CastCredit[]> {
  return request<CastCredit[]>(`/people/${personId}/castcredits?embed=show`);
}

/** Shows matching a title query, unwrapped to plain `Show[]` for the UI. */
export async function searchShowsByName(query: string): Promise<Show[]> {
  const results = await searchShows(query);
  return results.map((r) => r.show);
}

/**
 * Minimum relevance score for the top person match. TVmaze scores an exact
 * name-token match at 0.5+ (full name = 1.0), while fuzzy/typo matches stay
 * below ~0.2. The threshold rejects weak top matches so a mistyped name shows
 * "nothing found" instead of an unrelated actor's shows.
 */
const MIN_PERSON_SCORE = 0.5;

/**
 * Shows of the best-matching actor for a name query. Takes the top-scored
 * person (/search/people is score-sorted) if it clears MIN_PERSON_SCORE, then
 * their cast credits, deduped by show id since one actor can have several
 * credits in the same show.
 */
export async function searchShowsByActor(query: string): Promise<Show[]> {
  const top = (await searchPeople(query))[0];
  if (!top || top.score < MIN_PERSON_SCORE) return [];
  const credits = await getPersonCastCredits(top.person.id);
  const seen = new Set<number>();
  const shows: Show[] = [];
  for (const c of credits) {
    const show = c._embedded?.show;
    if (show && !seen.has(show.id)) {
      seen.add(show.id);
      shows.push(show);
    }
  }
  return shows;
}

/** Local calendar date as "YYYY-MM-DD" (not UTC, to avoid an off-by-one day). */
function localDate(): string {
  const d = new Date();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${mm}-${dd}`;
}

/** Today's broadcast schedule for a country, with embedded shows. */
export function getScheduleToday(country = 'US'): Promise<ScheduleItem[]> {
  return request<ScheduleItem[]>(`/schedule?country=${country}&date=${localDate()}`);
}

/**
 * Recently added/updated shows. The /updates endpoint returns a map of
 * { showId: unixTimestamp }; we take the most recently touched ids and fetch
 * their details. `limit` is kept small to respect the API rate limit.
 */
export async function getRecentlyAdded(limit = 10): Promise<Show[]> {
  const updates = await request<Record<string, number>>('/updates/shows?since=day');
  const ids = Object.entries(updates)
    .sort((a, b) => b[1] - a[1]) // newest timestamp first
    .slice(0, limit)
    .map(([id]) => Number(id));
  // allSettled: a single deleted/merged id (404) must not blank the whole list.
  const results = await Promise.allSettled(ids.map((id) => getShowById(id)));
  return results
    .filter((r): r is PromiseFulfilledResult<Show> => r.status === 'fulfilled')
    .map((r) => r.value);
}
