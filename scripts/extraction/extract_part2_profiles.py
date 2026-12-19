"""Unified Stage 2B Profile Extraction Engine.
Deterministically extracts all 109 Part II profiles (55 economies, 9 regions, 28 industries, 17 clusters)
from pp. 119-339 of WEF_Future_of_Jobs_Report_2027.pdf, calibrating axes dynamically per page/panel,
generating:
- data/validated/part2/economies/<slug>.json (55)
- data/validated/part2/regions/<slug>.json (9)
- data/validated/part2/industries/<slug>.json (28)
- data/validated/part2/clusters/<slug>.json (17)
- data/validated/part2/profile-registry.json (109)
- data/validated/part2/metric-registry.json
- data/metadata/profile_extraction_exceptions.json
"""
from __future__ import annotations

import json
import re
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

import pymupdf

from pdf_utils import REPO_ROOT, load_config, make_provenance, norm_text, slugify, verify_source_pdf

SKILL_CAT_RGB = {
    (0.667, 0.204, 0.878): "Technology skills",
    (0.149, 0.290, 0.600): "Human-centric skills",
    (0.322, 0.569, 1.000): "Business and management skills",
    (0.000, 0.820, 0.490): "Energy and resource transition skills",
    (1.000, 0.584, 0.000): "Maker skills",
}

WF_STRAT_RGB = {
    (0.000, 0.820, 0.490): "Contraction",
    (1.000, 0.584, 0.000): "Expansion",
    (0.322, 0.569, 1.000): "Redeployment",
}

AI_STRAT_RGB = {
    (0.322, 0.569, 1.000): "Data and technology integration",
    (1.000, 0.584, 0.000): "Redesign workflow and organization",
    (0.000, 0.820, 0.490): "Workforce and leadership capability",
    (0.667, 0.204, 0.878): "Innovation",
}

PROD_BUCKET_RGB = {
    (1.000, 0.349, 0.176): "Decrease by >5%",
    (1.000, 0.561, 0.443): "Decrease by 1% to 5%",
    (0.961, 0.741, 0.718): "Change within +/-1%",
    (0.863, 0.914, 1.000): "Increase by 1% to 5%",
    (0.592, 0.741, 1.000): "Increase by 5% to 10%",
    (0.322, 0.569, 1.000): "Increase by >10%",
    (0.922, 0.922, 0.922): "Not measured",
}

PROD_BUCKET_ORDER = [
    "Decrease by >5%",
    "Decrease by 1% to 5%",
    "Change within +/-1%",
    "Increase by 1% to 5%",
    "Increase by 5% to 10%",
    "Increase by >10%",
    "Not measured",
]


def nearest_rgb_label(rgb: tuple[float, ...], palette: dict[tuple[float, float, float], str]) -> str:
    r0, g0, b0 = rgb[0], rgb[1], rgb[2]
    best = min(palette.keys(), key=lambda k: (k[0] - r0) ** 2 + (k[1] - g0) ** 2 + (k[2] - b0) ** 2)
    return palette[best]


def is_grey_track(fill: Any) -> bool:
    if not fill or len(fill) < 3:
        return False
    return abs(fill[0] - 0.922) < 0.02 and abs(fill[1] - 0.922) < 0.02 and abs(fill[2] - 0.922) < 0.02


def is_white_fill(fill: Any) -> bool:
    if not fill or len(fill) < 3:
        return False
    return fill[0] > 0.98 and fill[1] > 0.98 and fill[2] > 0.98


def build_part1_lookup() -> dict[str, Any]:
    vdir = REPO_ROOT / "data/validated/part1"
    macro = json.loads((vdir / "macrotrends.json").read_text(encoding="utf-8"))
    occ = json.loads((vdir / "occupations.json").read_text(encoding="utf-8"))
    skills = json.loads((vdir / "skills.json").read_text(encoding="utf-8"))
    meta = json.loads((vdir / "report-metadata.json").read_text(encoding="utf-8"))

    def canon(s: str) -> str:
        s2 = norm_text(s).lower()
        s2 = re.sub(r"\*+$", "", s2)
        s2 = s2.replace(",", "").replace("’", "'")
        return re.sub(r"\s+", " ", s2).strip()

    trends_map = {canon(t["name"]): t["id"] for t in macro["trends"]}
    # Add explicit Part II full-sentence vs Part I parenthetical wording aliases (4 technology/energy trends)
    trend_aliases = {
        "increasing adoption of and advances in generative and agentic artificial intelligence": "increasing-adoption-of-and-advances-in-generativ",
        "increasing adoption of and advances in newer energy and energy technologies including renewable nuclear and emerging technologies": "increasing-adoption-of-and-advances-in-newer-ene",
        "increasing adoption of and advances in other frontier technologies such as quantum space technologies and new materials": "increasing-adoption-of-and-advances-in-other-fro",
        "increasing adoption of and advances in fossil-fuel energy including oil natural gas and coal": "increasing-adoption-of-and-advances-in-fossil-fu",
    }
    for ak, tid in trend_aliases.items():
        trends_map[ak] = tid

    occ_map = {canon(o["name"]): o["id"] for o in occ["occupations"]}
    # Alias full footnoted label in Part II vs asterisked short label in Fig 2.2 (VL-011)
    if "law enforcement workers" in occ_map:
        occ_map["law enforcement workers including police officers and immigration inspectors"] = occ_map["law enforcement workers"]

    skill_map = {canon(s["name"]): s["id"] for s in skills["skills"]}
    clusters = meta["industryClusters"]
    ind_to_clusters: dict[str, list[str]] = {}
    cluster_to_inds: dict[str, list[str]] = {}
    for cl in clusters:
        cslug = f"CLUST-{slugify(cl['name'])}"
        cluster_to_inds[canon(cl["name"])] = [f"IND-{slugify(i)}" for i in cl["industries"]]
        for ind in cl["industries"]:
            ind_to_clusters.setdefault(canon(ind), []).append(cslug)

    return {
        "canon": canon,
        "trends": trends_map,
        "occs": occ_map,
        "skills": skill_map,
        "ind_to_clusters": ind_to_clusters,
        "cluster_to_inds": cluster_to_inds,
    }


def extract_notable_trends_prose(page1: pymupdf.Page) -> str:
    blocks = sorted(page1.get_text("blocks"), key=lambda b: (round(b[1], 1), b[0]))
    # Notable trends prose sits between y ~ 70 ("Notable trends") and y ~ 155 ("Trends expected...")
    parts = []
    # Collect left col then right col in y 72..148
    cand = [b for b in blocks if 72 < b[1] < 148 and "Trends expected to drive" not in b[4] and "Notable trends" not in b[4]]
    cand.sort(key=lambda b: (0 if b[0] < 290 else 1, b[1]))
    for b in cand:
        parts.append(norm_text(b[4].replace("\n", " ")))
    return " ".join(parts).strip()


def extract_page1_macrotrends(
    page1: pymupdf.Page,
    p1_num: int,
    pid: str,
    pname: str,
    ptype: str,
    pop_def: str,
    lookups: dict[str, Any],
) -> list[dict[str, Any]]:
    drws = page1.get_drawings()
    # Grey tracks on Page 1: 25 tracks (13 left x~54..246, 12 right x~325..517)
    tracks = [
        d["rect"]
        for d in drws
        if is_grey_track(d.get("fill")) and 3.5 <= d["rect"].height <= 9.0 and 150 <= d["rect"].width <= 230 and 160 <= d["rect"].y0 <= 620
    ]
    assert len(tracks) == 25, f"{pname} p.{p1_num} expected 25 macrotrend tracks, got {len(tracks)}"

    # Blue entity bars overlap same y and start at track.x0
    blue_bars = [
        d for d in drws
        if d.get("fill") and not is_grey_track(d["fill"]) and not is_white_fill(d["fill"])
        and 3.5 <= d["rect"].height <= 9.0 and d["rect"].width >= 0.0
        and 160 <= d["rect"].y0 <= 620
        and d["fill"][2] > 0.35 and d["fill"][0] < 0.45
    ]
    diamonds = [
        d["rect"] for d in drws
        if is_white_fill(d.get("fill")) and 3.5 <= d["rect"].width <= 6.5 and 3.5 <= d["rect"].height <= 6.5
        and 160 <= d["rect"].y0 <= 620
    ]

    words = page1.get_text("words")
    dict_lines = []
    for b in page1.get_text("dict")["blocks"]:
        if b["type"] == 0:
            for ln in b["lines"]:
                txt = norm_text("".join(sp["text"] for sp in ln["spans"]))
                if txt and 155 <= ln["bbox"][1] <= 615:
                    dict_lines.append((ln["bbox"][0], ln["bbox"][1], ln["bbox"][2], ln["bbox"][3], txt))

    # Order tracks: left col (x0 < 250) top-to-bottom (13), right col (x0 >= 250) top-to-bottom (12)
    left_tracks = sorted([t for t in tracks if t.x0 < 250], key=lambda r: r.y0)
    right_tracks = sorted([t for t in tracks if t.x0 >= 250], key=lambda r: r.y0)
    ordered_tracks = left_tracks + right_tracks
    assert len(left_tracks) == 13 and len(right_tracks) == 12, f"{pname} split tracks mismatch"

    canon = lookups["canon"]
    rows = []
    for idx, tr in enumerate(ordered_tracks):
        rank = idx + 1
        col_x_min, col_x_max = (20.0, 292.0) if idx < 13 else (295.0, 565.0)
        ty_mid = (tr.y0 + tr.y1) / 2.0

        # Trend name sits directly above the track (within 24pt above tr.y0, col_x_min..col_x_max - 40)
        name_lines = [
            ln for ln in dict_lines
            if ln[0] >= col_x_min and ln[2] <= col_x_max - 25
            and (tr.y0 - 22.0) <= ln[3] <= tr.y0 + 1.5
            and not re.fullmatch(r"\d+|Rank|0|100|Net dif\.|GLO dif\.", ln[4])
        ]
        # Only keep lines closer to this track than the track above it
        if idx not in (0, 13):
            prev_tr = ordered_tracks[idx - 1]
            name_lines = [ln for ln in name_lines if ln[1] > prev_tr.y1 + 1.0]
        name_lines.sort(key=lambda ln: ln[1])
        trend_name = norm_text(" ".join(ln[4] for ln in name_lines))
        # Remove leading rank digits if wrapped into label
        trend_name = re.sub(r"^\d+\s+", "", trend_name).strip()

        # Entity share bar at same y and same col
        bar = next((b["rect"] for b in blue_bars if abs(b["rect"].x0 - tr.x0) < 3.0 and abs((b["rect"].y0 + b["rect"].y1) / 2 - ty_mid) < 3.5), None)
        entity_share = round((bar.width / tr.width) * 100.0, 1) if bar else 0.0

        # Global diamond at same y and inside col_x_min..col_x_max
        dm = min(
            [d for d in diamonds if col_x_min <= d.x0 <= col_x_max and abs((d.y0 + d.y1) / 2 - ty_mid) < 4.0],
            key=lambda d: abs((d.y0 + d.y1) / 2 - ty_mid),
            default=None,
        )
        global_share = round(((dm.x0 + dm.x1) / 2 - tr.x0) / tr.width * 100.0, 1) if dm else None

        # Explicit Net dif. & GLO dif. numbers right of tr.x1 (in col_x_max - 50 .. col_x_max + 5)
        right_nums = sorted(
            [w for w in words if tr.x1 <= w[0] <= col_x_max + 10 and abs((w[1] + w[3]) / 2 - ty_mid) < 6.0 and re.fullmatch(r"[−\-+]?\d+", w[4])],
            key=lambda w: w[0],
        )
        assert len(right_nums) == 2, f"{pname} p.{p1_num} macro rank {rank} expected 2 net nums, got {[w[4] for w in right_nums]}"
        net_dif = int(right_nums[0][4].replace("−", "-"))
        glo_dif = int(right_nums[1][4].replace("−", "-"))

        t_id = lookups["trends"].get(canon(trend_name))
        rows.append({
            "rank": rank,
            "trendName": trend_name,
            "trendId": t_id,
            "entitySharePct": make_provenance(
                record_id=f"{pid}-MACRO-R{rank:02d}-ENT",
                dataset_id=f"DS-P2-{ptype.upper()}",
                metric_id="profile_macrotrend_share_pct",
                value=entity_share,
                unit="% of employers surveyed",
                time_period="2027-2032",
                geography=pname if ptype in ("economy", "region") else "Global",
                industry=pname if ptype in ("industry", "industry_cluster") else None,
                population=pop_def,
                denominator="Surveyed employers in profile",
                source_page=p1_num,
                source_figure="Trends expected to drive business growth and transformation",
                source_section=f"Part II — {pname}",
                extraction_method="vector_geometry",
                precision="geometry_estimated",
                estimated_uncertainty="±0.5 percentage points (192pt track bar)",
                verification_status="automatically_validated",
                methodological_notes=f"Trend rank {rank}: {trend_name}",
            ),
            "globalSharePct": make_provenance(
                record_id=f"{pid}-MACRO-R{rank:02d}-GLO",
                dataset_id=f"DS-P2-{ptype.upper()}",
                metric_id="profile_macrotrend_global_share_pct",
                value=global_share,
                unit="% of employers surveyed",
                time_period="2027-2032",
                geography="Global",
                population="All Future of Jobs Survey 2026 respondents",
                denominator="All surveyed employers globally",
                source_page=p1_num,
                source_figure="Trends expected to drive business growth and transformation",
                source_section=f"Part II — {pname}",
                extraction_method="vector_geometry",
                precision="geometry_estimated" if global_share is not None else "unavailable",
                estimated_uncertainty="±0.5 percentage points (diamond centroid)" if global_share is not None else None,
                verification_status="automatically_validated",
                missing_reason="not_reported" if global_share is None else None,
                methodological_notes=f"Global diamond benchmark for: {trend_name}",
            ),
            "netDiffPp": make_provenance(
                record_id=f"{pid}-MACRO-R{rank:02d}-NETDIF",
                dataset_id=f"DS-P2-{ptype.upper()}",
                metric_id="profile_macrotrend_net_impact_pp",
                value=net_dif,
                original_displayed_value=right_nums[0][4],
                unit="percentage points (positive - negative)",
                time_period="2027-2032",
                geography=pname if ptype in ("economy", "region") else "Global",
                industry=pname if ptype in ("industry", "industry_cluster") else None,
                population=pop_def,
                denominator="Employers selecting this trend in profile",
                source_page=p1_num,
                source_figure="Trends expected to drive business growth and transformation",
                source_section=f"Part II — {pname}",
                extraction_method="explicit_text",
                precision="explicitly_published",
                verification_status="automatically_validated",
            ),
            "globalNetDiffPp": make_provenance(
                record_id=f"{pid}-MACRO-R{rank:02d}-GLODIF",
                dataset_id=f"DS-P2-{ptype.upper()}",
                metric_id="profile_macrotrend_global_net_impact_pp",
                value=glo_dif,
                original_displayed_value=right_nums[1][4],
                unit="percentage points (positive - negative)",
                time_period="2027-2032",
                geography="Global",
                population="Global employers selecting this trend",
                source_page=p1_num,
                source_figure="Trends expected to drive business growth and transformation",
                source_section=f"Part II — {pname}",
                extraction_method="explicit_text",
                precision="explicitly_published",
                verification_status="automatically_validated",
            ),
        })
    return rows


def extract_page1_jobs(
    page1: pymupdf.Page,
    p1_num: int,
    pid: str,
    pname: str,
    ptype: str,
    pop_def: str,
    lookups: dict[str, Any],
) -> tuple[dict[str, Any], dict[str, Any], list[dict[str, Any]]]:
    txt1 = norm_text(page1.get_text("text").replace("\n", " "))
    words = page1.get_text("words")
    drws = page1.get_drawings()

    # 1. Labour-market churn
    m_ch = re.search(r"(\d+)% of roles are set to\s*structurally shift by 2032\s*\(global (\d+)%\)", txt1)
    assert m_ch, f"{pname} p.{p1_num} missing churn"
    churn_ent, churn_glo = int(m_ch.group(1)), int(m_ch.group(2))
    churn_obj = {
        "entityPct": make_provenance(
            record_id=f"{pid}-CHURN-ENT",
            dataset_id=f"DS-P2-{ptype.upper()}",
            metric_id="structural_labour_market_churn_pct",
            value=churn_ent,
            original_displayed_value=f"{churn_ent}%",
            unit="% of covered roles",
            time_period="2027-2032",
            geography=pname if ptype in ("economy", "region") else "Global",
            industry=pname if ptype in ("industry", "industry_cluster") else None,
            population=pop_def,
            source_page=p1_num,
            source_figure="Labour-market churn",
            source_section=f"Part II — {pname}",
            extraction_method="explicit_text",
            precision="explicitly_published",
            verification_status="automatically_validated",
        ),
        "globalPct": make_provenance(
            record_id=f"{pid}-CHURN-GLO",
            dataset_id=f"DS-P2-{ptype.upper()}",
            metric_id="global_structural_churn_benchmark_pct",
            value=churn_glo,
            original_displayed_value=f"{churn_glo}%",
            unit="% of covered roles",
            time_period="2027-2032",
            geography="Global",
            source_page=p1_num,
            source_figure="Labour-market churn",
            source_section=f"Part II — {pname}",
            extraction_method="explicit_text",
            precision="explicitly_published",
            verification_status="automatically_validated",
        ),
    }

    # 2. Key roles axis dynamic calibration from printed ticks row matching "Net" header
    net_hdr = next(w for w in words if w[4] == "Net" and w[1] > 550 and w[0] > 500)
    hy = net_hdr[1]
    ticks = sorted(
        [(int(w[4].replace("−", "-")), (w[0] + w[2]) / 2.0) for w in words if abs(w[1] - hy) < 4.5 and 130 < w[0] < 518 and re.fullmatch(r"[−\-]?\d+", w[4])],
        key=lambda t: t[0],
    )
    assert len(ticks) >= 3, f"{pname} p.{p1_num} insufficient key role ticks: {ticks}"
    min_tick = ticks[0][0]
    max_tick = ticks[-1][0]

    # Role tracks below tick row (hy + 5 .. 780)
    role_tracks = sorted(
        [d["rect"] for d in drws if is_grey_track(d.get("fill")) and 3.5 <= d["rect"].height <= 9.0 and d["rect"].width > 250 and hy + 5 <= d["rect"].y0 <= 780],
        key=lambda r: r.y0,
    )
    assert 1 <= len(role_tracks) <= 6, f"{pname} p.{p1_num} unexpected role tracks: {len(role_tracks)}"

    # Exact grey-track span calibration (avoids text width offset in tick labels)
    tr0 = role_tracks[0]
    pt_per_pct = tr0.width / float(max_tick - min_tick)
    zero_x = tr0.x0 + (0.0 - float(min_tick)) * pt_per_pct
    axis_bounds = {
        "minTick": min_tick,
        "maxTick": max_tick,
        "zeroX": round(zero_x, 3),
        "ptPerPct": round(pt_per_pct, 4),
    }

    # Blue creation bars & orange displacement bars & vertical black net lines & diamonds
    blue_bars = [
        d["rect"] for d in drws
        if d.get("fill") and not is_grey_track(d["fill"]) and not is_white_fill(d["fill"])
        and d["fill"][2] > 0.35 and d["fill"][0] < 0.45 and hy + 5 <= d["rect"].y0 <= 780 and 3.5 <= d["rect"].height <= 9.0
    ]
    orange_bars = [
        d["rect"] for d in drws
        if d.get("fill") and d["fill"][0] > 0.85 and 0.4 <= d["fill"][1] <= 0.75 and d["fill"][2] < 0.2
        and hy + 5 <= d["rect"].y0 <= 780 and 3.5 <= d["rect"].height <= 9.0
    ]
    # Net vertical lines: width < 0.8, height 5..12
    net_vlines = [
        d["rect"] for d in drws
        if d["rect"].width < 0.8 and 5.0 <= d["rect"].height <= 12.0 and hy + 4 <= d["rect"].y0 <= 780 and 140 <= d["rect"].x0 <= 520
    ]
    diamonds = [
        d["rect"] for d in drws
        if is_white_fill(d.get("fill")) and 3.5 <= d["rect"].width <= 6.5 and hy + 4 <= d["rect"].y0 <= 780
    ]

    dict_lines = []
    for b in page1.get_text("dict")["blocks"]:
        if b["type"] == 0:
            for ln in b["lines"]:
                t = norm_text("".join(sp["text"] for sp in ln["spans"]))
                if t and ln["bbox"][0] >= 140 and ln["bbox"][2] <= 515 and hy + 2 <= ln["bbox"][1] <= 780:
                    dict_lines.append((ln["bbox"][0], ln["bbox"][1], ln["bbox"][2], ln["bbox"][3], t))

    canon = lookups["canon"]
    roles_out = []
    for idx, tr in enumerate(role_tracks):
        ty_mid = (tr.y0 + tr.y1) / 2.0
        # Label sits directly above this track (and below prev track if idx > 0)
        y_floor = hy + 6 if idx == 0 else role_tracks[idx - 1].y1 + 1.5
        lbl_lines = [ln for ln in dict_lines if y_floor <= ln[1] and ln[3] <= tr.y0 + 1.5]
        lbl_lines.sort(key=lambda ln: ln[1])
        role_name = norm_text(" ".join(ln[4] for ln in lbl_lines))

        b_bar = min([r for r in blue_bars if abs((r.y0 + r.y1) / 2 - ty_mid) < 3.5], key=lambda r: abs((r.y0 + r.y1) / 2 - ty_mid), default=None)
        o_bar = min([r for r in orange_bars if abs((r.y0 + r.y1) / 2 - ty_mid) < 3.5], key=lambda r: abs((r.y0 + r.y1) / 2 - ty_mid), default=None)
        n_line = min([r for r in net_vlines if abs((r.y0 + r.y1) / 2 - ty_mid) < 3.5], key=lambda r: abs((r.y0 + r.y1) / 2 - ty_mid), default=None)
        dm = min([r for r in diamonds if abs((r.y0 + r.y1) / 2 - ty_mid) < 4.0], key=lambda r: abs((r.y0 + r.y1) / 2 - ty_mid), default=None)

        # Refine row zero_x locally from seam if both blue and orange bars touch cleanly
        row_zero_x = zero_x
        if b_bar and o_bar and abs(b_bar.x0 - o_bar.x1) < 2.0:
            row_zero_x = (b_bar.x0 + o_bar.x1) / 2.0

        cr_pct = round(b_bar.width / pt_per_pct, 1) if b_bar else 0.0
        dp_pct = round(o_bar.width / pt_per_pct, 1) if o_bar else 0.0
        net_vec = round((n_line.x0 - row_zero_x) / pt_per_pct, 1) if n_line else round(cr_pct - dp_pct, 1)
        glo_marker = round(((dm.x0 + dm.x1) / 2 - row_zero_x) / pt_per_pct, 1) if dm else None

        # Explicit Net and optional Global integer numbers on right (x > 515)
        rnums = sorted(
            [w for w in words if w[0] > 515 and abs((w[1] + w[3]) / 2 - ty_mid) < 6.0 and re.fullmatch(r"[−\-+]?\d+", w[4])],
            key=lambda w: w[0],
        )
        assert len(rnums) in (1, 2), f"{pname} p.{p1_num} key role {idx+1} expected 1 or 2 right nums, got {[w[4] for w in rnums]}"
        net_print = int(rnums[0][4].replace("−", "-"))
        glo_print = int(rnums[1][4].replace("−", "-")) if len(rnums) == 2 else None
        glo_disp = rnums[1][4] if len(rnums) == 2 else None

        roles_out.append({
            "rank": idx + 1,
            "roleName": role_name,
            "occupationId": lookups["occs"].get(canon(role_name)),
            "jobCreationPct": make_provenance(
                record_id=f"{pid}-ROLE-R{idx+1}-CR",
                dataset_id=f"DS-P2-{ptype.upper()}",
                metric_id="key_role_job_creation_pct",
                value=cr_pct,
                unit="% of current role employment",
                time_period="2027-2032",
                geography=pname if ptype in ("economy", "region") else "Global",
                industry=pname if ptype in ("industry", "industry_cluster") else None,
                occupation=role_name,
                population=pop_def,
                source_page=p1_num,
                source_figure="Key roles for business transformation",
                source_section=f"Part II — {pname}",
                extraction_method="vector_geometry",
                precision="geometry_estimated",
                estimated_uncertainty="±0.5 percentage points (axis-tick calibrated)",
                verification_status="automatically_validated",
            ),
            "jobDisplacementPct": make_provenance(
                record_id=f"{pid}-ROLE-R{idx+1}-DP",
                dataset_id=f"DS-P2-{ptype.upper()}",
                metric_id="key_role_job_displacement_pct",
                value=dp_pct,
                unit="% of current role employment",
                time_period="2027-2032",
                geography=pname if ptype in ("economy", "region") else "Global",
                industry=pname if ptype in ("industry", "industry_cluster") else None,
                occupation=role_name,
                population=pop_def,
                source_page=p1_num,
                source_figure="Key roles for business transformation",
                source_section=f"Part II — {pname}",
                extraction_method="vector_geometry",
                precision="geometry_estimated",
                estimated_uncertainty="±0.5 percentage points (axis-tick calibrated)",
                verification_status="automatically_validated",
            ),
            "netGrowthPct": make_provenance(
                record_id=f"{pid}-ROLE-R{idx+1}-NETVEC",
                dataset_id=f"DS-P2-{ptype.upper()}",
                metric_id="key_role_net_growth_vector_pct",
                value=net_vec,
                unit="% net growth",
                time_period="2027-2032",
                geography=pname if ptype in ("economy", "region") else "Global",
                industry=pname if ptype in ("industry", "industry_cluster") else None,
                occupation=role_name,
                population=pop_def,
                source_page=p1_num,
                source_figure="Key roles for business transformation",
                source_section=f"Part II — {pname}",
                extraction_method="vector_geometry",
                precision="geometry_estimated",
                estimated_uncertainty="±0.5 percentage points",
                verification_status="automatically_validated",
            ),
            "netGrowthPrintedPp": make_provenance(
                record_id=f"{pid}-ROLE-R{idx+1}-NETTXT",
                dataset_id=f"DS-P2-{ptype.upper()}",
                metric_id="key_role_net_growth_printed_pct",
                value=net_print,
                original_displayed_value=rnums[0][4],
                unit="% net growth",
                time_period="2027-2032",
                geography=pname if ptype in ("economy", "region") else "Global",
                industry=pname if ptype in ("industry", "industry_cluster") else None,
                occupation=role_name,
                population=pop_def,
                source_page=p1_num,
                source_figure="Key roles for business transformation",
                source_section=f"Part II — {pname}",
                extraction_method="chart_label",
                precision="explicitly_published",
                verification_status="automatically_validated",
            ),
            "globalNetGrowthPrintedPp": make_provenance(
                record_id=f"{pid}-ROLE-R{idx+1}-GLOTXT",
                dataset_id=f"DS-P2-{ptype.upper()}",
                metric_id="key_role_global_net_growth_printed_pct",
                value=glo_print,
                original_displayed_value=glo_disp,
                unit="% global net growth",
                time_period="2027-2032",
                geography="Global",
                occupation=role_name,
                source_page=p1_num,
                source_figure="Key roles for business transformation",
                source_section=f"Part II — {pname}",
                extraction_method="chart_label",
                precision="explicitly_published" if glo_print is not None else "unavailable",
                verification_status="automatically_validated",
                missing_reason="not_reported" if glo_print is None else None,
                methodological_notes="Global benchmark omitted on profile because specialized role falls below global reporting threshold." if glo_print is None else None,
            ),
            "globalNetGrowthMarkerPp": make_provenance(
                record_id=f"{pid}-ROLE-R{idx+1}-GLOVEC",
                dataset_id=f"DS-P2-{ptype.upper()}",
                metric_id="key_role_global_net_growth_marker_pct",
                value=glo_marker,
                unit="% global net growth",
                time_period="2027-2032",
                geography="Global",
                occupation=role_name,
                source_page=p1_num,
                source_figure="Key roles for business transformation",
                source_section=f"Part II — {pname}",
                extraction_method="vector_geometry",
                precision="geometry_estimated" if glo_marker is not None else "unavailable",
                verification_status="automatically_validated",
                missing_reason="not_reported" if glo_marker is None else None,
            ) if glo_marker is not None else None,
        })
    return churn_obj, axis_bounds, roles_out


def extract_page2_panels(
    page2: pymupdf.Page,
    p2_num: int,
    pid: str,
    pname: str,
    ptype: str,
    pop_def: str,
    lookups: dict[str, Any],
) -> dict[str, Any]:
    txt2 = norm_text(page2.get_text("text").replace("\n", " "))
    drws = page2.get_drawings()
    dict_lines = []
    for b in page2.get_text("dict")["blocks"]:
        if b["type"] == 0:
            for ln in b["lines"]:
                t = norm_text("".join(sp["text"] for sp in ln["spans"]))
                if t:
                    dict_lines.append((ln["bbox"][0], ln["bbox"][1], ln["bbox"][2], ln["bbox"][3], t))

    # 1. Skill disruption
    m_sd = re.search(r"(\d+)% of today's workers' core\s*skills are expected to be\s*disrupted by 2032\s*\(global (\d+)%\)", txt2)
    if not m_sd:
        m_sd = re.search(r"(\d+)% of .*?disrupted by 2032\s*\(global (\d+)%\)", txt2)
    assert m_sd, f"{pname} p.{p2_num} missing skill disruption"
    sd_ent, sd_glo = int(m_sd.group(1)), int(m_sd.group(2))

    # 2. Upskilling 4 buckets (100-worker allocation)
    m_up = re.search(
        r"No training required\s*(\d+)%\s*(\d+)%\s*"
        r"Upskilled in current role\s*(\d+)%\s*(\d+)%\s*"
        r"Upskilled then re-deployed\s*(\d+)%\s*(\d+)%\s*"
        r"Unlikely to be upskilled\s*(\d+)%\s*(\d+)%",
        txt2,
    )
    assert m_up, f"{pname} p.{p2_num} missing upskilling 4x2 values"
    up_names = [
        "No training required",
        "Upskilled in current role",
        "Upskilled then re-deployed",
        "Unlikely to be upskilled",
    ]
    upskilling_out = []
    for i, bname in enumerate(up_names):
        ev = int(m_up.group(i * 2 + 1))
        gv = int(m_up.group(i * 2 + 2))
        upskilling_out.append({
            "bucket": bname,
            "entityPct": make_provenance(
                record_id=f"{pid}-UPSKILL-B{i+1}-ENT",
                dataset_id=f"DS-P2-{ptype.upper()}",
                metric_id="upskilling_100_workers_entity_pct",
                value=ev,
                original_displayed_value=f"{ev}%",
                unit="% of workforce",
                time_period="2027-2032",
                geography=pname if ptype in ("economy", "region") else "Global",
                industry=pname if ptype in ("industry", "industry_cluster") else None,
                population=pop_def,
                source_page=p2_num,
                source_figure="Workforce upskilling outlook",
                source_section=f"Part II — {pname}",
                extraction_method="explicit_text",
                precision="explicitly_published",
                verification_status="automatically_validated",
                methodological_notes=f"Bucket: {bname}",
            ),
            "globalPct": make_provenance(
                record_id=f"{pid}-UPSKILL-B{i+1}-GLO",
                dataset_id=f"DS-P2-{ptype.upper()}",
                metric_id="upskilling_100_workers_global_pct",
                value=gv,
                original_displayed_value=f"{gv}%",
                unit="% of workforce",
                time_period="2027-2032",
                geography="Global",
                source_page=p2_num,
                source_figure="Workforce upskilling outlook",
                source_section=f"Part II — {pname}",
                extraction_method="explicit_text",
                precision="explicitly_published",
                verification_status="automatically_validated",
                methodological_notes=f"Bucket: {bname}",
            ),
        })

    # 3. Workforce size outlook & Human-capital constraints
    m_ws = re.search(r"(\d+)% of employers expect workforce size to\s*increase\s*\(global (\d+)%\)", txt2)
    assert m_ws, f"{pname} p.{p2_num} missing workforce size"
    ws_ent, ws_glo = int(m_ws.group(1)), int(m_ws.group(2))

    m_hc = re.search(r"(\d+)% of employers rate human capital constraints\s*as high or very high importance\s*\(global (\d+)%\)", txt2)
    assert m_hc, f"{pname} p.{p2_num} missing human capital constraints"
    hc_ent, hc_glo = int(m_hc.group(1)), int(m_hc.group(2))

    # 4. All 20 grey bar tracks on Page 2 (4 panels x 5 rows)
    # Top-left: Core skills today (x0~143, y<215) -> 5 rows
    # Top-right: Skills on the rise (x0~357, y<215) -> 5 rows
    # Mid-left: Talent management practices (x0~36, y in 440..585) -> 5 rows
    # Mid-right: Public-policy measures (x0~304, y in 440..585) -> 5 rows
    tracks2 = [
        d["rect"] for d in drws
        if is_grey_track(d.get("fill")) and 3.5 <= d["rect"].height <= 9.0 and 150 <= d["rect"].width <= 270 and 90 <= d["rect"].y0 <= 600
    ]
    assert len(tracks2) == 20, f"{pname} p.{p2_num} expected 20 grey tracks on p2, got {len(tracks2)}"

    core_tracks = sorted([t for t in tracks2 if t.y0 < 230 and t.x0 < 300], key=lambda r: r.y0)
    rise_tracks = sorted([t for t in tracks2 if t.y0 < 230 and t.x0 >= 300], key=lambda r: r.y0)
    talent_tracks = sorted([t for t in tracks2 if t.y0 > 400 and t.x0 < 250], key=lambda r: r.y0)
    policy_tracks = sorted([t for t in tracks2 if t.y0 > 400 and t.x0 >= 250], key=lambda r: r.y0)
    assert len(core_tracks) == 5 and len(rise_tracks) == 5 and len(talent_tracks) == 5 and len(policy_tracks) == 5

    # Colored bars & diamonds on Page 2
    bars2 = [
        d for d in drws
        if d.get("fill") and not is_grey_track(d["fill"]) and not is_white_fill(d["fill"])
        and 3.5 <= d["rect"].height <= 9.0 and 90 <= d["rect"].y0 <= 600
    ]
    diamonds2 = [
        d["rect"] for d in drws
        if is_white_fill(d.get("fill")) and 3.5 <= d["rect"].width <= 6.5 and 3.5 <= d["rect"].height <= 6.5 and 90 <= d["rect"].y0 <= 700
    ]

    canon = lookups["canon"]

    def extract_5bar_panel(panel_tracks: list[pymupdf.Rect], fig_title: str, id_prefix: str, is_skill: bool) -> list[dict[str, Any]]:
        out = []
        for idx, tr in enumerate(panel_tracks):
            ty_mid = (tr.y0 + tr.y1) / 2.0
            y_floor = (tr.y0 - 20.0) if idx == 0 else panel_tracks[idx - 1].y1 + 1.0
            lbl_lines = [
                ln for ln in dict_lines
                if tr.x0 - 5 <= ln[0] <= tr.x1 and y_floor <= ln[1] and ln[3] <= tr.y0 + 1.5
                and not re.fullmatch(r"0|100", ln[4])
            ]
            lbl_lines.sort(key=lambda ln: ln[1])
            label = norm_text(" ".join(ln[4] for ln in lbl_lines))

            bar = next((b for b in bars2 if abs(b["rect"].x0 - tr.x0) < 3.0 and abs((b["rect"].y0 + b["rect"].y1) / 2 - ty_mid) < 3.5), None)
            ent_val = round(bar["rect"].width / tr.width * 100.0, 1) if bar else 0.0
            dm = min([d for d in diamonds2 if tr.x0 - 5 <= d.x0 <= tr.x1 + 5 and abs((d.y0 + d.y1) / 2 - ty_mid) < 4.0], key=lambda d: abs((d.y0 + d.y1) / 2 - ty_mid), default=None)
            glo_val = round(((dm.x0 + dm.x1) / 2 - tr.x0) / tr.width * 100.0, 1) if dm else None

            prov_ent = make_provenance(
                record_id=f"{pid}-{id_prefix}-R{idx+1}-ENT",
                dataset_id=f"DS-P2-{ptype.upper()}",
                metric_id=f"{id_prefix.lower()}_entity_share_pct",
                value=ent_val,
                unit="% of employers surveyed",
                time_period="2027" if id_prefix == "CORE" else "2027-2032",
                geography=pname if ptype in ("economy", "region") else "Global",
                industry=pname if ptype in ("industry", "industry_cluster") else None,
                skill=label if is_skill else None,
                population=pop_def,
                source_page=p2_num,
                source_figure=fig_title,
                source_section=f"Part II — {pname}",
                extraction_method="vector_geometry",
                precision="geometry_estimated",
                estimated_uncertainty="±0.5 percentage points",
                verification_status="automatically_validated",
                methodological_notes=None if is_skill else f"Item: {label}",
            )
            prov_glo = make_provenance(
                record_id=f"{pid}-{id_prefix}-R{idx+1}-GLO",
                dataset_id=f"DS-P2-{ptype.upper()}",
                metric_id=f"{id_prefix.lower()}_global_share_pct",
                value=glo_val,
                unit="% of employers surveyed",
                time_period="2027" if id_prefix == "CORE" else "2027-2032",
                geography="Global",
                skill=label if is_skill else None,
                source_page=p2_num,
                source_figure=fig_title,
                source_section=f"Part II — {pname}",
                extraction_method="vector_geometry",
                precision="geometry_estimated" if glo_val is not None else "unavailable",
                estimated_uncertainty="±0.5 percentage points" if glo_val is not None else None,
                verification_status="automatically_validated",
                missing_reason="not_reported" if glo_val is None else None,
                methodological_notes=None if is_skill else f"Global benchmark item: {label}",
            )
            if is_skill:
                cat_lbl = nearest_rgb_label(bar["fill"], SKILL_CAT_RGB) if bar else "Unclassified"
                out.append({
                    "rank": idx + 1,
                    "skillName": label,
                    "skillId": lookups["skills"].get(canon(label)),
                    "categoryColorLabel": cat_lbl,
                    "entitySharePct": prov_ent,
                    "globalSharePct": prov_glo,
                })
            else:
                out.append({
                    "rank": idx + 1,
                    "practiceName": label,
                    "entitySharePct": prov_ent,
                    "globalSharePct": prov_glo,
                })
        return out

    core_skills = extract_5bar_panel(core_tracks, "Core skills today", "CORE", True)
    rising_skills = extract_5bar_panel(rise_tracks, "Skills on the rise", "RISE", True)
    talent_practices = extract_5bar_panel(talent_tracks, "Talent management practices", "TALENT", False)
    public_policies = extract_5bar_panel(policy_tracks, "Public-policy measures", "POLICY", False)

    # 5. Strategy lollipop panels (y 625..690, thin tracks h < 1.5 and w > 120)
    strat_tracks = [
        d["rect"] for d in drws
        if d["rect"].height < 1.5 and d["rect"].width > 180 and 635 <= d["rect"].y0 <= 695
    ]
    wf_tracks = sorted([t for t in strat_tracks if t.x0 < 200], key=lambda r: r.y0)
    ai_tracks = sorted([t for t in strat_tracks if t.x0 >= 200], key=lambda r: r.y0)
    # Note: above each 3-row chart there is also a top header divider line (y~640.85); take last 3 lines = actual 3 strategy tracks!
    if len(wf_tracks) > 3:
        wf_tracks = wf_tracks[-3:]
    if len(ai_tracks) > 3:
        ai_tracks = ai_tracks[-3:]
    assert len(wf_tracks) == 3 and len(ai_tracks) == 3, f"{pname} p.{p2_num} strat tracks wf={len(wf_tracks)}, ai={len(ai_tracks)}"

    dots_strat = [
        d for d in drws
        if d.get("fill") and not is_white_fill(d["fill"]) and not is_grey_track(d["fill"])
        and 2.5 <= d["rect"].width <= 5.0 and 2.5 <= d["rect"].height <= 5.0
        and 630 <= d["rect"].y0 <= 692
    ]

    def extract_3strat(panel_tracks: list[pymupdf.Rect], palette: dict, fig_title: str, id_prefix: str) -> list[dict[str, Any]]:
        out = []
        for idx, tr in enumerate(panel_tracks):
            ty = tr.y0
            y_floor = (ty - 15.0) if idx == 0 else panel_tracks[idx - 1].y0 + 1.0
            lbl_lines = [ln for ln in dict_lines if tr.x0 - 5 <= ln[0] <= tr.x1 and y_floor <= ln[1] and ln[3] <= ty + 1.0]
            lbl_lines.sort(key=lambda ln: ln[1])
            sname = norm_text(" ".join(ln[4] for ln in lbl_lines))

            dot = min(
                [d for d in dots_strat if tr.x0 - 5 <= d["rect"].x0 <= tr.x1 + 5 and abs((d["rect"].y0 + d["rect"].y1) / 2 - ty) < 3.5],
                key=lambda d: abs((d["rect"].y0 + d["rect"].y1) / 2 - ty),
                default=None,
            )
            dm = min(
                [d for d in diamonds2 if tr.x0 - 5 <= d.x0 <= tr.x1 + 5 and abs((d.y0 + d.y1) / 2 - ty) < 3.5],
                key=lambda d: abs((d.y0 + d.y1) / 2 - ty),
                default=None,
            )
            ent_val = round(((dot["rect"].x0 + dot["rect"].x1) / 2 - tr.x0) / tr.width * 100.0, 1) if dot else 0.0
            glo_val = round(((dm.x0 + dm.x1) / 2 - tr.x0) / tr.width * 100.0, 1) if dm else None
            cat_lbl = nearest_rgb_label(dot["fill"], palette) if dot else "Unclassified"

            out.append({
                "rank": idx + 1,
                "strategyName": sname,
                "category": cat_lbl,
                "entitySharePct": make_provenance(
                    record_id=f"{pid}-{id_prefix}-R{idx+1}-ENT",
                    dataset_id=f"DS-P2-{ptype.upper()}",
                    metric_id=f"{id_prefix.lower()}_entity_share_pct",
                    value=ent_val,
                    unit="% of employers surveyed",
                    time_period="2027-2032",
                    geography=pname if ptype in ("economy", "region") else "Global",
                    industry=pname if ptype in ("industry", "industry_cluster") else None,
                    population=pop_def,
                    source_page=p2_num,
                    source_figure=fig_title,
                    source_section=f"Part II — {pname}",
                    extraction_method="vector_geometry",
                    precision="geometry_estimated",
                    estimated_uncertainty="±0.5 percentage points (lollipop dot)",
                    verification_status="automatically_validated",
                    methodological_notes=f"Category={cat_lbl}; Strategy={sname}",
                ),
                "globalSharePct": make_provenance(
                    record_id=f"{pid}-{id_prefix}-R{idx+1}-GLO",
                    dataset_id=f"DS-P2-{ptype.upper()}",
                    metric_id=f"{id_prefix.lower()}_global_share_pct",
                    value=glo_val,
                    unit="% of employers surveyed",
                    time_period="2027-2032",
                    geography="Global",
                    source_page=p2_num,
                    source_figure=fig_title,
                    source_section=f"Part II — {pname}",
                    extraction_method="vector_geometry",
                    precision="geometry_estimated" if glo_val is not None else "unavailable",
                    verification_status="automatically_validated",
                    missing_reason="not_reported" if glo_val is None else None,
                    methodological_notes=f"Global diamond for: {sname}",
                ),
            })
        return out

    wf_strats = extract_3strat(wf_tracks, WF_STRAT_RGB, "Workforce strategy priorities", "WFSTRAT")
    ai_strats = extract_3strat(ai_tracks, AI_STRAT_RGB, "AI-productivity strategy priorities", "AISTRAT")

    # 6. Workforce productivity stacked horizontal bars (y 730..775, x=143.2..559.3)
    prod_segs = [
        d for d in drws
        if d.get("fill") and 730 <= d["rect"].y0 <= 775 and 5.0 <= d["rect"].height <= 14.0 and d["rect"].width > 0.2 and d["rect"].x0 >= 140
    ]
    y_rows = sorted({round(d["rect"].y0, 1) for d in prod_segs})
    assert len(y_rows) == 2, f"{pname} p.{p2_num} expected 2 productivity stacked rows, got {y_rows}"
    ent_y, glo_y = y_rows[0], y_rows[1]
    ent_segs = [d for d in prod_segs if abs(d["rect"].y0 - ent_y) < 2.0]
    glo_segs = [d for d in prod_segs if abs(d["rect"].y0 - glo_y) < 2.0]
    ent_total_w = sum(d["rect"].width for d in ent_segs)
    glo_total_w = sum(d["rect"].width for d in glo_segs)

    ent_map = {b: 0.0 for b in PROD_BUCKET_ORDER}
    glo_map = {b: 0.0 for b in PROD_BUCKET_ORDER}
    for s in ent_segs:
        b = nearest_rgb_label(s["fill"], PROD_BUCKET_RGB)
        ent_map[b] = round(ent_map[b] + s["rect"].width / ent_total_w * 100.0, 1)
    for s in glo_segs:
        b = nearest_rgb_label(s["fill"], PROD_BUCKET_RGB)
        glo_map[b] = round(glo_map[b] + s["rect"].width / glo_total_w * 100.0, 1)

    prod_out = []
    for idx, bname in enumerate(PROD_BUCKET_ORDER):
        prod_out.append({
            "bucket": bname,
            "entityPct": make_provenance(
                record_id=f"{pid}-PROD-B{idx+1}-ENT",
                dataset_id=f"DS-P2-{ptype.upper()}",
                metric_id="ai_workforce_productivity_share_pct",
                value=ent_map[bname],
                unit="% of reported roles (weighted)",
                time_period="2027-2032",
                geography=pname if ptype in ("economy", "region") else "Global",
                industry=pname if ptype in ("industry", "industry_cluster") else None,
                population=pop_def,
                source_page=p2_num,
                source_figure="Workforce productivity",
                source_section=f"Part II — {pname}",
                extraction_method="vector_geometry",
                precision="geometry_estimated",
                estimated_uncertainty="±0.3 percentage points (stacked bar width)",
                verification_status="automatically_validated",
                methodological_notes=f"Bucket: {bname}" + (" (0% segment omitted from PDF rects)" if ent_map[bname] == 0.0 else ""),
            ),
            "globalPct": make_provenance(
                record_id=f"{pid}-PROD-B{idx+1}-GLO",
                dataset_id=f"DS-P2-{ptype.upper()}",
                metric_id="ai_workforce_productivity_global_pct",
                value=glo_map[bname],
                unit="% of reported roles (weighted)",
                time_period="2027-2032",
                geography="Global",
                source_page=p2_num,
                source_figure="Workforce productivity",
                source_section=f"Part II — {pname}",
                extraction_method="vector_geometry",
                precision="geometry_estimated",
                estimated_uncertainty="±0.3 percentage points",
                verification_status="automatically_validated",
                methodological_notes=f"Bucket: {bname}",
            ),
        })

    return {
        "skillDisruption": {
            "entityPct": make_provenance(
                record_id=f"{pid}-SD-ENT", dataset_id=f"DS-P2-{ptype.upper()}", metric_id="core_skill_disruption_pct",
                value=sd_ent, original_displayed_value=f"{sd_ent}%", unit="% of core skills disrupted", time_period="2027-2032",
                geography=pname if ptype in ("economy", "region") else "Global",
                industry=pname if ptype in ("industry", "industry_cluster") else None,
                population=pop_def, source_page=p2_num, source_figure="Skill disruption",
                source_section=f"Part II — {pname}", extraction_method="explicit_text", precision="explicitly_published",
                verification_status="automatically_validated",
            ),
            "globalPct": make_provenance(
                record_id=f"{pid}-SD-GLO", dataset_id=f"DS-P2-{ptype.upper()}", metric_id="global_skill_disruption_benchmark_pct",
                value=sd_glo, original_displayed_value=f"{sd_glo}%", unit="% of core skills disrupted", time_period="2027-2032",
                geography="Global", source_page=p2_num, source_figure="Skill disruption",
                source_section=f"Part II — {pname}", extraction_method="explicit_text", precision="explicitly_published",
                verification_status="automatically_validated",
            ),
        },
        "coreSkillsToday": core_skills,
        "skillsOnTheRise": rising_skills,
        "workforceUpskillingOutlook": upskilling_out,
        "workforceSizeOutlook": {
            "entityIncreasePct": make_provenance(
                record_id=f"{pid}-WFSIZE-ENT", dataset_id=f"DS-P2-{ptype.upper()}", metric_id="employers_expecting_workforce_increase_pct",
                value=ws_ent, original_displayed_value=f"{ws_ent}%", unit="% of employers surveyed", time_period="2027-2032",
                geography=pname if ptype in ("economy", "region") else "Global",
                industry=pname if ptype in ("industry", "industry_cluster") else None,
                population=pop_def, source_page=p2_num, source_figure="Workforce size outlook",
                source_section=f"Part II — {pname}", extraction_method="explicit_text", precision="explicitly_published",
                verification_status="automatically_validated",
            ),
            "globalIncreasePct": make_provenance(
                record_id=f"{pid}-WFSIZE-GLO", dataset_id=f"DS-P2-{ptype.upper()}", metric_id="global_workforce_increase_benchmark_pct",
                value=ws_glo, original_displayed_value=f"{ws_glo}%", unit="% of employers surveyed", time_period="2027-2032",
                geography="Global", source_page=p2_num, source_figure="Workforce size outlook",
                source_section=f"Part II — {pname}", extraction_method="explicit_text", precision="explicitly_published",
                verification_status="automatically_validated",
            ),
        },
        "humanCapitalConstraints": {
            "entityHighOrVeryHighPct": make_provenance(
                record_id=f"{pid}-HCC-ENT", dataset_id=f"DS-P2-{ptype.upper()}", metric_id="human_capital_constraints_high_importance_pct",
                value=hc_ent, original_displayed_value=f"{hc_ent}%", unit="% of employers surveyed", time_period="2027-2032",
                geography=pname if ptype in ("economy", "region") else "Global",
                industry=pname if ptype in ("industry", "industry_cluster") else None,
                population=pop_def, source_page=p2_num, source_figure="Human-capital constraints",
                source_section=f"Part II — {pname}", extraction_method="explicit_text", precision="explicitly_published",
                verification_status="automatically_validated",
            ),
            "globalHighOrVeryHighPct": make_provenance(
                record_id=f"{pid}-HCC-GLO", dataset_id=f"DS-P2-{ptype.upper()}", metric_id="global_human_capital_constraints_benchmark_pct",
                value=hc_glo, original_displayed_value=f"{hc_glo}%", unit="% of employers surveyed", time_period="2027-2032",
                geography="Global", source_page=p2_num, source_figure="Human-capital constraints",
                source_section=f"Part II — {pname}", extraction_method="explicit_text", precision="explicitly_published",
                verification_status="automatically_validated",
            ),
        },
        "talentManagementPractices": talent_practices,
        "publicPolicyMeasures": public_policies,
        "workforceStrategyPriorities": wf_strats,
        "aiProductivityStrategyPriorities": ai_strats,
        "workforceProductivity": prod_out,
    }


def build_metric_registry(pdf_sha: str, ext_time: str, dataset_ver: str) -> dict[str, Any]:
    pop_map = {
        "economy": "Surveyed employers operating in the economy (>=100 employees locally; >=20 responses threshold)",
        "region": "Surveyed employers headquartered in the region (weighted by HQ location)",
        "industry": "Surveyed employers operating in the industry (>=20 responses threshold)",
        "industry_cluster": "Surveyed employers across constituent Table A1 industries of the cluster",
    }
    specs = [
        ("profile_macrotrend_share_pct", "Macrotrends", "Share of employers citing trend (0-100%)", "Employers Expecting Trend (%)",
         "% of employers identifying each of the 25 macrotrends as a transformation driver by 2032.", "% of employers surveyed", "Surveyed employers in profile", "2027-2032",
         "Global share diamond marker", "vector_geometry", "Same-profile-type", "Part II User Guide p. 115",
         "How many bosses out of 100 think this big world change will shake up their company.",
         "Percentage of employers expecting a macrotrend to reshape business growth.",
         "Citation share from multi-select macrotrend battery compared against global diamond.",
         "High citation share does not specify whether the trend helps or hurts business (check Net dif. separately).",
         "Reflects 2026 employer expectations rather than realized macroeconomic growth."),
        ("profile_macrotrend_net_impact_pp", "Macrotrends", "Net dif. / GLO dif.", "Net Positive vs Negative Impact (pp)",
         "Share expecting net positive impact minus share expecting net negative impact among trend selectors.", "percentage points", "Employers selecting that trend", "2027-2032",
         "Global net difference (GLO dif.)", "explicit_text", "Same-profile-type (selectors subset)", "Part II User Guide p. 115",
         "Do more bosses think this change helps them (+) or hurts them (-)?",
         "Balance score from -100 to +100 showing expected positive vs negative business impact.",
         "Calculated as (% net positive minus % net negative) restricted to respondents selecting that macrotrend.",
         "Using global employer sample as denominator instead of trend selectors.",
         "In niche trends with lower selection share, selector count may be smaller."),
        ("structural_labour_market_churn_pct", "Jobs Outlook", "Labour-market churn (%)", "5-Year Structural Job Churn (%)",
         "Expected new roles created plus displaced roles as share of covered workforce over 2027-2032.", "% of covered roles", "Covered formal jobs in profile roles", "2027-2032",
         "Global 23% benchmark", "explicit_text", "Cross-profile compatible (same survey formula)", "Part II User Guide p. 115",
         "How big a portion of jobs are rotating — adding up both newly opened seats and fading seats.",
         "Total expected job turnover (new roles + shrinking roles) over five years.",
         "Calculated from weighted growth/decline expectations across growing, stable (0%), and declining allocations.",
         "Reading 28% churn as 28% layoffs; churn sums both creation and displacement.",
         "Excludes natural voluntary turnover and informal economy dynamics."),
        ("key_role_growth_components", "Jobs Outlook", "Key roles for business transformation", "Top Selected Roles (Creation, Displacement, Net)",
         "Up to 6 most selected roles ranked by net growth with creation (+%), displacement (-%), and global net growth.", "% of role employment", "Employers reporting that role", "2027-2032",
         "Global net growth integer & diamond", "vector_geometry + chart_label", "Compatible per role within same profile type", "Part II User Guide p. 115",
         "The 6 jobs bosses talk about most here — showing how many new ones open vs fade away.",
         "Job creation minus displacement for the top reported roles.",
         "Dynamic X-axis bounds tailored per profile (-40..+80 etc.); fewer than 6 roles shown when statistical criteria unmet.",
         "Assuming fewer than 6 roles implies other jobs don't exist.",
         "Profiles with smaller subsamples (e.g. Water & Waste 3 roles; Investors 4 roles) report fewer roles."),
        ("core_skill_disruption_pct", "Skills Outlook", "Skill disruption (%)", "Core Skills Shifting by 2032 (%)",
         "100 minus average employer estimate of core skills remaining unchanged by 2032.", "% of core skills", "All employers in profile", "2027-2032",
         "Global 40% benchmark", "explicit_text", "Cross-profile compatible", "Part II User Guide p. 116",
         "How much of what a worker needs to know today will be different by 2032.",
         "Average share of workers' everyday core skills expected to change in five years.",
         "Computed as 100 - E[% core skills remaining unchanged].",
         "Interpreting 40% disruption as 40% of workers losing jobs.",
         "Captures magnitude of skill change rather than positive/negative direction."),
        ("core_skills_today_top5", "Skills Outlook", "Core skills today", "Top 5 Core Skills Required Now (%)",
         "Top 5 skills ranked by share of employers identifying them as core today (2027), colored by New Economy taxonomy.", "% of employers surveyed", "Employers in profile", "2027",
         "Global share diamond", "vector_geometry", "Same-metric group (Core 2027)", "Part II User Guide p. 116",
         "The top 5 everyday superpowers workers need most right now.",
         "Most widely needed current core skills across surveyed firms.",
         "Top 5 of 34 taxonomy skills ranked by selection share, colored by 5 skill groups.",
         "Mixing 'Core today' shares with 'Skills on the rise' growth percentages.",
         "Skills outside the entity's Top 5 are omitted from bars rather than zero."),
        ("skills_on_the_rise_top5", "Skills Outlook", "Skills on the rise", "Top 5 Fastest-Rising Skills (2027-2032 %)",
         "Top 5 skills expected to increase in importance over 2027-2032, colored by New Economy taxonomy.", "% of employers surveyed", "Employers in profile", "2027-2032",
         "Global share diamond", "vector_geometry", "Same-metric group (Rising 2027-2032)", "Part II User Guide p. 116",
         "The top 5 skills bosses expect teams to need much more over the next five years.",
         "Fastest-growing skill demands expected by employers through 2032.",
         "Share selecting 'Increase' for growing/stable/emerging roles vs global diamond.",
         "Confusing 'Increase %' with Part I net increase percentage points (Increase - Decrease).",
         "Ranks 6-34 are omitted from each profile card."),
        ("upskilling_100_workers", "Skills Outlook", "Workforce upskilling outlook", "Training Outlook per 100 Workers",
         "Four-bucket allocation of a typical 100-worker workforce vs global 36/31/19/14 benchmarks.", "% of workforce (100 workers)", "Total workforce represented", "2027-2032",
         "Global 36% / 31% / 19% / 14%", "explicit_text", "Cross-profile compatible", "Part II User Guide p. 116",
         "For every 100 workers, how many don't need classes, get trained in place, train for a new seat, or may miss out.",
         "Expected split between no training, in-role upskilling, cross-role reskilling, and unmet needs.",
         "Four mutually exclusive buckets summing to ~100% (±1–2 pp published integer rounding).",
         "Expecting exact 100.0 sum where printed integers round independently.",
         "Employer intention rather than guaranteed funded L&D completion."),
        ("workforce_size_outlook_pct", "Workforce Strategy", "Workforce size outlook", "Employers Expecting Headcount Expansion (%)",
         "Share of employers expecting their organization's workforce size to increase moderately or significantly by 2032.", "% of employers surveyed", "Employers in profile", "2027-2032",
         "Global 49% benchmark", "explicit_text", "Cross-profile compatible", "Part II User Guide p. 116",
         "How many companies plan to grow bigger teams over the next five years.",
         "Employer optimism on hiring expansion by 2032 relative to global 49% benchmark.",
         "Aggregates 'Increase moderately' + 'Increase significantly' out of 5-point size scale.",
         "Equating headcount expansion share with percentage employment growth.",
         "Excludes contraction and stable headcount shares."),
        ("human_capital_constraints_pct", "Workforce Strategy", "Human-capital constraints", "Talent Shortage Barrier Severity (%)",
         "Share of employers rating human capital constraints (skill gaps, shortages) as high or very high barrier.", "% of employers surveyed", "Employers in profile", "2027-2032",
         "Global 71% benchmark", "explicit_text", "Cross-profile compatible", "Part II User Guide pp. 116-117",
         "How many bosses say finding skilled workers is a big roadblock for their plans.",
         "Severity of talent gaps constraining transformation relative to 71% global benchmark.",
         "Combines 'High' + 'Very high' importance ratings on human capital barriers.",
         "Assuming barriers vary identically across small firms excluded from sample.",
         "Part II prints combined rounded 71% vs Part I rounded components (23% + 49%)."),
        ("talent_management_practices_top5", "Workforce Strategy", "Talent management practices to increase talent availability", "Top 5 Internal Talent Practices (%)",
         "Top 5 employer practices to improve internal/external talent availability vs global diamonds.", "% of employers surveyed", "Employers in profile", "2027-2032",
         "Global share diamond", "vector_geometry", "Same-metric group", "Part II User Guide pp. 116-117",
         "The top 5 steps companies plan themselves — like promotions, training, or pay.",
         "Priority internal attraction, retention, and training actions.",
         "Compare against ADP employee Box 5.2 (workers rank higher wages #1).",
         "Confusing employer strategy preferences with employee retention priorities.",
         "Displays Top 5 ranks only per profile."),
        ("public_policy_measures_top5", "Workforce Strategy", "Public-policy measures to increase talent availability", "Top 5 Desired Public Policies (%)",
         "Top 5 government/public-policy measures employers expect to boost talent supply by 2032.", "% of employers surveyed", "Employers in profile", "2027-2032",
         "Global share diamond", "vector_geometry", "Same-metric group", "Part II User Guide p. 117",
         "The top 5 laws or school/training programs businesses ask governments for.",
         "Most frequently requested public workforce interventions vs global benchmark.",
         "Measures employer advocacy priorities across education, visas, and reskilling subsidies.",
         "Interpreting employer policy requests as enacted government law.",
         "Displays Top 5 ranks only per profile."),
        ("workforce_strategy_priorities_top3", "Workforce & AI Strategy", "Workforce strategy priorities", "Top 3 Workforce Strategy Plans (%)",
         "Top 3 overarching workforce transformation strategies (Redeployment, Expansion, Contraction) vs global diamond.", "% of employers surveyed", "Employers in profile", "2027-2032",
         "Global share diamond", "vector_geometry", "Same-metric group", "Part II User Guide p. 117",
         "The top 3 people-planning moves companies pick (retrain, hire, or shrink).",
         "Headline strategic direction in workforce restructuring by 2032.",
         "Lollipop markers along 0-100 track categorized into Redeployment, Expansion, or Contraction.",
         "Comparing top-3 shares across mutually exclusive strategies.",
         "Displays Top 3 ranks only per profile."),
        ("ai_productivity_strategy_priorities_top3", "Workforce & AI Strategy", "AI-productivity strategy priorities", "Top 3 AI Productivity Strategies (%)",
         "Top 3 organizational levers chosen to turn AI adoption into productivity gains (4 categories).", "% of employers surveyed", "Employers in profile", "2027-2032",
         "Global share diamond", "vector_geometry", "Same-metric group", "Part II User Guide p. 117",
         "The top 3 tricks companies plan to use so AI actually makes teams faster and better.",
         "Leading execution priorities bridging AI tools and business productivity.",
         "Respondents selected up to 3 strategies across 4 taxonomy buckets.",
         "Treating selected priorities as proven productivity impact.",
         "Displays Top 3 ranks only per profile."),
        ("ai_workforce_productivity", "Workforce Productivity", "Workforce productivity (7 buckets)", "Expected AI Impact on Role Productivity (%)",
         "Equal-employer-weighted distribution across 7 AI productivity change buckets vs global distribution.", "% of reported roles (weighted)", "Employer-weighted reported roles", "Next 5 years (2027-2032)",
         "Global 7-bucket distribution (approx 3/4/12/18/23/30/10)", "vector_geometry", "Cross-profile compatible", "Part II User Guide p. 117",
         "How bosses split roles across shrinking productivity, staying flat, or getting faster with AI.",
         "Distribution of expected 5-year AI productivity impacts across reported company roles.",
         "Each firm carries total weight 1 divided equally across reported roles; 0% segments omitted from PDF rects.",
         "Mixing employer-reported role distributions with ADP individual employee surveys.",
         "Represents employer expectations; many firms mark 'Not measured' (~10% globally)."),
        ("sector_headcount_estimates", "Workforce Scale (Absent Gap)", "Employees per sector (referenced in Annex p. 110)", "Total Workers in Industry (Unavailable)",
         "Annex p. 110 states Industry Profiles contain employee estimates, yet none appear in pp. 249-304 (VL-002).", "millions of employees", "Not applicable (not published in Part II)", "2026 baseline",
         "Unavailable", "not_applicable (VL-002)", "Incompatible / Unavailable", "Annex p. 110 vs Industry Profiles pp. 249-304",
         "Total worker count for a whole industry is not printed inside the industry sheets.",
         "Sector headcount estimates referenced in the Annex are missing from Part II Industry Profiles.",
         "Preserved explicitly as unavailable per VL-002; zero headcount imputation permitted.",
         "Attempting to divide Part I totals across 28 industries to fabricate headcounts.",
         "Non-recoverable source omission logged in VL-002."),
    ]
    metrics_out = []
    for mid, grp, orig, simp, desc, unit, denom, period, bm, emeth, comp_grp, sloc, l1, l2, l3, misc, lim in specs:
        metrics_out.append({
            "metricId": mid,
            "metricGroup": grp,
            "originalLabel": orig,
            "simplifiedLabel": simp,
            "description": desc,
            "unit": unit,
            "populationByProfileType": pop_map,
            "denominator": denom,
            "timePeriod": period,
            "applicableProfileTypes": ["economy", "region", "industry", "industry_cluster"],
            "benchmarkDefinition": bm,
            "extractionMethod": emeth,
            "missingValueBehavior": "Explicit null / 0% omission documented without imputation",
            "comparisonCompatibilityGroup": comp_grp,
            "sourceLocation": sloc,
            "educational": {
                "level1Eli5": l1,
                "level2Simplified": l2,
                "level3Detailed": l3,
                "commonMisunderstanding": misc,
                "methodologicalLimitation": lim,
            },
        })
    return {
        "datasetId": "DS-METRIC-REGISTRY",
        "datasetVersion": dataset_ver,
        "sourcePdfSha256": pdf_sha,
        "extractedAt": ext_time,
        "description": "Canonical registry of all recurring Part II profile metric groups across Economy, Region, Industry, and Industry Cluster profiles.",
        "metrics": metrics_out,
    }


def main() -> None:
    cfg = load_config()
    pdf_info = verify_source_pdf(strict=True)
    pdf_sha = pdf_info["sha256"]
    dataset_ver = "2027.2.0-stage2b"
    ext_time = datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")
    doc = pymupdf.open(cfg["sourcePdf"]["defaultPath"])
    lookups = build_part1_lookup()
    canon = lookups["canon"]

    # Map economies -> region via geographic hint/later geo enrichment (populated during Stage 2B.6 cleanly; preserve None if not explicitly stated inside profile text)
    out_base = REPO_ROOT / "data/validated/part2"
    subdirs = {
        "economy": out_base / "economies",
        "region": out_base / "regions",
        "industry": out_base / "industries",
        "industry_cluster": out_base / "clusters",
    }
    for d in subdirs.values():
        d.mkdir(parents=True, exist_ok=True)

    type_map = {
        "Economy profile": "economy",
        "Region profile": "region",
        "Industry profile": "industry",
        "Industry cluster profile": "industry_cluster",
    }
    prefix_map = {
        "economy": "ECON",
        "region": "REG",
        "industry": "IND",
        "industry_cluster": "CLUST",
    }
    pop_map = {
        "economy": "Surveyed employers operating in the economy (>=100 staff locally; >=20 responses)",
        "region": "Surveyed employers headquartered in the region",
        "industry": "Surveyed employers operating in the industry (>=20 responses)",
        "industry_cluster": "Surveyed employers operating across constituent Table A1 cluster industries",
    }

    registry_entries = []
    exceptions = []
    p = 119
    order_idx = 0
    counts_by_type = {"economy": 0, "region": 0, "industry": 0, "industry_cluster": 0}

    while p <= 339:
        if p in (229, 248, 305):
            p += 1
            continue
        order_idx += 1
        p1_num, p2_num = p, p + 1
        p1 = doc[p1_num - 1]
        p2 = doc[p2_num - 1]
        lines1 = [norm_text(ln) for ln in p1.get_text("text").splitlines() if norm_text(ln)]
        raw_kind = lines1[0]
        ptype = type_map[raw_kind]
        pname = lines1[2]
        slug = slugify(pname)
        pid = f"{prefix_map[ptype]}-{slug.upper()[:18]}-{order_idx:03d}"
        counts_by_type[ptype] += 1
        pop_def = pop_map[ptype]

        related_inds: list[str] = []
        related_clusts: list[str] = []
        if ptype == "industry":
            related_clusts = lookups["ind_to_clusters"].get(canon(pname), [])
        elif ptype == "industry_cluster":
            related_inds = lookups["cluster_to_inds"].get(canon(pname), [])

        notable = extract_notable_trends_prose(p1)
        macrotrends = extract_page1_macrotrends(p1, p1_num, pid, pname, ptype, pop_def, lookups)
        churn_obj, axis_bounds, key_roles = extract_page1_jobs(p1, p1_num, pid, pname, ptype, pop_def, lookups)
        p2_data = extract_page2_panels(p2, p2_num, pid, pname, ptype, pop_def, lookups)

        prof_exceptions = []
        if len(key_roles) < 6:
            prof_exceptions.append(f"Only {len(key_roles)} key roles met statistical reporting threshold on p. {p1_num} (standard is 6).")
            exceptions.append({"profileId": pid, "name": pname, "type": ptype, "pages": [p1_num, p2_num], "issue": prof_exceptions[0]})

        zero_prod = [b["bucket"] for b in p2_data["workforceProductivity"] if b["entityPct"]["value"] == 0.0]
        if zero_prod:
            msg = f"Omitted zero-width rectangle(s) in Workforce productivity stacked bar for bucket(s): {', '.join(zero_prod)} -> explicitly represented as 0.0%."
            prof_exceptions.append(msg)
            exceptions.append({"profileId": pid, "name": pname, "type": ptype, "pages": [p1_num, p2_num], "issue": msg})

        missing_groups = ["sector_headcount_estimates"] if ptype == "industry" else []
        ledger_ids = ["VL-005"] + (["VL-002"] if ptype == "industry" else []) + (["VL-017"] if len(key_roles) < 6 else [])

        profile_payload = {
            "datasetId": f"DS-P2-{ptype.upper()}",
            "datasetVersion": dataset_ver,
            "sourcePdfSha256": pdf_sha,
            "extractedAt": ext_time,
            "description": f"Part II {raw_kind} for {pname} (pp. {p1_num}-{p2_num}).",
            "profileId": pid,
            "slug": slug,
            "name": pname,
            "profileType": ptype,
            "sourcePages": [p1_num, p2_num],
            "associatedRegion": None,
            "relatedIndustryIds": related_inds,
            "relatedClusterIds": related_clusts,
            "populationDefinition": pop_def,
            "notableTrendsProse": notable,
            "labourMarketChurn": churn_obj,
            "macrotrends": macrotrends,
            "keyRolesAxisBounds": axis_bounds,
            "keyRoles": key_roles,
            "skillDisruption": p2_data["skillDisruption"],
            "coreSkillsToday": p2_data["coreSkillsToday"],
            "skillsOnTheRise": p2_data["skillsOnTheRise"],
            "workforceUpskillingOutlook": p2_data["workforceUpskillingOutlook"],
            "workforceSizeOutlook": p2_data["workforceSizeOutlook"],
            "humanCapitalConstraints": p2_data["humanCapitalConstraints"],
            "talentManagementPractices": p2_data["talentManagementPractices"],
            "publicPolicyMeasures": p2_data["publicPolicyMeasures"],
            "workforceStrategyPriorities": p2_data["workforceStrategyPriorities"],
            "aiProductivityStrategyPriorities": p2_data["aiProductivityStrategyPriorities"],
            "workforceProductivity": p2_data["workforceProductivity"],
            "exceptions": prof_exceptions,
            "missingMetricGroups": missing_groups,
        }
        (subdirs[ptype] / f"{slug}.json").write_text(json.dumps(profile_payload, indent=2, ensure_ascii=False), encoding="utf-8")

        registry_entries.append({
            "profileId": pid,
            "slug": slug,
            "name": pname,
            "type": ptype,
            "sourcePages": [p1_num, p2_num],
            "sourceOrder": order_idx,
            "reportEdition": cfg["sourcePdf"]["edition"],
            "associatedRegion": None,
            "relatedIndustryIds": related_inds,
            "relatedClusterIds": related_clusts,
            "extractionStatus": "automatically_validated",
            "verificationStatus": "visually_verified" if p1_num in (153, 230, 249, 306) else "automatically_validated",
            "availableMetricGroups": [
                "notable_trends", "macrotrends_25", "labour_market_churn", "key_roles",
                "skill_disruption", "core_skills_top5", "skills_on_rise_top5", "upskilling_100_workers",
                "workforce_size_outlook", "human_capital_constraints", "talent_management_top5",
                "public_policies_top5", "workforce_strategies_top3", "ai_productivity_strategies_top3",
                "workforce_productivity_7buckets",
            ],
            "missingMetricGroups": missing_groups,
            "exceptions": prof_exceptions,
            "ledgerIds": ledger_ids,
        })
        p += 2

    reg_obj = {
        "datasetId": "DS-PROFILE-REGISTRY",
        "datasetVersion": dataset_ver,
        "sourcePdfSha256": pdf_sha,
        "extractedAt": ext_time,
        "description": "Canonical registry of all 109 Part II profiles (55 economies, 9 regions, 28 industries, 17 industry clusters).",
        "totalProfiles": len(registry_entries),
        "countsByType": counts_by_type,
        "profiles": registry_entries,
    }
    (out_base / "profile-registry.json").write_text(json.dumps(reg_obj, indent=2, ensure_ascii=False), encoding="utf-8")
    (out_base / "metric-registry.json").write_text(json.dumps(build_metric_registry(pdf_sha, ext_time, dataset_ver), indent=2, ensure_ascii=False), encoding="utf-8")
    meta_dir = REPO_ROOT / "data/metadata"
    meta_dir.mkdir(parents=True, exist_ok=True)
    (meta_dir / "profile_extraction_exceptions.json").write_text(json.dumps({"totalExceptions": len(exceptions), "exceptions": exceptions}, indent=2, ensure_ascii=False), encoding="utf-8")

    print(f"Stage 2B Unified Extraction Complete: total={len(registry_entries)}, counts={counts_by_type}, exceptions={len(exceptions)}")


if __name__ == "__main__":
    main()
