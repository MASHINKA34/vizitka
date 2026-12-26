import { type CSSProperties, type Ref, useId } from 'react';
import { FLOW_AREA } from '../accretionFlow';
import accretion from '../assets/gravity/accretion.webp';
import horizon from '../assets/gravity/horizon.webp';
import { gravityImage } from '../gravityLog';

export function BlackHole({
  rotation = -22,
  flowRef,
}: {
  rotation?: number;
  flowRef: Ref<HTMLCanvasElement>;
}) {
  const glowId = useId().replace(/:/g, '');
  return (
    <svg className="black-hole" viewBox="0 0 500 460" fill="none" aria-hidden="true">
      <defs>
        <radialGradient id={glowId}>
          <stop offset="0.44" stopColor="#b999ff" stopOpacity="0" />
          <stop offset="0.51" stopColor="#b18af8" stopOpacity="0.25" />
          <stop offset="0.68" stopColor="#8550cd" stopOpacity="0.12" />
          <stop offset="1" stopColor="#6936b3" stopOpacity="0" />
        </radialGradient>
        <image
          {...gravityImage('horizon', horizon)}
          id={`${glowId}-rim`}
          x="100"
          y="80"
          width="300"
          height="300"
        />
      </defs>
      <circle className="horizon-pulse" cx="250" cy="230" r="220" fill={`url(#${glowId})`} />
      <g className="accretion-system" transform={`rotate(${rotation} 250 230)`}>
        <g transform="translate(250 230)">
          {Array.from({ length: 28 }, (_, index) => (
            <circle
              className="infall-particle"
              key={index}
              r={index % 5 === 0 ? 1.65 : 0.95}
              fill={index % 3 === 0 ? '#fff1fd' : '#cda7ff'}
              style={
                {
                  '--particle-angle': `${index * 137.5}deg`,
                  animationDelay: `${-index * 0.83}s`,
                  animationDuration: `${6 + (index % 5) * 0.68}s`,
                } as CSSProperties
              }
            />
          ))}
        </g>
        <image {...gravityImage('accretion', accretion)} y="-20" width="500" height="500" />
        <foreignObject {...FLOW_AREA}>
          <canvas
            ref={flowRef}
            className="accretion-gas"
            width={FLOW_AREA.width * 1.5}
            height={FLOW_AREA.height * 1.5}
          />
        </foreignObject>
        <g className="horizon-light">
          <use className="horizon-current" href={`#${glowId}-rim`} />
          <use className="horizon-current horizon-echo" href={`#${glowId}-rim`} />
        </g>
        <path
          className="accretion-flow"
          d="M78 230C80 201 131 229 144 185C181 90 319 90 356 185C369 229 420 201 422 230C418 268 82 268 78 230Z"
          stroke="#fff4ff"
          strokeWidth="1.1"
          strokeOpacity="0.45"
          strokeLinecap="round"
          pathLength="100"
          strokeDasharray=".2 1.7 2.4 13 .3 4 1.4 27"
        />
      </g>
      <path d="M250 55v12M250 393v12M55 230h12M433 230h12" stroke="#bc9ee4" strokeOpacity="0.36" />
    </svg>
  );
}
