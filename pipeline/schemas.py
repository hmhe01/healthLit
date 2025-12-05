from __future__ import annotations

from dataclasses import dataclass
from typing import List, Optional


@dataclass
class CountryMetric:
    window_year: int
    mesh_filter: Optional[str]
    country: str
    n_papers: int


@dataclass
class PaperTrendRecord:
    window_year: int
    mesh_filter: Optional[str]
    year: int
    n_papers: int


@dataclass
class HighCitedPaper:
    window_year: int
    mesh_filter: Optional[str]
    pmid: Optional[str]
    title: str
    journal: Optional[str]
    pyear: Optional[int]
    cited_count: Optional[int]
    authors: List[str]
    paper_type: Optional[str]


@dataclass
class HighCitedYearlyCitation:
    window_year: int
    mesh_filter: Optional[str]
    pmid: Optional[str]
    year: int
    citations: int


@dataclass
class SubjectTerm:
    window_year: int
    subject_id: str
    subject_name: str
    weight: float


@dataclass
class Institution:
    window_year: int
    af_id: int
    af_name: str
    n_papers: int


@dataclass
class Author:
    window_year: int
    au_id: int
    au_name: str
    n_papers: int


@dataclass
class AuAfEdge:
    window_year: int
    af_id: int
    af_name: str
    au_id: int
    au_name: str
    weight: int
