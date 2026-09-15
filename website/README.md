# Leaderboard websites

- [LIBERO / LIBERO-Plus / RoboTwin 2.0](https://qingman-wu.github.io/Embodied-AI-Benchmark-Leaderboard/website/)

The shared page provides a three-way benchmark switcher. Each benchmark keeps a separate result JSONL and detail JSON file, while the UI uses the same table, filters, comparison drawer, and source-detail dialog.

Run from the **repository root**, so both pages can load their data:

```bash
python3 -m http.server 8000
```

Open `http://localhost:8000/website/` (the legacy `/website/libero-plus/` entry redirects to the shared page).
Opening HTML through `file://` does not support the data fetch reliably.

GitHub Pages publishes the repository root from `codex/libero-leaderboard-v1`.
Keep `/website/` in the public URL. The shared page reads all result/detail files from
`../data/` relative to the website root.

Validation:

```bash
python3 scripts/validate_libero_plus.py
python3 -m unittest discover -s tests -v
node --test tests/libero_plus.test.cjs
```

All three boards support search, training-setting filtering, sorting by metric,
source-detail dialogs, resource links, comparison, and horizontal scrolling on narrow
screens. Source totals are never recomputed; null scores sort last in either direction.
