"""Reusable PDF inspection, integrity verification, text normalization, and vector geometry helpers."""

from __future__ import annotations

import hashlib
import json
import math
import os
import re
from pathlib import Path
from typing import Any, Iterable

import pymupdf

REPO_ROOT = Path(__file__).resolve().parents[2]
CONFIG_PATH = Path(__file__).resolve().parent / "config.json"


def load_config() -> dict[str, Any]:
    return json.loads(CONFIG_PATH.read_text(encoding="utf-8"))


def resolve_pdf_path(override: str | None = None) -> Path:
    cfg = load_config()
    raw = override or os.environ.get("WEF_FOJ_PDF_PATH") or cfg["sourcePdf"]["defaultPath"]
    return Path(raw)


def verify_source_pdf(pdf_path: Path | None = None, strict: bool = True) -> dict[str, Any]:
    cfg = load_config()["sourcePdf"]
    path = pdf_path or resolve_pdf_path()
    if not path.exists():
        raise FileNotFoundError(f"Source PDF not found at: {path}")

    h = hashlib.sha256()
    with path.open("rb") as f:
        for chunk in iter(lambda: f.read(1024 * 1024), b""):
            h.update(chunk)
    actual_sha = h.hexdigest().lower()
    actual_size = path.stat().st_size

    doc = pymupdf.open(path)
    actual_pages = len(doc)
    meta = doc.metadata or {}
    doc.close()

    matches = (
        actual_sha == cfg["sha256"]
        and actual_size == cfg["fileSizeBytes"]
        and actual_pages == cfg["pageCount"]
    )
    if strict and not matches:
        raise ValueError(
            f"Source PDF fingerprint mismatch! Expected sha={cfg['sha256']} size={cfg['fileSizeBytes']} pages={cfg['pageCount']}, "
            f"got sha={actual_sha} size={actual_size} pages={actual_pages}"
        )

    return {
        "path": str(path),
        "filename": path.name,
        "fileSizeBytes": actual_size,
        "sha256": actual_sha,
        "pageCount": actual_pages,
        "metadata": meta,
        "fingerprintVerified": matches,
    }


def norm_text(s: str) -> str:
    """Normalize PDF ligatures, non-breaking spaces, and Unicode dashes."""
    s = (
        s.replace("\ufb01", "fi")
        .replace("\ufb02", "fl")
        .replace("\ufb00", "ff")
        .replace("\ufb03", "ffi")
        .replace("\ufb04", "ffl")
        .replace("\u00a0", " ")
        .replace("\u2212", "-")
        .replace("\u2013", "-")
        .replace("\u2014", "-")
    )
    return re.sub(r"[ \t]+", " ", s).strip()


def make_provenance(
    *,
    record_id: str,
    dataset_id: str,
    metric_id: str,
    value: float | int | str | None,
    unit: str,
    time_period: str,
    source_page: int | list[int],
    source_section: str,
    extraction_method: str,
    precision: str,
    verification_status: str,
    original_displayed_value: str | None = None,
    geography: str | None = "Global",
    industry: str | None = None,
    occupation: str | None = None,
    skill: str | None = None,
    population: str | None = None,
    denominator: str | None = None,
    source_figure: str | None = None,
    source_table: str | None = None,
    source_box: str | None = None,
    original_publisher: str = "World Economic Forum",
    estimated_uncertainty: str | None = None,
    methodological_notes: str | None = None,
    ledger_ids: list[str] | None = None,
    missing_reason: str | None = None,
) -> dict[str, Any]:
    return {
        "recordId": record_id,
        "datasetId": dataset_id,
        "metricId": metric_id,
        "value": value,
        "originalDisplayedValue": original_displayed_value,
        "unit": unit,
        "timePeriod": time_period,
        "geography": geography,
        "industry": industry,
        "occupation": occupation,
        "skill": skill,
        "population": population,
        "denominator": denominator,
        "sourcePage": source_page,
        "sourceFigure": source_figure,
        "sourceTable": source_table,
        "sourceBox": source_box,
        "sourceSection": source_section,
        "originalPublisher": original_publisher,
        "extractionMethod": extraction_method,
        "precision": precision,
        "estimatedUncertainty": estimated_uncertainty,
        "verificationStatus": verification_status,
        "methodologicalNotes": methodological_notes,
        "ledgerIds": ledger_ids or [],
        "missingReason": missing_reason,
    }


def slugify(text: str) -> str:
    s = norm_text(text).lower()
    s = s.replace("ü", "u").replace("ö", "o").replace("ä", "a").replace("é", "e").replace("á", "a")
    s = re.sub(r"[^a-z0-9]+", "-", s).strip("-")
    return s


def rgb_dist(c1: Iterable[float], c2: Iterable[float]) -> float:
    return math.sqrt(sum((a - b) ** 2 for a, b in zip(c1, c2)))


def parse_number_token(tok: str) -> float | None:
    t = norm_text(tok).replace(",", "").replace("%", "").replace("pp", "").strip()
    if t.endswith("M") or t.endswith("m"):
        try:
            return float(t[:-1])
        except ValueError:
            return None
    if t.endswith("k") or t.endswith("K"):
        try:
            return float(t[:-1]) / 1000.0
        except ValueError:
            return None
    try:
        return float(t)
    except ValueError:
        return None
