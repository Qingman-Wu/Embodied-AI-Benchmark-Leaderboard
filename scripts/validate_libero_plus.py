#!/usr/bin/env python3
"""Validate LIBERO-Plus independently from the original LIBERO schema."""
import argparse
from datetime import date
import json
import math
from pathlib import Path
import re
import sys
from urllib.parse import urlparse

ROOT = Path(__file__).resolve().parents[1]
SCORES = ('camera', 'robot', 'language', 'light', 'background', 'noise', 'layout', 'total')


def unique_object(pairs):
    result = {}
    for key, value in pairs:
        if key in result:
            raise ValueError('Duplicate JSON key: ' + key)
        result[key] = value
    return result


def validate(path):
    rows = [json.loads(line, object_pairs_hook=unique_object)
            for line in path.read_text(encoding='utf-8').splitlines() if line.strip()]
    if not rows:
        raise ValueError('Empty LIBERO-Plus dataset')
    ids = set()
    for row in rows:
        if not isinstance(row, dict):
            raise ValueError('Every row must be an object')
        for key in ('id', 'model', 'setting', 'notes', 'source_url', 'source_version', 'source_table'):
            if not isinstance(row.get(key), str) or not row[key].strip():
                raise ValueError('Missing text field: ' + key)
        if row['id'] in ids:
            raise ValueError('Duplicate ID: ' + row['id'])
        ids.add(row['id'])
        if row.get('benchmark') != 'LIBERO-Plus':
            raise ValueError('Only LIBERO-Plus results belong in this dataset')
        if row.get('training_group') not in ('baseline', 'plus_sft', 'unspecified'):
            raise ValueError('Unknown training group')
        if row.get('aggregation', 'benchmark_total') not in ('benchmark_total', 'macro_average', 'reported_unspecified', 'suite_average'):
            raise ValueError('Unknown aggregation')
        if row.get('verification_status') == 'pending' and any(row.get(k) is not None for k in SCORES):
            raise ValueError('Pending records cannot contain scores')
        for key in SCORES:
            if key not in row:
                raise ValueError('Missing score field: ' + key)
            value = row[key]
            if value is not None and (type(value) not in (int, float) or
                                      not math.isfinite(value) or not 0 <= value <= 100):
                raise ValueError('Invalid score: ' + key)
        url = urlparse(row['source_url'])
        if url.scheme != 'https' or not url.netloc:
            raise ValueError('A public HTTPS source is required')
        if url.netloc == 'github.com' and (not re.fullmatch(r'[a-f0-9]{40}', row['source_version']) or
                                           '/blob/' + row['source_version'] + '/' not in url.path):
            raise ValueError('GitHub source must be pinned to its recorded commit')
        date.fromisoformat(row.get('verified_at', ''))
    return rows


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--data', type=Path, default=ROOT / 'data/libero_plus_results.jsonl')
    args = parser.parse_args()
    try:
        rows = validate(args.data)
    except (OSError, ValueError, TypeError) as error:
        print(error, file=sys.stderr)
        return 1
    print(f'Validated {len(rows)} independent LIBERO-Plus records.')
    return 0


if __name__ == '__main__':
    sys.exit(main())
