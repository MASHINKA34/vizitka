import { gravityLog } from './gravityLog';

export const CENTER = { x: 250, y: 230 };
export const DUST_COUNT = 108;
const DUST_START = 0.36;
const BREAKUP_DURATION = 0.412;
export const clamp = (value: number) => Math.max(0, Math.min(1, value));

export function smoothstep(value: number) {
  const t = clamp(value);
  return t * t * (3 - 2 * t);
}

export function bodyScale(progress: number) {
  return 1 - smoothstep((progress - 0.4) / BREAKUP_DURATION);
}

export function orbitPoint(progress: number, angle: number, direction: number) {
  const radius = 210 - 23 * progress - 111 * progress ** 2.25;
  const phase = angle + direction * (1.81 * progress + 1.51 * progress ** 4);
  return {
    x: CENTER.x + Math.cos(phase) * radius,
    y: CENTER.y + Math.sin(phase) * radius,
    phase,
    radius,
  };
}

// Каждая частица начинает движение на поверхности тела в момент её отделения.
export function createDust(
  layer: SVGGElement,
  kind: 'sun' | 'planet' | 'comet',
  angle: number,
  direction: number,
  eventId: number,
) {
  const radius = { sun: 21, planet: 23, comet: 7 }[kind];
  let started = false;
  const particles = Array.from(layer.querySelectorAll('use'), (sprite, index) => {
    const start = DUST_START + BREAKUP_DURATION * (index / DUST_COUNT) ** 0.69;
    const origin = orbitPoint(start, angle, direction);
    const surface = radius * bodyScale(start);
    const azimuth = Math.random() * Math.PI * 2;
    const mass = Math.random();
    sprite.setAttribute('color', mass > 0.55 ? 'var(--hot)' : 'var(--matter)');
    return {
      sprite,
      start,
      lifetime: Math.min(1 - start, 0.16 + 0.27 * Math.random()),
      radius: origin.radius + surface * Math.cos(azimuth),
      phase: origin.phase,
      offset: (surface * Math.sin(azimuth)) / origin.radius,
      spin: 0.45 + 0.61 * Math.random(),
      sweep: direction * (0.14 + 0.97 * Math.random()),
      size: 0.7 + 3.1 * mass ** 3,
    };
  });

  return (progress: number, phase: number) => {
    if (progress < DUST_START) return;
    if (!started) {
      started = true;
      gravityLog('debug', 'Начался распад на частицы', {
        eventId,
        kind,
        progress,
        count: particles.length,
      });
    }
    for (const p of particles) {
      const age = (progress - p.start) / p.lifetime;
      if (age < 0) break;
      if (age >= 1) {
        if (p.sprite.hasAttribute('transform')) p.sprite.removeAttribute('transform');
        continue;
      }

      // Ускорение к центру разводит фрагменты по разным дугам. Конец дуги скрыт за краем.
      const distance = p.radius + (96 - p.radius) * age ** 1.38;
      const theta = p.phase + p.offset + (phase - p.phase) * p.spin + p.sweep * age ** 2;
      const x = Math.cos(theta) * distance;
      const y = Math.sin(theta) * distance;
      const size = p.size * (1 - 0.66 * age) * smoothstep(age / 0.12);
      const heading = ((theta + direction * (1.85 + 0.5 * age)) * 180) / Math.PI;
      p.sprite.setAttribute(
        'transform',
        `translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${heading.toFixed(1)}) scale(${size.toFixed(3)})`,
      );
    }
  };
}
