import { useState } from "react";

import {
  formatProjectionError,
  formatProjectionValue,
  performanceRead,
  PROJECTION_TARGETS,
  projectionComparisonRead,
  projectionMeta,
  topScorerCaution,
} from "../../model/projection";

function backtestSentence(evaluation, holdoutSeason) {
  const selected = evaluation?.holdout?.selected;
  const baseline = evaluation?.holdout?.baseline;

  if (!selected || !baseline || evaluation.selectedModel === "Baseline") {
    return performanceRead(evaluation)?.headline ?? null;
  }

  const change = ((baseline.mae - selected.mae) / baseline.mae) * 100;
  const direction = change >= 0 ? "better" : "worse";

  return (
    `On the held-out ${holdoutSeason} season, ${evaluation.selectedModel} missed by ` +
    `${selected.mae.toFixed(3)} on average, against ${baseline.mae.toFixed(3)} for ` +
    `persistence (${Math.abs(change).toFixed(1)}% ${direction}, ${selected.sampleCount} players).`
  );
}

function ProjectionTable({
  left,
  right,
  leftProjection,
  rightProjection,
  sourceSeason,
  projectionSeason,
  activeTarget,
  onTargetChange,
}) {
  return (
    <section className="v3-card projection-table-card">
      <div className="v3-card-title">
        <div>
          <h3>{projectionSeason} projections</h3>
          <p>
            Pick a stat to see how far to trust it. The last column is how
            close 80% of past forecasts for that stat came.
          </p>
        </div>
      </div>

      <div className="projection-table-wrap">
        <table className="projection-table">
          <thead>
            <tr>
              <th scope="col" rowSpan={2}>Stat</th>
              <th scope="colgroup" colSpan={2} className="projection-table-left">
                {left.name}
              </th>
              <th scope="colgroup" colSpan={2} className="projection-table-right">
                {right.name}
              </th>
              <th scope="col" rowSpan={2}>80% of misses within</th>
            </tr>
            <tr>
              <th scope="col">{sourceSeason}</th>
              <th scope="col">{projectionSeason}</th>
              <th scope="col">{sourceSeason}</th>
              <th scope="col">{projectionSeason}</th>
            </tr>
          </thead>

          <tbody>
            {PROJECTION_TARGETS.map((target) => {
              const leftRow = leftProjection.projections[target];
              const rightRow = rightProjection.projections[target];
              const active = target === activeTarget;

              return (
                <tr key={target} className={active ? "active" : ""}>
                  <th scope="row">
                    <button
                      type="button"
                      aria-pressed={active}
                      onClick={() => onTargetChange(target)}
                    >
                      {projectionMeta(target).label}
                    </button>
                  </th>
                  <td>{formatProjectionValue(target, leftRow.current)}</td>
                  <td className="projection-table-projected">
                    {formatProjectionValue(target, leftRow.projected)}
                  </td>
                  <td>{formatProjectionValue(target, rightRow.current)}</td>
                  <td className="projection-table-projected">
                    {formatProjectionValue(target, rightRow.projected)}
                  </td>
                  <td>{formatProjectionError(target, leftRow.historicalErrorBand80)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}

function ProjectionRead({
  target,
  left,
  right,
  leftProjection,
  rightProjection,
  evaluation,
  holdoutSeason,
  dataset,
}) {
  const leftRow = leftProjection?.projections?.[target];
  const rightRow = rightProjection?.projections?.[target];

  if (!leftRow || !rightRow) {
    return null;
  }

  const comparison = projectionComparisonRead(target, left, right, leftRow, rightRow);

  return (
    <aside className="v3-card projection-read-card">
      <div className="v3-card-title">
        <h3>{projectionMeta(target).label}</h3>
      </div>

      <div className="projection-read-body">
        <p>
          <strong>{comparison?.headline}</strong> {comparison?.detail}
        </p>

        <p>
          80% of past misses for this stat were within{" "}
          {formatProjectionError(target, leftRow.historicalErrorBand80)}.
        </p>

        <p>{backtestSentence(evaluation, holdoutSeason)}</p>

        {[
          [left, leftProjection],
          [right, rightProjection],
        ].map(([player, projection]) => {
          const caution = topScorerCaution(evaluation, dataset, player, projection);
          return caution ? (
            <p key={player.id} className="projection-read-subgroup">
              {caution}
            </p>
          ) : null;
        })}

        <p className="projection-read-caveat">
          The forecast uses past per-game production, age, minutes, games
          played and recent changes. The similarity settings do not affect it,
          and it does not know about injuries, trades or role changes.
        </p>
      </div>
    </aside>
  );
}

export function ProjectionView({ model }) {
  const [activeTarget, setActiveTarget] = useState("pts");
  const meta = model.projectionDataset.meta ?? {};

  return (
    <div className="outlook-projection-grid">
      <ProjectionTable
        left={model.selectedPlayer}
        right={model.comparisonPlayer}
        leftProjection={model.selectedProjection}
        rightProjection={model.comparisonProjection}
        sourceSeason={meta.sourceSeason}
        projectionSeason={meta.projectionSeason}
        activeTarget={activeTarget}
        onTargetChange={setActiveTarget}
      />

      <ProjectionRead
        target={activeTarget}
        left={model.selectedPlayer}
        right={model.comparisonPlayer}
        leftProjection={model.selectedProjection}
        rightProjection={model.comparisonProjection}
        evaluation={model.projectionDataset.evaluation[activeTarget]}
        holdoutSeason={meta.holdoutSeason}
        dataset={model.projectionDataset}
      />
    </div>
  );
}
