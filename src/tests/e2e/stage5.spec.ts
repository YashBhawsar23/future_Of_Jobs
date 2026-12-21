import { AxeBuilder } from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { mkdirSync } from 'node:fs';
import { resolve } from 'node:path';

const SCREENSHOT_DIR = resolve(process.cwd(), 'audit/screenshots/stage5');
const CAPTURE = process.env.CAPTURE_STAGE5 === '1' || process.env.CAPTURE_SCREENSHOTS === '1';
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

const TARGET_ROUTES = [
  { key: 'home', path: '/', heading: 'A changing world. A changing workforce.' },
  { key: 'discover', path: '/discover', heading: 'Pick a question about work in 2032' },
  { key: 'overview', path: '/overview', heading: 'How global employment is expected to expand' },
];

test.describe('Stage 5 E2E, Accessibility, Screenshots & Lazy Data Audit', () => {
  test('captures all 12 primary full-page Light/Dark screenshots (1440px & 390px) and runs axe-core', async ({
    page,
  }) => {
    test.setTimeout(90_000);
    for (const route of TARGET_ROUTES) {
      // Desktop 1440px Light
      await page.setViewportSize({ width: 1440, height: 900 });
      await page.goto(route.path);
      await expect(page.getByRole('heading', { level: 1 })).toContainText(route.heading, {
        timeout: 15_000,
      });
      if (route.key === 'home') {
        await expect(page.getByText('Security management specialists')).toBeVisible({
          timeout: 10_000,
        });
        await expect(page.locator('#FIG-3\\.15-HOME')).toBeVisible({ timeout: 10_000 });
      }
      await page.waitForTimeout(350);
      await page.evaluate(() => window.scrollTo(0, 0));
      if (CAPTURE) {
        await page.screenshot({
          path: resolve(SCREENSHOT_DIR, `${route.key}-1440-light.png`),
          fullPage: true,
        });
      }
      const lightAxe = await new AxeBuilder({ page }).analyze();
      expect(lightAxe.violations, `Light axe failed on ${route.path}`).toEqual([]);

      // Desktop 1440px Dark
      await page.getByRole('button', { name: /Switch to dark theme/i }).click();
      await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.waitForTimeout(200);
      if (CAPTURE) {
        await page.screenshot({
          path: resolve(SCREENSHOT_DIR, `${route.key}-1440-dark.png`),
          fullPage: true,
        });
      }
      const darkAxe = await new AxeBuilder({ page }).analyze();
      expect(darkAxe.violations, `Dark axe failed on ${route.path}`).toEqual([]);

      // Mobile 390px Dark -> Light
      await page.setViewportSize({ width: 390, height: 844 });
      await page.evaluate(() => window.scrollTo(0, 0));
      if (CAPTURE) {
        await page.screenshot({
          path: resolve(SCREENSHOT_DIR, `${route.key}-390-dark.png`),
          fullPage: true,
        });
      }

      await page.getByRole('button', { name: /Switch to light theme/i }).click();
      await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
      await page.evaluate(() => window.scrollTo(0, 0));
      if (CAPTURE) {
        await page.screenshot({
          path: resolve(SCREENSHOT_DIR, `${route.key}-390-light.png`),
          fullPage: true,
        });
      }
    }
  });

  test('captures representative interactive, drawer, reduced-motion, and 320px screenshots without Part II bloat', async ({
    page,
  }) => {
    const fetchedUrls: string[] = [];
    page.on('request', (req) => {
      if (req.url().includes('/data/')) fetchedUrls.push(req.url());
    });

    // 1. Hero + Explanation Level switch + Waterfall/Waffle interaction + Source Drawer
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');
    await expect(page.locator('#hero').getByText('▲ +217M')).toBeVisible();
    if (CAPTURE) await page.screenshot({ path: resolve(SCREENSHOT_DIR, 'hero-1440-light.png') });

    // Scroll to reveal progressive below-the-fold sections
    await page.locator('#workers-100').scrollIntoViewIfNeeded();
    await expect(page.getByText('36/100')).toBeVisible();
    await page.getByRole('button', { name: /Requiring training, unlikely to receive it/i }).click();
    if (CAPTURE) await page.screenshot({ path: resolve(SCREENSHOT_DIR, 'waffle-interaction-1440.png') });

    // Switch reading level to ELI5 cleanly
    await page.getByRole('radio', { name: /Easy/i }).first().click();
    await expect(page.getByText(/Out of a huge group of jobs/i)).toBeVisible();
    if (CAPTURE) await page.screenshot({ path: resolve(SCREENSHOT_DIR, 'explanation-level-eli5.png') });

    // Open Source & Provenance Evidence Drawer
    await page.locator('#FIG-2\\.4-HOME footer button').last().click();
    await expect(
      page.getByRole('dialog', { name: /Sources & data details|Source & Provenance Evidence/i }),
    ).toBeVisible();
    if (CAPTURE) await page.screenshot({ path: resolve(SCREENSHOT_DIR, 'source-drawer-open.png') });
    await page.keyboard.press('Escape');

    // Assert zero Part II individual profile JSONs were requested on Homepage!
    expect(fetchedUrls.some((u) => u.includes('/data/part2/economies/'))).toBe(false);

    // 2. Discover Hub filtering
    await page.goto('/discover');
    await page.getByRole('radio', { name: 'Available Now' }).click();
    if (CAPTURE) await page.screenshot({ path: resolve(SCREENSHOT_DIR, 'discover-filtered-1440.png') });

    // 3. Overview Interactive Simulator + Reduced Motion check
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/overview');
    const slider = page.getByLabel(/Illustrative Jobs Created/i);
    await slider.fill('260');
    await expect(page.getByText('Net Balance: +132M')).toBeVisible();
    await page.locator('#simulator').scrollIntoViewIfNeeded();
    if (CAPTURE) await page.screenshot({ path: resolve(SCREENSHOT_DIR, 'overview-simulator-1440.png') });

    // 4. 320px narrow mobile screenshot + mobile drawer
    await page.setViewportSize({ width: 320, height: 680 });
    await page.goto('/');
    if (CAPTURE) await page.screenshot({ path: resolve(SCREENSHOT_DIR, 'home-320-narrow-light.png') });
    await page.getByRole('button', { name: 'Open navigation menu' }).click();
    await expect(page.getByRole('dialog', { name: 'Navigate FutureWork 2032' })).toBeVisible();
    if (CAPTURE) await page.screenshot({ path: resolve(SCREENSHOT_DIR, 'mobile-nav-320.png') });
  });

  test('verifies zero horizontal page overflow across all 8 viewports on /, /discover, and /overview', async ({
    page,
  }) => {
    for (const route of TARGET_ROUTES) {
      for (const vp of VIEWPORTS) {
        await page.setViewportSize({ width: vp.width, height: vp.height });
        await page.goto(route.path);
        await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
        );
        expect(overflow, `Overflow on ${route.path} at ${vp.name}px`).toBe(false);
      }
    }
  });
});
