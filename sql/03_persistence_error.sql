-- Persistence guesses that next season equals this season.
-- Its average miss (MAE) on the held-out 2025-26 season, for three stats.
SELECT
  COUNT(*) AS players,
  ROUND(AVG(ABS(next_season.pts - this_season.pts)), 3) AS pts_mae,
  ROUND(AVG(ABS(next_season.reb - this_season.reb)), 3) AS reb_mae,
  ROUND(AVG(ABS(next_season.tsPct - this_season.tsPct)), 3) AS ts_mae
FROM player_seasons AS this_season
JOIN player_seasons AS next_season
  ON next_season.player_id = this_season.player_id
 AND next_season.start_year = this_season.start_year + 1
WHERE next_season.season = '2025-26';
