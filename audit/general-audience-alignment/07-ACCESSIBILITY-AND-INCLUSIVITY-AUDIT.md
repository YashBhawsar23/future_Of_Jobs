# 07 — Accessibility & Inclusivity Audit

> **Audit Scope:** Keyboard navigation, screen-reader semantics, touch ergonomics, reading-level inclusivity, mobile parity, ESL/non-specialist comprehension, and privacy inclusivity across [`src/`](file:///f:/Future%20of%20Work%202032/src/).

---

## 1. Automated Baseline vs. Practical Human Inclusivity

Previous stages verified zero automated `@axe-core/playwright` violations across Light/Dark themes and zero unintended horizontal overflow across `320px–1920px`. However, automated DOM rules do **not** catch interaction-model, mobile-control-visibility, touch-target, or cognitive-inclusivity defects—exactly why independent manual/human-journey review is essential.

---

## 2. Specific Accessibility & Inclusivity Findings

### A. Focus Management & Keyboard Controls (`GA-012`)
* **`Drawer` Focus Trap Missing (`Disclosure.tsx`):** Opening the mobile navigation drawer or `EvidenceDrawer` provides `Escape` key dismissal, but pressing `Tab` allows focus to escape behind the drawer backdrop into obscured page content rather than trapping focus cleanly inside the active drawer and restoring trigger focus reliably on close.
* **Custom `role="tablist"` Arrow-Key Navigation Missing:** Tab groups in [`HomeSkillsTrainingAiSection.tsx`](file:///f:/Future%20of%20Work%202032/src/features/homepage/HomeSkillsTrainingAiSection.tsx) and `DiscoverPage` use standard button clicks/Tab focus rather than WAI-ARIA Tabs Pattern Left/Right arrow navigation (`Home`/`End`, roving `tabindex`).
* **Hover-Only `Tooltip` (`PrecisionBadge`):** Explanations on precision badges open on mouse hover/desktop focus but lack explicit tap/click toggle state for mobile touchscreen visitors.
* **Range Sliders Without Stepper Buttons (`OverviewPage`):** Interactive job-creation / displacement simulation `<input type="range">` controls lack `−` / `+` button steppers or direct numeric spinbuttons, making fine 1M-unit adjustments harder for motor-impaired or touch users.

### B. Mobile Reading-Level Discoverability (`GA-006`)
* Verified live in [`06-mobile-header-no-reading-level.png`](file:///f:/Future%20of%20Work%202032/audit/general-audience-alignment/screenshots/06-mobile-header-no-reading-level.png) and [`SiteHeader.tsx`](file:///f:/Future%20of%20Work%202032/src/components/navigation/SiteHeader.tsx#L211-L219): Below `768px` (`md`), the global `ELI5 / Simplified / Detailed` segmented control disappears from the header (`hidden md:block`), and Bookmarks disappears below `640px` (`hidden sm:inline-flex`).
* While visitors can scroll down into `SiteHeader`'s hamburger menu (`Open navigation menu`), mobile users with dyslexia, low literacy, cognitive fatigue, or limited English fluency see no visible reading-simplification control upon landing.

### C. Language, Culture & Non-Specialist Inclusivity (`GA-007`, `GA-014`)
* **Reddit/Internet Acronym (`ELI5`):** Using `"ELI5"` as a primary navigation button label assumes English internet subculture familiarity (`SiteHeader.tsx:21`, `ExplanationSystem.tsx:16`).
* **Technical/Academic Leakage:** Simplified and ELI5 modes still display raw verification IDs like `(VL-010)` on [`EconomiesPage`](file:///f:/Future%20of%20Work%202032/audit/general-audience-alignment/screenshots/07-economies-default-comparison.png) and software-engineering terminology (`"boilerplate API handlers"`, `"regex"`, `"CI gates"`, `"narrow syntax skills"`) inside general workplace/student content (`stage8aAiAdapter.ts`, `OverviewPage.tsx:801`).
* **Positive Inclusivity Controls Preserved:** Zero forced accounts, zero analytics/tracking cookies, zero `localStorage` personal profiles (strictly `fw2032_theme` in `usePreferencesStore.ts`), `prefers-reduced-motion` support, skip-to-content link, tabular numerals, and Light + Dark theme support across all implemented views.
