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
