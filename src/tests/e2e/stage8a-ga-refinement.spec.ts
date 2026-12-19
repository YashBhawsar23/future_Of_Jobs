import { mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

const SCREENSHOT_DIR = resolve(process.cwd(), 'audit/screenshots/stage8a-ga-refinement');
const CAPTURE = process.env.CAPTURE_GAREF === '1';

const VIEWPORTS_8 = [
  { name: '320px', width: 320, height: 760 },
  { name: '360px', width: 360, height: 800 },
  { name: '390px', width: 390, height: 844 },
  { name: '430px', width: 430, height: 932 },
  { name: '768px', width: 768, height: 1024 },
  { name: '1024px', width: 1024, height: 800 },
  { name: '1440px', width: 1440, height: 960 },
  { name: '1920px', width: 1920, height: 1080 },
];

async function setThemeAndLevel(
  page: Page,
  theme: 'light' | 'dark',
  level: 'eli5' | 'simplified' | 'detailed' = 'simplified',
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

test.describe('Stage 8A-GA-R General Audience Alignment, Search & Neutrality E2E', () => {
  test('verifies neutral curated surfaces, expanded AI scenarios, fixed Nursing link, and geo presets', async ({
    page,
  }) => {
    if (CAPTURE) mkdirSync(SCREENSHOT_DIR, { recursive: true });

    // 1. Homepage featured content & AI task preview
    await page.setViewportSize({ width: 1440, height: 960 });
    await page.goto('/', { waitUntil: 'networkidle' });
    await expect(page.getByRole('link', { name: 'Nigeria' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Brazil' })).toBeVisible();
    if (CAPTURE) {
      await page.locator('#world-exploration').scrollIntoViewIfNeeded();
      await page.waitForTimeout(200);
      await page.screenshot({ path: resolve(SCREENSHOT_DIR, '01-home-featured-world-light.png') });
    }

    // 2. Discover guided tracks & neutral quick chips
    await page.goto('/discover', { waitUntil: 'networkidle' });
    await expect(page.getByRole('button', { name: 'Countries' })).toBeVisible();
    await expect(page.getByRole('tab', { name: /I just want to understand the big picture first/i })).toBeVisible();
    if (CAPTURE) {
      await page.screenshot({ path: resolve(SCREENSHOT_DIR, '02-discover-neutral-light.png') });
    }

    // 3. AI Explorer expanded 11-scenario selector + frontline & tech tabs + Nursing link
    await page.goto('/ai', { waitUntil: 'networkidle' });
    const scenarioSection = page.locator('#ai-task-scenario');
    await scenarioSection.scrollIntoViewIfNeeded();
    await expect(page.getByRole('button', { name: /Frontline & Trades/i })).toBeVisible();
    if (CAPTURE) {
      await scenarioSection.screenshot({ path: resolve(SCREENSHOT_DIR, '03-ai-scenario-selector-light.png') });
    }

    // Frontline scenario: Agricultural & Farm Worker
    await page.getByRole('tab', { name: /Agricultural & Farm Worker/i }).click();
    await expect(page.getByText(/Largest global net hiring volume/i)).toBeVisible();
    if (CAPTURE) {
      await scenarioSection.screenshot({ path: resolve(SCREENSHOT_DIR, '04-ai-scenario-frontline-farm-light.png') });
    }

    // Tech scenario in Standard (plain copy) vs Easy
    await page.getByRole('tab', { name: /Software & Applications Developer/i }).click();
    await expect(page.getByText(/repetitive starter code blocks/i)).toBeVisible();
    if (CAPTURE) {
      await scenarioSection.screenshot({ path: resolve(SCREENSHOT_DIR, '05-ai-scenario-tech-plain-light.png') });
    }

    // Healthcare scenario -> corrected canonical /jobs/nurses route
    await page.getByRole('tab', { name: /Registered Nurse \/ Healthcare Worker/i }).click();
    const nurseLink = scenarioSection.getByRole('link', { name: /Explore this occupation/i });
    await expect(nurseLink).toHaveAttribute('href', '/jobs/nurses');
    await nurseLink.click();
    await page.waitForLoadState('networkidle');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Nurses');
    if (CAPTURE) {
      await page.screenshot({ path: resolve(SCREENSHOT_DIR, '12-corrected-nurses-detail-light.png') });
    }

    // 4. Duplicate ?compare= deduplication check on /jobs/agricultural-workers
    await page.goto('/jobs/agricultural-workers', { waitUntil: 'networkidle' });
    const compareHref = await page
      .getByRole('link', { name: /Compare role/i })
      .getAttribute('href');
    expect(compareHref).toContain('compare=agricultural-workers,nurses');

    // 5. Geo Explorer updated spotlights & presets + simplified warning without VL-010 in Standard
    await page.goto('/economies', { waitUntil: 'networkidle' });
    await expect(page.getByText(/not informal work, small family businesses/i)).toBeVisible();
    await expect(page.getByText(/\(VL-010\)/)).toHaveCount(0);
    await expect(page.getByRole('button', { name: 'Nigeria', exact: true })).toBeVisible();
    await expect(page.getByRole('link', { name: /Nigeria, Brazil & Germany/i })).toBeVisible();
    if (CAPTURE) {
      await page.screenshot({ path: resolve(SCREENSHOT_DIR, '15-economies-simplified-no-vl-light.png') });
      await page.locator('#economies-compare').scrollIntoViewIfNeeded();
      await page.waitForTimeout(200);
      await page.screenshot({ path: resolve(SCREENSHOT_DIR, '13-economies-geo-presets-light.png') });
    }

    // Dark theme check on /ai + axe-core WCAG check across Light & Dark
    await page.goto('/ai', { waitUntil: 'networkidle' });
    const lightAxe = await new AxeBuilder({ page }).analyze();
    expect(lightAxe.violations).toEqual([]);

    await setThemeAndLevel(page, 'dark', 'simplified');
    await page.reload({ waitUntil: 'networkidle' });
    const darkAxe = await new AxeBuilder({ page }).analyze();
    expect(darkAxe.violations).toEqual([]);
    if (CAPTURE) {
      await page.locator('#ai-task-scenario').scrollIntoViewIfNeeded();
      await page.screenshot({ path: resolve(SCREENSHOT_DIR, '16-ai-scenario-dark.png') });
    }
  });

  test('verifies global SearchModal everyday queries, loading states, empty states, and questions', async ({
    page,
  }) => {
    if (CAPTURE) mkdirSync(SCREENSHOT_DIR, { recursive: true });
    await page.setViewportSize({ width: 1440, height: 960 });

    // Hold geoExplorerIndex briefly on first open to inspect real loading state before results appear
    let releaseGeo!: () => void;
    const geoGate = new Promise<void>((resolve) => {
      releaseGeo = resolve;
    });
    const geoRouteHandler = async (route: import('@playwright/test').Route) => {
      await geoGate;
      await route.continue();
    };
    await page.route('**/geoExplorerIndex.json', geoRouteHandler);

    await page.goto('/', { waitUntil: 'networkidle' });
    await page.getByRole('button', { name: /Search/i }).first().click();
    const dialog = page.getByRole('dialog', { name: 'Search FutureWork 2032' });
    await expect(dialog).toBeVisible();

    const searchBox = dialog.getByLabel(/Search modules, jobs, skills, trends, and glossary terms/i);
    await searchBox.fill('Nigeria');
    await expect(dialog.getByText(/Loading occupations, skills, economies, and industries/i)).toBeVisible();
    if (CAPTURE) {
      await page.screenshot({ path: resolve(SCREENSHOT_DIR, '10-search-loading-state-light.png') });
    }
    releaseGeo();
    await expect(dialog.getByRole('button', { name: /Nigeria/i }).first()).toBeVisible();
    await page.unroute('**/geoExplorerIndex.json', geoRouteHandler);

    // Test Farmer
    await searchBox.fill('Farmer');
    await expect(dialog.getByRole('button', { name: /Agricultural workers/i }).first()).toBeVisible();
    await expect(dialog.getByText(/Entertainers and performers/i)).toHaveCount(0);
    if (CAPTURE) {
      await page.screenshot({ path: resolve(SCREENSHOT_DIR, '06-search-farmer-light.png') });
    }

    // Test Retail worker
    await searchBox.fill('Retail worker');
    await expect(dialog.getByRole('button', { name: /Shop salespersons/i }).first()).toBeVisible();
    if (CAPTURE) {
      await page.screenshot({ path: resolve(SCREENSHOT_DIR, '07-search-retail-worker-light.png') });
    }

    // Test Software Developer
    await searchBox.fill('Software Developer');
    await expect(
      dialog.getByRole('button', { name: /Software and applications developers/i }).first(),
    ).toBeVisible();
    if (CAPTURE) {
      await page.screenshot({ path: resolve(SCREENSHOT_DIR, '08-search-software-developer-light.png') });
    }

    // Test Everyday Question
    await searchBox.fill('Will AI take my job?');
    await expect(
      dialog.getByRole('button', { name: /Augmentation vs\. displacement guide/i }).first(),
    ).toBeVisible();
    if (CAPTURE) {
      await page.screenshot({ path: resolve(SCREENSHOT_DIR, '09-search-question-ai-light.png') });
    }

    // Test Unsupported Empty State
    await searchBox.fill('astrology reader xyz');
    await expect(dialog.getByText(/No verified matches found/i)).toBeVisible();
    if (CAPTURE) {
      await page.screenshot({ path: resolve(SCREENSHOT_DIR, '11-search-empty-state-light.png') });
    }
  });

  test('verifies mobile sticky reading-level control, persistence, and 8-viewport responsive overflow (320px-1920px)', async ({
    page,
  }) => {
    if (CAPTURE) mkdirSync(SCREENSHOT_DIR, { recursive: true });

    // Mobile 390px reading-level visibility & persistence check
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/', { waitUntil: 'networkidle' });
    const mobileEasy = page.getByRole('radio', { name: 'Easy — Explain simply' }).first();
    await expect(mobileEasy).toBeVisible();
    await mobileEasy.click();
    await expect(page.getByText(/Out of a huge group of jobs/i)).toBeVisible();
    if (CAPTURE) {
      await page.screenshot({ path: resolve(SCREENSHOT_DIR, '14-mobile-reading-level-390-light.png') });
    }

    await page.reload({ waitUntil: 'networkidle' });
    await expect(page.getByRole('radio', { name: 'Easy — Explain simply' }).first()).toHaveAttribute(
      'aria-checked',
      'true',
    );

    // 8-viewport horizontal overflow verification across primary remediated routes
    const routesToCheck = ['/', '/discover', '/ai', '/economies'];
    for (const vp of VIEWPORTS_8) {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      for (const r of routesToCheck) {
        await page.goto(r, { waitUntil: 'networkidle' });
        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth - window.innerWidth,
        );
        expect(overflow, `Overflow on ${r} at ${vp.name}: ${overflow}px`).toBeLessThanOrEqual(0);
      }
    }
  });
});
