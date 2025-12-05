from __future__ import annotations

import json
from typing import Any, Dict, List, Optional

import requests

from .config import CONFIG


class ApiError(RuntimeError):
    """Raised when the remote API returns a non‑200 code field."""


def _get(path: str, params: Optional[Dict[str, Any]] = None) -> Dict[str, Any]:
    """
    Internal helper for GET requests.

    - Uses CONFIG.base_url as prefix.
    - Validates HTTP status and `code` field in JSON.
    """

    url = f"{CONFIG.base_url}/{path.lstrip('/')}"
    resp = requests.get(url, params=params or {}, timeout=30)
    resp.raise_for_status()
    data = resp.json()
    if not isinstance(data, dict) or data.get("code") != 200:
        raise ApiError(f"API error for {url}: {data!r}")
    return data


def fetch_country(year: int, meshs: Optional[List[str]] = None) -> List[Dict[str, Any]]:
    """
    Fetch country‑level publication data.

    Mirrors the frontend `/country?year=5[&meshs=[...]]` usage.
    """

    params: Dict[str, Any] = {"year": year}
    if meshs:
        # Frontend uses `meshs=[..]` in the query string; here we JSON‑encode
        # the list so the API receives a consistent representation.
        params["meshs"] = json.dumps(meshs, ensure_ascii=False)
    data = _get("country", params=params)
    return data.get("data", [])


def fetch_paper_trend(year: int, meshs: Optional[List[str]] = None) -> List[Dict[str, Any]]:
    """
    Fetch yearly publication counts.
    """

    params: Dict[str, Any] = {"year": year}
    if meshs:
        params["meshs"] = json.dumps(meshs, ensure_ascii=False)
    data = _get("paper_trend", params=params)
    return data.get("data", [])


def fetch_hight_cited(year: int, meshs: Optional[List[str]] = None) -> List[Dict[str, Any]]:
    """
    Fetch highly cited papers metadata.
    """

    params: Dict[str, Any] = {"year": year}
    if meshs:
        params["meshs"] = json.dumps(meshs, ensure_ascii=False)
    data = _get("hight_cited", params=params)
    return data.get("data", [])


def fetch_subject(year: int) -> List[Dict[str, Any]]:
    """
    Fetch subject / MeSH‑like terms.
    """

    params: Dict[str, Any] = {"year": year}
    data = _get("subject", params=params)
    return data.get("data", [])


def fetch_auaf_relation(year: int) -> List[Dict[str, Any]]:
    """
    Fetch institution‑author relation data.

    The frontend expects a list where each item contains:
    - name: institution name
    - count: number of papers for that institution
    - author: list of { name, count } for authors at that institution
    """

    params: Dict[str, Any] = {"year": year}
    data = _get("auaf_relation", params=params)
    return data.get("data", [])
