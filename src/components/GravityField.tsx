import { useId } from 'react';
import cursorImage from '../assets/cursors/void-default.svg';
import { useBlackHoleGravity } from '../hooks/useBlackHoleGravity';
import { BlackHole } from './BlackHole';

export function GravityField({ rotation, isActive }: { rotation: number; isActive: boolean }) {
  const id = useId().replace(/:/g, '');
  const { fieldRef, svgRef, cursorRef, cursorTrailRef, horizonRef, bodyRef, trailRef, flareRef } =
    useBlackHoleGravity(isActive);

  return (
    <div className="gravity-field" ref={fieldRef}>
      <BlackHole rotation={rotation} />
      <svg
        className="gravity-effects"
        viewBox="0 0 500 460"
        fill="none"
        aria-hidden="true"
        ref={svgRef}
      >
        <defs>
          <mask
            id={`${id}-horizon`}
            maskUnits="userSpaceOnUse"
            x="0"
            y="0"
            width="500"
            height="460"
          >
            <path d="M0 0h500v460H0z" fill="white" />
            <circle cx="250" cy="230" r="106" fill="black" />
          </mask>
          <radialGradient id={`${id}-sun`} cx="0.32" cy="0.3" r="0.72">
            <stop stopColor="#fffbe4" />
            <stop offset="0.4" stopColor="#ffe3a0" />
            <stop offset="0.78" stopColor="#ffb457" />
            <stop offset="1" stopColor="#dc6239" />
          </radialGradient>
          <radialGradient id={`${id}-corona`}>
            <stop offset="0.45" stopColor="#ffcb74" stopOpacity="0.65" />
            <stop offset="1" stopColor="#ffa64d" stopOpacity="0" />
          </radialGradient>
          <radialGradient id={`${id}-planet`} cx="0.28" cy="0.25" r="0.8">
            <stop stopColor="#dfedff" />
            <stop offset="0.4" stopColor="#92baf2" />
            <stop offset="0.75" stopColor="#6666bb" />
            <stop offset="1" stopColor="#30224f" />
          </radialGradient>
          <linearGradient id={`${id}-comet`}>
            <stop stopColor="#efe3ff" />
            <stop offset="1" stopColor="#a179e4" stopOpacity="0" />
          </linearGradient>
          <filter id={`${id}-bloom`} x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="2.5" />
          </filter>
        </defs>
        <circle
          className="gravity-horizon"
          ref={horizonRef}
          cx="250"
          cy="230"
          r="110"
          stroke="#d5b4ff"
          strokeWidth="5"
          filter={`url(#${id}-bloom)`}
        />
        <g mask={`url(#${id}-horizon)`}>
          <path
            className="gravity-body-trail"
            ref={trailRef}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <g className="gravity-body" ref={bodyRef}>
            <g className="cosmic-sun">
              <circle r="35" fill={`url(#${id}-corona)`} />
              <circle r="18" fill={`url(#${id}-sun)`} />
              <path
                d="M-13-6q10-10 21 0M-8 8q8 5 16-1"
                stroke="#fff0bd"
                strokeOpacity="0.45"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
              <circle r="22" stroke="#ffcf85" strokeOpacity="0.3" strokeDasharray="8 12 2 9" />
            </g>
            <g className="cosmic-planet">
              <ellipse
                rx="31"
                ry="8"
                transform="rotate(-28)"
                stroke="#c9b9fa"
                strokeWidth="3"
                strokeOpacity="0.5"
              />
              <circle r="16" fill={`url(#${id}-planet)`} />
              <path
                d="M-13-4q14 6 27-1M-11 7q10 3 23-1"
                stroke="#d4d4ff"
                strokeOpacity="0.25"
                strokeWidth="2"
              />
              <path
                d="M-31 0a31 8 0 0 0 62 0"
                transform="rotate(-28)"
                stroke="#e2d4ff"
                strokeWidth="2"
                strokeOpacity="0.85"
              />
            </g>
            <g className="cosmic-comet">
              <path d="M-7 0Q22-15 55 0Q22 12-7 0Z" fill={`url(#${id}-comet)`} />
              <circle r="8" fill="#c5aff0" filter={`url(#${id}-bloom)`} />
              <circle r="4" fill="#fff5ff" />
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
            <image href={cursorImage} x="-4" y="-3" width="32" height="32" />
          </g>
        </g>
        <circle
          className="gravity-flare"
          ref={flareRef}
          cx="250"
          cy="230"
          r="110"
          strokeWidth="5"
          filter={`url(#${id}-bloom)`}
        />
      </svg>
      <p className="gravity-hint" aria-hidden="true">
        Поднеси курсор к чёрной дыре
      </p>
    </div>
  );
}
