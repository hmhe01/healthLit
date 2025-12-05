from __future__ import annotations

from unittest import mock

from pipeline.client import (
    ApiError,
    fetch_country,
    fetch_hight_cited,
    fetch_paper_trend,
    fetch_subject,
)


@mock.patch("pipeline.client.requests.get")
def test_fetch_country_ok(mock_get):
    mock_get.return_value.status_code = 200
    mock_get.return_value.json.return_value = {"code": 200, "data": [{"name": "USA", "value": 1}]}

    data = fetch_country(5, meshs=None)
    assert data == [{"name": "USA", "value": 1}]


@mock.patch("pipeline.client.requests.get")
def test_fetch_country_api_error_raises(mock_get):
    mock_get.return_value.status_code = 200
    mock_get.return_value.json.return_value = {"code": 500, "msg": "error"}

    try:
        fetch_country(5, meshs=None)
    except ApiError:
        pass
    else:
        assert False, "ApiError not raised"


@mock.patch("pipeline.client.requests.get")
def test_fetch_other_endpoints(mock_get):
    mock_get.return_value.status_code = 200
    mock_get.return_value.json.return_value = {"code": 200, "data": []}

    assert fetch_paper_trend(5, meshs=None) == []
    assert fetch_hight_cited(5, meshs=None) == []
    assert fetch_subject(5) == []

