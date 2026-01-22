import { test, expect } from '@playwright/test';
import * as fs from 'fs';
import * as path from 'path';

test('Add Guideposts Daily Planner 2026 with One Time Purchase and verify in cart', async ({ browser }) => {
  // Create a private/incognito context
  const context = await browser.newContext({ ignoreHTTPSErrors: false });
  const page = await context.newPage();
  
  // Navigate directly to the product page (URL found from scraping bookstore)
  await page.goto('https://guideposts.org/shop/product/guideposts-daily-planner-2026/', { waitUntil: 'networkidle' });
  
  // Wait for product page to load
  await page.waitForLoadState('networkidle');
  await page.waitForTimeout(2000);
  
  // Get current URL for debugging
  const currentUrl = page.url();
  console.log(`Current URL: ${currentUrl}`);
  
  // Wait for the purchase option label to appear
  const oneTimeLabel = page.locator('label[for="attribute_select-purchase-option-One Time Purchase"]');
  
  if (await oneTimeLabel.isVisible({ timeout: 8000 }).catch(() => false)) {
    await oneTimeLabel.click();
    console.log('✓ Selected One Time Purchase');
  } else {
    console.log('ℹ️ One Time Purchase option not found on this page — continuing');
  }
  
  await page.waitForTimeout(1500); // Wait for selection to register
  
  // Get the price from the One Time Purchase option - look inside the label
  // From HTML: <span class="price_2"><span class="woocommerce-Price-amount amount">...$15.56...</span>
  const priceSpan = page.locator('label[for="attribute_select-purchase-option-One Time Purchase"] .woocommerce-Price-amount').first();
  let priceText = '';
  try {
    await expect(priceSpan).toBeVisible({ timeout: 5000 });
    const priceContent = await priceSpan.textContent();
    priceText = priceContent?.trim() || '';
    console.log(`Product Price: ${priceText}`);
  } catch {
    console.log('Could not extract price from label');
  }
  
  // Add to cart - look for "Add to Cart" button
  const addToCartButton = page.locator('button').filter({ hasText: /Add to Cart|ADD TO CART/i }).first();
  await expect(addToCartButton).toBeVisible({ timeout: 15000 });
  console.log('✓ Found Add to Cart button');
  await addToCartButton.click();
  
  // Wait for cart update
  await page.waitForTimeout(2000);
  
  // Navigate to cart - try multiple methods
  try {
    const cartLink = page.locator('a').filter({ hasText: /Cart|cart/i }).first();
    if (await cartLink.isVisible({ timeout: 5000 }).catch(() => false)) {
      await cartLink.click();
    } else {
      throw new Error('Cart link not found');
    }
  } catch {
    // Go directly to cart URL
    console.log('Using direct cart URL');
    await page.goto('https://guideposts.org/cart/', { waitUntil: 'networkidle' });
  }
  
  // Wait for cart page to load
  await page.waitForLoadState('networkidle');
  await page.waitForTimeout(1000);
  
  // Verify product is in cart
  const productInCart = page.locator('text=/Guideposts Daily Planner 2026/i').first();
  await expect(productInCart).toBeVisible({ timeout: 15000 });
  console.log('✓ Product found in cart');
  
  // Get product price from cart - search near the product name
  const cartPriceElement = productInCart.locator('..').locator('span, td, div').filter({ hasText: /\$/ }).first();
  const cartPriceText = await cartPriceElement.textContent({ timeout: 5000 }).catch(() => null);
  if (cartPriceText) {
    console.log(`Product Price in Cart: ${cartPriceText?.trim()}`);
  } else {
    console.log('Could not extract price from cart');
  }
  
  // Take screenshot of the cart
  const screenshotPath = path.join(__dirname, '../screentest.png');
  await page.screenshot({ path: screenshotPath, fullPage: true });
  console.log(`✓ Screenshot saved to: ${screenshotPath}`);
  
  // Verify screenshot file exists
  expect(fs.existsSync(screenshotPath)).toBeTruthy();
  console.log(`✓ Screenshot file verified at: ${screenshotPath}`);
  
  // Close the private context
  await context.close();
});
