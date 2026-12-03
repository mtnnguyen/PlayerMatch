"""Write docs/tableau/player_seasons.csv from the SQLite build for use in Tableau Public."""
from __future__ import annotations

import csv
import importlib.util
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
spec = importlib.util.spec_from_file_location("build_sqlite", ROOT / "scripts/build_sqlite.py")
build_sqlite = importlib.util.module_from_spec(spec)
spec.loader.exec_module(build_sqlite)


def main() -> None:
    connection = build_sqlite.build()
    cursor = connection.execute((ROOT / "sql/07_tableau_export.sql").read_text(encoding="utf-8"))
    output = ROOT / "docs/tableau/player_seasons.csv"
    output.parent.mkdir(parents=True, exist_ok=True)
    with output.open("w", newline="", encoding="utf-8") as handle:
        writer = csv.writer(handle)
        writer.writerow(column[0] for column in cursor.description)
        writer.writerows(cursor)
    print(f"Wrote {output}")


if __name__ == "__main__":
    main()
