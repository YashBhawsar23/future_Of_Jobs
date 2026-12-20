import { existsSync, mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Locator, type Page } from '@playwright/test';

const SCREENSHOT_DIR = resolve(process.cwd(), 'audit/screenshots/stage7b-r');
const CAPTURE = process.env.CAPTURE_STAGE7BR === '1';

const ALL_VIEWPORTS = [
  { name: '320px', width: 320, height: 760 },
  { name: '360px', width: 360, height: 780 },
  { name: '390px', width: 390, height: 844 },
  { name: '430px', width: 430, height: 932 },
  { name: '768px', width: 768, height: 1024 },
  { name: '1024px', width: 1024, height: 800 },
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
 * Verifies DOM bounding rectangles of [data-plot-track], [data-axis-tick],
 * and [data-benchmark-marker] share one coordinate system within +/-2.5 px.
 */
async function assertScaleTrackGeometry(container: Locator, expectedBenchmarkPct: number) {
  // Deterministic readiness wait: headings render from URL slugs before async profile JSONs finish loading
  await expect(container.locator('[data-plot-track="true"]').first()).toBeVisible();
  await expect(container.locator('[data-axis-scale="true"]').first()).toBeVisible();

  const geom = await container.evaluate((el, benchPct) => {
    const track = el.querySelector('[data-plot-track="true"]');
    const axis = el.querySelector('[data-axis-scale="true"]');
    if (!track || !axis) {
      return { ok: false, reason: 'Missing [data-plot-track] or [data-axis-scale]' };
    }
    const tr = track.getBoundingClientRect();
    const ar = axis.getBoundingClientRect();
    const benchEl = track.querySelector('[data-benchmark-marker="true"]');
    const ticks: Record<string, number> = {};
    for (const t of ['0', '25', '50', '75', '100']) {
      const tickEl = axis.querySelector(`[data-axis-tick="${t}"]`);
      if (tickEl) {
        ticks[t] = tickEl.getBoundingClientRect().left;
      }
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
      expectedBenchX: tr.left + (benchPct / 100) * tr.width,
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
  if (geom.benchCenter !== null && geom.benchCenter !== undefined) {
    expect(Math.abs(geom.benchCenter - (geom.expectedBenchX ?? 0))).toBeLessThanOrEqual(2.5);
  }
}

/**
 * Helper for tall-element screenshots in Playwright: Playwright scrolls tall containers
 * during crop stitching while sticky <header> remains fixed in the viewport. We verify
 * live anchor clearance first, then pause sticky ONLY during the element screenshot call
 * and immediately restore it without changing production styles.
 */
async function captureElementWithoutStickyOverlay(
  page: Page,
  locator: Locator,
  path: string,
) {
  await page.evaluate(() => {
    const h = document.querySelector('header');
    if (h) h.setAttribute('data-prev-pos', h.style.position || '');
    if (h) h.style.position = 'static';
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
    });
  }
}

test.describe('Stage 7B-R — Data Visualization Geometry, Precision, Mobile & Visual Closure', () => {
  test('verifies exact DOM bounding alignment across ranking, comparison, diverging & skills axes + Light/Dark captures', async ({
    page,
  }) => {
    test.setTimeout(150_000);
    if (CAPTURE && !existsSync(SCREENSHOT_DIR)) mkdirSync(SCREENSHOT_DIR, { recursive: true });

    await page.setViewportSize({ width: 1440, height: 960 });

    // 1. /industries rankings, scatter overlap & directory precision
    await page.goto('/industries');
    await expect(page.locator('#industry-rankings')).toBeVisible();
    await assertScaleTrackGeometry(page.locator('#industry-rankings'), 23);

    // Sticky anchor jump clearance test: clicking Jump link must keep section heading strictly below sticky header
    await page.locator('nav[aria-label="On this page"] a[href="#industry-directory"]').click();
    await page.waitForTimeout(400);
    const stickyClearance = await page.evaluate(() => {
      const header = document.querySelector('header');
      const heading = document.querySelector('#industry-directory h2');
      if (!header || !heading) return { ok: false, gap: -999 };
      return {
        ok: true,
        headerBottom: header.getBoundingClientRect().bottom,
        headingTop: heading.getBoundingClientRect().top,
        gap: heading.getBoundingClientRect().top - header.getBoundingClientRect().bottom,
      };
    });
    expect(stickyClearance.ok).toBe(true);
    expect(stickyClearance.gap).toBeGreaterThanOrEqual(-1);

    // Light axe-core scan on /industries
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);

    if (CAPTURE) {
      await page.locator('#industry-rankings').screenshot({
        path: resolve(SCREENSHOT_DIR, '01-industry-rankings-light.png'),
      });
      await captureElementWithoutStickyOverlay(
        page,
        page.locator('#industry-directory'),
        resolve(SCREENSHOT_DIR, '12-industry-directory-precision-light.png'),
      );
    }

    // Clicking an overlapping scatter point opens co-located switcher in Inspector
    await page.getByRole('button', { name: /Professional services:/i }).click();
    await expect(
      page.getByText(/2 industries share exact coordinates \(28%, 39%\)/i),
    ).toBeVisible();
    await page.getByRole('button', { name: 'Aerospace and defense', exact: true }).click();
    await expect(
      page.locator('#industry-landscape aside h4', { hasText: 'Aerospace and defense' }),
    ).toBeVisible();
    if (CAPTURE) {
      await page.locator('#industry-landscape').screenshot({
        path: resolve(SCREENSHOT_DIR, '11-industry-scatter-overlap-light.png'),
      });
    }

    // 2. /industries 3-way comparison geometry + Dark theme
    await page.goto(
      '/industries?compare=information-and-technology-services,care-personal-and-social-services,aviation#industries-compare',
    );
    await expect(page.getByRole('heading', { name: /Comparing 3 industries/i })).toBeVisible();
    await assertScaleTrackGeometry(page.locator('#industries-compare'), 23);
    if (CAPTURE) {
      await page.locator('#industries-compare').screenshot({
        path: resolve(SCREENSHOT_DIR, '02-industry-comparison-light.png'),
      });
    }

    await setThemeAndLevel(page, 'dark', 'simplified');
    await page.reload();
    await expect(page.locator('#industry-rankings')).toBeVisible();
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
    if (CAPTURE) {
      await page.locator('#industry-rankings').screenshot({
        path: resolve(SCREENSHOT_DIR, '16a-industries-rankings-dark.png'),
      });
    }

    // 3. /clusters rankings + 3-way comparison
    await setThemeAndLevel(page, 'light', 'simplified');
    await page.goto(
      '/clusters?compare=communication-and-technology,healthcare,financial-services#clusters-compare',
    );
    await expect(page.locator('#cluster-rankings')).toBeVisible();
    await expect(page.getByRole('heading', { name: /Comparing 3 industry clusters/i })).toBeVisible();
    await expect(page.getByRole('heading', { name: /\(Comparable/i })).toHaveCount(0);
    await assertScaleTrackGeometry(page.locator('#cluster-rankings'), 23);
    await assertScaleTrackGeometry(page.locator('#clusters-compare'), 23);

    // Sticky anchor jump clearance on #cluster-rankings
    await page.locator('nav[aria-label="On this page"] a[href="#cluster-rankings"]').click();
    await page.waitForTimeout(400);
    const clusterStickyGap = await page.evaluate(() => {
      const header = document.querySelector('header');
      const card = document.querySelector('#cluster-rankings');
      if (!header || !card) return -999;
      return card.getBoundingClientRect().top - header.getBoundingClientRect().bottom;
    });
    expect(clusterStickyGap).toBeGreaterThanOrEqual(-1);

    if (CAPTURE) {
      await captureElementWithoutStickyOverlay(
        page,
        page.locator('#cluster-rankings'),
        resolve(SCREENSHOT_DIR, '03-cluster-rankings-light.png'),
      );
      await page.locator('#clusters-compare').screenshot({
        path: resolve(SCREENSHOT_DIR, '04-cluster-comparison-light.png'),
      });
    }

    // 4. Economy & Region rankings/comparison axis alignment
    await page.goto('/economies?compare=india,germany,united-states-of-america#economies-compare');
    await expect(page.getByRole('heading', { name: /Comparing 3 economies/i })).toBeVisible();
    await assertScaleTrackGeometry(page.locator('#economies-compare-panel'), 23);
    if (CAPTURE) {
      await page.locator('#economies-compare-panel').screenshot({
        path: resolve(SCREENSHOT_DIR, '05-economy-comparison-light.png'),
      });
    }

    await page.goto('/regions?compare=southern-asia,europe,northern-america#regions-compare');
    await expect(page.getByRole('heading', { name: /Comparing 3 regions/i })).toBeVisible();
    await expect(page.getByText(/1 mapped economy\b/i).first()).toBeVisible();
    expect(await page.getByText(/1 mapped economies/i).count()).toBe(0);
    await expect(page.locator('#regional-matrix').getByText(/pp\. 230–247/i)).toBeVisible();
    expect(await page.locator('#regional-matrix').getByText(/pp\. 229–246/i).count()).toBe(0);
    await assertScaleTrackGeometry(page.locator('#regional-matrix'), 23);
    await assertScaleTrackGeometry(page.locator('#regions-compare-panel'), 23);
    if (CAPTURE) {
      await page.locator('#regional-matrix').screenshot({
        path: resolve(SCREENSHOT_DIR, '06a-region-rankings-light.png'),
      });
      await page.locator('#regions-compare-panel').screenshot({
        path: resolve(SCREENSHOT_DIR, '06b-region-comparison-light.png'),
      });
    }
  });

  test('verifies diverging key roles geometry (IT zero-net, Media >100% scale), skills 0-100%, Aviation/Investors & provenance drawers', async ({
    page,
  }) => {
    test.setTimeout(150_000);
    if (CAPTURE && !existsSync(SCREENSHOT_DIR)) mkdirSync(SCREENSHOT_DIR, { recursive: true });
    await page.setViewportSize({ width: 1440, height: 960 });

    // IT Services key roles + zero-net + rounding + skills 0-100% scale
    await page.goto('/industries/information-and-technology-services');
    await expect(page.locator('#jobs-outlook')).toBeVisible();
    await expect(page.getByText(/^Net 0%$/i)).toBeVisible();
    expect(await page.getByText(/Net \+0%/i).count()).toBe(0);

    // Verify diverging 0% tick aligns cleanly with [data-diverging-zero] center
    const divAlign = await page.locator('#jobs-outlook').evaluate((el) => {
      const axis = el.querySelector('[data-diverging-axis="true"]');
      const zeroTick = axis?.querySelector('[data-diverging-tick="0"]');
      const track = el.querySelector('[data-diverging-track="true"]');
      const zeroLine = track?.querySelector('[data-diverging-zero="true"]');
      if (!zeroTick || !zeroLine || !track) return { ok: false };
      const tRect = zeroTick.getBoundingClientRect();
      const lRect = zeroLine.getBoundingClientRect();
      return {
        ok: true,
        diff: Math.abs(tRect.left - (lRect.left + lRect.width / 2)),
      };
    });
    expect(divAlign.ok).toBe(true);
    expect(divAlign.diff ?? 99).toBeLessThanOrEqual(2.5);

    // Skills panels each have aligned 0–100% tracks + visible diamond legend SVG
    await assertScaleTrackGeometry(page.locator('#skills-outlook'), 53);
    const diamondColor = await page.locator('#skills-outlook svg polygon').first().evaluate((poly) => {
      const box = poly.getBoundingClientRect();
      const fill = window.getComputedStyle(poly).fill;
      return { w: box.width, h: box.height, fill };
    });
    expect(diamondColor.w).toBeGreaterThan(5);
    expect(diamondColor.h).toBeGreaterThan(5);
    expect(diamondColor.fill).not.toBe('none');
    expect(diamondColor.fill).not.toBe('rgba(0, 0, 0, 0)');
    await expect(page.locator('#jobs-outlook').getByText('Mixed: Pub. & ~Est.')).toBeVisible();

    if (CAPTURE) {
      await page.locator('#jobs-outlook').screenshot({
        path: resolve(SCREENSHOT_DIR, '07-it-services-key-roles-light.png'),
      });
      await page.locator('#skills-outlook').screenshot({
        path: resolve(SCREENSHOT_DIR, '08-it-services-skills-light.png'),
      });
    }

    // Dark theme capture of IT Services key roles
    await setThemeAndLevel(page, 'dark', 'simplified');
    await page.reload();
    await expect(page.locator('#jobs-outlook')).toBeVisible();
    if (CAPTURE) {
      await page.locator('#jobs-outlook').screenshot({
        path: resolve(SCREENSHOT_DIR, '16b-it-services-roles-skills-dark.png'),
      });
    }

    // Media & sport >100% creation bar (Broadcasting technicians +128.6%) stays within track bounds!
    await setThemeAndLevel(page, 'light', 'simplified');
    await page.goto('/industries/media-entertainment-and-sport');
    await expect(page.locator('#jobs-outlook')).toBeVisible();
    const mediaClamp = await page.locator('#jobs-outlook').evaluate((el) => {
      const track = el.querySelector('[data-diverging-track="true"]');
      const bar = el.querySelector('[data-creation-bar="true"]');
      if (!track || !bar) return { ok: false };
      return {
        ok: true,
        overflowPx: bar.getBoundingClientRect().right - track.getBoundingClientRect().right,
      };
    });
    expect(mediaClamp.ok).toBe(true);
    expect(mediaClamp.overflowPx ?? 99).toBeLessThanOrEqual(1);

    // Aviation VL-018 + Detailed provenance drawer
    await setThemeAndLevel(page, 'light', 'detailed');
    await page.goto('/industries/aviation');
    await expect(page.getByText(/Global unavailable/i).first()).toBeVisible();
    if (CAPTURE) {
      await page.screenshot({
        path: resolve(SCREENSHOT_DIR, '09-aviation-missing-benchmarks-light.png'),
      });
    }
    await page.getByRole('button', { name: /Aviation source pages/i }).click();
    await expect(page.getByText('Source & Provenance Evidence')).toBeVisible();
    if (CAPTURE) {
      await page.screenshot({
        path: resolve(SCREENSHOT_DIR, '15a-industry-aviation-source-drawer.png'),
      });
    }

    // Investors VL-017 (4 roles only; no false VL-020 zero-width claim; accurate denominator copy)
    await setThemeAndLevel(page, 'light', 'simplified');
    await page.goto('/industries/institutional-and-private-investors');
    await expect(page.getByText(/Reports all 4 published key roles/i)).toBeVisible();
    await expect(
      page.getByText(/percentage-based indicators with metric-specific denominators/i),
    ).toBeVisible();
    expect(await page.getByText(/zero width/i).count()).toBe(0);
    expect(await page.getByText(/no visible bar segment/i).count()).toBe(0);
    if (CAPTURE) {
      await page.screenshot({
        path: resolve(SCREENSHOT_DIR, '10-investors-profile-light.png'),
      });
    }

    // Actual VL-020 zero-width profile (Denmark) explains sub-resolution 0.0% accurately
    await page.goto('/economies/denmark');
    await expect(page.getByText(/0% or a tiny share too small to draw at chart resolution/i)).toBeVisible();

    // Transport Cluster provenance drawer (VL-023)
    await page.goto('/clusters/transport');
    await page.getByRole('button', { name: /Transport source pages/i }).click();
    await expect(page.getByText('Sources & data details')).toBeVisible();
    if (CAPTURE) {
      await page.screenshot({
        path: resolve(SCREENSHOT_DIR, '15b-cluster-transport-source-drawer.png'),
      });
    }
  });

  test('enforces zero headline ellipsis truncation and zero horizontal overflow across 320px–1920px', async ({
    page,
  }) => {
    test.setTimeout(150_000);
    if (CAPTURE && !existsSync(SCREENSHOT_DIR)) mkdirSync(SCREENSHOT_DIR, { recursive: true });

    const targets = [
      { route: '/industries', tag: 'industries' },
      { route: '/clusters', tag: 'clusters' },
    ];

    for (const target of targets) {
      for (const vp of ALL_VIEWPORTS) {
        await page.setViewportSize({ width: vp.width, height: vp.height });
        await page.goto(target.route);
        await expect(page.getByRole('heading', { level: 1 })).toBeVisible();

        // Check zero horizontal overflow
        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth > window.innerWidth + 1,
        );
        expect(overflow, `Overflow on ${target.route} at ${vp.name}`).toBe(false);

        // Check hero KPI card links do not use ellipsis truncation
        const truncatedLinks = await page.evaluate(() => {
          const cards = document.querySelectorAll('section a');
          const clipped: string[] = [];
          for (const a of cards) {
            const st = window.getComputedStyle(a);
            if (st.textOverflow === 'ellipsis' && a.scrollWidth > a.clientWidth + 1) {
              clipped.push(a.textContent ?? '');
            }
          }
          return clipped;
        });
        expect(truncatedLinks, `Truncated hero link text on ${target.route} @ ${vp.name}`).toEqual(
          [],
        );

        if (CAPTURE && (vp.width === 320 || vp.width === 390)) {
          const num = target.tag === 'industries' ? '13' : '14';
          const suffix = vp.width === 320 ? 'a' : 'b';
          await page.screenshot({
            path: resolve(SCREENSHOT_DIR, `${num}${suffix}-${target.tag}-mobile-${vp.width}.png`),
          });
        }
      }
    }
  });
});
