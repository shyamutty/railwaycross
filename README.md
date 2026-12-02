# Train Timings

A small personal dashboard for keeping verified train timetable information in one place.

## What it shows
- Train name and number
- Scheduled time
- Running days
- Direction
- Source and last verification date (maintained in the data file)

## Add timetable entries

Edit `data/train-timings.json`. Each entry follows this format:

```json
[
  {
    "trainNumber": "12345",
    "trainName": "Example Express",
    "scheduledTime": "08:30",
    "direction": "Towards destination",
    "days": "Daily",
    "source": "Official railway timetable",
    "lastVerifiedAt": "2026-12-02T00:00:00+05:30"
  }
]
```

The example above is only a format illustration, not a real train or verified time. Do not add guessed timings.

## RailRadar live status (optional)

The scheduled GitHub Actions workflow can poll live status for train numbers listed in `data/config.json`. The API key is stored as the GitHub Actions repository secret `RAILRADAR_API_KEY`; it is never included in frontend code.

- Add only verified train numbers to `data/config.json`.
- The live-status API is separate from the timetable. A GPS/status response must not be presented as a scheduled arrival time.
- The workflow runs hourly and can also be started manually from the Actions tab.
- Check the provider's current API documentation and rate limits before enabling polling.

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
