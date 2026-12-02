# Train Timings

A personal live-train dashboard for the Baiyyappanahalli (BYPL) ↔ Belandur Road (BLRR) section.

## Dashboard behaviour

- On each page load/reload, the browser calculates Bengaluru local time and selects trains scheduled in the next four hours, plus trains whose scheduled run is currently within the station pair.
- It calls the secure RailRadar Worker only for those selected train numbers.
- Live status is shown separately from the scheduled timetable: current location, next station, delay, and expected arrival where RailRadar provides them.
- There is no refresh button, background polling, or scheduled live-data workflow. Reload the page to fetch again.
- The timetable includes all train categories returned by RailRadar's BYPL↔BLRR station-pair API, including MEMU/local services.

## Secure RailRadar backend setup (one-time)

GitHub Pages is static hosting and must not contain the RailRadar API key. The `worker/` folder contains a Cloudflare Worker proxy.

1. Install Node.js and sign in to Cloudflare:
   ```bash
   npx wrangler login
   ```
2. From the repository root, add the RailRadar key as a Worker secret:
   ```bash
   npx wrangler secret put RAILRADAR_API_KEY --config worker/wrangler.toml
   ```
   Paste the RailRadar key when prompted. Do not put it in GitHub files or frontend environment variables.
3. Deploy the Worker:
   ```bash
   npx wrangler deploy --config worker/wrangler.toml
   ```
   Copy the deployed Worker URL (for example, `https://railwaycross-live.<your-subdomain>.workers.dev`).
4. In GitHub, open **Settings → Secrets and variables → Actions → Variables → New repository variable**:
   - Name: `RAILRADAR_WORKER_URL`
   - Value: the deployed Worker URL
5. Push a commit or run **Deploy to GitHub Pages** from the Actions tab. The Pages build injects this URL as `VITE_RAILRADAR_WORKER_URL`.

The Worker allows the GitHub Pages origin and localhost Vite development origin. It validates train numbers and keeps the API key server-side.

## Data and development

- `data/train-timings.json` contains the last verified schedule returned by RailRadar. It is schedule metadata used to decide which live train endpoints to request; it is not presented as live status.
- `worker/src/index.js` proxies live status requests to RailRadar.
- `scripts/fetch_railradar_timetable.py` can be run manually by a maintainer to refresh the static timetable. It is not scheduled and does not fetch live train status.
- The old scheduled live-status workflow has been removed.

Run locally:

```bash
npm install
npm run dev
```

For local live calls, create `.env.local` with:

```dotenv
VITE_RAILRADAR_WORKER_URL=https://<your-worker-url>
```

Do not put the RailRadar API key in `.env.local`.

Build and validate:

```bash
python scripts/validate_data.py
npm run build
```

## Deployment

The `Deploy to GitHub Pages` workflow publishes the site on pushes to `main`. The Vite base path is `/railwaycross/`. Configure **Settings → Pages → Build and deployment → Source: GitHub Actions** if Pages is not enabled.

## Safety

Timetables and live positions can be delayed or inaccurate. Verify important journey details with official railway sources. Train GPS/status is not a railway gate signal and must never be used to decide whether it is safe to cross.
