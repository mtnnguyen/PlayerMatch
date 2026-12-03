-- The top 10% of scorers in every season, with their rank that season.
WITH ranked AS (
  SELECT
    player_id,
    season,
    pts,
    RANK() OVER (PARTITION BY season ORDER BY pts DESC) AS scoring_rank,
    COUNT(*) OVER (PARTITION BY season) AS season_players
  FROM player_seasons
)
SELECT ranked.season, ranked.scoring_rank, players.name, ranked.pts
FROM ranked
JOIN players USING (player_id)
WHERE ranked.scoring_rank <= ROUND(ranked.season_players * 0.1)
ORDER BY ranked.season, ranked.scoring_rank;
