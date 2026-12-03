const VIEWS = [
  {
    key: "profile",
    label: "League profile",
  },
  {
    key: "scatter",
    label: "Scatter",
  },
  {
    key: "distribution",
    label: "Distribution",
  },
  {
    key: "drivers",
    label: "Match drivers",
  },
  {
    key: "styleMap",
    label: "Style map",
  },
  {
    key: "archetypes",
    label: "Archetypes",
  },
];

export default function VisualSwitcher({
  activeView,
  onChange,
}) {
  return (
    <nav
      className="visual-switcher"
      aria-label="Visual analysis views"
    >
      <div className="visual-switcher-buttons">
        {VIEWS.map((view) => {
          return (
            <button
              type="button"
              key={view.key}
              className={
                activeView === view.key
                  ? "active"
                  : ""
              }
              aria-pressed={
                activeView === view.key
              }
              onClick={() =>
                onChange(view.key)
              }
            >
              {view.label}
            </button>
          );
        })}
      </div>
    </nav>
  );
}
