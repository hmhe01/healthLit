from __future__ import annotations

from typing import Any, Dict, Iterable, List, Optional, Tuple

import pandas as pd


def _safe_int(value) -> Optional[int]:
    """Best‑effort conversion to int; returns None on failure."""
    try:
        if value is None or value == "":
            return None
        return int(value)
    except (TypeError, ValueError):
        return None


def normalize_country(
    raw: Iterable[Dict[str, Any]],
    *,
    window_year: int,
    mesh_filter: Optional[str],
) -> pd.DataFrame:
    """
    Normalise `/country` data into a flat table.

    Expects items with at least:
    - name: country name
    - value: publication count
    """

    records = []
    for item in raw:
        name = item.get("name")
        value = item.get("value")
        if name is None or value is None:
            continue
        records.append(
            {
                "window_year": window_year,
                "mesh_filter": mesh_filter,
                "country": str(name),
                "n_papers": int(value),
            }
        )
    return pd.DataFrame.from_records(records)


def normalize_paper_trend(
    raw: Iterable[Dict[str, Any]],
    *,
    window_year: int,
    mesh_filter: Optional[str],
) -> pd.DataFrame:
    """
    Normalise `/paper_trend` data into a (year, n_papers) table.

    Expects items with:
    - name: year (int or str)
    - value: publication count
    """

    records = []
    for item in raw:
        year = item.get("name")
        value = item.get("value")
        if year is None or value is None:
            continue
        records.append(
            {
                "window_year": window_year,
                "mesh_filter": mesh_filter,
                "year": int(year),
                "n_papers": int(value),
            }
        )
    return pd.DataFrame.from_records(records)


def normalize_hight_cited(
    raw: Iterable[Dict[str, Any]],
    *,
    window_year: int,
    mesh_filter: Optional[str],
) -> Tuple[pd.DataFrame, pd.DataFrame]:
    """
    Normalise `/hight_cited` data into:
    - a paper‑level table
    - a long table of yearly citation counts

    Based on the fields used in the frontend:
    - title
    - journal
    - pyear
    - cited_count
    - name: list of author names
    - years: list of {year, count}
    - optional pmid, type
    """

    paper_records: List[Dict[str, Any]] = []
    yearly_records: List[Dict[str, Any]] = []

    for idx, item in enumerate(raw):
        pmid = item.get("pmid") or item.get("id") or None
        title = item.get("title")
        journal = item.get("journal")
        pyear = _safe_int(item.get("pyear"))
        cited_count = _safe_int(item.get("cited_count"))
        paper_type = item.get("type")

        authors_field = item.get("name") or []
        if isinstance(authors_field, list):
            authors = [str(a) for a in authors_field]
        else:
            authors = [str(authors_field)]

        if not title:
            # Skip records without a title; they are unlikely to be useful.
            continue

        paper_records.append(
            {
                "window_year": window_year,
                "mesh_filter": mesh_filter,
                "pmid": str(pmid) if pmid is not None else None,
                "title": str(title),
                "journal": str(journal) if journal is not None else None,
                "pyear": pyear,
                "cited_count": cited_count,
                "authors": authors,
                "paper_type": str(paper_type) if paper_type is not None else None,
            }
        )

        yearly = item.get("years") or []
        for yc in yearly:
            year = _safe_int(yc.get("year"))
            count = _safe_int(yc.get("count"))
            if year is None or count is None:
                continue
            yearly_records.append(
                {
                    "window_year": window_year,
                    "mesh_filter": mesh_filter,
                    "pmid": str(pmid) if pmid is not None else None,
                    "year": year,
                    "citations": count,
                }
            )

    df_papers = pd.DataFrame.from_records(paper_records)
    df_yearly = pd.DataFrame.from_records(yearly_records)
    return df_papers, df_yearly


def normalize_subject(
    raw: Iterable[Dict[str, Any]], *, window_year: int
) -> pd.DataFrame:
    """
    Normalise `/subject` data.

    Expects items with:
    - id
    - name
    - value (weight)
    """

    records = []
    for item in raw:
        sid = item.get("id")
        name = item.get("name")
        value = item.get("value")
        if sid is None or name is None or value is None:
            continue
        records.append(
            {
                "window_year": window_year,
                "subject_id": str(sid),
                "subject_name": str(name),
                "weight": float(value),
            }
        )
    return pd.DataFrame.from_records(records)


def normalize_auaf_relation(
    raw: Iterable[Dict[str, Any]], *, window_year: int
) -> Tuple[pd.DataFrame, pd.DataFrame, pd.DataFrame]:
    """
    Normalise `/auaf_relation` data into:
    - institutions table
    - authors table
    - edges table (institution‑author links)

    Expected input format (per frontend `af_au_relation` usage):
    - each item has:
      - name: institution name
      - count: number of papers at that institution
      - author: list of { name, count }
    """

    institutions: List[Dict[str, Any]] = []
    authors: List[Dict[str, Any]] = []
    edges: List[Dict[str, Any]] = []

    # Helper to get or create author index.
    author_index: Dict[str, int] = {}

    for inst_idx, item in enumerate(raw):
        inst_name = item.get("name")
        inst_count = item.get("count", 0)
        if not inst_name:
            continue

        af_id = inst_idx
        institutions.append(
            {
                "window_year": window_year,
                "af_id": af_id,
                "af_name": str(inst_name),
                "n_papers": int(inst_count),
            }
        )

        for author in item.get("author", []):
            au_name = author.get("name")
            au_count = author.get("count", 0)
            if not au_name:
                continue

            if au_name in author_index:
                au_id = author_index[au_name]
                authors[au_id]["n_papers"] += int(au_count)
            else:
                au_id = len(authors)
                author_index[au_name] = au_id
                authors.append(
                    {
                        "window_year": window_year,
                        "au_id": au_id,
                        "au_name": str(au_name),
                        "n_papers": int(au_count),
                    }
                )

            edges.append(
                {
                    "window_year": window_year,
                    "af_id": af_id,
                    "af_name": str(inst_name),
                    "au_id": au_id,
                    "au_name": str(au_name),
                    "weight": int(au_count),
                }
            )

    df_institutions = pd.DataFrame.from_records(institutions)
    df_authors = pd.DataFrame.from_records(authors)
    df_edges = pd.DataFrame.from_records(edges)
    return df_institutions, df_authors, df_edges
