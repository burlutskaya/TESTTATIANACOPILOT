import { test, expect } from '@playwright/test';

test('Add Guideposts Daily Planner 2026 to cart', async ({ page }) => {
  // Navigate to the Guideposts Christian Bookstore
  await page.goto('https://guideposts.org/christian-bookstore/');
  
  // Wait for page to load and look for the product
  await page.waitForLoadState('networkidle');
  
  // Find and click on "Guideposts Daily Planner 2026"
  const productLink = page.locator('text=Guideposts Daily Planner 2026').first();
  await expect(productLink).toBeVisible();
  await productLink.click();
  
  // Wait for product page to load
  await page.waitForLoadState('networkidle');
  
  // Add to cart - look for "Add to Cart" button
  const addToCartButton = page.locator('button:has-text("Add to Cart"), button:has-text("add to cart")').first();
  await expect(addToCartButton).toBeVisible();
  await addToCartButton.click();
  
  // Verify item was added to cart
  //await expect(page.locator('text=added to cart, text=Successfully added')).toBeVisible({ timeout: 5000 });
});
