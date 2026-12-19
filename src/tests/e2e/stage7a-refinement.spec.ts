import { existsSync, mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const SHOT_DIR = resolve(process.cwd(), 'audit/screenshots/stage7a-refinement');
const CAPTURE = process.env.CAPTURE_STAGE7A_R === '1';

async function setThemeAndLevel(
  page: import('@playwright/test').Page,
  theme: 'light' | 'dark',
  level: 'eli5' | 'simplified' | 'detailed',
) {
  await page.evaluate(
    ({ th, lvl }) => {
      localStorage.setItem(
        'fw2032_preferences',
        JSON.stringify({
          state: { theme: th, explanationLevel: lvl, bookmarks: [] },
          version: 0,
        }),
      );
      localStorage.setItem('fw2032_theme', th);
      document.documentElement.dataset.theme = th;
      document.documentElement.style.colorScheme = th;
    },
    { th: theme, lvl: level },
  );
}

test.describe('Stage 7A-R — Geographic UX, Education & Provenance Refinement E2E', () => {
  test('verifies terminology adaptation, non-overlapping map bins, aggregate vs record provenance, and Light/Dark UI', async ({
    page,
  }) => {
    test.setTimeout(120_000);
    if (CAPTURE && !existsSync(SHOT_DIR)) mkdirSync(SHOT_DIR, { recursive: true });

    await page.setViewportSize({ width: 1440, height: 960 });
    await page.goto('/economies');
    await expect(page.getByRole('heading', { level: 1 })).toContainText('55 surveyed economies');

    // UI-7A-02: Zero unsupported ~140+ claims or raw >= operators in Simplified KPIs
    await expect(page.getByText(/~140\+/)).toHaveCount(0);
    await expect(page.getByText('Unprofiled Territories', { exact: true })).toBeVisible();
    await expect(page.getByText('Global job-change benchmark')).toBeVisible();

    // UI-7A-04: Non-overlapping integer bins on default labourChurnPct (10–15%, 16–21%, 22–27%, 28–33%, 34–38%)
    await expect(page.getByText('10–15%')).toBeVisible();
    await expect(page.getByText('16–21%')).toBeVisible();

    // UI-7A-05: Unselected map header cites 55 WEF Profiled Economies aggregate range, not India p. 154
    await expect(
      page.getByRole('button', { name: /55 WEF Profiled Economies/i }),
    ).toBeVisible();

    if (CAPTURE) {
      await page.screenshot({ path: resolve(SHOT_DIR, 'economies-light-1440.png') });
    }

    // ELI5 mode changes labels & adds pp helper cleanly
    await page.getByRole('radio', { name: /Easy/i }).first().click();
    await expect(page.getByText(/Jobs are changing at different speeds/i)).toBeVisible();
    if (CAPTURE) {
      await page.screenshot({ path: resolve(SHOT_DIR, 'economies-eli5-1440.png') });
    }

    // Detailed mode restores formal report terminology
    await page.getByRole('radio', { name: 'Detailed' }).first().click();
    await expect(page.getByText('Global Churn Ref.')).toBeVisible();
    if (CAPTURE) {
      await page.screenshot({ path: resolve(SHOT_DIR, 'economies-detailed-1440.png') });
    }

    // Return to Standard and test dynamic SourceDrawer upon selecting India + Dark theme
    await page.getByRole('radio', { name: /Standard/i }).first().click();
    await page.getByRole('button', { name: /^India$/ }).first().click();
    const indiaMapSourceBtn = page.getByRole('button', { name: /India · .*p\. 15[34]/i });
    await expect(indiaMapSourceBtn).toBeVisible();

    await indiaMapSourceBtn.click();
    const simDrawer = page.getByRole('dialog', { name: 'Sources & data details' });
    await expect(simDrawer).toBeVisible();
    await expect(simDrawer.getByText('Survey Population')).toBeVisible();
    await expect(simDrawer.getByText('Metric Denominator / Base')).toBeVisible();
    await expect(simDrawer.getByText('Direct text / table readout')).toBeVisible();
    if (CAPTURE) {
      await page.screenshot({ path: resolve(SHOT_DIR, 'source-drawer-simplified-1440.png') });
    }
    await page.keyboard.press('Escape');

    // UI-7A-13: Visual Comparison panel with Bar Chart + Data Table modes
    await page.goto('/economies?compare=india,germany,united-states-of-america#economies-compare');
    await expect(page.getByRole('heading', { name: /Comparing 3 economies/i })).toBeVisible();
    await expect(page.getByRole('button', { name: /Visual Comparison/i })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    await page.locator('#economies-compare-panel').scrollIntoViewIfNeeded();
    if (CAPTURE) {
      await page.screenshot({ path: resolve(SHOT_DIR, 'economies-compare-visual-1440.png') });
    }

    // Dark theme check & axe audit on /economies & /regions
    await setThemeAndLevel(page, 'dark', 'simplified');
    await page.goto('/economies');
    await expect(page.locator('#economies-world-map svg[role="group"]')).toBeVisible();
    const econDarkAxe = await new AxeBuilder({ page }).analyze();
    expect(econDarkAxe.violations).toEqual([]);
    if (CAPTURE) {
      await page.screenshot({ path: resolve(SHOT_DIR, 'economies-dark-1440.png') });
    }

    await page.goto('/regions');
    await expect(page.getByRole('heading', { level: 1 })).toContainText('9 global headquarters');
    await expect(page.getByText(/in UN M49 metadata/i)).toHaveCount(0);
    await expect(
      page.getByRole('button', { name: /9 WEF Profiled Regions/i }),
    ).toBeVisible();
    const regDarkAxe = await new AxeBuilder({ page }).analyze();
    expect(regDarkAxe.violations).toEqual([]);
    if (CAPTURE) {
      await page.screenshot({ path: resolve(SHOT_DIR, 'regions-dark-1440.png') });
    }

    await setThemeAndLevel(page, 'light', 'simplified');
    await page.reload();
    await expect(page.getByRole('heading', { level: 1 })).toContainText('9 global headquarters');
    if (CAPTURE) {
      await page.screenshot({ path: resolve(SHOT_DIR, 'regions-light-1440.png') });
    }
  });

  test('verifies dossier reading levels, collapsed naming note, VL-020 plain disclosure, and 320/390px mobile flow', async ({
    page,
  }) => {
    test.setTimeout(120_000);
    if (CAPTURE && !existsSync(SHOT_DIR)) mkdirSync(SHOT_DIR, { recursive: true });

    await page.setViewportSize({ width: 1440, height: 960 });
    await page.goto('/economies/india');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('India');
    await expect(page.getByText(/Key findings · Independent Summary/i)).toBeVisible();
    const indiaAxe = await new AxeBuilder({ page }).analyze();
    expect(indiaAxe.violations).toEqual([]);
    if (CAPTURE) {
      await page.screenshot({ path: resolve(SHOT_DIR, 'india-detail-light-1440.png') });
    }

    await page.getByRole('radio', { name: /Easy/i }).first().click();
    await expect(page.getByText('Expected job changes')).toBeVisible();
    await expect(page.getByText(/Imagine companies in India with 100 jobs today/i)).toBeVisible();
    await expect(page.getByText(/companies to rotate/i)).toHaveCount(0);
    if (CAPTURE) {
      await page.screenshot({ path: resolve(SHOT_DIR, 'india-detail-eli5-1440.png') });
    }

    await page.getByRole('radio', { name: 'Detailed' }).first().click();
    await expect(page.getByText(/Verified Dossier Summary/i)).toBeVisible();
    await expect(page.getByText(/>=100/)).toHaveCount(0);
    await expect(page.getByText(/>=20/)).toHaveCount(0);
    if (CAPTURE) {
      await page.screenshot({ path: resolve(SHOT_DIR, 'india-detail-detailed-1440.png') });
    }

    await page.getByRole('button', { name: /India source pages 153–154/i }).click();
    const detDrawer = page.getByRole('dialog', { name: 'Source & Provenance Evidence' });
    await expect(detDrawer).toBeVisible();
    await expect(detDrawer.getByText(/Covered formal jobs in profile roles/i)).toBeVisible();
    await expect(detDrawer.getByText(/Same base as survey population/i)).toHaveCount(0);
    await expect(detDrawer.getByText(/>=100/)).toHaveCount(0);
    if (CAPTURE) {
      await page.screenshot({ path: resolve(SHOT_DIR, 'source-drawer-detailed-1440.png') });
    }
    await page.keyboard.press('Escape');

    // Regional profile source drawer screenshot (Southern Asia)
    await setThemeAndLevel(page, 'light', 'simplified');
    await page.goto('/regions/southern-asia');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Southern Asia');
    await page.getByRole('button', { name: /Southern Asia source pages 244–245/i }).click();
    const regDrawer = page.getByRole('dialog', { name: 'Sources & data details' });
    await expect(regDrawer).toBeVisible();
    await expect(regDrawer.getByText('Surveyed employers headquartered in the region').first()).toBeVisible();
    await expect(regDrawer.getByText(/Covered formal jobs in profile roles/i)).toBeVisible();
    if (CAPTURE) {
      await page.screenshot({ path: resolve(SHOT_DIR, 'region-southern-asia-source-drawer-1440.png') });
    }
    await page.keyboard.press('Escape');

    // UI-7A-09: United States naming disclosure stays collapsed inside <details>
    await setThemeAndLevel(page, 'light', 'simplified');
    await page.goto('/economies/united-states-of-america');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('United States of America');
    const usDetails = page.locator('details', { hasText: /About naming & geographic scope/i });
    await expect(usDetails).toBeVisible();
    await expect(usDetails).not.toHaveAttribute('open', '');
    if (CAPTURE) {
      await page.screenshot({ path: resolve(SHOT_DIR, 'united-states-detail-1440.png') });
    }

    // UI-7A-10: Denmark VL-020 shows plain "About this data" in Simplified
    await page.goto('/economies/denmark');
    await expect(page.getByText('About this data')).toBeVisible();
    if (CAPTURE) {
      await page.screenshot({ path: resolve(SHOT_DIR, 'denmark-vl020-1440.png') });
    }

    // Mobile viewports (390px & 320px) + zero horizontal overflow
    for (const width of [390, 320]) {
      await page.setViewportSize({ width, height: width === 390 ? 844 : 760 });
      for (const route of ['/economies', '/economies/india', '/regions']) {
        await page.goto(route);
        await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth > window.innerWidth + 1,
        );
        expect(overflow, `Overflow on ${route} at ${width}px`).toBe(false);
      }

      if (CAPTURE && width === 390) {
        await page.goto('/economies');
        await expect(page.locator('#economies-world-map svg[role="group"]')).toBeVisible();
        await page.screenshot({ path: resolve(SHOT_DIR, 'economies-390-mobile.png') });
        await page.goto('/economies/india');
        await expect(page.getByRole('heading', { level: 1 })).toHaveText('India');
        await page.screenshot({ path: resolve(SHOT_DIR, 'india-390-mobile.png') });
        await page.goto('/regions');
        await expect(page.getByRole('heading', { level: 1 })).toContainText('9 global headquarters');
        await page.screenshot({ path: resolve(SHOT_DIR, 'regions-390-mobile.png') });
      }
      if (CAPTURE && width === 320) {
        await page.goto('/economies');
        await expect(page.locator('#economies-world-map svg[role="group"]')).toBeVisible();
        await page.screenshot({ path: resolve(SHOT_DIR, 'economies-320-mobile.png') });
      }
    }
  });
});
