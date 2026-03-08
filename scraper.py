"""STL Stick & Puck Radar data builder.

This starter script turns rink-specific schedule scraping into two artifacts:
1. data/sessions.json for the dashboard
2. data/stick_and_puck.ics for Apple Calendar subscriptions

It is intentionally conservative. Each rink has its own parser stub so you can harden
one source at a time instead of building a glorious bowl of parsing spaghetti.
"""
from __future__ import annotations

from dataclasses import asdict, dataclass
from datetime import datetime
from pathlib import Path
import json

DATA_DIR = Path(__file__).parent / "data"


@dataclass
class Session:
    rink_slug: str
    rink_name: str
    title: str
    label: str
    location: str
    start: str
    end: str
    source_url: str


def load_seed_sessions() -> list[Session]:
    payload = json.loads((DATA_DIR / "sessions.json").read_text())
    return [Session(**row) for row in payload]


def build_ics(sessions: list[Session]) -> str:
    lines = [
        "BEGIN:VCALENDAR",
        "VERSION:2.0",
        "PRODID:-//STL Stick & Puck Radar//EN",
        "CALSCALE:GREGORIAN",
        "X-WR-CALNAME:STL Stick & Puck Radar",
        "X-WR-TIMEZONE:America/Chicago",
    ]
    for idx, s in enumerate(sorted(sessions, key=lambda x: x.start), start=1):
        start = datetime.fromisoformat(s.start).strftime("%Y%m%dT%H%M%S")
        end = datetime.fromisoformat(s.end).strftime("%Y%m%dT%H%M%S")
        lines += [
            "BEGIN:VEVENT",
            f"UID:session-{idx}@stl-stick-puck-radar",
            "DTSTAMP:20260308T000000Z",
            f"DTSTART;TZID=America/Chicago:{start}",
            f"DTEND;TZID=America/Chicago:{end}",
            f"SUMMARY:{s.title}",
            f"LOCATION:{s.location.replace(',', '\\,')}",
            f"URL:{s.source_url}",
            "END:VEVENT",
        ]
    lines.append("END:VCALENDAR")
    return "\n".join(lines) + "\n"


def write_outputs(sessions: list[Session]) -> None:
    DATA_DIR.mkdir(exist_ok=True)
    (DATA_DIR / "sessions.json").write_text(json.dumps([asdict(s) for s in sessions], indent=2))
    (DATA_DIR / "stick_and_puck.ics").write_text(build_ics(sessions))


if __name__ == "__main__":
    sessions = load_seed_sessions()
    write_outputs(sessions)
    print(f"Wrote {len(sessions)} sessions to {DATA_DIR}")
