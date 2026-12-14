import type { Show } from '../types/tvmaze';

/** Remove HTML tags and decode a few common entities from a summary string. */
export function stripHtml(html?: string | null): string {
  if (!html) return '';
  return html
    .replace(/<[^>]*>/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&') // decode &amp; last so doubly-encoded text isn't decoded twice
    .trim();
}

/**
 * Rating line. The TVmaze API exposes no vote count, so `weight` (0..100,
 * TVmaze's own popularity score) stands in for it: "★ 8.1 · 🔥 100".
 */
export function formatRating(average: number | null, weight: number): string {
  const star = average != null ? `★ ${average.toFixed(1)}` : '★ N/A';
  return `${star} · 🔥 ${weight}`;
}

/** Premiere year from a "YYYY-MM-DD" string. */
export function getYear(premiered?: string | null): string {
  if (!premiered) return '—';
  return premiered.slice(0, 4);
}

/** Episode runtime in minutes, falling back to the average. */
export function formatRuntime(
  runtime: number | null,
  averageRuntime: number | null,
): string {
  const value = runtime ?? averageRuntime;
  return value != null ? `${value} min` : '—';
}

/** Broadcaster name: network, else streaming web channel. */
export function getChannel(show: Show): string {
  return show.network?.name ?? show.webChannel?.name ?? '—';
}
