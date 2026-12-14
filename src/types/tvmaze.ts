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

// Air schedule: broadcast days and time, from /shows/:id.
export interface Schedule {
  time: string; // "HH:MM" (may be "")
  days: string[]; // e.g. ["Sunday"]
}

// External ids, from /shows/:id. Used for the IMDb link (externals.imdb).
export interface Externals {
  imdb: string | null;
  thetvdb?: number | null;
  tvrage?: number | null;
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
  // Present on /shows and /shows/:id; optional so persisted favorites (which
  // may predate these fields) still type-check.
  schedule?: Schedule;
  externals?: Externals;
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

// --- Show-details modal (Feature 4): embeds, images, akas ---

// An episode, from embed[]=episodes / nextepisode / previousepisode.
export interface Episode {
  id: number;
  name: string;
  season: number | null;
  number: number | null;
  airdate: string | null;
  runtime: number | null;
}

// A season, from embed[]=seasons. `name` may be an empty string.
export interface Season {
  id: number;
  number: number;
  name: string;
  premiereDate: string | null;
  endDate: string | null;
  episodeOrder: number | null;
}

// A character a cast member plays.
export interface Character {
  id: number;
  name: string;
  image: ImageSet | null;
}

// A cast member, from embed[]=cast.
export interface CastMember {
  person: Person;
  character: Character;
}

// A crew member, from embed[]=crew. `type` is the role label (e.g. "Creator").
export interface CrewMember {
  type: string;
  person: Person;
}

// An alternate title, from /shows/:id/akas.
export interface Aka {
  name: string;
  country: Country | null;
}

// An image, from /shows/:id/images. `resolutions` entries are objects, not URLs.
export interface ShowImage {
  id: number;
  type: string; // "poster" | "background" | ...
  main: boolean;
  resolutions: {
    original?: { url: string };
    medium?: { url: string };
  };
}

// A show with the detail embeds. Each embed key is optional: TVmaze omits a key
// when it is empty (e.g. `nextepisode` is absent for an ended show).
export interface ShowDetails extends Show {
  _embedded?: {
    cast?: CastMember[];
    seasons?: Season[];
    episodes?: Episode[];
    crew?: CrewMember[];
    nextepisode?: Episode;
    previousepisode?: Episode;
  };
}

// The three-request bundle the modal consumes.
export interface ShowDetailsBundle {
  show: ShowDetails;
  images: ShowImage[];
  akas: Aka[];
}
