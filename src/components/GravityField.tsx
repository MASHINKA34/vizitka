import { useId } from 'react';
import cursorImage from '../assets/cursors/void-default.svg';
import ocean from '../assets/gravity/ocean.webp';
import sun from '../assets/gravity/sun.webp';
import { gravityImage } from '../gravityLog';
import { DUST_COUNT } from '../gravityMotion';
import { useBlackHoleGravity } from '../hooks/useBlackHoleGravity';
import { BlackHole } from './BlackHole';

export function GravityField({ rotation, isActive }: { rotation: number; isActive: boolean }) {
  const id = useId().replace(/:/g, '');
  const {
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
  } = useBlackHoleGravity(isActive);

  return (
    <div className="gravity-field" ref={fieldRef}>
      <BlackHole rotation={rotation} flowRef={flowRef} />
      <svg
        className="gravity-effects"
        viewBox="0 0 500 460"
        fill="none"
        aria-hidden="true"
        ref={svgRef}
      >
        <defs>
          <clipPath id={`${id}-horizon`}>
            <path
              clipRule="evenodd"
              d="M0 0h500v460H0z M144 230a106 106 0 1 0 212 0a106 106 0 1 0-212 0Z"
            />
          </clipPath>
          <linearGradient id={`${id}-tail`} ref={gradientRef} gradientUnits="userSpaceOnUse">
            <stop stopColor="var(--hot)" />
            <stop offset="0.43" stopColor="var(--matter)" stopOpacity="0.52" />
            <stop offset="1" stopColor="var(--matter)" stopOpacity="0" />
          </linearGradient>
          <linearGradient id={`${id}-impact`} x1="0" y1="0" x2="0" y2="1">
            <stop stopColor="var(--matter)" stopOpacity="0" />
            <stop offset="0.5" stopColor="var(--hot)" />
            <stop offset="1" stopColor="var(--matter)" stopOpacity="0" />
          </linearGradient>
          <radialGradient id={`${id}-light`}>
            <stop stopColor="var(--hot)" />
            <stop offset="0.32" stopColor="var(--matter)" stopOpacity="0.5" />
            <stop offset="1" stopColor="var(--matter)" stopOpacity="0" />
          </radialGradient>
          <g id={`${id}-spark`}>
            <circle r="4.4" fill={`url(#${id}-light)`} opacity="0.44" />
            <path d="M-2.6 0H0" stroke="var(--matter)" strokeWidth="0.72" strokeLinecap="round" />
            <circle r="1" fill="currentColor" />
          </g>
          <filter id={`${id}-bloom`} x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="2.5" />
          </filter>
        </defs>
        <circle
          className="gravity-horizon"
          ref={horizonRef}
          cx="250"
          cy="230"
          r="107"
          stroke="#d5b4ff"
          strokeWidth="5"
          filter={`url(#${id}-bloom)`}
        />
        <g clipPath={`url(#${id}-horizon)`}>
          <g
            className="gravity-wake"
            stroke={`url(#${id}-tail)`}
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path className="gravity-body-trail" id={`${id}-wake`} ref={trailRef} />
            <use href={`#${id}-wake`} strokeWidth="13" opacity="0.3" />
            <g className="comet-filaments" strokeWidth="1.1" opacity="0.76">
              <use href={`#${id}-wake`} />
              <use href={`#${id}-wake`} />
            </g>
          </g>
          <g className="gravity-dust" ref={dustRef} transform="translate(250 230)">
            {Array.from({ length: DUST_COUNT }, (_, index) => (
              <use key={index} href={`#${id}-spark`} />
            ))}
          </g>
          <g className="gravity-body" ref={bodyRef}>
            <g className="cosmic-sun">
              <image {...gravityImage('sun', sun)} x="-42" y="-42" width="84" height="84" />
            </g>
            <g className="cosmic-planet">
              <image {...gravityImage('planet', ocean)} x="-37" y="-37" width="74" height="74" />
            </g>
            <g className="cosmic-comet">
              <circle r="24" fill={`url(#${id}-light)`} />
              <circle r="7" fill="#adebff" />
              <circle cx="1" cy="-1" r="5.5" fill="#fcfcff" />
            </g>
          </g>
          <path
            className="gravity-cursor-trail"
            ref={cursorTrailRef}
            stroke="#ddc5ff"
            strokeWidth="1"
            strokeLinecap="round"
          />
          <g className="gravity-cursor" ref={cursorRef}>
            <image {...gravityImage('cursor', cursorImage)} x="-4" y="-3" width="32" height="32" />
          </g>
        </g>
        <g className="gravity-flare" ref={flareRef}>
          <ellipse rx="23" ry="48" fill={`url(#${id}-light)`} opacity="0.8" />
          <circle r="17" fill={`url(#${id}-light)`} />
          <path d="M-14 -53 A107 107 0 0 1 -14 53" stroke={`url(#${id}-impact)`} strokeWidth="2" />
        </g>
      </svg>
      <p className="gravity-hint" aria-hidden="true">
        Поднеси курсор к чёрной дыре
      </p>
    </div>
  );
}
