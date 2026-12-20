import { mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const CAPTURE = process.env.CAPTURE_STAGE10 === '1';
const SHOT_DIR = resolve(process.cwd(), 'audit/screenshots/stage10');

async function saveShot(page: import('@playwright/test').Page, name: string, fullPage = false) {
  if (!CAPTURE) return;
  mkdirSync(SHOT_DIR, { recursive: true });
  if (fullPage) {
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior }));
  }
  await page.evaluate(
    () => new Promise<void>((r) => requestAnimationFrame(() => requestAnimationFrame(() => r()))),
  );
  await page.screenshot({ path: resolve(SHOT_DIR, name), fullPage, animations: 'disabled' });
}

test.describe('Stage 10 Career Navigator & Comparison Centre E2E', () => {
  test('Career Navigator neutral landing, non-tech & declining selection, reading levels, Light/Dark axe', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/career-navigator');
    await expect(page.getByRole('heading', { level: 1 })).toContainText(/Explore work, skills, and pathways/i);
    await expect(page.getByText(/Choose an occupation to inspect/i)).toBeVisible();
    await saveShot(page, '01-navigator-landing-light.png', true);

    const axeLight = await new AxeBuilder({ page }).analyze();
    expect(axeLight.violations, JSON.stringify(axeLight.violations, null, 2)).toEqual([]);

    // Non-tech role: Nurses
    await page.getByRole('button', { name: /Nurses \(Healthcare\)/i }).click();
    await expect(page.getByText('~+8.4M')).toBeVisible();
    await expect(page.getByRole('button', { name: /View selected occupation/i })).toBeVisible();
    await saveShot(page, '02-navigator-nurses-light.png', true);

    // Declining role with transition pathways: Cashiers
    await page.getByRole('button', { name: /Cashiers \(Retail\)/i }).click();
    const evidenceHeading = page.getByText(/What information is available for this job\?/i);
    await expect(evidenceHeading).toBeVisible();
    await evidenceHeading.scrollIntoViewIfNeeded();
    await saveShot(page, '03-navigator-cashiers-transitions-light.png', false);

    // Global skills context separation shot (ST10-005)
    const skillsHeading = page.getByRole('heading', { name: /Explore skills employers value globally/i });
    await skillsHeading.scrollIntoViewIfNeeded();
    await saveShot(page, '13-navigator-global-skills-light.png', false);

    // Easy mode check (ST10-004)
    await page.getByRole('radio', { name: /^Easy/i }).first().click();
    await evidenceHeading.scrollIntoViewIfNeeded();
    await saveShot(page, '14-navigator-easy-mode-light.png', false);
    await page.getByRole('radio', { name: /^Standard/i }).first().click();

    // Dark mode check
    await page.getByRole('button', { name: /Switch to dark theme|Dark/i }).first().click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    await saveShot(page, '04-navigator-dark.png', true);
    const axeDark = await new AxeBuilder({ page }).analyze();
    expect(axeDark.violations, JSON.stringify(axeDark.violations, null, 2)).toEqual([]);
  });

  test('Comparison Centre presets, URL state, missing value honesty, economy/industry comparison & Light/Dark axe', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/compare');
    await expect(page.getByRole('heading', { level: 1 })).toContainText(/Compare jobs, skills, economies/i);
    await expect(page.getByText(/Select items to begin comparing/i)).toBeVisible();
    await saveShot(page, '05-compare-landing-light.png', true);

    // Preset: Nurses, Farming & Construction (millions)
    await page.getByRole('button', { name: /Nurses, Farming & Construction/i }).click();
    await expect(page.getByText('~+12M').first()).toBeVisible();
    await expect(page.getByRole('button', { name: /View comparison results/i })).toBeVisible();
    await saveShot(page, '06-compare-occupations-millions-light.png', true);

    // Sort check on /compare (ST10-001)
    await page.locator('#compare-occ-sort').selectOption('decline_pct_desc');
    await page.locator('#compare-occ-sort').scrollIntoViewIfNeeded();
    await saveShot(page, '15-compare-sort-decline-light.png', false);
    await page.locator('#compare-occ-sort').selectOption('alphabetical');

    // Data table toggle
    await page.getByRole('button', { name: 'Data Table' }).click();
    await page.locator('#compare-centre-chart').scrollIntoViewIfNeeded();
    await saveShot(page, '07-compare-table-light.png', false);

    // Missing value state via direct URL
    await page.goto(
      '/compare?type=occupation&ids=security-management-specialists,agricultural-workers&metric=occ_net_millions',
    );
    const missingBanner = page.getByText(/Not published in Figure 2\.3/i);
    await expect(missingBanner).toBeVisible();
    await page.locator('#compare-centre-chart').scrollIntoViewIfNeeded();
    await saveShot(page, '08-compare-missing-value-light.png', false);

    // Economy comparison (Nigeria, Brazil, Germany)
    await page.goto('/compare?type=economy&ids=nigeria,brazil,germany');
    await expect(page.getByText('Nigeria').first()).toBeVisible();
    await saveShot(page, '09-compare-economies-light.png', true);

    // Dark mode check on Compare
    await page.getByRole('button', { name: /Switch to dark theme|Dark/i }).first().click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    await page.locator('#compare-centre-profiles').scrollIntoViewIfNeeded();
    await saveShot(page, '10-compare-dark.png', false);
    const axeCompareDark = await new AxeBuilder({ page }).analyze();
    expect(axeCompareDark.violations, JSON.stringify(axeCompareDark.violations, null, 2)).toEqual([]);
  });

  test('responsive zero horizontal overflow across 8 viewports on /career-navigator and /compare', async ({ page }) => {
    const widths = [320, 360, 390, 480, 768, 1024, 1280, 1440, 1920];
    for (const width of widths) {
      await page.setViewportSize({ width, height: 844 });
      await page.goto('/career-navigator?role=nurses');
      await expect(page.getByText('~+8.4M')).toBeVisible();
      const overflowNav = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth + 1,
      );
      expect(overflowNav, `Overflow on /career-navigator at ${width}px`).toBe(false);
      if (width === 390) {
        await saveShot(page, '11-navigator-mobile-390.png', true);
      }

      await page.goto('/compare?type=occupation&ids=nurses,agricultural-workers,cashiers&metric=occ_net_millions');
      await expect(page.getByText('~+12M').first()).toBeVisible();
      const overflowCmp = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth + 1,
      );
      expect(overflowCmp, `Overflow on /compare at ${width}px`).toBe(false);
      if (width === 390) {
        await saveShot(page, '12-compare-mobile-390.png', true);
      }
    }
  });
});
