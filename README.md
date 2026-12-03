# PlayerMatch

![Matchup page comparing Luka Dončić and Julius Randle](docs/matchup.png)
[Live app](https://playermatch.vercel.app) · [Research paper](docs/PlayerMatch_Research_Paper.pdf) · [Model card](docs/MODEL_CARD.md) · [Case study](docs/CASE_STUDY.md) · [Memo to a GM](docs/MEMO_TOP_SCORERS.md) · [Reproduce](docs/REPRODUCIBILITY.md)

The question behind PlayerMatch is simple: if you want to predict an NBA player's next season, does a trained model beat just assuming next season looks like this one? On a held-out 2025-26 season, Ridge regression beat that persistence baseline on all five stats I forecast, but only by 1.7% to 10.9%. Gradient boosting never did well enough to justify its extra complexity. For the top 10% of scorers, persistence was more accurate than Ridge on true shooting percentage and on rebounds.

I built this to understand the NBA better, and what players are actually capable of.

## What is in the app

The app has six pages. Matchup compares two players and explains what drives their similarity score. Analysis shows each stat as a z-score against the league. Visuals has scatter plots, distributions, a 2D style map and archetype groups. Trends follows a player, or a pair of players, from 2020-21 to 2025-26. Outlook shows the next-season forecast with error bands. Model shows the backtest that says how much to trust that forecast.

## How similarity works

Each player is described by 10 per-game stats: PTS, REB, AST, STL, BLK, FG%, 3P%, FT%, USG% and TS%. Every stat is turned into a z-score against the current eligible player pool, so a big number in one stat cannot outweigh the others. Two players are then compared with weighted cosine similarity, which measures whether their profiles point the same way rather than how big their numbers are. Presets (balanced, scoring, playmaking, defense) change the weights, and a custom mode lets you set your own.

A high score means two players fill out a box score in a similar way. It does not measure value or win impact, and it does not mean one player could replace the other.

The style map uses PCA only to draw the 10 stats in two dimensions. Archetypes come from K-means clustering run on all 10 weighted dimensions, so squashing the data down for the picture does not affect them.

## Forecasting and the baseline

I forecast PTS, REB, AST, TS% and USG% for the next season with three candidates: persistence (next season equals this season), Ridge regression and gradient boosting. The model family for each stat is picked with expanding-window validation across the earlier seasons. If a simpler model is within 2% of the best validation MAE, the simpler one wins. The 2025-26 season was kept out of model selection completely and used only for the final test.

| Target | Selected model | Model MAE | Persistence MAE | Improvement |
| --- | --- | ---: | ---: | ---: |
| PTS | Ridge | 2.634 | 2.843 | 7.4% |
| REB | Ridge | 0.814 | 0.865 | 5.9% |
| AST | Ridge | 0.733 | 0.746 | 1.7% |
| TS% | Ridge | 3.107 | 3.487 | 10.9% |
| USG% | Ridge | 2.141 | 2.314 | 7.5% |

Ridge was selected for every target. The gain over persistence is real but modest, and it changes a lot from stat to stat.

There are two exceptions. Among the 33 players who were in the top 10% of scorers in the source season, persistence had lower error than Ridge on true shooting and on rebounds:

| Stat | Group | Players | Ridge MAE | Persistence MAE | Change |
| --- | --- | ---: | ---: | ---: | ---: |
| TS% | All eligible | 327 | 3.107 | 3.487 | 10.9% better |
| TS% | Top 10% scorers | 33 | 2.456 | 2.318 | 6.0% worse |
| REB | All eligible | 327 | 0.814 | 0.865 | 5.9% better |
| REB | Top 10% scorers | 33 | 0.873 | 0.773 | 13.0% worse |

This is one season and a small group, so it describes what happened rather than proving why. The [case study](docs/CASE_STUDY.md) goes through it, including the survivorship bias created by the eligibility filter.

Next, I want to train a better model for predicting players' future stats.

## Data

Stats come from the NBA Stats API through `nba_api`. A player is eligible with at least 15 regular-season games and 10 minutes per game. The 2025-26 pool has 420 players, and the six seasons give 1,651 season-to-season transitions for training. The build writes `public/players.json`, `public/player_history.json` and `public/projections.json`.

To check the baseline side of the result without Python's trainer, `scripts/build_sqlite.py` loads the season history into SQLite, and the queries in [`sql/`](sql/README.md) recompute the 1,651 transitions and persistence's held-out error (2.843 PPG overall, 2.318 TS points for top scorers) straight from the raw rows. A test checks that both agree.

## Run it locally

```powershell
npm ci
npm run dev
```

Python 3.12 environment for training and tests:

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements-offline.txt
```

Tests and build:

```powershell
npm test
python -m unittest discover -s tests/python -p "test_*.py" -v
npm run build
```

Refreshing data from the NBA API is a separate step. Read [reproducibility](docs/REPRODUCIBILITY.md) first, because some options overwrite `public/projections.json`.

Built with React 18, Vite and plain SVG charts on the front end, and Python with pandas, scikit-learn and `nba_api` for the data and models. Tests run in GitHub Actions, and the site is deployed on Vercel.
