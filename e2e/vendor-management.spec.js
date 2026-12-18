import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test.describe('Aorbo Treks Vendor Management E2E & Accessibility', () => {
  test('search vendor, quick preview drawer, open profile, inspect Treks & Bookings drawer, suspend vendor, persist across reload, and check zero console errors', async ({ page }) => {
    const consoleErrors = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        consoleErrors.push(msg.text());
      }
    });
    page.on('pageerror', (err) => {
      consoleErrors.push(String(err));
    });

    await page.addInitScript(() => {
      window.__AORBO_API_CONFIG__ = { minDelayMs: 40, maxDelayMs: 80, failureRate: 0 };
    });

    await page.goto('/vendors');
    await expect(page.getByRole('heading', { name: 'Vendor Management' })).toBeVisible();

    // 1. Search for vendor 101 ("Himalayan Crest")
    const searchInput = page.getByPlaceholder('Search name, VIN, phone, email...');
    await searchInput.fill('Himalayan Crest');

    await expect(page).toHaveURL(/search=Himalayan\+Crest|search=Himalayan%20Crest/);
    await expect(page.getByText('VIN-AT-101')).toBeVisible();
    await expect(page.getByRole('button', { name: /Remove Search: "Himalayan Crest" filter/i })).toBeVisible();

    // 2. Quick Preview Drawer
    await page.getByRole('button', { name: 'Quick preview Himalayan Crest Expeditions' }).click();
    await expect(page.getByRole('button', { name: 'Open Full Partner Profile' })).toBeVisible();
    await page.getByRole('button', { name: 'Open Full Partner Profile' }).click();

    await expect(page).toHaveURL(/id=101/);
    await expect(page.getByRole('heading', { name: 'Himalayan Crest Expeditions' })).toBeVisible();

    // 3. Check Treks tab photography renders cleanly
    await page.getByRole('tab', { name: 'Treks' }).click();
    await expect(page.getByText('Hampta Pass Trek')).toBeVisible();
    const firstTrekImg = page.locator('img[alt="Hampta Pass Trek"]');
    await expect(firstTrekImg).toBeVisible();
    const imgLoaded = await firstTrekImg.evaluate((el) => el.complete && el.naturalWidth > 0);
    expect(imgLoaded).toBe(true);

    // 4. Check Bookings tab + Booking Detail Drawer
    await page.getByRole('tab', { name: 'Bookings' }).click();
    await expect(page.getByText('AT-101-U001')).toBeVisible();
    await page.getByText('AT-101-U001').click();
    await expect(page.getByText('Total Paid (INR)')).toBeVisible();
    await page.keyboard.press('Escape');

    // 5. Suspend vendor
    await page.getByRole('button', { name: 'Suspend' }).click();
    await page.getByLabel(/Reason/i).fill('Routine winter safety equipment audit');
    await page.getByLabel(/Suspension End Date/i).fill('2026-12-30');
    await page.getByRole('button', { name: 'Confirm Suspend' }).click();

    // 6. Verify updated status badge & history audit entry
    await expect(page.getByText('Suspended', { exact: true }).first()).toBeVisible();
    await page.getByRole('tab', { name: 'History' }).click();
    await expect(page.getByText('Vendor Account Suspended')).toBeVisible();

    // 7. Reload page and verify localStorage persistence
    await page.reload();
    await expect(page.getByText('Suspended', { exact: true }).first()).toBeVisible();
    await expect(page.getByText('Vendor Account Suspended')).toBeVisible();

    expect(consoleErrors).toEqual([]);
  });

  test('deep link to money tab + week expansion, notification mark-as-read, and SUPPORT 403 No Access enforcement', async ({ page }) => {
    await page.addInitScript(() => {
      window.__AORBO_API_CONFIG__ = { minDelayMs: 40, maxDelayMs: 80, failureRate: 0 };
    });

    await page.goto('/vendors?id=902&tab=money&week=2026-10-26');
    await expect(page.getByText('Sahyadri Ridge Trekkers')).toBeVisible();
    await expect(page.getByText('26 Oct 2026 – 1 Nov 2026')).toBeVisible();
    await expect(page.getByText('Harishchandragad Konkankada Night Trek')).toBeVisible();
    await expect(page.getByText('-₹4,250.75')).toBeVisible();

    // Notification Center mark-all-read
    await page.getByRole('button', { name: /Open notifications/i }).click();
    await page.getByRole('button', { name: /Mark all read/i }).click();
    await expect(page.getByText('Ops Alerts (0 unread)')).toBeVisible();

    // Switch role to SUPPORT via profile menu -> verify 403 No Access state
    await page.getByRole('button', { name: 'Open profile and role menu' }).click();
    await page.getByRole('button', { name: 'Support' }).click();
    await expect(page.getByText('403 Forbidden — Money Tab Restricted')).toBeVisible();
  });

  test('verifies all routes render without console errors and passes axe accessibility checks on Overview, Vendor Management (360px), and Money tab', async ({ page }) => {
    const consoleErrors = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });

    await page.addInitScript(() => {
      window.__AORBO_API_CONFIG__ = { minDelayMs: 30, maxDelayMs: 60, failureRate: 0 };
    });

    // Check secondary routes render cleanly
    for (const route of ['/bookings', '/finance', '/reports', '/support', '/settings']) {
      await page.goto(route);
      await expect(page.locator('main')).toBeVisible();
    }

    // Mobile 360px check on Vendor Management
    await page.setViewportSize({ width: 360, height: 800 });
    await page.goto('/vendors');
    await expect(page.locator('table tbody tr').first()).toBeVisible();
    await page.waitForTimeout(450);

    const docOverflow = await page.evaluate(() => {
      return document.documentElement.scrollWidth <= window.innerWidth;
    });
    expect(docOverflow).toBe(true);

    const vendorsAxe = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa'])
      .analyze();
    expect(vendorsAxe.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical')).toEqual([]);

    // Overview page check
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/overview');
    await expect(page.getByRole('heading', { name: 'Himalayan Marketplace Overview' })).toBeVisible();
    await expect(page.getByText('Platform Commission')).toBeVisible();
    await expect(page.getByText('Top Revenue Trekking Partners')).toBeVisible();
    await page.waitForTimeout(750);

    const overviewAxe = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa'])
      .analyze();
    expect(overviewAxe.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical')).toEqual([]);

    // Vendor 902 Money tab check
    await page.goto('/vendors?id=902&tab=money&week=2026-10-26');
    await expect(page.getByText('Harishchandragad Konkankada Night Trek')).toBeVisible();
    await page.waitForTimeout(450);

    const moneyAxe = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa'])
      .analyze();
    expect(moneyAxe.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical')).toEqual([]);

    expect(consoleErrors).toEqual([]);
  });
});
