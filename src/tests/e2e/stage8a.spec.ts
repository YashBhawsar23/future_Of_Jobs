import { existsSync, mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Locator, type Page } from '@playwright/test';

const SCREENSHOT_DIR = resolve(process.cwd(), 'audit/screenshots/stage8a-refinement');
const CAPTURE = process.env.CAPTURE_STAGE8AR === '1';

const ALL_VIEWPORTS = [
  { name: '320px', width: 320, height: 760 },
  { name: '375px', width: 375, height: 800 },
  { name: '390px', width: 390, height: 844 },
  { name: '430px', width: 430, height: 932 },
  { name: '768px', width: 768, height: 1024 },
  { name: '1024px', width: 1024, height: 800 },
  { name: '1280px', width: 1280, height: 840 },
  { name: '1440px', width: 1440, height: 960 },
  { name: '1920px', width: 1920, height: 1080 },
];

async function setThemeAndLevel(
  page: Page,
  theme: 'light' | 'dark',
  level: 'eli5' | 'simplified' | 'detailed' = 'simplified',
) {
  await page.evaluate(
    ({ th, lvl }) => {
      localStorage.setItem(
        'fw2032_preferences',
        JSON.stringify({
          state: { theme: th, explanationLevel: lvl, bookmarks: [] },
          version: 0,
        }),
      );
      localStorage.setItem('fw2032_theme', th);
      document.documentElement.dataset.theme = th;
      document.documentElement.style.colorScheme = th;
    },
    { th: theme, lvl: level },
  );
}

/**
 * Approved Playwright tall-element screenshot helper: suspends sticky <header>
 * ONLY during the element crop stitch and restores immediately, preserving
 * production sticky navigation behavior.
 */
async function captureElementWithoutStickyOverlay(
  page: Page,
  locator: Locator,
  path: string,
) {
  await page.evaluate(() => {
    const h = document.querySelector('header');
    if (h) {
      h.setAttribute('data-prev-pos', h.style.position || '');
      h.style.position = 'static';
    }
    const nav = document.querySelector('nav[aria-label="On this page"]');
    if (nav instanceof HTMLElement) {
      nav.setAttribute('data-prev-pos', nav.style.position || '');
      nav.style.position = 'static';
    }
  });
  try {
    await locator.screenshot({ path });
  } finally {
    await page.evaluate(() => {
      const h = document.querySelector('header');
      if (h) {
        h.style.position = h.getAttribute('data-prev-pos') ?? '';
        h.removeAttribute('data-prev-pos');
      }
      const nav = document.querySelector('nav[aria-label="On this page"]');
      if (nav instanceof HTMLElement) {
        nav.style.position = nav.getAttribute('data-prev-pos') ?? '';
        nav.removeAttribute('data-prev-pos');
      }
    });
  }
}

async function assertScaleTrackGeometry(container: Locator, expectedBenchmarkPct: number | null) {
  const geom = await container.evaluate((el, benchPct) => {
    const track = el.querySelector('[data-plot-track="true"]');
    const axis = el.querySelector('[data-axis-scale="true"]');
    if (!track || !axis) return { ok: false };
    const tr = track.getBoundingClientRect();
    const ar = axis.getBoundingClientRect();
    const benchEl = track.querySelector('[data-benchmark-marker="true"]');
    const ticks: Record<string, number> = {};
    for (const t of ['0', '25', '50', '75', '100']) {
      const tickEl = axis.querySelector(`[data-axis-tick="${t}"]`);
      if (tickEl) ticks[t] = tickEl.getBoundingClientRect().left;
    }
    return {
      ok: true,
      trackLeft: tr.left,
      trackRight: tr.right,
      trackWidth: tr.width,
      axisLeft: ar.left,
      axisRight: ar.right,
      ticks,
      benchCenter: benchEl
        ? benchEl.getBoundingClientRect().left + benchEl.getBoundingClientRect().width / 2
        : null,
      expectedBenchX: benchPct !== null ? tr.left + (benchPct / 100) * tr.width : null,
    };
  }, expectedBenchmarkPct);

  expect(geom.ok).toBe(true);
  if (!geom.ok || geom.trackWidth === undefined) return;
  expect(geom.trackWidth).toBeGreaterThan(80);
  expect(Math.abs((geom.axisLeft ?? 0) - (geom.trackLeft ?? 0))).toBeLessThanOrEqual(2.5);
  expect(Math.abs((geom.axisRight ?? 0) - (geom.trackRight ?? 0))).toBeLessThanOrEqual(2.5);
  for (const t of ['0', '25', '50', '75', '100']) {
    const expectedX = (geom.trackLeft ?? 0) + (Number(t) / 100) * geom.trackWidth;
    expect(Math.abs((geom.ticks?.[t] ?? -999) - expectedX)).toBeLessThanOrEqual(2.5);
  }
  if (geom.benchCenter !== null && geom.expectedBenchX !== null) {
    expect(Math.abs(geom.benchCenter - geom.expectedBenchX)).toBeLessThanOrEqual(2.5);
  }
}

test.describe('Stage 8A — AI & Automation Explorer E2E, Accessibility & Responsive Verification', () => {
  test('verifies /ai datasets, DOM geometry, interactive controls, reading levels, Light/Dark axe-core, and captures 24 visual artifacts', async ({
    page,
  }) => {
    test.setTimeout(180_000);
    if (CAPTURE && !existsSync(SCREENSHOT_DIR)) mkdirSync(SCREENSHOT_DIR, { recursive: true });

    const requestedUrls: string[] = [];
    page.on('request', (req) => requestedUrls.push(req.url()));

    await page.setViewportSize({ width: 1440, height: 960 });

    // Legacy redirect check (/ai-automation -> /ai)
    await page.goto('/ai-automation');
    await page.waitForURL('**/ai');
    await expect(page.getByRole('heading', { level: 1 })).toContainText(
      /Will AI replace your job — or change how you work\?/i,
    );
    await expect(page.locator('#ai-indicators')).toBeVisible();

    // Confirm zero individual Part II profile JSONs were preloaded
    expect(
      requestedUrls.some(
        (u) => u.includes('/data/part2/economies/') || u.includes('/data/part2/industries/'),
      ),
    ).toBe(false);

    // Sticky header + Sticky jump-nav anchor clearance
    await page.locator('nav[aria-label="On this page"] a[href="#ai-task-scenario"]').click();
    await page.waitForTimeout(350);
    const scenarioGap = await page.evaluate(() => {
      const nav = document.querySelector('nav[aria-label="On this page"]');
      const header = document.querySelector('header');
      const bottomEdge = Math.max(
        header ? header.getBoundingClientRect().bottom : 0,
        nav ? nav.getBoundingClientRect().bottom : 0,
      );
      const sec = document.querySelector('#ai-task-scenario');
      if (!sec) return -999;
      return sec.getBoundingClientRect().top - bottomEdge;
    });
    expect(scenarioGap).toBeGreaterThanOrEqual(-2);

    // Return to top for clean hero & full-page light capture
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(200);

    // Light theme axe-core scan
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);

    // DOM geometric verification across shared scale tracks
    await assertScaleTrackGeometry(page.locator('#ai-automation-vs-augmentation'), null);
    await assertScaleTrackGeometry(page.locator('#ai-industries'), 60.1);
    await assertScaleTrackGeometry(page.locator('#ai-geographies'), 60.1);
    await assertScaleTrackGeometry(page.locator('#ai-skills-prep'), null);

    // Verify dynamic pp vs % axis tick labels on Skills section
    await expect(page.locator('#ai-skills-prep')).toContainText('75 pp');
    await page
      .locator('#ai-skills-prep')
      .getByRole('radio', { name: /Core Skill Importance/i })
      .click();
    await expect(page.locator('#ai-skills-prep')).toContainText('75%');
    await page
      .locator('#ai-skills-prep')
      .getByRole('radio', { name: /Rising Net Change/i })
      .click();

    // Diverging Fig 2.6 alignment check
    const divDiff = await page.locator('#ai-employment-impact').evaluate((el) => {
      const zeroTick = el.querySelector('[data-diverging-tick="0"]');
      const zeroLine = el.querySelector('[data-diverging-zero="true"]');
      if (!zeroTick || !zeroLine) return 999;
      return Math.abs(
        zeroTick.getBoundingClientRect().left -
          (zeroLine.getBoundingClientRect().left + zeroLine.getBoundingClientRect().width / 2),
      );
    });
    expect(divDiff).toBeLessThanOrEqual(2.5);

    if (CAPTURE) {
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.waitForTimeout(150);
      await page.screenshot({ path: resolve(SCREENSHOT_DIR, '03-hero-simplified-light.png') });
      await page.screenshot({ path: resolve(SCREENSHOT_DIR, '25-desktop-1440-light.png') });
      await captureElementWithoutStickyOverlay(
        page,
        page.locator('#ai-indicators'),
        resolve(SCREENSHOT_DIR, '01-headline-kpis-light.png'),
      );
      await captureElementWithoutStickyOverlay(
        page,
        page.locator('#ai-automation-vs-augmentation'),
        resolve(SCREENSHOT_DIR, '05-automation-vs-augmentation-light.png'),
      );
      await captureElementWithoutStickyOverlay(
        page,
        page.locator('#ai-employment-impact'),
        resolve(SCREENSHOT_DIR, '06-job-creation-displacement-chart-light.png'),
      );
      await captureElementWithoutStickyOverlay(
        page,
        page.locator('#ai-work-allocation'),
        resolve(SCREENSHOT_DIR, '08-workplace-deployment-light.png'),
      );
      await captureElementWithoutStickyOverlay(
        page,
        page.locator('#ai-occupations'),
        resolve(SCREENSHOT_DIR, '09-occupation-depth-explorer-light.png'),
      );
      await captureElementWithoutStickyOverlay(
        page,
        page.locator('#ai-industries'),
        resolve(SCREENSHOT_DIR, '10-industry-comparison-light.png'),
      );
      await captureElementWithoutStickyOverlay(
        page,
        page.locator('#ai-geographies'),
        resolve(SCREENSHOT_DIR, '11-geographic-comparison-light.png'),
      );

      // Separate employer-response ChartFrames cleanly
      await captureElementWithoutStickyOverlay(
        page,
        page.locator('#ai-strategies-chart'),
        resolve(SCREENSHOT_DIR, '12-employer-strategies-light.png'),
      );
      await captureElementWithoutStickyOverlay(
        page,
        page.locator('#ai-productivity-gap'),
        resolve(SCREENSHOT_DIR, '13-employer-vs-employee-productivity-light.png'),
      );
      await captureElementWithoutStickyOverlay(
        page,
        page.locator('#ai-risks-chart'),
        resolve(SCREENSHOT_DIR, '14-workplace-risk-light.png'),
      );

      // Skills pp vs % captures
      await captureElementWithoutStickyOverlay(
        page,
        page.locator('#ai-skills-prep'),
        resolve(SCREENSHOT_DIR, '15-skills-net-change-pp-light.png'),
      );
      await page
        .locator('#ai-skills-prep')
        .getByRole('radio', { name: /Core Skill Importance/i })
        .click();
      await captureElementWithoutStickyOverlay(
        page,
        page.locator('#ai-skills-prep'),
        resolve(SCREENSHOT_DIR, '16-skills-core-pct-light.png'),
      );
      await page
        .locator('#ai-skills-prep')
        .getByRole('radio', { name: /Rising Net Change/i })
        .click();

      await captureElementWithoutStickyOverlay(
        page,
        page.locator('#ai-task-scenario'),
        resolve(SCREENSHOT_DIR, '17-scenario-software-developer-light.png'),
      );
      await captureElementWithoutStickyOverlay(
        page,
        page.locator('#ai-misconceptions'),
        resolve(SCREENSHOT_DIR, '19-misconceptions-light.png'),
      );
    }

    // Scenario interaction capture
    await page.getByRole('tab', { name: /Customer Service Specialist/i }).click();
    await page.getByRole('tab', { name: /Workflow augmentation/i }).click();
    await expect(page.getByText(/Resolve complex multi-billing disputes/i)).toBeVisible();
    if (CAPTURE) {
      await captureElementWithoutStickyOverlay(
        page,
        page.locator('#ai-task-scenario'),
        resolve(SCREENSHOT_DIR, '18-scenario-customer-service-light.png'),
      );
    }

    // Data Table toggle capture
    await page.locator('#ai-employment-impact').getByRole('button', { name: /Data Table/i }).click();
    await expect(page.locator('#ai-employment-impact table')).toBeVisible();
    if (CAPTURE) {
      await captureElementWithoutStickyOverlay(
        page,
        page.locator('#ai-employment-impact'),
        resolve(SCREENSHOT_DIR, '07-job-creation-displacement-table-light.png'),
      );
    }

    // Evidence drawer & Derived calculation drawer captures + Escape keyboard check
    await page.getByRole('button', { name: /Inspect headline sources/i }).click();
    await expect(page.getByRole('dialog', { name: 'Sources & data details' })).toBeVisible();
    if (CAPTURE) {
      await page.screenshot({ path: resolve(SCREENSHOT_DIR, '20-evidence-drawer-readable-light.png') });
    }
    await page.keyboard.press('Escape');
    await expect(page.getByRole('dialog', { name: 'Sources & data details' })).toHaveCount(0);

    await page.getByRole('button', { name: /Source & calculation trace/i }).first().click();
    const calcDialog = page.getByRole('dialog', { name: 'Sources & data details' });
    await expect(calcDialog).toBeVisible();
    await expect(calcDialog.getByText(/15% \+ 25% \+ 22% \+ 16% \+ 1% = 79%/i)).toBeVisible();
    if (CAPTURE) {
      await page.screenshot({ path: resolve(SCREENSHOT_DIR, '21-derived-kpi-calculation-drawer-light.png') });
    }
    await page.keyboard.press('Escape');

    // Reading level checks: ELI5 & Detailed
    await setThemeAndLevel(page, 'light', 'eli5');
    await page.reload();
    await expect(page.getByText(/Employers expect AI to become part of many jobs by 2032/i)).toBeVisible();
    if (CAPTURE) {
      await page.screenshot({ path: resolve(SCREENSHOT_DIR, '02-hero-eli5-light.png') });
    }

    await setThemeAndLevel(page, 'light', 'detailed');
    await page.reload();
    await expect(page.getByText(/1,568 surveyed large employers/i)).toBeVisible();
    if (CAPTURE) {
      await page.screenshot({ path: resolve(SCREENSHOT_DIR, '04-hero-detailed-light.png') });
      await page.setViewportSize({ width: 1440, height: 960 });
      await setThemeAndLevel(page, 'light', 'simplified');
      await page.reload();
      await expect(page.locator('#ai-indicators')).toBeVisible();
      await page.screenshot({ path: resolve(SCREENSHOT_DIR, '27-full-page-light.png'), fullPage: true });
    }

    // Dark theme + axe-core verification
    await setThemeAndLevel(page, 'dark', 'simplified');
    await page.reload();
    await expect(page.locator('#ai-employment-impact')).toBeVisible();
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
    if (CAPTURE) {
      await page.screenshot({ path: resolve(SCREENSHOT_DIR, '26-desktop-1440-dark.png') });
      await page.screenshot({ path: resolve(SCREENSHOT_DIR, '28-full-page-dark.png'), fullPage: true });
    }
  });

  test('verifies zero horizontal overflow and readable layouts across all 9 viewports (320px–1920px)', async ({
    page,
  }) => {
    test.setTimeout(150_000);
    if (CAPTURE && !existsSync(SCREENSHOT_DIR)) mkdirSync(SCREENSHOT_DIR, { recursive: true });

    for (const vp of ALL_VIEWPORTS) {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      await page.goto('/ai');
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
      await expect(page.locator('#ai-indicators')).toBeVisible();

      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth + 1,
      );
      expect(overflow, `Horizontal overflow on /ai at ${vp.name}`).toBe(false);

      if (CAPTURE && (vp.width === 320 || vp.width === 390 || vp.width === 768)) {
        const prefix = vp.width === 320 ? '22-mobile-320' : vp.width === 390 ? '23-mobile-390' : '24-tablet-768';
        await page.screenshot({
          path: resolve(SCREENSHOT_DIR, `${prefix}.png`),
        });
      }
    }
  });
});
