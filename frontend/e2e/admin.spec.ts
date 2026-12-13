import { expect, test, type Page } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const loginResult = {
  token: 'e2e-token',
  expiresAt: new Date(Date.now() + 3_600_000).toISOString(),
  displayName: 'مدیر آزمون',
  roles: ['Admin'],
  permissions: [
    'products.write',
    'news.write',
    'forms.read',
    'forms.write',
    'users.write',
    'audit.read',
  ],
  twoFactorRequired: false,
};

async function mockApi(page: Page): Promise<void> {
  await page.route('**/api/**', async (route) => {
    const url = new URL(route.request().url());
    const path = url.pathname;

    const json = (body: unknown) =>
      route.fulfill({ status: 200, contentType: 'application/json; charset=utf-8', body: JSON.stringify(body) });

    if (path === '/api/auth/captcha') {
      return json({ id: 'captcha-e2e', question: '3 + 4' });
    }
    if (path === '/api/auth/login') {
      return json(loginResult);
    }
    if (path === '/api/admin/me') {
      return json({ id: '1', name: 'admin', displayName: 'مدیر آزمون', roles: ['Admin'], permissions: loginResult.permissions });
    }
    if (path === '/api/admin/reports/summary.pdf') {
      return route.fulfill({
        status: 200,
        contentType: 'application/pdf',
        body: readFileSync(join(__dirname, 'fixtures/sample.pdf')),
      });
    }
    if (path === '/api/admin/awards') {
      return json([
        {
          id: 1,
          year: 1403,
          imagePath: 'media/honors/award-01.webp',
          sortOrder: 1,
          isPublished: true,
          translations: [{ languageCode: 'fa', title: 'افتخار آزمون', subtitle: null, body: null }],
        },
      ]);
    }
    if (path === '/api/admin/people') {
      return json([
        {
          id: 1,
          group: 'Manager',
          imagePath: 'media/managers/jafari.webp',
          sortOrder: 1,
          isPublished: true,
          translations: [{ languageCode: 'fa', title: 'مدیر آزمون', subtitle: 'مدیر تولید', body: null }],
        },
      ]);
    }
    if (path === '/api/admin/stock-groups') {
      return json([
        {
          id: 1,
          slug: 'financial',
          sortOrder: 1,
          isPublished: true,
          translations: [{ languageCode: 'fa', title: 'گزارش مالی آزمون', subtitle: null, body: null }],
          items: [{ id: 1, title: 'گزارش ۱۴۰۳', filePath: null, publishedAt: null, sortOrder: 1 }],
        },
      ]);
    }
    if (path === '/api/admin/pages') {
      return json([
        {
          id: 1,
          slug: 'history',
          sortOrder: 1,
          isPublished: true,
          translations: [{ languageCode: 'fa', title: 'تاریخچه آزمون', subtitle: 'خلاصه', body: 'متن' }],
        },
      ]);
    }
    if (path === '/api/admin/footer') {
      return json({
        introFa: 'معرفی آزمون',
        factoryAddress: 'آدرس کارخانه',
        officeAddress: 'آدرس دفتر',
        factoryPhone: '05100000000',
        officePhone: '05111111111',
        email: 'info@example.com',
        postalCode: '0000000000',
        copyright: 'آزمون',
        codalUrl: 'https://codal.ir',
      });
    }
    if (path.startsWith('/api/admin/products') || path.startsWith('/api/admin/news') || path === '/api/admin/forms') {
      return json([]);
    }

    return json([]);
  });
}

test('home page renders the hero and the Persian branding', async ({ page }) => {
  await page.goto('/fa');
  await expect(page).toHaveTitle(/خمیرمایه رضوی/);
  await expect(page.locator('body')).toContainText('رضوی، انتخاب سلامتی');
});

test('honors page lists the static awards', async ({ page }) => {
  await page.goto('/fa/honors');
  await expect(page.getByRole('heading', { name: 'افتخارات و گواهی‌ها' })).toBeVisible();
  const tiles = page.locator('.tile');
  await expect(tiles.first()).toBeVisible();
  expect(await tiles.count()).toBeGreaterThan(0);
});

test('admin can log in with captcha, open the content panel and download the PDF', async ({ page }) => {
  await mockApi(page);
  await page.goto('/admin/login');

  await page.getByLabel('نام کاربری').fill('admin');
  await page.getByLabel('گذرواژه').fill('wrong-but-mocked');
  await expect(page.locator('.admin-captcha__box')).toContainText('3 + 4');
  await page.getByLabel('تصویر امنیتی').last().fill('7');
  await page.getByRole('button', { name: 'ورود به پنل' }).click();

  await expect(page).toHaveURL(/\/admin\/dashboard/);
  await expect(page.getByRole('heading', { name: 'داشبورد' })).toBeVisible();

  await page.getByRole('link', { name: 'مدیریت محتوا' }).click();
  await expect(page.getByRole('heading', { name: 'مدیریت محتوا' })).toBeVisible();
  await expect(page.getByRole('cell', { name: 'افتخار آزمون' })).toBeVisible();

  await page.getByRole('button', { name: 'مدیران و هیئت‌مدیره' }).click();
  await expect(page.getByRole('cell', { name: 'مدیر آزمون' })).toBeVisible();

  await page.getByRole('button', { name: 'گزارش‌های بورسی' }).click();
  await expect(page.getByRole('cell', { name: 'گزارش مالی آزمون' })).toBeVisible();

  await page.getByRole('button', { name: 'صفحات درباره ما' }).click();
  await expect(page.getByRole('cell', { name: 'تاریخچه آزمون' })).toBeVisible();

  await page.getByRole('link', { name: 'داشبورد' }).click();
  const download = page.waitForEvent('download');
  await page.getByRole('button', { name: 'دانلود گزارش PDF' }).click();
  const file = await download;
  expect(file.suggestedFilename()).toBe('razavi-summary.pdf');
});
