import React from 'react';
import { INK, Pt, Ramp, VK, W, r2, roundPoly } from './isoMath';
import { ActorModel, ActorTone } from '../types/course';

interface IsoBoxProps {
  x0: number;
  x1: number;
  y0: number;
  y1: number;
  z0: number;
  z1: number;
  ramp: Ramp;
  sw?: number;
  rad?: number;
}

export const IsoBox: React.FC<IsoBoxProps> = ({
  x0,
  x1,
  y0,
  y1,
  z0,
  z1,
  ramp,
  sw = 1.35,
  rad = 2,
}) => {
  const top: Pt[] = [W(x0, y0, z1), W(x0, y1, z1), W(x1, y1, z1), W(x1, y0, z1)];
  const front: Pt[] = [W(x1, y0, z1), W(x1, y1, z1), W(x1, y1, z0), W(x1, y0, z0)];
  const left: Pt[] = [W(x0, y0, z1), W(x1, y0, z1), W(x1, y0, z0), W(x0, y0, z0)];
  const outline: Pt[] = [
    W(x0, y0, z1),
    W(x0, y1, z1),
    W(x1, y1, z1),
    W(x1, y1, z0),
    W(x1, y0, z0),
    W(x0, y0, z0),
  ];

  return (
    <g>
      <path d={roundPoly(left, rad)} fill={ramp[2]} />
      <path d={roundPoly(front, rad)} fill={ramp[1]} />
      <path d={roundPoly(top, rad)} fill={ramp[0]} />
      <path
        d={roundPoly(outline, rad)}
        fill="none"
        stroke={INK}
        strokeWidth={sw}
        strokeLinejoin="round"
      />
    </g>
  );
};

interface IsoCylProps {
  x: number;
  y: number;
  rad: number;
  z0: number;
  z1: number;
  body: string;
  cap: string;
  sw?: number;
}

export const IsoCyl: React.FC<IsoCylProps> = ({
  x,
  y,
  rad,
  z0,
  z1,
  body,
  cap,
  sw = 1.35,
}) => {
  const w = VK * rad;
  const h = w / 2;
  const [cx, cy] = W(x, y, z0);
  const top = r2(cy - (z1 - z0));

  return (
    <g>
      <path
        d={`M${r2(cx - w)},${top} V${r2(cy)} A${r2(w)},${r2(h)} 0 0 0 ${r2(cx + w)},${r2(cy)} V${top} Z`}
        fill={body}
      />
      <path
        d={`M${r2(cx - w)},${top} V${r2(cy)} A${r2(w)},${r2(h)} 0 0 0 ${r2(cx + w)},${r2(cy)} V${top}`}
        fill="none"
        stroke={INK}
        strokeWidth={sw}
      />
      <ellipse
        cx={r2(cx)}
        cy={top}
        rx={r2(w)}
        ry={r2(h)}
        fill={cap}
        stroke={INK}
        strokeWidth={sw}
      />
    </g>
  );
};

interface IsoRoofProps {
  x0: number;
  x1: number;
  y0: number;
  y1: number;
  z0: number;
  zPeak: number;
  ramp: Ramp;
  sw?: number;
}

/** Pitched gable roof with ridge along the x-axis */
export const IsoRoof: React.FC<IsoRoofProps> = ({
  x0,
  x1,
  y0,
  y1,
  z0,
  zPeak,
  ramp,
  sw = 1.35,
}) => {
  const ym = (y0 + y1) / 2;
  const nearSlope: Pt[] = [W(x0, y0, z0), W(x1, y0, z0), W(x1, ym, zPeak), W(x0, ym, zPeak)];
  const farSlope: Pt[] = [W(x0, ym, zPeak), W(x1, ym, zPeak), W(x1, y1, z0), W(x0, y1, z0)];
  const gable: Pt[] = [W(x1, y0, z0), W(x1, ym, zPeak), W(x1, y1, z0)];

  return (
    <g>
      <path d={roundPoly(farSlope, 1.2)} fill={ramp[2]} stroke={INK} strokeWidth={sw} strokeLinejoin="round" />
      <path d={roundPoly(nearSlope, 1.2)} fill={ramp[0]} stroke={INK} strokeWidth={sw} strokeLinejoin="round" />
      <path d={roundPoly(gable, 1.2)} fill={ramp[1]} stroke={INK} strokeWidth={sw} strokeLinejoin="round" />
    </g>
  );
};

export const IsoShadow: React.FC<{ x: number; y: number; rx: number; opacity?: number }> = ({
  x,
  y,
  rx,
  opacity = 0.2,
}) => {
  const [cx, cy] = W(x, y, 0);
  return (
    <ellipse
      cx={r2(cx)}
      cy={r2(cy + 3)}
      rx={r2(rx)}
      ry={r2(rx * 0.5)}
      fill="var(--stage-shadow)"
      opacity={Math.min(1, opacity * 4.5)}
      filter="url(#iso-blur)"
    />
  );
};

/** Small isometric tire/wheel aligned with the y0 (-y) face */
export const IsoWheel: React.FC<{ x: number; y: number; z: number; r?: number }> = ({
  x,
  y,
  z,
  r = 5.2,
}) => {
  const [cx, cy] = W(x, y, z);
  return (
    <g transform={`translate(${cx} ${cy})`}>
      <ellipse
        cx={0}
        cy={0}
        rx={r * 0.72}
        ry={r}
        transform="rotate(-14)"
        fill="#2e3440"
        stroke={INK}
        strokeWidth={1.2}
      />
      <ellipse
        cx={0}
        cy={0}
        rx={r * 0.34}
        ry={r * 0.48}
        transform="rotate(-14)"
        fill="#d5dde5"
        stroke={INK}
        strokeWidth={0.8}
      />
    </g>
  );
};

/** 24x24 crisp vector icon paths used inside label pills & legend */
export const ACTOR_GLYPHS: Record<ActorModel | 'default', React.ReactNode> = {
  factory: (
    <>
      <path d="M3 21V12l5 3V12l5 3V7l8 5v9" />
      <path d="M3 21h18" />
    </>
  ),
  truck: (
    <>
      <path d="M2 16V7h11v9" />
      <path d="M13 10h4l4 4v2h-8" />
      <circle cx="6.5" cy="18" r="1.8" />
      <circle cx="17.5" cy="18" r="1.8" />
    </>
  ),
  client: (
    <>
      <path d="M3 11l9-7 9 7" />
      <path d="M5 10v10h14V10" />
      <path d="M10 20v-6h4v6" />
    </>
  ),
  panel: (
    <>
      <rect x="4" y="3" width="16" height="18" rx="2" />
      <path d="M8 8h8M8 12h8M8 16h4" />
    </>
  ),
  co2: (
    <>
      <path d="M12 2l8 4.5v11L12 22l-8-4.5v-11z" />
      <path d="M9 12h6" />
    </>
  ),
  steam: (
    <>
      <path d="M7 18c0-2.5 3-2.5 3-5s-3-2.5-3-5" />
      <path d="M13 19c0-2.5 3-2.5 3-5s-3-2.5-3-5" />
    </>
  ),
  powerplant: (
    <>
      <path d="M6 21c1.5-5 1.5-10 0-15h6c-1.5 5-1.5 10 0 15" />
      <path d="M14 21V11h6v10" />
    </>
  ),
  substation: (
    <>
      <rect x="4" y="10" width="16" height="10" rx="1" />
      <path d="M8 10V5M12 10V5M16 10V5" />
    </>
  ),
  pylon: (
    <>
      <path d="M12 2 5 22M12 2l7 20M6 15h12M8 9h8" />
    </>
  ),
  solar: (
    <>
      <path d="M4 16l4-9h12l-4 9z" />
      <path d="M12 16v5M8 21h8" />
    </>
  ),
  wind: (
    <>
      <path d="M12 10v12" />
      <path d="M12 10l-5-6M12 10l6 2M12 10l-2 6" />
      <circle cx="12" cy="10" r="1.5" />
    </>
  ),
  battery: (
    <>
      <rect x="4" y="6" width="16" height="13" rx="2" />
      <path d="M8 6V4M16 6V4M13 10l-2 3h3l-2 3" />
    </>
  ),
  furnace: (
    <>
      <path d="M4 21V8h16v13" />
      <path d="M9 21v-6a3 3 0 0 1 6 0v6" />
    </>
  ),
  motor: (
    <>
      <circle cx="11" cy="12" r="6" />
      <path d="M17 12h4M8 12h6" />
    </>
  ),
  plc: (
    <>
      <rect x="4" y="5" width="16" height="14" rx="1.5" />
      <path d="M7 9h4v4H7zM14 9h3M14 13h3" />
    </>
  ),
  robot: (
    <>
      <path d="M6 20h12M10 20l2-7 5-5-3-3" />
      <circle cx="12" cy="13" r="1.5" />
    </>
  ),
  conveyor: (
    <>
      <rect x="3" y="13" width="18" height="4" rx="2" />
      <path d="M7 13V9h4v4M14 13v-3h3v3" />
    </>
  ),
  evcharger: (
    <>
      <rect x="6" y="4" width="9" height="16" rx="1.5" />
      <path d="M15 9h3a2 2 0 0 1 2 2v5" />
      <path d="M11 8l-2 4h3l-2 4" />
    </>
  ),
  sensor: (
    <>
      <path d="M3 12h4l2-5 4 10 2-5h6" />
    </>
  ),
  acunit: (
    <>
      <path d="M12 3v18M4.2 7.5l15.6 9M19.8 7.5L4.2 16.5" />
    </>
  ),
  warehouse: (
    <>
      <path d="M3 9l9-5 9 5v11H3z" />
      <path d="M8 20v-6h8v6" />
    </>
  ),
  cargo: (
    <>
      <path d="M12 3 3 8v8l9 5 9-5V8z" />
      <path d="M3 8l9 5 9-5M12 13v8" />
    </>
  ),
  waste: (
    <>
      <path d="M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14" />
    </>
  ),
  document: (
    <>
      <path d="M6 3h8l4 4v14H6z" />
      <path d="M9 12h6M9 16h6" />
    </>
  ),
  customs: (
    <>
      <path d="M4 20h16M6 20V9h12v11M9 9V6a3 3 0 0 1 6 0v3" />
    </>
  ),
  default: <rect x="5" y="5" width="14" height="14" rx="2" />,
};

export const ActorPill: React.FC<{
  label: string;
  x: number;
  y: number;
  icon?: ActorModel | 'default';
  selected?: boolean;
}> = ({ label, x, y, icon = 'default', selected }) => {
  const w = r2(18 + label.length * 5.8 + 14);
  const x0 = r2(x - w / 2);
  const y0 = r2(y - 9.5);
  const fg = selected ? INK : 'var(--pill-ink)';

  return (
    <g className="pointer-events-none select-none">
      <rect
        x={r2(x0 + 1.4)}
        y={r2(y0 + 2)}
        width={w}
        height={19}
        rx={9.5}
        fill="var(--shadow-color)"
      />
      <rect
        x={x0}
        y={y0}
        width={w}
        height={19}
        rx={9.5}
        fill={selected ? '#f6cd82' : 'var(--pill-bg)'}
        stroke={selected ? INK : 'var(--ink)'}
        strokeWidth={1.25}
      />
      <g
        transform={`translate(${r2(x0 + 6.5)} ${r2(y0 + 3.8)}) scale(0.47)`}
        fill="none"
        stroke={fg}
        strokeWidth={2.3}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {ACTOR_GLYPHS[icon] || ACTOR_GLYPHS.default}
      </g>
      <text
        x={r2(x + 7.5)}
        y={r2(y0 + 12.8)}
        textAnchor="middle"
        fill={fg}
        style={{
          fontFamily: 'var(--font-mono)',
          fontSize: '9.5px',
          fontWeight: 700,
        }}
      >
        {label}
      </text>
    </g>
  );
};

const TONE_MAP: Record<ActorTone, { bg: string; fg: string }> = {
  green: { bg: '#e8f2d9', fg: INK },
  amber: { bg: '#fdf0cf', fg: INK },
  blue: { bg: '#e3edfa', fg: INK },
  violet: { bg: '#f2ecf9', fg: INK },
  rust: { bg: '#fbe2d2', fg: INK },
  slate: { bg: '#efece6', fg: INK },
  ink: { bg: '#2a2723', fg: '#f9f2e8' },
};

export const FloatingTag: React.FC<{
  label: string;
  x: number;
  y: number;
  tone?: ActorTone;
}> = ({ label, x, y, tone = 'slate' }) => {
  const palette = TONE_MAP[tone] || TONE_MAP.slate;
  const w = r2(16 + label.length * 6.1);
  return (
    <g className="pointer-events-none select-none">
      <rect
        x={r2(x - w / 2 + 1)}
        y={r2(y - 9)}
        width={w}
        height={19}
        rx={9.5}
        fill="var(--shadow-color)"
        opacity={0.25}
      />
      <rect
        x={r2(x - w / 2)}
        y={r2(y - 10)}
        width={w}
        height={19}
        rx={9.5}
        fill={palette.bg}
        stroke={tone === 'ink' ? 'var(--ink)' : INK}
        strokeWidth={1.1}
      />
      <text
        x={x}
        y={r2(y + 3)}
        textAnchor="middle"
        fill={palette.fg}
        style={{
          fontFamily: 'var(--font-mono)',
          fontSize: '9.5px',
          fontWeight: 700,
        }}
      >
        {label}
      </text>
    </g>
  );
};
