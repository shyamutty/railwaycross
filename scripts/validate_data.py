#!/usr/bin/env python3
"""Validate the personal train timetable and RailRadar polling configuration."""
import json
from datetime import datetime
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


def load(path):
    with path.open(encoding="utf-8") as handle:
        return json.load(handle)


def main():
    config = load(ROOT / "data/config.json")
    timings = load(ROOT / "data/train-timings.json")
    numbers = config.get("trainNumbers", [])
    if not isinstance(numbers, list):
        raise SystemExit("trainNumbers must be a JSON array")
    for number in numbers:
        if not isinstance(number, str) or not number.isdigit() or not (4 <= len(number) <= 6):
            raise SystemExit(f"Invalid train number: {number!r}")
    if not isinstance(timings, list):
        raise SystemExit("train-timings.json must contain a JSON array")

    required = (
        "trainNumber", "trainName", "fromStation", "departureTime",
        "toStation", "arrivalTime", "direction", "days", "source", "lastVerifiedAt",
    )
    for index, train in enumerate(timings):
        for key in required:
            if not train.get(key):
                raise SystemExit(f"Train timing {index}: missing {key}")
        if not str(train["trainNumber"]).isdigit():
            raise SystemExit(f"Train timing {index}: invalid trainNumber")
        try:
            datetime.strptime(train["departureTime"], "%H:%M")
            datetime.strptime(train["arrivalTime"], "%H:%M")
            datetime.fromisoformat(train["lastVerifiedAt"].replace("Z", "+00:00"))
        except ValueError as exc:
            raise SystemExit(f"Train timing {index}: invalid time or lastVerifiedAt") from exc

    print(f"Validated {len(timings)} timetable row(s) and {len(numbers)} RailRadar train number(s).")


if __name__ == "__main__":
    main()
