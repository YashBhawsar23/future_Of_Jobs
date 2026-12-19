"""Cache normalized per-page text and embedded TOC from the verified source PDF into gitignored data/raw/."""

import json
import sys
from pathlib import Path
import pymupdf

sys.path.insert(0, str(Path(__file__).resolve().parent))
from pdf_utils import REPO_ROOT, norm_text, resolve_pdf_path, verify_source_pdf  # noqa: E402


def main() -> None:
    fp = verify_source_pdf(strict=True)
    doc = pymupdf.open(resolve_pdf_path())
    raw_dir = REPO_ROOT / "data" / "raw"
    pages_dir = raw_dir / "pages_text"
    pages_dir.mkdir(parents=True, exist_ok=True)

    toc = doc.get_toc(simple=True)
    (raw_dir / "toc.json").write_text(json.dumps(toc, indent=2, ensure_ascii=False), encoding="utf-8")

    for i, page in enumerate(doc):
        p = i + 1
        txt = norm_text(page.get_text("text"))
        # Preserve newlines per line cleanly
        lines = [norm_text(ln) for ln in page.get_text("text").splitlines()]
        (pages_dir / f"page_{p:03d}.txt").write_text("\n".join(lines), encoding="utf-8")

    print(f"Cached {len(doc)} pages to {pages_dir} (sha256={fp['sha256'][:12]}...)")


if __name__ == "__main__":
    main()
