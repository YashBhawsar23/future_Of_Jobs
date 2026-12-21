import { mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const CAPTURE =
  process.env.CAPTURE_STAGE11 === '1' ||
  process.env.CAPTURE_STAGE11R === '1' ||
  process.env.CAPTURE_STAGE11FC === '1';
const CAPTURE_FC = process.env.CAPTURE_STAGE11FC === '1';
const SHOT_DIR = resolve(
  process.cwd(),
  process.env.CAPTURE_STAGE11FC === '1'
    ? 'audit/screenshots/stage11fc'
    : process.env.CAPTURE_STAGE11R === '1'
      ? 'audit/screenshots/stage11r'
      : 'audit/screenshots/stage11',
);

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

test.describe('Stage 11 Report Library, Glossary, Methodology & Sources E2E', () => {
  test('Report Library navigation, filters, entry inspector, Light/Dark axe', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/report');
    await expect(page.getByRole('heading', { level: 1 })).toContainText(/Future of Jobs Report 2027/i);
    await expect(page.getByText(/53 figures · 12 research boxes · 6 tables/i)).toBeVisible();
    await saveShot(page, '01-report-landing-light.png', true);
    if (CAPTURE_FC) {
      await page.locator('#coverage-summary').scrollIntoViewIfNeeded();
      await saveShot(page, '01-report-inventory-coverage-light.png', false);
      await page.locator('#additional-references').scrollIntoViewIfNeeded();
      await saveShot(page, '02-report-ch2-additional-refs-light.png', false);
    }

    const axeLight = await new AxeBuilder({ page }).analyze();
    expect(axeLight.violations, JSON.stringify(axeLight.violations, null, 2)).toEqual([]);

    await page.getByLabel(/Search report figures/i).fill('Figure 5.12');
    await expect(page.getByText(/Exact report reference/i)).toBeVisible();
    await expect(page.getByText(/Hard-to-hire skills by industry/i)).toHaveCount(0);
    await page.getByRole('button', { name: /Figure 5\.12/i }).first().click();
    await page.locator('#report-directory').scrollIntoViewIfNeeded();
    await saveShot(page, '02-report-filtered-light.png', false);

    await page.getByRole('button', { name: /Switch to dark theme|Dark/i }).first().click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    await saveShot(page, '03-report-dark.png', false);
    const axeDark = await new AxeBuilder({ page }).analyze();
    expect(axeDark.violations, JSON.stringify(axeDark.violations, null, 2)).toEqual([]);
  });

  test('Glossary search, interactive statistical examples, Methodology & Sources Light/Dark axe', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/glossary');
    await expect(page.getByRole('heading', { level: 1 })).toContainText(/Plain-language guide/i);
    await saveShot(page, '04-glossary-landing-light.png', false);
    const axeGlossary = await new AxeBuilder({ page }).analyze();
    expect(axeGlossary.violations, JSON.stringify(axeGlossary.violations, null, 2)).toEqual([]);

    await page.locator('#stat-examples').scrollIntoViewIfNeeded();
    await page.getByRole('tab', { name: '% vs. percentage points' }).click();
    await saveShot(page, '05-glossary-examples-light.png', false);
    if (CAPTURE_FC) {
      const startSlider = page.getByRole('slider').first();
      await startSlider.fill('0');
      await expect(page.getByText(/Undefined \(cannot divide by 0%\)/i)).toBeVisible();
      await saveShot(page, '03-stat-calc-zero-baseline-light.png', false);
    }

    // Methodology
    await page.goto('/methodology');
    await expect(page.getByRole('heading', { level: 1 })).toContainText(/How this research was produced/i);
    await saveShot(page, '06-methodology-landing-light.png', true);
    const axeMeth = await new AxeBuilder({ page }).analyze();
    expect(axeMeth.violations, JSON.stringify(axeMeth.violations, null, 2)).toEqual([]);

    // Sources
    await page.goto('/sources');
    await expect(page.getByRole('heading', { level: 1 })).toContainText(/Where every figure comes from/i);
    await saveShot(page, '07-sources-landing-light.png', true);
    const axeSources = await new AxeBuilder({ page }).analyze();
    expect(axeSources.violations, JSON.stringify(axeSources.violations, null, 2)).toEqual([]);

    await page.locator('#ledger').scrollIntoViewIfNeeded();
    await saveShot(page, '08-sources-ledger-light.png', false);

    // Global Search Stage 11-R exact identifier check (S11-008)
    await page.getByRole('button', { name: /Search/i }).first().click();
    const modalSearch = page.getByLabel(/Search modules, jobs/i);
    await modalSearch.fill('Figure 5.12');
    await expect(page.getByText(/AI deployment depth/i).first()).toBeVisible();
    await expect(page.getByText(/Exact report reference/i).first()).toBeVisible();
    await expect(page.getByText(/Figure 3\.12/i)).toHaveCount(0);
    await saveShot(page, '09-search-stage11-light.png', false);
    await modalSearch.fill('Figure 99.99');
    await expect(page.getByText(/No verified matches found/i)).toBeVisible();
    await page.keyboard.press('Escape');

    // Easy mode check on Sources (S11-006 / FC-006)
    await page.getByRole('radio', { name: /^Easy/i }).first().click();
    await expect(page.getByText(/Data checks & known limits/i)).toBeVisible();
    if (CAPTURE_FC) {
      await page.locator('#provenance-guide').scrollIntoViewIfNeeded();
      await saveShot(page, '04-sources-easy-provenance-light.png', false);
    }
    await page.locator('#ledger').scrollIntoViewIfNeeded();
    await saveShot(page, '10-sources-easy-light.png', false);
    await page.getByRole('radio', { name: /^Standard/i }).first().click();
  });

  test('responsive zero horizontal overflow across 9 viewports on all 4 Stage 11 routes', async ({ page }) => {
    const routes = [
      { path: '/report', shot: '11-report-mobile-390.png' },
      { path: '/glossary', shot: '12-glossary-mobile-390.png' },
      { path: '/methodology', shot: '13-methodology-mobile-390.png' },
      { path: '/sources', shot: '14-sources-mobile-390.png' },
    ];
    const widths = [320, 360, 390, 480, 768, 1024, 1280, 1440, 1920];
    for (const width of widths) {
      await page.setViewportSize({ width, height: 844 });
      for (const r of routes) {
        await page.goto(r.path);
        await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth > window.innerWidth + 1,
        );
        expect(overflow, `Overflow on ${r.path} at ${width}px`).toBe(false);
        if (width === 390) {
          await saveShot(page, r.shot, false);
        }
        if (CAPTURE_FC && width === 320 && r.path === '/glossary') {
          await saveShot(page, '05-glossary-mobile-320.png', false);
        }
      }
    }
  });
});
