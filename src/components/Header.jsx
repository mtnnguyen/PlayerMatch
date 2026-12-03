import { CircleHelp } from "lucide-react";

const VIEWS = [
  ["matchup", "Matchup"],
  ["analysis", "Analysis"],
  ["visuals", "Visuals"],
  ["trends", "Trends"],
  ["outlook", "Outlook"],
  ["model", "Model"],
];

export default function Header({
  season,
  activeView,
  onViewChange,
  profile,
  statBasisLabel,
  onOpenMethodology,
}) {
  return (
    <>
      <a className="skip-link" href="#main-content">
        Skip to main content
      </a>

      <header className="workbench-header v3-header">
        <div className="workbench-brand">
          <div>
            <strong>PlayerMatch</strong>
            <span>NBA player comparisons, 2020-21 to 2025-26</span>
          </div>
        </div>

        <nav className="v3-nav" aria-label="PlayerMatch views">
          {VIEWS.map(([key, label]) => (
            <button
              type="button"
              key={key}
              className={activeView === key ? "active" : ""}
              aria-current={activeView === key ? "page" : undefined}
              onClick={() => onViewChange(key)}
            >
              {label}
            </button>
          ))}
        </nav>

        <div className="workbench-meta">
          <span className="header-model v3-model-status">
            {profile} weights, {statBasisLabel.toLowerCase()}
          </span>

          <span
            className="season-chip"
            aria-label={`Season ${season ?? "unknown"}`}
          >
            {season ?? "—"}
          </span>

          <button
            type="button"
            className="header-help"
            onClick={onOpenMethodology}
            aria-label="Open model methodology"
            title="How PlayerMatch works"
          >
            <CircleHelp size={19} aria-hidden="true" />
          </button>
        </div>
      </header>
    </>
  );
}
