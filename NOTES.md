# Notes

# Feature 1

## Prompt

Фіча 1. Каталог серіалів (картки)

Контекст: застосунок на Vite + React + Tailwind CSS. Дані бери з TVmaze API (документація: https://www.tvmaze.com/api).

Що має бути:
1. Сторінка завантажує серіали з API і показує їх картками.
2. Вимоги до картки:
   - постер (із заглушкою, якщо зображення немає);
   - назва;
   - рейтинг і кількість голосів, як на сайті TVmaze (наприклад «8.1 (483 votes)»). Якщо API не віддає кількість голосів, скажи мені про це в питаннях перед планом і запропонуй заміну;
   - рік прем'єри і статус (Running / Ended);
   - жанри, мова, мережа або стрімінг (network / webChannel), тривалість серії;
   - короткий опис (summary) без HTML-тегів, обрізаний до 2–3 рядків;
   - кнопка «В улюблене» (іконка сердечка). Улюблені зберігаються в localStorage і не зникають після перезавантаження сторінки.
3. Поки дані завантажуються, видно індикатор завантаження. Якщо запит не вдався, з'являється зрозуміле повідомлення про помилку.
4. Картки згруповані в розділи: «Популярні», «Свіжі новинки», «Улюблені» та інші групи, які можна отримати з API. Під кожною групою є кнопка «More shows».
5. Якщо карток багато, є пагінація приблизно по 8–24 картки на сторінку. Обери кількість, яка виглядає найкраще на сітці.
6. Праворуч вертикальна бічна колонка з двома блоками:
   - «Розклад на сьогодні»: що йде в ефірі на поточну дату (ендпоінт schedule);
   - «Нещодавно додані»: серіали, які нещодавно з'явилися в базі (ендпоінт updates).
   Основні картки займають головний візуальний простір.
7. Верстка адаптивна (гумова) і гарно виглядає на мобільних, планшетах і десктопі. На мобільному бічна колонка переходить під основний контент.

Перевірка:
- Перевір результат у браузері на кількох ширинах екрана. Покажи, що перевірив, що побачив і чого не перевірив.
- Перевір, що улюблене додається, прибирається і зберігається після перезавантаження.
- Якщо в консолі є помилки, наведи їх.

Порядок роботи:
- Перед планом спитай мене про все, що незрозуміло.
- Після затвердження плану спершу створи в NOTES.md розділ «Feature 1» з підрозділами Prompt, Plan changes і Plan.
- У Prompt встав цей промпт без змін.
- У Plan changes перелічи українською, що я просив змінити в плані, або напиши None.
- У Plan встав затверджений план без змін, тільки зроби його заголовки на три рівні нижчими.

## Plan changes

Під час уточнювальних питань перед планом узгоджено:
- Рейтинг показувати як `★ 8.1 · 🔥 100`: API не віддає кількість голосів, тому замість «(N votes)» використовуємо поле `weight` (0–100, власний показник популярності TVmaze).
- Мова проєкту — TypeScript (шаблон `react-ts`).
- Групи: «Популярні» — сортування за `weight`; «Свіжі новинки» — сортування за `premiered`; інші групи — за жанрами (`genres`); «Улюблені» — з `localStorage`.

## Plan

#### Feature 1 — TV series catalog (cards)

##### Context

The project directory is an empty git repo (only `NOTES.md` = "# Notes"); there is **no** Vite/React/Tailwind app yet. So this feature starts by scaffolding the stack from scratch, then builds a TVmaze-powered catalog page: show cards grouped into sections, a loading/error state, favorites persisted in `localStorage`, pagination, and a right sidebar with today's schedule and recently-added shows. Data comes from the public TVmaze API (no key, no auth).

###### API facts confirmed (live curl against api.tvmaze.com)

- **No vote count exists.** `rating` is only `{ "average": number | null }`. Decision (user-approved): display `★ 8.1 · 🔥 100`, where `100` is the show's `weight` field (0–100, TVmaze's own popularity score), as the replacement for "(N votes)". When `rating.average` is null → `★ N/A`.
- `/shows?page=0` → 240 full show objects, each with `weight`, `genres[]`, `status` (Running/Ended), `runtime`/`averageRuntime`, `premiered`, `network`, `webChannel`, `language`, `image`, `summary` (HTML). This is the main catalog source.
- `/schedule?country=US&date=YYYY-MM-DD` → ~70 episodes, each with an embedded `show` object → "Розклад на сьогодні".
- `/updates/shows?since=day` → map `{ id: unixTimestamp }` (~450 entries). This is "recently **updated**", not strictly "added"; details require extra `/shows/:id` calls. Used for "Нещодавно додані".
- TVmaze rate limit ≈ 20 calls / 10 s — keep request counts modest.

###### Decisions made (from the clarifying questions)

- Rating/votes → `★ {average} · 🔥 {weight}`.
- Language → **TypeScript** (`react-ts`).
- Groups → Популярні = sort by `weight` desc; Свіжі новинки = sort by `premiered` desc; інші групи = by `genres`; Улюблені = from `localStorage`.
- Pagination size → **12** per page (fits 1/2/3/4-column grid); "More shows" = load-more (append next 12). *(Decision: one load-more control per section satisfies both requirement 4 "More shows" and requirement 5 "pagination"; a separate numbered pager would be redundant.)*
- Styling → **Tailwind CSS v4** via the `@tailwindcss/vite` plugin (`@import "tailwindcss"`), the current v4 setup.
- Data fetching → native `fetch` + small custom hook; **no** react-query/axios added (keep dependencies minimal; none needed).

##### Step 0 — Record in NOTES.md (do first, after approval)

Add a `# Feature 1` section to `NOTES.md` with three subsections:
- **Prompt** — paste the user's original prompt verbatim (unchanged).
- **Plan changes** — in Ukrainian, list what the user asked to change via the clarifying questions: рейтинг показувати як `★ 8.1 · 🔥 100` (weight замість голосів); мова проєкту TypeScript; групи: Популярні за weight, Свіжі новинки за premiered, інші за жанрами.
- **Plan** — paste this approved plan verbatim, with every heading shifted **three levels lower** (`#` → `####`, `##` → `#####`, `###` → `######`).

##### Step 1 — Scaffold the stack

1. `npm create vite@latest . -- --template react-ts` (into current dir).
2. `npm i tailwindcss @tailwindcss/vite`.
3. `vite.config.ts`: add `tailwindcss()` to `plugins`.
4. `src/index.css`: replace contents with `@import "tailwindcss";` plus a few base tokens (background, font).
5. Remove the Vite demo boilerplate from `App.tsx`/`App.css`.
6. Verify dev server boots: `npm run dev`.

##### Step 2 — Types and API layer

- `src/types/tvmaze.ts` — `Show`, `Rating`, `Network`, `WebChannel`, `ScheduleItem` (with embedded `show`) interfaces matching the confirmed fields.
- `src/api/tvmaze.ts` — `BASE = "https://api.tvmaze.com"`; functions:
  - `getShows(page = 0): Promise<Show[]>`
  - `getScheduleToday(country = "US"): Promise<ScheduleItem[]>` (date = today, ISO `YYYY-MM-DD`)
  - `getRecentlyAdded(limit = 10): Promise<Show[]>` — call `/updates/shows?since=day`, sort entries by timestamp desc, take `limit` ids, `Promise.all` of `getShowById`.
  - `getShowById(id): Promise<Show>`
  - A shared `request<T>(path)` helper that throws a readable `Error` on non-OK responses (feeds the error UI).

##### Step 3 — Utilities and hooks

- `src/utils/format.ts`:
  - `stripHtml(html?: string): string` — strip tags (regex `/<[^>]*>/g`) + decode basic entities; used for `summary`.
  - `formatRating(rating, weight): string` → `★ 8.1 · 🔥 100` / `★ N/A · 🔥 100`.
  - `getYear(premiered?)`, `formatRuntime(runtime|averageRuntime)`, `getChannel(show)` → `network?.name ?? webChannel?.name ?? "—"`.
- `src/hooks/useAsync.ts` — generic `{ data, loading, error }` wrapper around an async fn, run on mount; so each data region (catalog, schedule, recent) shows its own spinner/error.
- `src/context/FavoritesContext.tsx` + `src/hooks/useFavorites.ts` — context holding `Show[]` favorites, `toggleFavorite(show)`, `isFavorite(id)`; initialized from and synced to `localStorage` key `tvmaze:favorites` via a `useEffect`. Storing full show objects lets the "Улюблені" group and the favorites' hearts render without refetching. Context (not a bare hook) so a heart toggled in any section updates every card and the Улюблені group live.

##### Step 4 — Components

- `Loader.tsx`, `ErrorMessage.tsx` — small shared status components.
- `FavoriteButton.tsx` — heart icon (filled/outline) calling `toggleFavorite`; `aria-pressed`.
- `ShowCard.tsx` — poster (`image.medium`, fallback to an inline SVG/placeholder `<div>` when absent), name, rating line, `year · status`, genres, language, channel, runtime, summary via `stripHtml` clamped with Tailwind `line-clamp-3`, and the favorite button.
- `ShowSection.tsx` — section title + responsive grid (`grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4`), renders first `visibleCount` cards, "More shows" button (`+12`) hidden when all shown. Accepts the already-sorted/filtered `Show[]`.
- `Sidebar.tsx` → wraps `ScheduleToday.tsx` (time + mini poster + show name from schedule items) and `RecentlyAdded.tsx` (compact show rows), each with its own loader/error.

##### Step 5 — App layout and grouping

- `App.tsx`: wrap in `FavoritesProvider`. Fetch `getShows(0)` once via `useAsync`. Derive groups with `useMemo`:
  - **Популярні** — `[...shows].sort((a,b) => b.weight - a.weight)`.
  - **Свіжі новинки** — `shows.filter(s => s.premiered).sort((a,b) => b.premiered.localeCompare(a.premiered))`.
  - **Улюблені** — from `useFavorites()` (hidden/empty-state when none).
  - **Genre groups** — compute genre frequency, pick the top ~4 genres, one `ShowSection` each filtered by `genres.includes(genre)`.
- Layout: outer `flex flex-col lg:flex-row gap-6`; main content `flex-1 min-w-0` (sections stacked); sidebar `w-full lg:w-80 shrink-0`. On mobile the sidebar falls **below** the main content (column order). Container with responsive padding/max-width.

##### Files to create (summary)

```
vite.config.ts (edit)        src/index.css (edit)        src/App.tsx (rewrite)
src/types/tvmaze.ts          src/api/tvmaze.ts
src/utils/format.ts          src/hooks/useAsync.ts       src/hooks/useFavorites.ts
src/context/FavoritesContext.tsx
src/components/{Loader,ErrorMessage,FavoriteButton,ShowCard,ShowSection,Sidebar,ScheduleToday,RecentlyAdded}.tsx
```

##### Verification

1. `npm run build` — confirm TypeScript compiles with no errors.
2. `npm run dev`, then with the Chrome automation tools open the app and check at **375px (mobile)**, **768px (tablet)**, **1280px (desktop)**:
   - cards grid reflows (1→2→3→4 columns); sidebar is beside content on desktop, below it on mobile.
   - poster placeholder shows for shows without an image.
   - rating line reads `★ x.x · 🔥 nn`; summary is clamped to ~3 lines, no raw HTML tags.
   - sections render with working "More shows" (appends 12).
   - sidebar shows today's schedule and recently-added lists.
3. Favorites: add a show, remove it, add another, **reload the page** → favorites persist and the Улюблені group matches.
4. Read the browser console; report any errors (expect none).
5. Report what was checked, what was seen, and what automated checks do **not** prove (visual aesthetics at each width, real-device behavior).

## Code review

`/code-review` знайшов 5 зауважень. Рішення по кожному:
- **`Promise.all` у `getRecentlyAdded` (fail-fast)** — виправлено. Замінено на `Promise.allSettled`, один id з 404 більше не обнуляє блок «Нещодавно додані».
- **Дата розкладу з `toISOString()` (UTC, off-by-one)** — виправлено. Додано `localDate()` на локальних `getFullYear/getMonth/getDate`.
- **`stripHtml` декодує `&amp;` зарано (подвійне декодування)** — виправлено. `&amp;` тепер декодується останнім.
- **`loadFromStorage` не перевіряє форму елементів** — виправлено. Додано легку перевірку `isValidShow`, биті/застарілі записи відфільтровуються.
- **Кнопка «More shows» англійською замість української** — відхилено. У промпті (вимога 4) кнопку явно названо «More shows» англійською, тож це відповідає ТЗ, а не помилка.

## After review

Користувач попросив виконати будь-які ще не зроблені виправлення з рев'ю. На момент прохання всі чотири прийняті виправлення вже були застосовані, нових не залишилось. Окремих прохань пояснити конкретну знахідку не було.

## Browser check

- Відкрив `http://localhost:5174/` на десктопі (вьюпорт 1366px) — побачив український заголовок, порожній блок «Улюблені», розділ «Популярні» (240) і бічну колонку «Розклад на сьогодні».
- Прокрутив униз — картка показує `★ 6.6 · 🔥 100`, рік + статус, жанри, мову/канал/тривалість, опис без HTML обрізаний до 3 рядків; блок «Нещодавно додані» наповнений.
- Клікнув сердечко на картці «Homeland» — серіал з'явився у блоці «Улюблені».
- Перезавантажив сторінку — «Homeland» залишився в «Улюблених» (збереження в localStorage працює).
- Прочитав консоль — помилок немає, лише службові повідомлення Vite і React.
- Міняв розмір вікна на 375/400px — вьюпорт рендера лишався 1366px (інструмент фіксує його), тому брейкпоінти підтвердив через згенерований CSS: `(width>=40rem)`, `(width>=64rem)`, `(width>=80rem)`.
- Після правок відкрив знову при вікні 400px — побачив мобільний рендер в одну колонку, без рядка-легенди і без блоку «Улюблені».
- Через JS клікнув сердечко без улюблених — розділ «Улюблені» з'явився зверху; прибрав — зник (у localStorage 1 → 0).
- Через JS натиснув «More shows» у «Популярні» — карток стало 24 замість 12.

# Feature 2

## Prompt

Фіча 2. Пошук

Контекст: продовжуємо застосунок із Фічі 1 (Vite + React + Tailwind CSS, TVmaze API: https://www.tvmaze.com/api).

Що має бути:
1. Над каталогом є поле пошуку з перемикачем режиму:
   - «За назвою серіалу»: ендпоінт /search/shows?q=;
   - «За актором або героєм»: ендпоінт /search/people?q=, далі серіали цієї людини через /people/:id/castcredits?embed=show.
   Переглянь документацію і, якщо є інші корисні варіанти пошуку, запропонуй їх у питаннях перед планом.
2. Запит відправляється із затримкою (debounce близько 400 мс) або після Enter. Порожнє поле повертає звичайний каталог.
3. Після введення запиту лишаються тільки картки, які йому відповідають. Картки результатів мають той самий вигляд, що й у каталозі, і кнопка «В улюблене» працює.
4. Під час пошуку видно індикатор завантаження. Якщо запит не вдався, з'являється повідомлення про помилку.
5. Коли нічого не знайдено, сторінка показує повідомлення: «За запитом "<запит>" нічого не знайдено».
6. Для запитів до API використай наявну функцію запиту з модуля роботи з API, створеного у Фічі 1. Не дублюй fetch-логіку.
7. Поле пошуку адаптивне і зручне на мобільних.

Готово, коли:
- пошук за назвою і за актором повертає відповідні картки;
- на запит без результатів показується повідомлення, що нічого не знайдено;
- очищення поля повертає каталог.

Перевірка:
- Перевір результат у браузері: пошук за назвою (наприклад «Reacher»), за актором (наприклад «Alan Ritchson»), запит без результатів і очищення поля. Покажи, що перевірив, що побачив і чого не перевірив.
- Якщо в консолі є помилки, наведи їх.

Порядок роботи:
- Перед планом спитай мене про все, що незрозуміло.
- Після затвердження плану спершу створи в NOTES.md розділ «Feature 2» з підрозділами Prompt, Plan changes і Plan.
- У Prompt встав цей промпт без змін.
- У Plan changes перелічи українською, що я просив змінити в плані, або напиши None.
- У Plan встав затверджений план без змін, тільки зроби його заголовки на три рівні нижчими.

## Plan changes

- Режим «за актором/героєм»: беремо найкращий збіг (`people[0]`) із `/search/people`, бо ендпоінт повертає кілька людей, відсортованих за score.
- Перемикач підписано «За актором» (не «актором або героєм»): TVmaze `/search/people` шукає тільки за іменем актора, пошуку за іменем персонажа немає. Імена персонажів лишаються на картці як довідка, але пошук по них не ведемо.
- Лишаємо рівно два режими (за назвою, за актором) — без додаткового пошуку за жанром.

## Plan

#### Feature 2 — Search

##### Context

Feature 1 built a TVmaze series catalog (Vite + React + TypeScript + Tailwind v4). It loads `/shows?page=0` once and renders derived sections (Популярні, Свіжі, by genre, Улюблені) through a shared `ShowSection` grid of `ShowCard`s, each with a working `FavoriteButton`. There is no search.

Feature 2 adds a search field above the catalog with a mode toggle:
- **За назвою серіалу** → `/search/shows?q=` → `[{ score, show }]`.
- **За актором** → `/search/people?q=` → take the top-scored person → `/people/:id/castcredits?embed=show` → that person's shows (deduped).

A query replaces the catalog with matching cards; clearing the field restores the catalog. Loading, error, and "nothing found" states are shown. All network calls reuse the existing `request<T>` helper — no duplicated fetch logic.

##### Decisions (confirmed with user)

- **People search returns many people → use the top-scored match** (`/search/people` is score-sorted; take `people[0]`). Matches the prompt's "серіали цієї людини".
- **Toggle labelled «За актором»**, not "актором або героєм": TVmaze `/search/people` matches person (actor) names only; it has no character-name search. Character names still appear on cards as reference (already rendered by `ShowCard`); we do not search by them.
- **Only two modes** (by title, by actor) — exactly the TZ scope. No genre mode.
- Reuse `useAsync`, `Loader`, `ErrorMessage`, `ShowSection`, `ShowCard`, `FavoriteButton` as-is. No changes to favorites or `FavoritesProvider` (it already wraps `Catalog`, so result-card hearts stay in sync by `show.id`).

##### Approach

Keep all state in the existing `Catalog` component (`src/App.tsx`). Render the search bar always, under the `<header>`. When the committed query is empty, render the current catalog sections; when non-empty, render a `SearchResults` subtree instead. Debounce is 400 ms; Enter commits immediately.

###### 1. API module — `src/api/tvmaze.ts`

Add thin wrappers that reuse the private `request<T>` helper (zero new fetch/error code):

```ts
export function searchShows(query: string): Promise<SearchShowResult[]> {
  return request<SearchShowResult[]>(`/search/shows?q=${encodeURIComponent(query)}`);
}
export function searchPeople(query: string): Promise<SearchPersonResult[]> {
  return request<SearchPersonResult[]>(`/search/people?q=${encodeURIComponent(query)}`);
}
export function getPersonCastCredits(personId: number): Promise<CastCredit[]> {
  return request<CastCredit[]>(`/people/${personId}/castcredits?embed=show`);
}
```

Add two composites that return `Promise<Show[]>` (so the UI only ever deals with `Show[]`):

```ts
export async function searchShowsByName(query: string): Promise<Show[]> {
  const results = await searchShows(query);
  return results.map((r) => r.show);
}

export async function searchShowsByActor(query: string): Promise<Show[]> {
  const people = await searchPeople(query);
  if (people.length === 0) return [];
  const credits = await getPersonCastCredits(people[0].person.id);
  const seen = new Set<number>();
  const shows: Show[] = [];
  for (const c of credits) {
    const show = c._embedded?.show;
    if (show && !seen.has(show.id)) { seen.add(show.id); shows.push(show); }
  }
  return shows;
}
```

Dedupe is needed because one actor can have several credits in the same show.

###### 2. Types — `src/types/tvmaze.ts`

Add (reusing existing `Show` / `ImageSet`):

```ts
export interface SearchShowResult { score: number; show: Show; }
export interface Person { id: number; name: string; image: ImageSet | null; }
export interface SearchPersonResult { score: number; person: Person; }
export interface CastCredit { _embedded?: { show?: Show }; }
```

###### 3. Search bar — new `src/components/SearchBar.tsx`

Presentational, controlled. Props: `value`, `onChange(value)`, `mode`, `onModeChange(mode)`, `onSubmit()` (Enter / form submit), plus optional `onClear`.

- One `<form>` (Enter submits, `preventDefault`) with a single `<input>` and a two-button segmented toggle (`За назвою` / `За актором`).
- A clear (✕) button inside the field when non-empty → sets value to `''`.
- Tailwind tokens matching the existing dark theme: `rounded-lg border border-slate-600/70 bg-slate-800 px-4 py-2 text-slate-100 placeholder:text-slate-500 focus:border-sky-400 focus:outline-none`. Active toggle button uses the `sky` accent. Layout stacks on mobile (`flex-col sm:flex-row`), full width.
- Accessibility: `<label>`/`aria-label` on the input, `aria-pressed` on toggle buttons.

`mode` is typed `type SearchMode = 'name' | 'actor';` (define in SearchBar or types).

###### 4. Results — new `src/components/SearchResults.tsx`

Mounted only when the committed query is non-empty. Owns its own fetch via the shared hook:

```ts
const { data, loading, error } = useAsync(
  () => (mode === 'actor' ? searchShowsByActor(query) : searchShowsByName(query)),
  [query, mode],
);
```

Render:
- `loading` → `<Loader label="Пошук…" />`
- `error` → `<ErrorMessage message={error} />`
- `data` → `<ShowSection title="Результати пошуку" shows={data} emptyMessage={`За запитом "${query}" нічого не знайдено`} />`

`useAsync` is already race-safe (its `active` flag ignores stale responses), so fast typing across the debounce is safe.

###### 5. Wiring — `src/App.tsx` (`Catalog`)

Add state and debounce in `Catalog`:

```ts
const [mode, setMode] = useState<SearchMode>('name');
const [input, setInput] = useState('');
const [query, setQuery] = useState('');

useEffect(() => {
  const id = setTimeout(() => setQuery(input.trim()), 400);
  return () => clearTimeout(id);
}, [input]);
```

- Enter/submit → `setQuery(input.trim())` immediately.
- Render `<SearchBar>` right after `<header>`, inside the same `max-w-7xl` wrapper so it spans above `<main>`.
- In `<main>`: `query ? <SearchResults query={query} mode={mode} /> : <existing catalog sections>`. The catalog's `getShows`/`useMemo` keep running in the background; clearing the field re-shows them with no refetch cost. Sidebar stays as-is.

##### Files

- `src/api/tvmaze.ts` — add `searchShows`, `searchPeople`, `getPersonCastCredits`, `searchShowsByName`, `searchShowsByActor` (reuse `request<T>`).
- `src/types/tvmaze.ts` — add `SearchShowResult`, `Person`, `SearchPersonResult`, `CastCredit`.
- `src/components/SearchBar.tsx` — new (input + mode toggle + clear).
- `src/components/SearchResults.tsx` — new (useAsync + Loader/ErrorMessage/ShowSection).
- `src/App.tsx` — add search state + debounce in `Catalog`, render SearchBar and conditional SearchResults.

No changes to favorites, `ShowCard`, `ShowSection`, `Loader`, `ErrorMessage`, or the provider tree.

##### NOTES.md (after plan approval, before coding)

Append a `# Feature 2` section with `## Prompt` (this feature's prompt verbatim), `## Plan changes` (the three confirmed decisions, in Ukrainian), and `## Plan` (this plan verbatim, headings shifted three levels lower). Follows the Feature 1 convention already in `NOTES.md`.

##### Verification

1. `npm run build` (or `npx tsc --noEmit`) + `npm run lint` — must pass (project is TypeScript + ESLint).
2. Start dev server (`npm run dev`, port 5174) and check in the browser:
   - **By title** "Reacher" → matching show cards appear; favorite heart toggles and persists.
   - **By actor** "Alan Ritchson" → his shows appear (deduped); hearts work.
   - **No results** (e.g. "zzzzzzzz") → message «За запитом "zzzzzzzz" нічого не знайдено».
   - **Clear the field** → catalog sections return.
   - Loading spinner visible during each search; mobile width — bar stacks and stays usable.
3. Report what was checked, what was seen, and anything not verified; include any browser console errors.

What tests do **not** prove: visual layout, the live TVmaze responses, and console errors — all checked manually in the browser (no component test harness exists in this project).
