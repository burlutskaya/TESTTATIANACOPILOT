import { test, expect } from '@playwright/test';
import * as fs from 'fs';
import * as path from 'path';

test('Navigate to bookstore and click on Guideposts Daily Planner 2026', async ({ page }) => {
  // Navigate to bookstore
  console.log('📍 Navigating to bookstore...');
  await page.goto('https://guideposts.org/christian-bookstore/', { waitUntil: 'networkidle' });
  console.log(`✓ Bookstore loaded: ${page.url()}`);
  
  // Wait for page to fully load
  await page.waitForTimeout(2000);
  
  // Find the product link
  console.log('🔍 Looking for Guideposts Daily Planner 2026...');
  const productLink = page.locator('a').filter({ hasText: /Guideposts Daily Planner 2026/ }).first();
  
  // Check if visible
  await expect(productLink).toBeVisible({ timeout: 15000 });
  console.log('✓ Product link found and visible');
  
  // Get product link href before clicking
  const href = await productLink.getAttribute('href');
  console.log(`Product URL: ${href}`);
  
  // Click the product
  console.log('🖱️ Clicking on product...');
  await productLink.click();
  
  // Wait for navigation
  await page.waitForLoadState('networkidle');
  await page.waitForTimeout(2000);
  
  console.log(`✓ Navigated to: ${page.url()}`);
  
  // Select "One Time Purchase"
  console.log('🎯 Selecting One Time Purchase...');
  const oneTimePurchaseLabel = page.locator('label[for="attribute_select-purchase-option-One Time Purchase"]');
  
  await expect(oneTimePurchaseLabel).toBeVisible({ timeout: 10000 });
  console.log('✓ One Time Purchase option found');
  
  await oneTimePurchaseLabel.click();
  console.log('✓ Clicked One Time Purchase');
  
  // Wait for selection to register
  await page.waitForTimeout(1000);
  
  // Extract and log the price
  const priceSpan = oneTimePurchaseLabel.locator('.woocommerce-Price-amount').last();
  const priceText = await priceSpan.textContent();
  console.log(`💰 Product Price: ${priceText?.trim()}`);
  
  // Add to cart
  console.log('🛒 Adding to cart...');
  const addToCartButton = page.locator('button').filter({ hasText: /Add to Cart|ADD TO CART/i }).first();
  await expect(addToCartButton).toBeVisible({ timeout: 15000 });
  console.log('✓ Add to Cart button found');
  
  await addToCartButton.click();
  console.log('✓ Clicked Add to Cart');
  
  // Wait for cart update
  await page.waitForTimeout(2000);
  
  // Take screenshot
  //await page.screenshot({ path: 'product-page-screenshot.png', fullPage: true });
 // console.log('✓ Screenshot taken');
  
  // Save video with custom name to Videos folder
  const videoPath = await page.video()?.path();
  if (videoPath) {
    const customVideoDir = '/Users/tatianaburlutskaya/Documents/TestTatianaCopilot/Videos';
    const customVideoPath = path.join(customVideoDir, 'videotest.webm');
    
    // Create Videos directory if it doesn't exist
    if (!fs.existsSync(customVideoDir)) {
      fs.mkdirSync(customVideoDir, { recursive: true });
    }
    
    fs.copyFileSync(videoPath, customVideoPath);
    console.log(`📹 Video saved as: ${customVideoPath}`);
  } else {
    console.log('ℹ️ Video recording not available');
  }
});
