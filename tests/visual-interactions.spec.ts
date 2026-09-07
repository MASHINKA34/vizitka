import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

function contrast(first: string, second: string) {
  const luminance = (color: string) => {
    const channels = color
      .match(/[\d.]+/g)
      ?.slice(0, 3)
      .map(Number);
    if (!channels || channels.length !== 3) throw new Error(`Неподдерживаемый цвет: ${color}`);
    const linear = channels.map((value) => {
      const channel = value / 255;
      return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
    });
    return linear[0] * 0.2126 + linear[1] * 0.7152 + linear[2] * 0.0722;
  };
  const values = [luminance(first), luminance(second)].sort((a, b) => b - a);
  return (values[0] + 0.05) / (values[1] + 0.05);
}

test('выделенный текст читается на светлом и тёмном фоне', async ({ page }) => {
  await page.goto('/');
  for (const selector of [
    '#hero-title',
    '#hero-title span',
    '#contact-title',
    '#contact-title span',
    '.contact-links a span',
  ]) {
    const element = page.locator(selector).first();
    await element.scrollIntoViewIfNeeded();
    const selection = await element.evaluate((target) => {
      const range = document.createRange();
      range.selectNodeContents(target);
      window.getSelection()?.removeAllRanges();
      window.getSelection()?.addRange(range);
      const style = getComputedStyle(target, '::selection');
      const contact = target.closest('#contact');
      return {
        text: window.getSelection()?.toString(),
        color: style.color,
        background: style.backgroundColor,
        surface: contact ? getComputedStyle(contact).backgroundColor : null,
      };
    });
    expect(selection.text).toBeTruthy();
    expect(contrast(selection.color, selection.background)).toBeGreaterThanOrEqual(7);
    if (selection.surface)
      expect(contrast(selection.background, selection.surface)).toBeGreaterThanOrEqual(3);
  }
});

test('каждая контактная ссылка заметно подсвечивается при наведении и фокусе', async ({ page }) => {
  await page.goto('/#contact');
  const surface = await page
    .locator('#contact')
    .evaluate((element) => getComputedStyle(element).backgroundColor);
  for (const link of await page.locator('.contact-links a').all()) {
    await link.hover();
    const hover = await link.evaluate((element) => {
      const style = getComputedStyle(element);
      return {
        color: style.color,
        background: style.backgroundColor,
        fontSize: parseFloat(style.fontSize),
      };
    });
    expect(contrast(hover.color, hover.background)).toBeGreaterThanOrEqual(7);
    expect(contrast(surface, hover.background)).toBeGreaterThanOrEqual(3);
    expect(hover.fontSize).toBeGreaterThanOrEqual(14);
    await page.mouse.move(0, 0);
    await page.keyboard.press('Tab');
    await link.focus();
    await expect(link).toBeFocused();
    expect(await link.evaluate((element) => getComputedStyle(element).backgroundColor)).toBe(
      hover.background,
    );
  }
  const result = await new AxeBuilder({ page })
    .include('#contact')
    .withTags(['wcag2a', 'wcag2aa', 'wcag21aa'])
    .analyze();
  expect(result.violations).toEqual([]);
});

test('звёзды анимируются и реагируют на изменение настройки движения', async ({ page }) => {
  await page.clock.install();
  await page.goto('/');
  const canvas = page.locator('.cosmic-background canvas');
  await expect(canvas).toBeVisible();
  const initial = await canvas.evaluate((element: HTMLCanvasElement) => element.toDataURL());
  await page.clock.runFor(800);
  expect(await canvas.evaluate((element: HTMLCanvasElement) => element.toDataURL())).toBe(initial);
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.clock.runFor(1600);
  expect(await canvas.evaluate((element: HTMLCanvasElement) => element.toDataURL())).not.toBe(
    initial,
  );
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const paused = await canvas.evaluate((element: HTMLCanvasElement) => element.toDataURL());
  await page.clock.runFor(1000);
  expect(await canvas.evaluate((element: HTMLCanvasElement) => element.toDataURL())).toBe(paused);
  await page.setViewportSize({ width: 390, height: 844 });
  const dimensions = await canvas.evaluate((element) => element.getBoundingClientRect().toJSON());
  expect(dimensions.width).toBe(390);
  expect(dimensions.height).toBe(844);
});
