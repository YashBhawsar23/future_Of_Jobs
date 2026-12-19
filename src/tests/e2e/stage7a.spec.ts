import { existsSync, mkdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const SCREENSHOT_DIR = resolve(process.cwd(), 'audit/screenshots/stage7a');
const CAPTURE_SCREENSHOTS = process.env.CAPTURE_STAGE7A === '1';

const VIEWPORTS = [
  { name: '320px', width: 320, height: 760 },
  { name: '360px', width: 360, height: 780 },
  { name: '390px', width: 390, height: 844 },
  { name: '768px', width: 768, height: 1024 },
  { name: '1024px', width: 1024, height: 800 },
  { name: '1440px', width: 1440, height: 960 },
  { name: '1920px', width: 1920, height: 1080 },
];

async function setThemeAndLevel(
  page: import('@playwright/test').Page,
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

test.describe('Stage 7A — Economy & Region Explorers E2E & Accessibility', () => {
  test('verifies all 55 economies and 9 regions resolve cleanly from geoExplorerIndex without missing JSON assets', async ({
    request,
  }) => {
    const idxRaw = readFileSync(resolve(process.cwd(), 'data/metadata/geoExplorerIndex.json'), 'utf-8');
    const geoIndex = JSON.parse(idxRaw) as {
      economies: { slug: string }[];
      regions: { slug: string }[];
    };
    expect(geoIndex.economies).toHaveLength(55);
    expect(geoIndex.regions).toHaveLength(9);

    for (const econ of geoIndex.economies) {
      const res = await request.get(`/data/part2/economies/${econ.slug}.json`);
      expect(res.status(), `Missing economy JSON: ${econ.slug}`).toBe(200);
    }
    for (const reg of geoIndex.regions) {
      const res = await request.get(`/data/part2/regions/${reg.slug}.json`);
      expect(res.status(), `Missing region JSON: ${reg.slug}`).toBe(200);
    }
  });

  test('verifies /economies lazy loading, map interaction, 3-economy compare, and Region Explorer in Light & Dark', async ({
    page,
  }) => {
    test.setTimeout(120_000);
    const requestedPart2Profiles: string[] = [];
    page.on('request', (req) => {
      const url = req.url();
      if (url.includes('/data/part2/economies/') || url.includes('/data/part2/regions/')) {
        requestedPart2Profiles.push(url);
      }
    });

    await page.setViewportSize({ width: 1440, height: 960 });
    await page.goto('/economies');
    await expect(page.getByRole('heading', { level: 1 })).toContainText('55 surveyed economies');
    await expect(page.locator('#economies-world-map svg[role="group"] path')).toHaveCount(176);

    // Zero full profile fetches on /economies initial load!
    expect(requestedPart2Profiles).toHaveLength(0);

    // Light axe-core scan
    const lightScan = await new AxeBuilder({ page }).analyze();
    expect(lightScan.violations).toEqual([]);

    if (CAPTURE_SCREENSHOTS) {
      if (!existsSync(SCREENSHOT_DIR)) mkdirSync(SCREENSHOT_DIR, { recursive: true });
      await page.screenshot({ path: resolve(SCREENSHOT_DIR, 'economies-light-1440.png') });
    }

    // Switch metric + select India on map
    await page.getByLabel(/Map indicator/i).selectOption('skillDisruptionPct');
    await page.getByRole('button', { name: /^India$/ }).first().click();
    await expect(page.getByText(/Selected Economy · pp\. 153–154/i)).toBeVisible();
    if (CAPTURE_SCREENSHOTS) {
      await page.locator('#map').scrollIntoViewIfNeeded();
      await page.screenshot({ path: resolve(SCREENSHOT_DIR, 'economies-map-selected-metric-1440.png') });
    }

    // Accessible Data Table toggle
    await page.getByRole('button', { name: /Data Table/i }).click();
    await expect(page.locator('#economies-world-map table')).toBeVisible();
    if (CAPTURE_SCREENSHOTS) {
      await page.screenshot({ path: resolve(SCREENSHOT_DIR, 'economies-table-accessible-1440.png') });
    }
    await page.getByRole('button', { name: /Chart/i }).click();

    // 3-Economy Comparison via URL
    await page.goto('/economies?compare=india,germany,united-states-of-america#economies-compare');
    await expect(page.getByRole('heading', { name: /Comparing 3 economies/i })).toBeVisible();
    if (CAPTURE_SCREENSHOTS) {
      await page.locator('#economies-compare-panel').scrollIntoViewIfNeeded();
      await page.screenshot({ path: resolve(SCREENSHOT_DIR, 'economies-compare-3-1440.png') });
    }

    // Dark theme check on /economies & /regions
    await setThemeAndLevel(page, 'dark');
    await page.reload();
    await expect(page.getByRole('heading', { level: 1 })).toContainText('55 surveyed economies');
    const darkScan = await new AxeBuilder({ page }).analyze();
    expect(darkScan.violations).toEqual([]);
    if (CAPTURE_SCREENSHOTS) {
      await page.screenshot({ path: resolve(SCREENSHOT_DIR, 'economies-dark-1440.png') });
    }

    // /regions Dark & Light
    await page.goto('/regions');
    await expect(page.getByRole('heading', { level: 1 })).toContainText('9 global headquarters');
    const regDarkScan = await new AxeBuilder({ page }).analyze();
    expect(regDarkScan.violations).toEqual([]);
    if (CAPTURE_SCREENSHOTS) {
      await page.screenshot({ path: resolve(SCREENSHOT_DIR, 'regions-dark-1440.png') });
    }

    await setThemeAndLevel(page, 'light');
    await page.reload();
    await expect(page.getByRole('heading', { level: 1 })).toContainText('9 global headquarters');
    await expect(page.getByText(/How do the 9 regions compare/i)).toBeVisible();
    if (CAPTURE_SCREENSHOTS) {
      await page.screenshot({ path: resolve(SCREENSHOT_DIR, 'regions-light-1440.png') });
    }
  });

  test('verifies India, USA, Denmark (VL-020), Southern Asia, Europe, ELI5, source drawer, and 320-1920px viewports', async ({
    page,
  }) => {
    test.setTimeout(120_000);
    await page.setViewportSize({ width: 1440, height: 960 });
    await page.goto('/economies/india');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('India');

    const indiaAxe = await new AxeBuilder({ page }).analyze();
    expect(indiaAxe.violations).toEqual([]);

    if (CAPTURE_SCREENSHOTS) {
      if (!existsSync(SCREENSHOT_DIR)) mkdirSync(SCREENSHOT_DIR, { recursive: true });
      await page.screenshot({ path: resolve(SCREENSHOT_DIR, 'india-detail-light-1440.png') });
      await page.locator('#benchmarks').scrollIntoViewIfNeeded();
      await page.screenshot({ path: resolve(SCREENSHOT_DIR, 'india-benchmarks-and-macrotrends-1440.png') });
    }

    // ELI5 + Source drawer screenshot
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.getByRole('radio', { name: /Easy/i }).first().click();
    await page.getByRole('button', { name: /India source pages 153–154/i }).click();
    await expect(page.getByRole('dialog')).toBeVisible();
    if (CAPTURE_SCREENSHOTS) {
      await page.screenshot({ path: resolve(SCREENSHOT_DIR, 'india-eli5-and-source-drawer-1440.png') });
    }
    await page.keyboard.press('Escape');

    // Dark theme India
    await setThemeAndLevel(page, 'dark');
    await page.reload();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('India');
    if (CAPTURE_SCREENSHOTS) {
      await page.screenshot({ path: resolve(SCREENSHOT_DIR, 'india-detail-dark-1440.png') });
    }

    // Light theme USA, Denmark (VL-020), Southern Asia, Europe
    await setThemeAndLevel(page, 'light');
    await page.goto('/economies/united-states-of-america');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('United States of America');
    if (CAPTURE_SCREENSHOTS) {
      await page.screenshot({ path: resolve(SCREENSHOT_DIR, 'united-states-detail-1440.png') });
    }

    await page.goto('/economies/denmark');
    await expect(
      page.getByText(/About this data|Data Extraction Exception Notice \(VL-020\)/i),
    ).toBeVisible();
    if (CAPTURE_SCREENSHOTS) {
      await page.screenshot({ path: resolve(SCREENSHOT_DIR, 'denmark-missing-0pct-1440.png') });
    }

    await page.goto('/regions/southern-asia');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Southern Asia');
    const regDetailAxe = await new AxeBuilder({ page }).analyze();
    expect(regDetailAxe.violations).toEqual([]);
    if (CAPTURE_SCREENSHOTS) {
      await page.screenshot({ path: resolve(SCREENSHOT_DIR, 'region-southern-asia-1440.png') });
    }

    await page.goto('/regions/europe');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Europe');
    if (CAPTURE_SCREENSHOTS) {
      await page.screenshot({ path: resolve(SCREENSHOT_DIR, 'region-europe-1440.png') });
    }

    // Zero horizontal overflow across 320px–1920px viewports
    for (const vp of VIEWPORTS) {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      for (const path of ['/economies', '/economies/india', '/regions']) {
        await page.goto(path);
        await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth > window.innerWidth + 1,
        );
        expect(overflow, `Overflow at ${vp.name} on ${path}`).toBe(false);
      }
      if (CAPTURE_SCREENSHOTS && vp.name === '390px') {
        await page.goto('/economies');
        await expect(page.locator('#economies-world-map svg[role="group"]')).toBeVisible();
        await page.screenshot({ path: resolve(SCREENSHOT_DIR, 'economies-390-mobile.png') });
        await page.goto('/economies/india');
        await expect(page.getByRole('heading', { level: 1 })).toHaveText('India');
        await page.screenshot({ path: resolve(SCREENSHOT_DIR, 'india-detail-390-mobile.png') });
        await page.goto('/regions');
        await expect(page.getByRole('heading', { level: 1 })).toContainText('9 global headquarters');
        await page.screenshot({ path: resolve(SCREENSHOT_DIR, 'regions-390-mobile.png') });
      }
      if (CAPTURE_SCREENSHOTS && vp.name === '320px') {
        await page.goto('/economies');
        await expect(page.locator('#economies-world-map svg[role="group"]')).toBeVisible();
        await page.screenshot({ path: resolve(SCREENSHOT_DIR, 'economies-320-mobile.png') });
      }
    }
  });
});
