# Wireframes: Interactive Stories, Career Navigator & Report Library (`11`–`13`)

---

## 11. Interactive Story (`/stories/:storyId`)
```text
DESKTOP (1280px)
+-----------------------------------------------------------------------+
| [Thin Reading Progress Bar ------------------------------------ 42%]  |
| Home > Stories > Workforce of 100 People          [ELI5 | Simpl | Det]|
+-----------------------------------------------------------------------+
| STORY HEADER (Centered 66ch): Display Title, Subhead, 4-min read      |
+-----------------------------------------------------------------------+
| SCROLLYTELLING SPLIT STAGE (Sticky Right Graphic)                     |
| Narrative Column (42%)           | Sticky Visual Frame (58%)          |
| +------------------------------+ | +--------------------------------+ |
| | Beat 1: Meet 100 workers...  | | | [10x10 Waffle Grid Animated]   | |
| +------------------------------+ | |                                | |
| | Beat 2: 36 stay steady...    | | |  36 Neutral | 31 Upskilled     | |
| +------------------------------+ | |  19 Reskilled | 14 Unreached!  | |
| | [Prev Beat] [Beat 2/5] [Next]| | |  [Data Table] [Evidence: p.58] | |
+-----------------------------------------------------------------------+
| [Methodological Scope Note] -> [3 Key Takeaways] -> [Next Story / CTA]|
+-----------------------------------------------------------------------+

MOBILE (375px): Visual Stage pins compactly (`38vh`) at top below header
while narrative beat cards scroll naturally underneath (`Prev/Next` btns).
```

## 12. Career Navigator (`/career-navigator`)
```text
DESKTOP (1280px)
+-----------------------------------------------------------------------+
| H1: Career Navigator   [Privacy: 100% Local Browser — Zero Tracking]  |
| Stepper: (1) Context -> (2) Role -> (3) Skills -> (4) Pace & Output   |
+-----------------------------------------------------------------------+
| INPUT WIZARD CARD (Max 760px centered, ALL OPTIONAL / NEUTRAL DEFAULTS) |
| Economy [Optional / Global v] | Role [Choose role/family v] | Skills [Pick]|
| Quick Examples: (Nurse) (Construction) (Retail) (Delivery) (Developer)  |
| Weekly Time: (2h) (5h) (10h+)   | [Generate Exploration] [Reset]      |
+-----------------------------------------------------------------------+
| STRICT 4-ZONE RESULTS CANVAS                                          |
| [Zone 1: WEF 2027 Report Facts]  | [Zone 2: Skill Gap Guidance]       |
| (Exact role outlook, country     | (App-generated qualitative tags;   |
|  context if selected, VL-008)    |  ZERO fabricated numeric % scores!) |
|----------------------------------+------------------------------------|
| [Zone 3: Illustrative Study Plan]| [Zone 4: External Research Needed] |
| (Badged: App Demo, Not WEF Fact) | (Salaries, local degrees, visas)   |
+-----------------------------------------------------------------------+
```

## 13. Report Library (`/report/:chapterId/:sectionId`)
```text
DESKTOP (1280px)
+-----------------------------------------------------------------------+
| H1: Report Library (Pages 1–345)   [Coverage: 100% Pages Accounted]   |
+-----------------------------------------------------------------------+
| Left Chapter Tree (280px sticky) | Main Section View (fluid max 900px)|
| > Front Matter & Key Findings    | Chapter 3: Skills Outlook (p.34-63)|
| * Chapter 3: Skills (Active)     | [Progress: Read / Bookmark]        |
|   - 3.1 Core & Rising Skills     | Original Educational Summary (L1-3)|
|   - 3.2 Industry Heatmaps        | Embedded Interactive ChartFrames   |
|   - 3.3 Training & ROI           |   [Fig 3.3] [Fig 3.4 ~] [Fig 3.15] |
| > Part II: 109 Profiles          | Source Reference Strip (pp.34-53)  |
| > Methodology & Endnotes         | [Prev Section]      [Next Section] |
+-----------------------------------------------------------------------+
```
