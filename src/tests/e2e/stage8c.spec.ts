import { AxeBuilder } from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { existsSync, mkdirSync } from 'node:fs';
import { resolve } from 'node:path';

const SHOT_DIR = resolve(process.cwd(), 'audit/screenshots/stage8c');
const CAPTURE = process.env.CAPTURE_STAGE8C === '1';

const VIEWPORTS = [
  { name: '320', width: 320, height: 740 },
  { name: '360', width: 360, height: 780 },
  { name: '390', width: 390, height: 844 },
  { name: '430', width: 430, height: 932 },
  { name: '768', width: 768, height: 1024 },
  { name: '1024', width: 1024, height: 768 },
  { name: '1280', width: 1280, height: 800 },
  { name: '1440', width: 1440, height: 960 },
  { name: '1920', width: 1920, height: 1080 },
];

test.describe('Stage 8C — Workforce Training & Strategies Explorer E2E, Accessibility & Visual Verification', () => {
  test('verifies lazy loading, 100-worker chart, strategies, ADP, comparisons, policy, scenarios, Light/Dark axe-core, and screenshots', async ({
    page,
  }) => {
    test.setTimeout(150_000);
    if (CAPTURE && !existsSync(SHOT_DIR)) mkdirSync(SHOT_DIR, { recursive: true });

    const fetchedUrls: string[] = [];
    page.on('request', (req) => {
      if (req.url().includes('/data/')) fetchedUrls.push(req.url());
    });

    await page.setViewportSize({ width: 1440, height: 960 });
    await page.goto('/workforce', { waitUntil: 'networkidle' });

    await expect(page.getByRole('heading', { level: 1 })).toContainText(
      'How can workers and organizations prepare for the future of work?',
    );

    // Zero eager Part II individual profile JSON fetches on initial mount
    expect(
      fetchedUrls.some((u) => /\/data\/part2\/(economies|regions|industries|clusters)\//.test(u)),
    ).toBe(false);

    // Light theme axe-core check
    const lightAxe = await new AxeBuilder({ page }).analyze();
    expect(lightAxe.violations).toEqual([]);

    if (CAPTURE) {
      await page.screenshot({ path: resolve(SHOT_DIR, '01-workforce-hero-light.png') });
      await page.screenshot({ path: resolve(SHOT_DIR, '21-workforce-full-light.png'), fullPage: true });
    }

    // Easy & Detailed reading levels
    await page.getByRole('radio', { name: /Easy/i }).click();
    await expect(page.getByText(/Most changing jobs do not mean starting over/i)).toBeVisible();
    if (CAPTURE) {
      await page.screenshot({ path: resolve(SHOT_DIR, '03-workforce-easy-light.png') });
    }
    await page.getByRole('radio', { name: /Detailed/i }).click();
    await expect(page.getByText(/VL-021/i).first()).toBeVisible();
    if (CAPTURE) {
      await page.screenshot({ path: resolve(SHOT_DIR, '04-workforce-detailed-light.png') });
    }
    await page.getByRole('radio', { name: /Standard/i }).click();

    // 100-Worker Unit Chart + Selected Category + Data Table
    await page.locator('#training-100').scrollIntoViewIfNeeded();
    if (CAPTURE) {
      await page.screenshot({ path: resolve(SHOT_DIR, '05-workforce-100-workers-light.png') });
    }
    await page.getByRole('button', { name: /Unlikely to receive \(14\)/i }).click();
    await expect(page.getByText(/14 of every 100 covered workers/i)).toBeVisible();
    if (CAPTURE) {
      await page.screenshot({ path: resolve(SHOT_DIR, '06-workforce-100-selected-light.png') });
    }
    await page.locator('#FIG-3\\.15-100-WORKERS').getByRole('button', { name: /Data Table/i }).click();
    if (CAPTURE) {
      await page.screenshot({ path: resolve(SHOT_DIR, '07-workforce-100-table-light.png') });
    }
    await page.locator('#FIG-3\\.15-100-WORKERS').getByRole('button', { name: /Chart/i }).click();

    // Key Concepts
    await page.locator('#concepts').scrollIntoViewIfNeeded();
    if (CAPTURE) {
      await page.screenshot({ path: resolve(SHOT_DIR, '08-workforce-concepts-light.png') });
    }

    // Strategies
    await page.locator('#strategies').scrollIntoViewIfNeeded();
    if (CAPTURE) {
      await page.screenshot({ path: resolve(SHOT_DIR, '09-workforce-strategies-light.png') });
    }

    // Barriers + ADP Box 5.2
    await page.locator('#barriers').scrollIntoViewIfNeeded();
    if (CAPTURE) {
      await page.screenshot({ path: resolve(SHOT_DIR, '10-workforce-barriers-light.png') });
    }
    await page.locator('#BOX-5\\.2-ADP-RANKS').scrollIntoViewIfNeeded();
    if (CAPTURE) {
      await page.screenshot({ path: resolve(SHOT_DIR, '11-workforce-adp-ranks-light.png') });
    }

    // Training Delivery & Assessment
    await page.locator('#delivery-roi').scrollIntoViewIfNeeded();
    if (CAPTURE) {
      await page.screenshot({ path: resolve(SHOT_DIR, '12-workforce-delivery-roi-light.png') });
    }

    // Neutral lazy Industry & Economy Comparisons
    const compareSec = page.locator('#compare-profiles');
    await compareSec.scrollIntoViewIfNeeded();
    await compareSec.getByLabel(/Search 28 industries/i).fill('Healthcare');
    await compareSec.getByRole('button', { name: /^Healthcare/i }).first().click();
    await expect(compareSec.getByRole('link', { name: /Full profile/i })).toHaveAttribute('href', '/industries/healthcare');
    if (CAPTURE) {
      await page.screenshot({ path: resolve(SHOT_DIR, '13-workforce-industry-compare-light.png') });
    }

    await compareSec.getByRole('tab', { name: /Compare Economies \(55\)/i }).click();
    await compareSec.getByLabel(/Search 55 economies/i).fill('Brazil');
    await compareSec.getByRole('button', { name: /^Brazil/i }).first().click();
    await expect(compareSec.getByRole('link', { name: /Full profile/i })).toHaveAttribute('href', '/economies/brazil');
    if (CAPTURE) {
      await page.screenshot({ path: resolve(SHOT_DIR, '14-workforce-economy-compare-light.png') });
    }

    // Policy & Inclusion
    await page.locator('#policy-inclusion').scrollIntoViewIfNeeded();
    if (CAPTURE) {
      await page.screenshot({ path: resolve(SHOT_DIR, '15-workforce-policy-light.png') });
    }
    await page.locator('#FIG-5\\.7-TALENT-POOLS').scrollIntoViewIfNeeded();
    if (CAPTURE) {
      await page.screenshot({ path: resolve(SHOT_DIR, '16-workforce-inclusion-light.png') });
    }

    // Scenarios (2 distinct sectors) + Myths
    const scenariosSec = page.locator('#scenarios-myths');
    await scenariosSec.scrollIntoViewIfNeeded();
    if (CAPTURE) {
      await page.screenshot({ path: resolve(SHOT_DIR, '17-workforce-scenario-agri-light.png') });
    }
    await scenariosSec.getByRole('tab', { name: /Healthcare/i }).click();
    await expect(scenariosSec.getByRole('heading', { name: /^Nurses$/i })).toBeVisible();
    if (CAPTURE) {
      await page.screenshot({ path: resolve(SHOT_DIR, '18-workforce-scenario-health-light.png') });
    }

    // Evidence drawer check
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.getByRole('button', { name: /Inspect Chapters 3 & 5 sources/i }).click();
    await expect(page.getByRole('dialog')).toBeVisible();
    if (CAPTURE) {
      await page.screenshot({ path: resolve(SHOT_DIR, '19-workforce-evidence-drawer-light.png') });
    }
    await page.keyboard.press('Escape');

    // Toggle Dark mode live & verify axe-core
    await page.getByRole('button', { name: /Switch to dark theme/i }).click();
    await page.waitForTimeout(200);
    const darkAxe = await new AxeBuilder({ page }).analyze();
    expect(darkAxe.violations).toEqual([]);
    if (CAPTURE) {
      await page.screenshot({ path: resolve(SHOT_DIR, '02-workforce-hero-dark.png') });
      await page.screenshot({ path: resolve(SHOT_DIR, '22-workforce-full-dark.png'), fullPage: true });
    }
  });

  test('enforces zero horizontal overflow across all 9 viewports (320px–1920px) and captures mobile/tablet', async ({
    page,
  }) => {
    test.setTimeout(120_000);
    if (CAPTURE && !existsSync(SHOT_DIR)) mkdirSync(SHOT_DIR, { recursive: true });

    for (const vp of VIEWPORTS) {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      await page.goto('/workforce', { waitUntil: 'networkidle' });
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible();

      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(overflow, `Horizontal overflow at ${vp.width}px: ${overflow}px`).toBeLessThanOrEqual(1);

      if (CAPTURE && vp.width === 320) {
        await page.screenshot({ path: resolve(SHOT_DIR, '23-workforce-mobile-320-light.png') });
      }
      if (CAPTURE && vp.width === 390) {
        await page.screenshot({ path: resolve(SHOT_DIR, '24-workforce-mobile-390-light.png') });
      }
      if (CAPTURE && vp.width === 768) {
        await page.screenshot({ path: resolve(SHOT_DIR, '25-workforce-tablet-768-light.png') });
      }
    }
  });
});
