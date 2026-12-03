import { describe, expect, test } from "vitest";

import { buildDecisionBrief } from "../../src/model/humanInsights";

const left = { id: 1, name: "Player A", pts: 30, usage: 35 };
const right = { id: 2, name: "Player B", pts: 22, usage: 27 };

const drivers = [
  { key: "pts", longLabel: "Points", contributionShare: 31 },
  { key: "ast", longLabel: "Assists", contributionShare: 18 },
];
const differences = [
  { key: "usage", longLabel: "Usage rate", percentage: true },
];

describe("buildDecisionBrief", () => {
  test("summary and rows name the same driving stats", () => {
    const brief = buildDecisionBrief({
      left,
      right,
      similarity: 94,
      drivers,
      differences,
      stability: null,
    });

    expect(brief.summary).toContain("94/100");
    expect(brief.summary).toContain("Points and assists account for 49%");
    expect(brief.rows[0].text).toBe("Points (31%), Assists (18%)");
    expect(brief.rows[1].text).toBe(
      "Usage rate: 35.0% for Player A, 27.0% for Player B"
    );
  });
});
