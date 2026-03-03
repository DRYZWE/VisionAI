<!-- Copilot instructions for the VisionAI repo -->
# Copilot Instructions — VisionAI

This file gives an AI coding assistant the minimal, actionable context to be productive in this repository.

1) Big picture
- **Architecture:** A small monorepo with a Node/Express backend (under `backend/`) that serves static data from `backend/dados/*.json` and a Create-React-App frontend (under `frontend/painel-gerencial/`).
- **Data flow:** Frontend calls backend HTTP endpoints: `/api/tickets`, `/api/equipe`, `/api/indicadores` (see `backend/index.js`). Backend reads JSON files (synchronous `fs.readFileSync`) from `backend/dados` and returns them as JSON.
- **Why:** The backend is intentionally simple: it acts as an API shim over local JSON files and a placeholder for future scraping automation (Puppeteer/Selenium). There is a scheduled cron job (`node-cron`) that currently logs a simulated collection.

2) How to run / developer workflows
- **Run backend (development):** from repository root or `backend/` folder: `node backend/index.js` (or `cd backend; node index.js`). Optionally set `PORT` env var: `PORT=3001; node backend/index.js` (Windows PowerShell: `set` or use `$env:PORT = '3001'; node index.js`).
- **Run frontend (development):** `cd frontend/painel-gerencial; npm start` — uses Create React App (`react-scripts start`).
- **Build frontend:** `cd frontend/painel-gerencial; npm run build`.
- **Notes:** root `package.json` contains shared dependencies and `nodemon` in `devDependencies`, but `backend/package.json` has no `start` script. When adding scripts, prefer explicit `start`/`dev` scripts in `backend/package.json`.

3) Important files and patterns (examples)
- **Backend API endpoints:** `backend/index.js` — look at the `lerArquivoJson` helper and the three `/api/*` routes. Example: the tickets endpoint returns the contents of `backend/dados/tickets.json`.
- **Data files:** `backend/dados/equipe.json`, `backend/dados/indicadores.json`, `backend/dados/tickets.json` — treat these as the canonical source used by the API.
- **Frontend components:** `frontend/painel-gerencial/src/components/*` (e.g. `Equipe.js`, `Indicadores.js`, `tickets.js`) — these components call the backend endpoints and render charts/arrangements.

4) Project-specific conventions and gotchas
- **Synchronous JSON reads:** Backend uses `fs.readFileSync` and `JSON.parse`. Avoid introducing long-running synchronous work on request paths; prefer async I/O or caching if adding heavy processing.
- **Ports and CORS:** The backend enables `cors()` unconditionally. Default backend port is `3000` (see `PORT` fallback) — check for port conflicts with CRA (frontend default `3000`). Confirm which port your frontend uses; the backend comments mention `3001` for React in some setups.
- **Scheduling:** `node-cron` schedules `coletarDados()` at `09:00` and `15:00` Sao_Paulo time. The function currently only logs; changes here may update JSON files.
- **Dependencies split:** Some dependencies live in the root `package.json` (React, Chart.js, Puppeteer, etc). When editing or adding server-side scripts, prefer adding them to `backend/package.json` and keep frontend deps under the frontend package.

5) What AI agents should do and examples
- When adding a new API route, mirror the simple helper pattern in `backend/index.js`: create a `lerArquivoJson()` call and return clear error messages with `res.status(500).json({ erro: ..., detalhe: ... })`.
- If modifying frontend components, follow existing structure in `frontend/painel-gerencial/src/components/*`: use `axios` or `fetch` to call `/api/*`, then map the JSON to chart props used by `react-chartjs-2`.
- Example change: to add a `GET /api/overview` endpoint, implement a small handler in `backend/index.js` that composes `tickets` + `indicadores` and returns a single JSON object; ensure tests or manual checks call `http://localhost:<PORT>/api/overview`.

6) Tests/CI
- There are no repo-level tests configured. Frontend uses CRA test runner defaults. Do not assume tests exist when proposing changes.

7) When to ask the user
- Ask when you need to: preferred backend port, whether to persist changes to `backend/dados` files, or preferred package.json script additions.

8) Quick checklist for PRs
- Add/modify `backend/package.json` scripts when adding server tools.
- Keep frontend changes inside `frontend/painel-gerencial/src/` and update the README if developer commands change.
- When touching data files in `backend/dados`, document changes and avoid race conditions with the cron job.

If anything here is unclear or you want more examples (e.g., sample `backend/package.json` start scripts or a sample integration test), tell me what to add and I will iterate.
