import { percentile } from "./similarity";

export function archetype(players, player) {
  const p = (key) => percentile(players, key, player[key]);
  const pts = p("pts"), ast = p("ast"), reb = p("reb");
  const stl = p("stl"), blk = p("blk"), usage = p("usage");
  const ts = p("tsPct"), three = p("threePct");

  let name = "Balanced contributor";
  if (ast >= 90 && usage >= 85) name = "Primary creator";
  else if (pts >= 90 && three >= 75) name = "Scoring engine";
  else if (reb >= 88 && blk >= 80) name = "Interior anchor";
  else if (stl >= 85 && pts >= 70) name = "Two-way disruptor";
  else if (three >= 85 && ts >= 80) name = "Efficiency spacer";
  else if (reb >= 80 && ast >= 70) name = "Playmaking forward";

  const tags = [
    [usage, "High usage"], [ast, "Playmaking"], [pts, "Scoring"],
    [reb, "Rebounding"], [Math.max(stl, blk), "Defensive activity"],
    [ts, "Efficiency"], [three, "Perimeter shooting"],
  ].sort((a, b) => b[0] - a[0]).slice(0, 3).map((x) => x[1]);

  return { name, tags };
}
