import { useEffect, useRef } from 'react';
import { createAccretionFlow } from '../accretionFlow';
import { gravityLog, observeGravityErrors } from '../gravityLog';
import {
  bodyScale,
  CENTER,
  clamp,
  createDust,
  DUST_COUNT,
  orbitPoint,
  smoothstep,
} from '../gravityMotion';

const REACH = 200;
const EVENT_DURATION = 7;
const BODIES = ['sun', 'planet', 'comet'] as const;

export function useBlackHoleGravity(isActive: boolean) {
  const fieldRef = useRef<HTMLDivElement>(null);
  const flowRef = useRef<HTMLCanvasElement>(null);
  const drawFlow = useRef<ReturnType<typeof createAccretionFlow> | null>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const cursorRef = useRef<SVGGElement>(null);
  const cursorTrailRef = useRef<SVGPathElement>(null);
  const horizonRef = useRef<SVGCircleElement>(null);
  const bodyRef = useRef<SVGGElement>(null);
  const dustRef = useRef<SVGGElement>(null);
  const trailRef = useRef<SVGPathElement>(null);
  const gradientRef = useRef<SVGLinearGradientElement>(null);
  const flareRef = useRef<SVGGElement>(null);

  useEffect(observeGravityErrors, []);

  useEffect(() => {
    const field = fieldRef.current;
    const svg = svgRef.current;
    const cursor = cursorRef.current;
    const cursorTrail = cursorTrailRef.current;
    const horizon = horizonRef.current;
    const body = bodyRef.current;
    const dust = dustRef.current;
    const trail = trailRef.current;
    const gradient = gradientRef.current;
    const flare = flareRef.current;
    if (
      !field ||
      !svg ||
      !cursor ||
      !cursorTrail ||
      !horizon ||
      !body ||
      !dust ||
      !trail ||
      !gradient ||
      !flare
    ) {
      gravityLog('warn', 'Сцена не запущена, отсутствуют элементы SVG');
      return;
    }
    if (!isActive) return;

    const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
    const finePointer = matchMedia('(hover: hover) and (pointer: fine)');
    const forcedColors = matchMedia('(forced-colors: active)');
    let frame: number | null = null;
    let lastTime: number | null = null;
    let time = 0;
    let nextEvent = 4 + Math.random() * 4;
    let previousKind = -1;
    let event: {
      start: number;
      angle: number;
      direction: number;
      id: number;
      drawDust: ReturnType<typeof createDust>;
    } | null = null;
    let pointer: { x: number; y: number; scale: number; dwell: number } | null = null;
    let visual = { x: 0, y: 0 };
    let dismissed = false;
    const started = performance.now();
    let capture = 0;
    let capturedAt = 0;
    const enabled = () => !reducedMotion.matches && !forcedColors.matches;

    const releaseCursor = (signal?: Event | string) => {
      if (!pointer) return;
      gravityLog('debug', 'Указатель освобождён', {
        capture,
        reason: typeof signal === 'string' ? signal : signal?.type,
        durationMs: Math.round(performance.now() - capturedAt),
      });
      pointer = null;
      delete field.dataset.captured;
      cursor.style.opacity = '0';
      cursorTrail.style.opacity = '0';
      horizon.style.opacity = '0';
    };
    const clearEvent = (reason: string) => {
      if (!event) return;
      gravityLog('info', 'Поглощение завершено', {
        eventId: event.id,
        kind: body.dataset.kind,
        reason,
        durationMs: Math.round((time - event.start) * 1000),
      });
      event = null;
      delete field.dataset.event;
      dust
        .querySelectorAll('use[transform]')
        .forEach((spark) => spark.removeAttribute('transform'));
      body.style.opacity = '0';
      trail.style.opacity = '0';
      flare.style.opacity = '0';
    };
    const movePointer = (movement: PointerEvent) => {
      if (
        !enabled() ||
        !finePointer.matches ||
        dismissed ||
        movement.pointerType !== 'mouse' ||
        movement.buttons
      ) {
        releaseCursor('pointer-unavailable');
        return;
      }
      const matrix = svg.getScreenCTM();
      if (!matrix || !matrix.a) {
        releaseCursor('no-transform');
        return;
      }
      const point = new DOMPoint(movement.clientX, movement.clientY).matrixTransform(
        matrix.inverse(),
      );
      if (Math.hypot(point.x - CENTER.x, point.y - CENTER.y) >= REACH) {
        releaseCursor('outside-radius');
        return;
      }
      if (!pointer) {
        capture++;
        capturedAt = performance.now();
        gravityLog('debug', 'Мышь вошла в область притяжения', {
          capture,
          x: Math.round(point.x),
          y: Math.round(point.y),
        });
        visual = { x: point.x, y: point.y };
        cursor.setAttribute('transform', `translate(${point.x} ${point.y}) scale(${1 / matrix.a})`);
        cursor.style.opacity = '1';
      }
      const moved = pointer ? Math.hypot(point.x - pointer.x, point.y - pointer.y) : 0;
      pointer = {
        x: point.x,
        y: point.y,
        scale: 1 / matrix.a,
        dwell: moved > 2 ? 0 : (pointer?.dwell ?? 0),
      };
      field.dataset.captured = 'true';
    };
    const leaveField = () => {
      dismissed = false;
      releaseCursor('pointerleave');
    };
    const escape = (key: KeyboardEvent) => {
      if (key.key === 'Escape' && pointer) {
        dismissed = true;
        releaseCursor('Escape');
      }
    };

    const drawCursor = (delta: number) => {
      if (!pointer) return;
      pointer.dwell += delta;
      const dx = pointer.x - CENTER.x;
      const dy = pointer.y - CENTER.y;
      const distance = Math.hypot(dx, dy);
      const strength = smoothstep((REACH - distance) / 120);
      const pull = clamp(strength * (0.25 + Math.min(pointer.dwell, 3) * 0.36));
      const angle = Math.atan2(dy, dx) + pull * 0.65;
      const radius = distance * (1 - pull * 0.94);
      const follow = 1 - Math.exp(-14 * delta);
      visual.x += (CENTER.x + Math.cos(angle) * radius - visual.x) * follow;
      visual.y += (CENTER.y + Math.sin(angle) * radius - visual.y) * follow;
      const visibleRadius = Math.hypot(visual.x - CENTER.x, visual.y - CENTER.y);
      const fade = smoothstep((visibleRadius - 78) / 42);
      const size = pointer.scale * (1 - 0.38 * smoothstep((150 - visibleRadius) / 55));
      cursor.setAttribute(
        'transform',
        `translate(${visual.x} ${visual.y}) rotate(${pull * 28}) scale(${size})`,
      );
      cursor.style.opacity = String(fade);
      cursorTrail.setAttribute(
        'd',
        `M${pointer.x} ${pointer.y} Q${pointer.x - dy * pull * 0.4} ${pointer.y + dx * pull * 0.4} ${visual.x} ${visual.y}`,
      );
      cursorTrail.style.opacity = String(strength * 0.55 * fade);
      horizon.style.opacity = String(strength * 0.4);
    };

    const drawEvent = () => {
      if (!event && time >= nextEvent) {
        const kind =
          previousKind < 0 ? 0 : (previousKind + 1 + Math.floor(Math.random() * 2)) % BODIES.length;
        previousKind = kind;
        field.dataset.event = BODIES[kind];
        body.dataset.kind = BODIES[kind];
        const angle = -Math.PI + Math.random() * Math.PI * 2;
        const direction = Math.random() > 0.5 ? 1 : -1;
        const id = Math.round(performance.now());
        event = {
          id,
          start: time,
          angle,
          direction,
          drawDust: createDust(dust, BODIES[kind], angle, direction, id),
        };
        gravityLog('info', 'Начало поглощения', {
          eventId: event.id,
          kind: BODIES[kind],
          angle: event.angle,
          direction: event.direction,
          fragments: DUST_COUNT,
        });
      }
      if (!event) return;
      const currentEvent = event;
      const progress = clamp((time - currentEvent.start) / EVENT_DURATION);
      const point = orbitPoint(progress, currentEvent.angle, currentEvent.direction);
      const opacity = smoothstep(progress / 0.11) * (1 - smoothstep((progress - 0.93) / 0.07));
      const size = bodyScale(progress);
      // Светлая сторона планеты обращена к диску. Обе оси ядра уменьшаются одинаково.
      const rotation = body.dataset.kind === 'planet' ? (point.phase * 180) / Math.PI - 29 : 0;
      body.setAttribute(
        'transform',
        `translate(${point.x} ${point.y}) rotate(${rotation}) scale(${size})`,
      );
      body.style.opacity = String(size > 0.01 ? opacity : 0);
      currentEvent.drawDust(progress, point.phase);
      const comet = body.dataset.kind === 'comet';
      if (comet) {
        trail.parentElement?.style.setProperty('--comet-head', `${point.x}px ${point.y}px`);
      }
      const length = Math.min(progress, comet ? 0.238 : 0.137);
      let wake = `M${point.x} ${point.y}`;
      let tail = point;
      for (let i = 1; i <= 24; i++) {
        tail = orbitPoint(progress - (i / 24) * length, currentEvent.angle, currentEvent.direction);
        wake += `L${tail.x.toFixed(2)} ${tail.y.toFixed(2)}`;
      }
      gradient.setAttribute('x1', String(point.x));
      gradient.setAttribute('y1', String(point.y));
      gradient.setAttribute('x2', String(tail.x));
      gradient.setAttribute('y2', String(tail.y));
      trail.setAttribute('d', wake);
      const tailLight = comet ? 0.82 * (1 - smoothstep((progress - 0.69) / 0.2)) : 0.24 * size;
      trail.style.opacity = String(opacity * tailLight);
      const bloom =
        smoothstep((progress - 0.65) / 0.15) * (1 - smoothstep((progress - 0.866) / 0.134));
      flare.style.opacity = String(bloom);
      flare.setAttribute(
        'transform',
        `translate(250 230) rotate(${(point.phase * 180) / Math.PI}) translate(107 0)`,
      );
      if (progress >= 1) {
        clearEvent('absorbed');
        nextEvent = time + 12 + Math.random() * 12;
        gravityLog('debug', 'До следующего поглощения', {
          delayMs: Math.round((nextEvent - time) * 1000),
        });
      }
    };

    const animate = (timestamp: number) => {
      const delta = lastTime === null ? 0 : (timestamp - lastTime) / 1000;
      lastTime = timestamp;
      time += delta;
      drawFlow.current?.(delta);
      drawCursor(Math.min(delta, 0.1));
      drawEvent();
      frame = requestAnimationFrame(animate);
    };
    const syncAnimation = () => {
      if (frame !== null) cancelAnimationFrame(frame);
      frame = null;
      lastTime = null;
      releaseCursor('media-change');
      gravityLog('info', enabled() ? 'Анимация запущена' : 'Эффекты отключены', {
        reducedMotion: reducedMotion.matches,
        forcedColors: forcedColors.matches,
        mouse: finePointer.matches,
        eventSeconds: EVENT_DURATION,
        nextEventSeconds: nextEvent,
      });
      if (enabled()) {
        if (flowRef.current) drawFlow.current ??= createAccretionFlow(flowRef.current);
        frame = requestAnimationFrame(animate);
      } else clearEvent('motion-disabled');
    };

    field.addEventListener('pointermove', movePointer, { passive: true });
    field.addEventListener('pointerleave', leaveField);
    field.addEventListener('pointercancel', releaseCursor);
    field.addEventListener('pointerdown', releaseCursor);
    window.addEventListener('blur', releaseCursor);
    window.addEventListener('scroll', releaseCursor, { passive: true });
    window.addEventListener('resize', releaseCursor);
    document.addEventListener('keydown', escape);
    const queries = [reducedMotion, finePointer, forcedColors];
    queries.forEach((query) => query.addEventListener('change', syncAnimation));
    syncAnimation();

    return () => {
      if (frame !== null) cancelAnimationFrame(frame);
      releaseCursor('scene-inactive');
      clearEvent('scene-inactive');
      field.removeEventListener('pointermove', movePointer);
      field.removeEventListener('pointerleave', leaveField);
      field.removeEventListener('pointercancel', releaseCursor);
      field.removeEventListener('pointerdown', releaseCursor);
      window.removeEventListener('blur', releaseCursor);
      window.removeEventListener('scroll', releaseCursor);
      window.removeEventListener('resize', releaseCursor);
      document.removeEventListener('keydown', escape);
      queries.forEach((query) => query.removeEventListener('change', syncAnimation));
      gravityLog('info', 'Сцена неактивна, кадры и обработчики остановлены', {
        hidden: document.hidden,
        durationMs: Math.round(performance.now() - started),
      });
    };
  }, [isActive]);

  return {
    fieldRef,
    flowRef,
    svgRef,
    cursorRef,
    cursorTrailRef,
    horizonRef,
    bodyRef,
    dustRef,
    trailRef,
    gradientRef,
    flareRef,
  };
}
