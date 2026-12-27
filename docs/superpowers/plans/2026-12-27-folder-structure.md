# Folder Structure Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Give the repo a consistent, conventional layout where a file's location tells you who uses it, with no change in behaviour.

**Architecture:** Keep the existing page-based structure and apply it fully. Code used by one page lives in that page's folder; `src/components/` holds only app-wide UI. The backend gets a `src/` folder so code is separate from the saved library.

**Tech Stack:** React 18, TypeScript 7, Vite 8, Vitest 5, Sass, Express 4, Node's test runner.

**Spec:** No separate spec. The request was: "organize my app folder structure ... as properly as possible, should look like a senior engineer would." The decisions are below.

## What's wrong today

- Folder casing is mixed: `Components/`, `Pages/`, `Assets/`, `Routes/`, `Data/` next to `services/`, `utils/`, `hooks/`.
- `Components/` looks shared, but 7 of its 12 folders serve only one page.
- Two of those "shared" components import from `Pages/HomePage/hooks`, so dependencies point backwards.
- Three logo files are unused, the cover placeholder is called `1784571.png`, and `frontend/.vercel/` is committed although its own README says not to.

## Target layout

```
backend/
  src/
    index.ts
    routes/            games.ts, steam.ts, steam.test.ts
  data/games.json      (Task 3, needs approval)
frontend/src/
  App.tsx, index.tsx, types.ts, ...     unchanged
  assets/              game-placeholder.png
  components/          Footer, Header, PageStates, RouteErrorBoundary, ScrollToTop
  pages/
    AddGame/           components/, hooks/   (contents unchanged)
    GamePage/          components/  GamePageDetails, GamePageDisplay
    HomePage/          hooks/
                       components/  FilterControls, GameCard, GameGrid (+ VirtualizedGameGrid),
                                    GameResultsStats, SteamImport, HeroSection.tsx
    NotFoundPage/
  services/  styles/  utils/            unchanged
```

## Global Constraints

- Moves, renames and import paths only. No logic, markup or style edits.
- Use `git mv` so history follows each file. Rename case through a temporary name, because macOS and Windows disks ignore case.
- Imports: relative inside a page or component folder; `@/` (= `frontend/src/`) for `types`, `services`, `utils`, `styles`, `assets` and shared `components`. Files directly in `src/` keep `./`.
- `pages` may import `components`. `components` never imports `pages`.
- `npm start`, `npm run dev`, `npm test`, `npm run typecheck` and `npm run build` keep their names.
- Baseline to match: 4 backend tests, 31 frontend tests in 10 files, clean typecheck and build.

## Left alone on purpose

- `frontend/public/Game-Images/`: these paths are stored inside every game record, so renaming it would break covers in any library already saved elsewhere.
- Older plans in `docs/superpowers/`: they are a record of past work, so they keep the old paths.
- `react-slick` and `react-responsive-carousel` are unused dependencies, but removing them is not a folder change.

## Review Focus

1. **The saved library.** Renaming `Data/Allgames.json` can orphan games on a deployed disk or conflict with uncommitted local ones. Isolated in Task 3.
2. **Case-insensitive disks.** An existing Mac or Windows clone must not end up with half-renamed folders. Task 1 renames in two steps; a clone still showing old casing after pulling should be recloned, once its local data and `.env` are saved.
3. **Hosts that bypass npm.** A host running `node index.ts` directly will fail; it must use `npm start` or `node src/index.ts`. Task 2 checks `npm start`.
4. **Missing assets.** A bad path to the placeholder must fail the build. Checked in Task 1.
5. **CSS order.** Vite orders the HomePage bundle by path, so its rules get reordered. Task 1 compares the rendered pages.

---

### Task 1: Frontend layout

**Files:**
- Move: everything in `frontend/src/{Components,Pages,Assets}` as in the target layout
- Modify: `frontend/vite.config.ts`, `frontend/tsconfig.json`, imports in moved files and `App.tsx`, `frontend/src/styles/THEME_GUIDE.md`, `.gitignore`, `README.md`
- Delete: `frontend/src/logo.svg`, `frontend/src/Assets/ARCADEA-logo.png`, `frontend/src/Assets/Images/ARCADEA-Logo.png`
- Untrack: `frontend/.vercel/`

**Interfaces:**
- Consumes: nothing
- Produces: alias `@/*` → `frontend/src/*`. No exported name changes.

- [ ] **Step 1: Save the current build for comparison**

Run in `frontend/`: `npm run build && cp -r build <scratch>/old-build`

- [ ] **Step 2: Move the files** (from the repo root)

```bash
cd frontend/src
git rm -q logo.svg Assets/ARCADEA-logo.png Assets/Images/ARCADEA-Logo.png
git mv Components c_ && git mv c_ components
git mv Pages p_ && git mv p_ pages
git mv Assets a_ && git mv a_ assets
git mv assets/1784571.png assets/game-placeholder.png
H=pages/HomePage/components
for d in FilterControls GameCard GameGrid GameResultsStats SteamImport; do git mv components/$d $H/$d; done
git mv components/VirtualizedGameGrid/VirtualizedGameGrid.tsx $H/GameGrid/
mkdir -p pages/GamePage/components
for d in GamePageDetails GamePageDisplay; do git mv components/$d pages/GamePage/components/$d; done
```

- [ ] **Step 3: See typecheck fail**

Run in `frontend/`: `npm run typecheck`
Expected: FAIL with "Cannot find module" errors

- [ ] **Step 4: Add the alias**

`vite.config.ts` (import `fileURLToPath` from `node:url`):

```ts
resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
```

`tsconfig.json`, in `compilerOptions`:

```json
"paths": { "@/*": ["./src/*"] },
```

- [ ] **Step 5: Rewrite the imports** (in `frontend/`, GNU sed; on macOS use `gsed`)

```bash
grep -rlE "['\"](\.\./){2,}|\./(Components|Pages)/" src | xargs sed -i -E \
 -e "s#(['\"])(\.\./)+(types|services/|utils/|styles/)#\1@/\3#" \
 -e "s#(['\"])(\.\./)+Assets/1784571.png#\1@/assets/game-placeholder.png#" \
 -e "s#(['\"])(\.\./)+Pages/HomePage/hooks/#\1../../hooks/#" \
 -e "s#(['\"])(\.\./)+Components/PageStates/#\1@/components/PageStates/#" \
 -e "s#(['\"])(\.\./)+Components/#\1./components/#" \
 -e "s#\./Components/#./components/#; s#\./Pages/#./pages/#"
sed -i "s#'../VirtualizedGameGrid/VirtualizedGameGrid'#'./VirtualizedGameGrid'#" src/pages/HomePage/components/GameGrid/GameGrid.tsx
```

- [ ] **Step 6: Check the import rules**

Run in `frontend/`:
`grep -rnE "Components/|Pages/|Assets/" src` and `grep -rnE "pages/" src/components`
Expected: no output from either

- [ ] **Step 7: Run typecheck, tests and build**

Run in `frontend/`: `npm run build && npx vitest run`
Expected: build succeeds and emits `game-placeholder-*.png`; 31 tests pass in 10 files

- [ ] **Step 8: Compare the rendered pages**

Serve the old and new builds side by side with the backend running. Use Playwright to screenshot `/`, the Steam dialog, a game page, `/add-game` and an unknown URL at 1400px and 390px wide.
Expected: identical images. If one differs, compare the old build with itself before blaming the move, since cover loading adds noise.

- [ ] **Step 9: Tidy the surrounding files**

- `git rm -r --cached frontend/.vercel`, and add `.vercel` to the root `.gitignore`.
- `THEME_GUIDE.md`: the tree lists `_colors.scss`; the real file is `_tokens.scss`.
- `README.md`: replace the `frontend/src/` part of the tree with:

```
frontend/src/
  pages/        One folder per page, with its own components and hooks
  components/   UI shared across the app
  services/     API and Steam calls
  styles/       Theme and global styles
  utils/        Small helpers
```

- [ ] **Step 10: Commit**

```bash
git add -A && git commit -m "refactor: group frontend code by page"
```

### Task 2: Backend `src/`

**Files:**
- Move: `backend/index.ts` → `backend/src/index.ts`; `backend/Routes/game.ts` → `backend/src/routes/games.ts`; `backend/Routes/steam.ts` and `steam.test.ts` → `backend/src/routes/`
- Modify: `backend/package.json`, `backend/tsconfig.json`, `README.md`

**Interfaces:**
- Consumes: nothing
- Produces: entry point `backend/src/index.ts`, still run from `backend/`, so `.env` and `./Data/Allgames.json` resolve as before.

- [ ] **Step 1: Move the files** (in `backend/`)

```bash
mkdir src
git mv index.ts src/index.ts
git mv Routes src/routes
git mv src/routes/game.ts src/routes/games.ts
```

- [ ] **Step 2: Update the paths**

- `src/index.ts`: import `./routes/games.ts` and `./routes/steam.ts`
- `package.json`: `main` is `src/index.ts`, `start` is `node src/index.ts`, `dev` is `node --watch src/index.ts`
- `tsconfig.json`: `"include": ["src"]`
- `README.md`, the `backend/` part of the tree:

```
backend/
  src/          Server and its game and Steam routes
  Data/         The saved library
```

- [ ] **Step 3: Run typecheck and tests**

Run in `backend/`: `npm run typecheck && npm test`
Expected: typecheck clean, 4 tests pass

- [ ] **Step 4: Check reading and saving through `npm start`**

The game routes have no tests, so check them live. Copy `Data/Allgames.json` to a scratch folder first, and copy it back afterwards.

Run `PORT=5099 npm start`, then `GET /health`, `GET /games`, and `POST /games` with `{"title":"x"}`.
Expected: `{"status":"OK"}`; 42 games; the new game returned with an `id`, and `GET /games` now returns 43. After restoring, `git status` shows no change to the data file.

- [ ] **Step 5: Commit**

```bash
git add -A && git commit -m "refactor: move backend code into src"
```

### Task 3: Rename the data file (only if approved)

Skip this task if a deployed backend keeps its library on a persistent disk, unless someone moves the file there at the same time. Otherwise the server either fails to find its file or starts again from the 42 bundled games.

**Files:**
- Move: `backend/Data/Allgames.json` → `backend/data/games.json`
- Modify: `backend/src/routes/games.ts` (the read and the write), `backend/README.md`, `README.md`

**Interfaces:**
- Consumes: `backend/src/routes/games.ts` from Task 2
- Produces: library path `./data/games.json`, relative to `backend/`

- [ ] **Step 1: Check for unsaved games**

Run: `git status --short backend/Data`
Expected: no output. If the file is modified, stop and ask: those are games someone added.

- [ ] **Step 2: Move the file** (in `backend/`)

```bash
git mv Data d_ && git mv d_ data
git mv data/Allgames.json data/games.json
```

- [ ] **Step 3: Update both paths in `games.ts` and the mentions in the two READMEs**

Run: `grep -rnE "Allgames|Data/" backend README.md --include=*.ts --include=*.md --exclude-dir=node_modules`
Expected: no output

- [ ] **Step 4: Repeat Task 2, Steps 3 and 4, with `data/games.json`**

Expected: the same results

- [ ] **Step 5: Commit**

```bash
git add -A && git commit -m "refactor: rename library file to data/games.json"
```
