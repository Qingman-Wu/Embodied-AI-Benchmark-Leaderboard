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

    def test_program_based_policy_retains_its_protocol_and_no_weight_link(self):
        rid = 'libero_plus_airdive_20261229'
        row = next(r for r in self._rows('data/libero_plus_results.jsonl') if r['id'] == rid)
        detail = self._details('data/libero_plus_details.json')[rid]
        self.assertEqual(row['category'], 'Reference Policy')
        self.assertEqual(row['checkpoint_status'], 'not_applicable')
        self.assertIsNone(detail['libero_weights']['url'])
        self.assertEqual(detail['libero_weights']['label'], '无需专用权重')
        self.assertIn(row['protocol_note'],
                      [i['value'] for sec in detail['sections'] for i in sec['items']])

    def test_robotwin_details_cover_every_record(self):
        self._assert_complete(self._rows('data/robotwin_clean_results.jsonl'),
                              self._details('data/robotwin_clean_details.json'))

    def test_resource_status_matches_the_released_artifact_scope(self):
        plus = self._details('data/libero_plus_details.json')
        robotwin = self._details('data/robotwin_clean_details.json')

        self.assertEqual(plus['libero_plus_qwen_context']['training_code']['status'], 'unknown')
        self.assertIsNone(plus['libero_plus_qwen_context']['training_code']['url'])
        self.assertEqual(plus['libero_plus_official_openvla']['libero_weights']['status'], 'partial')
        self.assertEqual(plus['libero_plus_official_openvla_oft']['libero_weights']['status'], 'partial')
        self.assertEqual(plus['libero_plus_star_alpha_generalist']['training_code']['url'],
                         'https://github.com/starVLA/starVLA-alpha')
        self.assertEqual(plus['libero_plus_faster_wam']['libero_weights']['url'],
                         'https://huggingface.co/hustvl/FasterWAM')
        self.assertEqual(plus['libero_plus_vla_jepa']['libero_weights']['url'],
                         'https://huggingface.co/ginwind/VLA-JEPA')
        self.assertEqual(plus['libero_plus_jepa_wam']['libero_weights']['url'],
                         'https://huggingface.co/CokeAnd1ce/JEPA_WAM')
        self.assertEqual(plus['libero_plus_abot_m0']['libero_weights']['url'],
                         'https://huggingface.co/acvlab/ABot-M0-LIBERO')
        self.assertEqual(robotwin['robotwin_clean_cotrain:Abot_M0']['libero_weights']['url'],
                         'https://huggingface.co/acvlab/ABot-M0-RoboTwin2')
