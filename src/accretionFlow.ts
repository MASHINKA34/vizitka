import plasma from './assets/gravity/plasma.webp';
import { gravityImage, gravityLog } from './gravityLog';
import { CENTER, smoothstep } from './gravityMotion';

export const FLOW_AREA = { x: 0, y: 96, width: 500, height: 180 };
const INNER_PERIOD = 6.4;
const OUTER_PERIOD = 10.7;

function projectDisk(canvas: HTMLCanvasElement, columns: number, rows: number) {
  const points = [];
  const { width, height } = canvas;
  // Обратная проекция диска. Дальняя сторона изгибается над тенью, ближняя остаётся плоской.
  for (let i = 0; i < width * height; i++) {
    const x = (((i % width) + 0.5) * FLOW_AREA.width) / width - CENTER.x;
    const y = ((Math.floor(i / width) + 0.5) * FLOW_AREA.height) / height + FLOW_AREA.y - CENTER.y;
    const edge = Math.hypot(x, y) - 106;
    if (y < 0 && edge < 0) continue;
    const depth = y / (0.172 + (y < 0 ? 1.01 * Math.exp(-edge / 20.5) : 0));
    const radius = Math.hypot(x, depth);
    if (radius <= 116 || radius >= 228) continue;

    // Текстура развёрнута в полосу. Строка задаёт радиус, столбец задаёт угол.
    const turn = 0.5 + Math.atan2(depth, x) / (2 * Math.PI);
    const gain =
      smoothstep((radius - 116) / 11) *
      (1 - 0.64 * smoothstep((radius - 139) / 79)) *
      (1 - smoothstep((radius - 199) / 29)) *
      (1 - (0.07 * x) / radius);
    points.push({
      pixel: i * 4,
      row: Math.floor(((radius - 116) / 112) * rows) * columns,
      angle: Math.floor(turn * columns),
      blend: 0.06 + 0.88 * smoothstep((radius - 130) / 48),
      gain,
    });
  }
  return points;
}

function prepareFlow(canvas: HTMLCanvasElement, image: HTMLImageElement) {
  const started = performance.now();
  const context = canvas.getContext('2d');
  const source = document.createElement('canvas');
  const { naturalWidth: columns, naturalHeight: rows } = image;
  source.width = columns;
  source.height = rows;
  const reader = source.getContext('2d');
  if (!context || !reader) {
    gravityLog('warn', 'Canvas 2D недоступен, оставлен базовый диск', { columns, rows });
    return;
  }
  reader.drawImage(image, 0, 0);
  const texture = reader.getImageData(0, 0, columns, rows).data;
  const gas = new Uint8Array(columns * rows);
  for (let i = 0; i < gas.length; i++) gas[i] = texture[i * 4];

  const points = projectDisk(canvas, columns, rows);
  const frame = context.createImageData(canvas.width, canvas.height);
  const pixels = frame.data;
  gravityLog('info', 'Потоки диска подготовлены', {
    pixels: points.length,
    innerSeconds: INNER_PERIOD,
    outerSeconds: OUTER_PERIOD,
    durationMs: Math.round(performance.now() - started),
  });

  // Две скорости смешиваются по радиусу. Сдвиг по замкнутой полосе не меняет форму диска.
  let elapsed = 0;
  return (delta: number) => {
    elapsed += delta;
    const inner = columns - Math.floor(((elapsed / INNER_PERIOD) % 1) * columns);
    const outer = columns - Math.floor(((elapsed / OUTER_PERIOD + 0.33) % 1) * columns);
    const opacity = smoothstep(elapsed / 0.4);
    for (const { pixel, row, angle, blend, gain } of points) {
      const fast = gas[row + ((angle + inner) % columns)];
      const slow = gas[row + ((angle + outer) % columns)];
      const light = fast + (slow - fast) * blend - 120;
      pixels[pixel] = light > 0 ? 171 + light * 0.92 : 79;
      pixels[pixel + 1] = light > 0 ? 123 + light * 1.24 : 34;
      pixels[pixel + 2] = light > 0 ? 255 : 173;
      pixels[pixel + 3] = (light > 0 ? light * 2.35 : -light * 1.69) * gain * opacity;
    }
    context.putImageData(frame, 0, 0);
  };
}

export function createAccretionFlow(canvas: HTMLCanvasElement) {
  const image = new Image();
  const { href, onLoad, onError } = gravityImage('plasma', plasma);
  let paint: ReturnType<typeof prepareFlow>;
  image.onload = () => {
    onLoad();
    paint = prepareFlow(canvas, image);
  };
  image.onerror = onError;
  image.src = href;
  return (delta: number) => paint?.(delta);
}
