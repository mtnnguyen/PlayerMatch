import { useState } from "react";

import {
  Activity,
  AlertTriangle,
  ArrowRight,
  Sparkles,
  TrendingDown,
  TrendingUp,
} from "lucide-react";

import {
  formatProjectionError,
  formatProjectionValue,
  performanceRead,
  playerProjectionStory,
  PROJECTION_TARGETS,
  projectionComparisonRead,
  projectionDirectionCopy,
  projectionErrorBadge,
  projectionMeta,
} from "../../model/projection";

function DirectionIcon({
  direction,
}) {
  if (direction === "Increase") {
    return (
      <TrendingUp
        size={15}
        aria-hidden="true"
      />
    );
  }

  if (direction === "Decrease") {
    return (
      <TrendingDown
        size={15}
        aria-hidden="true"
      />
    );
  }

  return (
    <Activity
      size={15}
      aria-hidden="true"
    />
  );
}

function ProjectionMetric({
  target,
  row,
  evaluation,
  active,
  onSelect,
}) {
  const meta =
    projectionMeta(target);

  const errorBadge =
    projectionErrorBadge(
      target,
      row
    );

  return (
    <button
      type="button"
      className={`projection-metric ${
        active
          ? "active"
          : ""
      }`}
      onClick={onSelect}
    >
      <div className="projection-metric-label">
        <span>
          {meta.shortLabel}
        </span>

        <small>
          {meta.label}
        </small>
      </div>

      <div className="projection-metric-values">
        <strong>
          {formatProjectionValue(
            target,
            row.current
          )}
        </strong>

        <ArrowRight
          size={13}
          aria-hidden="true"
        />

        <strong>
          {formatProjectionValue(
            target,
            row.projected
          )}
        </strong>
      </div>

      <div className="projection-metric-footer">
        <span
          className={`projection-direction projection-direction--${row.direction.toLowerCase()}`}
        >
          <DirectionIcon
            direction={
              row.direction
            }
          />

          {projectionDirectionCopy(
            row
          )}
        </span>

        <span
          className={`projection-error projection-error--${errorBadge.tone}`}
        >
          {errorBadge.label}
        </span>
      </div>
    </button>
  );
}

function PlayerProjectionPanel({
  title,
  player,
  projection,
  evaluation,
  activeTarget,
  onTargetChange,
}) {
  return (
    <section className="v3-card player-projection-panel">
      <div className="player-projection-heading">
        <div>
          <span>{title}</span>
          <h3>{player.name}</h3>
          <small>
            {player.team}
            {player.position
              ? ` · ${player.position}`
              : ""}
          </small>
        </div>

        <div>
          <span>
            {
              projection
                .projectionSeason
            }
          </span>
          <strong>
            Per-game outlook
          </strong>
        </div>
      </div>

      <div className="projection-metric-grid">
        {PROJECTION_TARGETS.map(
          (target) => (
            <ProjectionMetric
              key={target}
              target={target}
              row={
                projection
                  .projections[
                  target
                ]
              }
              evaluation={
                evaluation[
                  target
                ]
              }
              active={
                activeTarget ===
                target
              }
              onSelect={() =>
                onTargetChange(
                  target
                )
              }
            />
          )
        )}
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
}) {
  const meta =
    projectionMeta(target);

  const leftRow =
    leftProjection
      ?.projections?.[
      target
    ];

  const rightRow =
    rightProjection
      ?.projections?.[
      target
    ];

  const performance =
    performanceRead(
      evaluation
    );

  const leftStory =
    playerProjectionStory(
      left.name,
      leftProjection
    );

  const rightStory =
    playerProjectionStory(
      right.name,
      rightProjection
    );

  if (
    !leftRow ||
    !rightRow
  ) {
    return null;
  }

  const comparisonRead =
    projectionComparisonRead(
      target,
      left,
      right,
      leftRow,
      rightRow
    );

  return (
    <aside className="v3-card projection-read-card">
      <div className="v3-card-title">
        <div>
          <span>
            PROJECTION READ
          </span>

          <h3>
            {meta.label}
          </h3>
        </div>

        <Sparkles
          size={19}
          aria-hidden="true"
        />
      </div>

      <article className="projection-read-lead">
        <span>
          Point-estimate comparison
        </span>

        <strong>
          {comparisonRead?.headline}
        </strong>

        <p>
          {comparisonRead?.detail}
        </p>
      </article>

      <article>
        <span>
          Planning signal
        </span>

        <p>
          {leftStory?.headline}
          {" "}
          {rightStory?.headline}
        </p>

        <small className="projection-watch-note">
          Watch: {leftStory?.watch}
        </small>
      </article>

      <article>
        <span>
          Historical error band
        </span>

        <p>
          The selected model's historical 80th-percentile absolute error is about{" "}
          <strong>
            {formatProjectionError(
              target,
              leftRow.historicalErrorBand80
            )}
          </strong>
          {" "}for this target.
        </p>
      </article>

      <article>
        <span>
          Backtest check
        </span>

        <strong>
          {
            performance
              ?.headline
          }
        </strong>

        <p>
          {
            performance
              ?.detail
          }
        </p>
      </article>

      <article>
        <span>
          Model scope
        </span>

        <p>
          These projections use historical per-game production, age, minutes, games played and recent changes. The Balanced / Scoring / Defense similarity profile does not change the forecast.
        </p>
      </article>

      <article className="projection-read-warning">
        <AlertTriangle
          size={16}
          aria-hidden="true"
        />

        <div>
          <span>
            Decision caution
          </span>

          <p>
            Treat the projection as a model estimate, not a guaranteed outcome. Role changes, injuries, trades, coaching and lineup context are not directly modelled.
          </p>
        </div>
      </article>
    </aside>
  );
}

export function ProjectionView({
  model,
}) {
  const [
    activeTarget,
    setActiveTarget,
  ] = useState("pts");

  return (
    <div className="outlook-projection-grid">
      <div className="outlook-player-stack">
        <PlayerProjectionPanel
          title="Primary player"
          player={
            model.selectedPlayer
          }
          projection={
            model.selectedProjection
          }
          evaluation={
            model.projectionDataset
              .evaluation
          }
          activeTarget={
            activeTarget
          }
          onTargetChange={
            setActiveTarget
          }
        />

        <PlayerProjectionPanel
          title="Comparison player"
          player={
            model.comparisonPlayer
          }
          projection={
            model.comparisonProjection
          }
          evaluation={
            model.projectionDataset
              .evaluation
          }
          activeTarget={
            activeTarget
          }
          onTargetChange={
            setActiveTarget
          }
        />
      </div>

      <ProjectionRead
        target={activeTarget}
        left={
          model.selectedPlayer
        }
        right={
          model.comparisonPlayer
        }
        leftProjection={
          model.selectedProjection
        }
        rightProjection={
          model.comparisonProjection
        }
        evaluation={
          model.projectionDataset
            .evaluation[
            activeTarget
          ]
        }
      />
    </div>
  );
}
