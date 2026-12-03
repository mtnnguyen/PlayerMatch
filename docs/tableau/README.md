# Tableau Public dashboard

Two files here feed the dashboard. Both come from the project's real data.

- `player_seasons.csv` has one row per eligible player per season, 2020-21 to 2025-26 (2,488 rows). It is built by `python scripts/export_tableau.py` from the SQL query `sql/07_tableau_export.sql`. `pts_change` is blank when the player was not eligible the season before. Some players have `position_group` = Unknown because the source had no position for them.
- `../case-study.csv` has the held-out backtest: model and persistence MAE for each stat, for all players and for the top 10% of scorers.

## Build steps

1. Make a free account at public.tableau.com and install Tableau Public (desktop).
2. Open it and connect to `player_seasons.csv` (Text file). Add `case-study.csv` as a second data source.
3. Sheet "League shape": put `Usage` on Columns and `Ts Pct` on Rows, `Name` on Detail, and `Season` on Filters (show the filter, single value). Add `Name` to Tooltip.
4. Sheet "Player trend": put `Season` on Columns and `Pts` on Rows as a line, `Name` on Color, and `Name` on Filters (show the filter, multiple values) so you can compare two players.
5. Sheet "Model vs last season": switch to `case-study.csv`. Put `Target` on Columns, `Measure Values` on Rows with only `Model Mae` and `Baseline Mae`, `Measure Names` on Color, and `Group` on Filters. Lower bars are better; for the top-10% group, TS% and REB are where last season wins.
6. Make a Dashboard, drag the three sheets in, and add a one-line title for each in your own words.
7. File, Save to Tableau Public. Copy the link and put it in the main README next to the live app link.

TODO (Martin): add the published Tableau Public link to the README once it is live.
