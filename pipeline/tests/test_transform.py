from __future__ import annotations

import pandas as pd

from pipeline.transform import (
    normalize_country,
    normalize_hight_cited,
    normalize_paper_trend,
    normalize_subject,
)


def test_normalize_country_basic():
    raw = [{"name": "USA", "value": 10}, {"name": "China", "value": 8}]
    df = normalize_country(raw, window_year=5, mesh_filter=None)
    assert set(df.columns) == {"window_year", "mesh_filter", "country", "n_papers"}
    assert len(df) == 2
    assert df["n_papers"].sum() == 18


def test_normalize_paper_trend_basic():
    raw = [{"name": "2019", "value": 5}, {"name": 2020, "value": 7}]
    df = normalize_paper_trend(raw, window_year=5, mesh_filter="heart")
    assert set(df.columns) == {"window_year", "mesh_filter", "year", "n_papers"}
    assert len(df) == 2
    assert sorted(df["year"].tolist()) == [2019, 2020]


def test_normalize_hight_cited_basic():
    raw = [
        {
            "pmid": "1",
            "title": "Test",
            "journal": "J1",
            "pyear": 2020,
            "cited_count": 3,
            "name": ["A", "B"],
            "years": [{"year": 2020, "count": 1}, {"year": 2021, "count": 2}],
        }
    ]
    df_papers, df_yearly = normalize_hight_cited(raw, window_year=5, mesh_filter=None)
    assert "title" in df_papers.columns
    assert "authors" in df_papers.columns
    assert len(df_papers) == 1
    assert len(df_yearly) == 2


def test_normalize_subject_basic():
    raw = [{"id": 1, "name": "Cancer", "value": 10}]
    df = normalize_subject(raw, window_year=5)
    assert set(df.columns) == {"window_year", "subject_id", "subject_name", "weight"}
    assert df.iloc[0]["subject_name"] == "Cancer"

