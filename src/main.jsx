import React from "react";
import ReactDOM from "react-dom/client";

import App from "./App";

import "./styles/base.css";
import "./styles/header.css";
import "./styles/matchup.css";
import "./styles/controls.css";
import "./styles/analysis.css";
import "./styles/rail.css";
import "./styles/modal.css";
import "./styles/app-shell.css";
import "./styles/matchup-view.css";
import "./styles/match-context.css";
import "./styles/analysis-view.css";
import "./styles/visuals-view.css";
import "./styles/model-view.css";
import "./styles/fallbacks.css";
import "./styles/visual-analytics.css";
import "./styles/style-map.css";
import "./styles/archetypes.css";
import "./styles/trends.css";
import "./styles/outlook.css";
import "./styles/mobile.css"

ReactDOM.createRoot(
  document.getElementById("root")
).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
