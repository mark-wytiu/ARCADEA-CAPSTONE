# Merge frontend and backend into one repo — design

## Intent
One repo to run, review and hand in the capstone. Today the React frontend (this repo) and the Express backend (`mark-wytiu/ARCADEA-CAPSTONE-backend`) are glued together as sibling folders by stale scripts.

## Goals
- `frontend/` and `backend/` folders in this repo.
- Backend's 14 commits preserved, minus `node_modules` and `.env` blobs.
- `npm run dev` at the root starts both (backend 5050, frontend 3001).
- README and scripts match the new layout.

## Non-goals
- Vercel settings (user sets Root Directory to `frontend/`).
- Backend hosting / persistence (JSON file writes won't persist on Vercel).
- The missing `/steam/*` proxy route.
- Touching `main`, opening a PR, or changing the old backend repo.

## Findings
- Backend `.env` holds only `PORT=5050`; no secrets to rotate.
- Backend defaults to port 5051 without `.env`; frontend expects 5050.

## Approaches
1. Plain copy, no history: simple, loses 14 commits.
2. `git subtree`: keeps history but bakes `node_modules` blobs into this repo forever.
3. **Chosen:** filter-repo the backend (drop `node_modules`, `.env`, move under `backend/`), merge with `--allow-unrelated-histories`; `git mv` frontend into `frontend/`.
(npm workspaces rejected: CRA/Vercel friction.)

## Decisions
- Root `package.json` uses `concurrently` for `npm run dev`; two separate installs.
- `backend/.env.example` with `PORT=5050`.
- Delete empty `ARCADEA-CAPSTONE-backend/`, `dev.sh`, `start-app.sh`.
- Work lands on `claude/adoring-ritchie-mjmnaw`.
