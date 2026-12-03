const TARGET_META = {
  pts: {
    label: "Points",
    shortLabel: "PTS",
    percentage: false,
  },
  reb: {
    label: "Rebounds",
    shortLabel: "REB",
    percentage: false,
  },
  ast: {
    label: "Assists",
    shortLabel: "AST",
    percentage: false,
  },
  tsPct: {
    label: "True shooting percentage",
    shortLabel: "TS%",
    percentage: true,
  },
  usage: {
    label: "Usage rate",
    shortLabel: "USG%",
    percentage: true,
  },
};

export const PROJECTION_TARGETS = Object.keys(
  TARGET_META
);

function projectionNumber(value) {
  if (
    (typeof value !== "number" && typeof value !== "string") ||
    (typeof value === "string" && !value.trim())
  ) {
    return null;
  }
  const numeric = Number(value);
  return Number.isFinite(numeric) ? numeric : null;
}


export function projectionMeta(key) {
  return TARGET_META[key] ?? {
    label: key,
    shortLabel: key,
    percentage: false,
  };
}

export function formatProjectionValue(
  key,
  value
) {
  const meta =
    projectionMeta(key);

  const numeric =
    projectionNumber(value);

  if (numeric === null) return "Unavailable";

  const rendered =
    Number.isInteger(numeric)
      ? `${numeric}`
      : numeric.toFixed(1);

  return meta.percentage
    ? `${rendered}%`
    : rendered;
}


export function formatProjectionChange(
  key,
  value
) {
  const meta =
    projectionMeta(key);

  const numeric =
    projectionNumber(value);

  if (numeric === null) return "Unavailable";

  const sign =
    numeric > 0
      ? "+"
      : "";

  const rendered =
    Number.isInteger(numeric)
      ? `${numeric}`
      : numeric.toFixed(1);

  return meta.percentage
    ? `${sign}${rendered} percentage points`
    : `${sign}${rendered}`;
}

function projectionErrorUnit(key) {
  const units = {
    pts: "PPG",
    reb: "RPG",
    ast: "APG",
    tsPct: "pp",
    usage: "pp",
  };

  return units[key] ?? "";
}

export function formatProjectionErrorMagnitude(
  key,
  value
) {
  const numeric =
    projectionNumber(value);

  if (numeric === null) return "Unavailable";

  const magnitude = Math.abs(numeric);

  const rendered =
    Number.isInteger(magnitude)
      ? `${magnitude}`
      : magnitude.toFixed(1);

  return `${rendered} ${projectionErrorUnit(
    key
  )}`.trim();
}

export function formatProjectionSignedError(
  key,
  value
) {
  const numeric =
    projectionNumber(value);

  if (numeric === null) return "Unavailable";

  const sign =
    numeric > 0
      ? "+"
      : "";

  const rendered =
    Math.abs(numeric) < 0.05
      ? "0.0"
      : numeric.toFixed(1);

  return `${sign}${rendered} ${projectionErrorUnit(
    key
  )}`.trim();
}

export function formatProjectionError(
  key,
  value
) {
  const magnitude = formatProjectionErrorMagnitude(key, value);
  return magnitude === "Unavailable" ? magnitude : `±${magnitude}`;
}

export function projectionErrorBadge(
  target,
  row
) {
  if (!row || projectionNumber(row.historicalErrorBand80) === null) {
    return {
      label: "Error unavailable",
      tone: "neutral",
    };
  }

  return {
    label: `Hist. error ${formatProjectionError(
      target,
      row.historicalErrorBand80
    )}`,
    tone: "neutral",
  };
}

export function projectionForPlayer(
  dataset,
  playerId
) {
  return (
    dataset?.players?.find(
      (player) =>
        player.id ===
        playerId
    ) ?? null
  );
}

export function projectionDirectionCopy(
  row
) {
  if (!row || projectionNumber(row.projected) === null) {
    return "No projection";
  }

  if (
    row.direction ===
    "Increase"
  ) {
    return "Projected higher";
  }

  if (
    row.direction ===
    "Decrease"
  ) {
    return "Projected lower";
  }

  return "Projected stable";
}

export function featureLabel(
  feature
) {
  const map = {
    current_pts:
      "Current points",
    current_reb:
      "Current rebounds",
    current_ast:
      "Current assists",
    current_stl:
      "Current steals",
    current_blk:
      "Current blocks",
    current_fgPct:
      "Current FG%",
    current_threePct:
      "Current 3P%",
    current_ftPct:
      "Current FT%",
    current_usage:
      "Current usage",
    current_tsPct:
      "Current TS%",
    age: "Age",
    min: "Minutes",
    gp: "Games played",
    delta_pts:
      "Recent points change",
    delta_reb:
      "Recent rebounds change",
    delta_ast:
      "Recent assists change",
    delta_tsPct:
      "Recent TS% change",
    delta_usage:
      "Recent usage change",
    delta_min:
      "Recent minutes change",
    previousSeasonAvailable:
      "Prior-season availability",
    eligibleHistorySeasons:
      "Historical sample",
  };

  return (
    map[feature] ??
    feature
  );
}

export function performanceRead(
  evaluation
) {
  if (!evaluation) {
    return null;
  }

  const selected =
    evaluation.holdout?.selected;

  const baseline =
    evaluation.holdout?.baseline;

  if (!selected || !baseline) {
    return null;
  }

  const improvement =
    baseline.mae
      ? ((baseline.mae - selected.mae) / baseline.mae) * 100
      : 0;

  if (evaluation.selectedModel === "Baseline") {
    return {
      improvement: 0,
      resultLabel: "Baseline selected",
      tone: "neutral",
      headline:
        "The persistence baseline was the strongest model during time-based validation.",
      detail:
        "For this target, keeping the latest value unchanged was more defensible than adding model complexity.",
    };
  }

  if (!evaluation.holdout?.beatsBaseline || improvement <= 0) {
    return {
      improvement,
      resultLabel: "Baseline stronger",
      tone: "loss",
      headline:
        `${evaluation.selectedModel} did not beat the persistence baseline on the held-out season.`,
      detail:
        "The baseline remains the stronger held-out benchmark for this target.",
    };
  }

  let resultLabel = "Strong improvement";
  let headline =
    `${evaluation.selectedModel} produced a strong held-out improvement over the baseline.`;

  if (improvement < 2) {
    resultLabel = "Essentially tied";
    headline =
      `${evaluation.selectedModel} was only marginally better than the baseline.`;
  } else if (improvement < 5) {
    resultLabel = "Small improvement";
    headline =
      `${evaluation.selectedModel} produced a small held-out improvement over the baseline.`;
  } else if (improvement < 10) {
    resultLabel = "Meaningful improvement";
    headline =
      `${evaluation.selectedModel} produced a meaningful held-out improvement over the baseline.`;
  }

  return {
    improvement,
    resultLabel,
    tone: improvement < 2 ? "neutral" : "win",
    headline,
    detail:
      `Holdout MAE improved by ${improvement.toFixed(1)}% relative to the persistence baseline. ` +
      (improvement < 2
        ? "Treat this as effectively tied rather than a major forecasting gain."
        : "This is evidence of added predictive value on the held-out season, not a guarantee that the advantage will persist."),
  };
}

export function holdoutDiagnosticRead(
  evaluation
) {
  const target =
    evaluation?.target;

  const dimensions =
    evaluation?.diagnostics
      ?.dimensions;

  if (!target || !dimensions) {
    return null;
  }

  const scoringGroups =
    dimensions.scoringLevel
      ?.groups ?? [];

  const topScorers =
    scoringGroups.find(
      (row) => row.key === "top"
    ) ?? null;

  const candidates =
    Object.values(dimensions)
      .flatMap(
        (dimension) =>
          (dimension.groups ?? [])
            .filter(
              (group) =>
                Number(
                  group.sampleCount ?? 0
                ) >= 10 &&
                Number.isFinite(
                  Number(
                    group.selectedMAE
                  )
                )
            )
            .map((group) => ({
              ...group,
              dimensionLabel:
                dimension.label,
            }))
      );

  const worstGroup =
    [...candidates].sort(
      (a, b) =>
        Number(b.selectedMAE) -
        Number(a.selectedMAE)
    )[0] ?? null;

  const topScorerLine =
    topScorers
      ? `Top 10% scorers: model MAE ${formatProjectionErrorMagnitude(
          target,
          topScorers.selectedMAE
        )} vs baseline ${formatProjectionErrorMagnitude(
          target,
          topScorers.baselineMAE
        )}; mean signed error ${formatProjectionSignedError(
          target,
          topScorers.meanSignedError
        )}.`
      : "Top-scorer diagnostic unavailable.";

  const worstGroupLine =
    worstGroup
      ? `Highest-error descriptive slice: ${worstGroup.dimensionLabel} · ${worstGroup.label} · MAE ${formatProjectionErrorMagnitude(
          target,
          worstGroup.selectedMAE
        )} · n=${worstGroup.sampleCount}.`
      : "No subgroup has enough held-out observations for a stable descriptive read.";

  return {
    topScorerLine,
    worstGroupLine,
    caveat:
      "These are descriptive holdout slices, not significance tests. Negative signed error means the model underpredicted actual outcomes on average.",
  };
}

export function projectionComparisonRead(
  target,
  left,
  right,
  leftRow,
  rightRow
) {
  if (!leftRow || !rightRow) {
    return null;
  }

  const leftEstimate = projectionNumber(leftRow.projected);
  const rightEstimate = projectionNumber(rightRow.projected);
  if (leftEstimate === null || rightEstimate === null) {
    return {
      headline: "Projection comparison unavailable.",
      detail: "Both players need valid point estimates before they can be compared.",
    };
  }

  const leftHigher = leftEstimate >= rightEstimate;

  const leader =
    leftHigher ? left : right;

  const gap =
    Math.abs(
      Number(leftRow.projected) -
      Number(rightRow.projected)
    );

  const leftError = projectionNumber(leftRow.historicalErrorBand80);
  const rightError = projectionNumber(rightRow.historicalErrorBand80);
  const errorBand = leftError !== null && rightError !== null && leftError >= 0 && rightError >= 0
    ? Math.max(leftError, rightError)
    : null;

  const gapText =
    formatProjectionChange(
      target,
      gap
    ).replace(/^\+/, "");

  const detail =
    `${left.name}: ${formatProjectionValue(target, leftRow.projected)} · ` +
    `${right.name}: ${formatProjectionValue(target, rightRow.projected)}. ` +
    `Point-estimate gap: ${gapText}.`;

  if (gap === 0) {
    return {
      headline:
        `Both players have the same point estimate for ${projectionMeta(
          target
        ).label.toLowerCase()}.`,
      detail:
        `${detail} Equal point estimates do not imply identical actual outcomes.`,
    };
  }

  if (errorBand === null) {
    return {
      headline: `${leader.name} has the higher point estimate for ${projectionMeta(target).label.toLowerCase()}.`,
      detail: `${detail} Historical error is unavailable, so the gap cannot be compared with the model's historical error-band magnitude.`,
    };
  }

  if (errorBand > 0 && gap < errorBand) {
    return {
      headline:
        `${leader.name} has the higher point estimate, but the gap is smaller than the model's historical error-band magnitude.`,
      detail:
        `${detail} Historical 80th-percentile absolute error is ${formatProjectionError(
          target,
          errorBand
        )}, so this should not be treated as a clear separation.`,
    };
  }

  return {
    headline:
      `${leader.name} has the higher point estimate for ${projectionMeta(
        target
      ).label.toLowerCase()}.`,
    detail:
      `${detail} The gap is at least as large as the model's historical error-band magnitude, but this is still not a formal significance test.`,
  };
}

export function playerProjectionStory(
  playerName,
  projection
) {
  const rows =
    projection?.projections;

  if (!rows || ["usage", "pts", "ast", "tsPct"].some(
    (target) => projectionNumber(rows[target]?.change) === null
  )) {
    return null;
  }

  const usage =
    Number(
      rows.usage?.change ?? 0
    );

  const scoring =
    Number(
      rows.pts?.change ?? 0
    );

  const playmaking =
    Number(
      rows.ast?.change ?? 0
    );

  const efficiency =
    Number(
      rows.tsPct?.change ?? 0
    );

  if (
    usage >= 1 &&
    efficiency <= -1
  ) {
    return {
      headline:
        `${playerName} projects toward a larger offensive role with some efficiency pressure.`,
      watch:
        "Watch whether the player can absorb added usage without the efficiency decline becoming larger than the model expects.",
    };
  }

  if (
    usage >= 1 &&
    (scoring >= 1 ||
      playmaking >= 0.5)
  ) {
    return {
      headline:
        `${playerName} projects toward modest offensive-role expansion.`,
      watch:
        "Watch usage, minutes and efficiency together. More volume is most valuable if efficiency remains stable.",
    };
  }

  if (usage <= -1) {
    return {
      headline:
        `${playerName} projects toward a somewhat smaller offensive role.`,
      watch:
        "Watch whether reduced usage reflects team context or an actual change in the player's role and production.",
    };
  }

  if (
    efficiency >= 1 &&
    Math.abs(usage) < 1
  ) {
    return {
      headline:
        `${playerName} projects to keep a similar role with better scoring efficiency.`,
      watch:
        "Watch whether the efficiency improvement holds without a major change in usage.",
    };
  }

  return {
    headline:
      `${playerName}'s projected offensive profile is broadly stable.`,
    watch:
      "The model does not see a large role-level change. Monitor minutes, usage and efficiency for evidence that the current profile is breaking in a new direction.",
  };
}

// Mirrors the held-out "Top 10% scorers" slice, which ranks players by
// source-season PTS within the projected sample.
export function topScorerCaution(evaluation, dataset, entries) {
  const group = evaluation?.diagnostics?.dimensions?.scoringLevel?.groups?.find(
    (row) => row.key === "top"
  );

  if (!group || !(group.maeImprovementPct < 0)) {
    return null;
  }

  const pool = (dataset?.players ?? [])
    .map((row) => Number(row.projections?.pts?.current))
    .filter(Number.isFinite)
    .sort((a, b) => b - a);

  if (!pool.length) {
    return null;
  }

  const cutoff = pool[Math.max(0, Math.ceil(pool.length * 0.1) - 1)];
  const names = (entries ?? [])
    .filter(({ projection }) => {
      const points = Number(projection?.projections?.pts?.current);
      return Number.isFinite(points) && points >= cutoff;
    })
    .map(({ player }) => player.name);

  if (!names.length) {
    return null;
  }

  const who =
    names.length === 1
      ? `${names[0]} is a top-10% scorer`
      : `${names.join(" and ")} are both top-10% scorers`;

  return (
    `${who} this season. In the held-out test, persistence beat ` +
    `${evaluation.selectedModel} on this stat for top-10% scorers: ` +
    `${group.baselineMAE.toFixed(3)} against ${group.selectedMAE.toFixed(3)} ` +
    `average miss (${group.sampleCount} players).`
  );
}
