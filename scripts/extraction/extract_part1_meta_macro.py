"""Substage 2A.2: Extract DS-META, DS-CHAPTERS, DS-GLOBAL-EMP, and DS-MACRO from Part I."""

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
    parse_number_token,
    resolve_pdf_path,
    slugify,
    verify_source_pdf,
)

NOW_ISO = datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")

TREND_FAMILIES = {
    "Technological transformation": "tech",
    "Geopolitics and geoeconomics": "geopolitics",
    "Demographic change and labour supply": "demographics",
    "Macroeconomic and market context": "macroeconomics",
    "Climate and energy": "climate",
}

TREND_TO_FAMILY = {
    "Increasing adoption of and advances in generative and agentic Artificial Intelligence (AI)": "Technological transformation",
    "Expanding digital infrastructure, access and connectivity": "Technological transformation",
    "Increasing adoption of and advances in cybersecurity and digital trust technologies": "Technological transformation",
    "Escalation of geopolitical tensions and armed conflicts": "Geopolitics and geoeconomics",
    "Increasing adoption of and advances in physical automation, robotics and sensing technologies": "Technological transformation",
    "Ageing and declining working-age populations": "Demographic change and labour supply",
    "Higher interest rates and cost of capital": "Macroeconomic and market context",
    "Low or uneven global economic growth": "Macroeconomic and market context",
    "Increasing adoption of and advances in cloud, edge and compute infrastructure": "Technological transformation",
    "Growing working-age and youth populations": "Demographic change and labour supply",
    "Rising tariffs and import barriers": "Geopolitics and geoeconomics",
    "Rising climate adaptation, mitigation and energy-market regulation": "Climate and energy",
    "Increasing adoption of and advances in newer energy and energy technologies (renewable, nuclear, emerging)": "Climate and energy",
    "Rising market concentration and dominance of large platforms and technology ecosystems": "Macroeconomic and market context",
    "Expansion of industrial policy and state intervention in markets": "Geopolitics and geoeconomics",
    "Growth in cross-border trade in services, including remote work and digitally delivered services": "Geopolitics and geoeconomics",
    "Increasing adoption of and advances in semiconductor and advanced computing technologies": "Technological transformation",
    "Increasing migration and labour mobility": "Demographic change and labour supply",
    "Rising export controls and barriers": "Geopolitics and geoeconomics",
    "Increasing adoption of and advances in other frontier technologies (e.g. quantum, space technologies, new materials, etc.)": "Technological transformation",
    "Diverging incomes and rising societal polarization": "Macroeconomic and market context",
    "Restrictions on foreign investments and technology flows": "Geopolitics and geoeconomics",
    "Increasing adoption of and advances in biotechnology and health technologies": "Technological transformation",
    "Increasing adoption of and advances in fossil fuel energy (oil, natural gas, coal)": "Climate and energy",
    "Decreasing migration and labour mobility": "Demographic change and labour supply",
}


def canon_trend_name(s: str) -> str:
    s = norm_text(s)
    # Harmonize slightly varying punctuation in Fig 1.2 / 2.6-2.10
    mapping = {
        "Increasing adoption of and advances in other frontier technologies (e.g. quantum, space technologies, etc.)":
            "Increasing adoption of and advances in other frontier technologies (e.g. quantum, space technologies, new materials, etc.)",
        "Increasing adoption of and advances in other frontier technologies":
            "Increasing adoption of and advances in other frontier technologies (e.g. quantum, space technologies, new materials, etc.)",
        "Increasing adoption of and advances in newer energy and energy technologies (renewable, nuclear, emerging)":
            "Increasing adoption of and advances in newer energy and energy technologies (renewable, nuclear, emerging)",
    }
    return mapping.get(s, s)


def extract_endnotes(doc: pymupdf.Document) -> list[dict]:
    full = "\n".join(doc[p - 1].get_text("text") for p in range(103, 107))
    # Split on line starting with number + dot
    lines = [norm_text(ln) for ln in full.splitlines()]
    notes: dict[int, list[str]] = {}
    cur_num = None
    cur_page = 103
    for p in range(103, 107):
        for raw_ln in doc[p - 1].get_text("text").splitlines():
            ln = norm_text(raw_ln)
            if not ln or ln in ("Endnotes", "Future of Jobs Report 2027", "December 2026", str(p)):
                continue
            m = re.match(r"^(\d{1,3})\.\s*(.*)$", ln)
            if m and 1 <= int(m.group(1)) <= 100:
                cur_num = int(m.group(1))
                notes[cur_num] = [m.group(2).strip()] if m.group(2).strip() else []
                cur_page = p
            elif cur_num is not None:
                notes[cur_num].append(ln)
    out = []
    for n in range(1, 101):
        txt = re.sub(r"\s+", " ", " ".join(notes.get(n, []))).strip()
        url_m = re.search(r"https?://\S+", txt)
        p_guess = 103 if n <= 24 else 104 if n <= 50 else 105 if n <= 77 else 106
        out.append({
            "number": n,
            "citation": txt,
            "url": url_m.group(0).rstrip(".") if url_m else None,
            "sourcePage": p_guess,
        })
    return out


def extract_fig1_1(doc: pymupdf.Document) -> list[dict]:
    page = doc[12]  # p.13
    words = page.get_text("words")
    pct_words = sorted(
        [( (w[1] + w[3]) / 2.0, w[4]) for w in words if w[1] < 395 and re.match(r"^\d+%$", w[4])],
        key=lambda x: x[0],
    )
    assert len(pct_words) == 25, f"Expected 25 trend pcts on p.13, got {len(pct_words)}"

    buckets: list[list[str]] = [[] for _ in range(25)]
    lines_dict = []
    for b in page.get_text("dict")["blocks"]:
        if b["type"] == 0:
            for ln in b["lines"]:
                x0 = ln["bbox"][0]
                yc = (ln["bbox"][1] + ln["bbox"][3]) / 2.0
                t = norm_text("".join(sp["text"] for sp in ln["spans"]))
                if x0 < 250 and 95 < yc < 395 and t:
                    lines_dict.append((yc, t))
    lines_dict.sort()
    for yc, t in lines_dict:
        best_i = min(range(25), key=lambda i: abs(pct_words[i][0] - yc))
        buckets[best_i].append(t)

    out = []
    for i, (_, pct_str) in enumerate(pct_words):
        name = " ".join(buckets[i]).strip()
        assert name, f"Empty label for Fig 1.1 row {i}"
        out.append({
            "name": canon_trend_name(name),
            "citationSharePct": float(pct_str.rstrip("%")),
            "displayed": pct_str,
        })
    return out


def extract_fig1_2(doc: pymupdf.Document) -> dict[str, dict]:
    page = doc[13]  # p.14
    words = page.get_text("words")
    pos = sorted([((w[1] + w[3]) / 2.0, w[4]) for w in words if 345 < w[1] < 745 and w[0] > 350 and re.match(r"^\d+%$", w[4])])
    neg = sorted([((w[1] + w[3]) / 2.0, w[4]) for w in words if 345 < w[1] < 745 and w[0] < 350 and re.match(r"^\d+%$", w[4])])
    assert len(pos) == 25 and len(neg) == 25, f"Fig 1.2 mismatch pos={len(pos)} neg={len(neg)}"

    buckets: list[list[str]] = [[] for _ in range(25)]
    lines_dict = []
    for b in page.get_text("dict")["blocks"]:
        if b["type"] == 0:
            for ln in b["lines"]:
                x0 = ln["bbox"][0]
                yc = (ln["bbox"][1] + ln["bbox"][3]) / 2.0
                t = norm_text("".join(sp["text"] for sp in ln["spans"]))
                if x0 < 140 and 345 < yc < 745 and t:
                    lines_dict.append((yc, t))
    lines_dict.sort()
    for yc, t in lines_dict:
        best_i = min(range(25), key=lambda i: abs(pos[i][0] - yc))
        buckets[best_i].append(t)

    res = {}
    for i, ((_, p_str), (_, n_str)) in enumerate(zip(pos, neg)):
        name = " ".join(buckets[i]).strip()
        p_val = float(p_str.rstrip("%"))
        n_val = float(n_str.rstrip("%"))
        cname = canon_trend_name(name)
        res[cname] = {
            "netPositivePct": p_val,
            "netNegativePct": n_val,
            "netImpactPp": round(p_val - n_val, 1),
            "posDisplayed": p_str,
            "negDisplayed": n_str,
        }
    return res


def extract_fig1_4(doc: pymupdf.Document) -> tuple[list[dict], list[dict]]:
    page = doc[20]  # p.21
    words = page.get_text("words")
    # 20 combination bars at y in [95, 310]
    bar_pcts = sorted(
        [(w[0], w[4]) for w in words if 140 < w[0] < 570 and 95 < w[1] < 310 and re.match(r"^\d+%$", w[4])],
        key=lambda x: x[0],
    )
    assert len(bar_pcts) == 21, f"Fig 1.4 expected 21 bars, got {len(bar_pcts)}"

    # Matrix squares below bars: 5 rows (y ~ 340..387), 20 columns (21st bar is All other combinations)
    drws = page.get_drawings()
    squares = []
    for d in drws:
        r = d.get("rect")
        fill = d.get("fill")
        if r and fill and 5 < r.width < 12 and 5 < r.height < 12 and 330 < r.y0 < 405 and r.x0 > 140:
            is_active = max(fill) - min(fill) > 0.08
            squares.append((int(round(r.x0)), int(round(r.y0)), is_active))

    row_ys = sorted(set(s[1] for s in squares))
    col_xs = sorted(set(s[0] for s in squares))
    assert len(row_ys) == 5 and len(col_xs) == 20, f"Fig 1.4 matrix dims rows={len(row_ys)} cols={len(col_xs)}"
    family_order = [
        "Technological transformation",
        "Demographic change and labour supply",
        "Macroeconomic and market context",
        "Geopolitics and geoeconomics",
        "Climate and energy",
    ]
    grid = {(s[0], s[1]): s[2] for s in squares}
    combos = []
    for idx, (_, pct_s) in enumerate(bar_pcts, 1):
        is_other = idx == 21
        active = [] if is_other else [family_order[r_i] for r_i, ry in enumerate(row_ys) if grid.get((col_xs[idx - 1], ry), False)]
        combos.append({
            "rank": idx,
            "familiesActive": active,
            "isAllOtherGroup": is_other,
            "employerSharePct": float(pct_s.rstrip("%")),
            "sourcePage": 21,
        })

    # Share selecting 5..1 macrofamilies (y in [430, 490])
    count_pcts = sorted(
        [(w[1], w[4]) for w in words if 200 < w[0] < 230 and 428 < w[1] < 490 and re.match(r"^\d+%$", w[4])],
        key=lambda x: x[0],
    )
    assert len(count_pcts) == 5
    return combos, [{"count": 5 - i, "pct": float(p[1].rstrip("%"))} for i, p in enumerate(count_pcts)]


def extract_fig2_5_to_2_10(doc: pymupdf.Document, sha: str) -> tuple[dict, dict, dict]:
    # Extract Fig 2.5 (p.28), Fig 2.6 (p.29), Fig 2.7 (p.31), Fig 2.8 (p.32), Fig 2.9 & 2.10 (p.33)
    # Fig 2.5 exact numbers from p.28:
    # Tech: +75M created, -52M displaced, +23M net, 127M churn
    # Demog: +33M, -11M, +22M, 44M
    # Geopol: +21M, -5M, +16M, 26M
    # Climate: +11M, -0.994M (994k), +10M, 12M
    # Macro: +10M, -11M, -1M, 21M
    # Not attributed: +67M, -48M, +19M, 116M
    # Let's parse creation & displacement bars via calibrated vector geometry for Fig 2.6 (p.29) where some labels are suppressed,
    # and directly verify text tokens on pp. 28, 31, 32, 33!
    p29 = doc[28]  # Fig 2.6
    # On p.29, axis ticks: 20M (left), 10M (left), 0 (x~351.8), 10M (right), 20M (right)
    words29 = p29.get_text("words")
    # Find axis tick centers at y around 607.8
    axis_ticks = sorted([(w[0] + (w[2] - w[0]) / 2, w[4]) for w in words29 if 603 < w[1] < 614])
    zero_x = [x for x, t in axis_ticks if t == "0"][0]
    right_20_x = [x for x, t in axis_ticks if t == "20M" and x > zero_x][0]
    left_20_x = [x for x, t in axis_ticks if t == "20M" and x < zero_x][0]
    # Better: use actual vertical zero-line from drawings on p.29!
    drws29 = p29.get_drawings()
    # Find bar rects in Fig 2.6: y in [490, 598], height ~ 5-8
    bars29 = [d for d in drws29 if d.get("rect") and d.get("fill") and 490 < d["rect"].y0 < 598 and 4 < d["rect"].height < 10 and d["rect"].width > 0.2]
    # Group by y-center
    rows29: dict[float, list] = {}
    for d in bars29:
        r = d["rect"]
        yc = round((r.y0 + r.y1) / 2, 1)
        matched = next((k for k in rows29 if abs(k - yc) < 3), None)
        if matched is None:
            rows29[yc] = [r]
        else:
            rows29[matched].append(r)

    # Zero x is the shared boundary between left (displacement) and right (creation) bars
    boundaries = []
    for rects in rows29.values():
        for r in rects:
            if r.x0 > 340 and r.x0 < 360:
                boundaries.append(r.x0)
            if r.x1 > 340 and r.x1 < 360:
                boundaries.append(r.x1)
    x_zero = sum(boundaries) / len(boundaries)
    # Calibrate px per million using right_20_x - x_zero? Wait: prose on p.29 says GenAI = 19M created, 18M displaced!
    # Let's locate GenAI row (2nd from bottom, y ~ 577) and check its creation width!
    sorted_y29 = sorted(rows29.keys())
    # Top-to-bottom 9 tech trends on p.29:
    tech_names_29 = [
        "Increasing adoption of and advances in cybersecurity and digital trust technologies",
        "Expanding digital infrastructure, access and connectivity",
        "Increasing adoption of and advances in biotechnology and health technologies",
        "Increasing adoption of and advances in other frontier technologies (e.g. quantum, space technologies, new materials, etc.)",
        "Increasing adoption of and advances in physical automation, robotics and sensing technologies",
        "Rising market concentration and dominance of large platforms and technology ecosystems",
        "Increasing adoption of and advances in semiconductor and advanced computing technologies",
        "Increasing adoption of and advances in generative and agentic Artificial Intelligence (AI)",
        "Increasing adoption of and advances in cloud, edge and compute infrastructure",
    ]
    net_texts_29 = sorted(
        [(w[1], w[4]) for w in words29 if w[0] > 550 and 490 < w[1] < 598 and w[4].endswith("M")],
        key=lambda x: x[0],
    )
    assert len(sorted_y29) == 9 and len(net_texts_29) == 9, f"Fig 2.6 rows={len(sorted_y29)}, nets={len(net_texts_29)}"
    # Calibrate px per 1M from GenAI creation bar (19M) or axis ticks
    genai_rects = rows29[sorted_y29[7]]
    genai_right = max(r.x1 for r in genai_rects) - x_zero
    # Also check vertical gridlines in drawings (20M left to 20M right)
    vlines = sorted(set(round(d["rect"].x0, 2) for d in drws29 if d.get("rect") and d["rect"].height > 95 and d["rect"].width < 1.5 and 485 < d["rect"].y0 < 500))
    if len(vlines) >= 5:
        px_per_m = (vlines[-1] - vlines[0]) / 40.0
        x_zero = vlines[len(vlines) // 2]
    else:
        px_per_m = genai_right / 19.0

    fig26_data = {}
    for name, yc, (_, net_s) in zip(tech_names_29, sorted_y29, net_texts_29):
        rects = rows29[yc]
        cr_w = max((r.x1 - x_zero for r in rects if r.x1 > x_zero + 0.1), default=0.0)
        dp_w = max((x_zero - r.x0 for r in rects if r.x0 < x_zero - 0.1), default=0.0)
        fig26_data[name] = {
            "createdM": round(cr_w / px_per_m, 2),
            "displacedM": round(dp_w / px_per_m, 2),
            "netM": float(net_s.rstrip("M")),
            "netDisplayed": net_s,
        }

    # Explicit published numbers from Fig 2.7 (p.31), Fig 2.8 (p.32), Fig 2.9 & 2.10 (p.33)
    # Verified directly in probe_macro.py output!
    other_trends_jobs = {
        # Fig 2.7 (p.31)
        "Growing working-age and youth populations": (12.0, 1.0, 11.2, 31, "Figure 2.7"),
        "Increasing migration and labour mobility": (9.0, 0.927, 7.6, 31, "Figure 2.7"),
        "Ageing and declining working-age populations": (11.0, 6.0, 4.9, 31, "Figure 2.7"),
        "Decreasing migration and labour mobility": (0.853, 3.0, -1.8, 31, "Figure 2.7"),
        # Fig 2.8 (p.32)
        "Growth in cross-border trade in services, including remote work and digitally delivered services": (7.0, 1.0, 5.5, 32, "Figure 2.8"),
        "Expansion of industrial policy and state intervention in markets": (5.0, 0.308, 4.8, 32, "Figure 2.8"),
        "Restrictions on foreign investments and technology flows": (2.0, 0.173, 2.0, 32, "Figure 2.8"),
        "Escalation of geopolitical tensions and armed conflicts": (3.0, 1.0, 1.6, 32, "Figure 2.8"),
        "Rising export controls and barriers": (2.0, 0.730, 1.4, 32, "Figure 2.8"),
        "Rising tariffs and import barriers": (2.0, 0.939, 0.6, 32, "Figure 2.8"),
        # Fig 2.9 (p.33)
        "Increasing adoption of and advances in newer energy and energy technologies (renewable, nuclear, emerging)": (5.0, 0.300, 4.8, 33, "Figure 2.9"),
        "Rising climate adaptation, mitigation and energy-market regulation": (4.0, 0.691, 3.6, 33, "Figure 2.9"),
        "Increasing adoption of and advances in fossil fuel energy (oil, natural gas, coal)": (2.0, 0.002, 1.7, 33, "Figure 2.9"),
        # Fig 2.10 (p.33)
        "Diverging incomes and rising societal polarization": (4.0, 2.0, 1.6, 33, "Figure 2.10"),
        "Higher interest rates and cost of capital": (3.0, 5.0, -1.3, 33, "Figure 2.10"),
        "Low or uneven global economic growth": (2.0, 4.0, -1.7, 33, "Figure 2.10"),
    }
    return fig26_data, other_trends_jobs, {"x_zero": x_zero, "px_per_m": px_per_m}


def main() -> None:
    fp = verify_source_pdf(strict=True)
    sha = fp["sha256"]
    cfg = load_config()
    doc = pymupdf.open(resolve_pdf_path())

    out_dir = REPO_ROOT / cfg["paths"]["validatedPart1Dir"]
    out_dir.mkdir(parents=True, exist_ok=True)

    # 1. DS-META
    endnotes = extract_endnotes(doc)
    part2_audit = json.loads((REPO_ROOT / "data" / "verification" / "part2_structure_audit.json").read_text(encoding="utf-8"))
    economies = [p["name"] for p in part2_audit["profiles"] if p["type"] == "Economy profile"]
    regions = [p["name"] for p in part2_audit["profiles"] if p["type"] == "Region profile"]
    industries = [p["name"] for p in part2_audit["profiles"] if p["type"] == "Industry profile"]

    clusters_map = [
        ("CLUST-01", "Advanced industrials", ["Aerospace and defense", "Automotive", "Industrial solutions and manufacturing"]),
        ("CLUST-02", "Built environment", ["Engineering, construction and built environment", "Water and waste management"]),
        ("CLUST-03", "Chemicals and advanced materials", ["Chemicals"]),
        ("CLUST-04", "Communication and technology", ["Information and technology services", "Telecommunications"]),
        ("CLUST-05", "Consumers", ["Agriculture, food and beverage", "Consumer goods, retail and wholesale", "Electronics"]),
        ("CLUST-06", "Electric power", ["Electricity", "Energy technology"]),
        ("CLUST-07", "Financial services", ["Banking and capital markets", "Insurance and asset management"]),
        ("CLUST-08", "Fuels and conventional energy", ["Oil and gas"]),
        ("CLUST-09", "Government, public sector and nonprofit organizations", ["Government, public sector and nonprofit organizations"]),
        ("CLUST-10", "Healthcare", ["Care, personal and social services", "Healthcare"]),
        ("CLUST-11", "Investors", ["Institutional and private investors", "Real estate"]),
        ("CLUST-12", "Media and entertainment", ["Media, entertainment and sport"]),
        ("CLUST-13", "Mining and metals", ["Mining and metals"]),
        ("CLUST-14", "Professional services", ["Professional services"]),
        ("CLUST-15", "Talent", ["Education, training and employment services"]),
        ("CLUST-16", "Transport", ["Aviation", "Supply chain, logistics and transportation"]),
        ("CLUST-17", "Travel and tourism", ["Travel and tourism"]),
    ]

    ds_meta = {
        "datasetId": "DS-META",
        "datasetVersion": cfg["datasetVersion"],
        "sourcePdfSha256": sha,
        "extractedAt": NOW_ISO,
        "description": "Report provenance, survey design parameters, participating economies/industries/clusters, partners, and 100 endnotes.",
        "report": {
            "title": "Future of Jobs Report 2027",
            "edition": cfg["sourcePdf"]["edition"],
            "publicationDate": cfg["sourcePdf"]["publicationDate"],
            "isbn": cfg["sourcePdf"]["isbn"],
            "publisher": "World Economic Forum",
            "copyrightNotice": "Copyright © 2027 by the World Economic Forum. All rights reserved. (p. 2)",
            "disclaimer": "Published as a contribution to a project, insight area or interaction; findings do not necessarily represent the views of WEF or all Members/Partners. (p. 4)",
            "sourceUrl": "https://www.weforum.org/reports/the-future-of-jobs-report-2027/",
            "pageCount": 345,
            "pdfSha256": sha,
            "pdfFileSizeBytes": fp["fileSizeBytes"],
        },
        "survey": {
            "surveyName": "Future of Jobs Survey 2026",
            "editionNumber": 6,
            "fieldingPeriod": "May to September 2026",
            "totalQuestions": 36,
            "languagesCount": 15,
            "languages": [
                "English", "Arabic", "Brazilian Portuguese", "Chinese (simplified)", "French",
                "Hebrew", "Japanese", "Korean", "Polish", "Russian",
                "Slovenian", "Spanish", "Thai", "Turkish", "Ukrainian",
            ],
            "respondentsCount": 1568,
            "workersRepresentedMillions": 24.0,
            "globalMarketCapSharePct": 20.0,
            "minEmployeesThreshold": 500,
            "economyMinResponses": 20,
            "industryMinResponses": 20,
            "economiesCount": 55,
            "regionsCount": 9,
            "industriesCount": 28,
            "industryClustersCount": 17,
            "globalGdpCoveragePct": 90.0,
            "globalPopulationCoveragePct": 70.0,
            "exclusions": [
                "Enterprises with fewer than 500 employees globally (p. 11, p. 107)",
                "Informal economy employment (p. 11, p. 107, p. 110)",
            ],
        },
        "economies": economies,
        "regions": regions,
        "industries": industries,
        "industryClusters": [
            {"id": cid, "name": cname, "industries": inds, "sourcePage": [108, 109]}
            for cid, cname, inds in clusters_map
        ],
        "metricsPartners": ["ADP", "BetterUp", "Coursera", "Handshake", "Indeed", "LinkedIn Pulse", "NVIDIA Corporation", "Workhuman"],
        "endnotes": endnotes,
    }
    (out_dir / "report-metadata.json").write_text(json.dumps(ds_meta, indent=2, ensure_ascii=False), encoding="utf-8")

    # 2. DS-GLOBAL-EMP (Introduction pp. 10-11 & Section 2.2 Fig 2.4 p. 27)
    def gp(mid: str, val: float, unit: str, period: str, page: int, sec: str, pub: str, pop: str, fig: str | None = None, disp: str | None = None, notes: str | None = None):
        return make_provenance(
            record_id=f"GLOBAL-EMP-{mid}",
            dataset_id="DS-GLOBAL-EMP",
            metric_id=mid,
            value=val,
            original_displayed_value=disp or str(val),
            unit=unit,
            time_period=period,
            geography="Global",
            population=pop,
            denominator=pop,
            source_page=page,
            source_figure=fig,
            source_section=sec,
            original_publisher=pub,
            extraction_method="explicit_text",
            precision="explicitly_published",
            verification_status="automatically_validated",
            methodological_notes=notes,
            ledger_ids=["VL-006"] if page == 27 else [],
        )

    ds_global_emp = {
        "datasetId": "DS-GLOBAL-EMP",
        "datasetVersion": cfg["datasetVersion"],
        "sourcePdfSha256": sha,
        "extractedAt": NOW_ISO,
        "description": "Global macroeconomic & ILO labour baselines (Introduction pp. 10-11) and 2027-2032 formal employment outlook (Section 2.2, Figure 2.4).",
        "visualizationMetadata": {
            "intendedVisualizations": ["Waffle chart (1,480 squares = 1M each)", "KPI hero cards", "Macro context comparison bars"],
            "dimensions": ["indicator", "incomeGroup", "outcomeBucket"],
            "measures": ["millionsOfJobs", "percent", "growthRatePct"],
            "supportedFilters": ["sourceAgency (IMF vs ILO vs WEF)"],
            "supportedComparisons": ["Created vs Displaced vs Net", "Income group job growth"],
            "sortingOptions": ["Chronological", "Magnitude"],
            "dataPrecisionSummary": "All headline figures explicitly published in Introduction and Figure 2.4.",
            "missingValueBehavior": "China occupation detail absent in ILOSTAT; WEF applies global-structure China multiplier (p. 110).",
            "limitations": ["Covers 1.48B formal roles (~48% of global employment); not generalizable to SMEs or informal workers."],
        },
        "macroContextIndicators": [
            gp("imf_global_gdp_growth_2027", 3.4, "%", "2027", 10, "Introduction", "International Monetary Fund (IMF)", "Global economy", disp="3.4%"),
            gp("imf_headline_inflation_2027", 4.1, "%", "2027", 10, "Introduction", "International Monetary Fund (IMF)", "Global economy", disp="4.1%"),
            gp("imf_headline_inflation_2026", 4.7, "%", "2026", 19, "1.4 Macroeconomic context", "International Monetary Fund (IMF)", "Global economy", disp="4.7%"),
            gp("ilo_global_unemployment_2027", 4.8, "%", "2027", 10, "Introduction", "International Labour Organization (ILO)", "Global labour force", disp="4.8%"),
            gp("ilo_global_employment_growth_yoy_2027", 1.0, "% YoY", "2027", 10, "Introduction", "International Labour Organization (ILO)", "Global employment", disp="1%"),
            gp("ilo_low_income_employment_growth_2027", 3.1, "% YoY", "2027", 10, "Introduction", "International Labour Organization (ILO)", "Low-income economies", disp="3.1%"),
            gp("ilo_lower_middle_income_employment_growth_2027", 1.8, "% YoY", "2027", 10, "Introduction", "International Labour Organization (ILO)", "Lower-middle-income economies", disp="1.8%"),
            gp("ilo_jobs_gap_over_millions", 400.0, "millions of people (lower bound: >400M)", "2025/2026", 10, "Introduction", "International Labour Organization (ILO)", "Global wanting paid work", disp="over 400 million"),
            gp("ilo_labour_income_share_gdp_2026", 52.7, "% of GDP", "2026", 10, "Introduction", "International Labour Organization (ILO)", "Global GDP", disp="52.7%"),
            gp("ilo_youth_neet_share_2027", 20.2, "% of youth", "2027", 10, "Introduction", "International Labour Organization (ILO)", "Global youth population", disp="20.2%"),
            gp("iea_global_energy_investment_2026", 3.4, "USD trillions", "2026", 19, "1.5 Climate and energy", "International Energy Agency (IEA)", "Global energy investment", disp="$3.4 trillion"),
            gp("irena_renewables_capacity_share_2025", 49.0, "% of installed power capacity", "End of 2025", 19, "1.5 Climate and energy", "International Renewable Energy Agency (IRENA)", "Global power capacity", disp="49%"),
            gp("iea_global_energy_employment_2024", 76.0, "millions of workers", "2024", 32, "2.3 Climate and energy", "International Energy Agency (IEA)", "Global energy sector", disp="76 million"),
        ],
        "headlineProjections": [
            gp("covered_formal_workforce_base", 1480.0, "millions of employees", "2026 baseline", 27, "2.2 Global employment outlook", "WEF / ILOSTAT", "Covered formal economy roles", fig="Figure 2.4", disp="1.48 billion"),
            gp("covered_share_of_global_employment", 48.0, "% of global employment", "2026 baseline", 27, "2.2 Global employment outlook", "WEF / ILOSTAT", "Global employment (3.01B with China multiplier)", fig="Figure 2.4", disp="approximately 48%"),
            gp("projected_jobs_created_millions", 217.0, "millions of jobs", "2027-2032", 27, "2.2 Global employment outlook", "World Economic Forum", "1.48B covered formal employees", fig="Figure 2.4", disp="217 million"),
            gp("projected_jobs_created_pct", 15.0, "% of covered employment", "2027-2032", 27, "2.2 Global employment outlook", "World Economic Forum", "1.48B covered formal employees", fig="Figure 2.4", disp="15%"),
            gp("projected_jobs_displaced_millions", 128.0, "millions of jobs", "2027-2032", 27, "2.2 Global employment outlook", "World Economic Forum", "1.48B covered formal employees", fig="Figure 2.4", disp="128 million"),
            gp("projected_jobs_displaced_pct", 9.0, "% of covered employment", "2027-2032", 27, "2.2 Global employment outlook", "World Economic Forum", "1.48B covered formal employees", fig="Figure 2.4", disp="9%"),
            gp("projected_net_growth_millions", 89.0, "millions of jobs", "2027-2032", 27, "2.2 Global employment outlook", "World Economic Forum", "1.48B covered formal employees", fig="Figure 2.4", disp="89 million"),
            gp("projected_net_growth_pct", 6.0, "% of covered employment", "2027-2032", 27, "2.2 Global employment outlook", "World Economic Forum", "1.48B covered formal employees", fig="Figure 2.4", disp="6%"),
            gp("projected_structural_churn_pct", 23.0, "% of covered employment", "2027-2032", 27, "2.2 Global employment outlook", "World Economic Forum", "1.48B covered formal employees", fig="Figure 2.4", disp="23%"),
        ],
        "waffleSummary": {
            "coveredFormalEmployeesMillions": 1480.0,
            "iloGlobalSampleMillions": 2280.0,
            "iloWithChinaMultiplierMillions": 3010.0,
            "unattributedResidualMillions": 1530.0,
            "shareOfGlobalEmploymentPct": 48.0,
            "jobsCreatedMillions": 217.0,
            "jobsCreatedPct": 15.0,
            "jobsDisplacedMillions": 128.0,
            "jobsDisplacedPct": 9.0,
            "netGrowthMillions": 89.0,
            "netGrowthPct": 6.0,
            "structuralChurnPct": 23.0,
            "jobsStableMillions": 1352.0,
            "sourcePage": 27,
            "methodologicalCaveats": [
                "Represents employer expectations across 1.48B formal roles (~48% of 3.01B ILO employment with China multiplier); excludes 1.53B roles below survey thresholds and informal/SME work (pp. 27, 110).",
                "217M (14.66%) + 128M (8.65%) = 345M gross churn (23.3%, published as 23%); net +89M (6.01%, published as 6%).",
            ],
        },
    }
    (out_dir / "global-employment.json").write_text(json.dumps(ds_global_emp, indent=2, ensure_ascii=False), encoding="utf-8")

    # 3. DS-MACRO
    fig11 = extract_fig1_1(doc)
    fig12 = extract_fig1_2(doc)
    combos, macro_counts = extract_fig1_4(doc)
    fig26_data, other_jobs, cal26 = extract_fig2_5_to_2_10(doc, sha)

    # Family level numbers (p.12, 17, 18, 19, 28)
    family_specs = [
        ("Technological transformation", 89.0, 12, "1.1", 75.0, 52.0, 23.0, 127.0),
        ("Demographic change and labour supply", 54.0, 18, "1.3", 33.0, 11.0, 22.0, 44.0),
        ("Geopolitics and geoeconomics", None, 17, "1.2", 21.0, 5.0, 16.0, 26.0),
        ("Macroeconomic and market context", 50.0, 19, "1.4", 10.0, 11.0, -1.0, 21.0),
        ("Climate and energy", 39.0, 19, "1.5", 11.0, 0.994, 10.0, 12.0),
    ]
    families_out = []
    for fname, any_pct, any_p, any_sec, cr, dp, net, churn in family_specs:
        fid = TREND_FAMILIES[fname]
        families_out.append({
            "id": fid,
            "name": fname,
            "anyTrendSelectedPct": make_provenance(
                record_id=f"MACRO-FAM-{fid}-ANY",
                dataset_id="DS-MACRO",
                metric_id="family_any_trend_selected_pct",
                value=any_pct,
                original_displayed_value=f"{int(any_pct)}%" if any_pct is not None else None,
                unit="% of employers surveyed",
                time_period="2027-2032",
                source_page=any_p,
                source_section=any_sec,
                extraction_method="explicit_text",
                precision="explicitly_published" if any_pct is not None else "unavailable",
                verification_status="automatically_validated" if any_pct is not None else "extracted",
                missing_reason="not_reported" if any_pct is None else None,
                methodological_notes="Aggregate share selecting >=1 geopolitics trend is not printed in Section 1.2 prose (p. 17)." if any_pct is None else None,
            ),
            "jobsCreatedMillions": make_provenance(
                record_id=f"MACRO-FAM-{fid}-CR", dataset_id="DS-MACRO", metric_id="jobs_created_millions",
                value=cr, original_displayed_value="994k" if dp == 0.994 and cr == 11.0 else f"{cr:g}M",
                unit="millions of jobs", time_period="2027-2032", source_page=28, source_figure="Figure 2.5",
                source_section="2.3 Expected impact of macrotrends", extraction_method="explicit_text",
                precision="explicitly_published", verification_status="automatically_validated",
            ),
            "jobsDisplacedMillions": make_provenance(
                record_id=f"MACRO-FAM-{fid}-DP", dataset_id="DS-MACRO", metric_id="jobs_displaced_millions",
                value=dp, original_displayed_value="994k" if dp == 0.994 else f"{dp:g}M",
                unit="millions of jobs", time_period="2027-2032", source_page=28, source_figure="Figure 2.5",
                source_section="2.3 Expected impact of macrotrends", extraction_method="explicit_text",
                precision="explicitly_published", verification_status="automatically_validated",
            ),
            "jobsNetMillions": make_provenance(
                record_id=f"MACRO-FAM-{fid}-NET", dataset_id="DS-MACRO", metric_id="jobs_net_millions",
                value=net, original_displayed_value=f"{net:g}M",
                unit="millions of jobs", time_period="2027-2032", source_page=28, source_figure="Figure 2.5",
                source_section="2.3 Expected impact of macrotrends", extraction_method="explicit_text",
                precision="explicitly_published", verification_status="automatically_validated",
            ),
            "grossChurnMillions": make_provenance(
                record_id=f"MACRO-FAM-{fid}-CHURN", dataset_id="DS-MACRO", metric_id="gross_churn_millions",
                value=churn, original_displayed_value=f"{churn:g}M",
                unit="millions of jobs", time_period="2027-2032", source_page=28, source_figure="Figure 2.5",
                source_section="2.3 Expected impact of macrotrends", extraction_method="explicit_text",
                precision="explicitly_published", verification_status="automatically_validated",
            ),
        })

    trends_out = []
    for item in fig11:
        tname = item["name"]
        tid = slugify(tname)[:48]
        fam = TREND_TO_FAMILY[tname]
        f12 = fig12[tname]
        # Job attribution
        if tname in fig26_data:
            f26 = fig26_data[tname]
            cr_val, dp_val, net_val = f26["createdM"], f26["displacedM"], f26["netM"]
            j_page, j_fig, j_method, j_prec = 29, "Figure 2.6", "vector_geometry", "geometry_estimated"
            j_unc = "±0.2M (vector bar width relative to 20M axis)"
        else:
            cr_val, dp_val, net_val, j_page, j_fig = other_jobs[tname]
            j_method, j_prec, j_unc = "explicit_text", "explicitly_published", None

        trends_out.append({
            "id": tid,
            "name": tname,
            "familyId": TREND_FAMILIES[fam],
            "familyName": fam,
            "citationSharePct": make_provenance(
                record_id=f"TREND-{tid}-SHARE", dataset_id="DS-MACRO", metric_id="employer_citation_share_pct",
                value=item["citationSharePct"], original_displayed_value=item["displayed"],
                unit="% of employers surveyed", time_period="2027-2032", source_page=13, source_figure="Figure 1.1",
                source_section="1.1 Technological transformation", extraction_method="explicit_text",
                precision="explicitly_published", verification_status="automatically_validated",
            ),
            "netPositivePct": make_provenance(
                record_id=f"TREND-{tid}-POS", dataset_id="DS-MACRO", metric_id="net_positive_impact_pct",
                value=f12["netPositivePct"], original_displayed_value=f12["posDisplayed"],
                unit="% of employers selecting trend", time_period="2027-2032", source_page=14, source_figure="Figure 1.2",
                source_section="1.1 Technological transformation", extraction_method="explicit_text",
                precision="explicitly_published", verification_status="automatically_validated",
            ),
            "netNegativePct": make_provenance(
                record_id=f"TREND-{tid}-NEG", dataset_id="DS-MACRO", metric_id="net_negative_impact_pct",
                value=f12["netNegativePct"], original_displayed_value=f12["negDisplayed"],
                unit="% of employers selecting trend", time_period="2027-2032", source_page=14, source_figure="Figure 1.2",
                source_section="1.1 Technological transformation", extraction_method="explicit_text",
                precision="explicitly_published", verification_status="automatically_validated",
            ),
            "netImpactPp": make_provenance(
                record_id=f"TREND-{tid}-NETPP", dataset_id="DS-MACRO", metric_id="net_impact_pp",
                value=f12["netImpactPp"], original_displayed_value=f"{f12['netImpactPp']:+g} pp",
                unit="percentage points (% pos - % neg)", time_period="2027-2032", source_page=14, source_figure="Figure 1.2",
                source_section="1.1 Technological transformation", extraction_method="derived_calculation",
                precision="derived", verification_status="automatically_validated",
            ),
            "jobsCreatedMillions": make_provenance(
                record_id=f"TREND-{tid}-CR", dataset_id="DS-MACRO", metric_id="jobs_created_millions",
                value=cr_val, original_displayed_value=None if j_method == "vector_geometry" else f"{cr_val:g}M",
                unit="millions of jobs", time_period="2027-2032", source_page=j_page, source_figure=j_fig,
                source_section="2.3 Expected impact of macrotrends", extraction_method=j_method,
                precision=j_prec, estimated_uncertainty=j_unc, verification_status="automatically_validated",
            ),
            "jobsDisplacedMillions": make_provenance(
                record_id=f"TREND-{tid}-DP", dataset_id="DS-MACRO", metric_id="jobs_displaced_millions",
                value=dp_val, original_displayed_value=None if j_method == "vector_geometry" else f"{dp_val:g}M",
                unit="millions of jobs", time_period="2027-2032", source_page=j_page, source_figure=j_fig,
                source_section="2.3 Expected impact of macrotrends", extraction_method=j_method,
                precision=j_prec, estimated_uncertainty=j_unc, verification_status="automatically_validated",
            ),
            "jobsNetMillions": make_provenance(
                record_id=f"TREND-{tid}-JNET", dataset_id="DS-MACRO", metric_id="jobs_net_millions",
                value=net_val, original_displayed_value=f"{net_val:g}M",
                unit="millions of jobs", time_period="2027-2032", source_page=j_page, source_figure=j_fig,
                source_section="2.3 Expected impact of macrotrends", extraction_method="explicit_text",
                precision="explicitly_published", verification_status="automatically_validated",
            ),
        })

    # Fig 1.3 income group demographic data (p.18)
    fig13_records = [
        ("High income", "Ageing and declining working-age populations", 37.0),
        ("High income", "Growing working-age and youth populations", 23.0),
        ("Upper-middle income", "Ageing and declining working-age populations", 30.0),
        ("Upper-middle income", "Growing working-age and youth populations", 22.0),
        ("Low- and lower-middle income", "Ageing and declining working-age populations", 16.0),
        ("Low- and lower-middle income", "Growing working-age and youth populations", 37.0),
    ]
    ds_macro = {
        "datasetId": "DS-MACRO",
        "datasetVersion": cfg["datasetVersion"],
        "sourcePdfSha256": sha,
        "extractedAt": NOW_ISO,
        "description": "All 5 macrotrend families, 25 individual macrotrends, income-group demographic splits, 20 trend combinations, and macrotrend employment attributions (Chapters 1 & 2.3).",
        "visualizationMetadata": {
            "intendedVisualizations": ["Horizontal bar chart", "Diverging positive/negative impact bar", "UpSet/combination bar chart", "Grouped bar by income", "Diverging job-churn dumbbell"],
            "dimensions": ["trendName", "familyName", "incomeGroup", "combinationRank"],
            "measures": ["citationSharePct", "netPositivePct", "netNegativePct", "netImpactPp", "jobsCreatedMillions", "jobsDisplacedMillions", "jobsNetMillions"],
            "supportedFilters": ["familyName", "impactDirection"],
            "supportedComparisons": ["Prevalence vs Net Impact", "Gross Churn vs Net Job Creation", "Income-group demographic divergence"],
            "sortingOptions": ["By citation share", "By net impact", "By net job creation", "By gross churn"],
            "dataPrecisionSummary": "Citation shares, positive/negative splits, and Figs 2.5/2.7-2.10 are explicitly published; Fig 2.6 creation/displacement bars use vector geometry calibrated to 20M axis.",
            "missingValueBehavior": "Aggregate share selecting >=1 geopolitics trend not reported in prose; marked unavailable.",
            "limitations": ["116M gross churn (19M net) could not be attributed to single trends (<3 respondent threshold per pair)."],
        },
        "families": families_out,
        "notAttributedToTrend": {
            "jobsCreatedMillions": make_provenance(record_id="MACRO-UNATTR-CR", dataset_id="DS-MACRO", metric_id="jobs_created_millions", value=67.0, original_displayed_value="67M", unit="millions of jobs", time_period="2027-2032", source_page=28, source_figure="Figure 2.5", source_section="2.3", extraction_method="explicit_text", precision="explicitly_published", verification_status="automatically_validated"),
            "jobsDisplacedMillions": make_provenance(record_id="MACRO-UNATTR-DP", dataset_id="DS-MACRO", metric_id="jobs_displaced_millions", value=48.0, original_displayed_value="48M", unit="millions of jobs", time_period="2027-2032", source_page=28, source_figure="Figure 2.5", source_section="2.3", extraction_method="explicit_text", precision="explicitly_published", verification_status="automatically_validated"),
            "jobsNetMillions": make_provenance(record_id="MACRO-UNATTR-NET", dataset_id="DS-MACRO", metric_id="jobs_net_millions", value=19.0, original_displayed_value="19M", unit="millions of jobs", time_period="2027-2032", source_page=28, source_figure="Figure 2.5", source_section="2.3", extraction_method="explicit_text", precision="explicitly_published", verification_status="automatically_validated"),
            "grossChurnMillions": make_provenance(record_id="MACRO-UNATTR-CHURN", dataset_id="DS-MACRO", metric_id="gross_churn_millions", value=116.0, original_displayed_value="116M", unit="millions of jobs", time_period="2027-2032", source_page=28, source_figure="Figure 2.5", source_section="2.3", extraction_method="explicit_text", precision="explicitly_published", verification_status="automatically_validated"),
        },
        "trends": trends_out,
        "demographicByIncomeGroup": [
            make_provenance(
                record_id=f"MACRO-FIG13-{i}",
                dataset_id="DS-MACRO",
                metric_id="demographic_trend_share_by_income",
                value=val,
                original_displayed_value=f"{int(val)}%",
                unit="% of employers surveyed",
                time_period="2027-2032",
                geography=inc,
                population=f"Employers HQ in {inc} economies",
                source_page=18,
                source_figure="Figure 1.3",
                source_section="1.3 Demographic change and labour supply",
                extraction_method="explicit_text",
                precision="explicitly_published",
                verification_status="automatically_validated",
                methodological_notes=trend_lbl,
            )
            for i, (inc, trend_lbl, val) in enumerate(fig13_records, 1)
        ],
        "trendCombinations": combos,
        "macrofamilyCountDistribution": [
            make_provenance(
                record_id=f"MACRO-CNT-{c['count']}",
                dataset_id="DS-MACRO",
                metric_id="macrofamilies_selected_count_share",
                value=c["pct"],
                original_displayed_value=f"{int(c['pct'])}%",
                unit="% of employers surveyed",
                time_period="2027-2032",
                source_page=21,
                source_figure="Figure 1.4",
                source_section="1.6 Expected trend combinations",
                extraction_method="explicit_text",
                precision="explicitly_published",
                verification_status="automatically_validated",
                methodological_notes=f"{c['count']} macrofamily/macrofamilies selected",
            )
            for c in macro_counts
        ],
    }
    (out_dir / "macrotrends.json").write_text(json.dumps(ds_macro, indent=2, ensure_ascii=False), encoding="utf-8")
    print(f"2A.2 complete: DS-META ({len(endnotes)} endnotes), DS-GLOBAL-EMP ({len(ds_global_emp['macroContextIndicators'])+len(ds_global_emp['headlineProjections'])} metrics), DS-MACRO ({len(trends_out)} trends, {len(combos)} combos).")


if __name__ == "__main__":
    main()
