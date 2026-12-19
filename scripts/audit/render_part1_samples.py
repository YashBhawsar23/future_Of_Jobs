"""Render targeted high-risk Part I figures into data/raw/renders/ (outside Git) for Gate 4 visual verification."""
from __future__ import annotations

import sys
from pathlib import Path
import pymupdf

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "extraction"))
from pdf_utils import REPO_ROOT, load_config

HIGH_RISK_PAGES = [16, 24, 26, 29, 36, 40, 43, 46, 52, 53, 62, 66, 68, 70, 72, 85, 87, 91, 92, 97]


def main() -> None:
    cfg = load_config()
    out_dir = REPO_ROOT / cfg["paths"]["rawDir"] / "renders"
    out_dir.mkdir(parents=True, exist_ok=True)
    doc = pymupdf.open(cfg["sourcePdf"]["defaultPath"])
    rendered = 0
    for pno in HIGH_RISK_PAGES:
        target = out_dir / f"page_{pno:03d}.png"
        if not target.exists():
            pix = doc[pno - 1].get_pixmap(dpi=150)
            pix.save(str(target))
            rendered += 1
    doc.close()
    print(f"High-risk renders ready: {len(HIGH_RISK_PAGES)} pages ({rendered} newly rendered) in {out_dir}")


if __name__ == "__main__":
    main()
