"""Render stratified high-risk Part II profiles across all 4 profile types for Gate 4 visual inspection."""
from __future__ import annotations

import sys
from pathlib import Path
import pymupdf

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "extraction"))
from pdf_utils import REPO_ROOT, load_config

# Stratified high-risk Part II pages:
# - Economy: India (153-154 mandatory), Estonia (141-142 0% omitted productivity bar), Türkiye (215-216 max AI/ML role +91%)
# - Region: Central Asia (230-231)
# - Industry: Aerospace (249-250), Aviation (255-256 missing Global), Institutional Investors (283-284 4 roles), Water & Waste (303-304 3 roles)
# - Cluster: Advanced industrials (306-307), Travel and tourism (338-339)
SAMPLE_PAGES = [141, 142, 153, 154, 215, 216, 230, 231, 249, 250, 255, 256, 283, 284, 303, 304, 306, 307, 338, 339]


def main() -> None:
    cfg = load_config()
    out_dir = REPO_ROOT / cfg["paths"]["rawDir"] / "renders"
    out_dir.mkdir(parents=True, exist_ok=True)
    doc = pymupdf.open(cfg["sourcePdf"]["defaultPath"])
    newly = 0
    for pno in SAMPLE_PAGES:
        t = out_dir / f"page_{pno:03d}.png"
        if not t.exists():
            doc[pno - 1].get_pixmap(dpi=150).save(str(t))
            newly += 1
    doc.close()
    print(f"Gate 4 Part II sample ready: {len(SAMPLE_PAGES)} pages ({newly} newly rendered) in {out_dir}")


if __name__ == "__main__":
    main()
