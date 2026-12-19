import { existsSync, mkdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const SCREENSHOT_DIR = resolve(process.cwd(), 'audit/screenshots/stage7b');
const CAPTURE_SCREENSHOTS = process.env.CAPTURE_STAGE7B === '1';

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

test.describe('Stage 7B — Industry & Cluster Explorers E2E & Visual Verification', () => {
  test('verifies all 28 industries and 17 clusters resolve cleanly from sectorExplorerIndex without missing JSON assets', async ({
    request,
  }) => {
    const idxRaw = readFileSync(
      resolve(process.cwd(), 'data/metadata/sectorExplorerIndex.json'),
      'utf-8',
    );
    const sectorIndex = JSON.parse(idxRaw) as {
      industries: { slug: string }[];
      clusters: { slug: string }[];
    };
    expect(sectorIndex.industries).toHaveLength(28);
    expect(sectorIndex.clusters).toHaveLength(17);

    for (const ind of sectorIndex.industries) {
      const res = await request.get(`/data/part2/industries/${ind.slug}.json`);
      expect(res.status(), `Missing industry JSON: ${ind.slug}`).toBe(200);
    }
    for (const cl of sectorIndex.clusters) {
      const res = await request.get(`/data/part2/clusters/${cl.slug}.json`);
      expect(res.status(), `Missing cluster JSON: ${cl.slug}`).toBe(200);
    }
  });

  test('verifies /industries lazy loading, scatter plot, rankings, comparison & Light/Dark axe', async ({
    page,
  }) => {
    test.setTimeout(120_000);
    const requestedSectorJsons: string[] = [];
    page.on('request', (req) => {
      const url = req.url();
      if (url.includes('/data/part2/industries/') || url.includes('/data/part2/clusters/')) {
        requestedSectorJsons.push(url);
      }
    });

    await page.setViewportSize({ width: 1440, height: 960 });
    await page.goto('/industries');
    await expect(page.getByRole('heading', { level: 1 })).toContainText(
      'How will different industries change by 2032',
    );

    // Confirm zero full industry JSONs preloaded on initial /industries render
    expect(requestedSectorJsons).toHaveLength(0);

    // Light axe-core scan
    const lightScan = await new AxeBuilder({ page }).analyze();
    expect(lightScan.violations).toEqual([]);

    if (CAPTURE_SCREENSHOTS) {
      if (!existsSync(SCREENSHOT_DIR)) mkdirSync(SCREENSHOT_DIR, { recursive: true });
      await page.screenshot({ path: resolve(SCREENSHOT_DIR, 'industries-light-1440.png') });
      await page
        .locator('#industry-landscape')
        .screenshot({ path: resolve(SCREENSHOT_DIR, 'industries-scatter-light.png') });
      await page
        .locator('#industry-rankings')
        .screenshot({ path: resolve(SCREENSHOT_DIR, 'industries-rankings-light.png') });
    }

    // Activate Compare preset via URL -> loads exactly 3 industry JSONs lazily
    await page.goto(
      '/industries?compare=information-and-technology-services,care-personal-and-social-services,aviation#industries-compare',
    );
    await expect(page.getByRole('heading', { name: /Comparing 3 industries/i })).toBeVisible();
    if (CAPTURE_SCREENSHOTS) {
      await page
        .locator('#industries-compare')
        .screenshot({ path: resolve(SCREENSHOT_DIR, 'industries-compare-light.png') });
    }

    // Switch to Dark theme & inspect
    await setThemeAndLevel(page, 'dark', 'simplified');
    await page.reload();
    await expect(page.getByRole('heading', { name: /Comparing 3 industries/i })).toBeVisible();
    const darkScan = await new AxeBuilder({ page }).analyze();
    expect(darkScan.violations).toEqual([]);
    if (CAPTURE_SCREENSHOTS) {
      await page.screenshot({ path: resolve(SCREENSHOT_DIR, 'industries-dark-1440.png') });
    }
  });

  test('verifies /clusters ecosystem mapping, Table A1 matrix, Aviation, Investors & Cluster detail pages', async ({
    page,
  }) => {
    test.setTimeout(120_000);
    await page.setViewportSize({ width: 1440, height: 960 });
    await page.goto('/clusters');
    await expect(page.getByRole('heading', { level: 1 })).toContainText(
      'How do connected industries move together',
    );

    const clustersLightAxe = await new AxeBuilder({ page }).analyze();
    expect(clustersLightAxe.violations).toEqual([]);

    if (CAPTURE_SCREENSHOTS) {
      await page.screenshot({ path: resolve(SCREENSHOT_DIR, 'clusters-light-1440.png') });
      await page
        .locator('#cluster-ecosystem-map')
        .screenshot({ path: resolve(SCREENSHOT_DIR, 'clusters-ecosystem-light.png') });
    }

    // Check Table A1 matrix mode
    await page.getByRole('button', { name: /Table A1 Matrix/i }).click();
    await expect(page.locator('#cluster-ecosystem-map table')).toBeVisible();

    // Cluster detail: Transport (2 constituent industries including Aviation)
    await page.goto('/clusters/transport');
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Transport');
    await expect(
      page.getByRole('heading', { name: /Constituent Industries Covered in Transport/i }),
    ).toBeVisible();
    if (CAPTURE_SCREENSHOTS) {
      await page.screenshot({ path: resolve(SCREENSHOT_DIR, 'cluster-transport-detail.png') });
    }

    // Industry detail: Aviation (VL-018 missing role Global benchmark) & Detailed source drawer
    await page.goto('/industries/aviation');
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Aviation');
    await expect(page.getByText(/Global unavailable/i).first()).toBeVisible();
    if (CAPTURE_SCREENSHOTS) {
      await page.screenshot({ path: resolve(SCREENSHOT_DIR, 'industry-aviation-simplified.png') });
    }

    // Switch to Detailed + open provenance drawer (VL-023 check)
    await setThemeAndLevel(page, 'light', 'detailed');
    await page.reload();
    await page.getByRole('button', { name: /Aviation source pages/i }).click();
    await expect(page.getByText('Source & Provenance Evidence')).toBeVisible();
    await expect(page.getByText('Industry / Sector Scope').first()).toBeVisible();
    if (CAPTURE_SCREENSHOTS) {
      await page.screenshot({ path: resolve(SCREENSHOT_DIR, 'industry-aviation-source-drawer.png') });
    }

    // Close drawer, check ELI5 + Investors (VL-017 4 roles)
    await setThemeAndLevel(page, 'light', 'eli5');
    await page.goto('/industries/institutional-and-private-investors');
    await expect(page.getByRole('heading', { level: 1 })).toContainText(
      'Institutional and private investors',
    );
    await expect(page.getByText(/4 published/i).or(page.getByText(/4 roles/i)).first()).toBeVisible();
    if (CAPTURE_SCREENSHOTS) {
      await page.screenshot({ path: resolve(SCREENSHOT_DIR, 'industry-investors-eli5.png') });
    }

    // Aerospace and defense dark detail screenshot
    await setThemeAndLevel(page, 'dark', 'simplified');
    await page.goto('/industries/aerospace-and-defense');
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Aerospace and defense');
    if (CAPTURE_SCREENSHOTS) {
      await page.screenshot({ path: resolve(SCREENSHOT_DIR, 'industry-aerospace-dark.png') });
    }
  });

  test('enforces zero horizontal overflow from 320px to 1920px on /industries, /clusters, and /industries/aviation', async ({
    page,
  }) => {
    test.setTimeout(120_000);
    const routes = ['/industries', '/clusters', '/industries/aviation'];

    for (const route of routes) {
      for (const vp of VIEWPORTS) {
        await page.setViewportSize({ width: vp.width, height: vp.height });
        await page.goto(route);
        await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth > window.innerWidth + 1,
        );
        expect(overflow, `Horizontal overflow on ${route} at ${vp.name}`).toBe(false);

        if (CAPTURE_SCREENSHOTS && vp.name === '390px') {
          const slug = route.replace(/\//g, '-').replace(/^-/, '');
          await page.screenshot({ path: resolve(SCREENSHOT_DIR, `${slug}-mobile-390.png`) });
        }
      }
    }
  });
});
