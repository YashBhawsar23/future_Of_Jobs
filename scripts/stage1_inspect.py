"""Stage 1 PDF inspection and page-by-page extraction script."""

import json
import os
import re
from pathlib import Path
import pymupdf

PDF_PATH = Path(r"c:\Users\Yash\Videos\WEF_Future_of_Jobs_Report_2027.pdf")
OUT_DIR = Path(r"C:\Users\Yash\.gemini\antigravity\brain\ab588013-052a-4d9b-b052-f0b0f4c90dd2\scratch\pdf_extract")


def main() -> None:
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    pages_dir = OUT_DIR / "pages"
    pages_dir.mkdir(exist_ok=True)

    doc = pymupdf.open(PDF_PATH)
    toc = doc.get_toc(simple=True)
    (OUT_DIR / "toc.json").write_text(json.dumps(toc, indent=2, ensure_ascii=False), encoding="utf-8")

    page_summaries = []
    figure_matches = []
    table_matches = []
    box_matches = []

    fig_re = re.compile(r"\b(FIGURE|Figure)\s+(\d+(?:\.\d+)?)\b[^\n]*")
    tbl_re = re.compile(r"\b(TABLE|Table)\s+(\d+(?:\.\d+)?)\b[^\n]*")
    box_re = re.compile(r"\b(BOX|Box)\s+(\d+(?:\.\d+)?)\b[^\n]*")

    for i, page in enumerate(doc):
        pdf_page = i + 1
        text = page.get_text("text")
        (pages_dir / f"page_{pdf_page:03d}.txt").write_text(text, encoding="utf-8")

        blocks = page.get_text("dict").get("blocks", [])
        images = page.get_images(full=True)
        drawings = page.get_drawings()

        # Extract top font spans to help identify page headers/titles
        large_spans = []
        for b in blocks:
            if b.get("type") == 0:
                for line in b.get("lines", []):
                    for span in line.get("spans", []):
                        sz = span.get("size", 0)
                        t = span.get("text", "").strip()
                        if sz >= 11.5 and t:
                            large_spans.append((round(sz, 1), t))

        # Deduplicate preserving order
        seen = set()
        top_headings = []
        for sz, t in large_spans:
            key = (sz, t)
            if key not in seen:
                seen.add(key)
                top_headings.append({"size": sz, "text": t})

        lines = [ln.strip() for ln in text.splitlines() if ln.strip()]

        figs = [m.group(0).strip() for m in fig_re.finditer(text)]
        tbls = [m.group(0).strip() for m in tbl_re.finditer(text)]
        boxes = [m.group(0).strip() for m in box_re.finditer(text)]

        for f in figs:
            figure_matches.append({"pdf_page": pdf_page, "match": f})
        for tb in tbls:
            table_matches.append({"pdf_page": pdf_page, "match": tb})
        for bx in boxes:
            box_matches.append({"pdf_page": pdf_page, "match": bx})

        page_summaries.append({
            "pdf_page": pdf_page,
            "char_count": len(text),
            "line_count": len(lines),
            "image_count": len(images),
            "drawing_count": len(drawings),
            "first_lines": lines[:8],
            "last_lines": lines[-4:] if len(lines) > 4 else lines,
            "top_headings": top_headings[:10],
            "figures": figs,
            "tables": tbls,
            "boxes": boxes,
        })

    (OUT_DIR / "page_summaries.json").write_text(
        json.dumps(page_summaries, indent=2, ensure_ascii=False), encoding="utf-8"
    )
    (OUT_DIR / "figures_raw.json").write_text(
        json.dumps(figure_matches, indent=2, ensure_ascii=False), encoding="utf-8"
    )
    (OUT_DIR / "tables_raw.json").write_text(
        json.dumps(table_matches, indent=2, ensure_ascii=False), encoding="utf-8"
    )
    (OUT_DIR / "boxes_raw.json").write_text(
        json.dumps(box_matches, indent=2, ensure_ascii=False), encoding="utf-8"
    )
    print(f"Extracted {len(doc)} pages. TOC={len(toc)}, Figs={len(figure_matches)}, Tbls={len(table_matches)}, Boxes={len(box_matches)}")


if __name__ == "__main__":
    main()
