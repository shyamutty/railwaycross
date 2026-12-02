#!/usr/bin/env python3
"""Validate repository crossing metadata and observation records."""
import json
from datetime import datetime
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]

def load(path):
    with path.open(encoding="utf-8") as handle:
        return json.load(handle)

def main():
    crossing = load(ROOT / "data/crossing.json")
    observations = load(ROOT / "data/observations.json")
    required = ["name", "locality", "city", "crossingReference", "referenceStatus", "coordinates"]
    missing = [key for key in required if key not in crossing]
    if missing:
        raise SystemExit(f"Missing crossing fields: {', '.join(missing)}")
    if not isinstance(observations, list):
        raise SystemExit("observations.json must contain a JSON array")
    allowed_events = {"gate_closed", "gate_open", "train_passed", "unknown"}
    allowed_confidence = {"low", "medium", "high"}
    for index, item in enumerate(observations):
        for key in ("id", "observedAt", "event", "source", "confidence"):
            if not item.get(key):
                raise SystemExit(f"Observation {index}: missing {key}")
        try:
            datetime.fromisoformat(item["observedAt"].replace("Z", "+00:00"))
        except ValueError as exc:
            raise SystemExit(f"Observation {index}: invalid observedAt") from exc
        if item["event"] not in allowed_events:
            raise SystemExit(f"Observation {index}: unsupported event")
        if item["confidence"] not in allowed_confidence:
            raise SystemExit(f"Observation {index}: unsupported confidence")
    print(f"Validated crossing metadata and {len(observations)} observation record(s).")

if __name__ == "__main__":
    main()