# TypeScript Migration Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Convert the frontend and backend from JavaScript to strict TypeScript without changing what the app does.

**Architecture:** The backend becomes ES modules in `.ts` files that Node runs directly (no build step). The frontend is renamed in one go, then typed area by area until `tsc` reports zero errors, and only then does `tsc` guard the build. The two packages deploy separately, so each keeps its own `Game` type.

**Tech Stack:** TypeScript 7, Node 22.18+, React 18, MUI 5, Vite 8, Vitest 5, Express 4.

**Spec:** None written. The request is "change my app from JS to TS", both parts. The approach was tried in a throwaway copy on 2026-12-26: renamed frontend builds and passes 17/17 tests with 211 strict errors; the converted backend answered the same as the JS one on every route tried.

## Global Constraints

- Branch `claude/nice-pasteur-2tfsu3`. No PR unless asked.
- No behaviour changes. Bugs found on the way are reported, not fixed here.
- `strict: true` in both packages. No `@ts-ignore` or `@ts-expect-error`. `any` is allowed only for the two cached-response values in `services/api.ts`.
- New packages are dev-only: `typescript` and `@types/*`. `@types/react` and `@types/react-dom` stay on 18, `@types/react-window` on 1, `@types/express` on 4, `@types/node` on 22.
- Rename with `git mv`, and commit renames before editing contents, so `git log --follow` and blame keep working.
- `frontend/scripts/print-lighthouse-metrics.cjs` stays JS (standalone dev script).
- Node floor becomes `>=22.18` for the backend (first 22.x that runs `.ts` without a flag). The frontend floor stays `>=22.12`.
- Frontend checks run from `frontend/`: `npx vitest run` (baseline 7 files, 17 tests) and `npm run typecheck`.

## Review Focus

- Three saved games have only `id`, `title` and `genre`. Their game page must still render. Test in Task 5.
- Game ids are a mix of numbers (39) and strings (3). Both must work as ids. Test in Task 3.
- Sorting or searching a list that includes those three sparse games must not crash. Test in Task 4.
- Clearing the star rating makes MUI send `null`. The submitted rating must be `0`. Test in Task 5.
- A backend host on Node older than 22.18 fails at startup. `engines` and the README say so (Tasks 1 and 7); the owner must check the host's Node version before deploying.

---

### Task 1: Convert the backend

**Files:**
- Rename: `backend/index.js` → `backend/index.ts`, `backend/Routes/game.js` → `backend/Routes/game.ts`
- Create: `backend/tsconfig.json`
- Modify: `backend/package.json`, `backend/package-lock.json`

**Interfaces:** Produces the same HTTP API as before. Nothing is imported by the frontend.

- [ ] **Step 1: Record the current responses.** Save this as `probe.sh` in a scratch directory outside the repo. The POST writes to `Data/Allgames.json`, so the script restores it.

  ```bash
  # usage: probe.sh "<start command>" <output file>   (run from backend/)
  PORT=5061 $1 >/dev/null 2>&1 & pid=$!
  sleep 2
  J='content-type: application/json'
  {
    for u in /health /games /games/1 /games/5qp1flzlv5vbgty /games/nope /zzz; do
      echo "$u $(curl -s -w ' %{http_code}' localhost:5061$u)"
    done
    curl -s -w ' %{http_code}\n' -H "$J" -d '{"title":"T","genre":"RPG","price":5,"platform":"PC"}' localhost:5061/games | sed 's/"id":"[^"]*"/"id":X/'
    curl -s -o /dev/null -w '%{http_code}\n' -H "$J" -d '{bad' localhost:5061/games
  } > "$2"
  kill $pid
  git checkout -- Data/Allgames.json
  ```

  Run `npm ci`, check `git status --short Data` prints nothing, then `bash <scratch>/probe.sh "node index.js" <scratch>/before.txt`.
  Expected: the POST line ends in `201`, the bad-JSON line is `500`.
- [ ] **Step 2: Rename both files with `git mv` and commit** (`refactor: rename backend files to .ts`).
- [ ] **Step 3: Install types.** `npm i -D typescript @types/node@22 @types/express@4 @types/cors @types/uniqid`
- [ ] **Step 4: Create `backend/tsconfig.json`:**

  ```json
  {
  	"compilerOptions": {
  		"target": "ES2023",
  		"module": "nodenext",
  		"strict": true,
  		"noEmit": true,
  		"skipLibCheck": true,
  		"erasableSyntaxOnly": true,
  		"verbatimModuleSyntax": true,
  		"allowImportingTsExtensions": true,
  		"types": ["node"]
  	},
  	"include": ["index.ts", "Routes"]
  }
  ```
- [ ] **Step 5: Update `backend/package.json`:** `"type": "module"`, `"main": "index.ts"`, `"engines": { "node": ">=22.18" }`, and scripts `start`: `node index.ts`, `dev`: `node --watch index.ts` (nodemon was never a dependency), `typecheck`: `tsc`. Then run `npm install` so the lockfile picks up `engines`.
- [ ] **Step 6: Convert the code.**
  - `index.ts`: `import "dotenv/config"` first, then `cors`, `express`, and `gameRoutes from "./Routes/game.ts"` (Node needs the extension). The error handler becomes `(err: Error, _req: Request, res: Response, _next: NextFunction)`, using `type` imports from express. Keep all four parameters, because Express recognises error handlers by their count.
  - `Routes/game.ts`: `import` for `node:fs`, `express`, `uniqid`; `export default router`; `readGame(): Game[]`, reading with `"utf8"`. Leave `game.id == req.params.id` as `==`, because ids can be numbers.
  - In `Routes/game.ts`, not exported:

  ```ts
  interface Game {
  	id: string | number;
  	title: string;
  	genre: string;
  	image?: string;
  	releaseDate?: string;
  	price?: string;
  	developer?: string;
  	platforms?: string[];
  	description?: string;
  	publisher?: string;
  	rating?: number;
  }
  ```
- [ ] **Step 7: Verify.** `npm run typecheck` prints no errors. `bash <scratch>/probe.sh "node index.ts" <scratch>/after.txt && diff <scratch>/before.txt <scratch>/after.txt` prints nothing. `git status --short Data` prints nothing.
- [ ] **Step 8: Commit** `refactor: convert backend to TypeScript`.

---

### Task 2: Frontend tooling and rename

**Files:**
- Rename: every `frontend/src/**/*.jsx` → `.tsx` and `*.js` → `.ts`; `frontend/vite.config.js` → `vite.config.ts`
- Create: `frontend/tsconfig.json`
- Modify: `frontend/package.json`, `package-lock.json`, `index.html`, `vite.config.ts`, `.env.example`

**Interfaces:** Produces `npm run typecheck`. Later tasks use the `.ts`/`.tsx` paths.

- [ ] **Step 1: Baseline.** `npm ci && npx vitest run`. Expected: 7 files, 17 tests pass.
- [ ] **Step 2: Rename with `git mv`,** fix the paths that name a file, and commit (`refactor: rename frontend files to .ts/.tsx`):
  - `index.html`: `/src/index.tsx`
  - `package.json` `sideEffects`: `src/index.tsx`
  - `vite.config.ts` `setupFiles`: `./src/setupTests.ts`
  - `.env.example` comments: `vite.config.ts`, `src/utils/imageSources.ts`

  No import statement in `src` includes a `.js` or `.jsx` extension, so none need changing.
- [ ] **Step 3: Install types.** `npm i -D typescript @types/node@22 @types/react@18 @types/react-dom@18 @types/react-window@1`
- [ ] **Step 4: Create `frontend/tsconfig.json`:**

  ```json
  {
    "compilerOptions": {
      "target": "ES2022",
      "lib": ["ES2023", "DOM", "DOM.Iterable"],
      "module": "ESNext",
      "moduleResolution": "bundler",
      "jsx": "react-jsx",
      "strict": true,
      "noEmit": true,
      "skipLibCheck": true,
      "isolatedModules": true,
      "types": ["vite/client", "vitest/globals", "node"]
    },
    "include": ["src", "vite.config.ts"]
  }
  ```
- [ ] **Step 5:** In `vite.config.ts` import `defineConfig` from `vitest/config` (it knows the `test` key). Add script `"typecheck": "tsc"`. **Leave `build` alone:** adding `tsc` now would break deploys until Task 7.
- [ ] **Step 6: Verify.** `npx vitest run` gives 17 passing, `npm run build` succeeds, and `npm run typecheck` fails with about 211 errors, all under `src/`.
- [ ] **Step 7: Commit** `build: add TypeScript to frontend`.

---

### Task 3: Shared types, services and utils

**Files:**
- Create: `frontend/src/types.ts`, `frontend/src/env.d.ts`, `frontend/src/utils/gameId.test.ts`
- Modify: `src/services/api.ts`, `src/services/steamService.ts`, `src/services/steamService.test.ts`, `src/utils/gameId.ts`, `src/utils/imageSources.ts`, `src/index.tsx`, `src/reportWebVitals.ts`

**Interfaces (Produces):**

```ts
// types.ts
export interface Game {
    id?: string | number;
    _id?: string;
    title: string;
    genre?: string;
    image?: string;
    releaseDate?: string;
    price?: string | number | null;
    developer?: string;
    publisher?: string;
    platform?: string;
    platforms?: string[];
    description?: string;
    rating?: number;
}
export type NewGame = Omit<Game, 'id' | '_id'>;

// services/api.ts
clearCache(pattern?: string): void
gameAPI.getAllGames(params?: Record<string, string>): Promise<Game[]>
gameAPI.getGameById(gameId: string | number): Promise<Game>
gameAPI.addGame(gameData: NewGame): Promise<Game>
gameAPI.prefetchGameById(gameId?: string | number): Promise<Game | null>

// services/steamService.ts
export interface SteamGame { appid: number; name: string; img_icon_url: string; playtime_forever?: number; playtime_2weeks?: number }
export interface SteamPlayer { steamid: string; personaname: string; avatarmedium: string; profileurl: string; personastate: number }
export interface ImportedGame extends NewGame { steamAppId: number; playtimeForever?: number; playtime2Weeks: number }
export interface SteamLibrary { playerInfo: SteamPlayer; games: ImportedGame[]; totalGames: number; importedGames: number }
importSteamLibrary(steamIdOrVanity: string): Promise<SteamLibrary>
extractSteamIdFromUrl(url: string): string | null
isValidSteamId(steamId: string): boolean

// utils
getGameId(game: unknown): string | number | undefined
resolveGameImageUrl(raw: unknown): string
getGameImageUrlCandidates(rawSource: unknown, bundledFallbackUrl?: string | null, options?: { cdnWidth?: number }): string[]
```

- [ ] **Step 1: Pin id handling** in `gameId.test.ts` (it passes already; it guards the edit):

  ```ts
  test('getGameId accepts number, string and Mongo-style ids', () => {
      expect(getGameId({ id: 1 })).toBe(1);
      expect(getGameId({ id: '5qp1flzlv5vbgty' })).toBe('5qp1flzlv5vbgty');
      expect(getGameId({ _id: 'abc', id: 1 })).toBe('abc');
      expect(getGameId({ title: 'x' })).toBeUndefined();
      expect(getGameId(null)).toBeUndefined();
  });
  ```
- [ ] **Step 2: Create `types.ts`** as above, and `env.d.ts`:

  ```ts
  import 'axios';

  interface NetworkInformation {
      saveData?: boolean;
      effectiveType?: string;
  }

  declare global {
      interface Window {
          gtag?: (...args: unknown[]) => void;
      }
      interface Navigator {
          connection?: NetworkInformation;
          mozConnection?: NetworkInformation;
          webkitConnection?: NetworkInformation;
      }
  }

  declare module 'axios' {
      interface InternalAxiosRequestConfig {
          metadata?: { startTime: number };
      }
  }
  ```
- [ ] **Step 3: Type the listed files.** Decisions that aren't obvious:
  - `api.ts`: `startTime` uses `Date.now()` on both sides instead of subtracting `Date` objects. `getFromCache` returns `any`; `pendingRequests` is `Map<string, Promise<any>>`.
  - `steamService.ts`: the unused-by-callers `gameDetails` argument gets an interface with optional fields matching what the function reads. The demo branch is `new Promise<SteamLibrary>`.
  - `imageSources.ts`: replace the JSDoc `@param` types with real ones. `modernFormatAlternates` filters with `(u): u is string => u !== null`.
  - `index.tsx`: `document.getElementById('root')!`; `sendWebVital(metric: Metric)`, with `Metric` from `web-vitals`. `reportWebVitals` takes `(metric: Metric) => void`.
- [ ] **Step 4: Verify.** `npm run typecheck | grep -E '^src/(services|utils|types|env|index|reportWebVitals)'` prints nothing. `npx vitest run` gives 18 passing.
- [ ] **Step 5: Commit** `refactor: type services and utils`.

---

### Task 4: App shell and home page

**Files:**
- Modify: `src/Pages/HomePage/HomePage.tsx`, `src/Pages/HomePage/hooks/*.ts`, `src/Components/{GameCard,GameGrid,VirtualizedGameGrid,FilterControls,GameResultsStats,Header,PageStates,RouteErrorBoundary,ScrollToTop}/*`
- Create: `src/Pages/HomePage/hooks/useHomePageFilters.test.ts`

**Interfaces:**
- Consumes: `Game` from `src/types`; `gameAPI`, `getGameId`, `getGameImageUrlCandidates` (Task 3).
- Produces:

```ts
useGamesData(): { games: Game[]; loading: boolean; error: string | null; genres: string[]; platforms: string[]; refetchGames: () => Promise<void> }
useGamePagination<T>(filteredGames: T[])   // handlePageChange: (_event: unknown, value: number) => void
useHomePageFilters(games: Game[])
useSteamImport(onImportComplete?: () => void)   // handleSteamImportComplete: (summary?: Partial<ImportSummary>) => Promise<void>
export interface ImportSummary { successCount: number; failureCount: number }   // in useSteamImport.ts
PageError: { message: string; onRetry?: () => void; retryLabel?: string }
```

- [ ] **Step 1: Pin sparse-game handling** in `useHomePageFilters.test.ts`. Build the wrapper with `React.createElement(MemoryRouter, { initialEntries: [url] }, children)`, since the file is `.ts`:

  ```ts
  const games: Game[] = [
      { id: 1, title: 'Zelda', genre: 'RPG', developer: 'Nintendo', platforms: ['PC'] },
      { id: '5qp1flzlv5vbgty', title: 'Helldiver  2', genre: 'shooter' },
  ];
  // url '/?sortBy=developer'
  test('sorting puts games with a missing field first', …)   // titles: ['Helldiver  2', 'Zelda']
  // url '/?search=nintendo'
  test('search skips games with missing fields', …)          // titles: ['Zelda']
  // url '/?platform=PC'
  test('platform filter skips games without platforms', …)   // titles: ['Zelda']
  ```

  Expected: all three pass before any typing.
- [ ] **Step 2: Type the listed files.** Decisions that aren't obvious:
  - `useHomePageFilters`: `debounce(func: (value: string) => void, delay: number)`; `updateURLParams(updates: Record<string, string | number>)`; change handlers take `(event: { target: { value: string } })`, which fits both MUI `Select` and `TextField`; sorting reads `a[sortBy as keyof Game]`, because `sortBy` comes from the URL.
  - `FilterControls` props: `ReturnType<typeof useHomePageFilters>['filterControlsProps'] & { genres: string[]; platforms: string[]; onSteamImportOpen: () => void }`.
  - `VirtualizedGridCell` props: `GridChildComponentProps<{ games: Game[]; columnCount: number }>` from `react-window`. The container ref is `useRef<HTMLDivElement>(null)`.
  - `RouteErrorBoundary`: `React.Component<Props, State>`, with `Props = React.PropsWithChildren<{ routePath: string }>` and `State = { hasError: boolean; error: Error | null }`.
  - `Header`: `maxWidth="xxl"` isn't an MUI size, so today it applies no limit. `maxWidth={false}` says the same thing.
  - Test mocks: in `useGamePagination.test.ts` use `vi.fn(() => ({ matches: true }) as MediaQueryList)`; in `ScrollToTop.test.tsx` use `vi.mocked(window.scrollTo).mockClear()`.
- [ ] **Step 3: Verify.** `npm run typecheck | grep -vE 'SteamImport/|AddGame/|GamePage'` prints no `error TS` lines, except any in `HomePage.tsx` about `SteamImport` props (Task 6 clears those). `npx vitest run` gives 21 passing.
- [ ] **Step 4: Commit** `refactor: type app shell and home page`.

---

### Task 5: Game page and Add Game form

**Files:**
- Modify: `src/Pages/GamePage/GamePage.tsx`, `src/Components/GamePageDetails/GamePageDetails.tsx`, `src/Components/GamePageDisplay/GamePageDisplay.tsx`, `src/Pages/AddGame/**`
- Rename: `src/Components/GamePageDetails/GamePageDetails.test.ts` → `.test.tsx` (it now renders JSX)
- Create: `src/Pages/AddGame/hooks/useGameForm.test.ts`

**Interfaces:**
- Consumes: `Game`, `NewGame`, `gameAPI`, `getGameId` (Task 3); `PageError`, `PageLoading` (Task 4).
- Produces, from `useGameForm.ts`:

```ts
export type GameFormData = Omit<typeof initialFormData, 'rating'> & { rating: number | null }
export type GameFormErrors = Partial<Record<keyof GameFormData, string | null>>
export type FormChangeEvent = { target: { name: string; value: string } }
getFormattedData(): NewGame
formatPrice(price?: string | number | null): string | null   // in GamePageDetails.tsx
```

- [ ] **Step 1: Pin the two edge cases:**

  ```tsx
  // GamePageDetails.test.tsx
  test('renders a game that only has a title and genre', () => {
      render(<GamePageDetails foundGame={{ id: '5qp1g4vlv5vydzk', title: 'yaqnan', genre: 'sss' }} />);
      expect(screen.getByRole('heading', { name: 'yaqnan' })).toBeInTheDocument();
      expect(screen.queryByText('Price')).not.toBeInTheDocument();
  });
  // useGameForm.test.ts
  test('a cleared rating is submitted as 0', () => {
      const { result } = renderHook(() => useGameForm());
      act(() => result.current.handleRatingChange(null));
      expect(result.current.getFormattedData().rating).toBe(0);
  });
  ```

  Expected: both pass before any typing.
- [ ] **Step 2: Type the listed files.** Decisions that aren't obvious:
  - `GamePage`: `isRenderableGameRecord(data: unknown): data is Game`, because the API answers an unknown id with an empty 200. Read `useParams<{ id: string }>()` and pass `id!` (the route always has it).
  - `GamePageDetails`: `[].concat(...)` can't be typed. Use `[foundGame.platforms ?? foundGame.platform ?? []].flat().filter(Boolean)`.
  - `AddGame`: `styled()` drops MUI's `component` prop, so end `FormTitle` with `as typeof Typography`.
  - Form component props use `GameFormData`, `GameFormErrors` and `(e: FormChangeEvent) => void`.
- [ ] **Step 3: Verify.** `npm run typecheck | grep -E 'AddGame/|GamePage'` prints nothing. `npx vitest run` gives 23 passing.
- [ ] **Step 4: Commit** `refactor: type game page and add-game form`.

---

### Task 6: Steam import dialog

**Files:** Modify `src/Components/SteamImport/SteamImport.tsx`, `src/Components/SteamImport/SteamSetupGuide.tsx`

**Interfaces:**
- Consumes: `SteamLibrary`, `ImportedGame` (Task 3); `ImportSummary` (Task 4).
- Produces: `SteamImport: { open: boolean; onClose: () => void; onImportComplete?: (summary: ImportSummary) => void }`, `SteamSetupGuide: { open: boolean; onClose: () => void }`.

- [ ] **Step 1: Type both files.** State: `error: string | null`, `importData: SteamLibrary | null`, `selectedGames: ImportedGame[]`; timer ref `useRef<ReturnType<typeof setTimeout> | undefined>(undefined)`. In `handleGameSelection` and `selectAllGames`, start with `if (!importData) return;`. The buttons only exist once data has loaded, so this never triggers for a user.
- [ ] **Step 2: Verify.** `npm run typecheck` exits 0 for the whole frontend. `npx vitest run` gives 23 passing.
- [ ] **Step 3: Commit** `refactor: type Steam import`.

---

### Task 7: Guard the build, update docs, check the real app

**Files:** Modify `frontend/package.json`, `README.md`

- [ ] **Step 1:** Set the frontend `build` script to `tsc && vite build`. Vercel runs `npm run build`, so a type error now fails the deploy instead of shipping.
- [ ] **Step 2: Prove the guard works.** Add `const x: number = 'a';` to `src/index.tsx`; `npm run build` must fail with TS2322. Remove it; the build must pass.
- [ ] **Step 3: README.** Node prerequisite becomes `v22.18 or newer`; add TypeScript to the Tech Stack; mention `npm run typecheck` in both packages.
- [ ] **Step 4: Check no JS is left.** `git ls-files frontend backend | grep -E '\.(js|jsx)$'` prints nothing.
- [ ] **Step 5: Drive the app.** Run `npm run dev` from the root and use the preinstalled Playwright at 1440×900 and 390×844. No page may log an uncaught error:
  - `/` lists 12 cards; search, genre filter and page 2 work
  - `/game/1` and `/game/5qp1g4vlv5vydzk` render; `/game/nope` shows "We could not find that game"
  - `/add-game` saves a game and returns home
  - Steam import with `demo` reaches the game selection step

  Then `git checkout -- backend/Data/Allgames.json`, because adding a game writes to it.
- [ ] **Step 6: Commit** `build: typecheck before frontend build` and push the branch.
