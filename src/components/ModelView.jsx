import { FEATURES } from "../config/modelConfig";
import CustomWeights from "./CustomWeights";
import MatchContext from "./MatchContext";
import ModelControls from "./ModelControls";

function WeightTable({ profile, weights }) {
  const max = Math.max(...FEATURES.map((feature) => weights[feature.key] ?? 0), 1);

  return (
    <div className="weight-table">
      <h4>{profile} weights</h4>
      <table>
        <tbody>
          {FEATURES.map((feature) => {
            const weight = weights[feature.key] ?? 0;
            return (
              <tr key={feature.key}>
                <th scope="row">{feature.longLabel}</th>
                <td className="weight-table-bar" aria-hidden="true">
                  <span style={{ width: `${(weight / max) * 100}%` }} />
                </td>
                <td>{weight.toFixed(2)}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

export default function ModelView({
  model,
  statBasisLabel,
  onEditMatchup,
}) {
  return (
    <section className="v3-view model-view">
      <MatchContext
        left={model.selectedPlayer}
        right={model.comparisonPlayer}
        similarity={model.comparisonPlayer.similarity ?? 0}
        profile={model.profile}
        statBasisLabel={statBasisLabel}
        onSwap={model.swapPlayers}
        onEditMatchup={onEditMatchup}
      />

      <div className="model-view-grid">
        <section className="v3-card model-controls-card">
          <div className="v3-card-title">
            <h3>What counts as similar</h3>
          </div>

          <ModelControls
            profile={model.profile}
            statBasis={model.statBasis}
            poolFilter={model.poolFilter}
            onProfileChange={model.setProfile}
            onStatBasisChange={model.setStatBasis}
            onPoolFilterChange={model.changePoolFilter}
            supportsAdvancedBases={model.supportsAdvancedBases}
            supportsPositions={model.supportsPositions}
          />

          {model.profile === "Custom" ? (
            <CustomWeights
              weights={model.customWeights}
              onChange={model.changeCustomWeight}
              onReset={model.resetCustomWeights}
            />
          ) : (
            <WeightTable
              profile={model.profile}
              weights={model.effectiveWeights}
            />
          )}
        </section>

        <aside className="v3-card model-guide-card">
          <div className="v3-card-title">
            <h3>What the settings do</h3>
          </div>

          <div className="model-guide-list">
            <article>
              <strong>Balanced</strong>
              <p>Every stat counts the same. This is the default.</p>
            </article>
            <article>
              <strong>Scoring / Playmaking / Defense</strong>
              <p>Weight the stats for one kind of role more heavily.</p>
            </article>
            <article>
              <strong>Per Game</strong>
              <p>Raw box-score production.</p>
            </article>
            <article>
              <strong>Per 36 / Per 100</strong>
              <p>Adjusts for minutes played and team pace, so bench players and starters compare more fairly.</p>
            </article>
            <article>
              <strong>Custom</strong>
              <p>Set each weight yourself.</p>
            </article>
          </div>

          <div className="model-guide-warning">
            These settings only change the similarity score. The Outlook
            forecast does not use them.
          </div>
        </aside>
      </div>
    </section>
  );
}
