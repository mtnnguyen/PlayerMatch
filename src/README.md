# Source layout

`main.jsx` mounts `App.jsx`, which renders the header and one view at a time. All state lives in `hooks/usePlayerMatch.js`; `hooks/usePlayerData.js` loads the JSON files in `public/`.

## Folders

- `config/` holds the ten features, the weight profiles and the stat-basis and pool options.
- `model/` is plain JavaScript with no React. `similarity.js` does the z-scores and weighted cosine score, `pca.js` and `clustering.js` drive the style map and archetypes, `historical.js` and `historicalArchetypes.js` cover Trends, and `projection.js` formats and checks the forecast file. `humanInsights.js` builds the short summaries shown next to the charts.
- `components/` has one file per view (`MatchupView`, `AnalysisView`, `VisualsView`, `TrendsView`, `OutlookView`, `ModelView`) plus the charts and panels they use. The Outlook tabs are in `components/outlook/`.
- `styles/` has one stylesheet per view. They are imported in a fixed order in `main.jsx`, and `mobile.css` comes last so its overrides win.

The forecast itself is trained offline by `scripts/train_projection_models.py`; the app only reads `public/projections.json`. See `docs/MODEL_CARD.md` and `docs/REPRODUCIBILITY.md`.
