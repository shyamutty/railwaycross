# Kaggadasapura Railway Crossing

An open-source community project for documenting train movements and railway-gate status around the Kaggadasapura level crossing, Bengaluru.

> **Important:** This repository is a community information project, not an official railway feed. It does not currently receive verified live train-running or gate-state data. Never rely on it for road-safety decisions or to decide when to cross railway tracks. Obey railway signals, barriers and staff instructions.

## Project goals
- Publish a clear, mobile-friendly crossing information dashboard.
- Establish a verifiable, timestamped data format for train observations.
- Add automated validation and deployment through GitHub Actions.
- Document data sources and the process for requesting official information.

## Location scope
The initial scope is Kaggadasapura, Bengaluru, around the crossing referred to in project planning as **LC136**. The exact official crossing identifier, railway section, coordinates and jurisdiction must be confirmed from an authoritative railway source before being treated as verified.

## Repository layout
- `web/`: React + TypeScript + Vite dashboard.
- `data/`: configuration and sample observations (no invented live timetable).
- `scripts/`: Python validation utilities.
- `docs/`: data policy, collection plan and RTI draft.
- `.github/workflows/`: validation and Pages deployment.

## Run locally
```bash
npm install
npm run dev
```

## Validate data
```bash
python -m pip install -r requirements.txt
python scripts/validate_data.py
```

## Contributing
See [CONTRIBUTING.md](CONTRIBUTING.md). All observations should include source, observation time, collection time and confidence. Do not publish personal information or unverified claims as facts.

## Disclaimer
This project is independent and is not affiliated with Indian Railways, South Western Railway, Bengaluru Division, or any government agency.