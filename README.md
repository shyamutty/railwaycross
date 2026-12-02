# Train Timings

A small personal dashboard for keeping verified train timetable information in one place.

## What it shows
- Train name and number
- Scheduled departure and arrival time between the configured stations
- Running days and direction
- Source and last verification date

## Current timetable
The timetable is retrieved from RailRadar for both directions. Local/MEMU and express services are included when returned by the station-pair API. The current verified dataset contains four services; it is refreshed automatically.

## RailRadar integration

The scheduled GitHub Actions workflow refreshes the timetable and live train status twice daily. The API key is stored as the GitHub Actions repository secret `RAILRADAR_API_KEY`; it is never included in frontend code.

- Scheduled timings are stored in `data/train-timings.json`.
- Live status snapshots are stored separately in `data/railradar_live.json`.
- The two data sources are intentionally distinct: live GPS/status must not be presented as a scheduled time.
- The workflow can also be started manually from the Actions tab.

## Run locally

```bash
npm install
npm run dev
```

Validate data and build:

```bash
python scripts/validate_data.py
npm run build
```

## Deployment

The `Deploy to GitHub Pages` workflow builds and publishes the site on pushes to `main`. The Vite base path is `/railwaycross/`. Configure **Settings → Pages → Build and deployment → Source: GitHub Actions** if Pages is not enabled.

## Important

Timetables can change. Verify important journey details with official railway sources. Live train position data does not show railway gate status and must never be used to decide whether it is safe to cross.
