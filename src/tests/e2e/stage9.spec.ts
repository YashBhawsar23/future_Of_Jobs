import { mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const CAPTURE = process.env.CAPTURE_STAGE9 === '1';
const SHOT_DIR = resolve(process.cwd(), 'audit/screenshots/stage9');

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

test.describe('Stage 9 Interactive Stories E2E', () => {
  test('stories hub filters, guided path, search, bookmarks, and Light/Dark axe', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/stories');
    await expect(page.getByRole('heading', { level: 1 })).toContainText(/Big questions about the future of work/i);
    await expect(page.getByText('Showing 14 of 14 stories')).toBeVisible();
    const footerSearchBtn = page.locator('footer').getByRole('button', { name: 'Global Search' });
    await expect(footerSearchBtn).toBeVisible();
    await expect(footerSearchBtn).not.toContainText(/Upcoming/i);

    await saveShot(page, '01-stories-hub-desktop-light.png', true);

    const axeLight = await new AxeBuilder({ page }).analyze();
    expect(axeLight.violations, JSON.stringify(axeLight.violations, null, 2)).toEqual([]);

    // Category filter & search reset
    await page.getByRole('button', { name: 'Technology and AI' }).click();
    await expect(page.getByText('Showing 2 of 14 stories')).toBeVisible();
    await saveShot(page, '02-stories-hub-filtered-light.png', false);

    await page.getByRole('button', { name: 'Reset filters' }).click();
    await expect(page.getByText('Showing 14 of 14 stories')).toBeVisible();

    // Dark theme check
    await page.getByRole('button', { name: /Switch to dark theme|Dark/i }).first().click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    await saveShot(page, '03-stories-hub-desktop-dark.png', true);

    const axeDark = await new AxeBuilder({ page }).analyze();
    expect(axeDark.violations, JSON.stringify(axeDark.violations, null, 2)).toEqual([]);
  });

  test('ST-01, ST-05, ST-12, ST-10, ST-11 interactive flows, reading levels, evidence drawer & invalid slug', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });

    // ST-01 direct URL & refresh
    await page.goto('/stories/what-will-happen-to-jobs-2032');
    await expect(page.getByRole('heading', { level: 1 })).toContainText('What Will Happen to Jobs by 2032?');
    await expect(page.getByText(/How do 217M created and 128M displaced jobs add up/i)).toBeVisible();
    await saveShot(page, '04-st01-detail-desktop-light.png', true);

    // Reading level toggle
    await page.getByRole('radio', { name: /Detailed/i }).click();
    await expect(page.getByText(/China global-structure multiplier/i).first()).toBeVisible();
    await saveShot(page, '05-st01-detailed-light.png', false);

    await page.getByRole('radio', { name: /Easy/i }).click();
    await saveShot(page, '06-st01-easy-light.png', false);

    // Bookmark persistence across reload
    const saveBtn = page.getByRole('button', { name: /Save bookmark/i });
    await saveBtn.click();
    await expect(page.getByRole('button', { name: 'Saved' })).toBeVisible();
    await page.reload();
    await expect(page.getByRole('button', { name: 'Saved' })).toBeVisible();

    // ST-05 100-worker grid + EvidenceDrawer + Data Table
    await page.goto('/stories/workforce-of-100-people');
    await expect(page.getByRole('heading', { name: /Out of 100 covered workers/i })).toBeVisible();
    const axeDetailLight = await new AxeBuilder({ page }).analyze();
    expect(axeDetailLight.violations, JSON.stringify(axeDetailLight.violations, null, 2)).toEqual([]);
    await page.getByRole('button', { name: /Unlikely to receive: 14/i }).click();
    await expect(page.getByText(/Exploring chart independently:/i)).toBeVisible();
    await expect(page.getByRole('button', { name: /Sync chart to this step/i })).toBeVisible();
    await saveShot(page, '07-st05-100workers-light.png', true);
    await page.getByRole('button', { name: /Reset to Step 1/i }).click();
    await expect(page.getByText(/Exploring chart independently:/i)).toBeHidden();

    await page.getByRole('button', { name: /Check against the report/i }).click();
    await expect(page.getByText(/over 1 in 5/i)).toBeVisible();

    await page.getByRole('button', { name: 'Data Table' }).click();
    await saveShot(page, '08-st05-table-light.png', false);

    // Dark mode accessibility on detail page
    await page.getByRole('button', { name: /Switch to dark theme|Dark/i }).first().click();
    await saveShot(page, '09-st05-desktop-dark.png', false);
    const axeDetailDark = await new AxeBuilder({ page }).analyze();
    expect(axeDetailDark.violations, JSON.stringify(axeDetailDark.violations, null, 2)).toEqual([]);
    await page.getByRole('button', { name: /Switch to light theme|Light/i }).first().click();

    // ST-12 Predict-and-Reveal + % vs M toggle
    await page.goto('/stories/fastest-percent-vs-most-jobs');
    await expect(page.getByText(/Fastest percentage growth vs most total new jobs/i)).toBeVisible();
    await page.getByRole('button', { name: /\+8%–14% farming/i }).click();
    await expect(page.getByText(/Spot on/i)).toBeVisible();
    await saveShot(page, '10-st12-predict-millions-light.png', true);

    // ST-10 & ST-11 quick render checks
    await page.goto('/stories/workforce-shifts-across-regions-2032');
    await expect(page.getByText(/Five economies side by side/i)).toBeVisible();
    await expect(page.getByText(/Five economies in view/i).first()).toBeVisible();
    await expect(page.getByText(/Five continents in view/i)).toHaveCount(0);
    await saveShot(page, '11-st10-global-economies-light.png', false);

    await page.goto('/stories/job-creation-does-not-equal-security');
    await expect(page.getByText(/ADP Box 5.2/i).first()).toBeVisible();
    await saveShot(page, '12-st11-adp-ranks-light.png', false);

    // Invalid slug
    await page.goto('/stories/not-a-real-slug');
    await expect(page.getByText('Story not found')).toBeVisible();
  });

  test('responsive zero horizontal overflow across viewports on hub and story detail', async ({ page }) => {
    const widths = [320, 390, 480, 768, 1024, 1280, 1440, 1920];
    for (const width of widths) {
      await page.setViewportSize({ width, height: 844 });
      await page.goto('/stories');
      await expect(page.getByText('Showing 14 of 14 stories')).toBeVisible();
      const overflowHub = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth + 1,
      );
      expect(overflowHub, `Horizontal overflow on /stories at ${width}px`).toBe(false);
      if (width === 390) {
        await saveShot(page, '13-stories-hub-mobile-390.png', true);
      }

      await page.goto('/stories/workforce-of-100-people');
      await expect(page.getByRole('heading', { name: /Out of 100 covered workers/i })).toBeVisible();
      const overflowDetail = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth + 1,
      );
      expect(overflowDetail, `Horizontal overflow on ST-05 at ${width}px`).toBe(false);
      if (width === 390) {
        await saveShot(page, '14-st05-detail-mobile-390.png', true);
      }
    }
  });
});
