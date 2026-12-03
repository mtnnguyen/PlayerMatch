-- The same persistence miss, but only for the top 10% of scorers.
-- Players are ranked by points in the season before the held-out one,
-- which is how the trainer defines its top-scorer group.
WITH holdout AS (
  SELECT
    this_season.pts AS source_pts,
    ABS(next_season.pts - this_season.pts) AS pts_miss,
    ABS(next_season.reb - this_season.reb) AS reb_miss,
    ABS(next_season.tsPct - this_season.tsPct) AS ts_miss
  FROM player_seasons AS this_season
  JOIN player_seasons AS next_season
    ON next_season.player_id = this_season.player_id
   AND next_season.start_year = this_season.start_year + 1
  WHERE next_season.season = '2025-26'
),
ranked AS (
  SELECT *,
    ROW_NUMBER() OVER (ORDER BY source_pts DESC) AS scoring_rank,
    COUNT(*) OVER () AS group_size
  FROM holdout
)
SELECT
  COUNT(*) AS players,
  ROUND(AVG(pts_miss), 3) AS pts_mae,
  ROUND(AVG(reb_miss), 3) AS reb_mae,
  ROUND(AVG(ts_miss), 3) AS ts_mae
FROM ranked
WHERE scoring_rank <= ROUND(group_size * 0.1);
