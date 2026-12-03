import React, { useMemo } from "react";

import {
  buildArchetypeJourneys,
  summarizeArchetypeJourney,
} from "../../model/historicalArchetypes";

function JourneyTimeline({
  side,
  player,
  journey,
  summary,
}) {
  return (
    <section className={`v3-card archetype-journey-card archetype-journey-card--${side}`}>
      <div className="archetype-journey-heading">
        <h3>{player.name}</h3>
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
                <span className="archetype-journey-arrow" aria-hidden="true">→</span>
              )}
            </React.Fragment>
          )
        )}
      </div>

      <div className="archetype-journey-summary">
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

  // Names are unique within a season, so equal names in the same
  // season mean the same cluster.
  const overlap = useMemo(() => {
    const comparisonBySeason = new Map(
      comparisonJourney.map((row) => [row.season, row.name])
    );
    const shared = selectedJourney.filter((row) =>
      comparisonBySeason.has(row.season)
    );
    return {
      shared: shared.length,
      same: shared.filter(
        (row) => comparisonBySeason.get(row.season) === row.name
      ).length,
    };
  }, [selectedJourney, comparisonJourney]);

  return (
    <div className="outlook-journey-grid">
      <div className="outlook-journey-stack">
        <JourneyTimeline
          side="left"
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
          side="right"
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
          <h3>What changed</h3>
        </div>

        <div className="journey-read-body">
          {[
            [model.selectedPlayer, selectedJourney, selectedSummary],
            [model.comparisonPlayer, comparisonJourney, comparisonSummary],
          ].map(([player, journey, summary]) =>
            journey.length ? (
              <p key={player.id}>
                <strong>{player.name}</strong> was in{" "}
                {journey[0].name} in {journey[0].season} and{" "}
                {summary.latest.name} in {summary.latest.season}, with{" "}
                {summary.changes} label change
                {summary.changes === 1 ? "" : "s"} in between.
              </p>
            ) : null
          )}

          {overlap.shared > 0 && (
            <p>
              They were in the same group in {overlap.same} of{" "}
              {overlap.shared} shared seasons.
            </p>
          )}

          <p className="journey-read-caveat">
            {selectedSummary?.caveat}
          </p>
        </div>
      </aside>
    </div>
  );
}
