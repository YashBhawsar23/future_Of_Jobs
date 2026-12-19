"""Permanent verification script for Stage 1 documentation coverage across all 345 pages."""

import re
from pathlib import Path

REPO_ROOT = Path(__file__).resolve().parents[2]
DOCS_DIR = REPO_ROOT / "docs"


def main() -> None:
    inv = (DOCS_DIR / "REPORT_CONTENT_INVENTORY.md").read_text(encoding="utf-8")
    cov = (DOCS_DIR / "REPORT_COVERAGE_MATRIX.md").read_text(encoding="utf-8")

    inv_ids = re.findall(r"\bFOJ27-P(\d{3})\b", inv)
    cov_ids = re.findall(r"\bFOJ27-P(\d{3})\b", cov)
    expected = [f"{i:03d}" for i in range(1, 346)]

    assert inv_ids == expected, f"Inventory page mismatch: {len(inv_ids)}"
    assert cov_ids == expected, f"Coverage page mismatch: {len(cov_ids)}"

    counts = {
        "pagesInventory": len(inv_ids),
        "pagesCoverage": len(cov_ids),
        "figures": len(re.findall(r"\|\s*FIG-[A-Za-z0-9.]+\s*\|", inv)),
        "boxes": len(re.findall(r"\|\s*BOX-\d+\.\d+\s*\|", inv)),
        "tables": len(re.findall(r"\|\s*TBL-[A-Za-z0-9.]+\s*\|", inv)),
        "economies": len(re.findall(r"\|\s*ECON-\d+\s*\|", inv)),
        "regions": len(re.findall(r"\|\s*REG-\d+\s*\|", inv)),
        "industries": len(re.findall(r"\|\s*IND-\d+\s*\|", inv)),
        "clusters": len(re.findall(r"\|\s*CLUST-\d+\s*\|", inv)),
    }
    print("Stage 1 doc audit passed:", counts)


if __name__ == "__main__":
    main()
