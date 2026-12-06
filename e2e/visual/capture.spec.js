import { test, expect } from '@playwright/test';
import path from 'node:path';


const here = __dirname;
const label = process.env.SHOT_LABEL || 'before';
const outDir = path.resolve(here, '../../ui-screenshots', label);

const pages = [
  ['dashboard', '/dashboard'],
  ['add-transaction', '/add-transaction'],
  ['expenses', '/expenses'],
  ['recurring', '/recurring'],
  ['budgets', '/budgets'],
  ['groups', '/groups'],
  ['settings', '/settings'],
];

async function settle(page) {
  await page.waitForLoadState('networkidle').catch(() => {});
  await page.waitForTimeout(1200); // let charts and any entrance motion finish
}

// Grow the viewport to the full page first and let charts redraw: a plain fullPage
// screenshot resizes the page mid-capture, which restarts Recharts' draw-in animation.
async function shot(page, project, name) {
  const size = page.viewportSize();
  const height = await page.evaluate(() => document.documentElement.scrollHeight);
  await page.setViewportSize({ width: size.width, height: Math.max(height, size.height) });
  await page.waitForTimeout(1600);
  await page.screenshot({ path: path.join(outDir, project, `${name}.png`) });
  await page.setViewportSize(size);
}

async function setTheme(page, theme) {
  await page.evaluate((t) => document.documentElement.setAttribute('data-theme', t), theme);
  await page.waitForTimeout(300);
}

test('capture every screen', async ({ page }, info) => {
  const project = info.project.name;

  // Signed-out screens
  for (const [name, url] of [['login', '/login'], ['signup', '/signup']]) {
    await page.goto(url);
    await settle(page);
    await shot(page, project, `${name}-light`);
  }

  // Demo sign-in
  await page.goto('/login');
  await page.getByRole('button', { name: 'Try the demo' }).click();
  await expect(page).toHaveURL(/\/dashboard$/, { timeout: 60_000 });

  for (const theme of ['light', 'dark']) {
    for (const [name, url] of pages) {
      await page.goto(url);
      await settle(page);
      await setTheme(page, theme);
      await shot(page, project, `${name}-${theme}`);
    }

    // First group's detail page
    await page.goto('/groups');
    await settle(page);
    const groupLink = page.locator('a[href^="/groups/"]').first();
    if (await groupLink.count()) {
      await groupLink.click();
      await settle(page);
      await setTheme(page, theme);
      await shot(page, project, `group-details-${theme}`);

      const settle_btn = page.getByRole('button', { name: /settle up/i }).first();
      if (await settle_btn.isVisible().catch(() => false)) {
        await settle_btn.click();
        await page.waitForTimeout(600);
        await shot(page, project, `modal-settle-up-${theme}`);
        await page.keyboard.press('Escape');
      }
    }

    // Create-group modal
    await page.goto('/groups');
    await settle(page);
    await setTheme(page, theme);
    const create = page.getByRole('button', { name: /create group/i }).first();
    if (await create.isVisible().catch(() => false)) {
      await create.click();
      await page.waitForTimeout(600);
      await shot(page, project, `modal-create-group-${theme}`);
      await page.keyboard.press('Escape');
    }

    // Notifications (desktop bell dropdown / mobile header panel)
    await page.goto('/dashboard');
    await settle(page);
    await setTheme(page, theme);
    const bell = page.getByRole('button', { name: /^notifications/i }).first();
    if (await bell.isVisible().catch(() => false)) {
      await bell.click();
      await page.waitForTimeout(600);
      await shot(page, project, `notifications-${theme}`);
    }
  }
});
