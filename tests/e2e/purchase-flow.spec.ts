import { test, expect } from '@playwright/test';

test.describe('E-Commerce Purchase Flow Smoke Test', () => {
  test('User can browse products, add to bag, and complete checkout', async ({ page }) => {
    // 1. Visit homepage
    await page.goto('/');
    await expect(page).toHaveTitle(/Glow/);

    // Check Hero and Bestsellers
    await expect(page.locator('h1')).toContainText('Skin that glows');

    // 2. Navigate to Shop
    await page.click('text=Shop');
    await expect(page).toHaveURL(/\/shop/);

    // 3. View a product
    const firstProduct = page.locator('text=Velvet Matte Lipstick').first();
    await expect(firstProduct).toBeVisible();
    await firstProduct.click();
    await expect(page).toHaveURL(/\/product\/velvet-matte-lipstick/);

    // 4. Add to bag
    const addToBagButton = page.locator('button:has-text("Add to bag")').first();
    await expect(addToBagButton).toBeVisible();
    await addToBagButton.click();

    // 5. Go to checkout
    await page.goto('/checkout');
    await expect(page.locator('h1')).toContainText('Checkout');

    // Verify bag has items
    await expect(page.locator('text=Velvet Matte Lipstick')).toBeVisible();

    // Fill contact details
    await page.fill('input[placeholder="you@example.com"]', 'buyer@example.com');
    await page.fill('input[placeholder="10-digit mobile number"]', '9876543210');

    // Fill address details
    await page.fill('input[placeholder="Name as on the parcel"]', 'Sarah Connor');
    await page.fill('input[placeholder="6-digit pincode"]', '110001');
    await page.fill('input[placeholder="House no., building, street"]', '12 Rose Valley, Main Road');
    await page.fill('input[placeholder="City"]', 'New Delhi');

    // Place order
    const placeOrderBtn = page.locator('button:has-text("Place order")');
    await expect(placeOrderBtn).toBeVisible();
    await placeOrderBtn.click();

    // Verify order success confirmation
    await expect(page).toHaveURL(/\/order-success\//);
    await expect(page.locator('h3')).toContainText('Thank you for your order!');
  });
});

