import { FEATURES } from "../config/modelConfig";

import { percentile } from "../model/similarity";

function display(feature, value) {
  const numeric = Number(value ?? 0);

  const text = Number.isInteger(numeric)
    ? `${numeric}`
    : numeric.toFixed(1);

  return feature.percentage
    ? `${text}%`
    : text;
}

export function StatBattle({
  players,
  left,
  right,
}) {
  return (
    <section
      className="stat-battle-panel"
      aria-labelledby="stat-battle-title"
    >
      <div className="analysis-heading">
        <h2 id="stat-battle-title">
          Stat by stat
        </h2>

        <div
          className="analysis-player-labels"
          aria-hidden="true"
        >
          <strong>{left.name}</strong>
          <i />
          <strong>{right.name}</strong>
        </div>
      </div>

      <div className="battle-table">
        {FEATURES.map((feature) => {
          const leftValue = Number(
            left[feature.key] ?? 0
          );

          const rightValue = Number(
            right[feature.key] ?? 0
          );

          const leftPercentile =
            percentile(
              players,
              feature.key,
              leftValue
            );

          const rightPercentile =
            percentile(
              players,
              feature.key,
              rightValue
            );

          return (
            <div
              className="battle-row"
              key={feature.key}
              aria-label={`${feature.longLabel}: ${left.name} ${display(
                feature,
                leftValue
              )}, ${leftPercentile}th percentile. ${right.name} ${display(
                feature,
                rightValue
              )}, ${rightPercentile}th percentile.`}
            >
              <div className="battle-value">
                <strong
                  className={
                    leftValue > rightValue
                      ? "stat-winner"
                      : ""
                  }
                >
                  {display(
                    feature,
                    leftValue
                  )}
                </strong>

                <span>
                  {leftPercentile}th percentile
                </span>
              </div>

              <div className="battle-middle">
                <div className="battle-label">
                  <strong>{feature.label}</strong>
                  <span>
                    {feature.longLabel}
                  </span>
                </div>

                <div
                  className="battle-bars"
                  aria-hidden="true"
                >
                  <div className="battle-half battle-half--left">
                    <span
                      style={{
                        width: `${leftPercentile}%`,
                      }}
                    />
                  </div>

                  <i />

                  <div className="battle-half battle-half--right">
                    <span
                      style={{
                        width: `${rightPercentile}%`,
                      }}
                    />
                  </div>
                </div>
              </div>

              <div className="battle-value battle-value--right">
                <strong
                  className={
                    rightValue > leftValue
                      ? "stat-winner stat-winner--right"
                      : ""
                  }
                >
                  {display(
                    feature,
                    rightValue
                  )}
                </strong>

                <span>
                  {rightPercentile}th percentile
                </span>
              </div>
            </div>
          );
        })}
      </div>

      <div className="percentile-key">
        <span>
          Bars show each player's percentile in the league pool, not the raw value.
        </span>
      </div>
    </section>
  );
}

export function SimilarityDrivers({
  drivers,
}) {
  return (
    <section className="analysis-card">
      <div className="analysis-card-title">
        <h3>Why they match</h3>
      </div>

      <div className="driver-list">
        {drivers.map(
          (driver, index) => (
            <div
              className="driver-row"
              key={driver.key}
            >
              <span className="driver-rank">
                {index + 1}
              </span>

              <div>
                <strong>
                  {driver.longLabel}
                </strong>

                <small>
                  Share of positive cosine contribution
                </small>
              </div>

              <span className="driver-score">
                {driver.contributionShare.toFixed(
                  0
                )}
                %
              </span>
            </div>
          )
        )}
      </div>
    </section>
  );
}

export function DifferencePanel({
  differences,
  left,
  right,
}) {
  return (
    <section className="analysis-card">
      <div className="analysis-card-title">
        <h3>Biggest differences</h3>
      </div>

      <div className="difference-list">
        {differences.map((difference) => (
          <div key={difference.key}>
            <span>
              {difference.longLabel}
            </span>

            <strong>
              {display(
                difference,
                left[difference.key]
              )}
              {" ↔ "}
              {display(
                difference,
                right[difference.key]
              )}
            </strong>
          </div>
        ))}
      </div>
    </section>
  );
}

export function MatchStability({
  stability,
}) {
  if (!stability) {
    return null;
  }

  return (
    <section className="analysis-card">
      <div className="analysis-card-title">
        <h3>Match stability</h3>
      </div>

      <div className="stability-list">
        {stability.scores.map((item) => (
          <div
            key={item.key}
            className="stability-row"
          >
            <span>{item.label}</span>

            <div
              className="stability-track"
              aria-hidden="true"
            >
              <i
                style={{
                  width: `${item.score}%`,
                }}
              />
            </div>

            <strong>
              {item.score.toFixed(1)}
            </strong>
          </div>
        ))}
      </div>

      <div className="stability-summary">
        <strong>{stability.label}</strong>

        <span>
          The score moves {stability.range.toFixed(1)} points
          between per game, per 36 and per 100.
        </span>
      </div>
    </section>
  );
}
