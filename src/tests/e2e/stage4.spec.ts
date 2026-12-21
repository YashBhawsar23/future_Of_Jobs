import { AxeBuilder } from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { mkdirSync } from 'node:fs';
import { resolve } from 'node:path';

const SCREENSHOT_DIR = resolve(process.cwd(), 'audit/screenshots/stage4');
const CAPTURE = process.env.CAPTURE_STAGE4 === '1' || process.env.CAPTURE_SCREENSHOTS === '1';
if (CAPTURE) mkdirSync(SCREENSHOT_DIR, { recursive: true });

const VIEWPORTS = [
  { name: '320', width: 320, height: 680 },
  { name: '375', width: 375, height: 812 },
  { name: '390', width: 390, height: 844 },
  { name: '768', width: 768, height: 1024 },
  { name: '1024', width: 1024, height: 768 },
  { name: '1280', width: 1280, height: 800 },
  { name: '1440', width: 1440, height: 900 },
  { name: '1920', width: 1920, height: 1080 },
];

test.describe('Stage 4 Foundation E2E, Accessibility & Responsive Audit', () => {
  test('navigates shell routes, persists theme across reload, and resolves legacy redirects + 404', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/');
    await expect(page.getByRole('heading', { level: 1 })).toContainText(
      'A changing world. A changing workforce.',
    );

    // Toggle dark theme and verify persistence after full reload
    await page.getByRole('button', { name: /Switch to dark theme/i }).click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    await page.reload();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    if (CAPTURE) await page.screenshot({ path: resolve(SCREENSHOT_DIR, 'home-1280-dark.png'), fullPage: true });

    // Switch back to light theme
    await page.getByRole('button', { name: /Switch to light theme/i }).click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
    if (CAPTURE) await page.screenshot({ path: resolve(SCREENSHOT_DIR, 'home-1280-light.png'), fullPage: true });

    // Test keyboard skip link on fresh page load & Explore mega-menu
    await page.goto('/');
    await page.keyboard.press('Tab');
    await expect(page.getByText('Skip to main content')).toBeFocused();
    await page.getByRole('button', { name: 'Explore' }).click();
    await expect(page.getByText('Geographies & Sectors')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.getByText('Geographies & Sectors')).not.toBeVisible();

    // Test legacy alias redirect (/countries/india -> /economies/india)
    await page.goto('/countries/india');
    await expect(page).toHaveURL(/\/economies\/india$/);
    await expect(page.getByRole('heading', { level: 1 })).toContainText(/india/i);

    // Test 404 page
    await page.goto('/non-existent-route-check');
    await expect(page.getByRole('heading', { level: 1 })).toContainText("couldn't find that page");
  });

  test('passes automated axe-core WCAG 2.2 AA scan in both Light and Dark themes', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/');
    const lightScan = await new AxeBuilder({ page }).analyze();
    expect(lightScan.violations).toEqual([]);

    await page.getByRole('button', { name: /Switch to dark theme/i }).click();
    const darkScan = await new AxeBuilder({ page }).analyze();
    expect(darkScan.violations).toEqual([]);

    await page.goto('/about');
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    const aboutScan = await new AxeBuilder({ page }).analyze();
    expect(aboutScan.violations).toEqual([]);
  });

  test('renders across all 8 approved viewports (320px–1920px) with zero horizontal overflow', async ({
    page,
  }) => {
    for (const vp of VIEWPORTS) {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      await page.goto('/');
      const hasOverflow = await page.evaluate(
        () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
      );
      expect(hasOverflow, `Horizontal overflow detected at ${vp.name}px`).toBe(false);

      if (CAPTURE && (vp.name === '320' || vp.name === '375')) {
        await page.screenshot({
          path: resolve(SCREENSHOT_DIR, `home-${vp.name}-light.png`),
          fullPage: true,
        });
      }
    }

    // Verify mobile drawer works cleanly at 375px
    await page.setViewportSize({ width: 375, height: 812 });
    await page.getByRole('button', { name: 'Open navigation menu' }).click();
    const drawer = page.getByRole('dialog', { name: 'Navigate FutureWork 2032' });
    await expect(drawer).toBeVisible();
    await expect(drawer.getByRole('link', { name: 'Discover' })).toBeVisible();
    if (CAPTURE) await page.screenshot({ path: resolve(SCREENSHOT_DIR, 'mobile-drawer-375.png') });
  });

  test('verifies dev showcase real-data integration & axe scan when SHOWCASE_MODE=1', async ({
    page,
  }) => {
    test.skip(process.env.SHOWCASE_MODE !== '1', 'SHOWCASE_MODE=1 only runs on dev server');
    page.on('pageerror', (err) => console.error('SHOWCASE PAGEERROR:', err));
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/dev/design-system');

    await expect(page.getByRole('heading', { level: 1 })).toContainText(
      'Design System Showcase',
      { timeout: 15_000 },
    );
    await expect(page.getByText('Projected Jobs Created')).toBeVisible();
    await expect(page.getByText('+217M')).toBeVisible();
    await expect(page.getByText('1,480M')).toBeVisible();

    // Test lazy single-profile India load button
    await page.getByRole('button', { name: 'Load India Profile' }).click();
    await expect(page.getByText(/Loaded India \(ECON-INDIA-018\)/)).toBeVisible();

    // Wait briefly for ECharts canvases to paint, scroll to top for clean sticky header capture
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(400);
    if (CAPTURE) await page.screenshot({ path: resolve(SCREENSHOT_DIR, 'showcase-1440-light.png'), fullPage: true });
    const lightAxe = await new AxeBuilder({ page }).analyze();
    expect(lightAxe.violations).toEqual([]);

    await page.getByRole('button', { name: /Switch to dark theme/i }).click();
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(300);
    if (CAPTURE) await page.screenshot({ path: resolve(SCREENSHOT_DIR, 'showcase-1440-dark.png'), fullPage: true });
    const darkAxe = await new AxeBuilder({ page }).analyze();
    expect(darkAxe.violations).toEqual([]);
  });
});
