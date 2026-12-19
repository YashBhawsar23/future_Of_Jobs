"""Compute exact unique-profile vs. total-occurrence counts across all 109 Part II profiles.

Reads all validated Part II profile JSONs (`economies`, `regions`, `industries`, `clusters`)
and `entity-relationships.json` strictly read-only, then writes a lightweight static lookup
to `src/data/part2EntityProfileCounts.json` so detail views never conflate section-entry
occurrences (e.g., 204 skill appearances across Today + Rising lists) with unique profiles (<= 109).
"""

from __future__ import annotations

import glob
import json
from collections import defaultdict
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
PART2_DIR = ROOT / "data" / "validated" / "part2"
OUT_PATH = ROOT / "src" / "data" / "part2EntityProfileCounts.json"


def main() -> None:
    links_doc = json.loads((PART2_DIR / "entity-relationships.json").read_text(encoding="utf-8"))
    links = links_doc["links"]

    profile_files: list[Path] = []
    for folder in ("economies", "regions", "industries", "clusters"):
        profile_files.extend(sorted((PART2_DIR / folder).glob("*.json")))

    assert len(profile_files) == 109, f"Expected 109 profiles, found {len(profile_files)}"

    counts = {
        "macrotrend": defaultdict(
            lambda: {
                "unique": set(),
                "occ": 0,
                "byType": defaultdict(set),
                "economySlugs": set(),
                "regionSlugs": set(),
                "industrySlugs": set(),
                "clusterSlugs": set(),
            }
        ),
        "skill": defaultdict(
            lambda: {
                "unique": set(),
                "occ": 0,
                "core": set(),
                "rise": set(),
                "byType": defaultdict(set),
                "economySlugs": set(),
                "regionSlugs": set(),
                "industrySlugs": set(),
                "clusterSlugs": set(),
                "coreEconomySlugs": set(),
                "riseEconomySlugs": set(),
                "coreRegionSlugs": set(),
                "riseRegionSlugs": set(),
                "coreIndustrySlugs": set(),
                "riseIndustrySlugs": set(),
                "coreClusterSlugs": set(),
                "riseClusterSlugs": set(),
            }
        ),
        "occupation": defaultdict(
            lambda: {
                "unique": set(),
                "occ": 0,
                "byType": defaultdict(set),
                "economySlugs": set(),
                "regionSlugs": set(),
                "industrySlugs": set(),
                "clusterSlugs": set(),
            }
        ),
    }

    for pf in profile_files:
        prof = json.loads(pf.read_text(encoding="utf-8"))
        pid = prof["profileId"]
        ptype = prof["profileType"]
        slug = prof["slug"]

        for item in prof.get("macrotrends", []):
            key = item.get("trendId") or item.get("trendName")
            rec = counts["macrotrend"][key]
            rec["occ"] += 1
            rec["unique"].add(pid)
            rec["byType"][ptype].add(pid)
            if ptype == "economy":
                rec["economySlugs"].add(slug)
            elif ptype == "region":
                rec["regionSlugs"].add(slug)
            elif ptype == "industry":
                rec["industrySlugs"].add(slug)
            elif ptype == "industry_cluster":
                rec["clusterSlugs"].add(slug)

        for item in prof.get("coreSkillsToday", []):
            key = item.get("skillId") or item.get("skillName")
            rec = counts["skill"][key]
            rec["occ"] += 1
            rec["unique"].add(pid)
            rec["core"].add(pid)
            rec["byType"][ptype].add(pid)
            if ptype == "economy":
                rec["economySlugs"].add(slug)
                rec["coreEconomySlugs"].add(slug)
            elif ptype == "region":
                rec["regionSlugs"].add(slug)
                rec["coreRegionSlugs"].add(slug)
            elif ptype == "industry":
                rec["industrySlugs"].add(slug)
                rec["coreIndustrySlugs"].add(slug)
            elif ptype == "industry_cluster":
                rec["clusterSlugs"].add(slug)
                rec["coreClusterSlugs"].add(slug)

        for item in prof.get("skillsOnTheRise", []):
            key = item.get("skillId") or item.get("skillName")
            rec = counts["skill"][key]
            rec["occ"] += 1
            rec["unique"].add(pid)
            rec["rise"].add(pid)
            rec["byType"][ptype].add(pid)
            if ptype == "economy":
                rec["economySlugs"].add(slug)
                rec["riseEconomySlugs"].add(slug)
            elif ptype == "region":
                rec["regionSlugs"].add(slug)
                rec["riseRegionSlugs"].add(slug)
            elif ptype == "industry":
                rec["industrySlugs"].add(slug)
                rec["riseIndustrySlugs"].add(slug)
            elif ptype == "industry_cluster":
                rec["clusterSlugs"].add(slug)
                rec["riseClusterSlugs"].add(slug)

        for item in prof.get("keyRoles", []):
            key = item.get("occupationId") or item.get("roleName")
            rec = counts["occupation"][key]
            rec["occ"] += 1
            rec["unique"].add(pid)
            rec["byType"][ptype].add(pid)
            if ptype == "economy":
                rec["economySlugs"].add(slug)
            elif ptype == "region":
                rec["regionSlugs"].add(slug)
            elif ptype == "industry":
                rec["industrySlugs"].add(slug)
            elif ptype == "industry_cluster":
                rec["clusterSlugs"].add(slug)

    output_entries = []
    for link in links:
        etype = link["entityType"]
        if etype not in counts:
            continue
        matched_id = link.get("matchedPart1Id")
        lookup_key = matched_id or link["part2Label"]
        rec = counts[etype].get(lookup_key)
        # Fallback match by part2Label if matchedPart1Id differs from profile slug
        if rec is None:
            rec = counts[etype].get(link["part2Label"])

        unique_count = len(rec["unique"]) if rec else 0
        occ_count = rec["occ"] if rec else 0
        assert unique_count <= 109, f"Unique profile count exceeded 109 for {lookup_key}"
        assert occ_count == link["occurrenceCountAcross109Profiles"], (
            f"Mismatch for {etype}:{lookup_key} -> computed {occ_count} vs {link['occurrenceCountAcross109Profiles']}"
        )

        entry = {
            "entityType": etype,
            "matchedPart1Id": matched_id,
            "part2Label": link["part2Label"],
            "matchMethod": link["matchMethod"],
            "uniqueProfileCount": unique_count,
            "occurrenceCountAcross109Profiles": occ_count,
            "breakdownByProfileType": {
                k: len(v) for k, v in sorted(rec["byType"].items())
            } if rec else {},
            "economySlugs": sorted(rec["economySlugs"]) if rec else [],
            "regionSlugs": sorted(rec["regionSlugs"]) if rec else [],
            "industrySlugs": sorted(rec["industrySlugs"]) if rec else [],
            "clusterSlugs": sorted(rec["clusterSlugs"]) if rec else [],
        }
        if etype == "skill" and rec:
            entry["coreTodayProfileCount"] = len(rec["core"])
            entry["skillsOnTheRiseProfileCount"] = len(rec["rise"])
            entry["coreTodayEconomySlugs"] = sorted(rec["coreEconomySlugs"])
            entry["skillsOnTheRiseEconomySlugs"] = sorted(rec["riseEconomySlugs"])
            entry["coreTodayRegionSlugs"] = sorted(rec["coreRegionSlugs"])
            entry["skillsOnTheRiseRegionSlugs"] = sorted(rec["riseRegionSlugs"])
            entry["coreTodayIndustrySlugs"] = sorted(rec["coreIndustrySlugs"])
            entry["skillsOnTheRiseIndustrySlugs"] = sorted(rec["riseIndustrySlugs"])
            entry["coreTodayClusterSlugs"] = sorted(rec["coreClusterSlugs"])
            entry["skillsOnTheRiseClusterSlugs"] = sorted(rec["riseClusterSlugs"])
        output_entries.append(entry)

    payload = {
        "schemaVersion": "1.0.0",
        "generatedFrom": "data/validated/part2/ (109 profiles + entity-relationships.json)",
        "totalUniqueProfiles": len(profile_files),
        "entries": output_entries,
    }
    OUT_PATH.parent.mkdir(parents=True, exist_ok=True)
    OUT_PATH.write_text(json.dumps(payload, indent=2) + "\n", encoding="utf-8")
    print(f"Wrote {len(output_entries)} verified entity profile summaries to {OUT_PATH}")


if __name__ == "__main__":
    main()
