# Kaggadasapura Railway Crossing (LC136)

A community-maintained dashboard and data pipeline for documenting train movements near the Kaggadasapura railway level crossing in Bengaluru.

> **Safety:** This is not an official railway feed and cannot guarantee train arrival times or gate status. Never use it to decide whether it is safe to cross. Obey railway signals, barriers and staff instructions.

## Current implementation
- React + TypeScript + Vite dashboard.
- Python data validation.
- GitHub Actions build and GitHub Pages deployment.
- Optional RailRadar polling from a server-side GitHub Actions workflow. The API key is read only from the `RAILRADAR_API_KEY` secret and is never sent to the browser.
- Crossing identifier LC136 and coordinates remain explicitly provisional/unverified. No train list or live crossing predictions are published until the route and data sources are confirmed.

## Run locally
```bash
npm install
npm run dev
```

Validate the current data:
```python
python scripts/validate_data.py
```

Build:
```bash
npm run build
```

## Enable RailRadar (free tier)
1. Create an account at https://railradar.in/login.
2. In the developer dashboard, enter your mobile number to activate API access and copy the key (the docs say it starts with `rg_`).
3. In this GitHub repository, open **Settings → Secrets and variables → Actions → New repository secret**.
4. Name it `RAILRADAR_API_KEY` and paste the key as its value.
5. Add verified train numbers to `data/config.json` only after confirming that those trains actually pass this crossing and the relevant route/stop relationship.

The published docs currently describe a free tier of **100 requests/month and 10 requests/minute**. Every valid request counts, including unsuccessful responses such as 429. See [Quickstart](https://railradar.in/docs/quickstart) and [rate limits](https://railradar.in/docs/rate-limits).

The scheduled/manual workflow reads the secret on GitHub's runner, polls only configured train numbers and stores timestamped raw responses as repository data. It does not infer gate state from a train GPS point. Do not place the key in frontend code, committed files, or issue comments.

## Data integrity
See [data sources](docs/DATA_SOURCES.md), [data policy](docs/DATA_POLICY.md) and [RTI request draft](docs/RTI_REQUEST_DRAFT.md). Every observation should include its source, observation time (IST), collection time and confidence. Do not publish guesses as facts.

## Deployment
The `Deploy to GitHub Pages` workflow builds and publishes the site on pushes to `main`. The Vite base path is `/railwaycross/`. The workflow uses the GitHub Pages deployment environment; if Pages is not enabled yet, check **Settings → Pages** and select **GitHub Actions** as the source.

## Disclaimer
Independent community project; not affiliated with Indian Railways, South Western Railway, Bengaluru Division or a government agency.
