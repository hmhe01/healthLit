from __future__ import annotations

import argparse
import logging
from typing import List, Optional

from pipeline.config import CONFIG
from pipeline.etl import run_all


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(description="Run ETL on internal PubMed proxy APIs.")
    parser.add_argument(
        "--year",
        type=int,
        default=CONFIG.default_window_years,
        help="Time window (in years) to request from the APIs (default: %(default)s).",
    )
    parser.add_argument(
        "--meshs",
        nargs="*",
        default=None,
        help="Optional list of MeSH terms to filter by.",
    )
    return parser.parse_args()


def main() -> None:
    args = parse_args()
    year: int = args.year
    meshs: Optional[List[str]] = args.meshs

    logging.basicConfig(
        level=logging.INFO,
        format="%(asctime)s [%(levelname)s] %(name)s: %(message)s",
    )
    run_all(year=year, meshs=meshs)


if __name__ == "__main__":
    main()

