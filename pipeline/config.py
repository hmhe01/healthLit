from __future__ import annotations

import os
from dataclasses import dataclass
from pathlib import Path


@dataclass(frozen=True)
class PipelineConfig:
    """
    Central configuration for the ETL pipeline.

    Values can be overridden via environment variables so the same code can run
    in different environments.
    """

    base_url: str
    default_window_years: int
    output_dir: Path

    @staticmethod
    def from_env() -> "PipelineConfig":
        # pipeline/config.py -> repo_root
        repo_root = Path(__file__).resolve().parents[1]
        base_url = os.getenv("PUBMED_PROXY_BASE_URL", "http://bdbe.cn/bioservice/pubmed")
        default_window_years = int(os.getenv("PIPELINE_DEFAULT_WINDOW_YEARS", "5"))
        output_dir_str = os.getenv("PIPELINE_OUTPUT_DIR")
        output_dir = Path(output_dir_str) if output_dir_str else repo_root / "pipeline_output"
        return PipelineConfig(
            base_url=base_url.rstrip("/"),
            default_window_years=default_window_years,
            output_dir=output_dir,
        )


CONFIG = PipelineConfig.from_env()
