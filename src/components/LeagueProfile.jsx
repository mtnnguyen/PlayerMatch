import { CircleHelp } from "lucide-react";
import { leagueBand } from "../model/humanInsights";

function positionFor(z) {
  const clamped = Math.max(-3, Math.min(3, z));
  return `${((clamped + 3) / 6) * 100}%`;
}

export default function LeagueProfile({
  rows,
  left,
  right,
}) {
  return (
    <section className="v3-card league-profile-card">
      <div className="v3-card-title league-profile-title">
        <div>
          <h3>Each stat against the league average</h3>
          <p>
            The center line is the average of the eligible player pool. Right
            is higher, left is lower.
          </p>
        </div>

        <details className="profile-help">
          <summary>
            <CircleHelp size={16} aria-hidden="true" />
            How is this calculated?
          </summary>
          <div>
            Each dot is a z-score: how many standard deviations the player is
            from the pool average. Within 0.5 either way counts as average,
            0.5 to 1.5 as above or below, and past 1.5 as far above or below.
            Dots beyond 3 are pinned to the edge.
          </div>
        </details>
      </div>

      <div className="friendly-scale" aria-hidden="true">
        <div className="friendly-scale-labels">
          <span style={{ left: "12.5%" }}>Far below</span>
          <span style={{ left: "33.3%" }}>Below</span>
          <strong style={{ left: "50%" }}>Average</strong>
          <span style={{ left: "66.7%" }}>Above</span>
          <span style={{ left: "87.5%" }}>Far above</span>
        </div>
      </div>

      <div className="friendly-profile-rows">
        {rows.map((row) => {
          const leftBand = leagueBand(row.leftZ);
          const rightBand = leagueBand(row.rightZ);

          return (
            <div className="friendly-profile-row" key={row.key}>
              <div className="friendly-feature">
                <strong>{row.label}</strong>
                <span>{row.longLabel}</span>
              </div>

              <div className="friendly-read friendly-read--left">
                <strong>{leftBand.short}</strong>
                <span>{left[row.key]}{row.percentage ? "%" : ""}</span>
              </div>

              <div
                className="friendly-track"
                aria-label={`${row.longLabel}. ${left.name}: ${leftBand.label}. ${right.name}: ${rightBand.label}.`}
              >
                <i />
                <span className="friendly-grid friendly-grid--1" />
                <span className="friendly-grid friendly-grid--2" />
                <span className="friendly-grid friendly-grid--3" />
                <span className="friendly-grid friendly-grid--4" />
                <span
                  className="friendly-marker friendly-marker--left"
                  style={{ left: positionFor(row.leftZ) }}
                />
                <span
                  className="friendly-marker friendly-marker--right"
                  style={{ left: positionFor(row.rightZ) }}
                />
              </div>

              <div className="friendly-read friendly-read--right">
                <strong>{rightBand.short}</strong>
                <span>{right[row.key]}{row.percentage ? "%" : ""}</span>
              </div>
            </div>
          );
        })}
      </div>

      <div className="friendly-legend">
        <span><i className="friendly-dot friendly-dot--blue" />{left.name}</span>
        <span><i className="friendly-dot friendly-dot--orange" />{right.name}</span>
      </div>
    </section>
  );
}
