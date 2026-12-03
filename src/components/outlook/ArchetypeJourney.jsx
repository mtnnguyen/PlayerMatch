import React, { useMemo } from "react";

import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  History,
} from "lucide-react";

import {
  buildArchetypeJourneys,
  summarizeArchetypeJourney,
} from "../../model/historicalArchetypes";

function JourneyTimeline({
  title,
  player,
  journey,
  summary,
}) {
  return (
    <section className="v3-card archetype-journey-card">
      <div className="archetype-journey-heading">
        <div>
          <span>{title}</span>
          <h3>{player.name}</h3>
        </div>

        <History
          size={19}
          aria-hidden="true"
        />
      </div>

      <div className="archetype-journey-line">
        {journey.map(
          (row, index) => (
            <React.Fragment
              key={row.season}
            >
              <article>
                <span>
                  {row.season}
                </span>

                <strong>
                  {row.name}
                </strong>

                <small>
                  {row.traits
                    .slice(0, 2)
                    .map(
                      (trait) =>
                        trait.shortLabel
                    )
                    .join(" · ")}
                </small>
              </article>

              {index <
                journey.length -
                  1 && (
                <ArrowRight
                  size={16}
                  aria-hidden="true"
                />
              )}
            </React.Fragment>
          )
        )}
      </div>

      <div className="archetype-journey-summary">
        <strong>
          {summary?.headline}
        </strong>

        <p>
          Latest:{" "}
          <b>
            {
              summary?.latest
                ?.name
            }
          </b>
          {" · "}
          {summary?.changes ?? 0}{" "}
          label change
          {(summary?.changes ?? 0) ===
          1
            ? ""
            : "s"}
        </p>
      </div>
    </section>
  );
}

export function ArchetypeJourneyView({
  model,
}) {
  const journeys =
    useMemo(
      () =>
        buildArchetypeJourneys({
          historyDataset:
            model.historyDataset,
          playerIds: [
            model.selectedPlayer.id,
            model.comparisonPlayer.id,
          ],
          statBasis:
            model.statBasis,
          weights:
            model.effectiveWeights,
          clusterCount: 6,
        }),
      [
        model.historyDataset,
        model.selectedPlayer.id,
        model.comparisonPlayer.id,
        model.statBasis,
        model.effectiveWeights,
      ]
    );

  const selectedJourney =
    journeys[
      model.selectedPlayer.id
    ] ?? [];

  const comparisonJourney =
    journeys[
      model.comparisonPlayer.id
    ] ?? [];

  const selectedSummary =
    useMemo(
      () =>
        summarizeArchetypeJourney(
          selectedJourney
        ),
      [selectedJourney]
    );

  const comparisonSummary =
    useMemo(
      () =>
        summarizeArchetypeJourney(
          comparisonJourney
        ),
      [comparisonJourney]
    );

  return (
    <div className="outlook-journey-grid">
      <div className="outlook-journey-stack">
        <JourneyTimeline
          title="Primary player"
          player={
            model.selectedPlayer
          }
          journey={
            selectedJourney
          }
          summary={
            selectedSummary
          }
        />

        <JourneyTimeline
          title="Comparison player"
          player={
            model.comparisonPlayer
          }
          journey={
            comparisonJourney
          }
          summary={
            comparisonSummary
          }
        />
      </div>

      <aside className="v3-card journey-read-card">
        <div className="v3-card-title">
          <div>
            <span>
              ROLE EVOLUTION
            </span>

            <h3>
              What changed?
            </h3>
          </div>

          <History
            size={19}
            aria-hidden="true"
          />
        </div>

        <article>
          <span>
            {model.selectedPlayer.name}
          </span>

          <p>
            {
              selectedSummary
                ?.headline
            }
          </p>
        </article>

        <article>
          <span>
            {model.comparisonPlayer.name}
          </span>

          <p>
            {
              comparisonSummary
                ?.headline
            }
          </p>
        </article>

        <article className="journey-read-decision">
          <CheckCircle2
            size={16}
            aria-hidden="true"
          />

          <div>
            <span>
              How to use this
            </span>

            <p>
              Archetype movement is useful for spotting a changing statistical role. Pair it with the Development trend chart to see which numbers moved with the label.
            </p>
          </div>
        </article>

        <article className="projection-read-warning">
          <AlertTriangle
            size={16}
            aria-hidden="true"
          />

          <div>
            <span>
              Important limitation
            </span>

            <p>
              {
                selectedSummary
                  ?.caveat
              }
            </p>
          </div>
        </article>
      </aside>
    </div>
  );
}
