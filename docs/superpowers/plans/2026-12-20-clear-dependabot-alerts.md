# Clear Dependabot Alerts Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Close the 100 open Dependabot alerts (3 critical, 49 high, 36 medium, 12 low), all in `frontend/package-lock.json`.

**Architecture:** ~95 alerts come from Create React App's dev toolchain (`react-scripts@5.0.1`: webpack-dev-server, node-forge, websocket-driver, cross-spawn, proxy-addr, svgo…). CRA is deprecated and will never get patched deps, so the fix is to replace it with Vite + Vitest, not to patch lockfile entries. The remaining 5 alerts are real browser-shipped code: `axios@1.9.0` (3, fixed in 1.20.0) and `react-router@6.22.3` (2, fixed only in 7.18.3), handled as plain upgrades.

**Tech Stack:** React 18, MUI 5, Sass, Vite 8, Vitest 5, jsdom, React Router 7, Vercel.

**Spec:** None — derived from the repo's Dependabot alert list (2026-12-20). Backend has zero alerts and is out of scope.

## Global Constraints

- Node floor becomes `>=22.12` (Vitest 5 / jsdom 31 require it). Set `"engines": {"node": ">=22.12"}` in `frontend/package.json`; README "Node.js (v14 or newer)" → "v22.12 or newer". Vercel project Node version must be 22.x (dashboard setting — the user does this).
- Keep the `REACT_APP_` env prefix (`envPrefix: 'REACT_APP_'`) so `.env.local` files and Vercel env vars need no renaming.
- Build output stays in `frontend/build` (`build.outDir: 'build'`) so Vercel config doesn't change.
- Dev port stays 3001 for `npm run dev`; backend default stays `http://localhost:5050`.
- Every existing test keeps passing; none are skipped or deleted.
- Do not touch `backend/`.

## Review Focus

1. **Env vars silently undefined after migration** — any leftover `process.env.X` is `undefined` in Vite, so the API base URL falls back to localhost in production. Pinned by Task 1 Step 6 (grep must return nothing) and a test on `imageSources` CDN template.
2. **Double slash in public asset URLs** — `import.meta.env.BASE_URL` ends in `/`, `PUBLIC_URL` didn't. `/images/x.jpg` must not become `//images/x.jpg` (a protocol-relative URL that 404s). Pinned by Task 1 test `resolves local paths without double slash`.
3. **Deep links 404 on refresh** — `vercel.json` rewrite must still serve `index.html`; verify `/game/1` loads in `vite preview`.
4. **Router v7 behavior shifts** — v7 turns on `v7_relativeSplatPath` and `startTransition` wrapping by default; `useSearchParams` filters on HomePage must still update the URL. Pinned by existing tests plus a manual check in Task 3.
5. **Production build drops web-vitals logging gate** — `NODE_ENV === 'development'` must become `import.meta.env.DEV`, not `MODE`. Covered by Task 1 Step 6 grep.

---

### Task 1: Replace CRA/craco with Vite + Vitest

Kills ~95 alerts. Biggest task; it's one unit because the app doesn't build halfway through.

**Files:**
- Create: `frontend/vite.config.js`
- Move: `frontend/public/index.html` → `frontend/index.html`
- Rename (contain JSX): `src/index.js`→`src/index.jsx`, `src/App.test.js`→`src/App.test.jsx`, `src/Components/GameResultsStats/GameResultsStats.test.js`→`.test.jsx`, `src/Components/ScrollToTop/ScrollToTop.test.js`→`.test.jsx`
- Modify: `frontend/package.json`, `src/setupTests.js`, `src/services/api.js`, `src/App.jsx`, `src/Components/RouteErrorBoundary/RouteErrorBoundary.jsx`, `src/utils/imageSources.js`, `src/services/steamService.test.js`, `src/Pages/HomePage/hooks/useGamePagination.test.js`, `src/Components/ScrollToTop/ScrollToTop.test.jsx`, `frontend/.env.example`, `README.md`
- Delete: `frontend/craco.config.js` (its aliases are imported by 0 files)
- Test: `src/utils/imageSources.test.js`

**Interfaces:**
- Produces: `npm run dev | build | test | preview` scripts in `frontend/package.json`; output in `frontend/build`.

- [ ] **Step 1: Add the failing double-slash test** to `src/utils/imageSources.test.js`

```js
test('resolves local paths without double slash', () => {
  // whatever public helper in imageSources.js wraps line 35 (`${PUBLIC_URL}/${path}`)
  expect(resolveGameImageUrl('images/a.jpg')).toBe('/images/a.jpg');
});
```
Run it under the *current* CRA setup to confirm it passes there (baseline), then keep it.

- [ ] **Step 2: Swap dependencies** in `frontend/`

```bash
npm uninstall react-scripts @craco/craco
npm install -D vite@^8 @vitejs/plugin-react@^6 vitest@^5 jsdom@^31 @testing-library/jest-dom@^8 @testing-library/react@^13 @testing-library/user-event@^13 eslint-plugin-jsx-a11y webpack-bundle-analyzer
```
(Testing libs move from `dependencies` to `devDependencies`.) Scripts: `"start": "vite"`, `"dev": "vite --port 3001"`, `"build": "vite build"`, `"preview": "vite preview"`, `"test": "vitest"`. Delete `eject`. Change `analyze` to `vite build && npx vite-bundle-visualizer` or drop it — dropping is fine. Remove the `eslintConfig` block's `react-app` / `react-app/jest` extends (they came from react-scripts) and keep `plugin:jsx-a11y/recommended` only if an ESLint runner remains; otherwise remove the block — nothing runs it after CRA is gone. Add `engines`.

- [ ] **Step 3: Create `frontend/vite.config.js`**

`plugins: [react()]`, `envPrefix: 'REACT_APP_'`, `build: { outDir: 'build' }`, `server: { port: 3000 }`, `test: { environment: 'jsdom', globals: true, setupFiles: './src/setupTests.js' }`.

- [ ] **Step 4: Move `index.html`** to `frontend/`, replace every `%PUBLIC_URL%` with nothing (`/favicon.ico` etc.), delete the CRA comment block, add `<script type="module" src="/src/index.jsx"></script>` before `</body>`. Do the four renames with `git mv`.

- [ ] **Step 5: Rewrite env access**
  - `process.env.REACT_APP_*` → `import.meta.env.REACT_APP_*`
  - `process.env.NODE_ENV === 'development'` → `import.meta.env.DEV`
  - `process.env.PUBLIC_URL ?? ''` / `|| ''` → `import.meta.env.BASE_URL.replace(/\/$/, '')`
  - `src/setupTests.js`: import `'@testing-library/jest-dom/vitest'`
  - `jest.fn` → `vi.fn`, `jest.mock` → `vi.mock` (3 files)
  - `.env.example` comment: "CRA only exposes…" → "Vite exposes only variables prefixed with REACT_APP_ (see vite.config.js envPrefix)."

- [ ] **Step 6: Verify nothing CRA-shaped is left**

Run: `grep -rn "process.env\|jest\.\|%PUBLIC_URL%\|react-scripts\|craco" src index.html package.json`
Expected: no output.

- [ ] **Step 7: Run tests and build**

Run: `npx vitest run && npm run build && npm audit`
Expected: all tests pass (8 test files), `build/index.html` exists, audit shows only axios + react-router findings.

- [ ] **Step 8: Smoke-check in a browser**: `npm run preview`, load `/`, a game detail deep link, and the Add Game page with the backend running; images and the backdrop must load, no console errors.

- [ ] **Step 9: Commit** — `git commit -m "Replace Create React App with Vite and Vitest"`

### Task 2: Bump axios

**Files:** Modify `frontend/package.json`, `frontend/package-lock.json`

- [ ] **Step 1:** `npm install axios@^1.20.0`
- [ ] **Step 2:** `npx vitest run` — Expected: PASS. Manually add a game and run a Steam import against the local backend (interceptors in `src/services/api.js` are the code the advisories touch).
- [ ] **Step 3:** Commit `"Bump axios to 1.20+ for header-injection and prototype-pollution fixes"`

### Task 3: Upgrade React Router 6 → 7

Only hooks and `Link`/`MemoryRouter` are used (no `redirect()`, loaders or `matchPath`), so this is a version bump, not a rewrite.

**Files:** Modify `frontend/package.json`, lockfile; `src/App.jsx` only if it passes now-removed `future` flags.

- [ ] **Step 1:** `npm install react-router-dom@^7.18.3` (keep the `react-router-dom` import path; v7 still publishes it).
- [ ] **Step 2:** `npx vitest run` — Expected: PASS.
- [ ] **Step 3:** Manual: change sort/filter on HomePage → URL query updates and back button restores it; navigate to a game, refresh, back.
- [ ] **Step 4:** Commit `"Upgrade React Router to v7"`

### Task 4: Confirm alerts are closed

- [ ] **Step 1:** `npm audit` in `frontend/` — Expected: `found 0 vulnerabilities` (or only lows with no fix; list them in the PR).
- [ ] **Step 2:** After push to `main`, re-check: `gh api "repos/mark-wytiu/arcadea-capstone/dependabot/alerts?state=open" --jq length` — Expected: `0` or a short remainder to triage individually.
