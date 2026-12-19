"""Generate lightweight derived sector index for Stage 7B Industry & Cluster Explorers.

Reads strictly read-only from `data/validated/part2/{industries,clusters}/*.json` and
`data/validated/part2/profile-registry.json`, outputting `data/metadata/sectorExplorerIndex.json`
so `/industries`, `/clusters`, and `SearchModal` never eagerly download all 45 full profile JSONs.
"""

from __future__ import annotations

import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
PART2_DIR = ROOT / "data" / "validated" / "part2"
OUT_PATH = ROOT / "data" / "metadata" / "sectorExplorerIndex.json"

AI_TREND_ID = "increasing-adoption-of-and-advances-in-generativ"

SECTOR_ALIASES: dict[str, list[str]] = {
    "aerospace-and-defense": ["Aerospace", "Defense", "Defence", "Aviation manufacturing"],
    "agriculture-food-and-beverage": ["Farming", "Agribusiness", "Food", "Beverage"],
    "automotive": ["Cars", "EVs", "Mobility", "Auto"],
    "aviation": ["Airlines", "Airports", "Air travel", "Commercial pilots"],
    "banking-and-capital-markets": ["Banking", "Finance", "Capital markets", "Fintech"],
    "care-personal-and-social-services": ["Care", "Childcare", "Elder care", "Social work"],
    "chemicals": ["Chemical manufacturing", "Petrochemicals", "Materials"],
    "consumer-goods-retail-and-wholesale": ["Retail", "Consumer", "E-commerce", "Wholesale"],
    "education-training-and-employment-services": ["Education", "Universities", "Schools", "EdTech", "Training"],
    "electricity": ["Power", "Utilities", "Grid", "Renewables"],
    "electronics": ["Semiconductors", "Hardware", "Devices", "Chips"],
    "energy-technology": ["Clean tech", "Renewables", "Battery", "Solar"],
    "engineering-construction-and-built-environment": ["Construction", "Architecture", "Civil engineering", "Infrastructure"],
    "government-public-sector-and-nonprofit-organizations": ["Government", "Public sector", "NGOs", "Nonprofit"],
    "healthcare": ["Hospitals", "Pharma", "Biotech", "Medical"],
    "industrial-solutions-and-manufacturing": ["Manufacturing", "Factory", "Machinery", "Industrial"],
    "information-and-technology-services": ["IT", "Software", "Tech", "Cloud", "SaaS"],
    "institutional-and-private-investors": ["Private equity", "Asset owners", "VC", "Pension funds"],
    "insurance-and-asset-management": ["Insurance", "Wealth management", "Asset management"],
    "media-entertainment-and-sport": ["Media", "Streaming", "Publishing", "Gaming", "Sport"],
    "mining-and-metals": ["Mining", "Metals", "Critical minerals", "Steel"],
    "oil-and-gas": ["Oil", "Gas", "Fossil fuels", "Refining"],
    "professional-services": ["Consulting", "Legal", "Accounting", "Audit"],
    "real-estate": ["Property", "Real estate", "Commercial buildings"],
    "supply-chain-logistics-and-transportation": ["Logistics", "Shipping", "Freight", "Supply chain"],
    "telecommunications": ["Telecom", "5G", "Networks", "Wireless"],
    "travel-and-tourism": ["Hospitality", "Hotels", "Tourism", "Airlines"],
    "water-and-waste-management": ["Water", "Recycling", "Sanitation", "Waste"],
    "communication-and-technology": ["Tech cluster", "IT & Telecom"],
    "financial-services": ["Banking & Insurance cluster"],
    "fuels-and-conventional-energy": ["Oil & Gas cluster"],
    "consumers": ["Retail, Food & Electronics cluster"],
}

CATEGORY_GROUP_BY_SLUG: dict[str, str] = {
    "aerospace-and-defense": "Industrial & Mobility",
    "automotive": "Industrial & Mobility",
    "industrial-solutions-and-manufacturing": "Industrial & Mobility",
    "aviation": "Industrial & Mobility",
    "supply-chain-logistics-and-transportation": "Industrial & Mobility",
    "information-and-technology-services": "Digital, Media & Services",
    "telecommunications": "Digital, Media & Services",
    "electronics": "Digital, Media & Services",
    "media-entertainment-and-sport": "Digital, Media & Services",
    "professional-services": "Digital, Media & Services",
    "banking-and-capital-markets": "Finance, Investors & Property",
    "insurance-and-asset-management": "Finance, Investors & Property",
    "institutional-and-private-investors": "Finance, Investors & Property",
    "real-estate": "Finance, Investors & Property",
    "electricity": "Energy, Materials & Built",
    "energy-technology": "Energy, Materials & Built",
    "oil-and-gas": "Energy, Materials & Built",
    "chemicals": "Energy, Materials & Built",
    "mining-and-metals": "Energy, Materials & Built",
    "engineering-construction-and-built-environment": "Energy, Materials & Built",
    "water-and-waste-management": "Energy, Materials & Built",
    "agriculture-food-and-beverage": "Consumer, Care & Public",
    "consumer-goods-retail-and-wholesale": "Consumer, Care & Public",
    "travel-and-tourism": "Consumer, Care & Public",
    "healthcare": "Consumer, Care & Public",
    "care-personal-and-social-services": "Consumer, Care & Public",
    "education-training-and-employment-services": "Consumer, Care & Public",
    "government-public-sector-and-nonprofit-organizations": "Consumer, Care & Public",
}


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


def _extract_row(
    profile: dict,
    reg_entry: dict,
    cluster_by_id: dict[str, dict],
    industry_by_id: dict[str, dict],
) -> dict:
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

    rel_cluster_ids = profile.get("relatedClusterIds", [])
    rel_industry_ids = profile.get("relatedIndustryIds", [])

    has_missing_role_benchmarks = any(
        r.get("globalNetGrowthPrintedPp", {}).get("value") is None for r in profile["keyRoles"]
    )

    return {
        "profileId": profile["profileId"],
        "slug": profile["slug"],
        "name": profile["name"],
        "profileType": profile["profileType"],
        "sourcePages": profile["sourcePages"],
        "verificationStatus": reg_entry["verificationStatus"],
        "hasExceptions": len(profile.get("exceptions", [])) > 0 or has_missing_role_benchmarks,
        "exceptions": profile.get("exceptions", []),
        "missingMetricGroups": reg_entry.get("missingMetricGroups", []),
        "ledgerIds": reg_entry.get("ledgerIds", []),
        "keyRolesCount": len(profile["keyRoles"]),
        "hasMissingRoleBenchmarks": has_missing_role_benchmarks,
        "categoryGroup": CATEGORY_GROUP_BY_SLUG.get(profile["slug"], "Table A1 Cluster Ecosystem"),
        "aliases": SECTOR_ALIASES.get(profile["slug"], []),
        "relatedClusterIds": rel_cluster_ids,
        "relatedClusterSlugs": [cluster_by_id[cid]["slug"] for cid in rel_cluster_ids if cid in cluster_by_id],
        "relatedClusterNames": [cluster_by_id[cid]["name"] for cid in rel_cluster_ids if cid in cluster_by_id],
        "relatedIndustryIds": rel_industry_ids,
        "relatedIndustrySlugs": [industry_by_id[iid]["slug"] for iid in rel_industry_ids if iid in industry_by_id],
        "relatedIndustryNames": [industry_by_id[iid]["name"] for iid in rel_industry_ids if iid in industry_by_id],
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
                "sourceFigure": "Workforce upskilling outlook (Upskilled in current role + Upskilled then re-deployed)",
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
                "unit": "% of reported roles (weighted)",
                "sourcePage": profile["workforceProductivity"][0]["entityPct"]["sourcePage"],
                "sourceFigure": "Workforce productivity expected change (+1–5%, +5–10%, >+10% buckets)",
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


def main() -> None:
    registry = json.loads((PART2_DIR / "profile-registry.json").read_text(encoding="utf-8"))
    reg_by_id = {p["profileId"]: p for p in registry["profiles"]}
    cluster_by_id = {p["profileId"]: p for p in registry["profiles"] if p["type"] == "industry_cluster"}
    industry_by_id = {p["profileId"]: p for p in registry["profiles"] if p["type"] == "industry"}

    industries: list[dict] = []
    clusters: list[dict] = []

    for p in registry["profiles"]:
        if p["type"] == "industry":
            prof = json.loads((PART2_DIR / "industries" / f"{p['slug']}.json").read_text(encoding="utf-8"))
            industries.append(_extract_row(prof, reg_by_id[p["profileId"]], cluster_by_id, industry_by_id))
        elif p["type"] == "industry_cluster":
            prof = json.loads((PART2_DIR / "clusters" / f"{p['slug']}.json").read_text(encoding="utf-8"))
            clusters.append(_extract_row(prof, reg_by_id[p["profileId"]], cluster_by_id, industry_by_id))

    assert len(industries) == 28, f"Expected 28 industries, found {len(industries)}"
    assert len(clusters) == 17, f"Expected 17 clusters, found {len(clusters)}"

    payload = {
        "schemaVersion": "1.0.0",
        "generatedFrom": "data/validated/part2/ (28 industries + 17 clusters + profile-registry.json)",
        "sourcePdfSha256": registry["sourcePdfSha256"],
        "counts": {
            "industries": len(industries),
            "clusters": len(clusters),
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
        "industries": industries,
        "clusters": clusters,
    }

    OUT_PATH.parent.mkdir(parents=True, exist_ok=True)
    OUT_PATH.write_text(json.dumps(payload, separators=(",", ":")) + "\n", encoding="utf-8")
    print(
        f"Wrote sectorExplorerIndex ({len(industries)} industries, {len(clusters)} clusters) -> {OUT_PATH} ({OUT_PATH.stat().st_size} bytes)"
    )


if __name__ == "__main__":
    main()
