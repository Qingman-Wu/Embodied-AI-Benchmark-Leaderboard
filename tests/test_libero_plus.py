"""Protect benchmark isolation, published totals, and usable provenance."""
import json
from pathlib import Path
import subprocess
import sys
import tempfile
import unittest

ROOT = Path(__file__).resolve().parents[1]


class LiberoPlusTests(unittest.TestCase):
    def run_validator(self, rows=None):
        command = [sys.executable, str(ROOT / 'scripts/validate_libero_plus.py')]
        if rows is None:
            return subprocess.run(command, capture_output=True, text=True)
        with tempfile.TemporaryDirectory() as tmp:
            path = Path(tmp) / 'results.jsonl'
            path.write_text('\n'.join(json.dumps(r) for r in rows))
            return subprocess.run(command + ['--data', str(path)], capture_output=True, text=True)

    def fixture(self):
        return dict(id='example', benchmark='LIBERO-Plus', model='Example',
                    camera=1.0, robot=2.0, language=3.0, light=4.0,
                    background=5.0, noise=6.0, layout=7.0, total=3.9,
                    setting='Reported baseline', training_group='baseline',
                    notes='来源测试', verified_at='2026-09-14',
                    source_url='https://github.com/example/repo/blob/' + 'a'*40 + '/README.md',
                    source_version='a'*40, source_table='LIBERO-Plus Benchmark Leaderboard')

    def test_independently_reported_total_and_missing_dimensions_are_valid(self):
        row = self.fixture()
        row['camera'] = None
        p = self.run_validator([row])
        self.assertEqual(p.returncode, 0, p.stdout + p.stderr)

    def test_original_libero_and_bad_scores_are_rejected(self):
        for changes in ({'benchmark': 'LIBERO'}, {'camera': True}, {'total': 101},
                        {'robot': float('nan')}, {'layout': '7.0'},
                        {'source_url': 'javascript:alert(1)'}, {'source_table': ''},
                        {'verified_at': '2026-99-14'}, {'camera': -1}):
            row = self.fixture()
            row.update(changes)
            p = self.run_validator([row])
            self.assertNotEqual(p.returncode, 0, changes)

    def test_duplicate_ids_are_rejected(self):
        row = self.fixture()
        p = self.run_validator([row, row])
        self.assertNotEqual(p.returncode, 0)

    def test_committed_dataset_validates(self):
        p = self.run_validator()
        self.assertEqual(p.returncode, 0, p.stdout + p.stderr)

    def test_pending_scores_and_unknown_aggregation_are_rejected(self):
        for changes in ({'verification_status': 'pending'}, {'aggregation': 'invented'}):
            row = self.fixture()
            row.update(changes)
            self.assertNotEqual(self.run_validator([row]).returncode, 0)

    def test_unspecified_training_and_suite_average_preserve_missing_metrics(self):
        row = self.fixture()
        row.update(training_group='unspecified', aggregation='suite_average')
        for key in ('camera', 'robot', 'language', 'light', 'background', 'noise', 'layout'):
            row[key] = None
        self.assertEqual(self.run_validator([row]).returncode, 0)
