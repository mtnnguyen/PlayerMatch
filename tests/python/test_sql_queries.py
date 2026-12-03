import importlib.util
import json
from pathlib import Path
import unittest

ROOT = Path(__file__).resolve().parents[2]
spec = importlib.util.spec_from_file_location("build_sqlite", ROOT / "scripts/build_sqlite.py")
build_sqlite = importlib.util.module_from_spec(spec)
spec.loader.exec_module(build_sqlite)


def run(connection, name):
    return connection.execute((ROOT / "sql" / name).read_text(encoding="utf-8")).fetchall()


class SqlQueryTests(unittest.TestCase):
    """The SQL answers must agree with what the Python trainer wrote to projections.json."""

    @classmethod
    def setUpClass(cls):
        cls.db = build_sqlite.build()
        cls.projections = json.loads((ROOT / "public/projections.json").read_text(encoding="utf-8"))

    def holdout(self, target):
        return self.projections["evaluation"][target]["holdout"]["baseline"]

    def top_scorers(self, target):
        groups = self.projections["evaluation"][target]["diagnostics"]["dimensions"]["scoringLevel"]["groups"]
        return next(group for group in groups if group["key"] == "top")

    def test_players_per_season(self):
        self.assertEqual(
            run(self.db, "01_players_per_season.sql"),
            [("2020-21", 403), ("2021-22", 423), ("2022-23", 409),
             ("2023-24", 411), ("2024-25", 422), ("2025-26", 420)],
        )

    def test_transition_count_matches_training_examples(self):
        [(count,)] = run(self.db, "02_season_transitions.sql")
        self.assertEqual(count, self.projections["meta"]["trainingExampleCount"])

    def test_persistence_error_matches_trainer(self):
        [(players, pts, reb, ts)] = run(self.db, "03_persistence_error.sql")
        self.assertEqual(players, self.holdout("pts")["sampleCount"])
        self.assertAlmostEqual(pts, self.holdout("pts")["mae"], places=3)
        self.assertAlmostEqual(reb, self.holdout("reb")["mae"], places=3)
        self.assertAlmostEqual(ts, self.holdout("tsPct")["mae"], places=3)

    def test_top_scorer_persistence_error_matches_trainer(self):
        [(players, pts, reb, ts)] = run(self.db, "04_persistence_error_top_scorers.sql")
        self.assertEqual(players, self.top_scorers("pts")["sampleCount"])
        self.assertAlmostEqual(pts, self.top_scorers("pts")["baselineMAE"], places=3)
        self.assertAlmostEqual(reb, self.top_scorers("reb")["baselineMAE"], places=3)
        self.assertAlmostEqual(ts, self.top_scorers("tsPct")["baselineMAE"], places=3)

    def test_scoring_jumps_only_compare_back_to_back_seasons(self):
        rows = run(self.db, "05_biggest_scoring_jumps.sql")
        self.assertEqual(len(rows), 10)
        changes = [row[4] for row in rows]
        self.assertEqual(changes, sorted(changes, reverse=True))

    def test_top_scorers_each_season(self):
        rows = run(self.db, "06_top_scorers_each_season.sql")
        self.assertTrue({row[0] for row in rows} >= {"2020-21", "2025-26"})
        self.assertTrue(all(rank >= 1 for _, rank, _, _ in rows))


if __name__ == "__main__":
    unittest.main()
