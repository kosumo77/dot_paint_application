import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.goto('/');
});

test('should load the editor and display initial state', async ({ page }) => {
  // Check title
  await expect(page.locator('h1')).toContainText('DotPix Editor');
  
  // Check if canvas exists
  const canvas = page.locator('canvas');
  await expect(canvas).toBeVisible();
  
  // Check default project size info
  await expect(page.locator('text=32 x 32 px')).toBeVisible();
});

test('should toggle tools and show brush size selector', async ({ page }) => {
  // Select Brush tool
  await page.click('button[title="Brush"]');
  
  // Check if brush size selector appears
  const sizeSelector = page.locator('text=Size');
  await expect(sizeSelector).toBeVisible();
  
  // Click size 4
  await page.click('button:text("4")');
  
  // Select Pencil tool
  await page.click('button[title="Pencil"]');
  
  // Size selector should disappear
  await expect(sizeSelector).not.toBeVisible();
});

test('should open and close image import modal', async ({ page }) => {
  await page.click('button[title="Import Image"]');
  await expect(page.locator('text=画像を読み込んで変換')).toBeVisible();
  
  await page.click('button:has(svg[name="close"]), .lucide-x'); // Close button
  await expect(page.locator('text=画像を読み込んで変換')).not.toBeVisible();
});
