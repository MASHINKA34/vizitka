import { type CSSProperties } from 'react';

export function BlackHole({ rotation = -22 }: { rotation?: number }) {
  return (
    <svg className="black-hole" viewBox="0 0 500 460" fill="none" aria-hidden="true">
      <defs>
        <radialGradient id="horizon-glow">
          <stop offset="0.43" stopColor="#09060f" stopOpacity="0" />
          <stop offset="0.55" stopColor="#b68af2" stopOpacity="0.26" />
          <stop offset="0.73" stopColor="#7737c0" stopOpacity="0.1" />
          <stop offset="1" stopColor="#7737c0" stopOpacity="0" />
        </radialGradient>
        <linearGradient
          id="accretion-light"
          x1="40"
          y1="160"
          x2="450"
          y2="290"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#9760e0" stopOpacity="0.15" />
          <stop offset="0.34" stopColor="#c8a3ff" />
          <stop offset="0.55" stopColor="#fff0ff" />
          <stop offset="0.8" stopColor="#b383f4" />
          <stop offset="1" stopColor="#9760e0" stopOpacity="0.15" />
        </linearGradient>
        <filter id="orbit-bloom" x="-50%" y="-100%" width="200%" height="300%">
          <feGaussianBlur stdDeviation="6" />
        </filter>
      </defs>
      <circle className="horizon-pulse" cx="250" cy="230" r="214" fill="url(#horizon-glow)" />
      <g className="accretion-system" transform={`rotate(${rotation} 250 230)`}>
        <ellipse cx="250" cy="230" rx="218" ry="60" stroke="#b782fa" strokeOpacity="0.25" />
        <ellipse
          cx="250"
          cy="230"
          rx="204"
          ry="46"
          stroke="url(#accretion-light)"
          strokeWidth="9"
          opacity="0.6"
          filter="url(#orbit-bloom)"
        />
        <ellipse
          cx="250"
          cy="230"
          rx="204"
          ry="46"
          stroke="url(#accretion-light)"
          strokeWidth="2"
        />
        <ellipse cx="250" cy="230" rx="184" ry="33" stroke="#b48ae9" strokeOpacity="0.55" />
        <ellipse
          className="accretion-flow"
          cx="250"
          cy="230"
          rx="198"
          ry="42"
          stroke="#edd8ff"
          strokeWidth="2"
          pathLength="100"
          strokeDasharray="12 38"
        />
        <g transform="translate(250 230)">
          {Array.from({ length: 18 }, (_, index) => (
            <circle
              className="infall-particle"
              key={index}
              r={index % 3 === 0 ? 2 : 1.2}
              fill={index % 3 === 0 ? '#f5e9ff' : '#c49aef'}
              style={
                {
                  '--particle-angle': `${index * 137.5}deg`,
                  animationDelay: `${-index * 0.47}s`,
                  animationDuration: `${5 + (index % 4) * 0.7}s`,
                } as CSSProperties
              }
            />
          ))}
        </g>
        <circle cx="250" cy="230" r="106" fill="#07060c" />
        <circle cx="250" cy="230" r="107" stroke="#cca8fa" strokeOpacity="0.5" strokeWidth="1.5" />
        <circle cx="250" cy="230" r="111" stroke="#9764d7" strokeOpacity="0.22" strokeWidth="2" />
        <path
          d="M46 230C85 298 415 298 454 230"
          stroke="url(#accretion-light)"
          strokeWidth="11"
          filter="url(#orbit-bloom)"
        />
        <path d="M46 230C85 298 415 298 454 230" stroke="url(#accretion-light)" strokeWidth="3" />
        <path d="M65 230C100 285 400 285 435 230" stroke="#e4caff" strokeOpacity="0.6" />
        <path
          d="M120 248C144 215 137 114 250 114C363 114 356 215 380 248"
          stroke="url(#accretion-light)"
          strokeWidth="2"
          opacity="0.85"
        />
      </g>
      <path d="M250 55v12M250 393v12M55 230h12M433 230h12" stroke="#a581ce" strokeOpacity="0.5" />
    </svg>
  );
}
