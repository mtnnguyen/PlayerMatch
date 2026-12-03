-- How many eligible players (15+ games, 10+ minutes) each season has.
SELECT season, COUNT(*) AS players
FROM player_seasons
GROUP BY season
ORDER BY season;
