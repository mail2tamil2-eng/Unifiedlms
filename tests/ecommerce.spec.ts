import { expect, test } from '@playwright/test';
import { asDemoRole, trackErrors } from './helpers.ts';

/** The 13 source routes, at their new prefixes (ARCHITECTURE_PROPOSAL §3.3), with the heading each shows. */
const ADMIN_ROUTES: Array<[string, string]> = [
  ['/admin/commerce/pricing', 'Course Pricing'],
  ['/admin/commerce/coupons', 'Coupons'],
  ['/admin/commerce/orders', 'Orders'],
  ['/admin/commerce/orders/ORD-260001', 'ORD-260001'],
  ['/admin/commerce/gst', 'GST & Invoices'],
  ['/admin/commerce/settings', 'E-Commerce Settings'],
  ['/admin/commerce/on-hold/bundles', 'Bundles'],
  ['/admin/commerce/on-hold/refunds', 'Refunds'],
  ['/admin/commerce/on-hold/homepage', 'Pre-login Homepage'],
];
const LEARNER_ROUTES: Array<[string, string]> = [
  ['/store/courses', 'Browse Courses'],
  ['/store/cart', 'My Cart'],
  ['/store/orders', 'My Orders'],
  ['/store/on-hold/my-refunds', 'My Refunds'],
];

test.describe('Tenant Admin', () => {
  test.beforeEach(({ page }) => asDemoRole(page, 'tenant_admin'));

  test('/admin/commerce opens Course Pricing', async ({ page }) => {
    await page.goto('/admin/commerce');
    await expect(page).toHaveURL('/admin/commerce/pricing');
  });

  for (const [path, heading] of ADMIN_ROUTES) {
    test(`${path} renders without errors`, async ({ page }) => {
      const errors = trackErrors(page);
      await page.goto(path);
      await expect(page.getByRole('heading', { level: 1, name: heading })).toBeVisible();
      errors.expectNone();
    });
  }

  test('the sidebar has the E-Commerce entries and the on-hold tags', async ({ page }) => {
    await page.goto('/admin/commerce/pricing');
    const nav = page.getByRole('complementary', { name: 'Main navigation' });
    for (const label of ['Course Pricing', 'Coupons', 'Orders', 'GST & Invoices', 'Commerce Settings']) await expect(nav.getByRole('button', { name: label })).toBeVisible();
    await expect(nav.getByText('On hold')).toHaveCount(3);
    await nav.getByRole('button', { name: /Coupons/ }).click();
    await expect(page).toHaveURL('/admin/commerce/coupons');
  });

  test('cannot open the learner store', async ({ page }) => {
    await page.goto('/store/cart');
    await expect(page).toHaveURL('/dashboard'); // the role's Home (D-25)
  });
});

test.describe('Learner', () => {
  test.beforeEach(({ page }) => asDemoRole(page, 'learner'));

  for (const [path, heading] of LEARNER_ROUTES) {
    test(`${path} renders without errors`, async ({ page }) => {
      const errors = trackErrors(page);
      await page.goto(path);
      await expect(page.getByRole('heading', { level: 1, name: heading })).toBeVisible();
      errors.expectNone();
    });
  }

  test('cannot open the admin screens', async ({ page }) => {
    await page.goto('/admin/commerce/pricing');
    await expect(page).toHaveURL('/dashboard'); // the role's Home (D-25)
  });

  test('buys a course end to end; cart and order persist under axle-ecommerce-v1; admin sees the order', async ({ page }) => {
    const errors = trackErrors(page);
    await page.goto('/store');
    await expect(page).toHaveURL('/store/courses');
    await page.getByRole('button', { name: 'Add to cart' }).first().click();

    // Cart count in the header and the sidebar (both from the shared store).
    await expect(page.getByRole('button', { name: 'Cart, 1 item' })).toBeVisible();
    await expect(page.getByRole('complementary', { name: 'Main navigation' }).getByRole('button', { name: /My Cart/ })).toContainText('1');

    await page.reload();
    await expect(page.getByRole('button', { name: 'Cart, 1 item' })).toBeVisible();
    expect(await page.evaluate(() => JSON.parse(localStorage.getItem('axle-ecommerce-v1') ?? '{}').cart.items.length)).toBe(1);

    await page.getByRole('button', { name: 'Cart, 1 item' }).click();
    await expect(page).toHaveURL('/store/cart');
    await page.getByRole('button', { name: 'Proceed to checkout' }).click();
    await expect(page).toHaveURL('/store/checkout');
    await page.getByLabel(/Mobile number/).fill('9876543210');
    await page.getByLabel(/Billing address/).fill('Anna Nagar, Chennai');
    await page.getByLabel(/Billing state/).selectOption('Tamil Nadu');
    await page.getByText(/I agree to the Terms of Sale/).click();
    await page.getByRole('button', { name: /^Pay / }).click();
    await expect(page).toHaveURL(/\/store\/payment\//);
    const orderId = page.url().split('/').pop()!;
    await page.getByRole('button', { name: 'Simulate successful payment' }).click();
    await page.getByRole('button', { name: 'View order & invoice' }).click();
    await expect(page).toHaveURL(`/store/orders/${orderId}`);
    await expect(page.getByRole('heading', { level: 1, name: orderId })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Cart, 0 items' })).toBeVisible();

    // Switch to Tenant Admin with the demo control: the same store shows the new order.
    await page.getByRole('button', { name: /Site Administrator/ }).click();
    await page.getByRole('menuitemcheckbox', { name: 'Org Admin' }).click();
    await page.goto('/admin/commerce/orders');
    await expect(page.getByRole('cell', { name: orderId }).first()).toBeVisible();
    errors.expectNone();
  });
});
