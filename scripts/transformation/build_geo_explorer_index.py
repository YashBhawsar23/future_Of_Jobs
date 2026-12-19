"""Generate lightweight derived geographic index for Stage 7A Economy & Region Explorers.

Reads strictly from `data/validated/part2/{economies,regions}/*.json`,
`data/validated/part2/profile-registry.json`, `data/validated/part2/geographic-metadata.json`,
and `data/validated/part2/global-benchmarks.json`, outputting `src/data/geoExplorerIndex.json`
so `/economies`, `/regions`, and `SearchModal` never eagerly load all 64 full profile JSONs.
"""

from __future__ import annotations

import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
PART2_DIR = ROOT / "data" / "validated" / "part2"
OUT_PATH = ROOT / "data" / "metadata" / "geoExplorerIndex.json"

SEARCH_ALIASES: dict[str, list[str]] = {
    "united-states-of-america": ["USA", "US", "United States", "America"],
    "united-kingdom": ["UK", "Great Britain", "Britain", "England"],
    "south-korea": ["Republic of Korea", "Korea"],
    "turkiye": ["Turkey"],
    "united-arab-emirates": ["UAE", "Emirates"],
    "hong-kong-sar-china": ["Hong Kong", "HK"],
    "saudi-arabia": ["KSA", "Saudi"],
    "south-africa": ["RSA"],
    "netherlands": ["Holland"],
}

AI_TREND_ID = "increasing-adoption-of-and-advances-in-generativ"


def _provenance_summary(rec: dict, global_rec: dict | None = None) -> dict:
    out = {
        "value": rec["value"],
        "precision": rec["precision"],
        "extractionMethod": rec["extractionMethod"],
        "unit": rec["unit"],
        "sourcePage": rec["sourcePage"],
        "sourceFigure": rec["sourceFigure"],
        "recordId": rec["recordId"],
        "estimatedUncertainty": rec.get("estimatedUncertainty"),
        "verificationStatus": rec["verificationStatus"],
    }
    if global_rec is not None:
        out["globalValue"] = global_rec["value"]
        out["globalRecordId"] = global_rec["recordId"]
    return out


def _extract_summary_row(profile: dict, reg_entry: dict, geo_entry: dict | None, covered_slugs: list[str] | None = None) -> dict:
    ai_row = next((m for m in profile["macrotrends"] if m.get("trendId") == AI_TREND_ID), None)
    assert ai_row is not None, f"Missing AI macrotrend in {profile['slug']}"

    upskill_buckets = {b["bucket"]: b for b in profile["workforceUpskillingOutlook"]}
    in_role = upskill_buckets["Upskilled in current role"]
    redeploy = upskill_buckets["Upskilled then re-deployed"]
    planned_val = round(float(in_role["entityPct"]["value"]) + float(redeploy["entityPct"]["value"]), 1)
    global_planned_val = round(float(in_role["globalPct"]["value"]) + float(redeploy["globalPct"]["value"]), 1)

    prod_pos_val = round(
        sum(
            float(b["entityPct"]["value"])
            for b in profile["workforceProductivity"]
            if b["bucket"].startswith("Increase")
        ),
        1,
    )
    prod_pos_global = round(
        sum(
            float(b["globalPct"]["value"])
            for b in profile["workforceProductivity"]
            if b["bucket"].startswith("Increase")
        ),
        1,
    )

    top_macro = profile["macrotrends"][0]
    top_core_skill = profile["coreSkillsToday"][0]
    top_rising_skill = profile["skillsOnTheRise"][0]
    top_role = profile["keyRoles"][0]

    base = {
        "profileId": profile["profileId"],
        "slug": profile["slug"],
        "name": profile["name"],
        "profileType": profile["profileType"],
        "sourcePages": profile["sourcePages"],
        "verificationStatus": reg_entry["verificationStatus"],
        "hasExceptions": len(profile.get("exceptions", [])) > 0,
        "exceptions": profile.get("exceptions", []),
        "keyRolesCount": len(profile["keyRoles"]),
        "aliases": SEARCH_ALIASES.get(profile["slug"], []),
        "metrics": {
            "labourChurnPct": _provenance_summary(
                profile["labourMarketChurn"]["entityPct"],
                profile["labourMarketChurn"]["globalPct"],
            ),
            "skillDisruptionPct": _provenance_summary(
                profile["skillDisruption"]["entityPct"],
                profile["skillDisruption"]["globalPct"],
            ),
            "workforceIncreasePct": _provenance_summary(
                profile["workforceSizeOutlook"]["entityIncreasePct"],
                profile["workforceSizeOutlook"]["globalIncreasePct"],
            ),
            "hcConstraintsPct": _provenance_summary(
                profile["humanCapitalConstraints"]["entityHighOrVeryHighPct"],
                profile["humanCapitalConstraints"]["globalHighOrVeryHighPct"],
            ),
            "aiMacrotrendPct": _provenance_summary(
                ai_row["entitySharePct"],
                ai_row["globalSharePct"],
            ),
            "upskillingPlannedPct": {
                "value": planned_val,
                "globalValue": global_planned_val,
                "precision": "derived",
                "extractionMethod": "derived_calculation",
                "unit": "% of workforce",
                "sourcePage": in_role["entityPct"]["sourcePage"],
                "sourceFigure": "Workforce upskilling outlook (sum of Upskilled in current role + Upskilled then re-deployed)",
                "recordId": f"{profile['profileId']}-DERIVED-UPSKILL-PLANNED",
                "estimatedUncertainty": "±1 percentage point (sum of two rounded integer buckets)",
                "verificationStatus": in_role["entityPct"]["verificationStatus"],
                "componentRecordIds": [in_role["entityPct"]["recordId"], redeploy["entityPct"]["recordId"]],
            },
            "productivityIncreaseSharePct": {
                "value": prod_pos_val,
                "globalValue": prod_pos_global,
                "precision": "derived",
                "extractionMethod": "derived_calculation",
                "unit": "% of employers surveyed",
                "sourcePage": profile["workforceProductivity"][0]["entityPct"]["sourcePage"],
                "sourceFigure": "Workforce productivity expected change (sum of +1–5%, +5–10%, >+10% buckets)",
                "recordId": f"{profile['profileId']}-DERIVED-PROD-INCREASE",
                "estimatedUncertainty": "±0.9 percentage points (sum of three ±0.3 pp geometry bars)",
                "verificationStatus": profile["workforceProductivity"][0]["entityPct"]["verificationStatus"],
            },
        },
        "highlights": {
            "topMacrotrendName": top_macro["trendName"],
            "topMacrotrendId": top_macro["trendId"],
            "topMacrotrendSharePct": top_macro["entitySharePct"]["value"],
            "topCoreSkillName": top_core_skill["skillName"],
            "topCoreSkillId": top_core_skill["skillId"],
            "topCoreSkillSharePct": top_core_skill["entitySharePct"]["value"],
            "topRisingSkillName": top_rising_skill["skillName"],
            "topRisingSkillId": top_rising_skill["skillId"],
            "topRisingSkillSharePct": top_rising_skill["entitySharePct"]["value"],
            "topRoleName": top_role["roleName"],
            "topRoleOccupationId": top_role["occupationId"],
            "topRoleNetGrowthPp": top_role["netGrowthPrintedPp"]["value"],
        },
    }

    if geo_entry is not None:
        base.update(
            {
                "canonicalName": geo_entry["canonicalName"],
                "isoAlpha2": geo_entry["isoAlpha2"],
                "isoAlpha3": geo_entry["isoAlpha3"],
                "isoNumeric": geo_entry["isoNumeric"],
                "reportRegion": geo_entry["reportRegion"],
                "hasSpecialNamingNote": geo_entry["hasSpecialNamingNote"],
                "namingNote": geo_entry["namingNote"],
            }
        )
    else:
        base["coveredEconomySlugs"] = covered_slugs or []

    return base


def main() -> None:
    registry = json.loads((PART2_DIR / "profile-registry.json").read_text(encoding="utf-8"))
    geo_meta = json.loads((PART2_DIR / "geographic-metadata.json").read_text(encoding="utf-8"))

    reg_by_id = {p["profileId"]: p for p in registry["profiles"]}
    geo_by_id = {g["profileId"]: g for g in geo_meta["economies"]}

    region_slug_by_name = {
        p["name"]: p["slug"] for p in registry["profiles"] if p["type"] == "region"
    }

    region_economies: dict[str, list[str]] = {slug: [] for slug in region_slug_by_name.values()}

    economies: list[dict] = []
    for p in registry["profiles"]:
        if p["type"] != "economy":
            continue
        prof = json.loads((PART2_DIR / "economies" / f"{p['slug']}.json").read_text(encoding="utf-8"))
        geo = geo_by_id[p["profileId"]]
        reg_slug = region_slug_by_name.get(geo["reportRegion"])
        if reg_slug:
            region_economies[reg_slug].append(p["slug"])
        economies.append(_extract_summary_row(prof, reg_by_id[p["profileId"]], geo))

    regions: list[dict] = []
    for p in registry["profiles"]:
        if p["type"] != "region":
            continue
        prof = json.loads((PART2_DIR / "regions" / f"{p['slug']}.json").read_text(encoding="utf-8"))
        covered = sorted(region_economies.get(p["slug"], []))
        regions.append(_extract_summary_row(prof, reg_by_id[p["profileId"]], None, covered))

    assert len(economies) == 55, f"Expected 55 economies, found {len(economies)}"
    assert len(regions) == 9, f"Expected 9 regions, found {len(regions)}"

    payload = {
        "schemaVersion": "1.0.0",
        "generatedFrom": "data/validated/part2/ (55 economies + 9 regions + geographic-metadata.json + profile-registry.json)",
        "sourcePdfSha256": registry["sourcePdfSha256"],
        "counts": {
            "economies": len(economies),
            "regions": len(regions),
        },
        "globalBenchmarks": {
            "labourChurnPct": 23,
            "skillDisruptionPct": 40,
            "workforceIncreasePct": 49,
            "hcConstraintsPct": 71,
            "aiMacrotrendPct": 60.1,
            "upskillingPlannedPct": 50.0,
            "productivityIncreaseSharePct": 71.2,
        },
        "economies": economies,
        "regions": regions,
    }

    OUT_PATH.parent.mkdir(parents=True, exist_ok=True)
    OUT_PATH.write_text(json.dumps(payload, separators=(",", ":")) + "\n", encoding="utf-8")
    print(f"Wrote geoExplorerIndex ({len(economies)} economies, {len(regions)} regions) -> {OUT_PATH} ({OUT_PATH.stat().st_size} bytes)")


if __name__ == "__main__":
    main()
