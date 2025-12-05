from __future__ import annotations

import logging
from pathlib import Path
from typing import List, Optional

import pandas as pd

from .client import (
    fetch_auaf_relation,
    fetch_country,
    fetch_hight_cited,
    fetch_paper_trend,
    fetch_subject,
)
from .config import CONFIG
from .transform import (
    normalize_auaf_relation,
    normalize_country,
    normalize_hight_cited,
    normalize_paper_trend,
    normalize_subject,
)


logger = logging.getLogger(__name__)


def _ensure_output_dir() -> Path:
    output = CONFIG.output_dir
    output.mkdir(parents=True, exist_ok=True)
    return output


def run_country(year: int, meshs: Optional[List[str]] = None) -> Path:
    output_dir = _ensure_output_dir()
    mesh_filter = ",".join(meshs) if meshs else None
    logger.info("Fetching country data year=%s meshs=%s", year, mesh_filter)
    raw = fetch_country(year, meshs)
    df = normalize_country(raw, window_year=year, mesh_filter=mesh_filter)
    path = output_dir / "country_metrics.parquet"
    df.to_parquet(path, index=False)
    logger.info("Wrote %d rows to %s", len(df), path)
    return path


def run_paper_trend(year: int, meshs: Optional[List[str]] = None) -> Path:
    output_dir = _ensure_output_dir()
    mesh_filter = ",".join(meshs) if meshs else None
    logger.info("Fetching paper_trend data year=%s meshs=%s", year, mesh_filter)
    raw = fetch_paper_trend(year, meshs)
    df = normalize_paper_trend(raw, window_year=year, mesh_filter=mesh_filter)
    path = output_dir / "paper_trend.parquet"
    df.to_parquet(path, index=False)
    logger.info("Wrote %d rows to %s", len(df), path)
    return path


def run_hight_cited(year: int, meshs: Optional[List[str]] = None) -> tuple[Path, Path]:
    output_dir = _ensure_output_dir()
    mesh_filter = ",".join(meshs) if meshs else None
    logger.info("Fetching hight_cited data year=%s meshs=%s", year, mesh_filter)
    raw = fetch_hight_cited(year, meshs)
    df_papers, df_yearly = normalize_hight_cited(raw, window_year=year, mesh_filter=mesh_filter)
    path_papers = output_dir / "hight_cited_papers.parquet"
    path_yearly = output_dir / "hight_cited_yearly_citations.parquet"
    df_papers.to_parquet(path_papers, index=False)
    df_yearly.to_parquet(path_yearly, index=False)
    logger.info("Wrote %d paper rows to %s", len(df_papers), path_papers)
    logger.info("Wrote %d yearly citation rows to %s", len(df_yearly), path_yearly)
    return path_papers, path_yearly


def run_subject(year: int) -> Path:
    output_dir = _ensure_output_dir()
    logger.info("Fetching subject data year=%s", year)
    raw = fetch_subject(year)
    df = normalize_subject(raw, window_year=year)
    path = output_dir / "subject_terms.parquet"
    df.to_parquet(path, index=False)
    logger.info("Wrote %d rows to %s", len(df), path)
    return path


def run_auaf_relation(year: int) -> tuple[Path, Path, Path]:
    output_dir = _ensure_output_dir()
    logger.info("Fetching auaf_relation data year=%s", year)
    raw = fetch_auaf_relation(year)
    df_inst, df_auth, df_edges = normalize_auaf_relation(raw, window_year=year)
    path_inst = output_dir / "institutions.parquet"
    path_auth = output_dir / "authors.parquet"
    path_edges = output_dir / "au_af_edges.parquet"
    df_inst.to_parquet(path_inst, index=False)
    df_auth.to_parquet(path_auth, index=False)
    df_edges.to_parquet(path_edges, index=False)
    logger.info("Wrote %d institutions, %d authors, %d edges", len(df_inst), len(df_auth), len(df_edges))
    return path_inst, path_auth, path_edges


def run_all(year: int, meshs: Optional[List[str]] = None) -> None:
    """
    Convenience function to run the full ETL for a given window year and
    optional MeSH filter list.
    """

    logger.info("Starting full ETL for year=%s meshs=%s", year, meshs)
    run_country(year, meshs)
    run_paper_trend(year, meshs)
    run_hight_cited(year, meshs)
    run_subject(year)
    run_auaf_relation(year)
    logger.info("ETL completed.")
