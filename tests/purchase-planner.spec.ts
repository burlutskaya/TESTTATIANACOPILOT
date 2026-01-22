import { test, expect } from '@playwright/test';
import * as fs from 'fs';
import * as path from 'path';

test('Purchase Guideposts Daily Planner 2026 - Complete flow', async ({ browser }) => {
  // Create a private context
  const context = await browser.newContext();
  const page = await context.newPage();
  
  try {
    // Handle popups - close any dialogs that appear
    page.on('dialog', async dialog => {
      console.log(`Dialog detected: ${dialog.type()} - ${dialog.message()}`);
      await dialog.dismiss();
    });
    
    // Navigate to bookstore
    console.log('📍 Navigating to bookstore...');
    await page.goto('https://guideposts.org/christian-bookstore/', { waitUntil: 'networkidle' });
    
    // Close any visible popups/modals
    const closeButtons = page.locator('[class*="close"], [class*="popup-close"], [aria-label*="close"], button:has-text("×")');
    const closeCount = await closeButtons.count();
    if (closeCount > 0) {
      console.log(`🔄 Found ${closeCount} close buttons, attempting to close popups...`);
      await closeButtons.first().click().catch(() => {});
      await page.waitForTimeout(500);
    }
    
    // Find and click on Guideposts Daily Planner 2026
    console.log('🔍 Finding Guideposts Daily Planner 2026...');
    const productLink = page.locator('a').filter({ hasText: /Guideposts Daily Planner 2026/ }).first();
    await expect(productLink).toBeVisible({ timeout: 15000 });
    console.log('✓ Product link found');
    await productLink.click();
    
    // Wait for product page
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(2000);
    
    console.log(`✓ Navigated to: ${page.url()}`);
    
    // Close any popups on product page
    const closeButtons2 = page.locator('[class*="close"], [class*="popup-close"], [aria-label*="close"], button:has-text("×")');
    const closeCount2 = await closeButtons2.count();
    if (closeCount2 > 0) {
      console.log(`🔄 Found ${closeCount2} close buttons on product page...`);
      await closeButtons2.first().click().catch(() => {});
      await page.waitForTimeout(500);
    }
    
    // Select "One Time Purchase"
    console.log('🎯 Selecting One Time Purchase...');
    const oneTimeLabel = page.locator('label[for="attribute_select-purchase-option-One Time Purchase"]');
    
    if (await oneTimeLabel.isVisible({ timeout: 8000 }).catch(() => false)) {
      await oneTimeLabel.click();
      console.log('✓ Selected One Time Purchase');
      await page.waitForTimeout(1000);
    } else {
      console.log('⚠️ One Time Purchase label not found');
    }
    
    // Get the price
    const priceSpan = page.locator('label[for="attribute_select-purchase-option-One Time Purchase"] .woocommerce-Price-amount').last();
    let priceText = '';
    try {
      const priceContent = await priceSpan.textContent({ timeout: 5000 });
      priceText = priceContent?.trim() || 'Price not found';
      console.log(`💰 Product Price: ${priceText}`);
    } catch {
      console.log('⚠️ Could not extract price');
    }
    
    // Click Add to Cart button
    console.log('🛒 Adding to cart...');
    const addToCartButton = page.locator('button').filter({ hasText: /Add to Cart|ADD TO CART/i }).first();
    await expect(addToCartButton).toBeVisible({ timeout: 15000 });
    await addToCartButton.click();
    console.log('✓ Add to Cart clicked');
    
    // Wait for cart update
    await page.waitForTimeout(2000);
    
    // Navigate to cart
    console.log('📦 Navigating to cart...');
    try {
      // Try to find and click cart link
      const cartLink = page.locator('a').filter({ hasText: /Cart/i }).first();
      if (await cartLink.isVisible({ timeout: 5000 }).catch(() => false)) {
        await cartLink.click();
      } else {
        // Direct URL
        await page.goto('https://guideposts.org/cart/', { waitUntil: 'networkidle' });
      }
    } catch {
      await page.goto('https://guideposts.org/cart/', { waitUntil: 'networkidle' });
    }
    
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(1500);
    
    // Close any popups on cart page
    //const closeButtons3 = page.locator('[class*="close"], [class*="popup-close"], [aria-label*="close"], button:has-text("×")');
    //const closeCount3 = await closeButtons3.count();
   // if (closeCount3 > 0) {
     // console.log(`🔄 Found ${closeCount3} close buttons on cart page...`);
     // await closeButtons3.first().click().catch(() => {});
   // }
    
    // Verify product is in cart
    console.log('✅ Verifying product in cart...');
    const productInCart = page.locator('text=/Guideposts Daily Planner 2026/i');
    await expect(productInCart).toBeVisible({ timeout: 15000 });
    console.log('✓ Product found in cart');
    
    // Get price from cart
    const cartPrice = page.locator('text=/Guideposts Daily Planner 2026/i').locator('..').locator('text=/\\$/').first();
    try {
      const cartPriceText = await cartPrice.textContent({ timeout: 5000 });
      console.log(`💰 Price in Cart: ${cartPriceText?.trim()}`);
    } catch {
      console.log('⚠️ Could not extract price from cart');
    }
    
    // Take screenshot
    console.log('📸 Taking screenshot...');
    const screenshotPath = path.join(__dirname, '../screentest.png');
    await page.screenshot({ path: screenshotPath, fullPage: true });
    console.log(`✓ Screenshot saved to: ${screenshotPath}`);
    
    // Verify screenshot exists
    if (fs.existsSync(screenshotPath)) {
      console.log(`✓ Screenshot file verified`);
    }
    
  } catch (error) {
    console.error('❌ Test error:', error);
    throw error;
  } finally {
    await context.close();
  }
});
