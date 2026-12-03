# PlayerMatch Model Card

## Purpose

The forecast estimates five per-game stats for the next season: PTS, REB, AST, TS% and USG%. It exists to test one question, whether a trained model beats persistence (next season equals this season), and to show how that was measured. It is an exploratory model, not a guarantee of what a player will do.

## Data

Stats come from the NBA Stats API for the regular seasons 2020-21 through 2025-26. A player-season is eligible with at least 15 games and at least 10 minutes per game. The current build produces 1,651 training examples.

Each example is one eligible player in season t paired with the same player's stats in season t+1, so a player has to be eligible in both seasons to appear.

## Features

The model sees the ten profile stats used elsewhere in the app (PTS, REB, AST, STL, BLK, FG%, 3P%, FT%, USG%, TS%), plus age, minutes per game and games played. It also gets the change from the previous season in PTS, REB, AST, TS%, USG% and minutes, a flag for whether a prior eligible season exists, and the number of eligible seasons on record.

Every feature for season t is built only from information available at or before season t.

## Candidate models

Persistence predicts that next season equals this season. A model has to beat it to be worth using.

Ridge regression is a regularized linear model. It handles correlated basketball stats well and its coefficients are readable.

Gradient boosting can pick up nonlinear effects and interactions without specifying them by hand, and it reports feature importances.

## Model selection

There is no random train/test split, because that would let later seasons leak into training. Candidates are compared with expanding-window validation: train on the earlier transitions, validate on the next target season, add that season to the training window, and repeat.

After validation a 2% simplicity rule is applied. Any candidate within 2% of the best validation MAE counts as competitive, and the simplest competitive model wins, in the order persistence, Ridge, gradient boosting. This is a practical tolerance I chose, not the formal one-standard-error rule. The output records both the raw best model and the one picked after the rule.

## Final holdout and projection

The latest fully observed target season, 2025-26, is kept out of model selection. The selected model is then scored against persistence on that season. After the holdout result is recorded, the selected model is refit on all transitions and used to project 2026-27.

## Held-out results

| Target | Selected model | Model MAE | Baseline MAE | Model RMSE | MAE improvement |
| --- | --- | ---: | ---: | ---: | ---: |
| PTS | Ridge | 2.634 | 2.843 | 3.365 | 7.4% |
| REB | Ridge | 0.814 | 0.865 | 1.052 | 5.9% |
| AST | Ridge | 0.733 | 0.746 | 1.022 | 1.7% |
| TS% | Ridge | 3.107 | 3.487 | 4.057 | 10.9% |
| USG% | Ridge | 2.141 | 2.314 | 2.817 | 7.5% |

AST improves MAE by only 1.7%, which I treat as essentially tied with persistence rather than a real gain.

For PTS and TS%, gradient boosting had the best raw validation MAE, but Ridge was within 2% and was selected under the simplicity rule.

## Holdout subgroup diagnostics

The holdout is also split by scoring level, age and minutes per game, using source-season information only. For the source-season top 10% of scorers:

| Target | n | Model MAE | Baseline MAE | Mean signed error | Mean projection change |
| --- | ---: | ---: | ---: | ---: | ---: |
| PTS | 33 | 2.935 | 3.288 | +0.465 | -1.241 |
| REB | 33 | 0.873 | 0.773 | +0.458 | +0.007 |
| AST | 33 | 0.804 | 0.870 | +0.433 | -0.091 |
| TS% | 33 | 2.456 | 2.318 | -1.039 | -0.297 |
| USG% | 33 | 2.148 | 2.442 | +0.135 | -1.053 |

Mean signed error is prediction minus actual, so a negative value means the model predicted too low on average. Mean projection change is prediction minus the source-season value. These slices are descriptive, not significance tests.

For points, the model pulls top scorers down on average, but its signed error for the group is slightly positive, so on this holdout that pull did not turn into underpredicting elite scorers.

For TS% and rebounds, persistence beat Ridge in this group. TS% was also underpredicted on average (-1.039 points).

## Metrics

The app reports MAE and RMSE and leads with MAE because it is in basketball units. A PTS MAE of 2.63 means the model's held-out scoring forecasts missed by about 2.63 points per game on average.

## Historical error band

Outlook shows the 80th percentile of past absolute validation errors for each stat. It is a summary of how big misses have been, not a confidence interval, and it is not calibrated for individual players.

## Feature importance

For Ridge the app shows absolute standardized coefficients; for gradient boosting, the model's feature importances. Both describe how much the fitted model leaned on an input. Neither shows cause and effect.

## Leakage controls

Season t+1 targets never appear in season t features. Validation is chronological, the holdout season is excluded from model selection, and final projections are produced only after evaluation is finished.

## Known limitations

A training example only exists if the player is still eligible the next season. Players who retire, miss a lot of time or drop below the games or minutes cutoff disappear from the targets, which biases the sample toward players who kept their role.

The model has no direct information about injuries, trades, coaching changes, teammate quality, lineups, tracking data, contracts or playoff role.

Six seasons is a small history. League pace, style, rules and roles change, and past relationships may not hold.

Regression models can behave differently at the extremes than in the middle of the league, which is why the subgroup table above exists. It shows uneven behavior but does not prove why it happens.

Two models can have nearly the same validation error. The 2% rule handles that in a transparent way, but the threshold is still my choice and should be revisited with more seasons and repeated out-of-time tests.

## Reading a projection

A projection is a point estimate with a known typical miss. "The model projects 27.4 PPG, and 80% of past misses were within 3.5" is a fair reading. "The player will score 27.4" is not. Likewise, Ridge slightly beating persistence on assists in one held-out season does not mean assist forecasting is solved.

## Reproducing the data

`python scripts/build_data.py` rebuilds the history and the projections. `python scripts/build_data.py --skip-history` retrains from the existing history. Both overwrite `public/projections.json`, so read `docs/REPRODUCIBILITY.md` before running them.
