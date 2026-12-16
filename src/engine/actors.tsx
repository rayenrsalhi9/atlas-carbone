import React from 'react';
import { ActorModel, ActorState } from '../types/course';
import { INK, Pt, RAMPS, VK, W, ftop, fx, fy, r2, roundPoly } from './isoMath';
import { IsoBox, IsoCyl, IsoRoof, IsoShadow, IsoWheel } from './IsoPrimitives';

export interface ActorMeta {
  top: Pt;
  cx: number;
  cy: number;
  pillPos: Pt;
  bounds: [number, number, number, number];
}

export interface ActorSpec {
  meta: ActorMeta;
  render: (state?: ActorState) => React.ReactNode;
}

const F = (x: number, y: number, z: number) => W(x, y, z);

/**
 * Complete registry of 19 architectural isometric SVG actors.
 * Every actor uses 3-tone flat shading, #1d1b18 ink outlines, blurred ground shadow,
 * and face-projected mechanical/electrical details.
 */
export const ACTOR_REGISTRY: Record<ActorModel, (state?: ActorState) => ActorSpec> = {
  /* ------------------------------------------------------------------ 1. FACTORY */
  factory: (state = 'normal') => {
    const X0 = 0.2,
      X1 = 4.3,
      Y0 = 0.35,
      Y1 = 3.15,
      H = 30;
    const CX = 0.95,
      CY = 0.95;
    const win = state === 'off' ? '#d9d3c9' : '#f6d27a';
    const w = VK * 0.34;
    const ring48 = W(CX, CY, 48);
    const ring58 = W(CX, CY, 58);

    return {
      meta: {
        top: F(2.25, 1.75, 38),
        cx: (X0 + X1) / 2,
        cy: (Y0 + Y1) / 2,
        pillPos: [W(2.25, 1.75, 0)[0], r2(7 * (X1 - Y0) + 18)],
        bounds: [14 * (X0 + Y0) - 26, -86, 14 * (X1 + Y1) + 26, r2(7 * (X1 - Y0) + 38)],
      },
      render: () => (
        <g>
          <IsoShadow x={(X0 + X1) / 2} y={(Y0 + Y1) / 2} rx={48} />
          <IsoCyl x={CX} y={CY} rad={0.34} z0={0} z1={68} body="#e6ddd0" cap="#cfc7b9" />
          {[ring48, ring58].map(([cx, cy], idx) => (
            <path
              key={idx}
              d={`M${r2(cx - w)},${r2(cy)} A${r2(w)},${r2(w / 2)} 0 0 0 ${r2(cx + w)},${r2(cy)}`}
              fill="none"
              stroke={INK}
              strokeWidth={1.1}
            />
          ))}
          <IsoBox x0={X0} x1={X1} y0={Y0} y1={Y1} z0={0} z1={H} ramp={RAMPS.plaster} />
          {/* Roof skylights & HVAC duct */}
          <IsoBox x0={1.55} x1={3.15} y0={0.7} y1={1.25} z0={H} z1={H + 3.5} ramp={RAMPS.glass} sw={1.05} rad={0.8} />
          <IsoBox x0={1.55} x1={3.15} y0={1.55} y1={2.1} z0={H} z1={H + 3.5} ramp={RAMPS.glass} sw={1.05} rad={0.8} />
          <IsoBox x0={2.75} x1={3.35} y0={2.35} y1={2.9} z0={H} z1={H + 9} ramp={RAMPS.darkSteel} sw={1.15} rad={0.8} />
          {/* +x facade: windows + ventilation louver */}
          <g transform={fx(X1, Y0, H)}>
            {[0, 1, 2].map((i) => {
              const u = 4 + i * 11;
              return (
                <g key={i}>
                  <rect x={u} y={9} width={7} height={9} rx={1} fill={win} stroke={INK} strokeWidth={0.85} />
                  <path d={`M${u + 3.5},9 V18`} stroke={INK} strokeWidth={0.6} opacity={0.5} />
                </g>
              );
            })}
            <rect x={4} y={22} width={9} height={5} rx={1} fill="#d2c6b5" stroke={INK} strokeWidth={0.8} />
            <path d="M4,24.5 H13 M4,26.5 H13" stroke={INK} strokeWidth={0.6} opacity={0.45} />
          </g>
          {/* -y facade: frieze, 3 windows, sign, roller door */}
          <g transform={fy(X0, Y0, H)}>
            <rect x={0} y={0} width={57.4} height={4} fill="#d2c6b5" opacity={0.85} />
            {[0, 1, 2].map((i) => {
              const u = 5 + i * 11;
              return (
                <g key={i}>
                  <rect x={u} y={9} width={7} height={9} rx={1} fill={win} stroke={INK} strokeWidth={0.85} />
                  <path d={`M${u + 3.5},9 V18`} stroke={INK} strokeWidth={0.6} opacity={0.5} />
                </g>
              );
            })}
            <rect x={5} y={22.5} width={18} height={5} rx={1.2} fill="#e9e3d8" stroke={INK} strokeWidth={0.8} />
            <path d="M7,25 H14 M16,25 H21" stroke={INK} strokeWidth={1.1} opacity={0.55} />
            <rect x={43} y={12} width={12} height={18} rx={1} fill="#c9bfae" stroke={INK} strokeWidth={0.9} />
            {[1, 2, 3, 4, 5].map((i) => (
              <path key={i} d={`M43,${12 + i * 3} H55`} stroke={INK} strokeWidth={0.55} opacity={0.45} />
            ))}
          </g>
        </g>
      ),
    };
  },

  /* ------------------------------------------------------------------ 2. TRUCK */
  truck: (state = 'loaded') => {
    const isEv = state === 'ev' || state === 'regen';
    const isEmpty = state === 'empty';
    const cargoRamp = isEv ? RAMPS.green : isEmpty ? RAMPS.stone : RAMPS.blue;
    const cabRamp = isEv ? RAMPS.plaster : RAMPS.amber;

    return {
      meta: {
        top: F(1.9, 0.9, 22),
        cx: 1.9,
        cy: 0.9,
        pillPos: [W(1.9, 0.9, 0)[0], 42],
        bounds: [-18, -40, 88, 62],
      },
      render: () => (
        <g>
          <IsoShadow x={1.95} y={0.95} rx={36} />
          {/* Rear cargo box (or flatbed frame if empty) */}
          <IsoBox
            x0={0.1}
            x1={2.45}
            y0={0.25}
            y1={1.65}
            z0={4}
            z1={isEmpty ? 9 : 22}
            ramp={cargoRamp}
            sw={1.3}
            rad={1.6}
          />
          {/* Cargo ribs on -y side */}
          {!isEmpty && (
            <g transform={fy(0.1, 0.25, 22)}>
              {[5, 11, 17, 23, 29].map((u) => (
                <path key={u} d={`M${u},2 V16`} stroke={INK} strokeWidth={0.65} opacity={0.38} />
              ))}
              {isEv && (
                <path
                  d="M16,5 l-2.5,4 h3 l-2,4"
                  fill="none"
                  stroke="#2f5e36"
                  strokeWidth={1.6}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              )}
            </g>
          )}
          {/* Cab */}
          <IsoBox x0={2.55} x1={3.65} y0={0.32} y1={1.58} z0={4} z1={18} ramp={cabRamp} sw={1.3} rad={1.8} />
          {/* Cab front windshield (+x face) + headlights */}
          <g transform={fx(3.65, 0.32, 18)}>
            <rect x={2} y={2.5} width={13.5} height={6} rx={1} fill="#d4e4eb" stroke={INK} strokeWidth={0.85} />
            <rect x={2} y={10.5} width={3} height={2.2} rx={0.6} fill="#f6d27a" stroke={INK} strokeWidth={0.7} />
            <rect x={12.5} y={10.5} width={3} height={2.2} rx={0.6} fill="#f6d27a" stroke={INK} strokeWidth={0.7} />
          </g>
          {/* Side window (-y face) */}
          <g transform={fy(2.55, 0.32, 18)}>
            <rect x={3.5} y={2.5} width={8.5} height={5.5} rx={0.8} fill="#d4e4eb" stroke={INK} strokeWidth={0.8} />
            <rect x={2} y={10} width={11} height={2} rx={0.5} fill="#2e3440" opacity={0.22} />
          </g>
          {/* Exhaust stack for diesel trucks */}
          {!isEv && (
            <IsoCyl x={2.48} y={1.55} rad={0.09} z0={8} z1={24} body="#4a5160" cap="#2e3440" sw={1} />
          )}
          {/* 3 visible wheels along y0 face */}
          <IsoWheel x={0.7} y={0.22} z={4.2} r={4.6} />
          <IsoWheel x={1.85} y={0.22} z={4.2} r={4.6} />
          <IsoWheel x={3.1} y={0.28} z={4.2} r={4.6} />
        </g>
      ),
    };
  },

  /* ------------------------------------------------------------------ 3. CLIENT (House / End-User) */
  client: (state = 'normal') => {
    const win = state === 'off' ? '#c9c4ba' : '#f6d27a';
    return {
      meta: {
        top: F(1.5, 1.5, 34),
        cx: 1.5,
        cy: 1.5,
        pillPos: [W(1.5, 1.5, 0)[0], 34],
        bounds: [-18, -50, 84, 54],
      },
      render: () => (
        <g>
          <IsoShadow x={1.55} y={1.55} rx={34} />
          {/* Main building walls */}
          <IsoBox x0={0.3} x1={2.7} y0={0.4} y1={2.6} z0={0} z1={22} ramp={RAMPS.plaster} />
          {/* Pitched terracotta roof */}
          <IsoRoof x0={0.18} x1={2.82} y0={0.28} y1={2.72} z0={22} zPeak={35} ramp={RAMPS.terracotta} />
          {/* Roof solar strip when active */}
          {state === 'active' && (
            <g transform={ftop(0.6, 0.55, 29.5)}>
              <rect x={0} y={0} width={22} height={8} rx={1} fill="#3b5980" stroke={INK} strokeWidth={0.9} />
            </g>
          )}
          {/* Front door & windows on -y face */}
          <g transform={fy(0.3, 0.4, 22)}>
            <rect x={4} y={7} width={8} height={8} rx={1} fill={win} stroke={INK} strokeWidth={0.85} />
            <path d="M8,7 V15 M4,11 H12" stroke={INK} strokeWidth={0.6} opacity={0.55} />
            <rect x={16} y={9} width={8} height={13} rx={1} fill="#8c6244" stroke={INK} strokeWidth={0.9} />
            <circle cx={22} cy={16} r={0.8} fill="#f6cd82" />
          </g>
          {/* Side windows on +x face */}
          <g transform={fx(2.7, 0.4, 22)}>
            <rect x={5} y={7} width={8} height={8} rx={1} fill={win} stroke={INK} strokeWidth={0.85} />
            <rect x={17} y={7} width={8} height={8} rx={1} fill={win} stroke={INK} strokeWidth={0.85} />
          </g>
        </g>
      ),
    };
  },

  /* ------------------------------------------------------------------ 4. ELECTRICAL PANEL (Switchboard) */
  panel: (state = 'normal') => {
    const isTrip = state === 'trip' || state === 'alert';
    const isOff = state === 'off';
    const ledColor = isTrip ? '#dc2626' : isOff ? '#9ca3af' : '#16a34a';

    return {
      meta: {
        top: F(1.0, 1.5, 40),
        cx: 1.0,
        cy: 1.5,
        pillPos: [W(1.0, 1.5, 0)[0], 28],
        bounds: [-18, -54, 72, 48],
      },
      render: () => (
        <g>
          <IsoShadow x={1.0} y={1.5} rx={26} />
          {/* Steel cabinet */}
          <IsoBox x0={0.3} x1={1.7} y0={0.35} y1={2.65} z0={0} z1={38} ramp={RAMPS.steel} />
          {/* Top cable gland conduits */}
          <IsoCyl x={0.75} y={1.0} rad={0.14} z0={38} z1={43} body="#4a5160" cap="#2e3440" sw={1} />
          <IsoCyl x={0.75} y={1.9} rad={0.14} z0={38} z1={43} body="#4a5160" cap="#2e3440" sw={1} />
          {/* +x front face: breaker window, DIN rail, 5 MCB modules, status LEDs */}
          <g transform={fx(1.7, 0.35, 38)}>
            {/* Header strip */}
            <rect x={2.5} y={2.5} width={27} height={4.5} rx={0.8} fill="#2e3440" stroke={INK} strokeWidth={0.8} />
            {/* Lightning warning triangle */}
            <polygon points="6,3.4 4.2,6.2 7.8,6.2" fill="#f6cd82" />
            {/* Master status LED */}
            <circle
              cx={26}
              cy={4.8}
              r={1.6}
              fill={ledColor}
              stroke={INK}
              strokeWidth={0.6}
              className={isTrip ? 'iso-blink' : undefined}
            />
            {/* Recessed breaker bay */}
            <rect x={3} y={9.5} width={26} height={19} rx={1} fill="#e9e3d8" stroke={INK} strokeWidth={0.9} />
            {/* DIN rail */}
            <rect x={4} y={17.5} width={24} height={2.5} fill="#9aa9b8" />
            {/* 5 modular circuit breakers */}
            {[0, 1, 2, 3, 4].map((i) => {
              const bx = 5 + i * 4.7;
              const tripped = isTrip && i === 2;
              return (
                <g key={i}>
                  <rect
                    x={bx}
                    y={12}
                    width={3.8}
                    height={13.5}
                    rx={0.5}
                    fill="#fbf6ef"
                    stroke={INK}
                    strokeWidth={0.65}
                  />
                  {/* Toggle switch */}
                  <rect
                    x={bx + 0.7}
                    y={tripped ? 19.5 : 14.5}
                    width={2.4}
                    height={3}
                    rx={0.4}
                    fill={tripped ? '#dc2626' : isOff ? '#9ca3af' : '#3b5980'}
                    stroke={INK}
                    strokeWidth={0.5}
                  />
                  {/* Mini LED */}
                  <circle
                    cx={bx + 1.9}
                    cy={13.2}
                    r={0.65}
                    fill={tripped ? '#dc2626' : isOff ? '#9ca3af' : '#16a34a'}
                  />
                </g>
              );
            })}
            {/* Bottom louvers */}
            <path d="M5,32 H27 M5,34.5 H27" stroke={INK} strokeWidth={0.8} opacity={0.45} />
          </g>
          {/* -y side rotary isolator handle */}
          <g transform={fy(0.3, 0.35, 38)}>
            <rect x={6} y={10} width={7} height={7} rx={1} fill="#f6cd82" stroke={INK} strokeWidth={0.85} />
            <path d="M9.5,11.5 V15.5" stroke="#dc2626" strokeWidth={1.6} strokeLinecap="round" />
          </g>
        </g>
      ),
    };
  },

  /* ------------------------------------------------------------------ 5. CO2 TOKEN / CARBON METER */
  co2: (state = 'normal') => {
    const isAlert = state === 'alert' || state === 'hot';
    const bodyCol = isAlert ? '#de9b79' : '#b8afa0';
    const capCol = isAlert ? '#fbe2d2' : '#e9e3d8';
    const [cx, cy] = W(0.75, 0.75, 18);

    return {
      meta: {
        top: F(0.75, 0.75, 22),
        cx: 0.75,
        cy: 0.75,
        pillPos: [W(0.75, 0.75, 0)[0], 28],
        bounds: [-24, -36, 56, 48],
      },
      render: () => (
        <g>
          <IsoShadow x={0.75} y={0.75} rx={20} />
          {/* Two stacked carbon canister tokens */}
          <IsoCyl x={0.75} y={0.75} rad={0.52} z0={0} z1={10} body={bodyCol} cap={capCol} sw={1.25} />
          <IsoCyl x={0.75} y={0.75} rad={0.44} z0={10} z1={18} body="#3b4252" cap="#4a5160" sw={1.25} />
          {/* Crisp molecular CO2 badge on top cap */}
          <text
            x={cx}
            y={r2(cy + 2.5)}
            textAnchor="middle"
            fill="#f9f2e8"
            style={{
              fontFamily: 'var(--font-mono)',
              fontSize: '7.5px',
              fontWeight: 700,
            }}
          >
            CO₂
          </text>
          {/* Floating subtle molecule orbit dots */}
          <circle cx={r2(cx - 10)} cy={r2(cy - 12)} r={2.6} fill="#6f6961" stroke={INK} strokeWidth={0.9} />
          <circle cx={r2(cx + 10)} cy={r2(cy - 9)} r={2.2} fill="#d9d3c9" stroke={INK} strokeWidth={0.9} />
        </g>
      ),
    };
  },

  /* ------------------------------------------------------------------ 6. STEAM / EXHAUST PLUME */
  steam: (state = 'normal') => {
    const [bx, by] = W(0.5, 0.5, 14);
    const active = state !== 'off';
    return {
      meta: {
        top: F(0.5, 0.5, 42),
        cx: 0.5,
        cy: 0.5,
        pillPos: [W(0.5, 0.5, 0)[0], 24],
        bounds: [-22, -64, 50, 44],
      },
      render: () => (
        <g>
          <IsoCyl x={0.5} y={0.5} rad={0.28} z0={0} z1={14} body="#cfc7b9" cap="#4a5160" sw={1.2} />
          {active && (
            <g transform={`translate(${bx} ${by - 4})`}>
              <circle cx={-3} cy={0} r={5.5} fill="#e9e3d8" stroke={INK} strokeWidth={1} className="iso-steam-1" />
              <circle cx={3} cy={-4} r={6.5} fill="#f4eee5" stroke={INK} strokeWidth={1} className="iso-steam-2" />
              <circle cx={0} cy={-8} r={5} fill="#d9d3c9" stroke={INK} strokeWidth={1} className="iso-steam-3" />
            </g>
          )}
        </g>
      ),
    };
  },

  /* ------------------------------------------------------------------ 7. POWER PLANT */
  powerplant: (state = 'normal') => {
    const running = state !== 'off';
    const [tx, ty] = W(1.1, 2.0, 0);
    const [sx, sy] = W(1.1, 2.0, 56);

    return {
      meta: {
        top: F(2.5, 1.5, 42),
        cx: 2.1,
        cy: 1.6,
        pillPos: [W(2.1, 1.6, 0)[0], 45],
        bounds: [-22, -86, 118, 65],
      },
      render: () => (
        <g>
          <IsoShadow x={2.0} y={1.6} rx={54} />
          {/* Hyperbolic cooling tower */}
          <g transform={`translate(${tx} ${ty})`}>
            <path
              d="M -18 0 C -11 -18 -10 -38 -13 -54 L 13 -54 C 10 -38 11 -18 18 0 A 18 9 0 0 1 -18 0 Z"
              fill="#e9e3d8"
              stroke={INK}
              strokeWidth={1.35}
            />
            <path
              d="M 4 -54 C 2 -38 3 -18 8 0 L 18 0 C 11 -18 10 -38 13 -54 Z"
              fill="#cfc7b9"
              opacity={0.7}
            />
            <ellipse cx={0} cy={-54} rx={13} ry={6} fill="#3b4252" stroke={INK} strokeWidth={1.3} />
          </g>
          {running && (
            <g transform={`translate(${sx} ${sy - 4})`}>
              <circle cx={-3} cy={0} r={6.5} fill="#f4eee5" stroke={INK} strokeWidth={1} className="iso-steam-1" />
              <circle cx={4} cy={-4} r={7.5} fill="#fbf6ef" stroke={INK} strokeWidth={1} className="iso-steam-2" />
              <circle cx={-1} cy={-7} r={6} fill="#e9e3d8" stroke={INK} strokeWidth={1} className="iso-steam-3" />
            </g>
          )}
          {/* Turbine Hall */}
          <IsoBox x0={1.8} x1={4.2} y0={0.3} y1={2.3} z0={0} z1={24} ramp={RAMPS.stone} />
          <IsoBox x0={2.1} x1={3.9} y0={0.6} y1={2.0} z0={24} z1={28} ramp={RAMPS.darkSteel} sw={1.1} />
          {/* Lit turbine hall windows on -y face */}
          <g transform={fy(1.8, 0.3, 24)}>
            {[0, 1, 2].map((i) => (
              <rect
                key={i}
                x={4 + i * 9}
                y={7}
                width={6}
                height={10}
                rx={1}
                fill={running ? '#f6d27a' : '#b8afa0'}
                stroke={INK}
                strokeWidth={0.85}
              />
            ))}
          </g>
          {/* Exhaust smokestack */}
          <IsoCyl x={3.6} y={2.5} rad={0.28} z0={0} z1={62} body="#d2c6b5" cap="#4a5160" />
        </g>
      ),
    };
  },

  /* ------------------------------------------------------------------ 8. SUBSTATION / TRANSFORMER */
  substation: (state = 'normal') => {
    const active = state !== 'off';
    return {
      meta: {
        top: F(1.4, 1.3, 30),
        cx: 1.4,
        cy: 1.3,
        pillPos: [W(1.4, 1.3, 0)[0], 36],
        bounds: [-18, -46, 76, 56],
      },
      render: () => (
        <g>
          <IsoShadow x={1.4} y={1.3} rx={32} />
          {/* Concrete pad */}
          <IsoBox x0={0.1} x1={2.7} y0={0.1} y1={2.5} z0={0} z1={3.5} ramp={RAMPS.stone} sw={1.1} rad={1} />
          {/* Main transformer tank */}
          <IsoBox x0={0.45} x1={2.25} y0={0.55} y1={2.05} z0={3.5} z1={22} ramp={RAMPS.deepBlue} />
          {/* Cooling radiator fins on -y face */}
          <g transform={fy(0.45, 0.55, 22)}>
            {[0, 1, 2, 3, 4].map((i) => (
              <rect key={i} x={3 + i * 4.2} y={3} width={2.2} height={13} rx={0.4} fill="#9aa9b8" stroke={INK} strokeWidth={0.7} />
            ))}
          </g>
          {/* 3 HV ceramic bushings on top */}
          {[0.8, 1.35, 1.9].map((bx, i) => (
            <g key={i}>
              <IsoCyl x={bx} y={1.3} rad={0.14} z0={22} z1={31} body="#e9e3d8" cap="#df9b6a" sw={1.1} />
            </g>
          ))}
          {/* Status indicator */}
          <g transform={fx(2.25, 0.55, 22)}>
            <circle cx={10} cy={8} r={2} fill={active ? '#f6cd82' : '#9ca3af'} stroke={INK} strokeWidth={0.7} />
          </g>
        </g>
      ),
    };
  },

  /* ------------------------------------------------------------------ 9. PYLON (Transmission Tower) */
  pylon: (state = 'normal') => {
    const active = state !== 'off';
    const b1 = W(0.2, 0.2, 0);
    const b2 = W(1.4, 0.2, 0);
    const b3 = W(1.4, 1.4, 0);
    const b4 = W(0.2, 1.4, 0);
    const t1 = W(0.65, 0.65, 58);
    const t2 = W(0.95, 0.95, 58);
    const peak = W(0.8, 0.8, 68);
    const arm1L = W(0.1, 1.5, 42);
    const arm1R = W(1.5, 0.1, 42);
    const arm2L = W(0.25, 1.35, 54);
    const arm2R = W(1.35, 0.25, 54);

    return {
      meta: {
        top: F(0.8, 0.8, 56),
        cx: 0.8,
        cy: 0.8,
        pillPos: [W(0.8, 0.8, 0)[0], 27],
        bounds: [-22, -74, 68, 47],
      },
      render: () => (
        <g>
          <IsoShadow x={0.8} y={0.8} rx={22} />
          {/* 4 steel lattice legs */}
          <g stroke={INK} strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round">
            <line x1={b4[0]} y1={b4[1]} x2={t1[0]} y2={t1[1]} />
            <line x1={b1[0]} y1={b1[1]} x2={t1[0]} y2={t1[1]} />
            <line x1={b3[0]} y1={b3[1]} x2={t2[0]} y2={t2[1]} />
            <line x1={b2[0]} y1={b2[1]} x2={t2[0]} y2={t2[1]} />
            <line x1={t1[0]} y1={t1[1]} x2={peak[0]} y2={peak[1]} />
            <line x1={t2[0]} y1={t2[1]} x2={peak[0]} y2={peak[1]} />
            {/* Cross-bracing & arms */}
            <line x1={arm1L[0]} y1={arm1L[1]} x2={arm1R[0]} y2={arm1R[1]} strokeWidth={2.2} />
            <line x1={arm2L[0]} y1={arm2L[1]} x2={arm2R[0]} y2={arm2R[1]} strokeWidth={2} />
          </g>
          {/* Ceramic insulator drops */}
          {[arm1L, arm1R, arm2L, arm2R].map(([ax, ay], idx) => (
            <g key={idx}>
              <line x1={ax} y1={ay} x2={ax} y2={ay + 6} stroke="#3b5980" strokeWidth={2.2} />
              <circle cx={ax} cy={ay + 6.5} r={1.8} fill={active ? '#f6cd82' : '#cfc7b9'} stroke={INK} strokeWidth={0.8} />
            </g>
          ))}
        </g>
      ),
    };
  },

  /* ------------------------------------------------------------------ 10. SOLAR PV ARRAY */
  solar: (state = 'normal') => {
    const active = state !== 'off';
    const panelFill = active ? '#2d4566' : '#6f7885';
    const cellStroke = active ? '#89b4e8' : '#b8afa0';

    // Tilted panel quad
    const p0 = W(0.2, 0.2, 7);
    const p1 = W(2.8, 0.2, 7);
    const p2 = W(2.8, 2.1, 20);
    const p3 = W(0.2, 2.1, 20);

    return {
      meta: {
        top: F(1.5, 1.2, 18),
        cx: 1.5,
        cy: 1.15,
        pillPos: [W(1.5, 1.15, 0)[0], 36],
        bounds: [-18, -34, 88, 56],
      },
      render: () => (
        <g>
          <IsoShadow x={1.5} y={1.15} rx={36} />
          {/* Steel racking posts */}
          <IsoBox x0={0.5} x1={0.8} y0={1.6} y1={1.9} z0={0} z1={17} ramp={RAMPS.steel} sw={1.1} rad={0.6} />
          <IsoBox x0={2.2} x1={2.5} y0={1.6} y1={1.9} z0={0} z1={17} ramp={RAMPS.steel} sw={1.1} rad={0.6} />
          <IsoBox x0={0.5} x1={0.8} y0={0.3} y1={0.6} z0={0} z1={7} ramp={RAMPS.steel} sw={1.1} rad={0.6} />
          <IsoBox x0={2.2} x1={2.5} y0={0.3} y1={0.6} z0={0} z1={7} ramp={RAMPS.steel} sw={1.1} rad={0.6} />
          {/* Tilted PV module frame */}
          <path
            d={roundPoly([p0, p1, p2, p3], 1.5)}
            fill={panelFill}
            stroke={INK}
            strokeWidth={1.5}
          />
          {/* Solar cell grid lines */}
          {[0.25, 0.5, 0.75].map((t) => {
            const a = W(0.2 + 2.6 * t, 0.2, 7);
            const b = W(0.2 + 2.6 * t, 2.1, 20);
            return <line key={`c${t}`} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={cellStroke} strokeWidth={0.75} opacity={0.7} />;
          })}
          {[0.33, 0.66].map((t) => {
            const a = W(0.2, 0.2 + 1.9 * t, 7 + 13 * t);
            const b = W(2.8, 0.2 + 1.9 * t, 7 + 13 * t);
            return <line key={`r${t}`} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={cellStroke} strokeWidth={0.75} opacity={0.7} />;
          })}
        </g>
      ),
    };
  },

  /* ------------------------------------------------------------------ 11. WIND TURBINE */
  wind: (state = 'normal') => {
    const spinning = state !== 'off';
    const [hx, hy] = W(1.15, 0.85, 58);

    return {
      meta: {
        top: F(1.0, 1.0, 56),
        cx: 1.0,
        cy: 1.0,
        pillPos: [W(1.0, 1.0, 0)[0], 28],
        bounds: [-24, -84, 72, 48],
      },
      render: () => (
        <g>
          <IsoShadow x={1.0} y={1.0} rx={22} />
          {/* Concrete foundation pad */}
          <IsoCyl x={1.0} y={1.0} rad={0.55} z0={0} z1={4} body="#cfc7b9" cap="#e9e3d8" sw={1.2} />
          {/* Tapered tubular tower */}
          <IsoCyl x={1.0} y={1.0} rad={0.22} z0={4} z1={56} body="#f4eee5" cap="#d2c6b5" sw={1.3} />
          {/* Nacelle */}
          <IsoBox x0={0.7} x1={1.25} y0={0.7} y1={1.35} z0={54} z1={62} ramp={RAMPS.plaster} sw={1.25} rad={2} />
          {/* Spinning 3-blade rotor */}
          <g transform={`translate(${hx} ${hy})`}>
            <g className={spinning ? 'iso-spin' : undefined}>
              {[0, 120, 240].map((deg) => (
                <g key={deg} transform={`rotate(${deg})`}>
                  <path
                    d="M -1.4 0 L -2.6 -22 L 0.2 -25 L 2.1 -16 L 1.2 0 Z"
                    fill="#fbf6ef"
                    stroke={INK}
                    strokeWidth={1.15}
                    strokeLinejoin="round"
                  />
                </g>
              ))}
            </g>
            <circle cx={0} cy={0} r={3.8} fill="#f6cd82" stroke={INK} strokeWidth={1.2} />
          </g>
        </g>
      ),
    };
  },

  /* ------------------------------------------------------------------ 12. BATTERY STORAGE (BESS) */
  battery: (state = 'normal') => {
    const isRegen = state === 'regen' || state === 'active';
    const isEmpty = state === 'empty' || state === 'off';
    const bars = isEmpty ? 1 : isRegen ? 4 : 3;

    return {
      meta: {
        top: F(1.4, 1.1, 24),
        cx: 1.4,
        cy: 1.1,
        pillPos: [W(1.4, 1.1, 0)[0], 35],
        bounds: [-18, -40, 82, 55],
      },
      render: () => (
        <g>
          <IsoShadow x={1.45} y={1.15} rx={36} />
          {/* Container enclosure */}
          <IsoBox x0={0.2} x1={2.7} y0={0.3} y1={2.0} z0={0} z1={22} ramp={RAMPS.green} />
          {/* Top HV bus terminals */}
          <IsoCyl x={0.8} y={1.15} rad={0.14} z0={22} z1={26} body="#cc7c5c" cap="#e69d7e" sw={1} />
          <IsoCyl x={2.0} y={1.15} rad={0.14} z0={22} z1={26} body="#3b4252" cap="#4a5160" sw={1} />
          {/* -y face: charge level bar meter + cell modules */}
          <g transform={fy(0.2, 0.3, 22)}>
            <rect x={4} y={4} width={27} height={14} rx={1.2} fill="#2e3440" stroke={INK} strokeWidth={0.9} />
            {[0, 1, 2, 3].map((i) => (
              <rect
                key={i}
                x={6.5 + i * 5.8}
                y={6.5}
                width={4.2}
                height={9}
                rx={0.6}
                fill={i < bars ? (isRegen ? '#86efac' : '#cfe3b2') : '#4a5160'}
                stroke={INK}
                strokeWidth={0.6}
              />
            ))}
          </g>
          {/* +x cooling fan grille */}
          <g transform={fx(2.7, 0.3, 22)}>
            <circle cx={12} cy={11} r={6.5} fill="#d2c6b5" stroke={INK} strokeWidth={0.9} />
            <circle cx={12} cy={11} r={2} fill="#3b4252" />
          </g>
        </g>
      ),
    };
  },

  /* ------------------------------------------------------------------ 13. INDUSTRIAL FURNACE / BOILER */
  furnace: (state = 'hot') => {
    const hot = state !== 'cold' && state !== 'off';
    return {
      meta: {
        top: F(1.2, 1.2, 26),
        cx: 1.2,
        cy: 1.2,
        pillPos: [W(1.2, 1.2, 0)[0], 32],
        bounds: [-18, -48, 74, 52],
      },
      render: () => (
        <g>
          <IsoShadow x={1.2} y={1.2} rx={30} />
          <IsoBox x0={0.2} x1={2.2} y0={0.2} y1={2.2} z0={0} z1={24} ramp={RAMPS.rust} />
          {/* Exhaust flue pipe */}
          <IsoCyl x={1.7} y={1.7} rad={0.26} z0={24} z1={42} body="#4a5160" cap="#2e3440" />
          {/* Arched firebox opening on -y face */}
          <g transform={fy(0.2, 0.2, 24)}>
            <path
              d="M 7 24 V 13 A 6.5 6.5 0 0 1 20 13 V 24 Z"
              fill={hot ? '#f6cd82' : '#4a5160'}
              stroke={INK}
              strokeWidth={1.1}
            />
            {hot && (
              <path
                d="M 10 24 C 10 18 13.5 14 13.5 14 C 13.5 14 17 18 17 24 Z"
                fill="#ea580c"
                className="iso-pulse"
              />
            )}
          </g>
          {/* Pressure gauge on +x face */}
          <g transform={fx(2.2, 0.2, 24)}>
            <circle cx={14} cy={9} r={4.5} fill="#fbf6ef" stroke={INK} strokeWidth={0.9} />
            <line x1={14} y1={9} x2={16.5} y2={6.8} stroke="#dc2626" strokeWidth={1.1} strokeLinecap="round" />
          </g>
        </g>
      ),
    };
  },

  /* ------------------------------------------------------------------ 14. ELECTRIC MOTOR (BLDC / Induction) */
  motor: (state = 'active') => {
    const running = state !== 'off';
    const [sx, sy] = W(2.4, 1.0, 11);

    return {
      meta: {
        top: F(1.2, 1.0, 24),
        cx: 1.2,
        cy: 1.0,
        pillPos: [W(1.2, 1.0, 0)[0], 31],
        bounds: [-18, -34, 74, 51],
      },
      render: () => (
        <g>
          <IsoShadow x={1.25} y={1.0} rx={30} />
          {/* Mounting base feet */}
          <IsoBox x0={0.3} x1={2.1} y0={0.3} y1={1.7} z0={0} z1={3.5} ramp={RAMPS.darkSteel} sw={1.1} rad={0.8} />
          {/* Stator body */}
          <IsoBox x0={0.35} x1={2.05} y0={0.4} y1={1.6} z0={3.5} z1={19} ramp={RAMPS.blue} sw={1.3} rad={2.4} />
          {/* Top terminal junction box */}
          <IsoBox x0={0.85} x1={1.55} y0={0.65} y1={1.35} z0={19} z1={24} ramp={RAMPS.amber} sw={1.1} rad={0.8} />
          {/* Cooling fins on -y face */}
          <g transform={fy(0.35, 0.4, 19)}>
            {[3, 6, 9, 12].map((u) => (
              <path key={u} d={`M3,${u} H21`} stroke={INK} strokeWidth={0.7} opacity={0.5} />
            ))}
          </g>
          {/* Output shaft & spinning coupling on +x face */}
          <g transform={`translate(${sx} ${sy})`}>
            <ellipse cx={0} cy={0} rx={5} ry={7} fill="#9aa9b8" stroke={INK} strokeWidth={1.2} />
            <line x1={0} y1={0} x2={12} y2={6} stroke="#4a5160" strokeWidth={4.5} strokeLinecap="round" />
            <g transform="translate(12 6)">
              <g className={running ? 'iso-spin-fast' : undefined}>
                <circle cx={0} cy={0} r={4.2} fill="#f6cd82" stroke={INK} strokeWidth={1} />
                <path d="M -3 0 H 3 M 0 -3 V 3" stroke={INK} strokeWidth={1.1} />
              </g>
            </g>
          </g>
        </g>
      ),
    };
  },

  /* ------------------------------------------------------------------ 15. PLC / ECU CONTROLLER */
  plc: (state = 'active') => {
    const ok = state !== 'trip' && state !== 'off';
    const isTrip = state === 'trip' || state === 'alert';

    return {
      meta: {
        top: F(1.0, 1.2, 28),
        cx: 1.0,
        cy: 1.2,
        pillPos: [W(1.0, 1.2, 0)[0], 28],
        bounds: [-18, -40, 68, 48],
      },
      render: () => (
        <g>
          <IsoShadow x={1.0} y={1.2} rx={26} />
          <IsoBox x0={0.25} x1={1.75} y0={0.3} y1={2.1} z0={0} z1={26} ramp={RAMPS.violet} />
          {/* +x face: OLED display + I/O terminals */}
          <g transform={fx(1.75, 0.3, 26)}>
            <rect x={3} y={3} width={19} height={9} rx={1} fill="#2e3440" stroke={INK} strokeWidth={0.85} />
            {/* Crisp waveform / bar on OLED */}
            <path
              d="M 5 8.5 L 8 6 L 11 9.5 L 14 5.5 L 17 8.5 L 20 7"
              fill="none"
              stroke={isTrip ? '#f87171' : '#86efac'}
              strokeWidth={1.2}
              strokeLinecap="round"
            />
            {/* Status LEDs */}
            {[0, 1, 2].map((i) => (
              <circle
                key={i}
                cx={6 + i * 5}
                cy={15.5}
                r={1.3}
                fill={isTrip ? '#dc2626' : ok ? '#16a34a' : '#9ca3af'}
                stroke={INK}
                strokeWidth={0.5}
                className={ok && i === 1 ? 'iso-blink' : undefined}
              />
            ))}
            {/* I/O screw terminal row */}
            <rect x={3} y={19} width={19} height={4.5} rx={0.6} fill="#cfe3b2" stroke={INK} strokeWidth={0.75} />
          </g>
        </g>
      ),
    };
  },

  /* ------------------------------------------------------------------ 16. ROBOTIC ARM */
  robot: (state = 'active') => {
    const active = state !== 'off';
    const [jx, jy] = W(1.1, 1.1, 12);

    return {
      meta: {
        top: F(1.1, 1.1, 46),
        cx: 1.1,
        cy: 1.1,
        pillPos: [W(1.1, 1.1, 0)[0], 30],
        bounds: [-20, -64, 68, 50],
      },
      render: () => (
        <g>
          <IsoShadow x={1.1} y={1.1} rx={26} />
          {/* Heavy bolted pedestal */}
          <IsoCyl x={1.1} y={1.1} rad={0.62} z0={0} z1={6} body="#3b4252" cap="#4a5160" sw={1.3} />
          <IsoCyl x={1.1} y={1.1} rad={0.4} z0={6} z1={14} body="#e2ae45" cap="#f6cd82" sw={1.25} />
          {/* Articulated arm linkages */}
          <g transform={`translate(${jx} ${jy})`}>
            {/* Lower boom */}
            <path
              d="M -4 0 L -14 -20 L -7 -23 L 4 -3 Z"
              fill="#f6cd82"
              stroke={INK}
              strokeWidth={1.3}
              strokeLinejoin="round"
            />
            {/* Elbow joint */}
            <circle cx={-10.5} cy={-21.5} r={4.5} fill="#3b4252" stroke={INK} strokeWidth={1.2} />
            {/* Forearm */}
            <path
              d="M -10 -24 L 12 -32 L 14 -26 L -8 -19 Z"
              fill="#fdf0cf"
              stroke={INK}
              strokeWidth={1.3}
              strokeLinejoin="round"
            />
            {/* Wrist & 2-jaw gripper */}
            <circle cx={13} cy={-29} r={3.2} fill="#3b4252" stroke={INK} strokeWidth={1.1} />
            <path
              d="M 15 -31 L 21 -33 L 22 -30 M 15 -27 L 20 -24 L 22 -26"
              fill="none"
              stroke={INK}
              strokeWidth={1.5}
              strokeLinecap="round"
            />
            {/* Carried workpiece if active */}
            {active && (
              <rect x={19} y={-30} width={5} height={5} rx={0.8} fill="#cfe0f5" stroke={INK} strokeWidth={0.9} />
            )}
          </g>
        </g>
      ),
    };
  },

  /* ------------------------------------------------------------------ 17. CONVEYOR BELT */
  conveyor: (state = 'active') => {
    const moving = state !== 'off';
    const [lx, ly] = W(0.3, 0.85, 11);
    const [rx, ry] = W(3.1, 0.85, 11);

    return {
      meta: {
        top: F(1.7, 0.85, 18),
        cx: 1.7,
        cy: 0.85,
        pillPos: [W(1.7, 0.85, 0)[0], 39],
        bounds: [-18, -28, 92, 59],
      },
      render: () => (
        <g>
          <IsoShadow x={1.7} y={0.85} rx={38} />
          {/* Support legs */}
          <IsoBox x0={0.3} x1={0.6} y0={0.35} y1={1.35} z0={0} z1={8} ramp={RAMPS.steel} sw={1.05} rad={0.6} />
          <IsoBox x0={2.8} x1={3.1} y0={0.35} y1={1.35} z0={0} z1={8} ramp={RAMPS.steel} sw={1.05} rad={0.6} />
          {/* Belt bed */}
          <IsoBox x0={0.15} x1={3.25} y0={0.3} y1={1.4} z0={8} z1={12} ramp={RAMPS.darkSteel} sw={1.25} rad={1.2} />
          {/* Moving belt slats line */}
          <line
            x1={lx}
            y1={ly}
            x2={rx}
            y2={ry}
            stroke="#f6cd82"
            strokeWidth={1.8}
            className={moving ? 'iso-conveyor' : undefined}
          />
          {/* Workpiece boxes riding on belt */}
          <IsoBox x0={0.8} x1={1.3} y0={0.55} y1={1.15} z0={12} z1={18} ramp={RAMPS.amber} sw={1.05} rad={0.8} />
          <IsoBox x0={2.0} x1={2.5} y0={0.55} y1={1.15} z0={12} z1={18} ramp={RAMPS.blue} sw={1.05} rad={0.8} />
        </g>
      ),
    };
  },

  /* ------------------------------------------------------------------ 18. EV CHARGER */
  evcharger: (state = 'active') => {
    const charging = state !== 'off';
    const [cx, cy] = W(1.15, 0.45, 18);

    return {
      meta: {
        top: F(0.8, 0.8, 34),
        cx: 0.8,
        cy: 0.8,
        pillPos: [W(0.8, 0.8, 0)[0], 24],
        bounds: [-18, -44, 60, 44],
      },
      render: () => (
        <g>
          <IsoShadow x={0.8} y={0.8} rx={20} />
          <IsoBox x0={0.4} x1={1.2} y0={0.4} y1={1.2} z0={0} z1={32} ramp={RAMPS.plaster} sw={1.3} rad={2} />
          {/* Top green status cap */}
          <IsoBox x0={0.4} x1={1.2} y0={0.4} y1={1.2} z0={30} z1={34} ramp={RAMPS.green} sw={1.1} rad={1.4} />
          {/* Screen on +x face */}
          <g transform={fx(1.2, 0.4, 30)}>
            <rect x={2} y={4} width={7} height={8} rx={0.8} fill="#2e3440" stroke={INK} strokeWidth={0.7} />
            <path
              d="M 5.8 5.5 L 4.3 8 H 6.5 L 5 10.5"
              fill="none"
              stroke={charging ? '#86efac' : '#9ca3af'}
              strokeWidth={1.1}
              strokeLinecap="round"
            />
          </g>
          {/* Coiled charging cable */}
          <path
            d={`M ${cx} ${cy} C ${cx + 9} ${cy + 4}, ${cx + 9} ${cy + 14}, ${cx + 2} ${cy + 16}`}
            fill="none"
            stroke={INK}
            strokeWidth={2}
            strokeLinecap="round"
          />
        </g>
      ),
    };
  },

  /* ------------------------------------------------------------------ 19. SENSOR / OSCILLOSCOPE */
  sensor: (state = 'active') => {
    const ok = state !== 'alert' && state !== 'off';
    return {
      meta: {
        top: F(0.9, 0.9, 24),
        cx: 0.9,
        cy: 0.9,
        pillPos: [W(0.9, 0.9, 0)[0], 27],
        bounds: [-18, -36, 62, 47],
      },
      render: () => (
        <g>
          <IsoShadow x={0.9} y={0.9} rx={22} />
          <IsoBox x0={0.25} x1={1.55} y0={0.3} y1={1.5} z0={0} z1={20} ramp={RAMPS.stone} />
          {/* Screen on -y face */}
          <g transform={fy(0.25, 0.3, 20)}>
            <rect x={2.5} y={3} width={13} height={9} rx={1} fill="#1d1b18" stroke={INK} strokeWidth={0.8} />
            <path
              d="M 4 8 Q 6.5 4, 9 8 T 14 8"
              fill="none"
              stroke={ok ? '#f6cd82' : '#f87171'}
              strokeWidth={1.3}
              strokeLinecap="round"
            />
            <circle cx={4.5} cy={15} r={1.4} fill="#df9b6a" stroke={INK} strokeWidth={0.6} />
            <circle cx={9.5} cy={15} r={1.4} fill="#9aa9b8" stroke={INK} strokeWidth={0.6} />
          </g>
          {/* Sensor antenna / probe mast */}
          <IsoCyl x={1.25} y={1.2} rad={0.08} z0={20} z1={30} body="#4a5160" cap="#f6cd82" sw={1} />
        </g>
      ),
    };
  },

  /* ------------------------------------------------------------------ 20. AC UNIT / REFRIGERANT LEAK */
  acunit: (state = 'normal') => {
    const leaking = state === 'alert' || state === 'normal';
    const [fxPt, fyPt] = W(1.85, 0.9, 13);
    const [lx, ly] = W(1.2, 0.15, 22);

    return {
      meta: {
        top: F(1.1, 0.9, 26),
        cx: 1.1,
        cy: 0.9,
        pillPos: [W(1.1, 0.9, 0)[0], 29],
        bounds: [-18, -40, 70, 49],
      },
      render: () => (
        <g>
          <IsoShadow x={1.1} y={0.9} rx={26} />
          {/* Condenser housing */}
          <IsoBox x0={0.35} x1={1.85} y0={0.3} y1={1.5} z0={0} z1={24} ramp={RAMPS.plaster} />
          {/* Top grille */}
          <IsoBox x0={0.55} x1={1.65} y0={0.5} y1={1.3} z0={24} z1={26} ramp={RAMPS.darkSteel} sw={1} rad={0.6} />
          {/* Spinning condenser fan on +x face */}
          <g transform={`translate(${fxPt} ${fyPt})`}>
            <circle cx={0} cy={0} r={7.5} fill="#2e3440" stroke={INK} strokeWidth={1} />
            <g className={state !== 'off' ? 'iso-spin' : undefined}>
              <path d="M -5 0 H 5 M 0 -5 V 5" stroke="#d5dde5" strokeWidth={1.8} strokeLinecap="round" />
            </g>
          </g>
          {/* Louvers & refrigerant pipe on -y face */}
          <g transform={fy(0.35, 0.3, 24)}>
            {[4, 8, 12, 16].map((u) => (
              <path key={u} d={`M3,${u} H18`} stroke={INK} strokeWidth={0.75} opacity={0.45} />
            ))}
          </g>
          {/* Fugitive refrigerant leak puffs */}
          {leaking && (
            <g transform={`translate(${lx} ${ly})`}>
              <circle cx={-3} cy={-2} r={4} fill="#dfd3f2" stroke={INK} strokeWidth={0.9} className="iso-steam-1" />
              <circle cx={4} cy={-5} r={4.8} fill="#f2ecf9" stroke={INK} strokeWidth={0.9} className="iso-steam-2" />
            </g>
          )}
        </g>
      ),
    };
  },

  /* ------------------------------------------------------------------ 21. SUPPLIER WAREHOUSE */
  warehouse: (state = 'normal') => {
    const active = state !== 'off';
    return {
      meta: {
        top: F(1.8, 1.4, 34),
        cx: 1.8,
        cy: 1.4,
        pillPos: [W(1.8, 1.4, 0)[0], 41],
        bounds: [-18, -52, 94, 61],
      },
      render: () => (
        <g>
          <IsoShadow x={1.8} y={1.4} rx={42} />
          {/* Loading dock platform */}
          <IsoBox x0={0.1} x1={3.4} y0={0.15} y1={2.6} z0={0} z1={4} ramp={RAMPS.stone} sw={1.1} rad={1} />
          {/* Main warehouse volume */}
          <IsoBox x0={0.3} x1={3.2} y0={0.45} y1={2.45} z0={4} z1={26} ramp={RAMPS.blue} />
          {/* Low pitched roof */}
          <IsoRoof x0={0.22} x1={3.28} y0={0.38} y1={2.52} z0={26} zPeak={35} ramp={RAMPS.steel} />
          {/* Loading bay shutters on -y face */}
          <g transform={fy(0.3, 0.45, 26)}>
            {[4, 21].map((u, i) => (
              <g key={i}>
                <rect x={u} y={8} width={12} height={14} rx={1} fill="#e9e3d8" stroke={INK} strokeWidth={0.9} />
                {[11, 14, 17, 20].map((y) => (
                  <path key={y} d={`M${u},${y} H${u + 12}`} stroke={INK} strokeWidth={0.6} opacity={0.45} />
                ))}
              </g>
            ))}
            <rect
              x={35}
              y={5}
              width={4}
              height={4}
              rx={0.5}
              fill={active ? '#f6cd82' : '#9ca3af'}
              stroke={INK}
              strokeWidth={0.7}
            />
          </g>
        </g>
      ),
    };
  },

  /* ------------------------------------------------------------------ 22. PALLETIZED CARGO / PRODUCT */
  cargo: () => {
    return {
      meta: {
        top: F(1.0, 1.0, 22),
        cx: 1.0,
        cy: 1.0,
        pillPos: [W(1.0, 1.0, 0)[0], 29],
        bounds: [-18, -34, 62, 49],
      },
      render: () => (
        <g>
          <IsoShadow x={1.0} y={1.0} rx={22} />
          {/* Wooden pallet */}
          <IsoBox x0={0.2} x1={1.8} y0={0.2} y1={1.8} z0={0} z1={3.5} ramp={RAMPS.amber} sw={1.1} rad={0.6} />
          {/* Stacked shipping cartons */}
          <IsoBox x0={0.3} x1={1.7} y0={0.3} y1={1.7} z0={3.5} z1={14} ramp={RAMPS.copper} sw={1.2} rad={1} />
          <IsoBox x0={0.45} x1={1.55} y0={0.45} y1={1.55} z0={14} z1={22} ramp={RAMPS.plaster} sw={1.2} rad={1} />
          {/* Packing tape lines */}
          <g transform={fy(0.3, 0.3, 14)}>
            <rect x={7} y={1} width={4} height={9} fill="#f6cd82" opacity={0.75} />
          </g>
        </g>
      ),
    };
  },

  /* ------------------------------------------------------------------ 23. WASTE BIN / END OF LIFE */
  waste: () => {
    return {
      meta: {
        top: F(1.1, 0.9, 20),
        cx: 1.1,
        cy: 0.9,
        pillPos: [W(1.1, 0.9, 0)[0], 31],
        bounds: [-18, -32, 66, 51],
      },
      render: () => (
        <g>
          <IsoShadow x={1.1} y={0.9} rx={24} />
          {/* Industrial skip bin */}
          <IsoBox x0={0.25} x1={1.95} y0={0.25} y1={1.55} z0={0} z1={16} ramp={RAMPS.stone} />
          {/* Lid */}
          <IsoBox x0={0.2} x1={2.0} y0={0.2} y1={1.6} z0={16} z1={19.5} ramp={RAMPS.darkSteel} sw={1.15} rad={1} />
          {/* Structural ribs on -y face */}
          <g transform={fy(0.25, 0.25, 16)}>
            {[5, 11, 17].map((u) => (
              <path key={u} d={`M${u},2 V14`} stroke={INK} strokeWidth={0.9} opacity={0.45} />
            ))}
          </g>
        </g>
      ),
    };
  },

  /* ------------------------------------------------------------------ 24. CONTRACT / JUSTIFICATIF DOCUMENT */
  document: (state = 'normal') => {
    const isGreen = state === 'active' || state === 'regen';
    return {
      meta: {
        top: F(1.0, 1.0, 20),
        cx: 1.0,
        cy: 1.0,
        pillPos: [W(1.0, 1.0, 0)[0], 28],
        bounds: [-18, -32, 64, 48],
      },
      render: () => (
        <g>
          <IsoShadow x={1.0} y={1.0} rx={22} />
          {/* Stacked binder / dossier */}
          <IsoBox
            x0={0.25}
            x1={1.75}
            y0={0.3}
            y1={1.7}
            z0={0}
            z1={9}
            ramp={isGreen ? RAMPS.green : RAMPS.violet}
            sw={1.2}
          />
          <IsoBox x0={0.32} x1={1.68} y0={0.36} y1={1.64} z0={9} z1={16} ramp={RAMPS.plaster} sw={1.2} />
          {/* Printed lines + seal on top face */}
          <g transform={ftop(0.45, 0.5, 16.5)}>
            <path d="M2,2 H13 M2,5.5 H11 M2,9 H9" stroke={INK} strokeWidth={1.1} opacity={0.6} />
            <circle
              cx={12}
              cy={11}
              r={2.8}
              fill={isGreen ? '#cfe3b2' : '#f6cd82'}
              stroke={INK}
              strokeWidth={0.9}
            />
          </g>
        </g>
      ),
    };
  },

  /* ------------------------------------------------------------------ 25. EU CUSTOMS BORDER (MACF) */
  customs: () => {
    const [bx0, by0] = W(0.4, 2.2, 10);
    const [bx1, by1] = W(0.4, 0.1, 16);

    return {
      meta: {
        top: F(1.4, 1.2, 34),
        cx: 1.3,
        cy: 1.2,
        pillPos: [W(1.3, 1.2, 0)[0], 31],
        bounds: [-20, -48, 80, 51],
      },
      render: () => (
        <g>
          <IsoShadow x={1.3} y={1.2} rx={30} />
          {/* Customs booth */}
          <IsoBox x0={0.6} x1={2.1} y0={0.6} y1={2.0} z0={0} z1={28} ramp={RAMPS.blue} />
          {/* Roof overhang */}
          <IsoBox x0={0.45} x1={2.25} y0={0.45} y1={2.15} z0={28} z1={32} ramp={RAMPS.deepBlue} sw={1.2} rad={1} />
          {/* Booth glass window */}
          <g transform={fy(0.6, 0.6, 28)}>
            <rect x={3} y={5} width={15} height={10} rx={1} fill="#d4e4eb" stroke={INK} strokeWidth={0.9} />
            <rect x={6} y={18} width={9} height={3} rx={0.6} fill="#f6cd82" stroke={INK} strokeWidth={0.7} />
          </g>
          {/* Barrier post & striped arm */}
          <IsoBox x0={0.25} x1={0.55} y0={2.05} y1={2.35} z0={0} z1={12} ramp={RAMPS.amber} sw={1.1} rad={0.6} />
          <line x1={bx0} y1={by0} x2={bx1} y2={by1} stroke="#cc7c5c" strokeWidth={3.2} strokeLinecap="round" />
          <line
            x1={bx0}
            y1={by0}
            x2={bx1}
            y2={by1}
            stroke="#fbf6ef"
            strokeWidth={3.2}
            strokeDasharray="4 4"
          />
        </g>
      ),
    };
  },
};

export function getActorSpec(model: ActorModel | undefined, state?: ActorState): ActorSpec {
  const factoryFn = (model && ACTOR_REGISTRY[model]) || ACTOR_REGISTRY.factory;
  return factoryFn(state);
}
