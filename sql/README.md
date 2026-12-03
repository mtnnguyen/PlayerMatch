# SQL

These queries run against a SQLite copy of `public/player_history.json`, with one table of players and one row per player per season.

```powershell
python scripts/build_sqlite.py
sqlite3 data/playermatch.sqlite < sql/03_persistence_error.sql
```

Queries 01 to 04 recompute numbers the Python trainer reports: players per season, the 1,651 training transitions, and persistence's held-out error overall and for the top 10% of scorers. `tests/python/test_sql_queries.py` checks that the SQL and the trainer agree. Queries 05 and 06 are lookups (biggest one-season scoring jumps, top scorers each season).
