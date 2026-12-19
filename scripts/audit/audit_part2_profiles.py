"""Permanent audit of all 109 Part II profiles (pp. 119..339) for structural uniformity."""

import json
import sys
from pathlib import Path
import pymupdf

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "extraction"))
from pdf_utils import REPO_ROOT, norm_text, resolve_pdf_path, verify_source_pdf  # noqa: E402


def main() -> None:
    verify_source_pdf(strict=True)
    doc = pymupdf.open(resolve_pdf_path())
    anomalies = []
    profiles = []

    p = 119
    while p <= 339:
        if p in (229, 248, 305):
            p += 1
            continue
        txt1 = norm_text(doc[p - 1].get_text("text"))
        txt2 = norm_text(doc[p].get_text("text"))
        lines1 = [ln.strip() for ln in doc[p - 1].get_text("text").splitlines() if ln.strip()]
        ptype = norm_text(lines1[0]) if lines1 else "Unknown"
        name = norm_text(lines1[2]) if len(lines1) > 2 else "Unknown"

        required1 = ["Notable trends", "Trends expected to drive business growth and transformation", "Jobs outlook", "Key roles for business transformation"]
        required2 = ["Skills outlook", "Core skills today", "Skills on the rise", "Workforce upskilling outlook", "Workforce strategy outlook", "Workforce productivity"]
        missing = [k for k in required1 if k not in txt1] + [k for k in required2 if k not in txt2]
        d1 = len(doc[p - 1].get_drawings())
        d2 = len(doc[p].get_drawings())
        if missing or d1 < 100 or d2 < 200:
            anomalies.append({"pages": f"{p}-{p+1}", "type": ptype, "name": name, "missing": missing, "d1": d1, "d2": d2})
        profiles.append({"type": ptype, "name": name, "pages": f"{p}-{p+1}", "p1Drawings": d1, "p2Drawings": d2})
        p += 2

    out = REPO_ROOT / "data" / "verification" / "part2_structure_audit.json"
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(json.dumps({"totalProfiles": len(profiles), "anomalies": anomalies, "profiles": profiles}, indent=2, ensure_ascii=False), encoding="utf-8")
    print(f"Audited {len(profiles)} Part II profiles; anomalies={len(anomalies)}")
    assert len(profiles) == 109 and len(anomalies) == 0


if __name__ == "__main__":
    main()
