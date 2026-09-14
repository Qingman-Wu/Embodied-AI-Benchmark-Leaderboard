# Leaderboard websites

- [LIBERO](https://qingman-wu.github.io/Embodied-AI-Benchmark-Leaderboard/website/)
- [LIBERO-Plus](https://qingman-wu.github.io/Embodied-AI-Benchmark-Leaderboard/website/libero-plus/)

Each benchmark has a separate page and separate dataset. Navigation links load a new page; no benchmark selector combines tables.

Run from the **repository root**, so both pages can load their data:

```bash
python3 -m http.server 8000
```

Open `http://localhost:8000/website/` or `http://localhost:8000/website/libero-plus/`.
Opening HTML through `file://` does not support the data fetch reliably.

GitHub Pages publishes the repository root from `codex/libero-leaderboard-v1`.
Keep `/website/` in the public URL. The LIBERO-Plus page reads
`../../data/libero_plus_results.jsonl`; its styles and scripts stay in its own folder.

Validation:

```bash
python3 scripts/validate_libero_plus.py
python3 -m unittest discover -s tests -v
node --test tests/libero_plus.test.cjs
```

LIBERO-Plus supports search, training-setting filtering, sorting by model or score,
source-detail dialogs, and horizontal scrolling on narrow screens. Source totals
are never recomputed; null scores sort last in either direction.
