import type { Show, ScheduleItem } from '../types/tvmaze';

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
