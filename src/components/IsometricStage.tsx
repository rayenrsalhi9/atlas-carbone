import React, { useMemo, useState, useEffect } from 'react';
import {
  ActorState,
  FlowKind,
  Lesson,
  Module,
  SceneFlow,
} from '../types/course';
import { W, r2 } from '../engine/isoMath';
import { getActorSpec } from '../engine/actors';
import { ActorPill, FloatingTag } from '../engine/IsoPrimitives';
import { StepBar } from './StepBar';
import { Pause, Play, RotateCcw, SlidersHorizontal, X } from 'lucide-react';

interface IsometricStageProps {
  module: Module;
  lesson: Lesson;
  lessonNumberInModule: number;
  totalLessonsInModule: number;
  stepIndex: number;
  playing: boolean;
  flowSeed: number;
  onStepSelect: (idx: number) => void;
  onTogglePlay: () => void;
  onReplay: () => void;
}

const FLOW_STYLES: Record<FlowKind, { stroke: string; label: string }> = {
  power: { stroke: 'var(--flow-power)', label: 'Énergie' },
  goods: { stroke: 'var(--flow-goods)', label: 'Matières & transport' },
  signal: { stroke: 'var(--flow-signal)', label: 'Données & preuves' },
  co2: { stroke: 'var(--flow-co2)', label: 'Émissions CO₂' },
  heat: { stroke: 'var(--flow-heat)', label: 'Combustion & vapeur' },
};

interface ActorBox {
  id: string;
  cx: number;
  cy: number;
  rx: number;
  ry: number;
  pillX: number;
  pillY: number;
  pillW: number;
  pillH: number;
}

function getActorBoxes(
  cast: Lesson['cast'],
  states: Record<string, ActorState>,
  onSet: Set<string>
): Record<string, ActorBox> {
  const boxes: Record<string, ActorBox> = {};
  for (const [id, actor] of Object.entries(cast)) {
    if (!onSet.has(id)) continue;
    const [ox, oy] = W(actor.x, actor.y, 0);
    if (actor.kind === 'tag') {
      const [tx, ty] = W(actor.x, actor.y, actor.z ?? 12);
      boxes[id] = {
        id,
        cx: tx,
        cy: ty,
        rx: 38,
        ry: 14,
        pillX: tx,
        pillY: ty,
        pillW: 76,
        pillH: 20,
      };
      continue;
    }

    const spec = getActorSpec(actor.model, states[id] ?? actor.state);
    const [footCx] = W(spec.meta.cx, spec.meta.cy, 0);
    const bodyCenterX = ox + footCx;
    const bodyTopY = oy + Math.max(spec.meta.bounds[1], spec.meta.top[1] - 12);
    const bodyBottomY = oy + (spec.meta.pillPos[1] - 14);
    const bodyCenterY = (bodyTopY + bodyBottomY) / 2;

    const width = spec.meta.bounds[2] - spec.meta.bounds[0];
    const rx = Math.max(24, Math.min(58, width * 0.36));
    const ry = Math.max(20, Math.min(44, (bodyBottomY - bodyTopY) * 0.52));

    const label = actor.label || '';
    const pillW = label ? 18 + label.length * 5.8 + 14 : 0;

    boxes[id] = {
      id,
      cx: r2(bodyCenterX),
      cy: r2(bodyCenterY),
      rx: r2(rx),
      ry: r2(ry),
      pillX: r2(ox + spec.meta.pillPos[0]),
      pillY: r2(oy + spec.meta.pillPos[1]),
      pillW: r2(pillW),
      pillH: 22,
    };
  }
  return boxes;
}

function intersectPerimeter(
  box: ActorBox,
  towardsX: number,
  towardsY: number,
  pad = 5
): [number, number] {
  const dx = towardsX - box.cx;
  const dy = towardsY - box.cy;
  const rx = box.rx + pad;
  const ry = box.ry + pad;
  const denom = Math.hypot(dx / rx, dy / ry);
  if (denom < 1e-4) return [box.cx + rx, box.cy];
  const t = 1 / denom;
  return [r2(box.cx + dx * t), r2(box.cy + dy * t)];
}

function computeViewBox(lesson: Lesson): [number, number, number, number] {
  let x0 = Infinity;
  let y0 = Infinity;
  let x1 = -Infinity;
  let y1 = -Infinity;

  const add = (x: number, y: number) => {
    x0 = Math.min(x0, x);
    y0 = Math.min(y0, y);
    x1 = Math.max(x1, x);
    y1 = Math.max(y1, y);
  };

  for (const actor of Object.values(lesson.cast)) {
    if (actor.kind === 'tag') {
      const [tx, ty] = W(actor.x, actor.y, actor.z ?? 12);
      add(tx - 44, ty - 24);
      add(tx + 44, ty + 24);
    } else {
      const spec = getActorSpec(actor.model, actor.state);
      const [ox, oy] = W(actor.x, actor.y, 0);
      add(ox + spec.meta.bounds[0], oy + spec.meta.bounds[1]);
      add(ox + spec.meta.bounds[2], oy + spec.meta.bounds[3]);
    }
  }

  if (!isFinite(x0)) return [-260, -180, 520, 360];

  x0 -= 68;
  x1 += 68;
  y0 -= 46;
  y1 += 46;

  let w = x1 - x0;
  let h = y1 - y0;
  if (w < 560) {
    x0 -= (560 - w) / 2;
    w = 560;
  }
  if (h < 350) {
    y0 -= (350 - h) / 2;
    h = 350;
  }

  return [r2(x0), r2(y0), r2(w), r2(h)];
}

/**
 * Computes a perimeter-to-perimeter quadratic Bezier flow curve that
 * automatically curves away from neighboring actor bodies and label pills.
 */
function computeSmartFlowCurve(
  flow: SceneFlow,
  boxes: Record<string, ActorBox>
) {
  const a = boxes[flow.from];
  const b = boxes[flow.to];
  if (!a || !b) return null;

  const dx = b.cx - a.cx;
  const dy = b.cy - a.cy;
  const len = Math.hypot(dx, dy) || 1;
  const nx = -dy / len;
  const ny = dx / len;
  const baseBend = Math.min(68, Math.max(24, len * 0.22));

  const candidateOffsets = [
    baseBend,
    -baseBend,
    baseBend * 1.65,
    -baseBend * 1.65,
    0,
  ];

  const allBoxes = Object.values(boxes);

  let bestScore = Infinity;
  let best = {
    sx: a.cx,
    sy: a.cy,
    mx: (a.cx + b.cx) / 2,
    my: (a.cy + b.cy) / 2,
    ex: b.cx,
    ey: b.cy,
    lx: (a.cx + b.cx) / 2,
    ly: (a.cy + b.cy) / 2,
  };

  for (const offset of candidateOffsets) {
    const mx = r2((a.cx + b.cx) / 2 + nx * offset);
    const my = r2((a.cy + b.cy) / 2 + ny * offset);

    // Trim curve endpoints to the outer perimeters of A and B
    const [sx, sy] = intersectPerimeter(a, mx, my, 4);
    const [ex, ey] = intersectPerimeter(b, mx, my, 7);

    let penalty = Math.abs(offset) * 0.04; // slight preference for gentler bends

    // Sample points along curve to penalize collisions with actors and pills
    for (let i = 1; i <= 9; i++) {
      const t = i / 10;
      const omt = 1 - t;
      const px = omt * omt * sx + 2 * omt * t * mx + t * t * ex;
      const py = omt * omt * sy + 2 * omt * t * my + t * t * ey;

      for (const box of allBoxes) {
        // Penalize hitting any actor's pill strongly (especially A and B's own pills!)
        if (box.pillW > 0) {
          const hw = box.pillW / 2 + 8;
          const hh = box.pillH / 2 + 6;
          if (Math.abs(px - box.pillX) < hw && Math.abs(py - box.pillY) < hh) {
            penalty += 180;
          }
        }

        // Penalize passing through other actors' bodies
        if (box.id !== a.id && box.id !== b.id) {
          const dNorm = Math.hypot((px - box.cx) / (box.rx + 6), (py - box.cy) / (box.ry + 6));
          if (dNorm < 1) {
            penalty += (1 - dNorm) * 260;
          }
        }
      }
    }

    // Also penalize if start/end ports sit on top of A or B's own pill
    for (const [portX, portY, own] of [
      [sx, sy, a],
      [ex, ey, b],
    ] as const) {
      if (own.pillW > 0) {
        if (
          Math.abs(portX - own.pillX) < own.pillW / 2 + 6 &&
          Math.abs(portY - own.pillY) < own.pillH / 2 + 6
        ) {
          penalty += 220;
        }
      }
    }

    if (penalty < bestScore) {
      bestScore = penalty;
      const lx = r2(0.25 * sx + 0.5 * mx + 0.25 * ex);
      const ly = r2(0.25 * sy + 0.5 * my + 0.25 * ey);
      best = { sx, sy, mx, my, ex, ey, lx, ly };
    }
  }

  return {
    d: `M ${best.sx} ${best.sy} Q ${best.mx} ${best.my} ${best.ex} ${best.ey}`,
    ...best,
  };
}

export const IsometricStage: React.FC<IsometricStageProps> = ({
  module,
  lesson,
  lessonNumberInModule,
  totalLessonsInModule,
  stepIndex,
  playing,
  flowSeed,
  onStepSelect,
  onTogglePlay,
  onReplay,
}) => {
  const step = lesson.steps[stepIndex];
  const [selectedActorId, setSelectedActorId] = useState<string | null>(null);
  const [reducedMotion] = useState(
    () =>
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
  const [activityVal, setActivityVal] = useState<number>(
    lesson.formulaSimulator?.activityDefault ?? 1000
  );
  const [factorVal, setFactorVal] = useState<number>(
    lesson.formulaSimulator?.factorDefault ?? 0.5
  );

  useEffect(() => {
    setSelectedActorId(null);
    if (lesson.formulaSimulator) {
      setActivityVal(lesson.formulaSimulator.activityDefault);
      setFactorVal(lesson.formulaSimulator.factorDefault);
    }
  }, [lesson.id, lesson.formulaSimulator]);

  useEffect(() => {
    if (selectedActorId && !step.scene.on.includes(selectedActorId)) {
      setSelectedActorId(null);
    }
  }, [selectedActorId, step.scene.on]);

  const { computedValues, effectiveStates } = useMemo(() => {
    const baseValues = { ...step.values };
    const states: Record<string, ActorState> = {};

    for (const [id, actor] of Object.entries(lesson.cast)) {
      states[id] = step.scene.states?.[id] ?? actor.state ?? 'normal';
    }

    if (lesson.formulaSimulator && stepIndex === lesson.steps.length - 1) {
      baseValues.activite = activityVal;
      baseValues.facteur = factorVal;
      baseValues.emissions = r2(activityVal * factorVal);
    }

    return { computedValues: baseValues, effectiveStates: states };
  }, [lesson.cast, lesson.formulaSimulator, lesson.steps.length, stepIndex, activityVal, factorVal, step]);

  const [vx, vy, vw, vh] = useMemo(() => computeViewBox(lesson), [lesson]);
  const centerX = r2(vx + vw / 2);
  const centerY = r2(vy + vh / 2);
  const fadeRadius = r2(Math.hypot(vw, vh) / 2);

  const onSet = useMemo(() => new Set(step.scene.on), [step.scene.on]);

  const actorBoxes = useMemo(
    () => getActorBoxes(lesson.cast, effectiveStates, onSet),
    [lesson.cast, effectiveStates, onSet]
  );

  const smartFlowCurves = useMemo(
    () =>
      (step.scene.flux || []).map((flow) => ({
        flow,
        curve: computeSmartFlowCurve(flow, actorBoxes),
      })),
    [step.scene.flux, actorBoxes]
  );

  const actorSpecs = useMemo(
    () =>
      Object.fromEntries(
        Object.entries(lesson.cast).map(([id, actor]) => [
          id,
          getActorSpec(actor.model, effectiveStates[id] ?? actor.state),
        ])
      ),
    [lesson.cast, effectiveStates]
  );

  const sortedActors = useMemo(() => {
    return Object.entries(lesson.cast)
      .map(([id, actor]) => ({ id, ...actor }))
      .sort((a, b) => a.x - a.y - (b.x - b.y));
  }, [lesson.cast]);

  const selectedActor = selectedActorId
    ? { id: selectedActorId, ...lesson.cast[selectedActorId] }
    : null;

  return (
    <section
      aria-label="Schéma de la leçon"
      className="flex flex-col min-w-0 min-h-0 px-5 pt-3.5 bg-[#f4ebe0] dark:bg-[#171513] h-full transition-colors duration-200"
    >
      {/* Fil d'Ariane & En-tête */}
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <p className="text-[12px] text-[#6f6961] dark:text-[#a69e92]">
          <strong className="text-[#1d1b18] dark:text-[#f1ebe0] font-semibold">
            {module.num}. {module.title}
          </strong>{' '}
          · Leçon {lessonNumberInModule} sur {totalLessonsInModule}
        </p>
        <p className="font-mono-tech text-[11.5px] text-[#6f6961] dark:text-[#a69e92] tabular-nums">
          {lesson.minutes} min · {lesson.level} · {lesson.steps.length} étapes
        </p>
      </div>

      <h1 className="mt-1 text-[21px] font-bold tracking-tight text-[#1d1b18] dark:text-[#f1ebe0] leading-tight text-balance">
        {lesson.title}
      </h1>
      <p className="mt-0.5 text-[13.5px] text-[#6f6961] dark:text-[#a69e92] max-w-[70ch]">
        {lesson.summary}
      </p>

      {/* Indicateurs & Contrôles */}
      <div className="flex flex-wrap items-center gap-2.5 mt-3 mb-2.5">
        <div className="flex flex-wrap items-stretch gap-2">
          {lesson.metrics.map((m) => {
            const val = computedValues[m.key];
            return (
              <div
                key={m.key}
                className="px-3 py-1.5 rounded-lg border border-[#c6bbac] dark:border-[#3d362e] bg-[#f9f2e8] dark:bg-[#24201c]"
              >
                <div className="text-[11px] font-medium text-[#6f6961] dark:text-[#a69e92]">
                  {m.label}
                </div>
                <div className="font-mono-tech text-[14px] font-bold text-[#1d1b18] dark:text-[#f1ebe0] tabular-nums leading-snug">
                  {val ?? '-'}
                  {m.unit ? (
                    <span className="ml-1 text-[11px] font-normal text-[#6f6961] dark:text-[#a69e92]">
                      {m.unit}
                    </span>
                  ) : null}
                </div>
              </div>
            );
          })}
        </div>

        {/* Simulateur interactif de la formule générale */}
        {lesson.formulaSimulator && stepIndex === lesson.steps.length - 1 && (
          <div className="flex flex-wrap items-center gap-3.5 px-3 py-1.5 rounded-lg border border-[#c6bbac] dark:border-[#3d362e] bg-[#f9f2e8] dark:bg-[#24201c]">
            <SlidersHorizontal className="w-3.5 h-3.5 text-[#6f6961] dark:text-[#a69e92] shrink-0" />
            <div className="min-w-[155px]">
              <div className="flex items-center justify-between gap-2 text-[11px]">
                <span className="font-medium text-[#34302b] dark:text-[#d4ccc0]">
                  {lesson.formulaSimulator.activityLabel}
                </span>
                <span className="font-mono-tech font-bold text-[#1d1b18] dark:text-[#f1ebe0] tabular-nums">
                  {activityVal} {lesson.formulaSimulator.activityUnit}
                </span>
              </div>
              <input
                type="range"
                min={lesson.formulaSimulator.activityMin}
                max={lesson.formulaSimulator.activityMax}
                step={lesson.formulaSimulator.activityStep}
                value={activityVal}
                aria-label={lesson.formulaSimulator.activityLabel}
                onChange={(e) => setActivityVal(Number(e.target.value))}
                className="w-full h-1.5 mt-1 accent-[#1d1b18] dark:accent-[#f6cd82] cursor-pointer"
              />
            </div>

            <div className="min-w-[155px]">
              <div className="flex items-center justify-between gap-2 text-[11px]">
                <span className="font-medium text-[#34302b] dark:text-[#d4ccc0]">
                  {lesson.formulaSimulator.factorLabel}
                </span>
                <span className="font-mono-tech font-bold text-[#1d1b18] dark:text-[#f1ebe0] tabular-nums">
                  {factorVal} {lesson.formulaSimulator.factorUnit}
                </span>
              </div>
              <input
                type="range"
                min={lesson.formulaSimulator.factorMin}
                max={lesson.formulaSimulator.factorMax}
                step={lesson.formulaSimulator.factorStep}
                value={factorVal}
                aria-label={lesson.formulaSimulator.factorLabel}
                onChange={(e) => setFactorVal(Number(e.target.value))}
                className="w-full h-1.5 mt-1 accent-[#1d1b18] dark:accent-[#f6cd82] cursor-pointer"
              />
            </div>
          </div>
        )}

        {/* Contrôles Rejouer / Pause */}
        <div className="flex items-center gap-2 ml-auto">
          <button
            type="button"
            onClick={onReplay}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[12px] font-semibold text-[#1d1b18] dark:text-[#f1ebe0] bg-[#f9f2e8] dark:bg-[#2c2722] border border-[#c6bbac] dark:border-[#4e463d] hover:border-[#1d1b18] dark:hover:border-[#f1ebe0] rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Rejouer</span>
          </button>

          <button
            type="button"
            aria-pressed={!playing}
            onClick={onTogglePlay}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-[12px] font-semibold border rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
              playing
                ? 'bg-[#f9f2e8] dark:bg-[#2c2722] border-[#c6bbac] dark:border-[#4e463d] hover:border-[#1d1b18] dark:hover:border-[#f1ebe0] text-[#1d1b18] dark:text-[#f1ebe0]'
                : 'bg-[#f6cd82] border-[#1d1b18] text-[#1d1b18]'
            }`}
          >
            {playing ? (
              <>
                <Pause className="w-3.5 h-3.5" />
                <span>Pause</span>
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5" />
                <span>Lecture</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Cadre SVG Isométrique */}
      <div
        className="relative flex-1 min-h-[300px] border border-[#c6bbac] dark:border-[#3d362e] rounded-xl overflow-hidden"
        style={{ background: 'var(--stage-bg)' }}
      >
        <svg
          key={`${lesson.id}-${flowSeed}`}
          viewBox={`${vx} ${vy} ${vw} ${vh}`}
          preserveAspectRatio="xMidYMid meet"
          role="img"
          aria-label={`Schéma isométrique : ${lesson.title}`}
          className="block w-full h-full"
          onClick={() => setSelectedActorId(null)}
        >
          <defs>
            <filter id="iso-blur" x="-60%" y="-60%" width="220%" height="220%">
              <feGaussianBlur stdDeviation="2.2" />
            </filter>
            <pattern id="iso-grid" width="28" height="14" patternUnits="userSpaceOnUse">
              <path
                d="M0 7 L14 0 L28 7 L14 14 Z"
                fill="none"
                stroke="var(--stage-grid)"
                strokeWidth="0.7"
              />
            </pattern>
            <radialGradient
              id="iso-fade"
              gradientUnits="userSpaceOnUse"
              cx={centerX}
              cy={centerY}
              r={fadeRadius}
            >
              <stop offset="0.45" stopColor="#ffffff" />
              <stop offset="1" stopColor="#ffffff" stopOpacity="0" />
            </radialGradient>
            <mask id="iso-fade-mask">
              <rect x={vx} y={vy} width={vw} height={vh} fill="url(#iso-fade)" />
            </mask>

            {(Object.keys(FLOW_STYLES) as FlowKind[]).map((kind) => (
              <marker
                key={kind}
                id={`arrow-${kind}`}
                viewBox="0 0 12 12"
                refX="9.5"
                refY="6"
                markerWidth="6.5"
                markerHeight="6.5"
                orient="auto-start-reverse"
              >
                <path
                  d="M 1 1.5 L 10.5 6 L 1 10.5 L 3.4 6 Z"
                  fill={FLOW_STYLES[kind].stroke}
                  stroke="var(--stage-halo)"
                  strokeWidth="0.9"
                  strokeLinejoin="round"
                />
              </marker>
            ))}
          </defs>

          {/* Grille isométrique */}
          <rect
            x={vx}
            y={vy}
            width={vw}
            height={vh}
            fill="url(#iso-grid)"
            mask="url(#iso-fade-mask)"
          />

          {/* Couche 1 : Acteurs isométriques triés par profondeur */}
          {sortedActors.map((actor) => {
            if (actor.kind === 'tag') return null;
            const isOn = onSet.has(actor.id);
            const state = effectiveStates[actor.id];
            const spec = actorSpecs[actor.id];
            const [ox, oy] = W(actor.x, actor.y, 0);

            return (
              <g
                key={actor.id}
                style={{ pointerEvents: isOn ? 'auto' : 'none' }}
                opacity={isOn ? 1 : 0}
                className={`cursor-pointer transition-opacity duration-300 ${isOn ? '' : 'pointer-events-none'}`}
                tabIndex={isOn ? 0 : -1}
                role="button"
                aria-label={actor.label}
                aria-pressed={selectedActorId === actor.id}
                onClick={(e) => {
                  e.stopPropagation();
                  if (isOn) setSelectedActorId(actor.id);
                }}
                onKeyDown={(e) => {
                  if (!isOn || (e.key !== 'Enter' && e.key !== ' ')) return;
                  e.preventDefault();
                  e.stopPropagation();
                  setSelectedActorId(actor.id);
                }}
              >
                <g transform={`translate(${ox} ${oy})`}>{spec.render(state)}</g>
              </g>
            );
          })}

          {/* Couche 2 : Flux périmètre-à-périmètre avec contournement des acteurs et étiquettes */}
          {smartFlowCurves.map(({ flow, curve }, idx) => {
            if (!curve) return null;
            const style = FLOW_STYLES[flow.kind];

            return (
              <g
                key={`${flow.from}-${flow.to}-${idx}`}
                className="pointer-events-none course-panel-enter"
              >
                {/* Halo papier pour détacher la courbe du fond */}
                <path
                  d={curve.d}
                  fill="none"
                  stroke="var(--stage-halo)"
                  strokeWidth={4.6}
                  strokeLinecap="round"
                  opacity={0.85}
                />
                {/* Trait de flux directionnel */}
                <path
                  d={curve.d}
                  fill="none"
                  stroke={style.stroke}
                  strokeWidth={2.2}
                  strokeLinecap="round"
                  markerEnd={`url(#arrow-${flow.kind})`}
                  className="iso-flow"
                />
                {/* Point d'origine sur le contour de l'acteur source */}
                <circle
                  cx={curve.sx}
                  cy={curve.sy}
                  r={3.2}
                  fill={style.stroke}
                  stroke="var(--stage-halo)"
                  strokeWidth={1.2}
                />
                {/* Mobile animé confirmant le sens du trajet */}
                {playing && (
                  <circle
                    cx={reducedMotion ? curve.sx : undefined}
                    cy={reducedMotion ? curve.sy : undefined}
                    r={2.8}
                    fill={style.stroke}
                    stroke="var(--stage-halo)"
                    strokeWidth={0.9}
                  >
                    {reducedMotion ? null : (
                      <animateMotion
                        dur="2.2s"
                        repeatCount="indefinite"
                        path={curve.d}
                      />
                    )}
                  </circle>
                )}
                {flow.label && (
                  <g transform={`translate(${curve.lx} ${curve.ly})`}>
                    <rect
                      x={-(flow.label.length * 3.3 + 6)}
                      y={-8.5}
                      width={flow.label.length * 6.6 + 12}
                      height={16}
                      rx={8}
                      fill="var(--pill-bg)"
                      stroke={style.stroke}
                      strokeWidth={1}
                    />
                    <text
                      x={0}
                      y={3}
                      textAnchor="middle"
                      fill="var(--pill-ink)"
                      style={{
                        fontFamily: 'var(--font-mono)',
                        fontSize: '8.5px',
                        fontWeight: 700,
                      }}
                    >
                      {flow.label}
                    </text>
                  </g>
                )}
              </g>
            );
          })}

          {/* Couche 3 : Pastilles aux pieds et repères */}
          {sortedActors.map((actor) => {
            const isOn = onSet.has(actor.id);
            if (!isOn) return null;

            if (actor.kind === 'tag') {
              const [tx, ty] = W(actor.x, actor.y, actor.z ?? 12);
              return (
                <g
                  key={`tag-${actor.id}`}
                  className="course-panel-enter"
                >
                  <FloatingTag
                    label={actor.label || ''}
                    x={tx}
                    y={ty}
                    tone={actor.tone}
                  />
                </g>
              );
            }

            if (!actor.label) return null;
            const spec = actorSpecs[actor.id];
            const [ox, oy] = W(actor.x, actor.y, 0);
            const [px, py] = spec.meta.pillPos;

            return (
              <g
                key={`pill-${actor.id}`}
                className="course-panel-enter"
              >
                <ActorPill
                  label={actor.label}
                  x={r2(ox + px)}
                  y={r2(oy + py)}
                  icon={actor.model}
                  selected={selectedActorId === actor.id}
                />
              </g>
            );
          })}
        </svg>

        {/* Fiche d'inspection au clic */}
          {selectedActor && selectedActor.specs && (
            <div className="course-panel-enter absolute bottom-3 right-3 w-[290px] p-3.5 rounded-xl bg-[#fbf6ef] dark:bg-[#24201c] border border-[#1d1b18] dark:border-[#594f44] shadow-md z-10"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="text-[11px] font-medium text-[#6f6961] dark:text-[#a69e92]">
                    {selectedActor.specs.role}
                  </div>
                  <div className="text-[14.5px] font-bold text-[#1d1b18] dark:text-[#f1ebe0]">
                    {selectedActor.label}
                  </div>
                </div>
                <button
                  type="button"
                  aria-label="Fermer la fiche"
                  onClick={() => setSelectedActorId(null)}
                  className="p-1 rounded hover:bg-[#efe6d8] dark:hover:bg-[#332d27] text-[#6f6961] dark:text-[#a69e92] hover:text-[#1d1b18] dark:hover:text-[#f1ebe0] cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
              <div className="mt-1.5 font-mono-tech text-[11.5px] font-semibold text-[#3b5980] dark:text-[#89b9eb]">
                {selectedActor.specs.scopeRef}
              </div>
              <p className="mt-1.5 text-[12.5px] leading-snug text-[#34302b] dark:text-[#d4ccc0]">
                {selectedActor.specs.principle}
              </p>
            </div>
          )}

        {!selectedActor && (
          <div className="pointer-events-none absolute bottom-2.5 left-3 text-[11.5px] text-[#6f6961] dark:text-[#a69e92]">
            Cliquez sur un élément du schéma pour afficher son rôle
          </div>
        )}
      </div>

      {/* Légende */}
      <div className="flex flex-wrap items-center gap-4 pt-2 pb-1 px-0.5">
        {lesson.legend.map((item, idx) => (
          <span
            key={idx}
            className="inline-flex items-center gap-1.5 text-[11.5px] text-[#6f6961] dark:text-[#a69e92]"
          >
            <span
              className="inline-block w-4 h-0.5 rounded-full"
              style={{ backgroundColor: FLOW_STYLES[item.kind].stroke }}
            />
            <span>{item.label}</span>
          </span>
        ))}
      </div>

      {/* Barre d'étapes */}
      <StepBar
        steps={lesson.steps}
        currentStepIndex={stepIndex}
        onSelectStep={onStepSelect}
      />
    </section>
  );
};
