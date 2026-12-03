"""Load public/player_history.json into a SQLite database for the queries in sql/."""
from __future__ import annotations

import argparse
import json
import sqlite3
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
STATS = ["pts", "reb", "ast", "stl", "blk", "fgPct", "threePct", "ftPct", "usage", "tsPct"]

SCHEMA = f"""
CREATE TABLE players (
    player_id INTEGER PRIMARY KEY,
    name TEXT NOT NULL
);

CREATE TABLE player_seasons (
    player_id INTEGER NOT NULL REFERENCES players(player_id),
    season TEXT NOT NULL,
    start_year INTEGER NOT NULL,
    team TEXT,
    position_group TEXT,
    age REAL,
    gp INTEGER,
    min REAL,
    {", ".join(f"{stat} REAL" for stat in STATS)},
    PRIMARY KEY (player_id, season)
);
"""


def load(history: dict, connection: sqlite3.Connection) -> None:
    connection.executescript(SCHEMA)
    for season in history["seasons"]:
        start_year = int(season["season"][:4])
        for player in season["players"]:
            # The same player shows up in several seasons but gets one row in players.
            connection.execute(
                "INSERT OR IGNORE INTO players VALUES (?, ?)", (player["id"], player["name"])
            )
            connection.execute(
                f"INSERT INTO player_seasons VALUES ({', '.join('?' * (8 + len(STATS)))})",
                (
                    player["id"], season["season"], start_year, player.get("team"),
                    player.get("positionGroup"), player.get("age"), player.get("gp"), player.get("min"),
                    *(player["stats"]["perGame"][stat] for stat in STATS),
                ),
            )
    connection.commit()


def build(output: Path | str = ":memory:") -> sqlite3.Connection:
    history = json.loads((ROOT / "public/player_history.json").read_text(encoding="utf-8"))
    connection = sqlite3.connect(output)
    load(history, connection)
    return connection


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--output", type=Path, default=ROOT / "data/playermatch.sqlite")
    args = parser.parse_args()
    args.output.parent.mkdir(parents=True, exist_ok=True)
    args.output.unlink(missing_ok=True)
    connection = build(args.output)
    rows = connection.execute("SELECT COUNT(*) FROM player_seasons").fetchone()[0]
    print(f"Wrote {rows} player-seasons to {args.output}")


if __name__ == "__main__":
    main()
