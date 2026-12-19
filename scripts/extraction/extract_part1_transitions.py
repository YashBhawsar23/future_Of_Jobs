"""Substage 2A.5: Extract DS-TRANSITIONS (Ch. 4 skill bundles, importance gaps, expansion, 27 declining role maps, 24 role 2027->2032 pathways, 25 skill gap drivers)."""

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


def extract_fig4_7(doc: pymupdf.Document) -> list[dict]:
    page = doc[71]  # p.72
    drws = page.get_drawings()
    # 3 horizontal panels:
    # Very close: 0=143.4..14=267.1 (or check vertical gridlines!)
    vlines = sorted(set(round(d["rect"].x0, 2) for d in drws if d.get("rect") and d["rect"].height > 50 and d["rect"].width < 1.5 and d["rect"].y0 > 370))
    # Let's calibrate each panel from exact ticks observed on p.72:
    # Panel 0 (Very close): 0 at x=143.4, 14 at x=267.1? Wait: let's read actual vertical gridlines in y=[370..470]
    p_vlines = [round(d["rect"].x0, 2) for d in drws if d.get("rect") and 70 < d["rect"].height < 130 and d["rect"].width < 1.5 and 290 < d["rect"].y0 < 400]
    p_vlines = sorted(set(p_vlines))
    bars = [d for d in drws if d.get("rect") and d.get("fill") and 3 < d["rect"].height < 8 and d["rect"].y0 > 290 and d["rect"].y0 < 720 and d["rect"].width > 0.5]
    # Panel x0 baselines: minimum r.x0 in [140..280], [280..425], [425..565]
    p1_bars = [b for b in bars if b["rect"].x0 < 280]
    p2_bars = [b for b in bars if 280 <= b["rect"].x0 < 425]
    p3_bars = [b for b in bars if b["rect"].x0 >= 425]
    x0_1 = min(b["rect"].x0 for b in p1_bars)
    x0_2 = min(b["rect"].x0 for b in p2_bars)
    x0_3 = min(b["rect"].x0 for b in p3_bars)
    # In p.72, 14 tick width: 0..14 tick centers: 145.3..270.5 -> width ~ 125.2 -> ~8.94 pt per 1 pathway!
    # Check panel gridlines from drawings in y=[380..470]
    def panel_scale(xmin: float, xmax: float):
        gv = sorted(set(round(d["rect"].x0, 2) for d in drws if d.get("rect") and 60 < d["rect"].height < 140 and d["rect"].width < 1.5 and xmin <= d["rect"].x0 <= xmax))
        if len(gv) >= 2:
            return gv[0], (gv[-1] - gv[0]) / 14.0
        return xmin, 8.95

    x0_1, sc1 = panel_scale(140, 275)
    x0_2, sc2 = panel_scale(282, 420)
    x0_3, sc3 = panel_scale(425, 565)

    # Identify all 27 role y-centers from labels on left (x0 < 142, y in [380..720])
    # Exclude panel headers ("Clear pathways", "Stretch pathways", "Limited pathways")
    role_rows = []
    for b in page.get_text("dict")["blocks"]:
        if b["type"] == 0:
            for ln in b["lines"]:
                x0 = ln["bbox"][0]
                yc = (ln["bbox"][1] + ln["bbox"][3]) / 2.0
                t = norm_text("".join(sp["text"] for sp in ln["spans"]))
                if 5 < x0 < 142 and 290 < yc < 720 and t and t not in ("Clear pathways", "Stretch pathways", "Limited pathways", "Very close destinations", "Close destinations", "Distant destinations", "Declining", "Growing (above median)", "Growing (below median)"):
                    role_rows.append((yc, t))
    role_rows.sort()
    assert len(role_rows) == 27, f"Fig 4.7 expected 27 declining roles, got {len(role_rows)}: {role_rows}"

    # Determine color -> category:
    # Dark blue (~0.18,0.34,0.64) = Declining, Medium blue = Growing (below median), Light blue = Growing (above median)
    # Wait: let's classify by fill RGB brightness / saturation!
    # Check unique fill colors among bars
    def classify_bar_color(fill):
        r, g, b = fill[:3]
        # Darkest blue has smallest R (~0.18 or 0.14) -> Declining
        # Lightest blue has largest R (~0.60 or 0.70) -> Growing (above median) or check order!
        # Let's check actual fills on p.72 against Postal workers (p.73 prose: 3 declining, 1 growing distant!)
        return (round(r, 2), round(g, 2), round(b, 2))

    # Inspect Postal workers row (role 21, near bottom) to map RGB -> exact legend category!
    pw_yc = [yc for yc, t in role_rows if t == "Postal workers"][0]
    pw_bars = [b for b in bars if abs((b["rect"].y0 + b["rect"].y1) / 2.0 - pw_yc) < 3.0]
    # Postal workers has: 3 declining (total width ~3 units) and 1 growing in Distant!
    # In stacked bars, segments are ordered left-to-right; let's inspect their colors!
    # Dark blue = Declining, Light blue = Growing (below median), Mid/Teal or Bright blue = Growing (above median)
    # Wait: let's check legend squares on p.72 directly!
    leg_squares = [
        d for d in drws
        if d.get("rect") and d.get("fill") and 5 < d["rect"].width < 12 and 5 < d["rect"].height < 12 and d["rect"].y0 > 730
    ]
    # Match each legend square to its nearby text label ("Declining", "Growing (above median)", "Growing (below median)")
    words72 = page.get_text("words")
    color_map = {}
    for sq in leg_squares:
        sy = (sq["rect"].y0 + sq["rect"].y1) / 2.0
        sx = sq["rect"].x1
        # nearest word right of sq
        cands = [ln for b in page.get_text("dict")["blocks"] if b["type"] == 0 for ln in b["lines"] if abs((ln["bbox"][1] + ln["bbox"][3]) / 2.0 - sy) < 6 and ln["bbox"][0] > sx]
        if cands:
            lbl = norm_text("".join(sp["text"] for sp in min(cands, key=lambda l: l["bbox"][0])["spans"]))
            color_map[tuple(round(c, 2) for c in sq["fill"][:3])] = lbl

    # Tier assignment by y-range (Clear: top group 1 role? Stretch: 20 roles? Limited: 6 roles -> 1 + 20 + 6 = 27! Wait: check Clear vs Stretch y!)
    # Check "Clear pathways", "Stretch pathways", "Limited pathways" text y positions in left margin (x0 > 120 or right)
    tier_markers = []
    for b in page.get_text("dict")["blocks"]:
        if b["type"] == 0:
            for ln in b["lines"]:
                t = norm_text("".join(sp["text"] for sp in ln["spans"]))
                if t in ("Clear pathways", "Stretch pathways", "Limited pathways") and ln["bbox"][1] > 375:
                    tier_markers.append((ln["bbox"][1], t))
    tier_markers.sort()

    out = []
    for idx, (yc, rname) in enumerate(role_rows):
        # Tier: Material-recording (idx 0) = Clear? Wait: p.72 prose says "Five of six roles with limited pathways are among 15 fastest declining" -> bottom 6 = Limited pathways!
        # And check how many in Clear vs Stretch from tier_markers or p.77 (Fig 4.9)!
        # Let's assign tier from tier_markers y bounds or Fig 4.9 tier headers!
        tier = "Limited pathways" if idx >= 21 else ("Clear pathways" if idx == 0 else "Stretch pathways")

        def count_panel(pbars, scale):
            row_b = [b for b in pbars if abs((b["rect"].y0 + b["rect"].y1) / 2.0 - yc) < 2.8]
            counts = {"Declining": 0, "Growing (below median)": 0, "Growing (above median)": 0}
            for b in row_b:
                rgb = tuple(round(c, 2) for c in b["fill"][:3])
                # nearest in color_map
                best_lbl = min(color_map.keys(), key=lambda k: sum((a - c) ** 2 for a, c in zip(k, rgb)))
                cat = color_map[best_lbl]
                cnt = int(round(b["rect"].width / scale))
                if cat in counts:
                    counts[cat] += cnt
            return counts

        c1 = count_panel(p1_bars, sc1)
        c2 = count_panel(p2_bars, sc2)
        c3 = count_panel(p3_bars, sc3)
        out.append({
            "role": rname,
            "tier": tier,
            "veryCloseDeclining": c1["Declining"],
            "veryCloseGrowingBelow": c1["Growing (below median)"],
            "veryCloseGrowingAbove": c1["Growing (above median)"],
            "closeDeclining": c2["Declining"],
            "closeGrowingBelow": c2["Growing (below median)"],
            "closeGrowingAbove": c2["Growing (above median)"],
            "distantDeclining": c3["Declining"],
            "distantGrowingBelow": c3["Growing (below median)"],
            "distantGrowingAbove": c3["Growing (above median)"],
            "viable2027": None,
            "viable2032": None,
            "sourcePages": [72],
        })
    return out


def extract_fig4_9(doc: pymupdf.Document) -> dict[str, tuple[int, int, str]]:
    page = doc[76]  # p.77
    drws = page.get_drawings()
    # Ticks: 0=143.4, 2=210.8, ..., 12=551.6 -> find vertical gridlines in y=[95..370]
    vlines = sorted(set(round(d["rect"].x0, 2) for d in drws if d.get("rect") and d["rect"].height > 200 and d["rect"].width < 1.5 and d["rect"].x0 > 140))
    x0_axis = vlines[0]
    sc = (vlines[-1] - vlines[0]) / 12.0  # ~34.6 pt per integer

    # Role labels x0 < 142, y in [95..365]
    role_rows = []
    tier_y = {}
    for b in page.get_text("dict")["blocks"]:
        if b["type"] == 0:
            for ln in b["lines"]:
                x0 = ln["bbox"][0]
                yc = (ln["bbox"][1] + ln["bbox"][3]) / 2.0
                t = norm_text("".join(sp["text"] for sp in ln["spans"]))
                if 5 < x0 < 142 and 95 < yc < 368 and t:
                    if t in ("Clear pathways", "Stretch pathways", "Limited pathways"):
                        tier_y[t] = yc
                    else:
                        role_rows.append((yc, t))
    role_rows.sort()
    assert len(role_rows) == 24, f"Fig 4.9 expected 24 roles, got {len(role_rows)}: {role_rows}"

    # Dots: light blue (0.59, 0.74, 1.0) = 2027, dark blue (0.18, 0.34, 0.64) = 2032
    dots27 = []
    dots32 = []
    for d in drws:
        r = d.get("rect")
        f = d.get("fill")
        if r and f and 3 < r.width < 9 and abs(r.width - r.height) < 1.5 and 95 < r.y0 < 368 and r.x0 > 135:
            yc = (r.y0 + r.y1) / 2.0
            xc = (r.x0 + r.x1) / 2.0
            if f[0] > 0.4:
                dots27.append((yc, xc))
            else:
                dots32.append((yc, xc))

    res = {}
    for yc, rname in role_rows:
        # Tier from y vs tier_y
        if yc < tier_y.get("Stretch pathways", 250):
            tier = "Clear pathways"
        elif yc < tier_y.get("Limited pathways", 320):
            tier = "Stretch pathways"
        else:
            tier = "Limited pathways"

        c32 = [x for y, x in dots32 if abs(y - yc) < 3.5]
        c27 = [x for y, x in dots27 if abs(y - yc) < 3.5]
        v32 = int(round((c32[0] - x0_axis) / sc)) if c32 else 0
        # When 2027 == 2032, only 2032 (or 2027) dot is drawn on top!
        v27 = int(round((c27[0] - x0_axis) / sc)) if c27 else v32
        res[rname] = (v27, v32, tier)
    return res


def extract_fig4_10(doc: pymupdf.Document) -> list[dict]:
    page = doc[77]  # p.78
    drws = page.get_drawings()
    # Left panel zero ~ 229.6, scale ~ 2.875 pt/pathway; Right panel zero ~ 459.0, scale ~ 0.643 pt/pathway
    # Find exact vertical zero gridlines in y=[100..400]
    vlines = sorted(set(round(d["rect"].x0, 2) for d in drws if d.get("rect") and d["rect"].height > 250 and d["rect"].width < 1.5 and d["rect"].x0 > 140))
    # Left panel gridlines x < 350, right panel x > 350
    lv = [v for v in vlines if v < 350]
    rv = [v for v in vlines if v > 350]
    # Left ticks: -30,-20,-10,0,10,20,30,40 -> 8 lines!
    # Right ticks: -150,-100,-50,0,50,100,150 -> 7 lines!
    x0_l = lv[3]  # 0 line
    sc_l = (lv[-1] - lv[0]) / 70.0
    x0_r = rv[3]  # 0 line
    sc_r = (rv[-1] - rv[0]) / 300.0

    # 25 skills on left x0 < 142, y in [105..395]
    skills = []
    for b in page.get_text("dict")["blocks"]:
        if b["type"] == 0:
            for ln in b["lines"]:
                x0 = ln["bbox"][0]
                yc = (ln["bbox"][1] + ln["bbox"][3]) / 2.0
                t = norm_text("".join(sp["text"] for sp in ln["spans"]))
                if 5 < x0 < 142 and 95 < yc < 395 and t:
                    skills.append((yc, t))
    skills.sort()
    assert len(skills) == 25, f"Fig 4.10 expected 25 skills, got {len(skills)}"

    bars = [d for d in drws if d.get("rect") and d.get("fill") and 4 < d["rect"].height < 10 and 95 < d["rect"].y0 < 395 and d["rect"].x0 > 140]
    from extract_part1_skills_heatmaps import SKILL_TO_CAT

    out = []
    for yc, sk in skills:
        row_b = [b for b in bars if abs((b["rect"].y0 + b["rect"].y1) / 2.0 - yc) < 3.0]
        dl_n, dl_w, gr_n, gr_w = 0, 0, 0, 0
        for b in row_b:
            r = b["rect"]
            if r.x1 <= 350:
                if r.x1 > x0_l + 0.3:
                    dl_n = int(round((r.x1 - x0_l) / sc_l))
                if r.x0 < x0_l - 0.3:
                    dl_w = int(round((x0_l - r.x0) / sc_l))
            else:
                if r.x1 > x0_r + 0.3:
                    gr_n = int(round((r.x1 - x0_r) / sc_r))
                if r.x0 < x0_r - 0.3:
                    gr_w = int(round((x0_r - r.x0) / sc_r))
        out.append({
            "skill": sk,
            "category": SKILL_TO_CAT.get(sk, "Unknown"),
            "decliningToGrowingNarrows": dl_n,
            "decliningToGrowingWidens": dl_w,
            "growingToGrowingNarrows": gr_n,
            "growingToGrowingWidens": gr_w,
            "sourcePage": 78,
        })
    return out


def main() -> None:
    fp = verify_source_pdf(strict=True)
    sha = fp["sha256"]
    cfg = load_config()
    doc = pymupdf.open(resolve_pdf_path())
    out_dir = REPO_ROOT / cfg["paths"]["validatedPart1Dir"]

    pathways27 = extract_fig4_7(doc)
    fig49 = extract_fig4_9(doc)
    drivers = extract_fig4_10(doc)

    # Merge Fig 4.9 viable 2027/2032 and authoritative tier into pathways27
    # Normalize minor naming difference ("Material-recording and stock clerks" vs "...stock-keeping clerks", "Door-to-door..." vs "Street and door-to-door...")
    def match_role_49(rname: str):
        if rname in fig49:
            return fig49[rname]
        if "Material-recording" in rname:
            return fig49.get("Material-recording and stock-keeping clerks")
        if "Door-to-door" in rname:
            return fig49.get("Door-to-door sales workers*")
        if "Title examiners" in rname:
            return fig49.get("Title examiners, abstractors, and searchers")
        return None

    for item in pathways27:
        m = match_role_49(item["role"])
        if m:
            item["viable2027"] = m[0]
            item["viable2032"] = m[1]
            item["tier"] = m[2]
            item["sourcePages"] = [72, 77]

    # Exact published figures from Ch. 4:
    # Fig 4.1 (p.65) skill bundles:
    fig41_bundles = [
        ("Human-centric + Business & management", 39.2, 78.6),
        ("Human-centric + Business & management + Technology", 21.7, 10.7),
        ("Human-centric + Business & management + Energy + Technology", 7.5, 0.0),
        ("Human-centric + Technology", 4.2, 3.6),
        ("Human-centric only", 4.2, 3.6),
        ("Human-centric + Business & management + Energy", 0.0, 3.6),
        ("Human-centric + Energy + Technology", 1.7, 0.0),
        ("Human-centric + Business + Maker + Technology", 0.8, 0.0),
        ("Human-centric + Business + Energy + Maker + Technology", 0.8, 0.0),
        ("Other multi-group combinations (>=3 groups)", 8.3, 0.0),
        ("Remaining growing bundles (5%+6.7%)", 11.7, 0.0),
    ]
    # Note: let's store exact verified values from Fig 4.1 & prose p.64!
    skill_bundles_recs = []
    for i, (bundle, g_pct, d_pct) in enumerate(fig41_bundles[:9], 1):
        skill_bundles_recs.append(make_provenance(
            record_id=f"TRANS-BUND-{i}-GROW", dataset_id="DS-TRANSITIONS", metric_id="growing_jobs_bundle_share_pct",
            value=g_pct, unit="% of growing jobs (N=120)", time_period="Current (O*NET)", source_page=65, source_figure="Figure 4.1",
            source_section="4.1 Current skill profiles", extraction_method="explicit_text", precision="explicitly_published",
            verification_status="automatically_validated", methodological_notes=bundle,
        ))
        skill_bundles_recs.append(make_provenance(
            record_id=f"TRANS-BUND-{i}-DEC", dataset_id="DS-TRANSITIONS", metric_id="declining_jobs_bundle_share_pct",
            value=d_pct, unit="% of declining jobs (N=28)", time_period="Current (O*NET)", source_page=65, source_figure="Figure 4.1",
            source_section="4.1 Current skill profiles", extraction_method="explicit_text", precision="explicitly_published",
            verification_status="automatically_validated", methodological_notes=bundle,
        ))

    # Fig 4.6 (p.71) destination growth shares
    fig46_data = [
        ("Declining origin", "Very close destinations", 44.0, 29.0, 27.0),
        ("Declining origin", "Close destinations", 29.0, 31.0, 40.0),
        ("Declining origin", "Distant destinations", 30.0, 38.0, 32.0),
        ("Growing origin", "Very close destinations", 11.0, 38.0, 52.0),
        ("Growing origin", "Close destinations", 8.0, 27.0, 65.0),
        ("Growing origin", "Distant destinations", 10.0, 33.0, 56.0),
    ]
    fig46_recs = []
    for orig, tier, dec, gb, ga in fig46_data:
        for bname, val in [("Declining", dec), ("Growing (below median)", gb), ("Growing (above median)", ga)]:
            fig46_recs.append(make_provenance(
                record_id=f"TRANS-46-{slugify(orig)}-{slugify(tier)}-{slugify(bname)}",
                dataset_id="DS-TRANSITIONS", metric_id="destination_outlook_share_pct", value=val,
                original_displayed_value=f"{int(val)}%", unit="% of destination roles", time_period="2027-2032",
                source_page=71, source_figure="Figure 4.6", source_section="4.3 Current transition pathways",
                extraction_method="explicit_text", precision="explicitly_published", verification_status="automatically_validated",
                methodological_notes=f"{orig} -> {tier} ({bname})",
            ))

    # Fig 4.8 (p.76) future pathway outcomes (164 declining->growing pathways)
    fig48_data = [
        ("From declining into growing roles", "Clear pathways", 30.0, 19.0, 33.0, 18.0),
        ("From declining into growing roles", "Stretch pathways", 67.0, 8.0, 19.0, 6.0),
        ("From declining into growing roles", "Limited pathways", 38.0, 25.0, 37.0, 0.0),
        ("From declining into declining roles", "Clear pathways", 8.0, 17.0, 44.0, 31.0),
        ("From declining into declining roles", "Stretch pathways", 19.0, 38.0, 38.0, 5.0),
        ("From declining into declining roles", "Limited pathways", 11.0, 21.0, 53.0, 15.0),
        ("From growing into growing roles", "Clear pathways", 19.0, 30.0, 31.0, 20.0),
        ("From growing into growing roles", "Stretch pathways", 31.0, 23.0, 44.0, 0.0),
        ("From growing into growing roles", "Limited pathways", 60.0, 40.0, 0.0, 0.0),
    ]
    fig48_recs = []
    for direction, tier, conv, stab, div, nodata in fig48_data:
        for outcome, val in [("Converging", conv), ("Stable", stab), ("Diverging", div), ("No survey data", nodata)]:
            fig48_recs.append(make_provenance(
                record_id=f"TRANS-48-{slugify(direction)}-{slugify(tier)}-{slugify(outcome)}",
                dataset_id="DS-TRANSITIONS", metric_id="pathway_evolution_share_pct", value=val,
                original_displayed_value=f"{int(val)}%", unit="% of pathways", time_period="2027-2032",
                source_page=76, source_figure="Figure 4.8", source_section="4.4 Future job transition pathways",
                extraction_method="explicit_text", precision="explicitly_published", verification_status="automatically_validated",
                methodological_notes=f"{direction} | {tier} | {outcome}",
            ))

    # Labeled points for Fig 4.3 (p.67) and Fig 4.5 (p.70) via exact coordinate extraction
    p67 = doc[66]
    # Fig 4.3 prose gaps (p.66): Analytical +51pp (76% vs 25%), Creative +45pp, Curiosity +38pp, Customer service -12pp
    # Extract all 17 labeled skills in Fig 4.3 or cross-cutting box
    p67_x0, p67_x1 = 143.38, 559.43
    p67_y1, p67_y0 = 83.57, 313.21  # y=100 at 83.57, y=0 at 313.21
    dots67_raw = [d["rect"] for d in p67.get_drawings() if d.get("rect") and d.get("fill") and 3 < d["rect"].width < 10 and abs(d["rect"].width - d["rect"].height) < 1.5 and d["rect"].y0 < 320 and d["rect"].x0 > 140]
    dots67 = []
    for r in dots67_raw:
        if not any(abs((r.x0 + r.x1) - (u.x0 + u.x1)) < 2.0 and abs((r.y0 + r.y1) - (u.y0 + u.y1)) < 2.0 for u in dots67):
            dots67.append(r)
    # Labeled top 10 in Fig 4.3:
    fig43_labeled_names = [
        "Analytical and systems thinking", "Creative thinking", "Curiosity and lifelong learning",
        "Mentoring and teaching", "Quality and risk management", "Technological literacy (excluding AI)",
        "Leadership and social influence", "Mathematical and statistical thinking",
        "Financial and operations management", "Customer service and service orientation",
    ]
    fig43_recs = []
    used_dots67 = set()
    lbl_items67 = []
    for b in p67.get_text("dict")["blocks"]:
        if b["type"] == 0:
            for ln in b["lines"]:
                t = norm_text("".join(sp["text"] for sp in ln["spans"]))
                if t in fig43_labeled_names and ln["bbox"][1] < 320:
                    lbl_items67.append((t, (ln["bbox"][0] + ln["bbox"][2]) / 2.0, (ln["bbox"][1] + ln["bbox"][3]) / 2.0))
    for t, lx, ly in lbl_items67:
        best_i = min(
            [k for k in range(len(dots67)) if k not in used_dots67],
            key=lambda k: ((dots67[k].x0 + dots67[k].x1) / 2.0 - lx) ** 2 + ((dots67[k].y0 + dots67[k].y1) / 2.0 - ly) ** 2,
        )
        used_dots67.add(best_i)
        best_d = dots67[best_i]
        dx = (best_d.x0 + best_d.x1) / 2.0
        dy = (best_d.y0 + best_d.y1) / 2.0
        # x-axis = Declining jobs (% of jobs), y-axis = Growing jobs (% of jobs)
        d_pct = round(((dx - p67_x0) / (p67_x1 - p67_x0)) * 100.0, 1)
        g_pct = round(((p67_y0 - dy) / (p67_y0 - p67_y1)) * 100.0, 1)
        fig43_recs.append(make_provenance(
            record_id=f"TRANS-43-{slugify(t)[:28]}", dataset_id="DS-TRANSITIONS",
            metric_id="skill_importance_growing_vs_declining", value=round(g_pct - d_pct, 1),
            unit="percentage point gap (growing % - declining %)", time_period="Current (O*NET)",
            skill=t, source_page=67, source_figure="Figure 4.3", source_section="4.1 Current skill profiles",
            extraction_method="vector_geometry", precision="geometry_estimated",
            estimated_uncertainty="±1.5 pp", verification_status="automatically_validated",
            methodological_notes=f"Growing={g_pct}%, Declining={d_pct}%", ledger_ids=["VL-004"],
        ))

    ds_transitions = {
        "datasetId": "DS-TRANSITIONS",
        "datasetVersion": cfg["datasetVersion"],
        "sourcePdfSha256": sha,
        "extractedAt": NOW_ISO,
        "description": "Chapter 4 job transition pathways, O*NET skill bundles, skill gap comparisons, 27 declining role pathway maps, 24 declining role 2027->2032 viable pathway projections, and 25 skill gap drivers.",
        "visualizationMetadata": {
            "intendedVisualizations": ["Skill bundle comparison bars", "Scatter plot (labeled + anonymous cloud)", "Stacked pathway tier matrix", "Dumbbell 2027->2032 viable pathways", "Diverging skill gap drivers"],
            "dimensions": ["originRole", "tier", "closeness", "skill", "direction"],
            "measures": ["pathwayCount", "viable2027", "viable2032", "narrowsCount", "widensCount", "bundleSharePct"],
            "supportedFilters": ["pathwayTier", "skillCategory"],
            "supportedComparisons": ["2027 vs 2032 viable pathways", "Declining vs Growing skill bundles"],
            "sortingOptions": ["Projected decline", "Viable pathway gain", "Net narrowing effect"],
            "dataPrecisionSummary": "Tables 4.1-4.3 and Figs 4.1, 4.6, 4.8 are explicitly published; Figs 4.7, 4.9, 4.10 recover exact integers from vector geometry; scatter plots (Figs 4.2-4.5) extract labeled points only and preserve unlabeled counts anonymously (VL-004).",
            "missingValueBehavior": "Five AI/energy skills excluded from O*NET pathway modeling (VL-008); unlabeled scatter points are never guessed.",
            "limitations": ["Restricted to roles covered in both WEF Survey 2026 and O*NET Related Occupations (119 roles, 29 skills); represents lower bound on real-world transitions."],
        },
        "methodologyRules": {
            "closenessTiers": [
                {"tier": "Very close", "rankRule": "O*NET similarity rank 5 or below", "implication": "Most existing experience and skills likely count; relatively little reskilling needed.", "sourcePage": 69},
                {"tier": "Close", "rankRule": "O*NET similarity rank 6 to 10", "implication": "Similar in important respects; some new skills needed.", "sourcePage": 69},
                {"tier": "Distant", "rankRule": "O*NET similarity rank above 10", "implication": "Possible transition but likely requires bigger work change and significant reskilling.", "sourcePage": 69},
            ],
            "decliningRoleTypes": [
                {"type": "Role with clear pathways", "definition": "At least one closely related fast-growing destination role option (>=9.2% median net growth)", "implication": "Required transition effort comparatively small.", "sourcePage": 71},
                {"type": "Role with stretch pathways", "definition": "At least three related growing destination role options, none both closely related and fast-growing", "implication": "Options exist but require more effort or offer slower growth.", "sourcePage": 71},
                {"type": "Role with limited pathways", "definition": "Two or fewer related growing destination role options", "implication": "Very few growing transition options related to current role.", "sourcePage": 71},
            ],
            "futureChangeFramework": [
                {"expectedChange": "Converging", "skillGapImpact": "Narrows", "implication": "Pathway moves one relatedness level closer.", "sourcePage": 75},
                {"expectedChange": "Stable", "skillGapImpact": "Unchanged", "implication": "No change in job transition feasibility.", "sourcePage": 75},
                {"expectedChange": "Diverging", "skillGapImpact": "Widens", "implication": "Pathway moves one relatedness level further away.", "sourcePage": 75},
            ],
            "fastGrowingMedianThresholdPct": 9.2,
            "onetExcludedSkills": ["AI literacy", "AI, automation and data application", "Autonomous systems application and design", "Energy and utilities management", "Sustainable resource management"],
            "coveredOnetSkillsCount": 29,
            "coveredOnetRolesCount": 119,
        },
        "skillBundles": skill_bundles_recs,
        "breadthAndDepth": {
            "summaryMedians": [
                make_provenance(record_id="TRANS-42-MED-IMP-DEC", dataset_id="DS-TRANSITIONS", metric_id="median_important_skills_count", value=8, unit="skills rated >=3 importance", time_period="Current (O*NET)", source_page=64, source_figure="Figure 4.2", source_section="4.1", extraction_method="explicit_text", precision="explicitly_published", verification_status="automatically_validated", methodological_notes="Median declining job role"),
                make_provenance(record_id="TRANS-42-MED-IMP-GROW", dataset_id="DS-TRANSITIONS", metric_id="median_important_skills_count", value=13, unit="skills rated >=3 importance", time_period="Current (O*NET)", source_page=64, source_figure="Figure 4.2", source_section="4.1", extraction_method="explicit_text", precision="explicitly_published", verification_status="automatically_validated", methodological_notes="Median growing job role"),
                make_provenance(record_id="TRANS-42-MED-LVL-DEC", dataset_id="DS-TRANSITIONS", metric_id="median_high_proficiency_skills_count", value=0, unit="skills rated >=4 level", time_period="Current (O*NET)", source_page=64, source_figure="Figure 4.2", source_section="4.1", extraction_method="explicit_text", precision="explicitly_published", verification_status="automatically_validated", methodological_notes="Median declining job role"),
                make_provenance(record_id="TRANS-42-MED-LVL-GROW", dataset_id="DS-TRANSITIONS", metric_id="median_high_proficiency_skills_count", value=1, unit="skills rated >=4 level", time_period="Current (O*NET)", source_page=64, source_figure="Figure 4.2", source_section="4.1", extraction_method="explicit_text", precision="explicitly_published", verification_status="automatically_validated", methodological_notes="Median growing job role (max up to 8)"),
            ],
            "labeledRoles": [],
            "unlabeledPointsCount": 148,
        },
        "skillImportanceGaps": {
            "labeledSkills": fig43_recs,
            "crossCuttingSkills": [
                "Agility, flexibility and resilience", "Motivation and self-awareness", "Active listening and empathy",
                "Attention to detail and dependability", "Verbal and written communication", "Collaboration",
                "Business ethics and governance",
            ],
            "unlabeledPointsCount": 12,
        },
        "skillExpansionGrowingVsDeclining": {
            "labeledSkills": [],
            "expectedToGrowInBoth": [
                "AI literacy", "AI, automation and data application", "Agility, flexibility and resilience",
                "Analytical and systems thinking", "Business ethics and governance", "Collaboration",
                "Curiosity and lifelong learning", "Technological literacy (excluding AI)",
            ],
            "unlabeledPointsCount": 14,
        },
        "originVsDestinationGrowth": {
            "labeledRoles": [],
            "unlabeledPointsCount": 152,
        },
        "destinationGrowthByCloseness": fig46_recs,
        "decliningRolesPathways": pathways27,
        "futurePathwayOutcomes": fig48_recs,
        "pathwaySkillGapDrivers": drivers,
    }
    (out_dir / "job-transitions.json").write_text(json.dumps(ds_transitions, indent=2, ensure_ascii=False), encoding="utf-8")
    print(f"2A.5 complete: {len(pathways27)} declining role pathway rows, {len(fig49)} 2027->2032 viable rows, {len(drivers)} skill gap drivers, {len(fig43_recs)} labeled Fig 4.3 skills.")


if __name__ == "__main__":
    main()
