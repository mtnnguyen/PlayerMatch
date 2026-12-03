import { useMemo, useState } from "react";

import {
  AlertTriangle,
  BrainCircuit,
  Target,
} from "lucide-react";

import {
  featureLabel,
  formatProjectionError,
  holdoutDiagnosticRead,
  performanceRead,
  PROJECTION_TARGETS,
  projectionMeta,
} from "../../model/projection";

export function PerformanceView({
  model,
}) {
  const [
    activeTarget,
    setActiveTarget,
  ] = useState("pts");

  const evaluation =
    model.projectionDataset
      .evaluation;

  const active =
    evaluation[
      activeTarget
    ];

  const performance =
    performanceRead(active);

  const diagnosticRead =
    holdoutDiagnosticRead(
      active
    );

  const rows =
    useMemo(
      () =>
        PROJECTION_TARGETS.map(
          (target) => ({
            target,
            meta:
              projectionMeta(
                target
              ),
            evaluation:
              evaluation[
                target
              ],
          })
        ),
      [evaluation]
    );

  return (
    <div className="model-performance-grid">
      <section className="v3-card performance-table-card">
        <div className="v3-card-title">
          <div>
            <span>
              HELD-OUT BACKTEST
            </span>

            <h3>
              Does the model beat a simple baseline?
            </h3>
          </div>

          <Target
            size={19}
            aria-hidden="true"
          />
        </div>

        <div className="performance-table-head">
          <span>Target</span>
          <span>Selected model</span>
          <span>Model MAE</span>
          <span>Baseline MAE</span>
          <span>Result</span>
        </div>

        <div className="performance-table-body">
          {rows.map(
            (row) => (
              <button
                type="button"
                key={row.target}
                className={
                  activeTarget ===
                  row.target
                    ? "active"
                    : ""
                }
                onClick={() =>
                  setActiveTarget(
                    row.target
                  )
                }
              >
                <span>
                  <strong>
                    {
                      row.meta
                        .shortLabel
                    }
                  </strong>
                  <small>
                    {
                      row.meta
                        .label
                    }
                  </small>
                </span>

                <span>
                  {
                    row.evaluation
                      ?.selectedModel
                  }
                </span>

                <span>
                  {row.evaluation
                    ?.holdout
                    ?.selected
                    ?.mae?.toFixed(
                      2
                    ) ?? "—"}
                </span>

                <span>
                  {row.evaluation
                    ?.holdout
                    ?.baseline
                    ?.mae?.toFixed(
                      2
                    ) ?? "—"}
                </span>

                <span
                  className={`performance-${
                    performanceRead(
                      row.evaluation
                    )?.tone ?? "neutral"
                  }`}
                >
                  {performanceRead(
                    row.evaluation
                  )?.resultLabel ?? "—"}
                </span>
              </button>
            )
          )}
        </div>
      </section>

      <aside className="v3-card performance-read-card">
        <div className="v3-card-title">
          <div>
            <span>
              MODEL CARD
            </span>

            <h3>
              {
                projectionMeta(
                  activeTarget
                ).label
              }
            </h3>
          </div>

          <BrainCircuit
            size={19}
            aria-hidden="true"
          />
        </div>

        <article className="performance-read-lead">
          <span>
            Selected model
          </span>

          <strong>
            {
              active
                ?.selectedModel
            }
          </strong>

          <p>
            {
              performance
                ?.headline
            }
          </p>

          {active?.selection
            ?.selectedBySimplicityRule && (
            <small className="projection-watch-note">
              Simplicity rule: {active.selectedModel} was within{" "}
              {active.selection.tolerancePct.toFixed(1)}% of the best
              validation MAE, so PlayerMatch preferred it over{" "}
              {active.selection.bestValidationModel}.
            </small>
          )}
        </article>

        <article>
          <span>
            Evaluation design
          </span>

          <p>
            Candidate model families were compared using expanding-window validation. If validation MAE is within{" "}
            <strong>
              {active?.selection?.tolerancePct?.toFixed(1) ?? "2.0"}%
            </strong>{" "}
            of the best result, PlayerMatch prefers the simpler model. The latest observed season is then held out from model selection.
          </p>
        </article>

        <article>
          <span>
            Holdout slice check
          </span>

          <p>
            {diagnosticRead?.topScorerLine ??
              "Rebuild projections to generate subgroup diagnostics."}
          </p>

          {diagnosticRead && (
            <small className="projection-watch-note">
              {diagnosticRead.worstGroupLine}
              {" "}
              {diagnosticRead.caveat}
            </small>
          )}
        </article>

        <article>
          <span>
            Historical error band
          </span>

          <p>
            Roughly{" "}
            <strong>
              {formatProjectionError(
                activeTarget,
                active
                  ?.historicalErrorBand80
              )}
            </strong>
            {" "}at the 80th percentile of historical absolute validation errors.
          </p>
        </article>

        <article>
          <span>
            Strongest model inputs
          </span>

          <div className="performance-feature-list">
            {(active?.topFeatures ??
              [])
              .slice(0, 5)
              .map(
                (feature) => (
                  <div
                    key={
                      feature.feature
                    }
                  >
                    <span>
                      {featureLabel(
                        feature.feature
                      )}
                    </span>

                    <strong>
                      {feature.share.toFixed(
                        0
                      )}
                      %
                    </strong>
                  </div>
                )
              )}

            {!(active?.topFeatures
              ?.length) && (
              <p>
                The selected model is the persistence baseline, so it has no learned feature importance.
              </p>
            )}
          </div>
        </article>

        <article className="projection-read-warning">
          <AlertTriangle
            size={16}
            aria-hidden="true"
          />

          <div>
            <span>
              Why this matters
            </span>

            <p>
              A complicated model is not automatically better. If the baseline wins, PlayerMatch reports that result instead of presenting complexity as accuracy.
            </p>
          </div>
        </article>
      </aside>
    </div>
  );
}
