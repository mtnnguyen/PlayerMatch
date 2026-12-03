-- One row per player who was eligible in two seasons in a row.
-- These pairs are the forecast's training examples.
SELECT COUNT(*) AS transitions
FROM player_seasons AS this_season
JOIN player_seasons AS next_season
  ON next_season.player_id = this_season.player_id
 AND next_season.start_year = this_season.start_year + 1;
