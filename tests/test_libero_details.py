"""Ensure every displayed release claim and training detail has traceable provenance."""
import json
from pathlib import Path
import unittest
from urllib.parse import urlparse
ROOT=Path(__file__).resolve().parents[1]
class DetailEvidenceTests(unittest.TestCase):
    def test_every_record_has_audited_details_and_explicit_release_states(self):
        rows=[json.loads(x) for x in (ROOT/'data/libero_results.jsonl').read_text().splitlines()]
        details=json.loads((ROOT/'data/libero_details.json').read_text())
        self.assertEqual(set(details),{r['id'] for r in rows})
        self.assertNotIn('Octo',{r['model'] for r in rows})
        for rid,d in details.items():
            with self.subTest(record=rid):
                self.assertRegex(d['verified_at'],r'^\d{4}-\d{2}-\d{2}$')
                self.assertTrue(d['sections'])
                for s in d['sections']:
                    self.assertTrue(s['items'])
                    self.assertTrue(s['sources'])
                    for item in s['items']:
                        self.assertTrue(item['label'] and item['value'])
                    for source in s['sources']:
                        self.assertEqual(urlparse(source['url']).scheme,'https')
                        self.assertTrue(source['label'])
                for key in ['training_code','libero_weights']:
                    a=d[key]
                    self.assertIn(a['status'],['released','partial','unknown'])
                    self.assertTrue(a['note'])
                    if a['status']!='unknown':self.assertEqual(urlparse(a['url']).scheme,'https')
                    else:self.assertIsNone(a['url'])
    def test_partial_weights_and_independent_pi0_results_remain_explicit(self):
        details=json.loads((ROOT/'data/libero_details.json').read_text())
        self.assertEqual(details['lingbot_va_2026_lingbot_va_main']['libero_weights']['status'],'partial')
        self.assertIn('仅 Long',details['lingbot_va_2026_lingbot_va_main']['libero_weights']['label'])
        self.assertIn('lawam_2026_pi0_baseline',details)
        self.assertIn('openvla_oft_2025_pi0_baseline',details)
