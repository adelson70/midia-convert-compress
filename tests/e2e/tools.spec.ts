import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

test.describe('home and tools', () => {
  test('home loads', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  });

  test('home workbench accepts files', async ({ page }) => {
    await page.goto('/');
    const fixture = join(process.cwd(), 'tests/fixtures/tiny.png');
    const buffer = readFileSync(fixture);
    await page.locator('input[type="file"]').first().setInputFiles({
      name: 'tiny.png',
      mimeType: 'image/png',
      buffer,
    });
    await expect(page.getByRole('button', { name: /^Optimize$/i })).toBeVisible();
  });

  test('tools hub lists converters', async ({ page }) => {
    await page.goto('/tools');
    await expect(page.locator('main a[href="/convert-png-to-jpg"]').first()).toBeVisible();
    await expect(page.locator('#conversions')).toBeVisible();
  });
});

test.describe('png to jpg tool', () => {
  test.describe.configure({ mode: 'serial' });

  test('processes a tiny png and enables download', async ({ page }) => {
    test.setTimeout(60_000);
    await page.goto('/convert-png-to-jpg');
    await expect(page.getByRole('button', { name: /choose file/i })).toBeVisible({
      timeout: 15_000,
    });

    const fixture = join(process.cwd(), 'tests/fixtures/tiny.png');
    const buffer = readFileSync(fixture);

    await page.locator('input[type="file"]').setInputFiles({
      name: 'tiny.png',
      mimeType: 'image/png',
      buffer,
    });

    await expect(page.getByRole('button', { name: /download/i })).toBeVisible({
      timeout: 45_000,
    });
  });
});
