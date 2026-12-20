import { AxeBuilder } from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { mkdirSync } from 'node:fs';
import { resolve } from 'node:path';

const SHOT_DIR = resolve(process.cwd(), 'audit/screenshots/stage6');
const CAPTURE = process.env.CAPTURE_STAGE6 === '1' || process.env.CAPTURE_SCREENSHOTS === '1';
if (CAPTURE) mkdirSync(SHOT_DIR, { recursive: true });

const VIEWPORTS = [
  { name: '320', width: 320, height: 680 },
  { name: '390', width: 390, height: 844 },
  { name: '480', width: 480, height: 800 },
  { name: '768', width: 768, height: 1024 },
  { name: '1024', width: 1024, height: 768 },
  { name: '1280', width: 1280, height: 800 },
  { name: '1440', width: 1440, height: 900 },
  { name: '1920', width: 1920, height: 1080 },
];

const STAGE6_PAGES = [
  { key: 'trends', path: '/trends', h1: 'Why work is changing: 25 forces' },
  { key: 'jobs', path: '/jobs', h1: 'Which occupations are growing' },
  { key: 'skills', path: '/skills', h1: 'What skills are rising' },
  {
    key: 'trend-detail',
    path: '/trends/increasing-adoption-of-and-advances-in-generativ',
    h1: 'generative and agentic Artificial Intelligence',
  },
  {
    key: 'job-detail',
    path: '/jobs/security-management-specialists',
    h1: 'Security management specialists',
  },
  {
    key: 'skill-detail',
    path: '/skills/ai-literacy',
    h1: 'AI literacy',
  },
];

test.describe('Stage 6 Explorers E2E, Accessibility, Screenshots & Lazy Data Audit', () => {
  for (const pg of STAGE6_PAGES.slice(0, 3)) {
    test(`captures ${pg.key} Light/Dark desktop/mobile screenshots and passes axe-core`, async ({
      page,
    }) => {
      test.setTimeout(pg.key === 'skills' ? 120_000 : 90_000);
      await page.setViewportSize({ width: 1440, height: 900 });
      await page.goto(pg.path);
      await expect(page.getByRole('heading', { level: 1 })).toContainText(pg.h1, {
        timeout: 15_000,
      });
      await page.waitForTimeout(250);
      if (CAPTURE) {
        await page.screenshot({
          path: resolve(SHOT_DIR, `${pg.key}-1440-light.png`),
          fullPage: true,
        });
      }
      const lightAxe = await new AxeBuilder({ page }).analyze();
      expect(lightAxe.violations, `Light axe failed on ${pg.path}`).toEqual([]);

      await page.getByRole('button', { name: /Switch to dark theme/i }).click();
      await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
      await page.waitForTimeout(150);
      if (CAPTURE) {
        await page.screenshot({
          path: resolve(SHOT_DIR, `${pg.key}-1440-dark.png`),
          fullPage: true,
        });
      }
      const darkAxe = await new AxeBuilder({ page }).analyze();
      expect(darkAxe.violations, `Dark axe failed on ${pg.path}`).toEqual([]);

      await page.setViewportSize({ width: 390, height: 844 });
      if (CAPTURE) {
        await page.screenshot({
          path: resolve(SHOT_DIR, `${pg.key}-390-dark.png`),
          fullPage: true,
        });
      }
      await page.getByRole('button', { name: /Switch to light theme/i }).click();
      await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
      if (CAPTURE) {
        await page.screenshot({
          path: resolve(SHOT_DIR, `${pg.key}-390-light.png`),
          fullPage: true,
        });
      }
    });
  }

  test('captures detail route Light/Dark screenshots and runs axe-core across Stage 6 detail routes', async ({
    page,
  }) => {
    test.setTimeout(90_000);
    for (const pg of STAGE6_PAGES.slice(3)) {
      await page.setViewportSize({ width: 1440, height: 900 });
      await page.goto(pg.path);
      await expect(page.getByRole('heading', { level: 1 })).toContainText(pg.h1, {
        timeout: 15_000,
      });
      await page.waitForTimeout(250);
      if (CAPTURE) {
        await page.screenshot({
          path: resolve(SHOT_DIR, `${pg.key}-1440-light.png`),
          fullPage: true,
        });
      }
      const lightAxe = await new AxeBuilder({ page }).analyze();
      expect(lightAxe.violations, `Light axe failed on ${pg.path}`).toEqual([]);

      await page.getByRole('button', { name: /Switch to dark theme/i }).click();
      await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
      await page.waitForTimeout(150);
      if (CAPTURE) {
        await page.screenshot({
          path: resolve(SHOT_DIR, `${pg.key}-1440-dark.png`),
          fullPage: true,
        });
      }
      const darkAxe = await new AxeBuilder({ page }).analyze();
      expect(darkAxe.violations, `Dark axe failed on ${pg.path}`).toEqual([]);

      await page.getByRole('button', { name: /Switch to light theme/i }).click();
    }
  });

  test('captures interactive filters, comparison, heatmap inspection, table view, ELI5, source drawer, and empty states', async ({
    page,
  }) => {
    test.setTimeout(90_000);
    const fetchedUrls: string[] = [];
    page.on('request', (req) => {
      if (req.url().includes('/data/')) fetchedUrls.push(req.url());
    });

    await page.setViewportSize({ width: 1440, height: 900 });

    // 1. Macrotrend filter interaction & ELI5
    await page.goto('/trends');
    await page.getByRole('button', { name: /Climate and energy/i }).click();
    await page.getByRole('radio', { name: /Easy/i }).first().click();
    if (CAPTURE) await page.screenshot({ path: resolve(SHOT_DIR, 'trends-filter-eli5-1440.png') });

    // 2. Occupation search, metric switching & comparison + empty state
    await page.goto('/jobs');
    await page.getByRole('radio', { name: 'Absolute Volume (M)' }).click();
    if (CAPTURE) await page.screenshot({ path: resolve(SHOT_DIR, 'jobs-millions-mode-1440.png') });
    await page.locator('#jobs-compare').scrollIntoViewIfNeeded();
    if (CAPTURE) await page.screenshot({ path: resolve(SHOT_DIR, 'jobs-comparison-1440.png') });
    await page.getByLabel(/Search 158 occupations/i).fill('no-such-job-xyz');
    await expect(page.getByText('No occupations match filters')).toBeVisible();
    if (CAPTURE) await page.screenshot({ path: resolve(SHOT_DIR, 'jobs-empty-state-1440.png') });

    // 3. Heatmap cell inspection, source drawer, and accessible table
    await page.goto('/skills');
    await page.locator('#skills-heatmaps').scrollIntoViewIfNeeded();
    await page.getByRole('radio', { name: 'Fig 3.8 · Evolution' }).click();
    if (CAPTURE) await page.screenshot({ path: resolve(SHOT_DIR, 'skills-heatmap-inspect-1440.png') });

    await page.locator('#FIG-HEATMAP-34X28').getByRole('button', { name: /Inspect cell provenance/i }).click();
    await expect(
      page.getByRole('dialog', { name: /Sources & data details|Source & Provenance Evidence/i }),
    ).toBeVisible();
    if (CAPTURE) await page.screenshot({ path: resolve(SHOT_DIR, 'skills-source-drawer-1440.png') });
    await page.keyboard.press('Escape');

    await page.locator('#FIG-HEATMAP-34X28').getByRole('button', { name: 'Data Table' }).click();
    if (CAPTURE) await page.screenshot({ path: resolve(SHOT_DIR, 'skills-heatmap-table-1440.png') });

    // 4. 320px narrow screenshots
    await page.setViewportSize({ width: 320, height: 680 });
    await page.goto('/trends');
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    if (CAPTURE) await page.screenshot({ path: resolve(SHOT_DIR, 'trends-320-light.png') });
    await page.goto('/jobs');
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    if (CAPTURE) await page.screenshot({ path: resolve(SHOT_DIR, 'jobs-320-light.png') });
    await page.goto('/skills');
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    if (CAPTURE) await page.screenshot({ path: resolve(SHOT_DIR, 'skills-320-light.png') });

    // Assert zero Part II individual profile JSONs fetched
    expect(fetchedUrls.some((u) => /\/data\/part2\/(economies|regions|industries|clusters)\//.test(u))).toBe(false);
  });

  test('verifies zero horizontal page overflow across all 8 viewports on Stage 6 explorers', async ({
    page,
  }) => {
    test.setTimeout(90_000);
    for (const pg of STAGE6_PAGES.slice(0, 3)) {
      for (const vp of VIEWPORTS) {
        await page.setViewportSize({ width: vp.width, height: vp.height });
        await page.goto(pg.path);
        await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
        );
        expect(overflow, `Overflow at ${vp.name}px on ${pg.path}`).toBe(false);
      }
    }
  });
});
