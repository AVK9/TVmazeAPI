// Type definitions for the subset of the TVmaze API we use.
// Docs: https://www.tvmaze.com/api

export interface Rating {
  average: number | null;
}

export interface ImageSet {
  medium?: string;
  original?: string;
}

export interface Country {
  name: string;
  code: string;
  timezone: string;
}

export interface Network {
  id: number;
  name: string;
  country: Country | null;
  officialSite?: string | null;
}

export interface WebChannel {
  id: number;
  name: string;
  country: Country | null;
  officialSite?: string | null;
}

export interface Show {
  id: number;
  url: string;
  name: string;
  type: string;
  language: string | null;
  genres: string[];
  status: string; // "Running" | "Ended" | ...
  runtime: number | null;
  averageRuntime: number | null;
  premiered: string | null; // "YYYY-MM-DD"
  ended: string | null;
  officialSite: string | null;
  rating: Rating;
  weight: number; // 0..100 (TVmaze popularity score)
  network: Network | null;
  webChannel: WebChannel | null;
  image: ImageSet | null;
  summary: string | null; // HTML
  updated: number;
}

// A /search/shows result: the matched show wrapped with a relevance score.
export interface SearchShowResult {
  score: number;
  show: Show;
}

// A person (actor) as returned by /search/people.
export interface Person {
  id: number;
  name: string;
  image: ImageSet | null;
}

// A /search/people result: the matched person wrapped with a relevance score.
export interface SearchPersonResult {
  score: number;
  person: Person;
}

// A /people/:id/castcredits item with ?embed=show carries the embedded show.
export interface CastCredit {
  _embedded?: { show?: Show };
}

// An item from /schedule carries episode fields plus the embedded show.
export interface ScheduleItem {
  id: number;
  name: string; // episode name
  season: number | null;
  number: number | null;
  airdate: string;
  airtime: string; // "HH:MM" (may be "")
  airstamp: string; // ISO datetime
  runtime: number | null;
  show: Show;
}
