export type Pt = [number, number];
export type Ramp = [string, string, string]; // [top, front-right (+x), front-left (-y)]

export const INK = '#1d1b18';
export const VK = Math.SQRT2 * 14; // px per cell for cylindrical volumes

export const r2 = (v: number): number => Math.round(v * 100) / 100;

/**
 * 2:1 isometric projection matching the reference engine:
 * +x goes down-right, +y goes up-right, +z goes straight up.
 */
export function W(x: number, y: number, z = 0): Pt {
  return [r2(14 * (x + y)), r2(7 * (x - y) - z)];
}

/** Vertical face matrix along +y (facing down-right, perpendicular to +x) */
export function fx(x: number, y: number, z: number): string {
  const [a, b] = W(x, y, z);
  return `matrix(1 -0.5 0 1 ${a} ${b})`;
}

/** Vertical face matrix along +x (facing down-left, perpendicular to -y) */
export function fy(x: number, y: number, z: number): string {
  const [a, b] = W(x, y, z);
  return `matrix(1 0.5 0 1 ${a} ${b})`;
}

/** Horizontal top face matrix (+u along +x, +v along +y, 14px per cell) */
export function ftop(x: number, y: number, z: number): string {
  const [a, b] = W(x, y, z);
  return `matrix(1 0.5 1 -0.5 ${a} ${b})`;
}

/** Rounded polygon SVG path helper */
export function roundPoly(points: Pt[], rad = 2): string {
  const n = points.length;
  const cut = (from: Pt, to: Pt): Pt => {
    const dx = to[0] - from[0];
    const dy = to[1] - from[1];
    const len = Math.hypot(dx, dy) || 1;
    const k = Math.min(rad, len / 2) / len;
    return [from[0] + dx * k, from[1] + dy * k];
  };
  let d = '';
  for (let i = 0; i < n; i++) {
    const prev = points[(i - 1 + n) % n];
    const cur = points[i];
    const next = points[(i + 1) % n];
    const a = cut(cur, prev);
    const b = cut(cur, next);
    d += `${i ? 'L' : 'M'}${r2(a[0])},${r2(a[1])} Q${r2(cur[0])},${r2(cur[1])} ${r2(b[0])},${r2(b[1])} `;
  }
  return d + 'Z';
}

/** Standard architectural ramps */
export const RAMPS = {
  plaster: ['#f4eee5', '#e3d9cb', '#d2c6b5'] as Ramp,
  stone: ['#e9e3d8', '#cfc7b9', '#b8afa0'] as Ramp,
  darkSteel: ['#4a5160', '#3b4252', '#2e3440'] as Ramp,
  steel: ['#d5dde5', '#b9c5d1', '#9aa9b8'] as Ramp,
  amber: ['#fdf0cf', '#f6cd82', '#e2ae45'] as Ramp,
  copper: ['#f4c6a0', '#df9b6a', '#c37846'] as Ramp,
  blue: ['#e3edfa', '#cfe0f5', '#a9c5e6'] as Ramp,
  deepBlue: ['#4c6f9c', '#3b5980', '#2d4566'] as Ramp,
  green: ['#e8f2d9', '#cfe3b2', '#adc989'] as Ramp,
  rust: ['#fbe2d2', '#f3c1a5', '#de9b79'] as Ramp,
  terracotta: ['#e69d7e', '#cc7c5c', '#ad5e40'] as Ramp,
  violet: ['#f2ecf9', '#dfd3f2', '#c3b2e0'] as Ramp,
  glass: ['#d4e4eb', '#b6c9d1', '#99b0ba'] as Ramp,
};
