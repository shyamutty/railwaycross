#!/usr/bin/env python3
"""Fetch configured RailRadar train live-status snapshots in GitHub Actions.

The API key is read from the environment and is never written to disk.
Only timestamped API response data is persisted. This script does not infer
railway-gate state or whether a road user can safely cross.
"""
import json
import os
import sys
import time
import urllib.error
import urllib.request
from datetime import datetime, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
CONFIG = ROOT / "data/config.json"
OUTPUT = ROOT / "data/railradar_live.json"
BASE_URL = "https://api.railradar.in/v1/trains/{number}/live"


def main() -> int:
    config = json.loads(CONFIG.read_text(encoding="utf-8"))
    numbers = config.get("trainNumbers", [])
    if not numbers:
        print("No verified train numbers configured; skipping RailRadar requests.")
        return 0

    key = os.environ.get("RAILRADAR_API_KEY", "").strip()
    if not key:
        raise RuntimeError("RAILRADAR_API_KEY is not configured in GitHub Actions secrets.")

    snapshots = []
    for index, number in enumerate(numbers):
        if not isinstance(number, str) or not number.isdigit() or not (4 <= len(number) <= 6):
            raise ValueError(f"Invalid train number in data/config.json: {number!r}")
        request = urllib.request.Request(
            BASE_URL.format(number=number),
            headers={"Authorization": f"Bearer {key}", "Accept": "application/json"},
        )
        try:
            with urllib.request.urlopen(request, timeout=30) as response:
                payload = json.loads(response.read().decode("utf-8"))
                if not payload.get("success"):
                    raise RuntimeError(f"RailRadar returned an unsuccessful response for train {number}.")
                snapshots.append({
                    "trainNumber": number,
                    "fetchedAt": datetime.now(timezone.utc).isoformat(),
                    "httpStatus": response.status,
                    "rateLimitRemainingDay": response.headers.get("X-RateLimit-Remaining-Day"),
                    "payload": payload,
                })
        except urllib.error.HTTPError as exc:
            body = exc.read().decode("utf-8", errors="replace")
            print(f"RailRadar returned HTTP {exc.code} for train {number}: {body[:300]}", file=sys.stderr)
            raise
        if index < len(numbers) - 1:
            # Free tier burst limit is 10 requests/minute.
            time.sleep(7)

    OUTPUT.write_text(json.dumps({
        "provider": "RailRadar",
        "generatedAt": datetime.now(timezone.utc).isoformat(),
        "notice": "Train GPS/status is not a crossing gate signal and must not be used for safety decisions.",
        "snapshots": snapshots,
    }, indent=2) + "\n", encoding="utf-8")
    print(f"Saved {len(snapshots)} RailRadar live-status snapshot(s).")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
