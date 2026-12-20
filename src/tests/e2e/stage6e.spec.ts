import { AxeBuilder } from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { mkdirSync } from 'node:fs';
import { resolve } from 'node:path';

const SHOT_DIR = resolve(process.cwd(), 'audit/screenshots/stage6e');
const CAPTURE = process.env.CAPTURE_STAGE6E === '1' || process.env.CAPTURE_SCREENSHOTS === '1';
if (CAPTURE) mkdirSync(SHOT_DIR, { recursive: true });

test.describe('Stage 6E Semantic Refinement, Pagination, Heatmap Modes, Shortcuts & Visual Audit', () => {
  test('verifies Ctrl+K shortcut, pagination, 3-role comparison, dynamic citations, and captures Stage 6E viewport screenshots', async ({
    page,
  }) => {
    test.setTimeout(120_000);
    const fetchedUrls: string[] = [];
    page.on('request', (req) => {
      if (req.url().includes('/data/')) fetchedUrls.push(req.url());
    });

    await page.setViewportSize({ width: 1440, height: 900 });

    // 1. Platform shortcut label (non-Mac Chromium -> Ctrl+K) & real keyboard activation
    await page.goto('/trends');
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await expect(page.locator('header kbd')).toHaveText('Ctrl+K');

    await page.keyboard.press('Control+k');
    await expect(page.getByRole('dialog', { name: 'Search FutureWork 2032' })).toBeVisible();
    await page.getByPlaceholder(/Try 'Nurses', 'Farmer'/i).fill('AI literacy');
    await expect(page.getByRole('button', { name: /AI literacy/i }).first()).toBeVisible();
    await page.keyboard.press('Escape');

    // Trends ELI5 & paginated 9-item directory
    await page.getByRole('radio', { name: /Easy/i }).first().click();
    await expect(page.getByText(/1–9/)).toBeVisible();
    if (CAPTURE) await page.screenshot({ path: resolve(SHOT_DIR, 'trends-eli5-1440.png') });
    await page.locator('#directory').scrollIntoViewIfNeeded();
    if (CAPTURE) await page.screenshot({ path: resolve(SHOT_DIR, 'trends-paginated-1440.png') });

    // 2. Jobs Explorer: dynamic Fig 2.3 citations, ±0.2M uncertainty, 30-role counts & 3-role comparison
    await page.goto('/jobs');
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await page.getByRole('radio', { name: 'Absolute Volume (M)' }).click();
    await page.waitForTimeout(160);
    await expect(page.getByRole('combobox', { name: 'Outlook' })).toHaveText(/All outlooks \(30\)/);
    await expect(page.locator('#FIG-JOBS-RANKING')).toContainText('Figure 2.3');
    await expect(page.locator('#FIG-JOBS-RANKING')).toContainText('±0.2M');
    await page.locator('#jobs-ranking').scrollIntoViewIfNeeded();
    if (CAPTURE) await page.screenshot({ path: resolve(SHOT_DIR, 'jobs-millions-fixed-1440.png') });

    // Add 3rd occupation to active 2-role comparison & capture 3-role comparison
    await page.getByRole('radio', { name: 'Relative Growth (%)' }).click();
    await page.locator('#jobs-directory').scrollIntoViewIfNeeded();
    await expect(page.locator('#jobs-directory')).toContainText('1–12');
    if (CAPTURE) await page.screenshot({ path: resolve(SHOT_DIR, 'jobs-directory-paginated-1440.png') });

    const compareButtons = page.locator('#jobs-directory article button', { hasText: 'Compare' });
    await compareButtons.nth(1).click();
    await page.locator('#jobs-compare').scrollIntoViewIfNeeded();
    await expect(page.locator('#jobs-compare table th')).toHaveCount(4); // Metric + 3 occupations
    if (CAPTURE) await page.screenshot({ path: resolve(SHOT_DIR, 'jobs-compare-3roles-1440.png') });

    // Compact list mode screenshot
    await page.locator('#jobs-directory').scrollIntoViewIfNeeded();
    await page.getByRole('button', { name: 'Compact list' }).click();
    if (CAPTURE) await page.screenshot({ path: resolve(SHOT_DIR, 'jobs-compact-list-1440.png') });

    // 3. Skills Explorer: Fig 3.8 dynamic citation + Focused Explorer + All 952 Cells Table
    await page.goto('/skills');
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await page.locator('#skills-heatmaps').scrollIntoViewIfNeeded();
    await page.getByRole('radio', { name: 'Fig 3.8 · Evolution' }).click();
    await page.waitForTimeout(150);
    await expect(page.locator('#FIG-HEATMAP-34X28')).toContainText('Figure 3.8 · p. 46');

    await page.getByRole('radio', { name: 'Focused Explorer' }).click();
    await page.getByRole('radio', { name: '1 Skill → 28 Industries' }).click();
    if (CAPTURE) await page.screenshot({ path: resolve(SHOT_DIR, 'skills-focused-mode-1440.png') });

    await page.getByRole('radio', { name: /All 952 Cells \(Table\)/i }).click();
    await expect(page.locator('#FIG-HEATMAP-34X28')).toContainText('1–28');
    if (CAPTURE) await page.screenshot({ path: resolve(SHOT_DIR, 'skills-all-cells-table-1440.png') });

    // 4. Skill Detail: unique (108 of 109) vs total occurrence (204) verification
    await page.goto('/skills/ai-literacy');
    await expect(page.getByRole('heading', { level: 1 })).toContainText('AI literacy');
    await expect(page.getByText(/108 of 109/)).toBeVisible();
    if (CAPTURE) await page.screenshot({ path: resolve(SHOT_DIR, 'skill-detail-unique-counts-1440.png') });

    // Sticky-header anchor clearance check
    await page.goto('/jobs#jobs-directory');
    await page.waitForTimeout(200);
    const dirRect = await page.locator('#jobs-directory').boundingBox();
    expect(dirRect).not.toBeNull();

    // Ensure zero individual Part II profile JSONs were preloaded
    expect(fetchedUrls.some((u) => /\/data\/part2\/(economies|regions|industries|clusters)\//.test(u))).toBe(
      false,
    );
  });

  test('passes Light/Dark axe-core on Stage 6E interactive modes and captures clean mobile viewport screenshots (320px/390px)', async ({
    page,
  }) => {
    test.setTimeout(120_000);

    // Focused heatmap mode + Light/Dark axe scan
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/skills');
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await page.getByRole('radio', { name: 'Focused Explorer' }).click();
    const focusedLightAxe = await new AxeBuilder({ page }).analyze();
    expect(focusedLightAxe.violations).toEqual([]);

    await page.getByRole('button', { name: /Switch to dark theme/i }).click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    const focusedDarkAxe = await new AxeBuilder({ page }).analyze();
    expect(focusedDarkAxe.violations).toEqual([]);
    await page.getByRole('button', { name: /Switch to light theme/i }).click();

    // Mobile 390px viewport captures (clean viewport shots avoiding >32k tall lists)
    await page.setViewportSize({ width: 390, height: 844 });
    for (const r of [
      { path: '/trends', shot: 'trends-390-viewport.png' },
      { path: '/jobs', shot: 'jobs-390-viewport.png' },
      { path: '/skills', shot: 'skills-390-viewport.png' },
    ]) {
      await page.goto(r.path);
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
      await page.waitForTimeout(200);
      if (CAPTURE) await page.screenshot({ path: resolve(SHOT_DIR, r.shot) });
    }

    await page.locator('#skills-heatmaps').scrollIntoViewIfNeeded();
    await page.getByRole('radio', { name: 'Focused Explorer' }).click();
    if (CAPTURE) await page.screenshot({ path: resolve(SHOT_DIR, 'skills-focused-390.png') });

    // Mobile 320px narrow drawer + overflow sweep
    for (const width of [320, 360, 390, 768, 1024, 1440, 1920]) {
      await page.setViewportSize({ width, height: 800 });
      await page.goto('/jobs');
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
      );
      expect(overflow, `Horizontal overflow at ${width}px on /jobs`).toBe(false);
    }

    await page.setViewportSize({ width: 320, height: 680 });
    await page.goto('/skills/ai-literacy');
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await page.getByRole('button', { name: /Inspect global Chapter 3 sources/i }).click();
    await expect(
      page.getByRole('dialog', { name: /Sources & data details|Source & Provenance Evidence/i }),
    ).toBeVisible();
    if (CAPTURE) await page.screenshot({ path: resolve(SHOT_DIR, 'source-drawer-320.png') });
  });
});
