import json
from pathlib import Path
import sys

ROOT = Path(__file__).resolve().parents[2]
DESIGN_DIR = ROOT / "data" / "design"

REQUIRED_DESIGN_FILES = [
    "navigation.json",
    "routes.json",
    "tokens.json",
    "components.json",
    "visualizations.json",
    "stories.json",
    "feature-data-traceability.json",
]

REQUIRED_DOCS = [
    "PRODUCT_REQUIREMENTS.md",
    "USER_PERSONAS.md",
    "USER_JOURNEYS.md",
    "INFORMATION_ARCHITECTURE.md",
    "ROUTE_REGISTRY.md",
    "DESIGN_SYSTEM.md",
    "COLOR_SYSTEM.md",
    "TYPOGRAPHY_SYSTEM.md",
    "LAYOUT_SYSTEM.md",
    "COMPONENT_CATALOG.md",
    "INTERACTION_DESIGN.md",
    "MOTION_SYSTEM.md",
    "HOMEPAGE_BLUEPRINT.md",
    "PAGE_BLUEPRINTS.md",
    "VISUALIZATION_CATALOG.md",
    "STORYTELLING_ARCHITECTURE.md",
    "STORYBOARDS.md",
    "EXPLANATION_LEVEL_SYSTEM.md",
    "DATA_PRECISION_UX.md",
    "SOURCE_REFERENCE_UX.md",
    "CAREER_NAVIGATOR_DESIGN.md",
    "COMPARISON_UX.md",
    "SEARCH_ARCHITECTURE.md",
    "TECHNICAL_ARCHITECTURE.md",
    "DATA_LOADING_ARCHITECTURE.md",
    "STATE_MANAGEMENT.md",
    "RESPONSIVE_DESIGN.md",
    "ACCESSIBILITY.md",
    "PERFORMANCE.md",
    "SEO.md",
    "SECURITY.md",
    "FEATURE_DATA_TRACEABILITY.md",
    "DATA_VERIFICATION.md",
    "IMPLEMENTATION_PLAN.md",
    "KNOWN_LIMITATIONS.md",
    "wireframes/README.md",
    "wireframes/core-explorers.md",
    "wireframes/profiles-and-compare.md",
    "wireframes/stories-navigator-library.md",
]


def main() -> int:
    errors: list[str] = []

    # 1. Verify no premature React/frontend files exist
    for forbidden in ["src", "index.html", "vite.config.ts", "vite.config.js"]:
        if (ROOT / forbidden).exists():
            errors.append(f"Forbidden premature frontend artifact present: {forbidden}")

    # 2. Validate JSON syntax across data/design/*.json
    parsed: dict[str, dict] = {}
    for fname in REQUIRED_DESIGN_FILES:
        fpath = DESIGN_DIR / fname
        if not fpath.exists():
            errors.append(f"Missing design JSON: {fpath}")
            continue
        try:
            parsed[fname] = json.loads(fpath.read_text(encoding="utf-8"))
        except Exception as exc:
            errors.append(f"Invalid JSON in {fname}: {exc}")

    # 3. Validate all referenced data files in routes.json and feature-data-traceability.json exist on disk
    if "routes.json" in parsed:
        routes = parsed["routes.json"].get("routes", [])
        for r in routes:
            for rel in r.get("requiredDataFiles", []):
                if not (ROOT / rel).exists():
                    errors.append(f"routes.json ({r['routeId']}) references missing file: {rel}")

    if "feature-data-traceability.json" in parsed:
        for feat in parsed["feature-data-traceability.json"].get("traceability", []):
            for rel in feat.get("datasets", []):
                if not (ROOT / rel).exists():
                    errors.append(f"traceability ({feat['featureId']}) references missing file: {rel}")

    # 4. Validate required documentation files exist and are non-empty
    for rel_doc in REQUIRED_DOCS:
        doc_path = ROOT / "docs" / rel_doc
        if not doc_path.exists() or doc_path.stat().st_size == 0:
            errors.append(f"Missing or empty doc: docs/{rel_doc}")

    if errors:
        print("STAGE 3 AUDIT FAILED:")
        for e in errors:
            print(" -", e)
        return 1

    print(
        f"STAGE 3 AUDIT PASSED: {len(REQUIRED_DESIGN_FILES)} JSON manifests validated, "
        f"{len(parsed['routes.json']['routes'])} routes checked, "
        f"{len(parsed['components.json']['components'])} components cataloged, "
        f"{len(parsed['stories.json']['stories'])} storyboards indexed, "
        f"{len(REQUIRED_DOCS)} Stage 3 docs verified, 0 frontend code files present."
    )
    return 0


if __name__ == "__main__":
    sys.exit(main())
