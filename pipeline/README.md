# API pipeline
the pipeline produces the following tables:

- `country_metrics` — country‑level publication counts
- `paper_trend` — yearly publication counts over a time window
- `hight_cited_papers` — per‑paper metadata for highly‑cited publications
- `hight_cited_yearly_citations` — long table of yearly citation counts
- `subject_terms` — MeSH‑like subject terms and weights
- `institutions`, `authors`, `au_af_edges` — institution/author nodes and
  edges derived from `/auaf_relation`

All tables are written into `<repo_root>/pipeline_output/` by default and can
later be wired into the frontend or NLP components.

### Usage

1. Create and activate a virtual environment.
2. Install dependencies:

```bash
pip install -r pipeline/requirements.txt
```

3. Run the ETL for the default 5‑year window:

```bash
python -m pipeline.run_etl
```

Or explicitly:

```bash
python pipeline/run_etl.py --year 5
```

4. Generated files will appear under `pipeline_output/`.

### Configuration

Key settings are defined in `pipeline/src/pipeline/config.py` and can be
overridden via environment variables:

- `PUBMED_PROXY_BASE_URL` — base URL for the internal API
- `PIPELINE_OUTPUT_DIR` — directory for output tables
  (default: `<repo_root>/pipeline_output`)

### Tests

Basic unit tests live under `pipeline/tests/` and can be run with:

```bash
pytest pipeline/tests
```
