import {
  BrainCircuit,
  History,
} from "lucide-react";

export function OutlookMissing({
  message,
  loading = false,
  onRetry,
}) {
  return (
    <section className="outlook-missing v3-card">
      <BrainCircuit
        size={31}
        aria-hidden="true"
      />

      <span>
        {loading
          ? "LOADING PREDICTION DATA"
          : "PREDICTION DATA REQUIRED"}
      </span>

      <h2>
        {loading
          ? "Loading predictive outlook…"
          : "Projection dataset unavailable"}
      </h2>

      <p>
        {loading
          ? "PlayerMatch loads the projection file only when Outlook is opened."
          : message ||
            "The rest of PlayerMatch works normally. Outlook needs the generated projection dataset."}
      </p>

      {!loading && <button type="button" onClick={onRetry}>Try again</button>}
    </section>
  );
}

export function OutlookHistoryState({
  model,
}) {
  const loading =
    model.historyLoading;

  return (
    <section className="outlook-missing v3-card">
      <History
        size={31}
        aria-hidden="true"
      />

      <span>
        {loading
          ? "LOADING ARCHETYPE HISTORY"
          : "HISTORICAL DATA REQUIRED"}
      </span>

      <h2>
        {loading
          ? "Building the historical view…"
          : "Archetype history unavailable"}
      </h2>

      <p>
        {loading
          ? "The multi-season dataset is loaded only when Archetype Journey is opened. Season-level clusters are then calculated once and reused for both players."
          : model.historyError ||
            "Archetype Journey needs the generated multi-season dataset."}
      </p>
      {!loading && <button type="button" onClick={() => model.loadHistory(true)}>Try again</button>}
    </section>
  );
}
