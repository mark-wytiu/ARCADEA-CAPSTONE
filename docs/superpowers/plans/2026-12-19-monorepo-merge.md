# Monorepo Merge Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** One repo with `frontend/` and `backend/`, backend history preserved, one `npm run dev` that starts both.

**Architecture:** Rewrite a throwaway clone of the backend with `git filter-repo` (drop `node_modules`, `.env`; move under `backend/`), merge it with `--allow-unrelated-histories`. `git mv` the frontend into `frontend/`. Root `package.json` runs both with `concurrently`.

**Tech Stack:** git, git-filter-repo (pip), npm, concurrently, CRA/craco, Express.

**Spec:** `docs/superpowers/specs/2026-12-19-monorepo-merge-design.md`

## Global Constraints

- Work only on branch `claude/adoring-ritchie-mjmnaw`; never touch `main`, never open a PR, never push to the old backend repo.
- Backend port 5050, frontend port 3001.
- No `.env`, `node_modules` or `.vercel` content committed from the backend; `frontend/.vercel` stays as is (moves with the app).
- Commit trailers: `Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>` and `Claude-Session: https://claude.ai/code/session_01R44ZjEyd8ZYtrVMEnNkYzb`.

## Review Focus

- Frontend history survives the move: `git log --follow frontend/src/services/api.js` shows pre-move commits.
- Backend history survives: `git log --oneline -- backend | wc -l` ≥ 14 and `git log --all -- backend/node_modules` is empty.
- Backend started from `backend/` finds `./Data/Allgames.json` (paths are cwd-relative) — `npm run dev` must start it with cwd `backend`.
- Frontend `npm run build` still passes from `frontend/` (craco config and aliases moved with it).
- Root `.gitignore` still ignores `.env` and `node_modules` at the new depths.

---

### Task 1: Import backend history under `backend/`

**Files:** Create `backend/**` (via merge). Scratch clone in `/tmp/claude-0/s/397067942436/scratchpad/be`.

**Interfaces:** Produces: commit(s) on the branch containing `backend/index.js`, `backend/Routes/game.js`, `backend/Data/Allgames.json`, `backend/package.json`, `backend/package-lock.json`, `backend/README.md`, `backend/.gitignore`.

- [ ] **Step 1:** `pip install git-filter-repo`; fresh full-depth clone of `https://github.com/mark-wytiu/arcadea-capstone-backend` (branch `develop`) into the scratch dir (`git fetch --depth=1000` if shallow).
- [ ] **Step 2:** In the scratch clone run `git filter-repo --path node_modules --path .env --invert-paths --to-subdirectory-filter backend --force`. Verify: `git log --oneline | wc -l` is 14 and `git ls-files | grep -c node_modules` is 0.
- [ ] **Step 3:** In this repo: `git remote add be-import <scratch path>`, `git fetch be-import`, `git merge --allow-unrelated-histories --no-ff be-import/develop -m "Import backend history under backend/"` (add trailers). Then `git remote remove be-import`.
- [ ] **Step 4:** Verify `ls backend` shows the 7 files above and `git log --oneline -- backend | wc -l` ≥ 14.

### Task 2: Move frontend into `frontend/`

**Files:** Move to `frontend/`: `src/`, `public/`, `scripts/`, `package.json`, `package-lock.json`, `craco.config.js`, `.env.example`, `.vercel/`, `vercel.json`, `.vscode/`. Root keeps `.git`, `.gitignore`, `README.md`, `docs/`, `backend/`.

**Interfaces:** Consumes: Task 1 merge. Produces: `frontend/` that builds standalone.

- [ ] **Step 1:** `git mv` each path above into `frontend/` (create it first); `git rm -r` the empty `ARCADEA-CAPSTONE-backend/`, `dev.sh`, `start-app.sh` (untracked empty dir: just `rmdir`).
- [ ] **Step 2:** In `frontend/package.json` delete the `start-backend` and `start-all` scripts (they point at the old sibling folder).
- [ ] **Step 3:** `cd frontend && npm ci && CI=false npm run build` — expect "Compiled successfully" (warnings OK).
- [ ] **Step 4:** Commit "Move frontend into frontend/" with trailers. Verify `git log --follow --oneline frontend/src/services/api.js | wc -l` > 1.

### Task 3: Root dev script, env example, docs

**Files:** Create root `package.json`, `backend/.env.example`; Modify root `.gitignore`, `README.md`.

**Interfaces:** Produces: `npm run dev` at root; `npm run install:all`.

- [ ] **Step 1:** Root `package.json` (`private: true`) with devDependency `concurrently`, scripts: `install:all` = `npm i && npm i --prefix backend && npm i --prefix frontend`; `dev` = `concurrently -n api,web -c cyan,green "npm run dev --prefix backend" "npm run dev --prefix frontend"`. Backend has `dev` = nodemon, which isn't a dependency: use `npm start --prefix backend` instead.
- [ ] **Step 2:** `backend/.env.example` containing `PORT=5050` and `# FRONTEND_URL=http://localhost:3001` (CORS origin; defaults to `*`).
- [ ] **Step 3:** Root `.gitignore`: `node_modules/`, `.env`, `.DS_Store` (replaces the old frontend-root rules; `frontend/.gitignore` is not needed).
- [ ] **Step 4:** README: replace "Getting Started" with: clone this repo; `npm run install:all`; copy `backend/.env.example` to `backend/.env` and `frontend/.env.example` to `frontend/.env.local`; `npm run dev`; frontend http://localhost:3001, API http://localhost:5050. Fix the Project Structure paths (`frontend/src/...`, `backend/Routes`, `backend/Data`) and the Tech Stack line (JSON file storage, not MySQL). Note: set Vercel Root Directory to `frontend/`.
- [ ] **Step 5:** Verify end to end: `npm run install:all`, `npm run dev` in the background, then `curl -s localhost:5050/health` returns `{"status":"OK"}`, `curl -s localhost:5050/games | head -c 100` returns JSON, `curl -sI localhost:3001` returns 200. Stop only the processes you started.
- [ ] **Step 6:** Commit "Add root dev script, env example, README for monorepo" with trailers; `git push -u origin claude/adoring-ritchie-mjmnaw` (retry up to 4 times on network errors).
