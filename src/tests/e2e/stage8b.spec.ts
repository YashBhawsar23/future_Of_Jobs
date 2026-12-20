import { AxeBuilder } from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { existsSync, mkdirSync } from 'node:fs';
import { resolve } from 'node:path';

const SHOT_DIR = resolve(process.cwd(), 'audit/screenshots/stage8b');
const CAPTURE = process.env.CAPTURE_STAGE8B === '1';

const VIEWPORTS = [
  { name: '320', width: 320, height: 740 },
  { name: '375', width: 375, height: 812 },
  { name: '390', width: 390, height: 844 },
  { name: '768', width: 768, height: 1024 },
  { name: '1024', width: 1024, height: 768 },
  { name: '1280', width: 1280, height: 800 },
  { name: '1440', width: 1440, height: 960 },
  { name: '1920', width: 1920, height: 1080 },
];

test.describe('Stage 8B — Career Transitions Explorer E2E, Accessibility & Visual Verification', () => {
  test('verifies neutral initial state, role inspection, Fig 4.10/Box 4.1, search, Light/Dark axe-core, and screenshots', async ({
    page,
  }) => {
    test.setTimeout(120_000);
    if (CAPTURE && !existsSync(SHOT_DIR)) mkdirSync(SHOT_DIR, { recursive: true });

    const fetchedUrls: string[] = [];
    page.on('request', (req) => {
      if (req.url().includes('/data/')) fetchedUrls.push(req.url());
    });

    await page.setViewportSize({ width: 1440, height: 960 });
    await page.goto('/transitions', { waitUntil: 'networkidle' });

    await expect(page.getByRole('heading', { level: 1 })).toContainText(
      'How do workers move between changing jobs',
    );
    await expect(page.getByText(/no occupation is pre-assumed for you/i)).toBeVisible();

    // Ensure zero Part II individual JSON preloads
    expect(
      fetchedUrls.some((u) => /\/data\/part2\/(economies|regions|industries|clusters)\//.test(u)),
    ).toBe(false);

    // Light theme axe-core check
    const lightAxe = await new AxeBuilder({ page }).analyze();
    expect(lightAxe.violations).toEqual([]);

    if (CAPTURE) {
      await page.screenshot({ path: resolve(SHOT_DIR, '01-transitions-hero-light.png') });
    }

    // Select a role inside 27-role explorer via Limited filter -> Cashiers
    await page.locator('#role-explorer').scrollIntoViewIfNeeded();
    await page.getByRole('tab', { name: /Limited pathways \(6\)/i }).click();
    await page.locator('[id="FIG-4.7-PATHWAYS"]').getByRole('button', { name: /Cashiers/i }).click();
    await expect(page.getByRole('link', { name: /Open role profile/i })).toHaveAttribute(
      'href',
      '/jobs/cashiers',
    );
    if (CAPTURE) {
      await page.locator('#selected-role-dossier').scrollIntoViewIfNeeded();
      await page.screenshot({ path: resolve(SHOT_DIR, '02-transitions-role-dossier-light.png') });
    }

    // Check Fig 4.9 dumbbell & Fig 4.10 gap drivers & LinkedIn Box 4.1
    await page.locator('#future-shifts').scrollIntoViewIfNeeded();
    if (CAPTURE) {
      await page.screenshot({ path: resolve(SHOT_DIR, '03-transitions-future-shifts-light.png') });
    }

    await page.locator('#gap-drivers').scrollIntoViewIfNeeded();
    if (CAPTURE) {
      await page.screenshot({ path: resolve(SHOT_DIR, '04-transitions-gap-drivers-light.png') });
    }

    await page.locator('#linkedin-mobility').scrollIntoViewIfNeeded();
    if (CAPTURE) {
      await page.screenshot({ path: resolve(SHOT_DIR, '05-transitions-linkedin-box-light.png') });
    }

    await page.locator('#walkthroughs').scrollIntoViewIfNeeded();
    await page.getByRole('tab', { name: /Sheet and structural metal workers/i }).click();
    await page.waitForTimeout(250);
    if (CAPTURE) {
      await page.screenshot({ path: resolve(SHOT_DIR, '06-transitions-walkthroughs-light.png') });
    }

    // Deep-link check from /jobs/material-recording-and-stock-keeping-clerks -> /transitions?role=...
    await page.goto('/jobs/material-recording-and-stock-keeping-clerks', { waitUntil: 'networkidle' });
    const deepLink = page.getByRole('link', { name: /Explore 9-bucket transition map/i });
    await expect(deepLink).toHaveAttribute(
      'href',
      '/transitions?role=material-recording-and-stock-keeping-clerks#role-explorer',
    );

    // Global Search live /transitions intent check
    await page.keyboard.press('Control+k');
    const dialog = page.getByRole('dialog', { name: 'Search FutureWork 2032' });
    await expect(dialog).toBeVisible();
    await dialog
      .getByLabel(/Search modules, jobs, skills, trends, and glossary terms/i)
      .fill('What are transferable skills?');
    await expect(
      dialog.getByRole('button', { name: /What are transferable skills/i }).first(),
    ).toBeVisible();
    await page.keyboard.press('Escape');

    // Dark theme + axe-core check on /transitions using real header toggle button
    await page.goto('/transitions', { waitUntil: 'networkidle' });
    await page.getByRole('button', { name: /Switch to dark theme/i }).click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    await page.waitForTimeout(250);
    const darkAxe = await new AxeBuilder({ page }).analyze();
    expect(darkAxe.violations).toEqual([]);
    if (CAPTURE) {
      await page.screenshot({ path: resolve(SHOT_DIR, '07-transitions-dark-1440.png') });
      await page.locator('#future-shifts').scrollIntoViewIfNeeded();
      await page.waitForTimeout(150);
      await page.screenshot({ path: resolve(SHOT_DIR, '08-transitions-fig48-dark.png') });
    }

    // Reset theme
    await page.getByRole('button', { name: /Switch to light theme/i }).click();
  });

  test('enforces zero horizontal overflow across all 8 viewports (320px–1920px) and captures mobile', async ({
    page,
  }) => {
    test.setTimeout(120_000);
    if (CAPTURE && !existsSync(SHOT_DIR)) mkdirSync(SHOT_DIR, { recursive: true });

    for (const vp of VIEWPORTS) {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      await page.goto('/transitions', { waitUntil: 'networkidle' });
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth + 1,
      );
      expect(overflow, `Horizontal overflow on /transitions at ${vp.name}px`).toBe(false);

      if (CAPTURE && vp.width === 390) {
        await page.screenshot({ path: resolve(SHOT_DIR, '09-transitions-mobile-390-light.png') });
      }
    }
  });
});
