import { useEffect, useRef } from 'react';

const CENTER = { x: 250, y: 230 };
const REACH = 200;
const EVENT_DURATION = 7;
const BODIES = ['sun', 'planet', 'comet'] as const;
const clamp = (value: number) => Math.max(0, Math.min(1, value));
const smoothstep = (value: number) => {
  const t = clamp(value);
  return t * t * (3 - 2 * t);
};

function orbitPoint(progress: number, angle: number, direction: number) {
  const radius = 225 - 145 * progress ** 1.5;
  const phase = angle + direction * (progress * 1.3 + progress ** 3 * 0.8);
  return {
    x: CENTER.x + Math.cos(phase) * radius,
    y: CENTER.y + Math.sin(phase) * radius * 0.88,
    angle: (Math.atan2(Math.sin(phase) * 0.88, Math.cos(phase)) * 180) / Math.PI,
  };
}

export function useBlackHoleGravity(isActive: boolean) {
  const fieldRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const cursorRef = useRef<SVGGElement>(null);
  const cursorTrailRef = useRef<SVGPathElement>(null);
  const horizonRef = useRef<SVGCircleElement>(null);
  const bodyRef = useRef<SVGGElement>(null);
  const trailRef = useRef<SVGPathElement>(null);
  const flareRef = useRef<SVGCircleElement>(null);

  useEffect(() => {
    const field = fieldRef.current;
    const svg = svgRef.current;
    const cursor = cursorRef.current;
    const cursorTrail = cursorTrailRef.current;
    const horizon = horizonRef.current;
    const body = bodyRef.current;
    const trail = trailRef.current;
    const flare = flareRef.current;
    if (
      !field ||
      !svg ||
      !cursor ||
      !cursorTrail ||
      !horizon ||
      !body ||
      !trail ||
      !flare ||
      !isActive
    )
      return;

    const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
    const finePointer = matchMedia('(hover: hover) and (pointer: fine)');
    const forcedColors = matchMedia('(forced-colors: active)');
    let frame: number | null = null;
    let lastTime: number | null = null;
    let time = 0;
    let nextEvent = 4 + Math.random() * 4;
    let previousKind = -1;
    let event: { start: number; angle: number; direction: number } | null = null;
    let pointer: { x: number; y: number; scale: number; dwell: number } | null = null;
    let visual = { x: 0, y: 0 };
    let dismissed = false;
    const enabled = () => !reducedMotion.matches && !forcedColors.matches;

    const releaseCursor = () => {
      pointer = null;
      delete field.dataset.captured;
      cursor.style.opacity = '0';
      cursorTrail.style.opacity = '0';
      horizon.style.opacity = '0';
    };
    const clearEvent = () => {
      event = null;
      delete field.dataset.event;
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
        releaseCursor();
        return;
      }
      const matrix = svg.getScreenCTM();
      if (!matrix) return;
      const point = new DOMPoint(movement.clientX, movement.clientY).matrixTransform(
        matrix.inverse(),
      );
      if (Math.hypot(point.x - CENTER.x, point.y - CENTER.y) >= REACH) {
        releaseCursor();
        return;
      }
      if (!pointer) {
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
      releaseCursor();
    };
    const escape = (key: KeyboardEvent) => {
      if (key.key === 'Escape' && pointer) {
        dismissed = true;
        releaseCursor();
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
      const stretch = 1 + pull * 0.7;
      cursor.setAttribute(
        'transform',
        `translate(${visual.x} ${visual.y}) rotate(${pull * 36}) scale(${pointer.scale * stretch} ${pointer.scale / stretch})`,
      );
      cursor.style.opacity = String(fade);
      cursorTrail.setAttribute(
        'd',
        `M${pointer.x} ${pointer.y} Q${visual.x - dy * 0.15} ${visual.y + dx * 0.15} ${visual.x} ${visual.y}`,
      );
      cursorTrail.style.opacity = String(strength * 0.35 * fade);
      horizon.style.opacity = String(strength * 0.7);
    };

    const drawEvent = () => {
      if (!event && time >= nextEvent) {
        const kind =
          previousKind < 0 ? 0 : (previousKind + 1 + Math.floor(Math.random() * 2)) % BODIES.length;
        previousKind = kind;
        field.dataset.event = BODIES[kind];
        body.dataset.kind = BODIES[kind];
        const color = ['#ffd08b', '#a7caff', '#dec8ff'][kind];
        trail.setAttribute('stroke', color);
        flare.setAttribute('stroke', color);
        event = {
          start: time,
          angle: -Math.PI + Math.random() * Math.PI * 2,
          direction: Math.random() > 0.5 ? 1 : -1,
        };
      }
      if (!event) return;
      const currentEvent = event;
      const progress = clamp((time - currentEvent.start) / EVENT_DURATION);
      const point = orbitPoint(progress, currentEvent.angle, currentEvent.direction);
      const distortion = smoothstep((progress - 0.35) / 0.6);
      const opacity = smoothstep(progress / 0.12) * (1 - smoothstep((progress - 0.82) / 0.18));
      body.setAttribute(
        'transform',
        `translate(${point.x} ${point.y}) rotate(${point.angle}) scale(${1 + distortion * 2.5} ${1 - distortion * 0.78})`,
      );
      body.style.opacity = String(opacity);
      const points = Array.from({ length: 24 }, (_, index) => {
        const t = Math.max(0, progress - (1 - index / 23) * 0.18);
        const tail = orbitPoint(t, currentEvent.angle, currentEvent.direction);
        return `${index === 0 ? 'M' : 'L'}${tail.x.toFixed(2)} ${tail.y.toFixed(2)}`;
      });
      trail.setAttribute('d', points.join(' '));
      trail.setAttribute('stroke-width', String(1 + distortion * 3));
      trail.style.opacity = String(opacity * 0.45);
      const bloom =
        smoothstep((progress - 0.65) / 0.2) * (1 - smoothstep((progress - 0.88) / 0.12));
      flare.style.opacity = String(bloom * 0.75);
      flare.setAttribute('r', String(109 + bloom * 3));
      if (progress >= 1) {
        clearEvent();
        nextEvent = time + 12 + Math.random() * 12;
      }
    };

    const animate = (timestamp: number) => {
      const delta = lastTime === null ? 0 : Math.min((timestamp - lastTime) / 1000, 0.1);
      lastTime = timestamp;
      time += delta;
      drawCursor(delta);
      drawEvent();
      frame = requestAnimationFrame(animate);
    };
    const syncAnimation = () => {
      if (frame !== null) cancelAnimationFrame(frame);
      frame = null;
      lastTime = null;
      releaseCursor();
      if (enabled()) frame = requestAnimationFrame(animate);
      else clearEvent();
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
      releaseCursor();
      clearEvent();
      field.removeEventListener('pointermove', movePointer);
      field.removeEventListener('pointerleave', leaveField);
      field.removeEventListener('pointercancel', releaseCursor);
      field.removeEventListener('pointerdown', releaseCursor);
      window.removeEventListener('blur', releaseCursor);
      window.removeEventListener('scroll', releaseCursor);
      window.removeEventListener('resize', releaseCursor);
      document.removeEventListener('keydown', escape);
      queries.forEach((query) => query.removeEventListener('change', syncAnimation));
    };
  }, [isActive]);

  return { fieldRef, svgRef, cursorRef, cursorTrailRef, horizonRef, bodyRef, trailRef, flareRef };
}
