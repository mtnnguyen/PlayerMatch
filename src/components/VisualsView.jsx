import {
  useState,
} from "react";

import ArchetypeMap from "./ArchetypeMap";
import DistributionChart from "./DistributionChart";
import LeagueProfile from "./LeagueProfile";
import MatchContext from "./MatchContext";
import MatchDriversChart from "./MatchDriversChart";
import PlayerStyleMap from "./PlayerStyleMap";
import ScatterPlot from "./ScatterPlot";
import VisualSwitcher from "./VisualSwitcher";

export default function VisualsView({
  model,
  statBasisLabel,
  onEditMatchup,
}) {
  const [
    activeVisual,
    setActiveVisual,
  ] = useState("profile");

  const summary =
    model.friendlyProfileSummary;

  return (
    <section className="v3-view visuals-view visuals-view--expanded">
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

      <VisualSwitcher
        activeView={
          activeVisual
        }
        onChange={
          setActiveVisual
        }
      />

      <div className="visual-workspace">
        {activeVisual ===
          "profile" && (
          <div className="visuals-view-grid">
            <LeagueProfile
              rows={
                model.zScoreProfile
              }
              left={
                model.selectedPlayer
              }
              right={
                model.comparisonPlayer
              }
            />

            <aside className="human-read-card v3-card">
              <div className="v3-card-title">
                <h3>What stands out</h3>
              </div>

              <div className="human-read-body">
                <p>{summary?.headline}</p>
                <p>{summary?.difference}</p>
                <p>{summary?.similarity}</p>
                <p className="human-read-caveat">
                  {summary?.caveat}
                </p>
              </div>
            </aside>
          </div>
        )}

        {activeVisual ===
          "scatter" && (
          <ScatterPlot
            players={
              model.players
            }
            left={
              model.selectedPlayer
            }
            right={
              model.comparisonPlayer
            }
            onSelectComparison={
              model.selectComparison
            }
          />
        )}

        {activeVisual ===
          "distribution" && (
          <DistributionChart
            players={
              model.players
            }
            left={
              model.selectedPlayer
            }
            right={
              model.comparisonPlayer
            }
          />
        )}

        {activeVisual ===
          "drivers" && (
          <MatchDriversChart
            featureRows={
              model.featureRows
            }
            left={
              model.selectedPlayer
            }
            right={
              model.comparisonPlayer
            }
            profile={
              model.profile
            }
          />
        )}

        {activeVisual ===
          "styleMap" && (
          <PlayerStyleMap
            players={
              model.players
            }
            left={
              model.selectedPlayer
            }
            right={
              model.comparisonPlayer
            }
            weights={
              model.effectiveWeights
            }
            profile={
              model.profile
            }
            onSelectComparison={
              model.selectComparison
            }
          />
        )}

        {activeVisual ===
          "archetypes" && (
          <ArchetypeMap
            players={
              model.players
            }
            left={
              model.selectedPlayer
            }
            right={
              model.comparisonPlayer
            }
            weights={
              model.effectiveWeights
            }
            profile={
              model.profile
            }
            onSelectComparison={
              model.selectComparison
            }
          />
        )}
      </div>
    </section>
  );
}
