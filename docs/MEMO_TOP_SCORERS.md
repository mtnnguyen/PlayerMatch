# Memo: How far to trust next-season projections for top scorers

**To:** A general manager (sample memo)
**From:** Martin Nguyen
**Re:** Using PlayerMatch forecasts when planning around high-volume scorers

## Short answer

For a team's highest scorers, use the model's projections for points, assists and usage. For true shooting and rebounds, treat last season's number as the better starting point and use the model only as a second opinion. In the one season I could test, the model was less accurate than simply repeating last season for those two stats in this group.

## What I tested

I trained a model on six NBA seasons (2020-21 to 2025-26) to predict five stats one season ahead. I hid the 2025-26 season while building it, then checked the forecasts against what really happened. The comparison point is persistence: assume each player repeats last season. A forecast is only worth using if it beats that.

Across all 327 players in the test, the model beat persistence on every stat, by 1.7% for assists up to 10.9% for true shooting.

## What happened with top scorers

The picture changes for the 33 players who were in the top 10% of scorers going into the test season. Average miss per player, lower is better:

| Stat | Model | Last season repeated | Better choice |
| --- | ---: | ---: | --- |
| Points | 2.935 | 3.288 | Model (10.7% better) |
| Assists | 0.804 | 0.870 | Model (7.5% better) |
| Usage rate | 2.148 | 2.442 | Model (12.1% better) |
| True shooting | 2.456 | 2.318 | Last season (model 6.0% worse) |
| Rebounds | 0.873 | 0.773 | Last season (model 13.0% worse) |

The misses also lean in a direction. The model expected top scorers to shoot about 1.0 point worse on true shooting than they did, and to grab about 0.5 more rebounds than they did. In plain terms, it expected stars to be less efficient than they turned out to be.

## How I would use this

When looking at a top scorer's projection, I would read the points, assists and usage numbers as the model's best estimate, with the usual error in mind: 80% of past points forecasts were within 3.5 points per game. For true shooting and rebounds, I would start from last season and only move off it if there is a reason the model cannot see, such as a new role, a change of team or an injury.

## Limits

This is one test season and 33 players, so it shows what happened, not a rule that will always hold. The data only includes players who stayed eligible (15 games and 10 minutes per game) in both seasons, so it says nothing about players who got hurt or lost their spot. The model also has no information about injuries, trades, coaching or teammates. I would recheck this after the next season before changing how a team plans around it.
