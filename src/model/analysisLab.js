import { FEATURES } from "../config/modelConfig";

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

export function zScore(value, mean, std) {
  if (!std) {
    return 0;
  }

  return (Number(value ?? 0) - mean) / std;
}

export function buildZScoreProfile(
  left,
  right,
  stats
) {
  if (!left || !right || !stats) {
    return [];
  }

  return FEATURES.map((feature) => {
    const leftZ = zScore(
      left[feature.key],
      stats[feature.key].mean,
      stats[feature.key].std
    );

    const rightZ = zScore(
      right[feature.key],
      stats[feature.key].mean,
      stats[feature.key].std
    );

    return {
      ...feature,
      leftZ,
      rightZ,
      gap: Math.abs(leftZ - rightZ),
      leftPlot: clamp(leftZ, -3, 3),
      rightPlot: clamp(rightZ, -3, 3),
    };
  });
}
