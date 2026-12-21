import { AxeBuilder } from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { mkdirSync } from 'node:fs';
import { resolve } from 'node:path';

const AFTER_DIR = resolve(process.cwd(), 'audit/screenshots/stage5e/after');
const CAPTURE = process.env.CAPTURE_STAGE5E === '1' || process.env.CAPTURE_SCREENSHOTS === '1';
if (CAPTURE) mkdirSync(AFTER_DIR, { recursive: true });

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

test.describe('Stage 5E Visual Refinement Verification & Screenshot Suite', () => {
  test('captures all 12 primary after screenshots (1440px & 390px Light/Dark) with zero axe-core violations', async ({
    page,
  }) => {
    test.setTimeout(90_000);
    for (const route of TARGET_ROUTES) {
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
          path: resolve(AFTER_DIR, `${route.key}-1440-light.png`),
          fullPage: true,
        });
      }
      const lightAxe = await new AxeBuilder({ page }).analyze();
      expect(lightAxe.violations, `Light axe failed on ${route.path}`).toEqual([]);

      await page.getByRole('button', { name: /Switch to dark theme/i }).click();
      await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.waitForTimeout(200);
      if (CAPTURE) {
        await page.screenshot({
          path: resolve(AFTER_DIR, `${route.key}-1440-dark.png`),
          fullPage: true,
        });
      }
      const darkAxe = await new AxeBuilder({ page }).analyze();
      expect(darkAxe.violations, `Dark axe failed on ${route.path}`).toEqual([]);

      await page.setViewportSize({ width: 390, height: 844 });
      await page.evaluate(() => window.scrollTo(0, 0));
      if (CAPTURE) {
        await page.screenshot({
          path: resolve(AFTER_DIR, `${route.key}-390-dark.png`),
          fullPage: true,
        });
      }

      await page.getByRole('button', { name: /Switch to light theme/i }).click();
      await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
      await page.evaluate(() => window.scrollTo(0, 0));
      if (CAPTURE) {
        await page.screenshot({
          path: resolve(AFTER_DIR, `${route.key}-390-light.png`),
          fullPage: true,
        });
      }
    }
  });

  test('captures 1920px, 320px, and interactive states cleanly without Part II profile fetches', async ({
    page,
  }) => {
    const fetchedUrls: string[] = [];
    page.on('request', (req) => {
      if (req.url().includes('/data/')) fetchedUrls.push(req.url());
    });

    // 1920px wide captures for Home and Overview
    await page.setViewportSize({ width: 1920, height: 1080 });
    await page.goto('/');
    await expect(page.locator('#hero').getByText('▲ +217M')).toBeVisible();
    if (CAPTURE) await page.screenshot({ path: resolve(AFTER_DIR, 'home-1920-light.png') });

    await page.goto('/overview');
    await expect(page.getByRole('navigation', { name: 'On this page' })).toBeVisible();
    if (CAPTURE) await page.screenshot({ path: resolve(AFTER_DIR, 'overview-1920-light.png') });

    // Interactive Homepage captures at 1440px
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');
    await expect(page.locator('#hero').getByText('▲ +217M')).toBeVisible();
    if (CAPTURE) await page.screenshot({ path: resolve(AFTER_DIR, 'hero-1440-light.png') });

    await page.locator('#workers-100').scrollIntoViewIfNeeded();
    await expect(page.getByText('36/100')).toBeVisible();
    await page.getByRole('button', { name: /Requiring training, unlikely to receive it/i }).click();
    if (CAPTURE) await page.screenshot({ path: resolve(AFTER_DIR, 'waffle-interaction-1440.png') });

    await page.getByRole('radio', { name: /Easy/i }).first().click();
    await expect(page.getByText(/Out of a huge group of jobs/i)).toBeVisible();
    if (CAPTURE) await page.screenshot({ path: resolve(AFTER_DIR, 'explanation-level-eli5.png') });

    await page.locator('#FIG-2\\.4-HOME footer button').last().click();
    await expect(
      page.getByRole('dialog', { name: /Sources & data details|Source & Provenance Evidence/i }),
    ).toBeVisible();
    if (CAPTURE) await page.screenshot({ path: resolve(AFTER_DIR, 'source-drawer-open.png') });
    await page.keyboard.press('Escape');

    expect(fetchedUrls.some((u) => u.includes('/data/part2/'))).toBe(false);

    // Discover Hub chip filtering
    await page.goto('/discover');
    await page.getByRole('button', { name: 'Countries' }).click();
    await expect(page.getByText(/How does my country compare/i)).toBeVisible();
    if (CAPTURE) await page.screenshot({ path: resolve(AFTER_DIR, 'discover-filtered-1440.png') });

    // Overview Sandbox + Reduced Motion
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/overview');
    const slider = page.getByLabel(/Illustrative Jobs Created/i);
    await slider.fill('260');
    await expect(page.getByText('Net Balance: +132M')).toBeVisible();
    await page.locator('#simulator').scrollIntoViewIfNeeded();
    if (CAPTURE) await page.screenshot({ path: resolve(AFTER_DIR, 'overview-simulator-1440.png') });

    // 320px critical section captures
    await page.setViewportSize({ width: 320, height: 680 });
    await page.goto('/');
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    if (CAPTURE) await page.screenshot({ path: resolve(AFTER_DIR, 'home-320-narrow-light.png') });
    await page.goto('/discover');
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    if (CAPTURE) await page.screenshot({ path: resolve(AFTER_DIR, 'discover-320-narrow-light.png') });
  });

  test('verifies zero horizontal overflow across all 8 viewports on /, /discover, and /overview', async ({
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
        expect(overflow, `Overflow at ${vp.name}px on ${route.path}`).toBe(false);
      }
    }
  });
});
