#!/usr/bin/env python3
"""Refresh the scheduled timetable between the configured station pair."""
import json
import os
import sys
import time
import urllib.error
import urllib.request
from datetime import datetime
from pathlib import Path
from zoneinfo import ZoneInfo

ROOT = Path(__file__).resolve().parents[1]
CONFIG = ROOT / "data/config.json"
OUTPUT = ROOT / "data/train-timings.json"
BASE_URL = "https://api.railradar.in/v1/trains/between/{from_code}/{to_code}"
DAY_NAMES = {
    "mon": "Mon", "tue": "Tue", "wed": "Wed", "thu": "Thu",
    "fri": "Fri", "sat": "Sat", "sun": "Sun",
}


def get_json(url, key):
    request = urllib.request.Request(
        url,
        headers={"Authorization": f"Bearer {key}", "Accept": "application/json"},
    )
    with urllib.request.urlopen(request, timeout=30) as response:
        payload = json.loads(response.read().decode("utf-8"))
    if not payload.get("success"):
        raise RuntimeError(f"RailRadar API returned an unsuccessful response for {url}")
    return payload


def format_days(run_days):
    days = [DAY_NAMES[d.lower()[:3]] for d in run_days if d.lower()[:3] in DAY_NAMES]
    if len(days) == 7:
        return "Daily"
    return ", ".join(days) if days else "Check timetable"


def main():
    key = os.environ.get("RAILRADAR_API_KEY", "").strip()
    if not key:
        raise RuntimeError("RAILRADAR_API_KEY is not configured in GitHub Actions secrets.")

    config = json.loads(CONFIG.read_text(encoding="utf-8"))
    stations = config.get("stations", {})
    from_station = stations.get("from", {"code": "BYPL", "name": "Baiyyappanahalli"})
    to_station = stations.get("to", {"code": "BLRR", "name": "Belandur Road"})
    station_pairs = [(from_station, to_station), (to_station, from_station)]

    verified_at = datetime.now(ZoneInfo("Asia/Kolkata")).isoformat(timespec="seconds")
    entries = []
    train_numbers = set()

    for index, (origin, destination) in enumerate(station_pairs):
        url = BASE_URL.format(
            from_code=origin["code"].upper(),
            to_code=destination["code"].upper(),
        )
        payload = get_json(url, key)
        data = payload.get("data", {})
        trains = data.get("trains")
        if not isinstance(trains, list):
            raise RuntimeError(f"Unexpected RailRadar response shape for {origin['code']} to {destination['code']}.")

        for item in trains:
            train = item.get("train") or {}
            origin_timing = item.get("from") or {}
            destination_timing = item.get("to") or {}
            number = str(train.get("number", "")).strip()
            departure = origin_timing.get("departure")
            arrival = destination_timing.get("arrival")
            if not number.isdigit() or not departure or not arrival:
                print(f"Skipping incomplete timetable row: {item}", file=sys.stderr)
                continue

            train_numbers.add(number)
            entries.append({
                "trainNumber": number,
                "trainName": train.get("name") or "Unknown train",
                "trainType": train.get("type") or train.get("category") or "Train",
                "fromStation": origin["code"].upper(),
                "departureTime": departure,
                "toStation": destination["code"].upper(),
                "arrivalTime": arrival,
                "direction": f"{origin['code'].upper()} → {destination['code'].upper()}",
                "days": format_days(train.get("runDays") or []),
                "source": "RailRadar API scheduled timetable",
                "lastVerifiedAt": payload.get("meta", {}).get("timestamp") or verified_at,
            })

        print(f"{origin['code']} → {destination['code']}: received {len(trains)} train(s).")
        if index == 0:
            # Keep the two requests comfortably below the provider's burst limit.
            time.sleep(7)

    if not entries:
        raise RuntimeError("RailRadar returned no usable trains in either direction; existing timetable was not changed.")

    entries.sort(key=lambda row: (row["fromStation"], row["departureTime"], row["trainNumber"]))
    OUTPUT.write_text(json.dumps(entries, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")

    config["stations"] = {
        "from": {"code": from_station["code"].upper(), "name": from_station["name"]},
        "to": {"code": to_station["code"].upper(), "name": to_station["name"]},
    }
    config["trainNumbers"] = sorted(train_numbers)
    CONFIG.write_text(json.dumps(config, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    print(f"Saved {len(entries)} timetable row(s) for {len(train_numbers)} unique train(s).")


if __name__ == "__main__":
    main()
