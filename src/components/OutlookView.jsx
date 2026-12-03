import { useState } from "react";

import MatchContext from "./MatchContext";
import { ArchetypeJourneyView } from "./outlook/ArchetypeJourney";
import { OutlookHistoryState, OutlookMissing } from "./outlook/OutlookStates";
import { PerformanceView } from "./outlook/PerformanceView";
import { ProjectionView } from "./outlook/ProjectionView";

export default function OutlookView({
  model,
  statBasisLabel,
  onEditMatchup,
}) {
  const [
    activeOutlook,
    setActiveOutlook,
  ] =
    useState("projection");

  if (
    !model.projectionsAvailable ||
    !model.selectedProjection ||
    !model.comparisonProjection
  ) {
    return (
      <section className="main-view outlook-view">
        <MatchContext
          left={
            model.selectedPlayer
          }
          right={
            model.comparisonPlayer
          }
          similarity={
            model.comparisonPlayer
              .similarity ?? 0
          }
          profile={
            model.profile
          }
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

        <OutlookMissing
          onRetry={() => model.loadProjections(true)}
          message={
            model.projectionError
          }
          loading={
            model.projectionLoading
          }
        />
      </section>
    );
  }

  return (
    <section className="main-view outlook-view">
      <MatchContext
        left={
          model.selectedPlayer
        }
        right={
          model.comparisonPlayer
        }
        similarity={
          model.comparisonPlayer
            .similarity ?? 0
        }
        profile={
          model.profile
        }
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
        className="outlook-switcher"
        aria-label="Outlook views"
      >
        <div>
          <button
            type="button"
            className={
              activeOutlook ===
              "projection"
                ? "active"
                : ""
            }
            onClick={() =>
              setActiveOutlook(
                "projection"
              )
            }
          >
            Projection
          </button>

          <button
            type="button"
            className={
              activeOutlook ===
              "journey"
                ? "active"
                : ""
            }
            onClick={() => {
              model.loadHistory();
              setActiveOutlook(
                "journey"
              );
            }}
          >
            Archetype journey
          </button>

          <button
            type="button"
            className={
              activeOutlook ===
              "performance"
                ? "active"
                : ""
            }
            onClick={() =>
              setActiveOutlook(
                "performance"
              )
            }
          >
            Model performance
          </button>
        </div>
      </nav>

      <div className="outlook-workspace">
        {activeOutlook ===
          "projection" && (
          <ProjectionView
            model={model}
          />
        )}

        {activeOutlook ===
          "journey" && (
          model.historyAvailable ? (
            <ArchetypeJourneyView
              model={model}
            />
          ) : (
            <OutlookHistoryState
              model={model}
            />
          )
        )}

        {activeOutlook ===
          "performance" && (
          <PerformanceView
            model={model}
          />
        )}
      </div>
    </section>
  );
}
