import { expect, test } from '@playwright/test';

test('ползунок поворачивает чёрную дыру мышью и клавиатурой', async ({ page }) => {
  await page.goto('/');
  const slider = page.getByRole('slider', { name: 'Поворот чёрной дыры' });
  const orbit = page.locator('.accretion-system');
  await slider.focus();
  await page.keyboard.press('Home');
  await expect(slider).toHaveValue('-180');
  await expect(orbit).toHaveAttribute('transform', 'rotate(-180 250 230)');
  await page.keyboard.press('ArrowRight');
  await expect(slider).toHaveValue('-179');
  await page.keyboard.press('End');
  await expect(slider).toHaveValue('180');
  await expect(slider).toHaveAttribute('aria-valuetext', '180°');
  const bounds = await slider.boundingBox();
  if (!bounds) throw new Error('Ползунок не отображается');
  const y = bounds.y + bounds.height / 2;
  await page.mouse.move(bounds.x + bounds.width - 8, y);
  await page.mouse.down();
  await page.mouse.move(bounds.x + bounds.width * 0.3, y, { steps: 12 });
  await page.mouse.up();
  const rotation = Number(await slider.inputValue());
  expect(rotation).toBeGreaterThan(-180);
  expect(rotation).toBeLessThan(0);
  await expect(orbit).toHaveAttribute('transform', `rotate(${rotation} 250 230)`);
});

test('частицы и свет на горизонте движутся, а вне экрана анимация останавливается', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/');
  const scene = page.locator('.black-hole-scene');
  const particle = page.locator('.infall-particle').first();
  const currents = scene.locator('.horizon-current');
  await scene.scrollIntoViewIfNeeded();
  await expect(scene).toHaveAttribute('data-active', 'true');
  await expect(currents).toHaveCount(2);
  const durations = await currents.evaluateAll((nodes) =>
    nodes.map((node) => getComputedStyle(node).animationDuration),
  );
  expect(durations[0]).not.toBe(durations[1]);
  for (const layer of [currents.first(), currents.last()]) {
    const initial = await layer.evaluate((element) => getComputedStyle(element).transform);
    await expect
      .poll(() => layer.evaluate((element) => getComputedStyle(element).transform))
      .not.toBe(initial);
  }
  const transform = await particle.evaluate((element) => getComputedStyle(element).transform);
  await expect
    .poll(() => particle.evaluate((element) => getComputedStyle(element).transform))
    .not.toBe(transform);
  await page
    .locator('#contact')
    .evaluate((element) => element.scrollIntoView({ behavior: 'instant' }));
  await expect(scene).toHaveAttribute('data-active', 'false');
  await expect(particle).toHaveCSS('animation-play-state', 'paused');
  await expect(currents.first()).toHaveCSS('animation-play-state', 'paused');
  await expect(currents.last()).toHaveCSS('animation-play-state', 'paused');
  await scene.scrollIntoViewIfNeeded();
  await expect(scene).toHaveAttribute('data-active', 'true');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(particle).toHaveCSS('animation-name', 'none');
  await expect(page.locator('.accretion-flow')).toHaveCSS('animation-name', 'none');
  await expect(currents.first()).toHaveCSS('animation-name', 'none');
  await expect(currents.last()).toHaveCSS('animation-name', 'none');
  const slider = page.getByRole('slider');
  await slider.focus();
  await page.keyboard.press('Home');
  await expect(page.locator('.accretion-system')).toHaveAttribute(
    'transform',
    'rotate(-180 250 230)',
  );
});

test('газ движется по обеим дугам и краям диска, оставляя центр прозрачным', async ({ page }) => {
  const start = new Date('2026-01-01T00:00:00Z');
  await page.clock.install({ time: start });
  await page.clock.pauseAt(new Date(start.getTime() + 2000));
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/');
  const scene = page.locator('.black-hole-scene');
  const gas = scene.locator('.accretion-gas');
  await scene.scrollIntoViewIfNeeded();
  await expect(scene).toHaveAttribute('data-active', 'true');
  await expect(gas).toBeVisible();
  const sample = () =>
    gas.evaluate((canvas: HTMLCanvasElement) => {
      const context = canvas.getContext('2d');
      if (!context) throw new Error('Нет контекста диска');
      const region = (x: number, y: number) => {
        const left = Math.round(canvas.width * x) - 15;
        const top = Math.round(canvas.height * y) - 10;
        const { data } = context.getImageData(left, top, 30, 20);
        let sum = 0;
        for (let i = 3; i < data.length; i += 4) sum += data[i];
        return sum;
      };
      return {
        back: region(0.5, 0.1),
        front: region(0.5, 0.89),
        left: region(0.17, 0.74),
        right: region(0.83, 0.74),
        center: region(0.5, 0.74),
      };
    });

  await page.clock.runFor(64);
  await expect
    .poll(async () => {
      await page.clock.fastForward(600);
      return (await sample()).front;
    })
    .toBeGreaterThan(0);
  const first = await sample();
  await page.clock.fastForward(850);
  const second = await sample();
  for (const part of ['front', 'back', 'left', 'right'] as const) {
    expect(first[part]).toBeGreaterThan(0);
    expect(second[part]).toBeGreaterThan(0);
    expect(second[part]).not.toBe(first[part]);
  }
  expect(first.center).toBe(0);
  expect(second.center).toBe(0);
  await page.locator('#contact').evaluate((node) => node.scrollIntoView({ behavior: 'instant' }));
  await expect(scene).toHaveAttribute('data-active', 'false');
  await page.clock.fastForward(1200);
  expect(await sample()).toEqual(second);
  await scene.scrollIntoViewIfNeeded();
  await expect(scene).toHaveAttribute('data-active', 'true');
  await page.clock.runFor(64);
  await page.clock.fastForward(650);
  expect(await sample()).not.toEqual(second);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(gas).toBeHidden();
  await page.emulateMedia({ reducedMotion: 'no-preference', forcedColors: 'active' });
  await expect(gas).toBeHidden();
});

test.describe('управление касанием', () => {
  test.use({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });

  test('ползунок реагирует на касание на телефоне', async ({ page }) => {
    await page.goto('/');
    const slider = page.getByRole('slider', { name: 'Поворот чёрной дыры' });
    await slider.scrollIntoViewIfNeeded();
    const bounds = await slider.boundingBox();
    if (!bounds) throw new Error('Ползунок не отображается');
    expect(bounds.height).toBeGreaterThanOrEqual(44);
    await page.touchscreen.tap(bounds.x + bounds.width * 0.8, bounds.y + bounds.height / 2);
    const rotation = Number(await slider.inputValue());
    expect(rotation).toBeGreaterThan(0);
    await expect(page.locator('.accretion-system')).toHaveAttribute(
      'transform',
      `rotate(${rotation} 250 230)`,
    );
  });
});
