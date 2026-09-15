import json
from pathlib import Path
import unittest

ROOT = Path(__file__).resolve().parents[1]


class BenchmarkDetailsTests(unittest.TestCase):
    def _rows(self, filename):
        return [json.loads(line) for line in (ROOT / filename).read_text().splitlines() if line.strip()]

    def _details(self, filename):
        return json.loads((ROOT / filename).read_text())

    def _assert_complete(self, rows, details):
        self.assertEqual(set(details), {row['id'] for row in rows})
        for row in rows:
            item = details[row['id']]
            self.assertTrue(item['sections'], row['id'])
            self.assertIn('training_code', item)
            self.assertIn('libero_weights', item)
            self.assertIn(item['training_code']['status'], {'released', 'partial', 'unknown'})
            self.assertIn(item['libero_weights']['status'], {'released', 'partial', 'unknown'})
            for asset in (item['training_code'], item['libero_weights']):
                if asset['status'] == 'unknown':
                    self.assertIsNone(asset.get('url'), row['id'])

    def test_libero_plus_details_cover_every_record(self):
        self._assert_complete(self._rows('data/libero_plus_results.jsonl'),
                              self._details('data/libero_plus_details.json'))

    def test_robotwin_details_cover_every_record(self):
        self._assert_complete(self._rows('data/robotwin_clean_results.jsonl'),
                              self._details('data/robotwin_clean_details.json'))
