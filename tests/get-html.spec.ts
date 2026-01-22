import { test } from '@playwright/test';
import * as fs from 'fs';
import * as path from 'path';

test('Get product page HTML', async ({ browser }) => {
  // Create a private context
  const context = await browser.newContext();
  const page = await context.newPage();
  
  // Navigate to the Guideposts Christian Bookstore
  await page.goto('https://guideposts.org/christian-bookstore/', { waitUntil: 'networkidle' });
  
  // Find and click on "Guideposts Daily Planner 2026"
  const productLink = page.locator('a, div, button').filter({ hasText: /Guideposts Daily Planner 2026/ }).first();
  await productLink.click();
  
  // Wait for product page to load
  await page.waitForLoadState('networkidle');
  await page.waitForTimeout(3000);
  
  // Get the HTML
  const html = await page.content();
  
  // Save to file
  const htmlPath = path.join(__dirname, '../product-page.html');
  fs.writeFileSync(htmlPath, html);
  console.log(`✓ Product page HTML saved to: ${htmlPath}`);
  console.log(`✓ File size: ${html.length} bytes`);
  
  // Also print current URL
  console.log(`Current URL: ${page.url()}`);
  
  // Take a screenshot
  const screenshotPath = path.join(__dirname, '../product-page.png');
  await page.screenshot({ path: screenshotPath, fullPage: true });
  console.log(`✓ Screenshot saved to: ${screenshotPath}`);
  
  await context.close();
});
