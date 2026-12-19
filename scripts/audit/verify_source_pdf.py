"""Verify source PDF existence, file size, SHA-256 checksum, page count, and metadata."""

import json
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "extraction"))
from pdf_utils import REPO_ROOT, verify_source_pdf  # noqa: E402


def main() -> None:
    info = verify_source_pdf(strict=True)
    out = REPO_ROOT / "data" / "metadata" / "source_pdf_fingerprint.json"
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(json.dumps(info, indent=2, ensure_ascii=False), encoding="utf-8")
    print("Source PDF verified:", info["filename"], "SHA256:", info["sha256"], "Pages:", info["pageCount"])


if __name__ == "__main__":
    main()
