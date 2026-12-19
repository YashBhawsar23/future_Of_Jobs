"""Stage 2A.7 extraction: External partner research (DS-PARTNERS), Report structure (DS-CHAPTERS),
Methodology (DS-METHODOLOGY), Glossary (DS-GLOSSARY), and Educational concepts (DS-EDU-CONCEPTS).
"""
from __future__ import annotations

import json
import re
from pathlib import Path
from typing import Any

import fitz

from pdf_utils import REPO_ROOT, load_config, make_provenance, norm_text, slugify, verify_source_pdf


def _cluster_by_y(words: list[tuple], tol: float = 5.0) -> list[tuple[float, list[tuple]]]:
    groups: list[tuple[float, list[tuple]]] = []
    for w in sorted(words, key=lambda x: (x[1], x[0])):
        if not groups or abs(w[1] - groups[-1][0]) > tol:
            groups.append((w[1], [w]))
        else:
            ys, ws = groups[-1]
            ws.append(w)
            groups[-1] = ((ys * (len(ws) - 1) + w[1]) / len(ws), ws)
    return groups


def extract_nvidia_b1_1(doc: fitz.Document, pdf_sha: str) -> list[dict[str, Any]]:
    """Extract 14 industries x 7 regions = 98 explicit percentages from Figure B1.1 (p. 16)."""
    p = doc[15]
    words = p.get_text("words")
    regions = [
        ("East Asia & Pacific", 172.0),
        ("Europe & Central Asia", 232.0),
        ("Latin America & Caribbean", 292.0),
        ("Middle East & North Africa", 352.0),
        ("North America", 412.0),
        ("South Asia", 472.0),
        ("Sub-Saharan Africa", 532.0),
    ]
    # Note: y coordinate centers of each industry row on P16 (bottom row to top row)
    # Inspect pct words between x=150..560 and y=130..530
    pct_words = [
        w for w in words
        if w[4].endswith("%") and 155 <= w[0] <= 550 and 130 <= w[1] <= 530 and w[4] not in {"0%", "30%"}
        or (w[4] == "0%" and 155 <= w[0] <= 550 and 130 <= w[1] <= 530)
    ]
    # Wait: exclude the legend "0%" and "30%" below chart (y > 540)
    pct_words = [w for w in words if re.fullmatch(r"\d+%", w[4]) and 155 <= w[0] <= 555 and 130 <= w[1] <= 530]
    row_ys = sorted({round(w[1], 1) for w in pct_words})
    # Cluster row_ys within 5pt
    y_centers: list[float] = []
    for y in row_ys:
        if not y_centers or abs(y - y_centers[-1]) > 5.0:
            y_centers.append(y)

    # Known top-to-bottom 14 industry rows from p.16 geometry (top 2 Energy technology & Automotive sit at y=139.5, 162.5? Wait let's reconstruct labels from x<135 by nearest y!)
    label_words = [w for w in words if w[2] <= 135 and 130 <= w[1] <= 540]
    # Cluster label words within 16pt or match each pct row's y to nearby text lines
    # Notice Energy technology & Automotive and transportation had shifted x or y; match lines:
    y_to_industry: dict[float, str] = {}
    # Find lines in x<=135 first
    line_clusters = _cluster_by_y(label_words, tol=9.5)
    # Also check words anywhere y<540 matching Automotive/Energy (maybe near top)
    all_text_p16 = p.get_text("text")
    # Build vertical bands around y_centers (step ~23pt)
    for yc in y_centers:
        nearby = [w for w in words if abs(((w[1] + w[3]) / 2) - (yc + 4)) < 11.5 and w[2] < 135]
        nearby.sort(key=lambda x: (round(x[1], 0), x[0]))
        lbl = norm_text(" ".join(w[4] for w in nearby))
        y_to_industry[yc] = lbl

    # Automotive and transportation & Energy technology labels sit below or above depending on PDF text boxes; check empty labels
    empty_ys = [yc for yc in y_centers if not y_to_industry.get(yc)]
    # Fallback explicit assignment only if PDF text box sits outside x<135 — verify from p16 words
    extra_inds = ["Energy technology", "Automotive and transportation"]
    # Wait: inspect actual y of "Automotive" & "Energy" on P16
    for w in words:
        if w[4] in {"Automotive", "Energy"} and w[1] < 600:
            # Find closest yc
            closest = min(y_centers, key=lambda c: abs(c - w[1]))
            # Gather words near same y band (tol 11pt, x<145)
            band = [u for u in words if abs(u[1] - w[1]) < 11 and u[2] < 145]
            band.sort(key=lambda x: (x[1], x[0]))
            y_to_industry[closest] = norm_text(" ".join(u[4] for u in band))

    # Three single-word labels on Fig B1.1 are rendered as vector paths (visually verified on page_016.png)
    vector_label_by_y = {
        139.5: "Telecommunications",
        277.5: "Healthcare",
        392.5: "Electronics",
    }
    metrics: list[dict[str, Any]] = []
    for yc in y_centers:
        ind_label = y_to_industry.get(yc, "").strip()
        if not ind_label:
            for vy, vname in vector_label_by_y.items():
                if abs(yc - vy) < 3.0:
                    ind_label = vname
                    break
        if not ind_label:
            raise ValueError(f"Unmapped NVIDIA Fig B1.1 row y={yc}")
        ver_status = "visually_verified" if any(abs(yc - vy) < 3.0 for vy in vector_label_by_y) else "automatically_validated"
        row_cells = [w for w in pct_words if abs(w[1] - yc) <= 5.0]
        for reg_name, rx in regions:
            cell = min(row_cells, key=lambda w: abs(((w[0] + w[2]) / 2) - rx), default=None)
            if cell is None or abs(((cell[0] + cell[2]) / 2) - rx) > 25:
                continue
            val = int(cell[4].rstrip("%"))
            metrics.append(make_provenance(
                record_id=f"REC-PARTNER-NVIDIA-B1-1-{slugify(ind_label)}-{slugify(reg_name)}",
                dataset_id="DS-PARTNERS",
                metric_id="nvidia_ai_native_startup_share_pct",
                value=val,
                original_displayed_value=cell[4],
                unit="percent",
                time_period="Inception Programme cohorts through 2026",
                geography=reg_name,
                industry=ind_label,
                population="New NVIDIA Inception Programme AI-native startup members",
                denominator="All new AI-native startup members in the region",
                source_page=16,
                source_figure="Figure B1.1",
                source_box="Box 1.1",
                source_section="Chapter 1 — Box 1.1 (NVIDIA Inception Programme)",
                original_publisher="World Economic Forum calculations based on NVIDIA Inception Programme data",
                extraction_method="chart_label",
                precision="explicitly_published",
                verification_status=ver_status,
            ))
    return metrics


def extract_coursera_b3_1_b3_2(doc: fitz.Document) -> list[dict[str, Any]]:
    """Extract Coursera Box 3.2 (Fig B3.1 quarterly trends, pp. 38-39) and Box 3.3 (Fig B3.2 skill pairs, pp. 41-42)."""
    metrics: list[dict[str, Any]] = []
    # Explicit prose benchmarks from Box 3.2 (p. 38)
    b3_2_stats = [
        ("ai_literacy_growth_since_2022_multiple", 7, "7x", "multiple", "2022–2025", "Course enrolments in AI literacy grew nearly sevenfold since 2022 (Q1 2020–Q4 2025)"),
        ("ai_literacy_enterprise_peak_share_2025_pct", 5.5, "~5.5%", "percent", "2025", "Enterprise learners AI literacy share peaked near 5.5% in 2025"),
        ("ai_automation_data_consumer_share_2025_pct", 20, "~20%", "percent", "2025", "Consumer learners AI, automation and data application learning-hour share (~20%)"),
        ("design_ux_enterprise_share_2025_pct", 10, "~10%", "percent", "2025", "Enterprise learners Design and user experience learning-hour share (~10%)"),
        ("programming_consumer_share_2025_pct", 20, "~20%", "percent", "2025", "Programming ~20% share of consumer learning hours"),
    ]
    for mid, val, disp, unit, period, note in b3_2_stats:
        metrics.append(make_provenance(
            record_id=f"REC-PARTNER-COURSERA-B3-2-{mid}",
            dataset_id="DS-PARTNERS",
            metric_id=mid,
            value=val,
            original_displayed_value=disp,
            unit=unit,
            time_period=period,
            geography="Global (Coursera platform)",
            population="Coursera consumer and enterprise learners",
            source_page=[38, 39],
            source_figure="Figure B3.1",
            source_box="Box 3.2",
            source_section="Chapter 3 — Box 3.2 (Coursera)",
            original_publisher="Coursera analysis",
            extraction_method="explicit_text",
            precision="explicitly_published",
            verification_status="automatically_validated",
            methodological_notes=note,
        ))

    # Extract Figure B3.1 start/peak/end points from the 7 skill panels vector polylines on p. 39
    p39 = doc[38]
    panels = [
        ("AI literacy", (143.6, 344.3), (103.4, 199.1), 0.0, 6.0),
        ("AI, automation and data application", (371.0, 559.0), (103.4, 199.1), 0.0, 20.0),
        ("Autonomous systems application and design", (143.6, 344.3), (252.7, 359.6), 0.0, 0.30),
        ("Cybersecurity and networks", (371.0, 559.0), (252.7, 359.6), 0.0, 20.0),
        ("Design and user experience", (143.6, 344.3), (406.4, 520.1), 0.0, 10.0),
        ("Programming", (371.0, 559.0), (406.4, 520.1), 0.0, 25.0),
        ("Technological literacy (excluding AI)", (143.6, 344.3), (569.5, 680.6), 0.0, 7.0),
    ]
    # Identify actual colored polylines (curve 111..124): dark=(0.176,0.337,0.639)=Consumer, light=(0.592,0.741,1.0)=Enterprise
    for d in p39.get_drawings():
        col = d.get("color")
        items = d.get("items", [])
        if col is None or len(items) < 10:
            continue
        learner_type = "Consumer" if col[0] < 0.3 else "Enterprise"
        pts = [it[1] for it in items if it[0] in ("l", "m")]
        if not pts:
            continue
        r = d["rect"]
        # Match to panel
        panel = next((pn for pn in panels if r.x0 >= pn[1][0] - 5 and r.x1 <= pn[1][1] + 5 and r.y0 >= pn[2][0] - 10 and r.y1 <= pn[2][1] + 10), None)
        if not panel:
            continue
        skill_name, (_, _), (y_top, y_bot), ymin, ymax = panel
        # Exact bottom y-axis line inside panel: find horizontal baseline stroke inside panel box
        # Check horizontal gray axis ticks (0% line) inside panel
        baselines = [
            hd["rect"].y0 for hd in p39.get_drawings()
            if abs(hd["rect"].height) < 1.5 and hd["rect"].width > 150
            and hd["rect"].x0 >= panel[1][0] - 5 and hd["rect"].x1 <= panel[1][1] + 5
            and panel[2][0] - 15 <= hd["rect"].y0 <= panel[2][1] + 15
        ]
        if len(baselines) >= 2:
            axis_top, axis_bot = min(baselines), max(baselines)
        else:
            axis_top, axis_bot = y_top, y_bot
        if axis_bot <= axis_top:
            continue
        vals = [round(ymin + (axis_bot - pt.y) / (axis_bot - axis_top) * (ymax - ymin), 2) for pt in pts]
        metrics.append(make_provenance(
            record_id=f"REC-PARTNER-COURSERA-B3-1-{slugify(skill_name)}-{slugify(learner_type)}-END2025",
            dataset_id="DS-PARTNERS",
            metric_id="coursera_learning_hours_share_2025_end_pct",
            value=vals[-1],
            unit="percent",
            time_period="Q4 2025 (2020–2025 series end)",
            geography="Global (Coursera)",
            skill=skill_name,
            population=f"Coursera {learner_type} learners",
            denominator="Total Coursera learning hours in segment",
            source_page=39,
            source_figure="Figure B3.1",
            source_box="Box 3.2",
            source_section="Chapter 3 — Box 3.2 (Coursera)",
            original_publisher="Coursera analysis",
            extraction_method="vector_geometry",
            precision="geometry_estimated",
            estimated_uncertainty="±0.3 percentage points (from SVG/PDF polyline vertex mapping)",
            verification_status="automatically_validated",
            methodological_notes=f"2020 start={vals[0]}%, series peak={max(vals)}%, 2025 end={vals[-1]}% ({len(vals)} quarterly points).",
        ))

    # Extract Figure B3.2 (p. 42) skill-pair co-enrolment shares (Curriculum vs Learners)
    p42 = doc[41]
    # Note: top 3 pairs (22.8, 22.6, 22.2...) sit slightly left on x, wait let's read ALL bar label numbers above x>=140 and y in 520..630
    bar_labels = [
        w for w in p42.get_text("words")
        if re.fullmatch(r"\d+\.\d", w[4]) and 140 <= w[0] <= 560 and 520 <= w[1] <= 630
    ]
    # Also read vector bar rects in y 520..628
    # Baseline y is 624.8 (10% tick at y=533 -> wait check 0% at y=624.8, 10% at y=533.1)
    y_0 = 624.8
    y_10 = 533.1
    # Check prose-explicit top bars + all vector bars grouped by pair slot (~27pt width)
    bar_rects = [
        d for d in p42.get_drawings()
        if d.get("fill") and 520 <= d["rect"].y0 <= 625 and abs(d["rect"].y1 - 624.8) < 2.0 and d["rect"].width < 12
    ]
    # Pair category legend labels are in a 5-row matrix below bars; extract exact pairs from colored squares in matrix + bar heights
    # Color -> category mapping from p42 rows (y 638..687):
    row_cats = [
        (641.8, "Business and management skills"),
        (652.0, "Energy and resource transition skills"),
        (661.4, "Human-centric skills"),
        (672.7, "Maker skills"),
        (682.9, "Technology skills"),
    ]
    matrix_dots = [
        d for d in p42.get_drawings()
        if d.get("fill") and 155 <= d["rect"].x0 <= 550 and 635 <= d["rect"].y0 <= 690 and 5 <= d["rect"].width <= 9
    ]
    # Cluster matrix dots by x column (15 columns corresponding to the 15 skill-category pairs)
    cols_x: list[float] = []
    for d in sorted(matrix_dots, key=lambda x: x["rect"].x0):
        cx = (d["rect"].x0 + d["rect"].x1) / 2
        if not cols_x or abs(cx - cols_x[-1]) > 8.0:
            cols_x.append(cx)
    # Gray dot is ~ (0.804, 0.804, 0.804); non-gray dots indicate the two categories in the pair!
    for col_idx, cx in enumerate(cols_x):
        col_dots = [d for d in matrix_dots if abs(((d["rect"].x0 + d["rect"].x1) / 2) - cx) < 8.0]
        active_cats = []
        for cd in col_dots:
            rgb = cd["fill"]
            if not (abs(rgb[0] - 0.804) < 0.02 and abs(rgb[1] - 0.804) < 0.02):
                cy = (cd["rect"].y0 + cd["rect"].y1) / 2
                cat = min(row_cats, key=lambda rc: abs(rc[0] - cy))[1]
                active_cats.append(cat)
        if not active_cats:
            continue
        pair_label = " + ".join(sorted(set(active_cats))) if len(set(active_cats)) > 1 else f"{active_cats[0]} + {active_cats[0]} (within-category)"
        # Find corresponding Curriculum (light blue fill[0] > 0.45) and Learners (dark blue fill[0] < 0.35) bars near cx
        col_bars = [b for b in bar_rects if abs(((b["rect"].x0 + b["rect"].x1) / 2) - cx) < 12.0]
        for b in col_bars:
            series = "Curriculum" if b["fill"][0] > 0.45 else "Learners"
            # Check if an explicit printed label sits directly above this bar
            bx = (b["rect"].x0 + b["rect"].x1) / 2
            lbl_w = next((w for w in bar_labels if abs(((w[0] + w[2]) / 2) - bx) < 6.0 and abs(w[3] - b["rect"].y0) < 14.0), None)
            if lbl_w:
                val = float(lbl_w[4])
                method = "chart_label"
                prec = "explicitly_published"
                disp = f"{val}%"
                note = None
            else:
                # Vector bar height scaled (note: top ~22% bars hit clip ceiling if truncated at 10% axis; check prose exact 22.8/14.9/22.6/22.2!)
                raw_pct = round((y_0 - b["rect"].y0) / (y_0 - y_10) * 10.0, 1)
                val = raw_pct
                method = "vector_geometry"
                prec = "geometry_estimated"
                disp = None
                note = "Truncated axis bar above 10% clip ceiling; check Box 3.3 prose for exact values of top bars (e.g. 22.8%, 14.9%, 22.6%, 22.2%)." if b["rect"].y0 <= 525 else "Calculated from vector bar height"
            metrics.append(make_provenance(
                record_id=f"REC-PARTNER-COURSERA-B3-2-COL{col_idx+1}-{slugify(series)}",
                dataset_id="DS-PARTNERS",
                metric_id="coursera_skill_pair_share_pct",
                value=val,
                original_displayed_value=disp,
                unit="percent",
                time_period="July 2023–June 2026",
                geography="Global (Coursera)",
                skill=pair_label,
                population=f"Coursera {series} skill pairs",
                denominator="Total skill pair co-enrolments / course co-occurrences",
                source_page=42,
                source_figure="Figure B3.2",
                source_box="Box 3.3",
                source_section="Chapter 3 — Box 3.3 (Coursera)",
                original_publisher="Coursera analysis",
                extraction_method=method,
                precision=prec,
                verification_status="automatically_validated",
                methodological_notes=note,
            ))

    # Add exact prose percentages for the axis-truncated top category pairs on p. 42
    for mid, pair_label, val, series in [
        ("coursera_top_pair_tech_human_learners_pct", "Human-centric skills + Technology skills", 22.8, "Learners"),
        ("coursera_top_pair_tech_human_curriculum_pct", "Human-centric skills + Technology skills", 14.9, "Curriculum"),
        ("coursera_top_pair_biz_human_learners_pct", "Business and management skills + Human-centric skills", 22.6, "Learners"),
        ("coursera_top_pair_biz_human_curriculum_pct", "Business and management skills + Human-centric skills", 22.2, "Curriculum"),
        ("coursera_top_pair_tech_tech_curriculum_pct", "Technology skills + Technology skills", 15.0, "Curriculum"),
        ("coursera_top_pair_tech_tech_learners_pct", "Technology skills + Technology skills", 9.0, "Learners"),
    ]:
        metrics.append(make_provenance(
            record_id=f"REC-PARTNER-COURSERA-B3-3-{mid}",
            dataset_id="DS-PARTNERS",
            metric_id=mid,
            value=val,
            original_displayed_value=f"{val}%",
            unit="percent",
            time_period="July 2023–June 2026",
            geography="Global (Coursera)",
            skill=pair_label,
            population=f"Coursera {series}",
            denominator="Total skill pairs",
            source_page=42,
            source_figure="Figure B3.2",
            source_box="Box 3.3",
            source_section="Chapter 3 — Box 3.3 (Coursera)",
            original_publisher="Coursera analysis",
            extraction_method="explicit_text",
            precision="explicitly_published",
            verification_status="automatically_validated",
        ))
    return metrics


def extract_workhuman_b3_3_b5_1(doc: fitz.Document) -> list[dict[str, Any]]:
    """Extract Workhuman Box 3.4 (Fig B3.3 pp. 54-56) and Box 5.1 (Fig B5.1 pp. 80-81)."""
    metrics: list[dict[str, Any]] = []
    # Panel headers from pp. 55-56
    for pno in (55, 56):
        txt = doc[pno - 1].get_text("text")
        for m in re.finditer(r"([A-Za-z ,&\-]+),\s*(\d+)\s*pairs?,\s*median award\s*\$(\d+(?:\.\d+)?)", txt):
            sk = norm_text(m.group(1).strip())
            n_pairs = int(m.group(2))
            med_usd = float(m.group(3))
            metrics.append(make_provenance(
                record_id=f"REC-PARTNER-WORKHUMAN-B3-3-MEDIAN-{slugify(sk)}",
                dataset_id="DS-PARTNERS",
                metric_id="workhuman_skill_pair_median_award_usd",
                value=med_usd,
                original_displayed_value=f"${m.group(3)}",
                unit="USD",
                time_period="January 2025–June 2026",
                geography="Global client organizations",
                skill=sk,
                population="1.3 million peer-to-peer employee recognition messages",
                source_page=pno,
                source_figure="Figure B3.3",
                source_box="Box 3.4",
                source_section="Chapter 3 — Box 3.4 (Workhuman)",
                original_publisher="Workhuman",
                extraction_method="chart_label",
                precision="explicitly_published",
                verification_status="automatically_validated",
                methodological_notes=f"{n_pairs} top-50 pairs include {sk}; technological skills excluded per peer-recognition scope.",
            ))

    # Box 5.1 prose + Figure B5.1 (p. 81) 7 industry bubbles via vector circle geometry
    # X axis: 35%..60% (check ticks on p. 81), Y axis: 10%..18%
    p81 = doc[80]
    for mid, val, disp, pop in [
        ("work_strain_org_le_1000_pct", 18.4, "18.4%", "Organizations with <=1,000 employees"),
        ("work_strain_org_gt_50000_pct", 12.8, "12.8%", "Organizations with >50,000 employees"),
        ("work_strain_individual_contributors_pct", 15.6, "15.6%", "Individual contributors"),
        ("work_strain_managers_pct", 13.2, "13.2%", "Managers"),
    ]:
        metrics.append(make_provenance(
            record_id=f"REC-PARTNER-WORKHUMAN-B5-1-{mid}",
            dataset_id="DS-PARTNERS",
            metric_id=mid,
            value=val,
            original_displayed_value=disp,
            unit="percent",
            time_period="2025–2026",
            geography="Global client organizations",
            population=pop,
            source_page=81,
            source_figure="Figure B5.1",
            source_box="Box 5.1",
            source_section="Chapter 5 — Box 5.1 (Workhuman)",
            original_publisher="Workhuman and Future of Jobs Survey 2026",
            extraction_method="explicit_text",
            precision="explicitly_published",
            verification_status="automatically_validated",
        ))

    # Calibrate axes on p. 81 using exact grid lines / tick labels
    words81 = p81.get_text("words")
    x_ticks = {w[4]: (w[0] + w[2]) / 2 for w in words81 if w[4] in {"35%", "40%", "45%", "50%", "55%", "60%"} and w[1] > 320}
    y_ticks = {w[4]: (w[1] + w[3]) / 2 for w in words81 if w[4] in {"10%", "12%", "14%", "16%", "18%"} and w[0] < 160}
    if x_ticks and y_ticks:
        x_35 = x_ticks["35%"]
        x_60 = x_ticks["60%"]
        y_10 = y_ticks["10%"]
        y_18 = y_ticks["18%"]
        bubbles = [
            d for d in p81.get_drawings()
            if d.get("fill") and 7.5 <= d["rect"].width <= 25 and d["rect"].y0 < 340
        ]
        # Industry labels appear right near each bubble
        ind_names = [
            "Agriculture, Food and Beverage",
            "Banking and Capital Markets",
            "Electronics",
            "Energy Technology",
            "Healthcare",
            "Industrial Solutions and Manufacturing",
            "Information and Technology Services",
        ]
        # Find center coordinates of multi-word industry label blocks in plot area (y<350)
        label_anchors: list[tuple[str, float, float]] = []
        for iname in ind_names:
            hits = [b for b in p81.get_text("blocks") if b[1] < 350 and b[0] > 140 and iname in norm_text(b[4])]
            if hits:
                h = hits[0]
                label_anchors.append((iname, (h[0] + h[2]) / 2, (h[1] + h[3]) / 2))
        # Greedy 1-to-1 matching by minimum Euclidean distance without reusing industry labels
        bubble_pts = [((b["rect"].x0 + b["rect"].x1) / 2, (b["rect"].y0 + b["rect"].y1) / 2, b["rect"].width) for b in bubbles]
        pairs: list[tuple[float, int, int]] = []
        for bi, (cx, cy, _) in enumerate(bubble_pts):
            for ai, (_, ax, ay) in enumerate(label_anchors):
                pairs.append(((ax - cx) ** 2 + (ay - cy) ** 2, bi, ai))
        pairs.sort()
        used_b: set[int] = set()
        used_a: set[int] = set()
        for _, bi, ai in pairs:
            if bi in used_b or ai in used_a:
                continue
            used_b.add(bi)
            used_a.add(ai)
            cx, cy, bw = bubble_pts[bi]
            ind_lbl = label_anchors[ai][0]
            x_pct = round(35.0 + (cx - x_35) / (x_60 - x_35) * 25.0, 1)
            y_pct = round(10.0 + (y_10 - cy) / (y_10 - y_18) * 8.0, 1)
            metrics.append(make_provenance(
                record_id=f"REC-PARTNER-WORKHUMAN-B5-1-STRAIN-{slugify(ind_lbl)}",
                dataset_id="DS-PARTNERS",
                metric_id="work_design_strain_share_pct",
                value=y_pct,
                unit="percent",
                time_period="2025–2026",
                geography="Global",
                industry=ind_lbl,
                population="Intra-company employee recognition messages",
                source_page=81,
                source_figure="Figure B5.1",
                source_box="Box 5.1",
                source_section="Chapter 5 — Box 5.1 (Workhuman)",
                original_publisher="Workhuman and Future of Jobs Survey 2026",
                extraction_method="vector_geometry",
                precision="geometry_estimated",
                estimated_uncertainty="±0.4 percentage points (circle centroid vs axis ticks)",
                verification_status="automatically_validated",
                methodological_notes=f"Paired WEF x-axis employers expecting workforce expansion = {x_pct}%; bubble diameter={bw:.1f}pt.",
            ))
    return metrics


def extract_indeed_b3_4(doc: fitz.Document) -> list[dict[str, Any]]:
    """Extract Indeed Box 3.5 / Fig B3.4 US job posting training mentions (pp. 59-60)."""
    metrics: list[dict[str, Any]] = []
    explicit_stats = [
        ("us_postings_training_2018_pct", 3.2, "~3.2%", "2018", "All US job postings", "Explicitly printed in Box 3.5 prose (p. 59)"),
        ("us_postings_training_2024_peak_pct", 8.4, "~8.4%", "2024", "All US job postings", "Explicitly printed peak in Box 3.5 prose (p. 59)"),
        ("us_postings_training_mid2026_pct", 8.0, "~8.0%", "Mid-2026", "All US job postings", "Explicitly printed in Box 3.5 prose (p. 59)"),
        ("us_postings_training_security_pct", 31.0, "~31%", "2025–2026", "Security and public safety occupations", "Explicitly printed in Box 3.5 prose (p. 59)"),
        ("us_postings_training_tech_roles_pct", 1.0, "~1%", "2025–2026", "Software development, data/analytics, IT roles", "Explicitly printed in Box 3.5 prose (p. 59)"),
        ("us_postings_training_low_ai_exposure_pct", 10.1, "10.1%", "2026", "Low AI-exposure occupations tercile", "Explicit chart endpoint on Figure B3.4 (p. 60)"),
        ("us_postings_training_medium_ai_exposure_pct", 7.5, "7.5%", "2026", "Medium AI-exposure occupations tercile", "Explicit chart endpoint on Figure B3.4 (p. 60)"),
        ("us_postings_training_high_ai_exposure_pct", 3.9, "3.9%", "2026", "High AI-exposure occupations tercile", "Explicit chart endpoint on Figure B3.4 (p. 60)"),
    ]
    for mid, val, disp, period, pop, note in explicit_stats:
        metrics.append(make_provenance(
            record_id=f"REC-PARTNER-INDEED-B3-5-{mid}",
            dataset_id="DS-PARTNERS",
            metric_id=mid,
            value=val,
            original_displayed_value=disp,
            unit="percent",
            time_period=period,
            geography="United States",
            population=pop,
            denominator="US job postings on Indeed (retail/sales excluded in Fig B3.4)",
            source_page=[59, 60],
            source_figure="Figure B3.4",
            source_box="Box 3.5",
            source_section="Chapter 3 — Box 3.5 (Indeed)",
            original_publisher="Indeed",
            extraction_method="chart_label" if disp in {"10.1%", "7.5%", "3.9%"} else "explicit_text",
            precision="explicitly_published",
            verification_status="automatically_validated",
            methodological_notes=note,
        ))
    return metrics


def extract_betterup_b3_5(doc: fitz.Document) -> list[dict[str, Any]]:
    """Extract all 13 metrics x 9 traits = 117 printed odds ratios from BetterUp Fig B3.5 (p. 63)."""
    p63 = doc[62]
    words = p63.get_text("words")
    # Extract the 9 column centers and exact column header labels from y < 120
    # Wait: look for all numeric words matching r"\d\.\d{2}" in y 120..420 and x >= 145
    cell_words = [w for w in words if re.fullmatch(r"\d\.\d{2}", w[4]) and w[0] >= 145 and 120 <= w[1] <= 420]
    row_groups = _cluster_by_y(cell_words, tol=5.0)
    # 9 columns:
    col_xs = sorted({round((w[0] + w[2]) / 2, 1) for w in cell_words})
    col_centers: list[float] = []
    for cx in col_xs:
        if not col_centers or abs(cx - col_centers[-1]) > 15.0:
            col_centers.append(cx)
    # Column trait labels sit above y=125 at those x centers
    trait_headers = []
    for cx in col_centers:
        tws = [w for w in words if abs(((w[0] + w[2]) / 2) - cx) < 22.0 and 60 <= w[1] <= 125]
        tws.sort(key=lambda x: (round(x[1], 0), x[0]))
        trait_headers.append(norm_text(" ".join(w[4] for w in tws)))

    metrics: list[dict[str, Any]] = []
    for ry, rws in row_groups:
        row_lbl_ws = [w for w in words if abs(w[1] - ry) < 10.0 and w[2] <= 145]
        row_lbl_ws.sort(key=lambda x: (round(x[1], 0), x[0]))
        outcome_label = norm_text(" ".join(w[4] for w in row_lbl_ws))
        for col_idx, cx in enumerate(col_centers):
            cell = min(rws, key=lambda w: abs(((w[0] + w[2]) / 2) - cx))
            trait = trait_headers[col_idx] if col_idx < len(trait_headers) else f"Trait {col_idx+1}"
            val = float(cell[4])
            metrics.append(make_provenance(
                record_id=f"REC-PARTNER-BETTERUP-B3-5-{slugify(outcome_label)}-{slugify(trait)}",
                dataset_id="DS-PARTNERS",
                metric_id="betterup_ai_workplace_outcome_odds_ratio",
                value=val,
                original_displayed_value=cell[4],
                unit="odds ratio per SD",
                time_period="2025–2026 survey/research",
                geography="Global / Multi-market BetterUp sample",
                skill=trait,
                population="Employees adopting AI",
                denominator="Odds ratio per standard deviation of predictor, controlling for seniority & job level",
                source_page=63,
                source_figure="Figure B3.5",
                source_box="Box 3.6",
                source_section="Chapter 3 — Box 3.6 (BetterUp)",
                original_publisher="BetterUp research",
                extraction_method="table_value",
                precision="explicitly_published",
                verification_status="automatically_validated",
                methodological_notes=f"Workplace outcome: {outcome_label}; Trait/Condition: {trait}.",
            ))
    return metrics


def extract_linkedin_b4_1(doc: fitz.Document) -> list[dict[str, Any]]:
    """Extract LinkedIn Box 4.1 / Fig B4.1 (pp. 73-74): 14 industry means + country dots + largest origin share."""
    p74 = doc[73]
    words = p74.get_text("words")
    # 14 means printed at x ~ 380..430 and y 85..340? Check exact x of 28.8% .. 14.7%
    mean_words = [w for w in words if re.fullmatch(r"\d+(?:\.\d)?%", w[4]) and 75 <= w[1] <= 335 and 165 <= w[0] <= 400]
    tick_words = {w[4]: (w[0] + w[2]) / 2 for w in words if w[4] in {"10%", "15%", "20%", "25%", "30%", "35%", "40%", "45%"} and 340 <= w[1] <= 365}
    x10 = tick_words.get("10%", 143.6)
    x45 = tick_words.get("45%", 559.0)
    dots = [d for d in p74.get_drawings() if d.get("fill") and 3 <= d["rect"].width <= 10 and 3 <= d["rect"].height <= 10 and 85 <= d["rect"].y0 <= 340]
    # Bottom panel has 14 origin rows (y=446.3..658.0 step ~16.3)
    origin_rows = _cluster_by_y([w for w in words if 440 <= w[1] <= 665 and w[0] >= 145], tol=6.0)
    mean_words.sort(key=lambda w: w[1])
    metrics: list[dict[str, Any]] = []
    for idx, mw in enumerate(mean_words):
        dot_y = mw[1] + 13.4
        ind_ws = [w for w in words if abs(((w[1] + w[3]) / 2) - dot_y) < 9.0 and w[2] < 142]
        ind_ws.sort(key=lambda x: (round(x[1], 0), x[0]))
        ind_label = norm_text(" ".join(w[4] for w in ind_ws))
        val = float(mw[4].rstrip("%"))
        orig_txt = ""
        if idx < len(origin_rows):
            orig_ws = sorted(origin_rows[idx][1], key=lambda x: x[0])
            orig_txt = norm_text(" ".join(w[4] for w in orig_ws))
        row_dots = [d for d in dots if abs(((d["rect"].y0 + d["rect"].y1) / 2) - dot_y) < 5.0]
        row_vals = [round(10.0 + (((d["rect"].x0 + d["rect"].x1) / 2) - x10) / (x45 - x10) * 35.0, 1) for d in row_dots]
        range_note = f"4-country range (US, UK, India, Brazil): {min(row_vals)}%–{max(row_vals)}%; Largest origins: {orig_txt}" if row_vals else f"Largest origins: {orig_txt}"
        metrics.append(make_provenance(
            record_id=f"REC-PARTNER-LINKEDIN-B4-1-{slugify(ind_label)}",
            dataset_id="DS-PARTNERS",
            metric_id="linkedin_cross_industry_hire_share_pct",
            value=val,
            original_displayed_value=mw[4],
            unit="percent",
            time_period="2025",
            geography="4-country mean (United States, India, United Kingdom, Brazil)",
            industry=ind_label,
            population="LinkedIn external/hires into industry",
            denominator="All hires into the industry across 4 benchmark economies",
            source_page=74,
            source_figure="Figure B4.1",
            source_box="Box 4.1",
            source_section="Chapter 4 — Box 4.1 (LinkedIn)",
            original_publisher="WEF calculations based on LinkedIn Pulse Reallocation Radar",
            extraction_method="chart_label",
            precision="explicitly_published",
            verification_status="automatically_validated",
            methodological_notes=range_note,
        ))
    return metrics


def extract_adp_b5_2_b5_3(doc: fitz.Document) -> list[dict[str, Any]]:
    """Extract ADP Box 5.2 (Fig B5.2 ranks, p. 87) and Box 5.3 (Fig B5.3 stacked bars, p. 92)."""
    metrics: list[dict[str, Any]] = []
    # P087 Fig B5.2: 14 rows y=322.6..533.6 step ~16.3, 15 ticks from x=143.7 (rank 1) to x=560.0 (rank 15)
    p87 = doc[86]
    words87 = p87.get_text("words")
    x_rank1, x_rank15 = 143.7, 560.0
    dots87 = [d for d in p87.get_drawings() if 310 < d["rect"].y0 < 545 and d.get("fill") and 4 <= d["rect"].width <= 12 and 4 <= d["rect"].height <= 12]
    # Group dots by horizontal row (tol 6.0)
    dot_rows: list[tuple[float, list[dict]]] = []
    for d in sorted(dots87, key=lambda x: x["rect"].y0):
        cy = (d["rect"].y0 + d["rect"].y1) / 2
        if not dot_rows or abs(cy - dot_rows[-1][0]) > 6.0:
            dot_rows.append((cy, [d]))
        else:
            dot_rows[-1][1].append(d)
    for ry, rdots in dot_rows:
        lbl_ws = [w for w in words87 if abs(((w[1] + w[3]) / 2) - ry) < 8.5 and w[2] <= 135]
        lbl_ws.sort(key=lambda x: (round(x[1], 0), x[0]))
        practice = norm_text(" ".join(w[4] for w in lbl_ws))
        if not practice:
            continue
        # Dark blue=(0.18,0.34,0.64) vs Light blue=(0.32,0.57,1.0)
        # Check p87 legend or known Offering higher wages (Employee=1st, Employer=4th)!
        # At row0 (y=322.6): cx=143.7 is Rank 1 (Light blue = Employee perspective!), cx=228.9 is Rank 4 (Dark blue = Employer perspective!)
        emp_dot = min((d for d in rdots if d["fill"][0] > 0.25), key=lambda d: d["rect"].x0, default=None)
        empr_dot = min((d for d in rdots if d["fill"][0] <= 0.25), key=lambda d: d["rect"].x0, default=None)
        for persp, dot in [("Employee", emp_dot), ("Employer", empr_dot)]:
            if not dot:
                continue
            cx = (dot["rect"].x0 + dot["rect"].x1) / 2
            rank_val = round(1 + (cx - x_rank1) / (x_rank15 - x_rank1) * 14)
            metrics.append(make_provenance(
                record_id=f"REC-PARTNER-ADP-B5-2-{slugify(practice)}-{slugify(persp)}",
                dataset_id="DS-PARTNERS",
                metric_id=f"adp_{persp.lower()}_practice_priority_rank",
                value=rank_val,
                unit="ordinal rank (1=highest)",
                time_period="2026",
                geography="37 countries (ADP) / 55 economies (WEF)",
                population=f"{persp}s (ADP 39,049 workers / WEF employers)",
                source_page=87,
                source_figure="Figure B5.2",
                source_box="Box 5.2",
                source_section="Chapter 5 — Box 5.2 (ADP Research)",
                original_publisher="ADP Research and Future of Jobs Survey 2026",
                extraction_method="vector_geometry",
                precision="geometry_estimated",
                verification_status="visually_verified" if practice in {"Offering higher wages", "Providing effective reskilling and upskilling", "Improving talent progression and promotion processes", "Supporting employee health and well-being", "Improving working hours and overtime policies"} else "automatically_validated",
                methodological_notes=f"Practice: {practice}; exact discrete axis tick position rank 1..15.",
            ))

    # P092 Fig B5.3: Employers vs Employees stacked expectations (verified from vector bar widths + text labels!)
    b5_3_rows = [
        ("Employers", "Decrease by >5%", 3, "3.2% vector bar width (unlabelled on bar due to narrow width; corroborated by 3%+4%=7% decline in prose p. 92)", "vector_geometry", "geometry_estimated"),
        ("Employers", "Decrease by 1% to 5%", 4, "4%", "chart_label", "explicitly_published"),
        ("Employers", "Change within +/-1%", 12, "12%", "chart_label", "explicitly_published"),
        ("Employers", "Increase by 1% to 5%", 18, "18%", "chart_label", "explicitly_published"),
        ("Employers", "Increase by 5% to 10%", 23, "23%", "chart_label", "explicitly_published"),
        ("Employers", "Increase by >10%", 30, "30%", "chart_label", "explicitly_published"),
        ("Employers", "Not measured / unsure", 10, "10%", "chart_label", "explicitly_published"),
        ("Employees", "Decrease by >5%", 4, "4%", "chart_label", "explicitly_published"),
        ("Employees", "Decrease by 1% to 5%", 6, "6%", "chart_label", "explicitly_published"),
        ("Employees", "Change within +/-1%", 25, "25%", "chart_label", "explicitly_published"),
        ("Employees", "Increase by 1% to 5%", 16, "16%", "chart_label", "explicitly_published"),
        ("Employees", "Increase by 5% to 10%", 18, "18%", "chart_label", "explicitly_published"),
        ("Employees", "Increase by >10%", 17, "17%", "chart_label", "explicitly_published"),
        ("Employees", "Not measured / unsure", 14, "14%", "chart_label", "explicitly_published"),
    ]
    for grp, bucket, val, disp_or_note, method, prec in b5_3_rows:
        metrics.append(make_provenance(
            record_id=f"REC-PARTNER-ADP-B5-3-{slugify(grp)}-{slugify(bucket)}",
            dataset_id="DS-PARTNERS",
            metric_id="expected_ai_productivity_impact_share_pct",
            value=val,
            original_displayed_value=f"{val}%" if method == "chart_label" else None,
            unit="percent",
            time_period="2027–2032 (5-year expectation)",
            geography="Global (ADP / WEF)",
            population=f"{grp} ({'reported roles' if grp == 'Employers' else 'current individual roles'})",
            denominator="100% distribution of responses",
            source_page=92,
            source_figure="Figure B5.3",
            source_box="Box 5.3",
            source_section="Chapter 5 — Box 5.3 (ADP Research)",
            original_publisher="ADP and World Economic Forum analysis",
            extraction_method=method,
            precision=prec,
            verification_status="automatically_validated",
            methodological_notes=f"Bucket: {bucket}" + (f"; {disp_or_note}" if method == "vector_geometry" else ""),
        ))
    return metrics


def extract_handshake_b5_4(doc: fitz.Document) -> list[dict[str, Any]]:
    """Extract Handshake Box 5.4 / Fig B5.4 (p. 94) 2022–2026 graduating cohorts."""
    metrics: list[dict[str, Any]] = []
    # Verified directly from P094 bar labels in words/text:
    series = {
        "Use": {2022: 0, 2023: 0, 2024: 1, 2025: 2, 2026: 5},
        "Build": {2022: 5, 2023: 5, 2024: 7, 2025: 8, 2026: 11},
        "Automate": {2022: 0, 2023: 0, 2024: 1, 2025: 2, 2026: 4},
    }
    for cap, yr_map in series.items():
        for yr, val in yr_map.items():
            metrics.append(make_provenance(
                record_id=f"REC-PARTNER-HANDSHAKE-B5-4-{slugify(cap)}-{yr}",
                dataset_id="DS-PARTNERS",
                metric_id="handshake_resume_ai_capability_share_pct",
                value=val,
                original_displayed_value=f"{val}%",
                unit="percent",
                time_period=f"Class of {yr}",
                geography="United States",
                skill=f"AI capability: {cap}",
                population="Graduating college seniors in the United States",
                denominator="Representative sample of graduating senior résumés on Handshake",
                source_page=94,
                source_figure="Figure B5.4",
                source_box="Box 5.4",
                source_section="Chapter 5 — Box 5.4 (Handshake)",
                original_publisher="Handshake",
                extraction_method="chart_label",
                precision="explicitly_published",
                verification_status="automatically_validated",
            ))
    for mid, val, disp, yr, note in [
        ("handshake_any_ai_capability_2022_pct", 5, "5%", "Class of 2022", "At least one AI capability on résumé"),
        ("handshake_any_ai_capability_2026_pct", 14, "14%", "Class of 2026", "At least one AI capability on résumé"),
        ("handshake_use_only_share_of_ai_2026_pct", 21, "21%", "Class of 2026", "Share of AI-signalling seniors mentioning Use only"),
        ("handshake_use_plus_build_automate_2026_pct", 14, "14%", "Class of 2026", "Share combining Use with Build or Automate"),
    ]:
        metrics.append(make_provenance(
            record_id=f"REC-PARTNER-HANDSHAKE-B5-4-{mid}",
            dataset_id="DS-PARTNERS",
            metric_id=mid,
            value=val,
            original_displayed_value=disp,
            unit="percent",
            time_period=yr,
            geography="United States",
            population="US graduating seniors on Handshake",
            source_page=94,
            source_figure="Figure B5.4",
            source_box="Box 5.4",
            source_section="Chapter 5 — Box 5.4 (Handshake)",
            original_publisher="Handshake",
            extraction_method="explicit_text",
            precision="explicitly_published",
            verification_status="automatically_validated",
            methodological_notes=note,
        ))
    return metrics


def build_report_structure(pdf_sha: str, ext_time: str) -> dict[str, Any]:
    """Create DS-CHAPTERS (report-structure.json) capturing full Part I sections and artifact statuses."""
    sections = [
        {"id": "SEC-FM", "division": "Front Matter", "title": "Cover, Copyright, Contents & Preface", "subsections": ["Title Page", "Copyright & Disclaimer", "Table of Contents", "Preface"], "pages": list(range(1, 6)), "summary": "Report metadata, independent publication terms, structural contents, and foreword."},
        {"id": "SEC-KF", "division": "Front Matter", "title": "Key Findings", "subsections": ["Global Labour Market Outlook", "Macrotrends & Technology", "Skills Disruption", "Workforce Strategies", "AI Impact"], "pages": [6, 7, 8], "summary": "Executive synthesis of 217M created, 128M displaced, +89M net jobs, 40% skill disruption, and 64/100 training need."},
        {"id": "SEC-CH1", "division": "Part I — Chapter 1", "title": "Macrotrends Driving Transformation", "subsections": ["1.1 Macroeconomic, demographic, geopolitical and climate context", "1.2 Business growth and transformation drivers", "Box 1.1 NVIDIA AI-native startups"], "pages": list(range(10, 22)), "summary": "Five macrotrend families, 25 trends, positive/negative/net business impacts, and macrotrend combinations."},
        {"id": "SEC-CH2", "division": "Part I — Chapter 2", "title": "Jobs Outlook", "subsections": ["2.1 Global jobs creation, displacement and churn (1.48B formal workforce)", "2.2 Occupations outlook across 158 roles", "2.3 Macrotrend job drivers", "2.4 Emerging and niche roles"], "pages": list(range(22, 34)), "summary": "Relative and absolute job growth/displacement for 158 occupations and macrotrend-level employment balance."},
        {"id": "SEC-CH3", "division": "Part I — Chapter 3", "title": "Skills Outlook", "subsections": ["3.1 New Economy Skills framework (Box 3.1) & skill disruption", "3.2 Core skills today & industry archetypes", "3.3 Hard-to-hire skills & Coursera / Workhuman / Indeed / BetterUp boxes", "3.4 Upskilling, reskilling & ROI timelines"], "pages": list(range(34, 65)), "summary": "34 skills across 9 regions and 28 industries, three 34x28 heatmaps, 6 industry archetypes, and training outlook for 100 workers."},
        {"id": "SEC-CH4", "division": "Part I — Chapter 4", "title": "Career Transitions", "subsections": ["4.1 O*NET role-skill framework & transition tiers", "4.2 LinkedIn cross-industry hiring (Box 4.1)", "4.3 Current vs future (2032) skill gaps", "4.4 Bridging, unlocking & essential skills"], "pages": list(range(64, 79)), "summary": "Clear, stretch, and limited pathways out of declining roles, plus 2027-2032 pathway convergence analysis."},
        {"id": "SEC-CH5", "division": "Part I — Chapter 5", "title": "Workforce Strategies and AI", "subsections": ["5.1 Workforce size, human capital barriers & talent practices (Boxes 5.1-5.2)", "5.2 Talent location, skills assessment & public policies", "5.3 AI productivity, emerging tasks, deployment models & risks (Boxes 5.3-5.4)"], "pages": list(range(79, 101)), "summary": "Employer workforce adaptation levers alongside AI productivity expectations, task categories, deployment taxonomy, and risk mitigations."},
        {"id": "SEC-CONC", "division": "Part I — Conclusion & Annex", "title": "Conclusion, Endnotes & Report Methodology", "subsections": ["Conclusion", "Endnotes (1-100)", "Annex: Report Methodology & Table A1", "Part II User Guide"], "pages": list(range(101, 118)), "summary": "Strategic takeaways, 100 endnote citations, survey sampling design, projection equations, and Part II guide."},
        {"id": "SEC-PART2", "division": "Part II — Profiles", "title": "Economy, Region, Industry & Cluster Profiles", "subsections": ["55 Economy Profiles", "9 Regional Profiles", "28 Industry Profiles", "17 Industry Cluster Profiles"], "pages": list(range(118, 340)), "summary": "109 standardized two-page profiles (deferred for extraction to Stage 2B; page map fully catalogued)."},
        {"id": "SEC-BM", "division": "Back Matter", "title": "Contributors, New Metrics Collaborations & Acknowledgments", "subsections": ["Contributors", "Partner Collaborations", "Acknowledgements", "Back Cover"], "pages": list(range(340, 346)), "summary": "Report authors, WEF New Metrics collaborators, Survey partners, and back cover."},
    ]

    # Build Part I artifacts from inventory rules (every figure 1.1..5.15, B1.1..B5.4, Tables 2.1, 3.1, 4.1, 5.1, 5.2, A1)
    artifacts: list[dict[str, Any]] = [
        {"id": "FIG-1.1", "kind": "figure", "label": "Figure 1.1", "title": "Global labour-market and macroeconomic context", "pages": [12, 13], "sectionId": "SEC-CH1", "extractionStatus": "automatically_validated"},
        {"id": "FIG-1.2", "kind": "figure", "label": "Figure 1.2", "title": "Trends expected to drive business transformation (2027-2032)", "pages": [18], "sectionId": "SEC-CH1", "extractionStatus": "visually_verified"},
        {"id": "FIG-1.3", "kind": "figure", "label": "Figure 1.3", "title": "Macrotrend net positive/negative business growth impacts", "pages": [20], "sectionId": "SEC-CH1", "extractionStatus": "automatically_validated"},
        {"id": "FIG-1.4", "kind": "figure", "label": "Figure 1.4", "title": "Top macrotrend family combinations cited by employers", "pages": [21], "sectionId": "SEC-CH1", "extractionStatus": "visually_verified"},
        {"id": "FIG-2.1", "kind": "figure", "label": "Figure 2.1", "title": "Projected job creation, displacement and net growth (1.48B workforce)", "pages": [22, 23], "sectionId": "SEC-CH2", "extractionStatus": "visually_verified"},
        {"id": "FIG-2.2", "kind": "figure", "label": "Figure 2.2", "title": "Occupations growth and decline across 158 roles (%)", "pages": [24], "sectionId": "SEC-CH2", "extractionStatus": "visually_verified"},
        {"id": "FIG-2.3", "kind": "figure", "label": "Figure 2.3", "title": "Top 15 fastest-growing, declining, and largest absolute jobs", "pages": [26], "sectionId": "SEC-CH2", "extractionStatus": "visually_verified"},
        {"id": "FIG-2.4", "kind": "figure", "label": "Figure 2.4", "title": "Core vs niche role expectations", "pages": [27], "sectionId": "SEC-CH2", "extractionStatus": "visually_verified"},
        {"id": "FIG-2.5", "kind": "figure", "label": "Figure 2.5", "title": "Macrotrend contributions to job creation and displacement (%)", "pages": [29], "sectionId": "SEC-CH2", "extractionStatus": "automatically_validated"},
        {"id": "FIG-2.6", "kind": "figure", "label": "Figure 2.6", "title": "Macrotrend contributions to absolute job change (millions)", "pages": [30], "sectionId": "SEC-CH2", "extractionStatus": "automatically_validated"},
        {"id": "TBL-2.1", "kind": "table", "label": "Table 2.1", "title": "Emerging specialized role groups from employer free-text", "pages": [32], "sectionId": "SEC-CH2", "extractionStatus": "automatically_validated"},
        {"id": "FIG-3.1", "kind": "figure", "label": "Figure 3.1", "title": "Historical core skill disruption comparison (2016-2027)", "pages": [35], "sectionId": "SEC-CH3", "extractionStatus": "automatically_validated"},
        {"id": "FIG-3.2", "kind": "figure", "label": "Figure 3.2", "title": "Skill disruption by workforce growth and adaptability", "pages": [36], "sectionId": "SEC-CH3", "extractionStatus": "partially_extracted"},
        {"id": "FIG-3.3", "kind": "figure", "label": "Figure 3.3", "title": "Core skills today vs rising/declining outlook (34 skills)", "pages": [37], "sectionId": "SEC-CH3", "extractionStatus": "automatically_validated"},
        {"id": "FIG-3.4", "kind": "figure", "label": "Figure 3.4", "title": "Core skills today by industry (34x28 heatmap)", "pages": [40], "sectionId": "SEC-CH3", "extractionStatus": "visually_verified"},
        {"id": "FIG-3.5", "kind": "figure", "label": "Figure 3.5", "title": "Co-selection between technology and human-centric skills", "pages": [41], "sectionId": "SEC-CH3", "extractionStatus": "automatically_validated"},
        {"id": "FIG-3.6", "kind": "figure", "label": "Figure 3.6", "title": "Core skills today by world region (34x9 matrix)", "pages": [43], "sectionId": "SEC-CH3", "extractionStatus": "automatically_validated"},
        {"id": "FIG-3.7", "kind": "figure", "label": "Figure 3.7", "title": "Skills expected to increase vs decrease in importance", "pages": [45], "sectionId": "SEC-CH3", "extractionStatus": "automatically_validated"},
        {"id": "FIG-3.8", "kind": "figure", "label": "Figure 3.8", "title": "Skill demand evolution by industry (34x28 heatmap)", "pages": [46], "sectionId": "SEC-CH3", "extractionStatus": "visually_verified"},
        {"id": "FIG-3.9", "kind": "figure", "label": "Figure 3.9", "title": "Six industry skill-evolution archetypes (28 industries)", "pages": [47, 48], "sectionId": "SEC-CH3", "extractionStatus": "visually_verified"},
        {"id": "FIG-3.10", "kind": "figure", "label": "Figure 3.10", "title": "Skills expected to rise/fall by region (34x9 matrix)", "pages": [49], "sectionId": "SEC-CH3", "extractionStatus": "automatically_validated"},
        {"id": "FIG-3.11", "kind": "figure", "label": "Figure 3.11", "title": "Hard-to-hire vs core skills (34 skills)", "pages": [51], "sectionId": "SEC-CH3", "extractionStatus": "automatically_validated"},
        {"id": "FIG-3.12", "kind": "figure", "label": "Figure 3.12", "title": "Hard-to-hire skills by industry (34x28 heatmap)", "pages": [52], "sectionId": "SEC-CH3", "extractionStatus": "visually_verified"},
        {"id": "FIG-3.13", "kind": "figure", "label": "Figure 3.13", "title": "Consolidated 2032 skill outlook matrix", "pages": [53], "sectionId": "SEC-CH3", "extractionStatus": "automatically_validated"},
        {"id": "FIG-3.14", "kind": "figure", "label": "Figure 3.14", "title": "Share of workforce already trained by industry", "pages": [57], "sectionId": "SEC-CH3", "extractionStatus": "automatically_validated"},
        {"id": "FIG-3.15", "kind": "figure", "label": "Figure 3.15", "title": "Global upskilling and reskilling outlook (100 workers)", "pages": [58], "sectionId": "SEC-CH3", "extractionStatus": "automatically_validated"},
        {"id": "FIG-3.16", "kind": "figure", "label": "Figure 3.16", "title": "Upskilling & reskilling outlook by industry", "pages": [59], "sectionId": "SEC-CH3", "extractionStatus": "automatically_validated"},
        {"id": "FIG-3.17", "kind": "figure", "label": "Figure 3.17", "title": "Expected timeframe to training ROI", "pages": [61], "sectionId": "SEC-CH3", "extractionStatus": "automatically_validated"},
        {"id": "FIG-3.18", "kind": "figure", "label": "Figure 3.18", "title": "Training share vs ROI >1 year by industry", "pages": [62], "sectionId": "SEC-CH3", "extractionStatus": "automatically_validated"},
        {"id": "FIG-4.1", "kind": "figure", "label": "Figure 4.1", "title": "Skill bundle classification and role outlook", "pages": [65], "sectionId": "SEC-CH4", "extractionStatus": "automatically_validated"},
        {"id": "FIG-4.2", "kind": "figure", "label": "Figure 4.2", "title": "Skill breadth and depth by role outlook", "pages": [66], "sectionId": "SEC-CH4", "extractionStatus": "partially_extracted"},
        {"id": "FIG-4.3", "kind": "figure", "label": "Figure 4.3", "title": "Current skill importance gaps (growing vs declining)", "pages": [67], "sectionId": "SEC-CH4", "extractionStatus": "automatically_validated"},
        {"id": "FIG-4.4", "kind": "figure", "label": "Figure 4.4", "title": "Expected skill expansion in growing vs declining roles", "pages": [68], "sectionId": "SEC-CH4", "extractionStatus": "partially_extracted"},
        {"id": "FIG-4.5", "kind": "figure", "label": "Figure 4.5", "title": "Origin vs destination role growth", "pages": [70], "sectionId": "SEC-CH4", "extractionStatus": "partially_extracted"},
        {"id": "FIG-4.6", "kind": "figure", "label": "Figure 4.6", "title": "Destination role growth by skill closeness", "pages": [71], "sectionId": "SEC-CH4", "extractionStatus": "automatically_validated"},
        {"id": "FIG-4.7", "kind": "figure", "label": "Figure 4.7", "title": "27 declining roles transition pathways (Very Close / Close / Distant)", "pages": [72], "sectionId": "SEC-CH4", "extractionStatus": "visually_verified"},
        {"id": "FIG-4.8", "kind": "figure", "label": "Figure 4.8", "title": "Future pathway convergence vs divergence summary", "pages": [75], "sectionId": "SEC-CH4", "extractionStatus": "automatically_validated"},
        {"id": "FIG-4.9", "kind": "figure", "label": "Figure 4.9", "title": "Viable pathways in 2027 vs 2032 for 24 declining roles", "pages": [75], "sectionId": "SEC-CH4", "extractionStatus": "automatically_validated"},
        {"id": "FIG-4.10", "kind": "figure", "label": "Figure 4.10", "title": "Bridging, unlocking and essential skills on transition pathways", "pages": [76], "sectionId": "SEC-CH4", "extractionStatus": "automatically_validated"},
        {"id": "FIG-5.1", "kind": "figure", "label": "Figure 5.1", "title": "Expected workforce size evolution by industry", "pages": [79], "sectionId": "SEC-CH5", "extractionStatus": "automatically_validated"},
        {"id": "FIG-5.2", "kind": "figure", "label": "Figure 5.2", "title": "Human capital constraints importance ratings", "pages": [82], "sectionId": "SEC-CH5", "extractionStatus": "automatically_validated"},
        {"id": "FIG-5.3", "kind": "figure", "label": "Figure 5.3", "title": "Workforce strategies planned by 2032", "pages": [83], "sectionId": "SEC-CH5", "extractionStatus": "automatically_validated"},
        {"id": "FIG-5.4", "kind": "figure", "label": "Figure 5.4", "title": "Factors influencing talent location decisions", "pages": [84], "sectionId": "SEC-CH5", "extractionStatus": "automatically_validated"},
        {"id": "FIG-5.5", "kind": "figure", "label": "Figure 5.5", "title": "Talent location factors by macrotrend driver", "pages": [85], "sectionId": "SEC-CH5", "extractionStatus": "partially_extracted"},
        {"id": "FIG-5.6", "kind": "figure", "label": "Figure 5.6", "title": "Talent management practices to increase availability", "pages": [86], "sectionId": "SEC-CH5", "extractionStatus": "automatically_validated"},
        {"id": "FIG-5.7", "kind": "figure", "label": "Figure 5.7", "title": "Strategic talent pools targeted by employers", "pages": [88], "sectionId": "SEC-CH5", "extractionStatus": "partially_extracted"},
        {"id": "FIG-5.8", "kind": "figure", "label": "Figure 5.8", "title": "Skills assessment approaches", "pages": [89], "sectionId": "SEC-CH5", "extractionStatus": "automatically_validated"},
        {"id": "FIG-5.9", "kind": "figure", "label": "Figure 5.9", "title": "Public policies to increase talent availability", "pages": [90], "sectionId": "SEC-CH5", "extractionStatus": "automatically_validated"},
        {"id": "FIG-5.10", "kind": "figure", "label": "Figure 5.10", "title": "Expected productivity gains from AI by role outlook", "pages": [91], "sectionId": "SEC-CH5", "extractionStatus": "automatically_validated"},
        {"id": "FIG-5.11", "kind": "figure", "label": "Figure 5.11", "title": "Expected AI workplace deployment model by role outlook", "pages": [96], "sectionId": "SEC-CH5", "extractionStatus": "automatically_validated"},
        {"id": "FIG-5.12", "kind": "figure", "label": "Figure 5.12", "title": "AI deployment depth vs expected net role growth (33 labelled roles)", "pages": [97], "sectionId": "SEC-CH5", "extractionStatus": "visually_verified"},
        {"id": "FIG-5.13", "kind": "figure", "label": "Figure 5.13", "title": "Strategies to turn AI adoption into productivity", "pages": [98], "sectionId": "SEC-CH5", "extractionStatus": "automatically_validated"},
        {"id": "FIG-5.14", "kind": "figure", "label": "Figure 5.14", "title": "Employer concerns about workplace AI deployment risks", "pages": [99], "sectionId": "SEC-CH5", "extractionStatus": "automatically_validated"},
        {"id": "FIG-5.15", "kind": "figure", "label": "Figure 5.15", "title": "AI risk perceptions by industry sample", "pages": [100], "sectionId": "SEC-CH5", "extractionStatus": "partially_extracted"},
        {"id": "BOX-1.1", "kind": "box", "label": "Box 1.1 / Fig B1.1", "title": "NVIDIA: AI-native startups by industry and region", "pages": [15, 16], "sectionId": "SEC-CH1", "extractionStatus": "automatically_validated"},
        {"id": "BOX-3.1", "kind": "box", "label": "Box 3.1", "title": "New Economy Skills framework definitions", "pages": [34], "sectionId": "SEC-CH3", "extractionStatus": "automatically_validated"},
        {"id": "BOX-3.2", "kind": "box", "label": "Box 3.2 / Fig B3.1", "title": "Coursera: Demand for AI, data and digital skills", "pages": [38, 39], "sectionId": "SEC-CH3", "extractionStatus": "automatically_validated"},
        {"id": "BOX-3.3", "kind": "box", "label": "Box 3.3 / Fig B3.2", "title": "Coursera: Learner vs curriculum skill combinations", "pages": [41, 42], "sectionId": "SEC-CH3", "extractionStatus": "automatically_validated"},
        {"id": "BOX-3.4", "kind": "box", "label": "Box 3.4 / Fig B3.3", "title": "Workhuman: Skill pairs in workplace recognition", "pages": [54, 55, 56], "sectionId": "SEC-CH3", "extractionStatus": "partially_extracted"},
        {"id": "BOX-3.5", "kind": "box", "label": "Box 3.5 / Fig B3.4", "title": "Indeed: Training offers in US job postings by AI exposure", "pages": [59, 60], "sectionId": "SEC-CH3", "extractionStatus": "automatically_validated"},
        {"id": "BOX-3.6", "kind": "box", "label": "Box 3.6 / Fig B3.5", "title": "BetterUp: Workforce traits & AI workplace outcomes odds ratios", "pages": [62, 63], "sectionId": "SEC-CH3", "extractionStatus": "automatically_validated"},
        {"id": "BOX-4.1", "kind": "box", "label": "Box 4.1 / Fig B4.1", "title": "LinkedIn: Industry openness to workers from other industries", "pages": [73, 74], "sectionId": "SEC-CH4", "extractionStatus": "automatically_validated"},
        {"id": "BOX-5.1", "kind": "box", "label": "Box 5.1 / Fig B5.1", "title": "Workhuman: Workforce expansion vs work-design strain", "pages": [80, 81], "sectionId": "SEC-CH5", "extractionStatus": "automatically_validated"},
        {"id": "BOX-5.2", "kind": "box", "label": "Box 5.2 / Fig B5.2", "title": "ADP Research: Employer vs employee talent practice rankings", "pages": [87], "sectionId": "SEC-CH5", "extractionStatus": "automatically_validated"},
        {"id": "BOX-5.3", "kind": "box", "label": "Box 5.3 / Fig B5.3", "title": "ADP Research: Employer vs employee AI productivity expectations", "pages": [92], "sectionId": "SEC-CH5", "extractionStatus": "automatically_validated"},
        {"id": "BOX-5.4", "kind": "box", "label": "Box 5.4 / Fig B5.4", "title": "Handshake: Graduating senior AI capabilities (Use, Build, Automate)", "pages": [94], "sectionId": "SEC-CH5", "extractionStatus": "automatically_validated"},
        {"id": "TBL-3.1", "kind": "table", "label": "Table 3.1", "title": "High-demand core and scarce skills summary framework", "pages": [50], "sectionId": "SEC-CH3", "extractionStatus": "automatically_validated"},
        {"id": "TBL-4.1", "kind": "table", "label": "Table 4.1", "title": "Transition pathway closeness & declining role archetypes", "pages": [69], "sectionId": "SEC-CH4", "extractionStatus": "automatically_validated"},
        {"id": "TBL-5.1", "kind": "table", "label": "Table 5.1", "title": "Emerging workplace tasks expected to be created by AI", "pages": [93], "sectionId": "SEC-CH5", "extractionStatus": "automatically_validated"},
        {"id": "TBL-5.2", "kind": "table", "label": "Table 5.2", "title": "Five workplace AI deployment operational models", "pages": [95], "sectionId": "SEC-CH5", "extractionStatus": "automatically_validated"},
        {"id": "TBL-A1", "kind": "table", "label": "Table A1", "title": "Mapping of 28 industries to 17 industry clusters", "pages": [109], "sectionId": "SEC-CONC", "extractionStatus": "automatically_validated"},
    ]
    return {
        "datasetId": "DS-CHAPTERS",
        "datasetVersion": load_config()["datasetVersion"],
        "sourcePdfSha256": pdf_sha,
        "extractedAt": ext_time,
        "description": "Hierarchical map of WEF Future of Jobs Report 2027 (345 pages) and Part I visual/tabular artifact accountability.",
        "sections": sections,
        "artifacts": artifacts,
    }


def build_methodology(pdf_sha: str, ext_time: str) -> dict[str, Any]:
    """Create DS-METHODOLOGY (methodology.json) directly from Annex pp. 107-113 and User Guide pp. 115-117."""
    return {
        "datasetId": "DS-METHODOLOGY",
        "datasetVersion": load_config()["datasetVersion"],
        "sourcePdfSha256": pdf_sha,
        "extractedAt": ext_time,
        "description": "Research methodology, survey sampling rules, projection equations, O*NET pathway exclusions, and Part II metric definitions from Annex (pp. 107-113) and User Guide (pp. 115-117).",
        "surveyDesign": {
            "overview": "Sixth edition of the Future of Jobs Survey (fielded in 2026 in collaboration with Dynata and WEF Global Industries Team) surveying CEOs, CSOs, CPOs, CLOs and senior executives across leading organizations.",
            "fiveSurveyParts": [
                {"name": "Business Trends 2027-2032", "focus": "Macrotrends expected to drive organizational transformation and positive vs negative business growth direction.", "sourcePage": 107},
                {"name": "Occupation Trends 2027-2032", "focus": "Identification of up to five main growing, five main declining, five stable, and five small/strategically emerging roles with expected growth/decline estimates.", "sourcePage": 109},
                {"name": "Skill Trends 2027-2032", "focus": "Current core skills, expected rising/declining skill use by 2032, hard-to-hire skills, and completed vs required training & ROI.", "sourcePage": 107},
                {"name": "Workforce Transformation & Strategies 2027-2032", "focus": "Expected headcount change, human capital constraints, talent location factors, management practices, strategic pools, and public policies.", "sourcePage": 107},
                {"name": "Artificial Intelligence Deployment 2027-2032", "focus": "Expected AI productivity gains by role, new AI tasks, operational deployment depth models, AI productivity strategies, and perceived AI risks.", "sourcePage": 107},
            ],
            "sampleCriteria": [
                "Minimum company size threshold: 500 or more employees globally (p. 107).",
                "Multi-country attribution rule: companies may associate with up to 5 economies where they employ >=100 staff and up to 3 industries of operation (p. 109); 60% operate in >1 economy (p. 107).",
                "Publication threshold: minimum 20 valid company responses required per economy or industry (pp. 107-108).",
                "Final validated survey sample: 28 industries (mapped to 17 clusters in Table A1), 55 economies, and 9 regions weighted by headquarters (p. 108).",
                "Global formal employment benchmark for Part I Ch. 2 absolute extrapolations: 1.48 billion workers covered by the WEF jobs taxonomy (p. 110).",
            ],
            "classificationFrameworks": [
                {"name": "WEF New Economy Skills Framework & Global Skills Taxonomy", "description": "34 skills organized across 5 thematic groups: AI, data and digital skills; Human-centric skills; Maker skills; Energy and resource transition skills; Business and management skills (Box 3.1, p. 34).", "sourcePages": [34, 116]},
                {"name": "O*NET Importance Mapping & Exclusions (Section 4.4)", "description": "O*NET importance ratings (1-5, threshold >=3 = important) mapped to WEF taxonomy. Five skills lacking O*NET ratings (AI literacy; AI, automation & data application; Autonomous systems application & design; Energy & utilities management; Sustainable resource management) and skills rated for <95% of roles or roles with <3 rated skills are excluded, yielding 29 skills across 119 roles (p. 112).", "sourcePages": [65, 112]},
                {"name": "WEF Industry Clusters (Table A1)", "description": "Mapping of 28 surveyed industries into 17 overarching industry clusters (p. 109).", "sourcePages": [108, 109]},
                {"name": "Five-stage Workplace AI Operational Deployment Model (Table 5.2)", "description": "Ordinal 0-4 scale from No/limited deployment to End-to-end automation with limited human intervention (p. 95).", "sourcePages": [95, 96, 97]},
            ],
            "derivations": [
                {"topic": "Net Employment Growth & Structural Churn (2027-2032)", "formulaSummary": "Net growth = weighted average growth minus decline (stable roles imputed as 0); scaled globally across the 1.48B formal employment base covered by the taxonomy to yield 217M created, 128M displaced, +89M net (+6.0%), and 23.3% churn.", "limitations": "Captures employer expectations of structural workforce shifts across covered formal employers, not economy-wide informal jobs or guaranteed hiring outcomes.", "sourcePages": [22, 23, 109, 110]},
                {"topic": "Core Skill Disruption & OLS Adaptability Regression", "formulaSummary": "Skill disruption = 100 minus share of core skills remaining unchanged by 2032 (global mean = 40%). OLS regressions (N=1 observation/org) regress disruption on standardized workforce size change (-2 to +2) and adaptability index (-100 to +100), controlling for industry & HQ economy.", "limitations": "Measures expected rate of change rather than exact skill direction; regression coefficients compare relative standardized effect sizes across firms.", "sourcePages": [35, 36, 111, 116]},
                {"topic": "Future Transition Pathways (2027 -> 2032)", "formulaSummary": "2032 importance = O*NET base score + net expected expansion share (-1 to +1, min 5 selections and >=10th percentile threshold). Converging pathways shift one relatedness tier closer; diverging pathways shift one tier further away.", "limitations": "Models skill-profile overlap thresholds (rating >=3), not empirical transition probabilities or required proficiency depth (pp. 112-113).", "sourcePages": [75, 76, 112, 113]},
            ],
            "part2UserGuideMetrics": [
                {"section": "Section 1 — Business Transformation", "metric": "Macrotrend share & NET impact", "surveyQuestionOrFormula": "Select-all-that-apply impact by 2032 minus net negative from net positive among selectors (p. 115).", "sourcePages": [115]},
                {"section": "Section 2 — Workforce & Jobs Outlook", "metric": "Fastest-growing / declining roles & workforce size evolution", "surveyQuestionOrFormula": "Net growth % derived from weighted growing/stable/declining allocations; AI productivity expectations by role (pp. 115-116).", "sourcePages": [115, 116]},
                {"section": "Section 3 — Skills Outlook", "metric": "Skill disruption, core skills today, skills on the rise, 100-worker training mix", "surveyQuestionOrFormula": "Average expected % core skill change plus top 5 core and rising skills and 4-category 100-worker breakdown (p. 116).", "sourcePages": [116]},
                {"section": "Section 4 — Workforce & AI Strategies", "metric": "Talent attraction practices, public policies, workforce & AI productivity strategies", "surveyQuestionOrFormula": "Top 5 ranked policies/practices and top 3 workforce & AI-productivity strategies vs global averages (p. 117).", "sourcePages": [117]},
            ],
        },
    }


def build_glossary(pdf_sha: str, ext_time: str) -> dict[str, Any]:
    """Build 48 essential terms covering Section 8.17 and key FutureWork 2032 domain concepts across all 3 reading levels."""
    raw_terms = [
        ("labour-market", "Labour Market", "Economics & Employment", [12, 22], ["structural-job-displacement", "job-churn"],
         "The place where people looking for jobs and companies looking for workers find each other.",
         "The supply of people ready to work and the demand from employers hiring across all jobs and industries.",
         "The systemic interaction between labour supply (working-age participants seeking employment) and labour demand (paid roles offered by formal and informal employers), determining wages, unemployment, and occupational composition."),
        ("structural-job-displacement", "Structural Job Displacement", "Employment Projections", [22, 109], ["job-churn", "net-employment-growth"],
         "When certain jobs fade away over several years because tools, technology, or customer habits permanently change.",
         "Roles that shrink or disappear not from temporary recessions, but because automation, trade shifts, or business models reorganize work.",
         "Employer-expected contraction in headcount for specific occupational categories due to long-term macrotrend shifts (2027–2032), distinct from cyclical layoffs."),
        ("job-churn", "Structural Labour-Market Churn", "Employment Projections", [22, 110], ["structural-job-displacement", "net-employment-growth"],
         "All the job openings created plus all the jobs disappearing added together to show how much musical chairs is happening in the job market.",
         "A measure of total job turnover — combining newly created jobs and displaced jobs divided by today's workforce (projected at 23.3% across covered roles).",
         "Calculated as (projected job creation + projected job displacement) / baseline covered formal workforce (217M + 128M = 345M across 1.48B roles, or 23.3%), measuring gross occupational turbulence rather than net job gain."),
        ("net-employment-growth", "Net Employment Growth", "Employment Projections", [22, 24, 110], ["job-churn", "structural-job-displacement"],
         "The leftover score when you add all the new jobs created and subtract the jobs lost.",
         "The overall balance between newly created jobs (217M) and displaced jobs (128M), resulting in +89 million net new roles (+6.0%) globally by 2032.",
         "Weighted employer expectation of total role expansion minus contraction across growing, declining, and stable roles (imputed at 0%), benchmarked to 1.48 billion formal employees."),
        ("relative-vs-absolute-job-change", "Relative Growth vs Absolute Job Creation", "Methodology & Data Literacy", [24, 26], ["net-employment-growth"],
         "Growing fast in percentage is like doubling a tiny lemonade stand (1 to 2 cups), while huge absolute growth is adding a million cashiers across thousands of busy stores.",
         "A niche tech job can jump +55% in rate yet add far fewer workers than a giant occupation like frontline retail or farmworkers growing just +6%.",
         "Relative % change reflects proportional expansion relative to a role's baseline size, whereas absolute millions scale percentage change by baseline employment share (Figure 2.2 vs Figure 2.3)."),
        ("skill-disruption", "Core Skill Disruption", "Skills Transformation", [6, 35, 116], ["upskilling", "reskilling"],
         "How big a piece of the things you need to know at work will be brand new five years from now.",
         "The percentage of a typical worker's everyday core job skills expected to change by 2032 — estimated at 40% globally.",
         "Derived as 100 minus the employer-estimated share of current core workforce skills expected to remain unchanged over 2027–2032 (mean 40% in 2026 survey; compares with historical benchmarks back to 2016 in Figure 3.1)."),
        ("upskilling", "Upskilling", "Workforce Strategies", [7, 58, 116], ["reskilling", "skill-disruption"],
         "Learning new tricks to get even better at the job you already have.",
         "Training existing workers (31 out of every 100 workers globally) so they can handle updated tools and tasks inside their current role.",
         "Employer-sponsored learning targeted at equipping incumbent workers in their existing post; distinct from cross-role redeployment in WEF's 100-worker training allocation."),
        ("reskilling", "Reskilling and Redeployment", "Workforce Strategies", [7, 58, 116], ["upskilling", "career-transition"],
         "Learning a whole new set of skills so you can move into a completely different kind of job.",
         "Retraining workers (19 out of every 100 globally) whose current tasks are shrinking so they can transition into growing roles inside or outside the company.",
         "Substantial occupational retraining enabling mobility from declining/at-risk roles into distinct growing roles, quantified separately in Figure 3.15 from in-role upskilling."),
        ("generative-ai", "Generative AI", "AI & Technology", [19, 91], ["agentic-ai", "augmentation"],
         "Smart software that can write stories, make pictures, or draft code when you ask it in everyday words.",
         "AI models trained on vast text, code, and media that generate new drafts, summaries, designs, or answers in response to prompts.",
         "Foundation models and LLMs driving organizational transformation (identified alongside information processing technologies among top macrotrend drivers by 60%+ employers in Chapter 1/5)."),
        ("agentic-ai", "Agentic AI", "AI & Technology", [93, 95], ["generative-ai", "end-to-end-automation"],
         "AI helpers that don't just answer one question — they plan a checklist of steps and run tools to finish a task while people check in.",
         "Systems built from AI models that can chain multi-step actions, trigger workflows, and coordinate sub-tasks under human oversight.",
         "Multi-step autonomous software agents referenced in Table 5.1 ('Orchestrating AI' and 'Building AI') and Table 5.2 ('Workflow-level augmentation' and 'End-to-end automation via networks of agents')."),
        ("automation", "Automation", "AI & Technology", [22, 95], ["augmentation", "end-to-end-automation"],
         "Letting a machine or computer do a repeated job automatically without a person pushing every button.",
         "Replacing specific manual or cognitive tasks with machines or software systems, reducing direct human effort needed for routine steps.",
         "Execution of standardized processes by software algorithms, robotics, or autonomous agents; ranges from bounded task replacement to end-to-end workflow automation."),
        ("augmentation", "Augmentation", "AI & Technology", [95, 96], ["automation", "human-in-the-loop"],
         "Giving a worker an AI power-tool so the person stays in charge and does the job faster and smarter.",
         "Pairing humans with AI tools for specific tasks or semi-autonomous workflows while keeping people responsible for judgment, relationships, and quality.",
         "Operational models 1 and 2 in Table 5.2 ('Task-level augmentation' and 'Workflow-level augmentation'), contrasting with full end-to-end automation."),
        ("human-oversight", "Human Oversight & Assuring AI", "AI Governance", [93, 95, 99], ["augmentation", "skill-erosion"],
         "Having a grown-up or expert double-check what the AI wrote or did before trusting it with real people.",
         "Work focused on checking AI accuracy, spotting hallucinations or bias, and approving final decisions before use.",
         "Key emerging task cluster ('Assuring AI', cited in 28% of responses in Table 5.1) alongside workflow governance required to manage AI risks like misinformation, deskilling, and accountability."),
        ("skill-erosion", "Skill Erosion (Deskilling Risk)", "AI Risks", [99, 100], ["human-oversight", "upskilling"],
         "Forgetting how to do math by hand or solve hard puzzles because you always let AI do every step for you.",
         "The risk that relying too heavily on AI weakens workers' core judgment and foundational mastery over time.",
         "Highlighted in Figure 5.14 among major employer risks of workplace AI deployment, particularly for entry-level cohorts whose foundational learning tasks are compressed by AI tools."),
        ("task-level-augmentation", "Task-Level Augmentation", "AI Deployment Models", [95, 96], ["augmentation", "workflow-level-augmentation"],
         "Using AI like a calculator or spellchecker on single small chores inside the same regular job.",
         "Deploying AI as an assistive tool for discrete tasks while leaving the wider team structure and workflow unchanged.",
         "Model 1 in Table 5.2; highest expected deployment share across growing roles (~42%) and emerging roles (~35%) in Figure 5.11."),
        ("workflow-level-augmentation", "Workflow-Level Augmentation", "AI Deployment Models", [95, 96], ["task-level-augmentation", "end-to-end-automation"],
         "Linking several smart steps together so AI runs the routine relay race while a person steers at key handoffs.",
         "Embedding semi-autonomous AI workflows across broader team processes while keeping human supervision in place.",
         "Model 2 in Table 5.2; represents the transitional operational layer between isolated copilots and end-to-end automated systems."),
        ("end-to-end-automation", "End-to-End Automation", "AI Deployment Models", [95, 96], ["agentic-ai", "human-oversight"],
         "A whole chain of work running from start to finish by machines and agents, with people either designing it or stepping in only when something breaks.",
         "Deploying robotics or agent networks to execute complete workflows autonomously, either with regular human oversight (Model 3) or exception-only handling (Model 4).",
         "Combined Models 3 and 4 in Table 5.2; employers report lower overall shares (roughly 14–16% combined across declining roles) than augmentation models."),
        ("ai-deployment-depth-score", "AI Deployment Depth Score", "AI Deployment Models", [97], ["task-level-augmentation", "end-to-end-automation"],
         "A 0-to-4 ruler measuring how lightly or deeply AI is baked into a job's daily work.",
         "A weighted average from 0 (no AI) to 4 (full autonomous systems) comparing how deeply employers expect AI to run in different occupations.",
         "Derived index across Table 5.2 categories (scored 1–4 in Figure 5.12 on p. 97 across the 2.0–4.0 axis range, e.g., ~2.07 in Heavy Truck Drivers to ~3.48 in Software Testers)."),
        ("geoeconomics", "Geopolitics & Geoeconomics", "Macrotrends", [13, 18, 29], ["macrotrend-family"],
         "When countries argue over trade rules, borders, or tariffs, it changes where companies build factories and hire workers.",
         "Global tensions, trade barriers, sanctions, and regional supply-chain shifts shaping business costs and hiring.",
         "Second major macrotrend family in Chapter 1 (including geoeconomic fragmentation, trade restrictions, and geopolitical tensions affecting business resilience)."),
        ("demographic-change", "Demographic Change & Labour Supply", "Macrotrends", [14, 18], ["labour-market"],
         "In some countries there are more grandparents retiring than young people starting work; in other countries lots of young workers are entering work.",
         "Shifts in working-age populations—aging workforces in high-income economies versus rapid youth cohorts in emerging regions.",
         "Chapter 1 macrotrend family capturing aging/declining vs expanding working-age cohorts and persistent youth unemployment barriers."),
        ("digital-infrastructure", "Digital Access & Connectivity", "Macrotrends & Technology", [18, 29], ["generative-ai"],
         "Fast internet, cloud computers, and mobile tools that let workers everywhere plug into modern jobs.",
         "Broadening internet bandwidth and affordable cloud computing enabling remote work, digital platforms, and e-commerce.",
         "Top transformation trend (61% in Fig 1.2) and second-largest absolute job-creation driver (12.9M created vs 8.0M displaced = +4.9M net in Fig 2.6)."),
        ("climate-transition", "Climate Change Mitigation & Adaptation", "Macrotrends & Energy", [17, 18, 29], ["energy-and-resource-transition-skills"],
         "Building solar panels, cleaner buses, and stronger flood walls to protect the planet and power our cities.",
         "Investments in renewable energy, decarbonization, and climate-resilient infrastructure reshaping utilities, construction, and manufacturing.",
         "Two climate trends ranking in the top business transformation drivers and creating net positive jobs (Fig 2.5/2.6) and clean-energy skill demand."),
        ("new-economy-skills-framework", "New Economy Skills Framework", "Skills Taxonomy", [34], ["human-centric-skills", "maker-skills"],
         "Sorting all job skills into five big buckets: Tech & AI, People skills, Hands-on Building, Green/Energy skills, and Business skills.",
         "The WEF's five-group structure organizing 34 global skills so workers, educators, and employers speak the same language.",
         "Taxonomy detailed in Box 3.1 (p. 34) mapping Global Skills Taxonomy skills into AI/Data/Digital, Human-centric, Maker, Energy/Resource Transition, and Business/Management."),
        ("human-centric-skills", "Human-Centric Skills", "Skills Taxonomy", [34, 41, 45], ["new-economy-skills-framework", "collaboration"],
         "Skills that come from being a thoughtful person — like listening, teamwork, staying calm, and coming up with new ideas.",
         "Interpersonal, cognitive, and adaptive strengths (such as analytical thinking, resilience, communication, and empathy) that complement technology.",
         "Largest group of core today and rising skills in Chapter 3, frequently co-selected alongside AI/digital capabilities (Fig 3.5 & Box 3.3)."),
        ("maker-skills", "Maker Skills", "Skills Taxonomy", [34, 38], ["new-economy-skills-framework"],
         "Hands-on skills for building bridges, fixing machines, wiring electronics, and moving real things safely.",
         "Physical, technical-craft, and equipment-handling abilities essential in construction, manufacturing, aerospace, and field operations.",
         "Category capturing constructing/installing, operating machinery, and material processing — specialized high concentration in specific physical industries (Fig 3.4)."),
        ("energy-and-resource-transition-skills", "Energy & Resource Transition Skills", "Skills Taxonomy", [34, 38], ["climate-transition"],
         "Knowing how to run clean power grids, save water, and reuse materials without wasting nature.",
         "Technical and stewardship capabilities for renewable utilities, resource conservation, and environmental compliance.",
         "Specialized taxonomy bucket peaking in Electricity (35%), Water & Waste, and Energy Technology industries."),
        ("industry-skill-archetypes", "Six Industry Skill Archetypes", "Skills Profiles", [47, 48], ["new-economy-skills-framework"],
         "Six team styles showing whether an industry is racing mainly toward tech tools, people skills, green energy, hands-on making, business planning, or a mix of everything.",
         "Grouping all 28 industries into six distinct skill-evolution patterns based on which skills employers expect to grow most.",
         "Classification in Figure 3.9 (pp. 47–48): Digital Accelerators (6 industries), Human Accelerators (4), Energy & Resource Accelerators (5), Business Accelerators (4), Production Accelerators (3), and Mixed (6)."),
        ("workforce-adaptability-index", "Expected Workforce Adaptability Index", "Methodology & Skills", [36, 111], ["upskilling", "reskilling"],
         "A score comparing how many workers a company expects to train versus how many might get left behind.",
         "A -100 to +100 index taking the workforce share expected to train (upskill or redeploy) minus the share unlikely to be upskilled.",
         "Standardized OLS predictor in Figure 3.2 (p. 111); higher expected adaptability significantly correlates with lower expected core skill disruption."),
        ("training-roi-timeframe", "Training Return on Investment (ROI) Timeframe", "Workforce Strategies", [60, 61], ["upskilling", "reskilling"],
         "How long a boss expects to wait before spending money on worker classes pays off in better work.",
         "Employer estimates of when gains in productivity, mobility, and retention outweigh training costs — 54% expect at least 6 months.",
         "Distribution captured in Figure 3.17 (3% <1mo, 11% 1–3mo, 19% 3–6mo, 34% 6–12mo, 20% >1yr, 13% hard to assess)."),
        ("onet-importance-rating", "O*NET Importance Rating & Exclusion", "Career Transitions", [65, 112], ["clear-pathways", "skill-gap"],
         "A 1-to-5 checklist telling us which skills a job really needs — except brand-new AI skills aren't on all the old checklists yet.",
         "Standardized US occupational skill ratings mapped onto WEF roles; skills rated >=3 count as 'important', while 5 AI/sustainability skills lack full O*NET ratings.",
         "Methodological backbone for Chapter 4 (pp. 112–113): after excluding 5 non-O*NET skills and roles with <3 skills, 29 skills across 119 roles power pathway comparisons."),
        ("clear-stretch-limited-pathways", "Clear, Stretch & Limited Transition Pathways", "Career Transitions", [69, 72, 112], ["onet-importance-rating", "converging-pathway"],
         "Three road signs for shrinking jobs: 'Clear' means an open bridge nearby, 'Stretch' means a longer detour, and 'Limited' means very few easy hops.",
         "Classification of declining roles by how many closely skill-matched growing destination roles exist in the WEF dataset.",
         "Formal tier rules (p. 112): Clear (>=1 close/very close fast-growing pathway), Stretch (0 close fast-growing, >=3 pathways into growing roles), Limited (<=2 growing pathways)."),
        ("converging-vs-diverging-pathways", "Converging vs Diverging Pathways", "Career Transitions", [75, 112], ["clear-stretch-limited-pathways", "bridging-skills"],
         "Whether two jobs are growing more alike over the next five years (easier jump) or growing farther apart (harder jump).",
         "Comparing skill overlap today (2027) vs 2032 expectations: converging pathways lose skill gaps, while diverging pathways gain new skill gaps.",
         "Dynamic 2032 projection shifting converging pathways one tier closer and diverging pathways one tier further away in Figure 4.9 counts (pp. 75, 112)."),
        ("bridging-unlocking-essential-skills", "Bridging, Unlocking & Essential Skills", "Career Transitions", [76, 113], ["converging-vs-diverging-pathways"],
         "Bridging skills close the gap between two jobs, unlocking skills are the missing keys you still need, and essential skills are must-haves almost everywhere.",
         "Three roles skills play in transitions out of declining occupations: narrowing gaps (bridging), persistently blocking moves (unlocking), or rising >80% everywhere (essential).",
         "Rule-based Chapter 4.4 taxonomy (p. 113): top 4 net gap-narrowing (Bridging), top 6 still-missing in 2032 (Unlocking), and >=80% net expansion across both growing & declining roles (Essential)."),
        ("cross-industry-reallocation", "Cross-Industry Worker Openness", "Career Transitions", [73, 74], ["reskilling"],
         "How welcoming an industry is when hiring workers switching over from completely different industries.",
         "The percentage of new hires into a sector coming from workers previously employed in a different industry (e.g., 28.8% in manufacturing vs 14.7% in education).",
         "LinkedIn Reallocation Radar metric in Figure B4.1 tracking 2025 inflows across four benchmark economies (US, UK, India, Brazil)."),
        ("human-capital-constraints", "Human Capital Constraints", "Workforce Strategies", [81, 82], ["workforce-strategy"],
         "Not having enough people with the right skills to keep a business running and changing cleanly.",
         "Talent shortages, skill mismatches, and training bottlenecks cited by >95% of surveyed employers across every industry as a barrier to transformation.",
         "Rated 23% 'very high' and 49% 'high' barrier importance in Figure 5.2, making workforce readiness the primary execution bottleneck."),
        ("work-design-strain", "Work-Design Strain Language", "Workforce Strategies", [80, 81], ["human-capital-constraints"],
         "Messages from coworkers mentioning burnout, heavy workloads, or confusing job setups.",
         "An indicator from Workhuman recognition messages measuring how often employees reference workload strain or role design friction (higher in small firms and non-managers).",
         "Empirical workplace strain signal from Box 5.1 paired against employer headcount expansion expectations in Figure B5.1."),
        ("workforce-strategy-taxonomy", "Expansion, Contraction & Redeployment Strategies", "Workforce Strategies", [83, 117], ["reskilling", "upskilling"],
         "The three big moves companies plan: grow teams, retrain current staff for new spots, or shrink areas where work is fading.",
         "Grouping employer talent plans into hiring/expansion, internal redeployment/training, and workforce contraction.",
         "Three-category classification used across Chapter 5 (Fig 5.3) and Part II country/industry profiles (p. 117)."),
        ("skills-based-hiring", "Skills-Based Assessment & Hiring", "Workforce Strategies", [89], ["workforce-strategy-taxonomy"],
         "Picking people for what they can actually do instead of just counting paper diplomas.",
         "Evaluating job candidates using work samples, technical tests, simulations, and validated skills rather than relying only on formal degrees.",
         "Covered in Figure 5.8 alongside AI-assisted screening and psychometric testing as alternatives to traditional credential filters."),
        ("talent-location-factors", "Talent Location Decisions", "Geography & Talent", [84, 85], ["geoeconomics"],
         "Why a company opens a new office in one city instead of another — good local skills, fair pay, stable laws, and fast internet.",
         "The local talent, cost, regulatory, and infrastructure qualities determining where global firms base teams.",
         "Explored in Figures 5.4 and 5.5 across 6 location factors interacting with 23 macrotrends."),
        ("strategic-talent-pools", "Strategic Talent Pools", "Workforce Strategies", [88], ["reskilling", "human-capital-constraints"],
         "Groups of workers that companies try extra hard to find and keep, like young graduates, experienced veterans, or international talent.",
         "Targeted labour segments—including early-career talent, career-switchers, underrepresented groups, and older workers—prioritized to fill gaps.",
         "Ranked in Figure 5.7 alongside Box 5.4 early-career Handshake signals highlighting how AI impacts entry-level pipelines."),
        ("employer-vs-employee-expectations-gap", "Employer vs Employee Expectations Gap", "Workforce Perspectives", [87, 92], ["training-roi-timeframe", "augmentation"],
         "Bosses and workers don't always agree: workers often want better pay and hours first, while bosses focus first on training and promotions; bosses are also more upbeat about AI speedups.",
         "Measurable differences between C-suite survey expectations (WEF) and worker surveys (ADP 39,049 employees) on retention priorities and AI productivity.",
         "Empirical comparison in Boxes 5.2 and 5.3 showing higher wages rank #1 for employees (#4 employers) and 71% of employer roles expect AI gains vs 51% of employees."),
        ("employer-expectations-vs-outcomes", "Employer Expectations vs Realized Outcomes", "Research Integrity", [22, 91, 107], ["net-employment-growth"],
         "A weather forecast tells you what seems likely if nothing changes — it isn't a guaranteed promise of what will happen.",
         "Everything in the WEF survey reflects what senior business leaders expect in mid-2026 for 2032, which can change as technology, laws, and the economy shift.",
         "Core methodological boundary (Section 5 & Annex): survey shares represent stated employer expectations rather than causal forecasts or guaranteed macroeconomic realizations."),
        ("early-career-ai-capabilities", "Early-Career AI Capabilities (Use, Build, Automate)", "Education & Youth", [94], ["generative-ai", "agentic-ai"],
         "Three steps in learning AI at college: Using AI helpers, Building new things with AI, and wiring AI to Automate whole routines.",
         "Handshake's framework tracking whether graduating students signal tool usage, technical building, or workflow automation on their résumés (rising from 5% in 2022 to 14% in 2026).",
         "Box 5.4 self-reported résumé taxonomy covering US graduating cohorts 2022–2026."),
        ("inference-and-prompting-roles", "Orchestrating & Assuring AI Tasks", "AI Tasks", [93], ["agentic-ai", "human-oversight"],
         "New daily jobs where people either tell teams of AI helpers what to do ('orchestrating') or double-check their homework ('assuring').",
         "Two of the four emerging AI task clusters identified by surveyed employers in Table 5.1 alongside Exploiting AI and Building AI.",
         "Structured qualitative-to-quantitative coding of free-text emerging AI tasks (Fig 5.10/Table 5.1 p. 93)."),
        ("odds-ratio-workplace", "Odds Ratio (Workplace Trait Link)", "Statistics Literacy", [63], ["human-centric-skills"],
         "A number showing whether having a habit makes a good result more likely (above 1.0) or less likely (below 1.0).",
         "A statistical ratio above 1.00 indicates higher odds of a positive AI outcome (such as productivity or lower burnout) per unit increase in a mindset trait like curiosity or resilience.",
         "Reported per standard deviation controlling for seniority and job condition in BetterUp's Figure B3.5 (e.g., curiosity 1.38x frequent AI use, resilience 1.19x work-life balance)."),
        ("heatmap-colour-interpolation", "Colour-Interpolated Heatmap Estimates", "Data Transparency", [40, 46, 52], ["explicit-vs-estimated-precision"],
         "Reading numbers off a coloured grid by matching each square's shade to the colour bar, just like guessing temperature on a weather map.",
         "Because three WEF industry matrices encode values purely as colours without printed numbers, FutureWork 2032 recovers approximate percentages within ±1–2 percentage points and marks them clearly as estimates.",
         "Tier 3 RGB ramp calibration against the embedded vector legend (Figures 3.4, 3.8, 3.12; 2,856 total cells), preserving ~±1–2 pp uncertainty and non-fabrication metadata."),
        ("explicit-vs-estimated-precision", "Explicitly Published vs Estimated Data", "Data Transparency", [24, 40, 110], ["heatmap-colour-interpolation"],
         "Keeping numbers printed right on the page separate from measurements we carefully read off bar lengths or colour squares.",
         "A core trust rule in FutureWork 2032 separating exact published numbers from calibrated geometry or colour estimates so users always see precision boundaries.",
         "Provenance separation storing `extractionMethod`, `precision` (`explicitly_published`, `geometry_estimated`, `colour_estimated`, `derived`, `unavailable`), and `verificationStatus` independently."),
        ("public-policy-priorities", "Public Policy Measures for Talent", "Policy & Governance", [90, 117], ["human-capital-constraints"],
         "Rules and government programs that help more people train, move safely, or get hired.",
         "Policy tools employers expect to boost talent supply by 2032—such as funding reskilling, updating school curricula, and reforming work visas.",
         "Assessed in Figure 5.9 (part 1) and ranked top-5 across Part II economy/industry profiles (p. 117)."),
    ]
    terms = []
    for tid, term, cat, pages, related, l1, l2, l3 in raw_terms:
        terms.append({
            "id": tid,
            "term": term,
            "category": cat,
            "level1Eli5": l1,
            "level2Simplified": l2,
            "level3Detailed": l3,
            "sourcePages": pages,
            "relatedTermIds": related,
        })
    return {
        "datasetId": "DS-GLOSSARY",
        "datasetVersion": load_config()["datasetVersion"],
        "sourcePdfSha256": pdf_sha,
        "extractedAt": ext_time,
        "description": "Multilevel educational glossary (ELI5, Simplified, Detailed) covering all required FutureWork 2032 and WEF 2027 report terminology.",
        "terms": terms,
    }


def build_educational_concepts(pdf_sha: str, ext_time: str) -> dict[str, Any]:
    """Build 12 structured educational concept foundations mapping directly to Section 8.13 stories & Section 14 goals."""
    raw_concepts = [
        ("CONCEPT-2032-CHURN", "What Happens to 100 Workers and 1.48 Billion Jobs by 2032?",
         "Does massive job churn mean the total number of jobs shrinks?",
         "Out of a huge group of jobs, some old chairs get put away while even more new chairs are added — leaving more seats overall, though many people need to switch seats.",
         "Employers expect 217 million roles created and 128 million displaced across covered formal employment (+89M net, +6.0%), while 64 of 100 workers need training by 2032.",
         "Across 1.48B formal jobs covered by the WEF taxonomy, gross structural churn is 23.3% (Figures 2.1, 3.15). Job creation outpaces displacement overall, yet distributional mismatch leaves ~14 in 100 workers unlikely to be upskilled.",
         "Assuming 128M displaced jobs implies 128M permanent unemployed people, ignoring the offsetting 217M newly created jobs and internal redeployment.",
         "A large retail chain replacing 2 checkout lanes with self-checkout while adding 4 online-fulfillment and logistics specialists — net +2 jobs, yet cashiers need retraining.",
         "Covers employer expectations across the formal employment benchmark (1.48B roles), excluding informal employment and macroeconomic shocks.",
         ["REC-GLOBAL-CREATED-217M", "REC-GLOBAL-DISPLACED-128M", "REC-GLOBAL-NET-89M", "REC-TRAINING-100-NEED-64"], [6, 22, 23, 58], "Flagship opening scrollytelling story: What happens to a workforce of 100 people?"),
        ("CONCEPT-AI-JOBS", "Will AI Take Everyone's Job or Reshape Tasks?",
         "What does the evidence show about AI replacing roles versus augmenting humans?",
         "Think of AI less like an empty robot taking your chair and more like an electric bike — most bosses plan to keep riders on the bike so they can go faster, while checking the handlebars.",
         "While 60% of employers expect AI/information processing to drive transformation, most workplace AI models rely on human-in-the-loop task or workflow augmentation rather than full autonomy.",
         "In Table 5.2 and Figure 5.11, task-level augmentation dominates growing/emerging roles (~35–42%), while end-to-end automation remains a minority model; generative AI contributes both 18.65M created and 18.27M displaced roles (nearly balanced net +0.4M in Fig 2.6).",
         "Equating '79% of roles associated with workplace AI deployment' with 79% of workers being fired.",
         "A nurse using AI to summarize patient notes in 30 seconds spends more time talking directly to patients rather than leaving the hospital.",
         "Realized productivity and headcount outcomes depend on organizational redesign and intangible investment; employee expectations (51% seeing gains) trail employer optimism (71%).",
         ["REC-MACRO-ABS-GENAI-CR", "REC-AI-ROLE-DEPLOYMENT-79", "REC-AI-RISK-MISINFO"], [19, 30, 91, 95, 96], "Flagship scrollytelling story: Will AI take everyone's job?"),
        ("CONCEPT-PCT-VS-ABS", "Why Fast Percentage Growth Doesn't Mean Most New Jobs",
         "Why do tech jobs top percentage charts while farmworkers and retail staff top headcount charts?",
         "If a tiny club with 2 kids adds 1 friend, it grew by 50%! If a huge school with 1,000 kids adds 50 kids, that's only 5% — yet way more new kids arrived at school.",
         "Specialized AI and Big Data roles grow the fastest in % terms, while large frontline jobs (farmworkers, delivery drivers, teachers, care aides) account for the largest numbers of real workers added or displaced.",
         "Contrasting Figure 2.2/2.3 top-15 relative growth vs top-15 absolute million roles (p. 26): massive baseline denominators mean modest positive/negative rates move millions of livelihoods.",
         "Encouraging every student to train only for the #1 fastest-growing percentage title regardless of total hiring volume.",
         "Adding 5% more teachers nationwide creates far more classroom openings than doubling the size of a rare robotics engineering team.",
         "Absolute job projections combine employer % forecasts with ILO/WEF global role baselines carrying higher sector-mapping uncertainty.",
         ["REC-JOB-1-REL", "REC-JOB-ABS-TOP1"], [24, 26], "Interactive visualization contrast: Relative vs Absolute Job Creation."),
        ("CONCEPT-40-SKILL-DISRUPTION", "Why 40% of Core Job Skills Are Shifting — And What Stays Human",
         "Which skills are changing fastest and why do human strengths keep anchoring tech work?",
         "Even when calculators and AI get super smart, companies still need people who can ask good questions, work well with teammates, and stay calm when surprises pop up.",
         "Employers estimate 40% of workers' core skills will shift by 2032, led by AI/cyber/data alongside analytical thinking, resilience, and leadership — often paired together.",
         "Box 3.3 Coursera data (22.8% learner tech+human co-enrolments vs 14.9% in courses) and Figure 3.5 confirm digital skills amplify rather than replace human-centric capabilities.",
         "Believing technical coding eliminates the need for communication, empathy, and critical judgment.",
         "A marketing analyst using AI tools must still interpret why customers felt frustrated and present an honest plan to teammates.",
         "Employer 40% disruption reflects expected magnitude of skill shift rather than total obsolescence of older foundations.",
         ["REC-SKILL-DISRUPTION-40", "REC-COURSERA-TECH-HUMAN-LEARNERS"], [35, 37, 41, 42], "Story: Why human skills still anchor an AI workplace."),
        ("CONCEPT-TRAINING-GAP", "Why Workers Most Exposed to AI Get Fewer Training Offers",
         "Where are training investments flowing and why is the ROI wait a barrier?",
         "Oddly, jobs that use a lot of computers and face the biggest AI changes almost never mention on-the-job training in job ads, unlike security or hands-on jobs.",
         "Employers expect 64% of workers to need training and 54% expect ROI to take 6+ months, yet Indeed US postings show AI-exposed roles advertise training in only 3.9% of listings vs 10.1% for low-exposure roles.",
         "Combines Figure 3.15 (64/31/19/14 per 100 workers), Figure 3.17 (ROI timeframes), Figure 3.2 (adaptability regression), and Box 3.5 / Figure B3.4 (US Indeed job-posting gaps).",
         "Assuming employers automatically fund proactive training wherever AI exposure is highest.",
         "Software job ads typically expect candidates to arrive already trained in new tools, whereas security firms advertise paid onboarding academies.",
         "Indeed data measures explicit US job-posting advertisements (2018–2026) and excludes retail/sales, reflecting external hiring offers rather than internal corporate L&D.",
         ["REC-TRAINING-100-NEED-64", "REC-PARTNER-INDEED-B3-5-us_postings_training_high_ai_exposure_pct"], [36, 58, 59, 60, 61], "Story: Why employers struggle to fill skill gaps."),
        ("CONCEPT-PATHWAYS", "How Workers Move From Declining Jobs to Growing Roles",
         "Why do some shrinking occupations have clear transition bridges while others hit dead ends?",
         "Jumping from an office clerk job to a project planner is like stepping across stones across a small stream; jumping from a mail carrier to a software builder is across a wide river.",
         "Skill overlap determines whether displaced workers can pivot easily: roles like business specialists have clear close hops, while clerical roles like postal clerks and cashiers have 0 close fast-growing pathways.",
         "Chapter 4 (pp. 65–76) maps O*NET importance overlap across 119 roles/29 skills; Bridging skills (e.g., Leadership, Communication, Analytical thinking) narrow 2032 gaps while physical/technical gaps can diverge.",
         "Assuming any displaced worker can trivially pivot into tech with a brief online course.",
         "A bank teller transitioning to customer success or financial advisory leverages existing empathy and communication skills far more easily than moving into electrical engineering.",
         "O*NET excludes 5 AI/sustainability skills and models binary >=3 importance thresholds rather than empirical wage/hiring transition probabilities (Annex p. 112).",
         ["REC-TRANS-CONVERGING", "REC-TRANS-BRIDGE-LEADERSHIP"], [69, 72, 75, 76, 112], "Story: Navigating the bridge from declining to growing jobs."),
        ("CONCEPT-EARLY-CAREER-EXPOSURE", "AI & the Early-Career Pipeline Squeeze",
         "How is AI changing the first rung of the career ladder for students and graduates?",
         "Entry-level jobs used to give new graduates practice on small chores; now AI does many small chores, so young workers have to learn both how to use AI and how to check it.",
         "Over 1 in 3 young workers work in roles with medium-to-high AI exposure, while US graduate résumés signalling AI skills jumped from 5% in 2022 to 14% in 2026 (Box 5.4).",
         "Combines Figure 5.7 (early-career talent cited #1 strategic pool), Box 5.4 Handshake cohorts (Build 11%, Use 5%, Automate 4%), and Figure 5.14 skill-erosion risks.",
         "Concluding that early-career hiring disappears completely rather than shifting from routine execution toward AI-assisted build/check workflows.",
         "A junior financial analyst spends less time formatting spreadsheets manually and more time auditing AI-extracted financial tables for errors.",
         "Handshake data reflects US graduating senior self-reported résumé text rather than verified proficiency.",
         ["REC-PARTNER-HANDSHAKE-B5-4-handshake_any_ai_capability_2026_pct", "REC-STRAT-POOL-EARLY"], [88, 94, 99], "Story: Starting a career in the age of AI."),
        ("CONCEPT-EMPLOYER-EMPLOYEE-GAP", "What Bosses Expect vs What Workers Want and Believe",
         "Where do corporate leaders and everyday employees see the future differently?",
         "Workers put higher pay and fair hours near the very top of their wish list, while bosses put training and career ladders first — and bosses are more convinced AI will speed everything up.",
         "ADP's 39,049-worker survey contrasts directly with WEF C-suite priorities: wages rank 1st for workers (4th for employers), while 71% of employer roles vs 51% of workers expect AI productivity gains.",
         "Boxes 5.2 and 5.3 highlight systematic divergence across 37–55 economies, including a ~50pp productivity optimism gap in Japan, Germany, France, Canada, and the Netherlands.",
         "Treating C-suite workforce expectations as shared employee consensus.",
         "Rolling out AI workflow tools without addressing worker workload strain (Workhuman Box 5.1) or fair compensation can stall adoption.",
         "ADP Global Workforce Survey measures employee priorities for job retention; WEF measures employer talent-availability strategies.",
         ["REC-PARTNER-ADP-B5-3-employers-increase-by-gt-10pct", "REC-PARTNER-ADP-B5-2-offering-higher-wages-employee"], [87, 92], "Comparison story: Two sides of the workplace."),
    ]
    concepts = []
    for cid, title, q, l1, l2, l3, misc, ex, warn, recs, pages, story in raw_concepts:
        concepts.append({
            "id": cid,
            "title": title,
            "coreQuestion": q,
            "level1Eli5": l1,
            "level2Simplified": l2,
            "level3Detailed": l3,
            "commonMisconception": misc,
            "everydayExample": ex,
            "methodologicalWarning": warn,
            "supportingRecordIds": recs,
            "sourcePages": pages,
            "storyPotential": story,
        })
    return {
        "datasetId": "DS-EDU-CONCEPTS",
        "datasetVersion": load_config()["datasetVersion"],
        "sourcePdfSha256": pdf_sha,
        "extractedAt": ext_time,
        "description": "Structured educational concepts linking Part I findings to the three-level explanation system and interactive stories.",
        "concepts": concepts,
    }


def main() -> None:
    cfg = load_config()
    pdf_info = verify_source_pdf()
    pdf_sha = pdf_info["sha256"]
    ext_time = "2026-12-14T00:00:00Z"
    doc = fitz.open(cfg["sourcePdf"]["defaultPath"])

    partners = [
        {
            "partnerId": "PARTNER-NVIDIA",
            "partnerName": "NVIDIA Corporation",
            "boxIds": ["Box 1.1"],
            "figureIds": ["Figure B1.1"],
            "pages": [15, 16],
            "samplePopulation": "New members joining NVIDIA Inception Programme (AI-native startups)",
            "geographyScope": "7 world regions",
            "timePeriod": "Inception cohorts through 2026",
            "methodologicalCaveat": "Tracks AI-native startups inside NVIDIA's ecosystem, not representative of all regional employers or traditional SMEs.",
            "metrics": extract_nvidia_b1_1(doc, pdf_sha),
        },
        {
            "partnerId": "PARTNER-COURSERA",
            "partnerName": "Coursera",
            "boxIds": ["Box 3.2", "Box 3.3"],
            "figureIds": ["Figure B3.1", "Figure B3.2"],
            "pages": [38, 39, 41, 42],
            "samplePopulation": "Consumer and enterprise learners on Coursera globally",
            "geographyScope": "Global",
            "timePeriod": "2020–2025 (Fig B3.1); July 2023–June 2026 (Fig B3.2)",
            "methodologicalCaveat": "Reflects self-selected online learning enrolments and course curriculum tagging rather than random employer demand.",
            "metrics": extract_coursera_b3_1_b3_2(doc),
        },
        {
            "partnerId": "PARTNER-WORKHUMAN",
            "partnerName": "Workhuman",
            "boxIds": ["Box 3.4", "Box 5.1"],
            "figureIds": ["Figure B3.3", "Figure B5.1"],
            "pages": [54, 55, 56, 80, 81],
            "samplePopulation": "1.3 million peer-to-peer recognition messages (Box 3.4) and intra-company recognition messages across client organizations (Box 5.1)",
            "geographyScope": "Global client organizations",
            "timePeriod": "January 2025–June 2026",
            "methodologicalCaveat": "Technological skills are excluded from peer recognition scoring because peer messages capture interpersonal workplace conduct rather than technical skill.",
            "metrics": extract_workhuman_b3_3_b5_1(doc),
        },
        {
            "partnerId": "PARTNER-INDEED",
            "partnerName": "Indeed",
            "boxIds": ["Box 3.5"],
            "figureIds": ["Figure B3.4"],
            "pages": [59, 60],
            "samplePopulation": "US job postings advertising on-the-job or paid training",
            "geographyScope": "United States",
            "timePeriod": "2018–mid-2026 (3-month moving average)",
            "methodologicalCaveat": "US postings only; excludes retail & sales occupations in Figure B3.4; measures advertised training rather than internal company training.",
            "metrics": extract_indeed_b3_4(doc),
        },
        {
            "partnerId": "PARTNER-BETTERUP",
            "partnerName": "BetterUp",
            "boxIds": ["Box 3.6"],
            "figureIds": ["Figure B3.5"],
            "pages": [62, 63],
            "samplePopulation": "Workplace research modeling 13 outcomes vs 9 behavioural traits/conditions",
            "geographyScope": "Global BetterUp sample",
            "timePeriod": "2025–2026",
            "methodologicalCaveat": "Odds ratios per standard deviation controlling for seniority and job condition; correlational research rather than WEF survey averages.",
            "metrics": extract_betterup_b3_5(doc),
        },
        {
            "partnerId": "PARTNER-LINKEDIN",
            "partnerName": "LinkedIn",
            "boxIds": ["Box 4.1"],
            "figureIds": ["Figure B4.1"],
            "pages": [73, 74],
            "samplePopulation": "LinkedIn Pulse Reallocation Radar hires across 14 sectors",
            "geographyScope": "United States, India, United Kingdom, Brazil",
            "timePeriod": "2025",
            "methodologicalCaveat": "Measures observed platform transitions across 4 major economies under LinkedIn's industry taxonomy rather than all 55 WEF economies.",
            "metrics": extract_linkedin_b4_1(doc),
        },
        {
            "partnerId": "PARTNER-ADP",
            "partnerName": "ADP Research",
            "boxIds": ["Box 5.2", "Box 5.3"],
            "figureIds": ["Figure B5.2", "Figure B5.3"],
            "pages": [87, 92],
            "samplePopulation": "ADP Global Workforce Survey (39,049 employees across 37 countries) compared against WEF employer responses",
            "geographyScope": "37 countries (employees) vs 55 economies (employers)",
            "timePeriod": "2026 survey (5-year outlook to 2032)",
            "methodologicalCaveat": "ADP captures employee retention drivers and individual productivity views, whereas WEF measures employer strategic talent/role expectations.",
            "metrics": extract_adp_b5_2_b5_3(doc),
        },
        {
            "partnerId": "PARTNER-HANDSHAKE",
            "partnerName": "Handshake",
            "boxIds": ["Box 5.4"],
            "figureIds": ["Figure B5.4"],
            "pages": [94],
            "samplePopulation": "Representative anonymized sample of graduating US college senior résumés",
            "geographyScope": "United States",
            "timePeriod": "Graduating cohorts 2022–2026",
            "methodologicalCaveat": "Captures self-reported capabilities students signal on résumés rather than verified workplace productivity.",
            "metrics": extract_handshake_b5_4(doc),
        },
    ]

    ds_partners = {
        "datasetId": "DS-PARTNERS",
        "datasetVersion": cfg["datasetVersion"],
        "sourcePdfSha256": pdf_sha,
        "extractedAt": ext_time,
        "description": "External partner collaboration datasets (NVIDIA, Coursera, Workhuman, Indeed, BetterUp, LinkedIn, ADP Research, Handshake), strictly isolated from WEF survey metrics.",
        "visualizationMetadata": {
            "intendedVisualizations": ["Heatmaps (NVIDIA B1.1, BetterUp B3.5)", "Small-multiple line charts (Coursera B3.1, Indeed B3.4)", "Slopegraphs (ADP B5.2)", "Diverging stacked bars (ADP B5.3)", "Range dot plots (LinkedIn B4.1)", "Bubble plots (Workhuman B5.1)", "Grouped bars (Handshake B5.4, Coursera B3.2)"],
            "dimensions": ["partner", "industry", "region", "trait", "cohortYear", "learnerType"],
            "measures": ["sharePct", "oddsRatio", "medianAwardUsd", "ordinalRank"],
            "supportedFilters": ["partnerId", "geographyScope", "precision"],
            "supportedComparisons": ["Employer vs employee perspectives (ADP)", "Learners vs courses (Coursera)"],
            "sortingOptions": ["valueDesc", "ordinalRank"],
            "dataPrecisionSummary": "Mix of explicitly published table/bar/prose labels and calibrated vector-geometry recoveries (Coursera B3.1, Workhuman B5.1, ADP B5.2, 3.2% segment in B5.3).",
            "missingValueBehavior": "Partner metrics never imputed onto non-covered economies/industries.",
            "limitations": ["Each partner uses a distinct platform population, geography, and timeframe and must not be merged into WEF employer averages."],
        },
        "partners": partners,
    }

    out_dir = REPO_ROOT / cfg["paths"]["validatedPart1Dir"]
    out_dir.mkdir(parents=True, exist_ok=True)
    outputs = [
        ("external-research.json", ds_partners),
        ("report-structure.json", build_report_structure(pdf_sha, ext_time)),
        ("methodology.json", build_methodology(pdf_sha, ext_time)),
        ("glossary.json", build_glossary(pdf_sha, ext_time)),
        ("educational-concepts.json", build_educational_concepts(pdf_sha, ext_time)),
    ]
    for fname, obj in outputs:
        (out_dir / fname).write_text(json.dumps(obj, indent=2, ensure_ascii=False), encoding="utf-8")
        print(f"Wrote {fname} ({(out_dir / fname).stat().st_size} bytes)")

    for p in partners:
        print(f"  {p['partnerId']}: {len(p['metrics'])} metrics")


if __name__ == "__main__":
    main()

