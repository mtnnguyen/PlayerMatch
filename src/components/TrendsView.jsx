import React from "react";

import {
  formatHistoricalValue,
} from "../model/historical";

import MatchContext from "./MatchContext";
import SimilarityHistoryChart from "./SimilarityHistoryChart";
import TrendLineChart from "./TrendLineChart";

function TrendCard({
  side,
  name,
  trend,
  feature,
}) {
  return (
    <article className={`trend-read-player trend-read-player--${side}`}>
      <strong>{name}</strong>

      {trend ? (
        <>
          <div className="trend-read-values">
            <b>
              {formatHistoricalValue(
                feature,
                trend.first.value
              )}
            </b>

            <span aria-hidden="true">→</span>

            <b>
              {formatHistoricalValue(
                feature,
                trend.latest.value
              )}
            </b>
          </div>

          <p>
            {trend.first.season}
            {" → "}
            {trend.latest.season}
            {" · "}
            {trend.directionText}
          </p>

          <small>
            Peak:{" "}
            {formatHistoricalValue(
              feature,
              trend.peak.value
            )}
            {" in "}
            {trend.peak.season}
            {" · "}
            {trend.consistency}
          </small>
        </>
      ) : (
        <p>
          Not enough eligible seasons in the historical dataset.
        </p>
      )}
    </article>
  );
}

function HistoryMissing({
  message,
  loading = false,
  onRetry,
}) {
  return (
    <section className="history-missing v3-card">
      <div>
        <h2>
          {loading
            ? "Loading multi-season analysis…"
            : "Historical dataset unavailable"}
        </h2>

        <p>
          {loading
            ? "PlayerMatch loads the larger season-history file only when historical analysis is opened."
            : message ||
              "The current-season app still works. Trends needs the generated multi-season dataset."}
        </p>
      </div>

      {!loading && <button type="button" onClick={onRetry}>Try again</button>}
    </section>
  );
}

export default function TrendsView({
  model,
  statBasisLabel,
  onEditMatchup,
}) {
  const [
    activeTrend,
    setActiveTrend,
  ] =
    React.useState(
      "development"
    );

  if (
    !model.historyAvailable
  ) {
    return (
      <section className="v3-view trends-view">
        <MatchContext
          left={model.selectedPlayer}
          right={model.comparisonPlayer}
          similarity={
            model.comparisonPlayer
              .similarity ?? 0
          }
          profile={model.profile}
          statBasisLabel={
            statBasisLabel
          }
          onSwap={
            model.swapPlayers
          }
          onEditMatchup={
            onEditMatchup
          }
        />

        <HistoryMissing
          onRetry={() => model.loadHistory(true)}
          message={
            model.historyError
          }
          loading={
            model.historyLoading
          }
        />
      </section>
    );
  }

  const allSeasons =
    model.historyDataset.meta
      ?.seasons ??
    model.historyDataset.seasons.map(
      (season) =>
        season.season
    );

  const similarity =
    model.similarityHistorySummary;

  return (
    <section className="v3-view trends-view">
      <MatchContext
        left={model.selectedPlayer}
        right={model.comparisonPlayer}
        similarity={
          model.comparisonPlayer
            .similarity ?? 0
        }
        profile={model.profile}
        statBasisLabel={
          statBasisLabel
        }
        onSwap={
          model.swapPlayers
        }
        onEditMatchup={
          onEditMatchup
        }
      />

      <nav
        className="trend-switcher"
        aria-label="Historical analysis views"
      >
        <div>
          <button
            type="button"
            className={
              activeTrend ===
              "development"
                ? "active"
                : ""
            }
            onClick={() =>
              setActiveTrend(
                "development"
              )
            }
          >
            Development
          </button>

          <button
            type="button"
            className={
              activeTrend ===
              "similarity"
                ? "active"
                : ""
            }
            onClick={() =>
              setActiveTrend(
                "similarity"
              )
            }
          >
            Similarity over time
          </button>
        </div>
      </nav>

      {activeTrend ===
        "development" && (
        <div className="historical-grid">
          <TrendLineChart
            left={
              model.selectedPlayer
            }
            right={
              model.comparisonPlayer
            }
            leftHistory={
              model.selectedHistory
            }
            rightHistory={
              model.comparisonHistory
            }
            feature={
              model.trendFeature
            }
            onFeatureChange={
              model.setTrendFeatureKey
            }
            allSeasons={
              allSeasons
            }
          />

          <aside className="v3-card historical-read-card">
            <div className="v3-card-title">
              <h3>What changed</h3>
            </div>

            <TrendCard
              side="left"
              name={
                model.selectedPlayer
                  .name
              }
              trend={
                model.selectedTrend
              }
              feature={
                model.trendFeature
              }
            />

            <TrendCard
              side="right"
              name={
                model.comparisonPlayer
                  .name
              }
              trend={
                model.comparisonTrend
              }
              feature={
                model.trendFeature
              }
            />

            <article className="historical-comparison-read">
              <p>
                {
                  model.trendRead
                    ?.comparison
                }
              </p>
            </article>

            <article className="historical-caution">
              <p>
                  {
                    model.trendRead
                      ?.caveat
                  }
                </p>
            </article>
          </aside>
        </div>
      )}

      {activeTrend ===
        "similarity" && (
        <div className="historical-grid">
          <SimilarityHistoryChart
            rows={
              model.similarityHistory
            }
            left={
              model.selectedPlayer
            }
            right={
              model.comparisonPlayer
            }
          />

          <aside className="v3-card historical-read-card similarity-read-card">
            <div className="v3-card-title">
              <h3>Similarity by season</h3>
            </div>

            {similarity ? (
              <>
                <article className="similarity-history-lead">
                  <span>
                    Overall read
                  </span>

                  <strong>
                    {similarity.trend}
                  </strong>

                  <p>
                    {similarity.seasonCount} shared eligible seasons are available.
                  </p>
                </article>

                <article>
                  <span>
                    First available season
                  </span>

                  <div className="history-score-row">
                    <strong>
                      {
                        similarity
                          .first
                          .season
                      }
                    </strong>

                    <b>
                      {similarity.first.score.toFixed(
                        0
                      )}
                      /100
                    </b>
                  </div>
                </article>

                <article>
                  <span>
                    Latest available season
                  </span>

                  <div className="history-score-row">
                    <strong>
                      {
                        similarity
                          .latest
                          .season
                      }
                    </strong>

                    <b>
                      {similarity.latest.score.toFixed(
                        0
                      )}
                      /100
                    </b>
                  </div>
                </article>

                <article>
                  <span>
                    Historical range
                  </span>

                  <p>
                    Peak:{" "}
                    <strong>
                      {similarity.peak.score.toFixed(
                        0
                      )}
                      /100
                    </strong>
                    {" in "}
                    {similarity.peak.season}
                    . Low:{" "}
                    <strong>
                      {similarity.low.score.toFixed(
                        0
                      )}
                      /100
                    </strong>
                    {" in "}
                    {similarity.low.season}
                    .
                  </p>

                  <small>
                    {similarity.stability}
                  </small>
                </article>

                <article className="historical-caution">
              <p>
                      {
                        similarity.caveat
                      }
                    </p>
            </article>
              </>
            ) : (
              <article className="history-no-overlap">
                <span>
                  Not enough overlap
                </span>

                <p>
                  These players do not have enough shared eligible historical seasons to calculate a similarity trend.
                </p>
              </article>
            )}
          </aside>
        </div>
      )}
    </section>
  );
}
