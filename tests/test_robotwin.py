import copy
import importlib.util
from pathlib import Path
import unittest
ROOT = Path(__file__).resolve().parents[1]
spec = importlib.util.spec_from_file_location('robotwin', ROOT / 'scripts/validate_robotwin.py')
module = importlib.util.module_from_spec(spec)
spec.loader.exec_module(module)

class RoboTwinTests(unittest.TestCase):
    def test_official_transcription(self):
        rows = module.validate()
        self.assertEqual(len(rows), 20)
        self.assertEqual(sum(r['training_group'] == 'cotrain' for r in rows), 15)
        fast = next(r for r in rows if r['model'] == 'FastWAM')
        self.assertEqual((fast['c2c'], fast['c2r'], fast['average']), (77.8, 1.9, 39.85))

    def test_mixed_training_and_swapped_scores_rejected(self):
        rows = module.validate()
        for change in ({'training_regime': 'clean_random_mixed'}, {'c2c': rows[0]['c2r']}, {'average': 0}):
            altered = copy.deepcopy(rows)
            altered[0].update(change)
            with self.assertRaises(ValueError):
                module.validate_rows(altered)
