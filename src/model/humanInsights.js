export function leagueBand(z) {
  if (z >= 1.5) return { label: "Far above average", short: "Far above" };
  if (z >= 0.5) return { label: "Above average", short: "Above" };
  if (z > -0.5) return { label: "Around average", short: "Average" };
  if (z > -1.5) return { label: "Below average", short: "Below" };
  return { label: "Far below average", short: "Far below" };
}

function statValue(player, feature) {
  const value = Number(player[feature.key] ?? 0).toFixed(1);
  return feature.percentage ? `${value}%` : value;
}

// Every line reads from the same two lists (drivers sorted by contribution
// to the cosine score, differences by weighted z gap). Mixing in category
// percentiles made the brief name different stats for the same claim.
export function buildDecisionBrief({
  left,
  right,
  similarity,
  drivers,
  differences,
  stability,
}) {
  if (!left || !right) return null;

  const topDrivers = (drivers ?? []).slice(0, 2);
  const gap = differences?.[0];
  const score = similarity.toFixed(0);

  const driverShare = topDrivers.reduce(
    (sum, row) => sum + (row.contributionShare ?? 0),
    0
  );

  let summary = `${right.name} scores ${score}/100 against ${left.name}.`;
  if (topDrivers.length) {
    const names = topDrivers.map((row) => row.longLabel.toLowerCase()).join(" and ");
    summary += ` ${names[0].toUpperCase()}${names.slice(1)} account for ${driverShare.toFixed(0)}% of what pushes the score up.`;
  }

  const rows = [];

  if (topDrivers.length) {
    rows.push({
      label: "What drives the match",
      text: topDrivers
        .map((row) => `${row.longLabel} (${row.contributionShare.toFixed(0)}%)`)
        .join(", "),
    });
  }

  if (gap) {
    rows.push({
      label: "Biggest gap",
      text: `${gap.longLabel}: ${statValue(left, gap)} for ${left.name}, ${statValue(right, gap)} for ${right.name}`,
    });
  }

  if (stability) {
    const scores = stability.scores
      .map((item) => `${item.score.toFixed(0)} ${item.label.toLowerCase()}`)
      .join(", ");
    rows.push({
      label: "Across stat views",
      text: `${scores} (range ${stability.range.toFixed(0)} points)`,
    });
  }

  return {
    summary,
    rows,
    caveat:
      "The score compares box-score profiles. It does not measure value, defense beyond steals and blocks, or whether one player could replace the other.",
  };
}

export function buildFriendlyProfileSummary(left, right, rows) {
  if (!left || !right || !rows?.length) return null;

  const largestGap = [...rows].sort((a, b) => b.gap - a.gap)[0];
  const closest = [...rows].sort((a, b) => a.gap - b.gap)[0];
  const leftHigh = [...rows].sort((a, b) => b.leftZ - a.leftZ)[0];
  const rightHigh = [...rows].sort((a, b) => b.rightZ - a.rightZ)[0];

  return {
    headline:
      `${left.name} stands out most in ${leftHigh.longLabel.toLowerCase()}, while ${right.name} stands out most in ${rightHigh.longLabel.toLowerCase()}.`,
    difference:
      `${largestGap.longLabel} is the biggest league-relative difference between them.`,
    similarity:
      `${closest.longLabel} is where their profiles look most alike relative to the league.`,
    caveat:
      "This describes current statistical production relative to the player pool. It does not measure every part of defense, role, health, lineup fit or future development.",
  };
}
