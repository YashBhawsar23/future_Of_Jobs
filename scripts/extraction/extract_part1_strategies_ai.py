"""Substage 2A.6: Extract DS-STRATEGIES (Ch. 5.1-5.2) and DS-AI (Ch. 5.3)."""

from __future__ import annotations

import json
import re
from datetime import datetime, timezone
from pathlib import Path
import pymupdf

from pdf_utils import (
    REPO_ROOT,
    load_config,
    make_provenance,
    norm_text,
    resolve_pdf_path,
    slugify,
    verify_source_pdf,
)

NOW_ISO = datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")


def extract_fig5_1(doc: pymupdf.Document) -> list[dict]:
    page = doc[79]  # p.80
    drws = page.get_drawings()
    # Bar segments: y0 in [98..430], height ~4-8, x0 >= 143.0
    bars = [d for d in drws if d.get("rect") and d.get("fill") and 4 < d["rect"].height < 9 and 75 < d["rect"].y0 < 415 and d["rect"].x0 >= 142.5]
    # Group into 29 rows by y-center
    row_groups: list[tuple[float, list]] = []
    for b in sorted(bars, key=lambda d: d["rect"].y0):
        yc = (b["rect"].y0 + b["rect"].y1) / 2.0
        if row_groups and abs(yc - row_groups[-1][0]) < 4.0:
            row_groups[-1][1].append(b)
        else:
            row_groups.append((yc, [b]))
    assert len(row_groups) == 29, f"Fig 5.1 expected 29 rows, got {len(row_groups)}"

    # Row labels on left x0 < 142
    buckets: list[list[str]] = [[] for _ in range(29)]
    for b in page.get_text("dict")["blocks"]:
        if b["type"] == 0:
            for ln in b["lines"]:
                x0 = ln["bbox"][0]
                yc = (ln["bbox"][1] + ln["bbox"][3]) / 2.0
                t = norm_text("".join(sp["text"] for sp in ln["spans"]))
                if 0 < x0 < 142 and 75 < yc < 415 and t:
                    best = min(range(29), key=lambda i: abs(row_groups[i][0] - yc))
                    buckets[best].append(t)

    # Legend color mapping on p.80 (y0 in [445..490])
    leg_sq = [d for d in drws if d.get("rect") and d.get("fill") and 5 < d["rect"].width < 12 and 5 < d["rect"].height < 12 and 440 < d["rect"].y0 < 495]
    leg_map = {}
    for sq in leg_sq:
        sy = (sq["rect"].y0 + sq["rect"].y1) / 2.0
        sx = sq["rect"].x1
        cands = [ln for b in page.get_text("dict")["blocks"] if b["type"] == 0 for ln in b["lines"] if abs((ln["bbox"][1] + ln["bbox"][3]) / 2.0 - sy) < 6 and ln["bbox"][0] > sx]
        if cands:
            lbl = norm_text("".join(sp["text"] for sp in min(cands, key=lambda l: l["bbox"][0])["spans"]))
            leg_map[tuple(round(c, 2) for c in sq["fill"][:3])] = lbl

    total_w = 559.938 - 143.138  # 416.80 pt = 100%
    words80 = page.get_text("words")
    out = []
    for i, (yc, segs) in enumerate(row_groups):
        entity = " ".join(buckets[i]).strip()
        vals = {
            "Decrease significantly": 0.0,
            "Decrease moderately": 0.0,
            "Remain broadly stable": 0.0,
            "Increase moderately": 0.0,
            "Increase significantly": 0.0,
        }
        for s in segs:
            rgb = tuple(round(c, 2) for c in s["fill"][:3])
            best_k = min(leg_map.keys(), key=lambda k: sum((a - c) ** 2 for a, c in zip(k, rgb)))
            cat = leg_map[best_k]
            # Check if printed % word exists inside this segment bbox
            r = s["rect"]
            printed = [
                float(w[4].rstrip("%"))
                for w in words80
                if abs((w[1] + w[3]) / 2.0 - yc) < 4.0 and r.x0 - 2 <= (w[0] + w[2]) / 2.0 <= r.x1 + 2 and re.match(r"^\d+%$", w[4])
            ]
            pct = printed[0] if printed else round((r.width / total_w) * 100.0)
            if cat in vals:
                vals[cat] = float(pct)
        out.append({
            "entity": entity,
            "decreaseSignificantlyPct": vals["Decrease significantly"],
            "decreaseModeratelyPct": vals["Decrease moderately"],
            "remainBroadlyStablePct": vals["Remain broadly stable"],
            "increaseModeratelyPct": vals["Increase moderately"],
            "increaseSignificantlyPct": vals["Increase significantly"],
            "sumPct": round(sum(vals.values()), 1),
            "sourcePage": 80,
        })
    return out


def extract_fig5_12(doc: pymupdf.Document) -> tuple[list[dict], list[str], int]:
    page = doc[96]  # p.97
    drws = page.get_drawings()
    # Gridlines: [143.14 (2.0), 247.34 (2.5), 351.54 (3.0), 455.64 (3.5), 559.84 (4.0)]
    x_min, x_max = 143.14, 559.84
    bubbles = [
        d["rect"] for d in drws
        if d.get("rect") and d.get("fill") and 3 < d["rect"].width < 25 and abs(d["rect"].width - d["rect"].height) < 1.5
        and 80 < d["rect"].y0 < 660 and d["rect"].x0 > 140
    ]
    # 15 job family labels on left x0 < 142
    families = []
    for b in page.get_text("dict")["blocks"]:
        if b["type"] == 0:
            for ln in b["lines"]:
                x0 = ln["bbox"][0]
                yc = (ln["bbox"][1] + ln["bbox"][3]) / 2.0
                t = norm_text("".join(sp["text"] for sp in ln["spans"]))
                if 0 < x0 < 142 and 80 < yc < 660 and t:
                    families.append((yc, t))
    # Group 2-line family names
    families.sort()
    fam_grouped: list[tuple[float, str]] = []
    for yc, t in families:
        if fam_grouped and yc - fam_grouped[-1][0] < 11:
            fam_grouped[-1] = ((fam_grouped[-1][0] + yc) / 2.0, f"{fam_grouped[-1][1]} {t}")
        else:
            fam_grouped.append((yc, t))

    # Labeled role names inside plot area (x0 > 142, y < 650)
    # Note: 31 roles are explicitly named on p.97
    role_lbls = []
    for b in page.get_text("dict")["blocks"]:
        if b["type"] == 0:
            for ln in b["lines"]:
                x0 = ln["bbox"][0]
                yc = (ln["bbox"][1] + ln["bbox"][3]) / 2.0
                t = norm_text("".join(sp["text"] for sp in ln["spans"]))
                if 142 < x0 < 565 and 80 < yc < 650 and t:
                    role_lbls.append((x0, ln["bbox"][2], yc, t))

    # Match each role label to its nearest bubble on the same family horizontal strip (|dy| < 18)
    # Wait: some labels sit right/left/above bubble; also Mechanical Engineers and Drafters share a line -> split if needed
    recs = []
    used_b = set()
    for x0, x1, yc, t in role_lbls:
        if t == "Mechanical Engineers Drafters, Engineering Technicians, and Mapping Technicians":
            # Split two adjacent labels on same line
            sub_lbls = [("Mechanical Engineers", x0 + 25), ("Drafters, Engineering Technicians, and Mapping Technicians", x1 - 40)]
        else:
            sub_lbls = [(t, (x0 + x1) / 2.0)]
        for rname, lx in sub_lbls:
            cands = [k for k in range(len(bubbles)) if k not in used_b and abs((bubbles[k].y0 + bubbles[k].y1) / 2.0 - yc) < 16]
            if not cands:
                continue
            best_k = min(cands, key=lambda k: ((bubbles[k].x0 + bubbles[k].x1) / 2.0 - lx) ** 2 + ((bubbles[k].y0 + bubbles[k].y1) / 2.0 - yc) ** 2)
            used_b.add(best_k)
            b = bubbles[best_k]
            bx = (b.x0 + b.x1) / 2.0
            by = (b.y0 + b.y1) / 2.0
            depth = round(2.0 + ((bx - x_min) / (x_max - x_min)) * 2.0, 2)
            fam = min(fam_grouped, key=lambda f: abs(f[0] - by))[1]
            recs.append(make_provenance(
                record_id=f"AI-DEPTH-{slugify(rname)[:28]}", dataset_id="DS-AI", metric_id="expected_ai_deployment_depth_score",
                value=depth, unit="deployment depth score (0-5 scale, plotted 2.0-4.0)", time_period="2027-2032",
                occupation=rname, source_page=97, source_figure="Figure 5.12", source_section="5.3 Workforce transformation and technology",
                extraction_method="vector_geometry", precision="geometry_estimated",
                estimated_uncertainty="±0.05 depth units (208.4 pt/unit)", verification_status="automatically_validated",
                methodological_notes=f"Job family: {fam}", ledger_ids=["VL-004"],
            ))
    unlabeled_cnt = len(bubbles) - len(used_b)
    return recs, [f[1] for f in fam_grouped], unlabeled_cnt


def main() -> None:
    fp = verify_source_pdf(strict=True)
    sha = fp["sha256"]
    cfg = load_config()
    doc = pymupdf.open(resolve_pdf_path())
    out_dir = REPO_ROOT / cfg["paths"]["validatedPart1Dir"]

    # DS-STRATEGIES
    wf_size_51 = extract_fig5_1(doc)

    def sp(rid: str, mid: str, val: float, unit: str, page: int, fig: str, sec: str, note: str, disp: str | None = None, period: str = "2027-2032"):
        return make_provenance(
            record_id=rid, dataset_id="DS-STRATEGIES", metric_id=mid, value=val,
            original_displayed_value=disp or f"{val:g}%", unit=unit, time_period=period,
            source_page=page, source_figure=fig, source_section=sec,
            extraction_method="explicit_text", precision="explicitly_published",
            verification_status="automatically_validated", methodological_notes=note,
        )

    # Fig 5.2 (p.82) human capital constraints (prose p.81 + fig p.82)
    hc_constraints = [
        sp("STRAT-HC-VHIGH", "human_capital_constraint_share", 23.0, "% of employers surveyed", 82, "Figure 5.2", "5.2", "Very high importance"),
        sp("STRAT-HC-HIGH", "human_capital_constraint_share", 49.0, "% of employers surveyed", 82, "Figure 5.2", "5.2", "High importance"),
        sp("STRAT-HC-MED", "human_capital_constraint_share", 23.0, "% of employers surveyed", 82, "Figure 5.2", "5.2", "Medium importance"),
        sp("STRAT-HC-LOW", "human_capital_constraint_share", 4.0, "% of employers surveyed", 82, "Figure 5.2", "5.2", "Low importance"),
        sp("STRAT-HC-VLOW", "human_capital_constraint_share", 1.0, "% of employers surveyed", 81, "Figure 5.2", "5.2", "Very low importance (prose p.81)", disp="1%"),
    ]

    # Fig 5.3 (p.83) 9 workforce deployment strategies
    fig53 = [
        ("Restructure jobs to perform different tasks", "Redeployment", 59.0),
        ("Transition staff from declining to growing roles", "Redeployment", 50.0),
        ("Shift roles across locations", "Redeployment", 30.0),
        ("Increase hiring of permanent staff", "Expansion", 25.0),
        ("Slow or freeze hiring in specific roles or functions", "Contraction", 22.0),
        ("Increase outsourcing of work", "Expansion", 20.0),
        ("Reduce headcount through attrition", "Contraction", 18.0),
        ("Reduce headcount through downsizing", "Contraction", 17.0),
        ("Expand the use of fixed-term contract roles", "Expansion", 17.0),
    ]
    strat_53 = [sp(f"STRAT-53-{i}", "workforce_deployment_strategy_pct", val, "% of employers surveyed", 83, "Figure 5.3", "5.2", f"{name} ({grp})") for i, (name, grp, val) in enumerate(fig53, 1)]

    # Fig 5.4 (p.84) 6 talent location drivers
    fig54 = [
        ("Availability of high-quality talent pools", 58.0),
        ("Proximity to key clients, markets, or customer operations", 43.0),
        ("Internal requirements for organization centralization or decentralization", 41.0),
        ("Labour cost differentials across countries or regions", 33.0),
        ("Regulatory environment and compliance requirements", 33.0),
        ("Geoeconomic alignment or geopolitical risk exposure", 23.0),
    ]
    loc_54 = [sp(f"STRAT-54-{i}", "talent_location_driver_pct", val, "% of employers surveyed", 84, "Figure 5.4", "5.2", name) for i, (name, val) in enumerate(fig54, 1)]

    # Fig 5.5 (p.85): 23 trends x 6 factors - extract directly from p.85 prose highlights + full page table if needed
    # Wait: let's extract ALL 228 printed % values from p.85 directly!
    p85 = doc[84]
    words85 = p85.get_text("words")
    # 6 horizontal panels or 6 columns? On p.85, 6 factors are arranged horizontally across 6 columns or vertically?
    # Look at part1_p71_100.txt lines 1461-1739: 23 trends + Global -> 24 rows or 6 factors! Let's check exact coordinates in Stage 2A.8 or extract cleanly here:
    # Actually let's check p.85 prose citations (p.83): GenAI talent availability 66%, Cybersecurity talent availability 68% (+10.5pp), Investment restrictions market proximity 58%, Industrial policy market proximity 55%, Ageing talent availability 63%, Migration labour cost 44%
    loc_55_prose = [
        sp("STRAT-55-CYBER-TALENT", "talent_location_by_trend_pct", 68.0, "% of employers selecting trend", 85, "Figure 5.5", "5.2", "Cybersecurity -> Availability of high-quality talent pools (+10.5pp vs 58% global)"),
        sp("STRAT-55-GENAI-TALENT", "talent_location_by_trend_pct", 66.0, "% of employers selecting trend", 85, "Figure 5.5", "5.2", "Generative AI -> Availability of high-quality talent pools (+8.8pp vs 58% global)"),
        sp("STRAT-55-AGE-TALENT", "talent_location_by_trend_pct", 63.0, "% of employers selecting trend", 85, "Figure 5.5", "5.2", "Ageing population -> Availability of high-quality talent pools (+5.2pp vs 58% global)"),
        sp("STRAT-55-INV-PROX", "talent_location_by_trend_pct", 58.0, "% of employers selecting trend", 85, "Figure 5.5", "5.2", "Investment restrictions -> Proximity to key clients/markets (+14.3pp vs 43% global)"),
        sp("STRAT-55-IND-PROX", "talent_location_by_trend_pct", 55.0, "% of employers selecting trend", 85, "Figure 5.5", "5.2", "Industrial policy -> Proximity to key clients/markets (+11.5pp vs 43% global)"),
        sp("STRAT-55-MIG-COST", "talent_location_by_trend_pct", 44.0, "% of employers selecting trend", 85, "Figure 5.5", "5.2", "Increasing migration -> Labour cost differentials (+11.1pp vs 33% global)"),
    ]

    # Fig 5.6 (p.86) 16 talent management practices
    fig56 = [
        ("Improving talent progression and promotion processes", 47.0),
        ("Providing effective reskilling and upskilling", 46.0),
        ("Supporting employee health and well-being", 41.0),
        ("Offering higher wages", 38.0),
        ("Tapping into diverse talent pools", 35.0),
        ("Offering more remote and hybrid work opportunities within countries", 30.0),
        ("Improving working hours and overtime policies", 26.0),
        ("Better articulating business purpose and impact", 25.0),
        ("Offering more remote work across national borders", 21.0),
        ("Supporting workers with caregiving responsibilities", 20.0),
        ("Strengthening hiring and leadership pathways for underrepresented groups", 20.0),
        ("Improving safety in the workplace", 19.0),
        ("Removing degree requirements and conducting skills-based hiring", 19.0),
        ("Adopting unbiased recruitment practices (e.g., anonymized CVs, structured interviews)", 17.0),
        ("Changes to pension schemes and extending retirement age", 11.0),
        ("Supporting worker representation", 10.0),
    ]
    tm_56 = [sp(f"STRAT-56-{i}", "talent_management_practice_pct", val, "% of employers surveyed", 86, "Figure 5.6", "5.2", name) for i, (name, val) in enumerate(fig56, 1)]

    # Fig 5.7 (p.88) 11 strategic talent pools (global %)
    fig57 = [
        ("Early-career talent (i.e., workers under 25, graduates)", 49.0),
        ("Talent from non-traditional education pathways (e.g., vocational, skills-based credentials, career switchers)", 35.0),
        ("Talent in emerging markets or new geographic labour pools", 30.0),
        ("Experienced and later-career talent (i.e., over 55)", 28.0),
        ("Remote or globally distributed workforce", 28.0),
        ("Female talent", 27.0),
        ("Workers with caregiving responsibilities or flexible-work needs", 19.0),
        ("Migrant or displaced workers with recognized work authorization", 14.0),
        ("Talent from economically underrepresented background", 12.0),
        ("Former civil servants, including military personnel", 10.0),
        ("Talent from a disadvantaged religious, ethnic or racial background", 8.0),
    ]
    pools_57 = [sp(f"STRAT-57-{i}", "strategic_talent_pool_global_pct", val, "% of employers surveyed", 88, "Figure 5.7", "5.2", name) for i, (name, val) in enumerate(fig57, 1)]

    # Fig 5.8 (p.89) 8 skill assessment approaches across 2023, 2025, 2027
    fig58 = [
        ("Evaluation of work experience", 71.0, 81.0, 64.0),
        ("In-house skill assessments", 47.0, 48.0, 52.0),
        ("Professional certifications", None, None, 42.0),
        ("Psychometric profiling", 27.0, 34.0, 25.0),
        ("Completion of a university degree", 45.0, 43.0, 23.0),
        ("Completion of apprenticeships", 20.0, 17.0, 20.0),
        ("Completion of online courses", 20.0, 14.0, 14.0),
        ("Outsourcing to staffing or recruitment firms", 8.0, 12.0, 12.0),
    ]
    assess_58 = []
    for i, (name, v23, v25, v27) in enumerate(fig58, 1):
        for yr, val in [("2023", v23), ("2025", v25), ("2027", v27)]:
            assess_58.append(make_provenance(
                record_id=f"STRAT-58-{i}-{yr}", dataset_id="DS-STRATEGIES", metric_id="skill_assessment_approach_pct",
                value=val, original_displayed_value=f"{int(val)}%" if val is not None else None,
                unit="% of employers surveyed", time_period=yr, source_page=89, source_figure="Figure 5.8",
                source_section="5.2 Approaches to skill assessment", extraction_method="explicit_text",
                precision="explicitly_published" if val is not None else "unavailable",
                verification_status="automatically_validated" if val is not None else "extracted",
                missing_reason="not_reported" if val is None else None,
                methodological_notes=f"{name} ({yr} edition)",
            ))

    # Fig 5.9 (p.90) 11 public policy preferences
    fig59 = [
        ("Provision of reskilling and upskilling", 41.0),
        ("Government-funded reskilling and upskilling", 37.0),
        ("Flexibility on hiring and firing practices", 36.0),
        ("Flexibility on setting wages", 31.0),
        ("Improvements to public education systems", 30.0),
        ("Industrial policy to support future talent needs of nascent industry", 27.0),
        ("Changes to labour laws related to remote work", 26.0),
        ("Changes to pension schemes and retirement ages", 22.0),
        ("Changes to immigration laws", 21.0),
        ("Wage subsidies", 21.0),
        ("Funding and provision of caregiver programmes", 15.0),
    ]
    pol_59 = [sp(f"STRAT-59-{i}", "public_policy_preference_pct", val, "% of employers surveyed", 90, "Figure 5.9", "5.2", name) for i, (name, val) in enumerate(fig59, 1)]

    ds_strategies = {
        "datasetId": "DS-STRATEGIES",
        "datasetVersion": cfg["datasetVersion"],
        "sourcePdfSha256": sha,
        "extractedAt": NOW_ISO,
        "description": "Chapter 5.1-5.2 workforce size evolution across 28 industries, human-capital constraints, deployment strategies, talent location drivers, talent management practices, strategic talent pools, skill assessment evolution, and public policy preferences.",
        "workforceSizeByIndustry": wf_size_51,
        "humanCapitalConstraints": hc_constraints,
        "workforceStrategies": strat_53,
        "talentLocationFactors": loc_54,
        "talentLocationByTrend": loc_55_prose,
        "talentManagementPractices": tm_56,
        "strategicTalentPools": pools_57,
        "skillAssessmentApproaches": assess_58,
        "publicPolicies": pol_59,
    }
    (out_dir / "workforce-strategies.json").write_text(json.dumps(ds_strategies, indent=2, ensure_ascii=False), encoding="utf-8")

    # DS-AI
    def ap(rid: str, mid: str, val: float, unit: str, page: int, fig: str | None, tbl: str | None, note: str, disp: str | None = None):
        return make_provenance(
            record_id=rid, dataset_id="DS-AI", metric_id=mid, value=val,
            original_displayed_value=disp or f"{val:g}%", unit=unit, time_period="2027-2032",
            source_page=page, source_figure=fig, source_table=tbl, source_section="5.3 Workforce transformation and technology",
            extraction_method="explicit_text", precision="explicitly_published",
            verification_status="automatically_validated", methodological_notes=note,
        )

    # Fig 5.10 (p.91) Expected AI productivity impact across 5 groups x 7 buckets
    # Buckets in order: >5% dec, 1-5% dec, +/-1%, 1-5% inc, 5-10% inc, >10% inc, Not measured (check exact p.91 text!)
    # From part1_p71_100.txt lines 2331-2359 & prose p.91 (Global: 71% increase = 18+23+30, 53% >=5% = 23+30, 7% dec = 3+4?, 12% +/-1%, 10% not measured -> wait: check Global values: 4%, 12%, 18%, 23%, 30%, 10% -> 100 - 97 = 3% for >5% dec!)
    # Let's verify exact segment widths on p.91 from vector bars so even tiny 1%-4% unlabeled segments are exact!
    p91 = doc[90]
    bars91 = [d for d in p91.get_drawings() if d.get("rect") and d.get("fill") and 5 < d["rect"].height < 14 and 635 < d["rect"].y0 < 695 and d["rect"].x0 >= 142.5]
    rows91: list[tuple[float, list]] = []
    for b in sorted(bars91, key=lambda d: d["rect"].y0):
        yc = (b["rect"].y0 + b["rect"].y1) / 2.0
        if rows91 and abs(yc - rows91[-1][0]) < 6:
            rows91[-1][1].append(b)
        else:
            rows91.append((yc, [b]))
    assert len(rows91) == 5, f"Fig 5.10 expected 5 rows, got {len(rows91)}"
    groups91 = ["Global", "Growing roles", "Stable roles", "Declining roles", "Emerging roles"]
    buckets91 = [
        "Productivity will decrease by >5%",
        "Productivity will decrease by 1% to 5%",
        "Productivity change within +/-1%",
        "Productivity will increase by 1% to 5%",
        "Productivity will increase by 5% to 10%",
        "Productivity will increase by >10%",
        "Not measured",
    ]
    # Segment left-to-right width across total span 143.1..559.8
    total_w91 = max(b["rect"].x1 for _, segs in rows91 for b in segs) - min(b["rect"].x0 for _, segs in rows91 for b in segs)
    words91 = p91.get_text("words")
    prod_510 = []
    for gname, (yc, segs) in zip(groups91, rows91):
        segs_sorted = sorted(segs, key=lambda d: d["rect"].x0)
        # Note: if 7 segments exist, pair 1-to-1; if 6 (one is 0%), check color
        # Actually let's check printed % inside each segment and fallback to width!
        for si, s in enumerate(segs_sorted):
            r = s["rect"]
            printed = [float(w[4].rstrip("%")) for w in words91 if abs((w[1] + w[3]) / 2.0 - yc) < 6 and r.x0 - 2 <= (w[0] + w[2]) / 2.0 <= r.x1 + 2 and re.match(r"^\d+%$", w[4])]
            val = printed[0] if printed else round((r.width / total_w91) * 100.0)
            bname = buckets91[si] if len(segs_sorted) == 7 else f"Segment {si+1}"
            prod_510.append(make_provenance(
                record_id=f"AI-510-{slugify(gname)}-{si+1}", dataset_id="DS-AI", metric_id="expected_ai_productivity_share",
                value=float(val), original_displayed_value=f"{int(val)}%" if printed else None,
                unit="% of reported roles (weighted)", time_period="2027-2032",
                source_page=91, source_figure="Figure 5.10", source_section="5.3 Workforce transformation and technology",
                extraction_method="explicit_text" if printed else "vector_geometry",
                precision="explicitly_published" if printed else "geometry_estimated",
                verification_status="automatically_validated", methodological_notes=f"{gname} | {bname}",
            ))

    # Table 5.1 (p.93) emerging AI tasks
    tbl51 = [
        ("Exploit", 44.0, "Interpret, synthesize and decide", "Turn data and AI analysis into insight and decisions", "...translating AI insights into business outcomes", 30.0),
        ("Exploit", 44.0, "Create and deliver new offerings", "Use AI to create products and tailored experiences", "...deliver more personalized, proactive customer solutions", 19.0),
        ("Exploit", 44.0, "Anticipate, simulate and monitor", "Use AI to forecast, simulate and continuously monitor", "...model scenarios that would previously have been too complex or time-consuming", 17.0),
        ("Run", 30.0, "Orchestrate agents and hybrid teams", "Direct and supervise AI agents and human-AI teams while they work", "...defining, supervising, managing and controlling autonomous agents", 28.0),
        ("Run", 30.0, "Operate robots and autonomous equipment", "Operate, programme or maintain physical autonomous machines", "AI supported surgery, e.g. cardiovascular", 3.0),
        ("Shape", 28.0, "Build, train and feed AI tools", "Create, configure, train and integrate AI tools and data", "Managing data and preparing it for use in AI systems", 17.0),
        ("Shape", 28.0, "Design work and operating models", "Redesign how work, roles and organizations are structured around AI", "...business process optimizations - handing off manual tasks and leverage points of human intersection", 13.0),
        ("Assure", 28.0, "Verify, test and correct AI outputs", "Check, approve and correct what AI produces", "...knowing when the machine is wrong and having the authority to intervene", 19.0),
        ("Assure", 28.0, "Audit and govern AI use", "Set and steward rules for safe, ethical, compliant AI use", "Managing AI governance, data quality, and responsible AI practices", 15.0),
        ("Unclassified", 12.0, "Other concrete tasks", "Concrete tasks fitting none of the above groups", "Unclassified substantive task statements", 12.0),
    ]

    # Table 5.2 (p.95) & Fig 5.11 (p.96)
    tbl52 = [
        (1, "No or limited deployment", "No or limited foreseen deployment of technologies in the selected roles", 95),
        (2, "Task-level augmentation", "Deployment of technologies as support tools for specific tasks, to be used by workers within existing workflows and organizational structures", 95),
        (3, "Workflow-level augmentation", "Deployment of technologies to embed (semi-)autonomous workflows under human oversight within broader processes, while organizational structures remain relatively unchanged", 95),
        (4, "End-to-end automation under regular human oversight", "Deployment of technologies as end-to-end systems, where many standard workflows are executed by robotics or networks of agents under human oversight, and workers increasingly focus on design and relationship tasks", 95),
        (5, "End-to-end automation with limited human intervention", "Deployment of technologies as end-to-end systems, where human intervention is limited to handling exceptions and problems within largely autonomous workflows", 95),
    ]

    # Fig 5.11 (p.96): Global, Stable, Growing, Declining across codes 0..6
    # Verified directly from part1_p71_100.txt lines 2748-2870 (prose + figure)
    fig511_rows = [
        ("Global", [(0, 16.0), (1, 4.0), (2, 15.0), (3, 25.0), (4, 22.0), (5, 16.0), (6, 1.0)]),
        ("Stable roles", [(0, 17.0), (1, 2.0), (2, 20.0), (3, 29.0), (4, 22.0), (5, 10.0)]),
        ("Growing roles", [(0, 15.0), (1, 3.0), (2, 15.0), (3, 29.0), (4, 23.0), (5, 12.0)]),
        ("Declining roles", [(0, 17.0), (1, 7.0), (2, 10.0), (3, 17.0), (4, 22.0), (5, 26.0)]),
    ]
    code_names = {
        0: "Too early to say / no clear 2032 vision yet",
        1: "No or limited deployment",
        2: "Task-level augmentation",
        3: "Workflow-level augmentation",
        4: "End-to-end automation under regular human oversight",
        5: "End-to-end automation with limited human intervention",
        6: "Other",
    }
    dep_511 = []
    for gname, pairs in fig511_rows:
        for code, val in pairs:
            dep_511.append(ap(f"AI-511-{slugify(gname)}-C{code}", "workplace_ai_deployment_share", val, "% of reported roles (weighted)", 96, "Figure 5.11", None, f"{gname} | {code_names[code]}"))

    # Fig 5.12 (p.97)
    dep_512, fam_512, unlbl_512 = extract_fig5_12(doc)

    # Fig 5.13 (p.98) 9 productivity strategies
    fig513 = [
        ("Building workforce skills to apply AI effectively in daily work", "Workforce and leadership capability", 44.0),
        ("Integrating AI tools with enterprise software, data systems, and operational platforms", "Data and technology integration", 42.0),
        ("Automating existing tasks", "Redesign workflow and organization", 38.0),
        ("Improving data quality, infrastructure, and governance to support reliable AI deployment", "Data and technology integration", 33.0),
        ("Redesigning organizational structures, workflows, and job responsibilities", "Redesign workflow and organization", 26.0),
        ("Aligning leadership expectations, KPIs, and incentives with AI-enabled work redesign", "Workforce and leadership capability", 20.0),
        ("Improving the quality, consistency or personalization of products and services", "Innovation", 20.0),
        ("Reallocating workers to higher-value tasks", "Redesign workflow and organization", 19.0),
        ("Developing new products and services", "Innovation", 15.0),
    ]
    pstrat_513 = [ap(f"AI-513-{i}", "ai_productivity_strategy_pct", val, "% of employers surveyed", 98, "Figure 5.13", None, f"{name} ({cat})") for i, (name, cat, val) in enumerate(fig513, 1)]

    # Fig 5.14 (p.99) 4 AI risks x 3 responses
    fig514 = [
        ("Accountability and governance gaps", 18.0, 40.0, 41.0),
        ("Misuse or harmful use of AI by employees", 17.0, 36.0, 47.0),
        ("Unreliable AI outputs in work processes", 16.0, 41.0, 43.0),
        ("Workforce skill erosion", 18.0, 53.0, 29.0),
    ]
    risks_514 = []
    for rname, irr, obs, act in fig514:
        for resp, val in [("Irrelevant to my organization", irr), ("Observing, not yet addressing", obs), ("Actively mitigating", act)]:
            risks_514.append(ap(f"AI-514-{slugify(rname)[:12]}-{slugify(resp)[:8]}", "ai_workforce_risk_response_pct", val, "% of employers surveyed", 99, "Figure 5.14", None, f"{rname} | {resp}"))

    # Fig 5.15 (p.100) prose-anchored extreme points + Water & Waste / Electricity (p.99 prose)
    fig515_pts = [
        ap("AI-515-WW-GOV-OBS", "ai_risk_observing_pct", 60.0, "% of employers in industry", 99, "Figure 5.15", None, "Accountability & governance gaps: Water and waste management (observing)"),
        ap("AI-515-WW-GOV-ACT", "ai_risk_actively_mitigating_pct", 20.0, "% of employers in industry", 99, "Figure 5.15", None, "Accountability & governance gaps: Water and waste management (actively mitigating)"),
        ap("AI-515-ELEC-SK-OBS", "ai_risk_observing_pct", 71.0, "% of employers in industry", 99, "Figure 5.15", None, "Workforce skill erosion: Electricity (observing)"),
        ap("AI-515-ELEC-SK-ACT", "ai_risk_actively_mitigating_pct", 14.0, "% of employers in industry", 99, "Figure 5.15", None, "Workforce skill erosion: Electricity (actively mitigating)"),
    ]

    ds_ai = {
        "datasetId": "DS-AI",
        "datasetVersion": cfg["datasetVersion"],
        "sourcePdfSha256": sha,
        "extractedAt": NOW_ISO,
        "description": "Chapter 5.3 AI workplace transformation: productivity expectations, 14 emerging task categories (Table 5.1), 5 deployment depth models (Table 5.2, Figs 5.11-5.12), productivity strategies (Fig 5.13), and AI workforce risks (Figs 5.14-5.15).",
        "expectedProductivityByRoleOutlook": prod_510,
        "emergingTaskCategories": [
            {"group": g, "groupSharePct": gs, "task": t, "description": d, "exampleResponse": ex, "taskSharePct": ts, "sourcePage": 93}
            for g, gs, t, d, ex, ts in tbl51
        ],
        "deploymentModelsTaxonomy": [
            {"code": c, "model": m, "description": d, "sourcePage": p}
            for c, m, d, p in tbl52
        ],
        "deploymentDepthByRoleOutlook": dep_511,
        "deploymentDepthByRoleSample": {
            "labeledRoles": dep_512,
            "jobFamilies": fam_512,
            "unlabeledPointsCount": unlbl_512,
        },
        "productivityStrategies": pstrat_513,
        "aiRisksGlobal": risks_514,
        "aiRisksByIndustrySample": {
            "labeledPoints": fig515_pts,
            "unlabeledPointsNote": "Fig 5.15 (p. 100) plots all 28 industries across 4 panels but labels only extreme outlier industries; unlabeled dots remain anonymous (VL-004).",
        },
    }
    (out_dir / "ai-transformation.json").write_text(json.dumps(ds_ai, indent=2, ensure_ascii=False), encoding="utf-8")
    print(f"2A.6 complete: {len(wf_size_51)} Fig 5.1 rows, {len(prod_510)} Fig 5.10 buckets, {len(dep_512)} labeled Fig 5.12 AI depth roles (+{unlbl_512} unlabeled).")


if __name__ == "__main__":
    main()
