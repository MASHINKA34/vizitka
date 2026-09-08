import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test('контент, фотографии и контакты загружаются без ошибок', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('response', (response) => {
    if (response.status() >= 400) errors.push(`${response.status()} ${response.url()}`);
  });
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1);
  await expect(page.locator('main > section')).toHaveCount(6);
  await expect(page.locator('.team-member')).toHaveCount(2);
  await expect(page.locator('.contact-person')).toHaveCount(2);
  await expect(page.locator('.project')).toHaveCount(13);
  await expect(page.locator('.service')).toHaveCount(3);
  await expect(page.locator('.availability')).toHaveText('Ждём проекты');
  await expect(page.locator('.hero-topline .eyebrow')).toHaveText('К - Команда');
  await expect(page.locator('#team-title')).toHaveText('Целый Айти отдел');
  await expect(page.locator('.team-member').first().locator('.member-role')).toHaveText(
    'Full-stack Developer',
  );
  await page.locator('#team').scrollIntoViewIfNeeded();
  for (const image of await page.locator('.team-member img').all()) {
    await expect(image).toBeVisible();
    await expect
      .poll(() => image.evaluate((element: HTMLImageElement) => element.naturalWidth))
      .toBeGreaterThan(0);
  }
  for (const link of await page.locator('.contact-links a').all()) {
    const href = await link.getAttribute('href');
    expect(href).toMatch(/^(https:\/\/(github\.com|t\.me)\/|mailto:)/);
    if (href?.startsWith('https:'))
      await expect(link).toHaveAttribute('rel', 'noopener noreferrer');
  }
  expect(errors).toEqual([]);
});

test('год в подвале соответствует текущей дате', async ({ page }) => {
  await page.clock.install({ time: new Date('2031-01-01T12:00:00Z') });
  await page.goto('/');
  await expect(page.locator('.footer > p')).toHaveText('© 2031 VoiDteam');
});

test('якоря ведут к видимым секциям и обновляют навигацию', async ({ page }) => {
  await page.goto('/');
  const links = page.getByRole('navigation').getByRole('link');
  for (const link of await links.all()) {
    const href = await link.getAttribute('href');
    expect(href).toBeTruthy();
    await link.click();
    await expect(page).toHaveURL(new RegExp(`${href}$`));
    await expect(link).toHaveAttribute('aria-current', 'location');
    const top = await page
      .locator(href!)
      .evaluate((section) => section.getBoundingClientRect().top);
    const headerBottom = await page
      .locator('header')
      .evaluate((header) => header.getBoundingClientRect().bottom);
    expect(top).toBeGreaterThanOrEqual(headerBottom - 1);
  }
});

test('проекты раскрываются мышью и клавиатурой', async ({ page }) => {
  await page.goto('/#projects');
  const project = page.locator('.project').nth(1);
  const summary = project.locator('summary');
  await expect(project).not.toHaveAttribute('open');
  await summary.click();
  await expect(project).toHaveAttribute('open');
  await expect(project.locator('.project-details')).toBeVisible();
  await summary.focus();
  await page.keyboard.press('Enter');
  await expect(project).not.toHaveAttribute('open');
});

test('мобильное меню закрывается по Escape, ссылке, клику снаружи и изменению ширины', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  const toggle = page.locator('.menu-toggle');
  const navigation = page.getByRole('navigation');
  await expect(navigation).toBeHidden();
  await toggle.click();
  await expect(toggle).toHaveAttribute('aria-expanded', 'true');
  await expect(navigation).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(navigation).toBeHidden();
  await expect(toggle).toBeFocused();
  await toggle.click();
  await navigation.getByRole('link', { name: 'Команда' }).click();
  await expect(page).toHaveURL(/#team$/);
  await expect(navigation).toBeHidden();
  await expect(page.locator('#team')).toBeFocused();
  await toggle.click();
  await page.mouse.click(380, 750);
  await expect(navigation).toBeHidden();
  await toggle.click();
  await page.setViewportSize({ width: 1280, height: 900 });
  await expect(toggle).toHaveAttribute('aria-expanded', 'false');
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(navigation).toBeHidden();
  await toggle.click();
  await navigation.getByRole('link', { name: 'Контакты' }).focus();
  await page.keyboard.press('Tab');
  await expect(navigation).toBeHidden();
});

for (const width of [320, 390, 768, 1024, 1440]) {
  test(`ширина ${width}px: нет горизонтальной прокрутки и ошибок доступности`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/');
    await page.evaluate(() => document.fonts.ready);
    const sizes = await page.evaluate(() => ({
      content: document.documentElement.scrollWidth,
      viewport: document.documentElement.clientWidth,
    }));
    expect(sizes.content).toBeLessThanOrEqual(sizes.viewport);
    const accessibility = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21aa'])
      .analyze();
    expect(accessibility.violations).toEqual([]);
  });
}
