"""Verify Clean-only records against the pinned official RoboTwin snapshot."""
import hashlib
import json
from pathlib import Path
ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / 'data/sources/robotwin_official_ccd0c5e.json'
SHA = 'ccd0c5e841bc5a94c384e0a650b190071b7a85e2'

def validate_rows(rows):
    original = json.loads(SOURCE.read_text())
    entries = {e['id']: e for e in original['entries']}
    if len(rows) != len(entries) or len({r['id'] for r in rows}) != len(rows):
        raise ValueError('Missing or duplicate records')
    seen = set()
    for row in rows:
        source_id = row['source_entry_id']
        if source_id not in entries or source_id in seen:
            raise ValueError('Unknown or repeated source entry')
        seen.add(source_id)
        e = entries[source_id]
        expected = dict(benchmark='RoboTwin 2.0', training_regime='clean_only',
                        training_group=e['setting'], model=e['name'],
                        c2c=e['easy_mean'], c2r=e['hard_mean'],
                        average=round((e['easy_mean']+e['hard_mean'])/2,4),
                        source_version=SHA, source_sha256=hashlib.sha256(SOURCE.read_bytes()).hexdigest())
        if any(row.get(k) != v for k,v in expected.items()):
            raise ValueError('Protocol or transcription mismatch: ' + source_id)
        if '/blob/'+SHA+'/' not in row.get('source_url',''):
            raise ValueError('Unpinned source')
    return rows

def validate():
    return validate_rows([json.loads(x) for x in (ROOT/'data/robotwin_clean_results.jsonl').read_text().splitlines()])

if __name__ == '__main__':
    print(f'Validated {len(validate())} Clean-only RoboTwin records against official snapshot.')
