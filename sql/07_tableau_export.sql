-- One flat row per player per season for Tableau: names joined in,
-- and each player's change from the previous season when there is one.
SELECT
  players.name,
  player_seasons.season,
  player_seasons.team,
  player_seasons.position_group,
  player_seasons.age,
  player_seasons.gp,
  player_seasons.min,
  player_seasons.pts,
  player_seasons.reb,
  player_seasons.ast,
  player_seasons.stl,
  player_seasons.blk,
  player_seasons.fgPct,
  player_seasons.threePct,
  player_seasons.ftPct,
  player_seasons.usage,
  player_seasons.tsPct,
  CASE WHEN previous.start_year = player_seasons.start_year - 1
       THEN ROUND(player_seasons.pts - previous.pts, 1) END AS pts_change
FROM player_seasons
JOIN players USING (player_id)
LEFT JOIN player_seasons AS previous
  ON previous.player_id = player_seasons.player_id
 AND previous.start_year = player_seasons.start_year - 1
ORDER BY player_seasons.season, players.name;
