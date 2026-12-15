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

### Перевірка індикатора завантаження і помилки початкового запиту (за зауваженням ментора)

Інструмент браузера (Claude in Chrome) не керує панеллю DevTools (Network throttling / Block request URL). Тому ті самі умови відтворив на рівні мережі браузера — тимчасовим service worker, що затримував або блокував запити саме до `api.tvmaze.com`. Після перевірки SW знято і файл видалено.

- **Індикатор завантаження:** увімкнув SW, що затримує відповіді `api.tvmaze.com` на 10 с (аналог throttling), і перезавантажив сторінку. Поки дані вантажились, бачив спінер і текст «Завантаження серіалів…» у каталозі, а також «Завантаження…» у блоках «Розклад на сьогодні» і «Нещодавно додані». Шапка і поле пошуку відрендерились одразу.
- Після завершення завантаження індикатори зникли і з'явились картки (72 шт.) — стан завантаження коректно змінюється на дані.
- **Помилка початкового запиту:** перемкнув SW у режим блокування `api.tvmaze.com` (запит відхиляється як мережевий збій) і перезавантажив сторінку. Побачив зрозуміле повідомлення «⚠️ Мережева помилка. Перевірте підключення до інтернету.» у каталозі й у обох блоках бічної колонки. Шапка і пошук лишились на місці, білого екрана немає.
- Окремої кнопки повтору в застосунку немає — відновлення відбувається перезавантаженням сторінки.
- Консоль під час стану помилки чиста: лише службові повідомлення Vite і підказка React DevTools, жодної необробленої помилки (запит обробляється в `try/catch` у `request<T>`).
- **Відновлення:** зняв блокування (прибрав SW) і перезавантажив сторінку — знову з'явилися картки (72 шт.), повідомлення про помилку зникло.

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

## Code review

`/code-review` по пошуку (Feature 2) дав такі знахідки. Рішення по кожній окремо:
- **`visibleCount` «протікав» між різними запитами** (розгорнуте «More shows» лишалося на наступному запиті) — **виправлено**: `key={mode:query}` на секції результатів у `SearchResults.tsx`. Перевірено в браузері (A→14 карток, B, назад A→12).
- **`MIN_PERSON_SCORE` нібито відкидає валідних акторів** — **лишено** (хибне спрацювання): звірка з живим API — Cranston/Ritchson/Ryan мають score 0.5 і проходять поріг.
- **Актор без серіалів показує «нічого не знайдено»** — **лишено**: незначне, валідний актор без серіалів коректно потрапляє на те саме порожнє повідомлення.
- **`useAsync` викликає setState під час рендера** — **лишено**: латентне, у поточному потоці не проявляється.
- **Тонкі обгортки / невикористані поля типів** — **лишено**: nit, без впливу на поведінку.
- **Один `people[0]` при тезках-акторах** — **лишено**: узгоджене рішення Feature 2 (беремо найкращий збіг за score).

## After review

Після рев'ю окремим комітом `0c3080c` («fix: reset search results pagination between queries») усунено протікання пагінації між запитами: єдина постійна секція результатів зберігала `visibleCount` між різними запитами, тож попереднє розгортання «More shows» переносилося на наступний пошук. Рішення — ключ секції за режимом+запитом, щоб вона перемонтовувалася на кожен новий запит. Інших змін після рев'ю пошуку не було.

## Browser check

Запущено dev-сервер (`npm run dev`) і перевірено пошук у браузері (Claude in Chrome, темна тема):
- **За назвою «Reacher»** — заголовок «Результати пошуку», 10 карток; перша картка — Reacher (★ 8.1 · 🔥 100, 2022, Running). Є результати.
- **За актором «Alan Ritchson»** (режим «За актором») — 4 картки серіалів актора: Blue Mountain State, Blood Drive, Titans, Reacher. Є результати.
- **Запит «zzzzzzzz»** — 0 результатів, повідомлення «За запитом "zzzzzzzz" нічого не знайдено».
- **Очищення поля** (кнопка ✕) — повертається каталог (розділ «Популярні», 240 серіалів).
- **Консоль** — без помилок і попереджень; лише службові повідомлення Vite і підказка React DevTools.
- **Не перевірено:** мобільна ширина (рендер-вьюпорт інструмента зафіксований ~1366px); відповіді TVmaze поза наведеними запитами.

# Feature 3

## Prompt

Фіча 3. Світла і темна тема

Контекст: продовжуємо застосунок із Фіч 1–2 (Vite + React + Tailwind CSS).

Що має бути:
1. У шапці є перемикач теми з трьома режимами: «Світла», «Темна», «Системна». Системна слідує налаштуванню ОС (prefers-color-scheme) і змінюється на льоту, якщо користувач змінив тему ОС.
2. Вибір зберігається в localStorage і лишається після перезавантаження сторінки.
3. Без спалаху світлої теми при завантаженні: тема застосовується маленьким інлайн-скриптом у index.html ще до рендеру React.
4. Тема реалізована через dark-варіант Tailwind (клас dark на <html>) і CSS-змінні для кольорів (фон, поверхня картки, текст, акцент, рамки). Компоненти не містять жорстко прописаних кольорів.
5. Встанови властивість color-scheme, щоб скролбари і поля форм теж підлаштовувались під тему.
6. Обидві теми охоплюють усі частини сторінки: шапку, картки, бічну колонку з розкладом, пошук, пагінацію, індикатори завантаження і повідомлення про помилки.
7. Контраст тексту в обох темах відповідає WCAG AA. Перемикач доступний з клавіатури і має aria-label. Зміна теми плавна (transition близько 200 мс), але без анімації для prefers-reduced-motion.

Готово, коли:
- світла тема: світлий фон, темний текст, картки виділені тінню або рамкою;
- темна тема: темний (не чисто чорний) фон, світлий текст, постери і акцентні кольори добре читаються;
- системна тема збігається з налаштуванням ОС;
- після перезавантаження сторінки лишається вибрана тема і немає спалаху іншої теми.

Перевірка:
- Перевір у браузері кожен режим, перезавантаження сторінки і зміну prefers-color-scheme через DevTools (Rendering → Emulate CSS prefers-color-scheme). Покажи, що перевірив, що побачив і чого не перевірив.
- Якщо в консолі є помилки, наведи їх.

Порядок роботи:
- Перед планом спитай мене про все, що незрозуміло.
- Після затвердження плану спершу створи в NOTES.md розділ «Feature 3» з підрозділами Prompt, Plan changes і Plan.
- У Prompt встав цей промпт без змін.
- У Plan changes перелічи українською, що я просив змінити в плані, або напиши None.
- У Plan встав затверджений план без змін, тільки зроби його заголовки на три рівні нижчими.

## Plan changes

Під час уточнювальних питань перед планом узгоджено:
- Перемикач — сегментований контроль із трьох кнопок з іконками (сонце / місяць / монітор), активна підсвічена.
- Токенізувати і статусні кольори (рейтинг, статус, помилка, обране), не лише фон/поверхню/текст/акцент/рамки; у компонентах не лишається жодного жорсткого кольору.
- Акцент лишається sky, адаптований по темах: темна — sky-400, світла — sky-600 (контраст AA).

(Під час реалізації користувач коротко розглянув варіант прибрати кнопку «Системна» і лишити дві, але відмовився від нього — робимо строго за ТЗ, три режими.)

## Plan

#### Feature 3 — Світла і темна тема

##### Context

Застосунок TVmaze (Vite + React 19 + TypeScript + Tailwind **v4.3.5**) зараз жорстко в темній темі. `src/index.css` задає `color-scheme: dark` і фіксовані `#0b1020` / `#e5e7eb` на `body`. Усі компоненти використовують жорстко прописані класи `slate`/`sky` без `dark:`-варіантів і без CSS-змінних.

Мета Фічі 3: перемикач теми (Світла / Темна / Системна) у шапці, збереження вибору, без спалаху теми при завантаженні, реалізація через клас `dark` на `<html>` + CSS-змінні, повне охоплення всіх частин сторінки, контраст WCAG AA, доступність і плавний перехід (крім `prefers-reduced-motion`).

##### Decisions (узгоджено з користувачем)

1. Перемикач — **сегментований контроль**: три кнопки в ряд з іконками (сонце / місяць / монітор), активна підсвічена.
2. Токенізувати **і статусні кольори** (рейтинг, статус, помилка, обране), не лише фон/поверхню/текст/акцент/рамки. У компонентах не лишається жодного жорсткого кольору.
3. Акцент лишається **sky**, адаптований: темна — `sky-400`, світла — `sky-600` (контраст AA).
4. Default-режим, коли нічого не збережено — **Системна**.
5. Ключ localStorage — `tv-theme`.

##### Approach

Механізм v4: семантичні кольорові токени через `@theme inline`, що посилаються на CSS-змінні. Значення змінних задаються у `:root` (світла) та `.dark` (темна). Клас `dark` на `<html>` перемикає набір. Компоненти використовують утиліти на кшталт `bg-surface`, `text-fg`, `border-border`, `text-accent` замість `slate`/`sky`. Модифікатори прозорості (`/60`, `/15`) у v4 працюють з токенами через `color-mix`, тож поточний вигляд зберігається.

###### 1. `index.html` — інлайн-скрипт проти спалаху

У `<head>` (перед `<script type="module" src="/src/main.tsx">`) додати синхронний скрипт:
- прочитати `localStorage.getItem('tv-theme')`; допустимі `light` / `dark` / `system`; за відсутності — `system`;
- обчислити ефективну тему (`system` → `matchMedia('(prefers-color-scheme: dark)').matches`);
- `document.documentElement.classList.toggle('dark', effective === 'dark')`;
- `document.documentElement.style.colorScheme = effective` (світлі/темні скролбари й поля форм).

Обгорнути в `try/catch`, щоб приватний режим із забороненим localStorage не ламав рендер.

###### 2. `src/index.css` — токени, набори тем, перехід

Після `@import "tailwindcss";`:
- `@custom-variant dark (&:where(.dark, .dark *));` — v4-заміна `darkMode: 'class'`.
- `@theme inline { … }` — семантичні токени, що посилаються на змінні (генерують утиліти `bg-*`/`text-*`/`border-*`):
  - `--color-bg`, `--color-surface`, `--color-surface-muted`, `--color-fg`, `--color-fg-muted`, `--color-fg-subtle`, `--color-border`, `--color-border-strong`, `--color-accent`, `--color-success`, `--color-danger`, `--color-rating`, `--color-fav`.
- `:root { color-scheme: light dark; --bg:…; … }` — **світла** палітра: `--bg` slate-50 `#f8fafc`, `--surface` `#ffffff`, `--surface-muted` slate-100 `#f1f5f9`, `--fg` slate-900 `#0f172a`, `--fg-muted` slate-600 `#475569`, `--fg-subtle` slate-500 `#64748b`, `--border` slate-200 `#e2e8f0`, `--border-strong` slate-300 `#cbd5e1`, `--accent` sky-600 `#0284c7`, `--success` emerald-700 `#047857`, `--danger` red-700 `#b91c1c`, `--rating` amber-600 `#d97706`, `--fav` rose-600 `#e11d48`.
- `.dark { --bg:#0b1020; --surface:#0f172a; --surface-muted:#1e293b; --fg:#e5e7eb; --fg-muted:#94a3b8; --fg-subtle:#64748b; --border:#334155; --border-strong:#475569; --accent:#38bdf8; --success:#34d399; --danger:#fca5a5; --rating:#fcd34d; --fav:#fb7185; }` — **темна** палітра (поточний вигляд).
- `body` → `background-color: var(--color-bg); color: var(--color-fg);` (прибрати жорсткі `#0b1020`/`#e5e7eb` і статичний `color-scheme: dark` з `:root`).
- Плавний перехід: глобальне правило `transition: background-color .2s, border-color .2s, color .2s, fill .2s;` на тематичних елементах, обгорнуте `@media (prefers-reduced-motion: no-preference)` (без анімації для reduced-motion).

Контраст перевірити: усі пари `fg*`/`accent`/`success`/`danger` на `bg`/`surface` ≥ 4.5:1 (AA для звичайного тексту).

###### 3. Контекст теми (за зразком `FavoritesContext` + `useFavorites`)

- `src/context/ThemeContext.tsx` — **новий**. `ThemeProvider`: стан `theme: 'light'|'dark'|'system'` (ініціалізація з localStorage, fallback `system`). Ефект: записує `tv-theme`, обчислює ефективну тему, виставляє клас `dark` і `documentElement.style.colorScheme`. Підписка на `matchMedia('(prefers-color-scheme: dark)')` `change`, активна лише коли `theme === 'system'`, для зміни на льоту. Експортує контекст `{ theme, setTheme }`.
- `src/hooks/useTheme.ts` — **новий**. Хук доступу до контексту (дзеркало `src/hooks/useFavorites.ts`).

###### 4. `src/components/ThemeToggle.tsx` — **новий** сегментований контроль

- `role="group"` + `aria-label="Перемикач теми"`; три нативні `<button>` (сонце=Світла, місяць=Темна, монітор=Системна).
- Кожна: `aria-label`, `aria-pressed={theme === value}`, активна з `bg-accent/10 text-accent border-accent`, неактивна з токенами border/fg. Доступ з клавіатури — через нативні кнопки; видиме `focus-visible` кільце (`ring-accent`).

###### 5. `src/App.tsx`

- Обгорнути дерево: `ThemeProvider` зовні `FavoritesProvider` у `App()`.
- Шапку `<header>` (ряд 75–79) зробити flex-рядком: `<h1>` ліворуч, `<ThemeToggle />` праворуч. Замінити `text-slate-50` → `text-fg`, `text-sky-400` → `text-accent`.

###### 6. Рефакторинг кольорів у компонентах (жодних жорстких кольорів)

Замінити класи `slate`/`sky`/статусні на токени за мапінгом:

| Поточний | Токен |
|---|---|
| `bg-slate-900/60` (картки) | `bg-surface/60` |
| `bg-slate-800` (постер, інпут) | `bg-surface-muted` |
| `text-slate-50/100` | `text-fg` |
| `text-slate-400` | `text-fg-muted` |
| `text-slate-500/600` | `text-fg-subtle` |
| `border-slate-700/60` | `border-border` |
| `border-slate-600` | `border-border-strong` |
| `sky-400` (focus/hover/border), `sky-300` (текст) | `accent` (`border-accent`/`text-accent`) |
| `bg-sky-500/10–15` | `bg-accent/10` |
| `amber-300` (рейтинг) | `text-rating` |
| `emerald-500/20` + `emerald-300` (Running) | `bg-success/20 text-success` |
| `bg-slate-600/40 text-slate-300` (не-Running) | `bg-surface-muted text-fg-muted` |
| `red-500/40` + `red-500/10` + `red-200` (помилка) | `border-danger/40 bg-danger/10 text-danger` |
| `rose-600/90` (обране) | `bg-fav` |

Файли: `src/components/ShowCard.tsx` (+вкладений `Poster`), `SearchBar.tsx`, `ShowSection.tsx`, `Loader.tsx`, `ErrorMessage.tsx`, `ScheduleToday.tsx`, `RecentlyAdded.tsx`, `FavoriteButton.tsx`. `Sidebar.tsx`, `SearchResults.tsx` — кольорів не мають (пропустити). `FavoriteButton` `text-white`/`bg-black/50` на обкладинці постера лишити (оверлей поверх зображення, читається в обох темах).

###### 7. NOTES.md — розділ «Feature 3»

Після затвердження плану додати в кінець `NOTES.md` розділ `# Feature 3` з `## Prompt` (промпт дослівно), `## Plan changes` (3 рішення вище українською), `## Plan` (цей план із заголовками, зсунутими на 3 рівні нижче: `# ` → `#### `, `## ` → `##### `, `### ` → `###### `). За зразком Feature 1/2.

##### Files

Нові: `src/context/ThemeContext.tsx`, `src/hooks/useTheme.ts`, `src/components/ThemeToggle.tsx`.
Змінені: `index.html`, `src/index.css`, `src/App.tsx`, `src/components/ShowCard.tsx`, `SearchBar.tsx`, `ShowSection.tsx`, `Loader.tsx`, `ErrorMessage.tsx`, `ScheduleToday.tsx`, `RecentlyAdded.tsx`, `FavoriteButton.tsx`, `NOTES.md`.

##### Verification

1. `npx tsc -b` — без помилок типів.
2. `npm run dev` (порт 5174) — застосунок запускається, консоль чиста.
3. Браузер (Claude in Chrome), перевірити й показати для кожного:
   - Світла: світлий фон, темний текст, картки з рамкою/тінню, постери й акценти читаються.
   - Темна: темний (не чорний) фон, світлий текст, акценти читаються.
   - Системна: збігається з налаштуванням ОС; зміна `prefers-color-scheme` через DevTools → Rendering → Emulate CSS prefers-color-scheme перемикає тему на льоту.
   - Перезавантаження сторінки: вибрана тема лишається, спалаху іншої теми немає.
   - Перемикач доступний з клавіатури (Tab/Enter), має aria-label.
   - Охоплення: шапка, картки, бічна колонка (розклад), пошук, пагінація, лоадер, помилка — всі тематичні.
4. Звіт: що перевірено, що побачив, чого не перевірив (напр. автоматична перевірка контрасту WCAG — оцінка візуальна + за формулою, не інструментом); навести помилки консолі, якщо є.

## Code review

Глобальний прогін `/code-review` по темі (Feature 3):
- **Незахищений `matchMedia`** у `prefersDark`/`setTheme`/системному слухачі — **виправлено**: обгорнуто в `try/catch`, послідовно з рештою коду.
- **Дублювання логіки теми index.html ↔ ThemeContext** — **лишено**: властиве патерну no-flash; додано парні коментарі-синхронізації.
- **Універсальний селектор переходу** — **лишено**: свідомий компроміс (плавні теми + hover).

**Регресія, знайдена при перевірці:** `AbortError: Transition was skipped` у консолі при швидкому переклацуванні тем (нова View Transition переривала попередню, проміс відхилявся без обробника) — **виправлено**: ковтаю `finished`/`ready` заміненого переходу. Перевірено: швидке клацання — консоль чиста.

## After review

Прийняті правки рев'ю (`try/catch` навколо `matchMedia`; усунення регресії `AbortError` ковтанням `finished`/`ready` заміненого переходу) застосовано в межах фічі. Інших змін після `/code-review` не було.

## Browser check

- Світла і темна теми перевірені з вимкненим розширенням примусового темного режиму: кольори точно збігаються з токенами (темна `bodyBg` = `#0b1020`, світла = `#f8fafc`). Охоплено шапку, картки, бічну колонку, пошук, пагінацію.
- Системна тема: протестована на льоту (підміною `prefers-color-scheme`, бо панель DevTools недоступна інструментам) — реальний слухач `ThemeContext` перемикає тему без перезавантаження для обох станів ОС.
- Збереження + без спалаху: після перезавантаження `class="dark"` виставлено інлайн-скриптом ще до React.
- Консоль без помилок (після фіксу AbortError, описаного в Code review вище).
- Примітка: самого руху анімації скриншотом не впіймати (затримка кадру більша за тривалість переходу) — перевіряється живим кліком.

## Implementation notes

- Контраст: виміряні за формулою значення з плану не дотягували до WCAG AA для дрібного тексту, тому скориговано відтінки: світлий акцент sky-600 → **sky-700** (`#0369a1`), світлий рейтинг amber-600 → **amber-700** (`#b45309`), темний `fg-subtle` slate-500 → **#8795ab**. Усі пари тексту тепер ≥ 4.5:1 в обох темах.

## Transition change (after plan)

Користувач попросив ефектніший перехід замість простого 200 мс fade із плану. Реалізовано **круговий розкрив** нової теми з точки кліка на перемикачі (View Transitions API), ~600 мс. Для `prefers-reduced-motion` — миттєво; браузери без підтримки — миттєвий свап + базовий 200 мс fade. Для клавіатури центр анімації = центр кнопки.
Файли: `ThemeContext.tsx` (`document.startViewTransition` + координати/радіус у CSS-змінних `--vt-*`), `ThemeToggle.tsx` (координати кліка), `index.css` (`@keyframes theme-reveal` з `clip-path: circle()`, під `prefers-reduced-motion: no-preference`).

# Feature 4

## Prompt

Фіча 4. Деталі серіалу (модальне вікно)

Контекст: продовжуємо застосунок із Фіч 1–3 (Vite + React + Tailwind CSS, TVmaze API: https://www.tvmaze.com/api). Тема, улюблене і картки вже працюють.

Що зробити:
1. Клік на картку (у каталозі, у бічній колонці і в результатах пошуку) відкриває модальне вікно з докладними даними про серіал. Картка доступна з клавіатури: Enter теж відкриває вікно. Кнопка «В улюблене» на картці не відкриває вікно.
2. Дані бери одним запитом: /shows/:id?embed[]=cast&embed[]=seasons&embed[]=episodes&embed[]=crew&embed[]=nextepisode&embed[]=previousepisode. Додатково, якщо доречно: /shows/:id/images (фон або банер) і /shows/:id/akas (інші назви). Використай наявну функцію запиту до API з Фічі 1.
3. Що показати у вікні:
   - шапка: великий постер (image.original), фоновий банер, якщо є, назва, інші назви (akas);
   - рейтинг і кількість голосів так само, як на картці (за рішенням із Фічі 1);
   - тип (Scripted, Animation тощо), жанри, мова, статус, роки показу (premiered – ended);
   - мережа або стрімінг із країною, розклад ефіру (дні тижня і час), тривалість серії;
   - повний опис (summary) без HTML-тегів;
   - наступна і попередня серія: назва, сезон і номер, дата виходу;
   - сезони: кількість сезонів і серій, список сезонів із роками;
   - актори: фото, ім'я актора і ім'я персонажа (перші 8–12, кнопка «Показати всіх»);
   - творці і ключова команда (crew: Creator, Executive Producer);
   - посилання: офіційний сайт, IMDb (externals.imdb), сторінка на TVmaze;
   - кнопка «В улюблене», синхронізована з карткою.
   Якщо в API є ще корисні дані, запропонуй їх у питаннях перед планом.
4. Поки дані вантажаться, у вікні видно скелетон або індикатор. Якщо запит не вдався, у вікні є повідомлення про помилку і кнопка «Спробувати ще раз».
5. Немає undefined, null і порожніх полів: якщо значення відсутнє, рядок або блок не показується взагалі. Фото без зображення отримують заглушку.
6. Вікно закривається кнопкою ✕, клавішею Esc і кліком по затемненому фону поза вікном. Під час відкритого вікна сторінка позаду не прокручується, фокус переходить у вікно і після закриття повертається на картку. Вікно має role="dialog" і aria-modal.
7. Вікно адаптивне: на мобільному на весь екран із прокруткою вмісту, на десктопі по центру з максимальною шириною. Обидві теми з Фічі 3 виглядають коректно.
8. За зразок візьми компонент картки з Фічі 1 (стилі, заглушка постера, рейтинг, кнопка улюбленого) і хук або утиліту для улюблених.

Готово, коли:
- клік або Enter на будь-якій картці відкриває вікно з даними саме цього серіалу;
- вікно закривається кнопкою, Esc і кліком поза ним, фокус повертається на картку;
- у вікні немає жодного undefined, null, порожнього рядка чи порожнього блоку (перевір на серіалі з повними даними, наприклад Breaking Bad, і на маловідомому з неповними);
- видно індикатор завантаження, а при помилці мережі — повідомлення і кнопку повтору;
- «В улюблене» у вікні і на картці показує той самий стан;
- вигляд коректний у світлій і темній темах, на мобільній і десктопній ширині.

Перевір результат у браузері: покажи, що перевірив, що побачив і чого не перевірив.
Якщо в консолі є помилки, наведи їх.
Перед планом спитай мене про все, що незрозуміло.
Після затвердження плану спершу створи в NOTES.md розділ «Feature 4» з підрозділами Prompt, Plan changes і Plan.
У Prompt встав цей промпт без змін.
У Plan changes перелічи українською, що я просив змінити в плані, або напиши None.
У Plan встав затверджений план без змін, тільки зроби його заголовки на три рівні нижчими.

## Plan changes

Під час уточнювальних питань перед планом та в ході роботи узгоджено:
- Дані вікна — **три паралельні запити** (основний embed + `/shows/:id/images` для банера + `/shows/:id/akas`) через `Promise.allSettled`; додаткові два деградують м'яко (банер/akas зникають, якщо впали), помилку + повтор показує лише падіння основного запиту.
- Додатково до розділу 3 ТЗ показати **кількість серій у кожному сезоні** (рахується з embed `episodes`). Без галереї кадрів і без розширеного блоку наступної/останньої серії.
- Акторів показувати рівно **перші 12** (а не «8–12»), щоб не гадати; далі кнопка «Показати всіх».
- Після закриття модалки скидати `retryKey`/стан, щоб повторне відкриття того ж серіала не показувало стару помилку — досягається тим, що провайдер рендерить модалку лише коли `openId !== null` (при закритті вона розмонтовується).

## Plan

#### Feature 4 — Деталі серіалу (модальне вікно)

##### Context

Застосунок (Vite 6 + React 19 + Tailwind v4 + TS) має каталог, пошук, тему й улюблене (Фічі 1–3). Зараз картка серіалу (`ShowCard`) — це лист без кліку: щоб побачити деталі, користувач нікуди не може перейти. Фіча 4 додає модальне вікно з докладними даними про серіал, яке відкривається кліком або Enter з будь-якої картки (каталог, бічна колонка, результати пошуку), вантажить дані з TVmaze одним основним embed-запитом (+ банер і akas) і синхронізує кнопку «В улюблене» з карткою.

**Рішення користувача:**
1. Дані — **три паралельні запити** через `Promise.allSettled`: основний embed + `/shows/:id/images` (банер) + `/shows/:id/akas` (інші назви). Додаткові два деградують м'яко (банер/akas зникають, якщо впали); помилку + повтор показує лише падіння основного запиту.
2. Додатково до розділу 3 ТЗ — **кількість серій у кожному сезоні** (рахується з embed `episodes`). Без галереї кадрів і без розширеного блоку наступної/останньої серії.

##### Архітектура

Одне модальне вікно, змонтоване один раз на рівні `App`, кероване легким контекстом `ShowDetailsContext`, що віддає `openShow(id)`. Усі місця з картками викликають `openShow(show.id)`. Вікно вантажить деталі через `useAsync`, ключований `[id, retryKey]`, рендериться через `createPortal` у `document.body`, з власною фокус-пасткою, поверненням фокуса, блоком прокрутки й обробкою Esc/кліку по фону.

Контекст (а не прокидання пропсів), бо тригерів модалки троє в різних піддеревах (картки каталогу, два списки в бічній колонці, пошук); проєкт уже двічі використовує цей патерн (`FavoritesContext`, `ThemeContext`).

##### Файли

**Створити:**
- `src/context/ShowDetailsContext.tsx` — провайдер + хук `useShowDetails()` + рендер модалки.
- `src/components/ShowDetailsModal.tsx` — оболонка: портал, фон, фокус/прокрутка/Esc, запит даних, стани loading/error/retry.
- `src/components/ShowDetailsContent.tsx` — наповнення вікна (шапка, мета, опис, серії, сезони, актори, команда, посилання, улюблене); може містити вкладені `Section`/`DetailRow`/`CastGrid`/`PosterImage`.

**Змінити:**
- `src/api/tvmaze.ts` — додати `getShowDetails`, `getShowImages`, `getShowAkas`, `getShowDetailsBundle` + helper вибору банера.
- `src/types/tvmaze.ts` — додати типи (нижче); додати необов'язкові `schedule?`/`externals?` у `Show`.
- `src/App.tsx` — змонтувати `ShowDetailsProvider` **усередині** `FavoritesProvider`.
- `src/components/ShowCard.tsx` — зробити картку клікабельною + доступною з клавіатури через `useShowDetails`.
- `src/components/FavoriteButton.tsx` — додати `e.stopPropagation()` в onClick.
- `src/components/RecentlyAdded.tsx` та `src/components/ScheduleToday.tsx` — рядок відкриває модалку.

##### Деталі реалізації

###### 1. Контекст — `src/context/ShowDetailsContext.tsx`
- Стан: `const [openId, setOpenId] = useState<number | null>(null)`.
- Публічне значення: `{ openShow: (id: number) => void; closeShow: () => void }` (стабільні через `useCallback`), щоб картки не перерендерювались при зміні відкритого id.
- Провайдер рендерить `{children}` і, коли `openId !== null`, `<ShowDetailsModal id={openId} onClose={closeShow} />` (інакше — нічого, щоб ефекти чисто відпрацьовували на кожне відкриття).
- Хук `useShowDetails()` кидає помилку поза провайдером (як `useFavorites`).
- У `App.tsx`: `<ThemeProvider><FavoritesProvider><ShowDetailsProvider><Catalog/></ShowDetailsProvider></FavoritesProvider></ThemeProvider>` — усередині `FavoritesProvider`, бо кнопка улюбленого у вікні викликає `useFavorites()`.
- Зберігаємо лише `id` (не об'єкт `Show`): єдине джерело правди — свіжий embed-запит; не блимає напівпорожня картка.

###### 2. API — `src/api/tvmaze.ts` (повторно використати приватний `request<T>`)
- Основний URL (повторений `embed[]=`, НЕ через кому):
  `/shows/{id}?embed[]=cast&embed[]=seasons&embed[]=episodes&embed[]=crew&embed[]=nextepisode&embed[]=previousepisode`
- `getShowDetails(id) -> request<ShowDetails>`, `getShowImages(id) -> request<ShowImage[]>('/shows/{id}/images')`, `getShowAkas(id) -> request<Aka[]>('/shows/{id}/akas')`.
- `getShowDetailsBundle(id): Promise<ShowDetailsBundle>` (за прикладом `getRecentlyAdded`): `Promise.allSettled([...])`; якщо основний `rejected` — `throw reason` (щоб `useAsync` показав помилку); `images`/`akas` → `fulfilled ? value : []`.
- Helper банера: з масиву images взяти запис `type === 'background'`, `resolutions.original?.url ?? resolutions.medium?.url`, інакше `undefined`.

###### 3. Типи — `src/types/tvmaze.ts` (мінімально під UI; повторно використати `Show`, `ImageSet`, `Network`, `WebChannel`, `Country`, `Person`)
- `Schedule { time: string; days: string[] }` + додати `schedule?: Schedule` у `Show`.
- `Externals { imdb: string | null; thetvdb?: number | null; tvrage?: number | null }` + додати `externals?: Externals` у `Show` (IMDb-лінк: `https://www.imdb.com/title/{imdb}`).
- `Episode { id; name; season: number|null; number: number|null; airdate: string|null; runtime: number|null }`.
- `Season { id; number; name; premiereDate: string|null; endDate: string|null; episodeOrder: number|null }`.
- `Character { id; name; image: ImageSet | null }`.
- `CastMember { person: Person; character: Character }`.
- `CrewMember { type: string; person: Person }`.
- `Aka { name: string; country: Country | null }`.
- `ShowImage { id; type: string; main: boolean; resolutions: { original?: { url }; medium?: { url } } }`.
- `ShowDetails extends Show { _embedded?: { cast?; seasons?; episodes?; crew?; nextepisode?; previousepisode? } }` (кожен ключ необов'язковий).
- `ShowDetailsBundle { show: ShowDetails; images: ShowImage[]; akas: Aka[] }`.

###### 4. Модалка — механіка (React 19, рефи, без бібліотек)
- **Портал:** `createPortal(<backdrop>…</backdrop>, document.body)`.
- **Фокус-пастка + повернення:** на монтуванні зберегти `document.activeElement` у реф; перевести фокус у діалог (кнопка ✕ або контейнер з `tabIndex={-1}`); `onKeyDown` обробляє Tab/Shift+Tab з циклом по фокусованих елементах (запит елементів на момент натискання, бо «Показати всіх» змінює набір); на розмонтуванні — `previouslyFocused?.focus()` (провайдер розмонтовує модалку при закритті). Захоплення вихідного елемента — лише на першому монтуванні, не на зміні `id`.
- **Блок прокрутки:** зберегти і виставити `document.body.style.overflow = 'hidden'`; у cleanup відновити попереднє значення.
- **Esc:** у `onKeyDown` → `onClose()` при `Escape`.
- **Клік по фону:** backdrop `onClick={onClose}`; внутрішня панель `onClick` з `e.stopPropagation()`.
- **ARIA:** контейнер `role="dialog"`, `aria-modal="true"`, `aria-labelledby` на заголовок назви; ✕ з `aria-label="Закрити"`.
- **Стилі (семантичні токени, обидві теми, без `dark:`):** backdrop `fixed inset-0 z-50 bg-black/60 overflow-y-auto flex items-start justify-center sm:items-center`; панель `w-full min-h-full sm:min-h-0 sm:max-w-3xl sm:my-8 sm:rounded-2xl bg-surface text-fg border border-border` — на мобільному на весь екран з прокруткою, на десктопі по центру з макс. шириною. Фокус: `focus:outline-none focus-visible:ring-2 focus-visible:ring-accent`.

###### 5. Повтор (у `useAsync` немає refetch)
- `const [retryKey, setRetryKey] = useState(0)`; `useAsync(() => getShowDetailsBundle(id!), [id, retryKey])`.
- Стан помилки: `<ErrorMessage message={error}/>` + кнопка «Спробувати ще раз» → `setRetryKey(k => k + 1)` (зміна deps → `useAsync` синхронно скидає в loading і повторює).

###### 6. Клікабельні картки
- `ShowCard.tsx`: `const { openShow } = useShowDetails()`; на `<article>` → `onClick={() => openShow(show.id)}`, `role="button"`, `tabIndex={0}`, `aria-label`, `onKeyDown` (Enter — за ТЗ; Space — для `role=button`, з `preventDefault`), `cursor-pointer` + фокус-стиль.
- `FavoriteButton.tsx`: на початку onClick → `e.stopPropagation()` (єдина потрібна зміна тут; інакше кожне перемикання улюбленого відкриває модалку — головний ризик регресії, перевірити явно).
- `RecentlyAdded.tsx` / `ScheduleToday.tsx`: вміст рядка обгорнути в `<button type="button" className="… w-full text-left">` з `onClick={() => openShow(show.id)}` (у ScheduleToday — `item.show.id`); `useShowDetails()` зверху. Enter/Space/фокус — безкоштовно від `<button>`.
- `SearchResults.tsx` / `ShowSection.tsx`: без змін (рендерять `ShowCard`).

###### 7. Що показати (усе з гардами «нема значення → блок не рендериться»)
Шапка: постер `image.original` (fallback 🎬), банер (якщо є), назва, akas; рейтинг `formatRating(rating.average, weight)` (лише коли `average != null`); тип, жанри, мова, статус, роки `premiered–ended` (лише наявні частини); мережа/стрімінг + країна (`getChannel`), розклад (дні+час), тривалість серії (`formatRuntime`); повний опис `stripHtml(summary)` (лише непорожній); наступна й попередня серія (назва, SxxExx, дата) — гард `_embedded?.nextepisode`/`previousepisode`; сезони: `seasons.length` і кількість серій (групування `episodes` за `season`) + список сезонів з роками **і кількістю серій у кожному**; актори: фото+ім'я+персонаж, перші 8–12 + кнопка «Показати всіх»; команда: Creator / Executive Producer (дедуп за `person.id`+`type`); посилання: офіційний сайт, IMDb (`externals.imdb`), сторінка TVmaze (`url`) — лише наявні; кнопка «В улюблене» через `useFavorites()`.

**Стратегія «без порожніх»:** (а) гард кожного блоку перед рендером; `_embedded?.X ?? []`; (б) helper `DetailRow({label,value})`, що повертає `null` при порожньому значенні — усі однорядкові мета-поля через нього; (в) похідні значення санітизуються (роки, рейтинг, опис, розклад, канал+країна, масив посилань); фото без картинки — спільний fallback `PosterImage` (🎬 + «Немає постера»).

##### Verification

1. **Збірка/типи:** `npm run build` (`tsc -b` + `vite build`) + `npm run lint`; `mcp__ide__getDiagnostics` на змінених файлах.
2. **Dev + браузер (claude-in-chrome):** `npm run dev`, керувати застосунком.
3. **Breaking Bad (id 169, повні дані):** відкрити з картки каталогу, рядка бічної колонки і результату пошуку. Перевірити банер+постер, akas, рейтинг, жанри, мережу+країну, розклад, тривалість, повний опис, попередню серію (наступної нема — серіал завершено, має зникнути), сезони з кількістю серій у кожному, сітку акторів + «Показати всіх», команду, посилання (сайт, IMDb `tt…`, TVmaze). Перемкнути улюблене у вікні → кнопка на картці синхронна.
4. **Маловідомий серіал (неповні дані):** без фото/опису/akas/акторів — кожен відсутній блок повністю зникає (жодного порожнього рядка чи «undefined»), заглушки 🎬, консоль без помилок.
5. **Взаємодія/a11y:** Enter і Space відкривають з картки у фокусі; клік по кнопці улюбленого НЕ відкриває модалку; Esc, ✕ і клік по фону закривають; фокус переходить у діалог і повертається на картку; Tab замкнений у вікні; прокрутка фону заблокована й відновлюється.
6. **Помилка/повтор:** offline або поганий id → повідомлення + «Спробувати ще раз»; відновити мережу → клік → вантажиться. Падіння лише images/akas → вікно все одно показується (банер/akas зникають).
7. **Теми + ширина:** BB у світлій і темній, на мобільній (на весь екран) і десктопній (по центру) ширині; `read_console_messages` без помилок у кожному разі.

##### Ризики
- `embed[]=` — тільки повторена масивна форма (не кома); інакше embed-и мовчки зникають. Звірити на живій відповіді BB.
- `resolutions.original/.medium` — об'єкт `{url,width,height}`, читати `.url`. Без `background`-картинки банер зникає.
- akas: `country` може бути `null`; суфікс країни лише коли є; масив може бути `[]`.
- Команда (crew): одна особа під кількома `type`; дедуп за `person.id`+`type`, фільтр ключових ролей.
- embed `episodes` великий (сотні серій) — лише групування за `season` у `useMemo`, повний список не рендерити.
- `nextepisode`/`previousepisode` відсутні на завершених/нових серіалах — гард перед рендером.
- Кількість серій у сезоні — реальний розмір групи (fallback на `episodeOrder`, якщо embed `episodes` порожній).
- `schedule?`/`externals?` у `Show` — необов'язкові, щоб старі `Show[]` (каталог, пошук, улюблене в localStorage) лишались типобезпечними.
- Швидке перемикання карток при відкритому вікні: `useAsync` скидається синхронно (працює), але реф вихідного фокуса ставити лише при першому монтуванні.

##### Після затвердження плану (вимоги ТЗ)
Спершу створити в `NOTES.md` розділ «Feature 4» з підрозділами:
- **Prompt** — вставити промпт користувача без змін.
- **Plan changes** — українською, що користувач просив змінити в плані (або «None»).
- **Plan** — вставити затверджений план без змін, лише опустити заголовки на три рівні нижче.

## Code review

`/code-review` знайшов 6 зауважень (переважно nit/quality). Рішення по кожному:
- **Картка `role="button"` з вкладеною інтерактивною `FavoriteButton` (невалідна ARIA)** — виправлено. Прибрано `role="button"`/`tabIndex` з `<article>`; тригер — окрема оверлейна `<button>` (`absolute inset-0 z-10`, Enter/Space безкоштовно), а `FavoriteButton` піднято на `z-20` над нею. Жоден інтерактивний елемент не вкладено в інший; фокус-кільце через `focus-within`.
- **akas без ліміту і з дублями** — виправлено. Дедуп за назвою + ліміт 8 із «+N».
- **Ефект монтування модалки припускає перемонтування** — виправлено. Додано `key={openId}` на `<ShowDetailsModal>`, тож зміна id гарантовано перемонтовує (scroll-lock, захоплення фокуса, скидання retryKey).
- **`PosterImage` дублює `Poster` з ShowCard** — відхилено. Сигнатури різні (`src: string` проти `ImageSet`, різні розміри/підписи заглушки); об'єднання додає ризик заради малого виграшу.
- **Тернар діапазону років дубльовано (серіал і сезон)** — відхилено. Правила різні (серіал додає « – дотепер» для Running, сезон — ні), спільний helper не покрив би обидва чисто. Дрібниця.
- **`original ?? medium` в кількох місцях** — відхилено. Банер бере з `resolutions` (інша форма, ніж `ImageSet`), тож це не те саме правило; виграш маргінальний.

## After review

Прийняті правки рев'ю застосовано в межах фічі (оверлейний тригер замість `role="button"`, дедуп+ліміт `akas`, `key={openId}`); відхилені знахідки лишено без змін. Окремо після рев'ю виконано браузерну перевірку тригера, яку рев'ю позначало як невиконану (dev-сервер тоді був зупинений) — результат у «Browser check» нижче.

## Browser check

Перевірено у браузері (світла і темна теми), консоль без помилок і попереджень React.
- **Breaking Bad (повні дані):** банер, постер, назва, akas (повний список), ★ 9.2 · 🔥 100, тип/жанри/мова/статус/роки 2008–2019/канал AMC · United States/розклад Sunday о 22:00/60 min, повний опис, попередня серія (наступної нема — завершено), сезони з роками і кількістю серій (5 сезонів · 62 серії), актори з фото.
- **Маловідомий (Breaking Band, N/A):** без банера, без akas, без рядка рейтингу, без секцій «Актори»/«Творці» — порожні блоки зникли; у DOM немає `undefined`/`null`/`NaN`.
- **Взаємодія:** клік і Enter на картці відкривають вікно; клік по серцю НЕ відкриває (stopPropagation); Esc/✕/клік по фону закривають; фокус повертається на картку; прокрутка фону заблокована (`body overflow: hidden`); `role="dialog"`, `aria-modal`, `aria-labelledby`.
- **Повторна перевірка тригера після правки `role="button"` (обидві теми):** на картці «Under the Dome» клік відкриває вікно; Enter з фокуса на картці відкриває вікно; клік по кнопці «В улюблене» вікно НЕ відкриває (лише перемикає обране); вікно закривається кнопкою ✕, клавішею Esc і кліком по затемненому фону; фокус повертається на картку. Підтверджено і в темній, і в світлій темі; консоль без помилок.
- **«В улюблене»:** додано у вікні → серце на картці заповнилось і збережено в `tvmaze:favorites`; прибрано кліком по серцю картки.
- **«Показати всіх»:** Game of Thrones 12 → 42, кнопка «Згорнути».
- **Помилка/повтор:** підміна fetch → «Мережева помилка… » + «Спробувати ще раз»; відновлення → повтор завантажує вміст.
- **Бічна колонка:** клік по елементу «Нещодавно додані» відкриває вікно того серіалу.
- **Теми:** вікно коректне у світлій і темній (семантичні токени).
- **Чого не перевірено інструментом:** реальний мобільний рендер — рендер-вьюпорт інструмента зафіксований на 1280 (як у Фічах 1/3), тож повноекранний вигляд на <640px підтверджено лише класами під `sm:` (панель `w-full min-h-full` без заокруглень), не скриншотом.

## Implementation notes

- **Виправлення під час перевірки:** на десктопі високий вміст вікна обрізався зверху (банер/постер/назва недосяжні). Причина — `flex + items-center + overflow-y-auto` на одному контейнері клампить верх. Рішення: розділено на контейнер прокрутки (`fixed inset-0 overflow-y-auto`) і центрувальне обгортання `flex min-h-full items-start sm:items-center` — верх лишається досяжним, короткі вікна центруються.
- Кількість акторів у TVmaze — лише головний склад: Breaking Bad має 11 (кнопка «Показати всіх» не з'являється, бо ≤12), Game of Thrones — 42 (кнопка є: 12 → 42).
- Рядок рейтингу у вікні показується лише коли `rating.average != null` (на картці ★ N/A лишається).

## Visual fix — смуга при швидкій прокрутці

Користувач помітив напівпрозору смугу на всю ширину, що «засвічувалась» при швидкій прокрутці відкритого вікна, і надіслав відео (≈13.4–13.8с).

**Діагностика по відео.** Через vite відкрив відео в Chrome і покадрово проаналізував яскравість по рядках (canvas 160×90), окремо виміряв бічні зони *поза* вікном. Транзитний спалах (яскравіше за попередній і наступний кадр) знайдено на 13.45с біля нижнього краю екрана (yPct 99), значення 16.1 проти ~1.8 у решти — тобто смуга на всю ширину виходить за межі вікна (крізь неї яскравіше просвічує каталог позаду). Візуально підтверджено на кадрі 13.45с.

**Причина.** Два чинники: (1) кнопка ✕ мала `backdrop-blur` (`backdrop-filter: blur(8px)`) — єдиний backdrop-filter у вікні, Chromium щокадру заново семплює backdrop; (2) ширша — напівпрозорий (`bg-black/60`) `fixed`-оверлей-скролер над «живою» сторінкою дає шов інвалідації фарби на краю вьюпорта під час швидкого скролу (смуга біля низу, а не біля кнопки — тож сам blur не єдина причина).

**Ітерація 1 (недостатньо).** Прибрано `backdrop-blur` з ✕ (фон `bg-black/50`→`bg-black/60`, hover `/70`→`/80`), і оверлей піднято в GPU-шар через `will-change-transform`. Blur прибрати варто було, але `will-change` зробив гірше: промоутнутий напівпрозорий шар при швидкому скролі показував непідготовлені (прозорі) тайли — checkerboarding, і крізь них каталог/колонка просвічували на повну яскравість широкою смугою. Користувач надіслав два скріншоти з цим (смуга то вгорі, то посередині). `[transform:translateZ(0)]` до того не підійшов: Chrome згортав його в 2D-ідентичність.

**Ітерація 2 (справжня причина і правка).** Корінь — один елемент був ОДНОЧАСНО напівпрозорим затемненням І скролером. Напівпрозорий фон, що скролиться поверх «живої» сторінки, неминуче дає шов/прозорі тайли при швидкому скролі. Рішення — розділити шари у `ShowDetailsModal.tsx`:
- Статичний шар затемнення `fixed inset-0 bg-black/60` (НЕ скролиться, завжди повністю растеризований).
- Окремий прозорий скролер `fixed inset-0 overflow-y-auto` (+ клік по фону закриває) поверх нього; панель вікна непрозора (`bg-surface`).
- Прибрано `will-change-transform`.

Смуга (наскрізна яскрава сторінка) зникла. Але лишилось дрібніше: сам прозорий скролер при швидкому скролі показував непідготовлені тайли, і крізь них просвічувало затемнення — вміст «рвався» шматками, потім домальовувався (користувач це помітив).

**Ітерація 3 (фінал — непорушне вікно).** Причина решти — скролився великий напівпрозорий subtree поверх іншого вмісту. Рішення за підказкою користувача («підкладка»): зробити панель непрозорою нерухомою коробкою, а скрол перенести ВСЕРЕДИНУ неї. Структура у `ShowDetailsModal.tsx`:
- Статичний шар затемнення `fixed inset-0 bg-black/60` (як в іт.2).
- Нерухомий центрувальний шар `fixed inset-0 flex items-stretch sm:items-center sm:p-4` (+ клік по фону закриває) — НЕ скролиться.
- Панель `role=dialog`: `relative flex max-h-full w-full flex-col overflow-hidden bg-surface … sm:max-w-3xl` — непрозора, в межах вьюпорта, не рухається.
- Внутрішній скролер `min-h-0 flex-1 overflow-y-auto` з вмістом. Кнопка ✕ `absolute` на панелі (над скролером), лишається закріпленою.

Тепер скролиться обмежена непрозора коробка: будь-який тайл, що не встиг намалюватись, відкриває власний `bg-surface` панелі (surface по surface) — розрив непомітний, вікно не «рветься». Перевірено в браузері: панель 831 ≤ вьюпорт 863 (вміщається), внутрішній скрол (scrollHeight 1800 > client 829), ✕ `position:absolute` і не їде при скролі, закриття ✕/Esc/клік-по-фону працюють, рендер коректний. Збірка і лінт чисті. Остаточне «не рветься» — за живою швидкою прокруткою користувача (GPU-растеризація у статичний кадр не потрапляє). Користувач підтвердив: не рветься.

## Scrollbar styling

Внутрішній скролбар вікна був товстим (дефолтний) — користувач попросив тонкий, без доріжки-підкладки, акуратний. Додано клас `.modal-scroll` в `index.css` (застосовано на внутрішньому скролері): `scrollbar-width: thin` (Firefox) + `::-webkit-scrollbar{width:6px}`, доріжка `transparent`, повзунок — акцентна пігулка `color-mix(in oklab, var(--accent) 50%, transparent)`, що яскравішає до повного `--accent` при наведенні. Адаптується до теми через токен `--accent`. Перевірено у темній і світлій темах (zoom на правий край).
