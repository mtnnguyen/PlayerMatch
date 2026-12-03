-- Eligible players per season (15+ games, 10+ minutes).
SELECT season, COUNT(*) AS players
FROM player_seasons
GROUP BY season
ORDER BY season;
