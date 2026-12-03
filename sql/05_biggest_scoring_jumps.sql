-- The ten biggest one-season jumps in points per game.
-- LAG looks up the same player's previous season.
WITH with_previous AS (
  SELECT
    player_id,
    season,
    start_year,
    pts,
    LAG(pts) OVER (PARTITION BY player_id ORDER BY start_year) AS previous_pts,
    LAG(start_year) OVER (PARTITION BY player_id ORDER BY start_year) AS previous_year
  FROM player_seasons
)
SELECT
  players.name,
  with_previous.season,
  with_previous.previous_pts,
  with_previous.pts,
  ROUND(with_previous.pts - with_previous.previous_pts, 1) AS change
FROM with_previous
JOIN players USING (player_id)
-- Skip gaps: a jump from 2021-22 to 2023-24 is not one season.
WHERE with_previous.previous_year = with_previous.start_year - 1
ORDER BY change DESC
LIMIT 10;
