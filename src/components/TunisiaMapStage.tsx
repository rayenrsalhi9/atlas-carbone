import React, { useRef } from 'react';
import { Lesson, Module } from '../types/course';
import {
  TUNISIA_EMISSIONS_RAW,
  TUNISIA_REGIONS,
  TunisiaRegionData,
  getRegionTone,
} from '../data/tunisiaEmissions';
import { MapScope, MapScopeNav } from './MapScopeNav';
import { RotateCcw } from 'lucide-react';

interface TunisiaMapStageProps {
  module: Module;
  lesson: Lesson;
  lessonNumberInModule: number;
  totalLessonsInModule: number;
  mapScope: MapScope;
  onChangeMapScope: (scope: MapScope) => void;
  selectedRegionId: string | null;
  hoveredRegionId: string | null;
  onSelectRegion: (regionId: string | null) => void;
  onHoverRegion: (regionId: string | null) => void;
}

function formatGwh(val: number): string {
  return val.toLocaleString('fr-FR');
}

function formatMt(val: number): string {
  return val.toFixed(2);
}

export const TunisiaMapStage: React.FC<TunisiaMapStageProps> = ({
  module,
  lesson,
  lessonNumberInModule,
  totalLessonsInModule,
  mapScope,
  onChangeMapScope,
  selectedRegionId,
  hoveredRegionId,
  onSelectRegion,
  onHoverRegion,
}) => {
  const regionRefs = useRef<Record<string, SVGGElement | null>>({});

  const activeRegionId = hoveredRegionId ?? selectedRegionId;
  const activeRegion: TunisiaRegionData | null =
    TUNISIA_REGIONS.find((r) => r.id === activeRegionId) || null;

  const totalGwh = TUNISIA_EMISSIONS_RAW.total.consommation_gwh;
  const totalMt = TUNISIA_EMISSIONS_RAW.total.emissions_mt_co2;

  const displayedRegionName = activeRegion ? activeRegion.region : 'Tunisie (Total)';
  const displayedMt = activeRegion ? activeRegion.emissions_mt_co2 : totalMt;
  const displayedGwh = activeRegion ? activeRegion.consommation_gwh : totalGwh;
  const displayedShare = ((displayedMt / totalMt) * 100).toFixed(1).replace('.', ',');

  const handleRegionKeyDown = (
    e: React.KeyboardEvent<SVGGElement>,
    index: number,
    regionId: string
  ) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onSelectRegion(selectedRegionId === regionId ? null : regionId);
    } else if (e.key === 'Escape') {
      e.preventDefault();
      onSelectRegion(null);
      onHoverRegion(null);
    } else if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
      e.preventDefault();
      const next = TUNISIA_REGIONS[(index + 1) % TUNISIA_REGIONS.length];
      regionRefs.current[next.id]?.focus();
    } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
      e.preventDefault();
      const prev =
        TUNISIA_REGIONS[(index - 1 + TUNISIA_REGIONS.length) % TUNISIA_REGIONS.length];
      regionRefs.current[prev.id]?.focus();
    }
  };

  return (
    <section
      aria-label="Carte interactive des émissions de CO₂ par région"
      className="flex flex-col min-w-0 min-h-0 px-5 pt-3.5 pb-3 bg-[#f4ebe0] dark:bg-[#171513] h-full transition-colors duration-150"
    >
      {/* Fil d'Ariane & Petit sélecteur National / International */}
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <p className="text-[12px] text-[#6f6961] dark:text-[#a69e92]">
          <strong className="text-[#1d1b18] dark:text-[#f1ebe0] font-semibold">
            {module.num}. {module.title}
          </strong>{' '}
          · Leçon {lessonNumberInModule} sur {totalLessonsInModule}
        </p>

        <MapScopeNav scope={mapScope} onChange={onChangeMapScope} />
      </div>

      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 mt-1">
        <h1 className="text-[21px] font-bold tracking-tight text-[#1d1b18] dark:text-[#f1ebe0] leading-tight text-balance">
          {lesson.title}
        </h1>
        <p className="font-mono-tech text-[11.5px] text-[#6f6961] dark:text-[#a69e92] tabular-nums">
          Tunisie · {TUNISIA_REGIONS.length} régions
        </p>
      </div>
      <p className="mt-0.5 text-[13.5px] text-[#6f6961] dark:text-[#a69e92] max-w-[70ch]">
        {lesson.summary}
      </p>

      {/* Indicateurs & Bouton Vue nationale */}
      <div className="flex flex-wrap items-center gap-2.5 mt-3 mb-2.5">
        <div className="flex flex-wrap items-stretch gap-2">
          <div className="px-3 py-1.5 rounded-lg border border-[#c6bbac] dark:border-[#3d362e] bg-[#f9f2e8] dark:bg-[#24201c]">
            <div className="text-[11px] font-medium text-[#6f6961] dark:text-[#a69e92]">
              Périmètre
            </div>
            <div className="font-mono-tech text-[14px] font-bold text-[#1d1b18] dark:text-[#f1ebe0] leading-snug">
              {displayedRegionName}
            </div>
          </div>

          <div className="px-3 py-1.5 rounded-lg border border-[#c6bbac] dark:border-[#3d362e] bg-[#f9f2e8] dark:bg-[#24201c]">
            <div className="text-[11px] font-medium text-[#6f6961] dark:text-[#a69e92]">
              Émissions CO₂
            </div>
            <div className="font-mono-tech text-[14px] font-bold text-[#1d1b18] dark:text-[#f1ebe0] tabular-nums leading-snug">
              {formatMt(displayedMt)}
              <span className="ml-1 text-[11px] font-normal text-[#6f6961] dark:text-[#a69e92]">
                Mt CO₂
              </span>
            </div>
          </div>

          <div className="px-3 py-1.5 rounded-lg border border-[#c6bbac] dark:border-[#3d362e] bg-[#f9f2e8] dark:bg-[#24201c]">
            <div className="text-[11px] font-medium text-[#6f6961] dark:text-[#a69e92]">
              Consommation
            </div>
            <div className="font-mono-tech text-[14px] font-bold text-[#1d1b18] dark:text-[#f1ebe0] tabular-nums leading-snug">
              {formatGwh(displayedGwh)}
              <span className="ml-1 text-[11px] font-normal text-[#6f6961] dark:text-[#a69e92]">
                GWh
              </span>
            </div>
          </div>

          <div className="px-3 py-1.5 rounded-lg border border-[#c6bbac] dark:border-[#3d362e] bg-[#f9f2e8] dark:bg-[#24201c]">
            <div className="text-[11px] font-medium text-[#6f6961] dark:text-[#a69e92]">
              Part nationale
            </div>
            <div className="font-mono-tech text-[14px] font-bold text-[#1d1b18] dark:text-[#f1ebe0] tabular-nums leading-snug">
              {displayedShare} %
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 ml-auto">
          <button
            type="button"
            disabled={!selectedRegionId}
            onClick={() => {
              onSelectRegion(null);
              onHoverRegion(null);
            }}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-[12px] font-semibold text-[#1d1b18] dark:text-[#f1ebe0] bg-[#f9f2e8] dark:bg-[#2c2722] border border-[#c6bbac] dark:border-[#4e463d] rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
              selectedRegionId
                ? 'hover:border-[#1d1b18] dark:hover:border-[#f1ebe0]'
                : 'opacity-45 pointer-events-none'
            }`}
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Vue nationale</span>
          </button>
        </div>
      </div>

      {/* Cadre SVG Carte de Tunisie */}
      <div
        className="relative flex-1 min-h-[340px] border border-[#c6bbac] dark:border-[#3d362e] rounded-xl overflow-hidden"
        style={{ background: 'var(--stage-bg)' }}
      >
        <svg
          viewBox="0 0 650 496"
          preserveAspectRatio="xMidYMid meet"
          role="region"
          aria-label="Carte interactive de la Tunisie découpée en 6 régions"
          className="block w-full h-full select-none"
          onClick={() => onSelectRegion(null)}
        >
          <defs>
            <pattern id="tunisia-iso-grid" width="28" height="14" patternUnits="userSpaceOnUse">
              <path
                d="M0 7 L14 0 L28 7 L14 14 Z"
                fill="none"
                stroke="var(--stage-grid)"
                strokeWidth="0.7"
              />
            </pattern>
            <radialGradient id="tunisia-fade" cx="50%" cy="50%" r="54%">
              <stop offset="0.45" stopColor="#ffffff" />
              <stop offset="1" stopColor="#ffffff" stopOpacity="0" />
            </radialGradient>
            <mask id="tunisia-fade-mask">
              <rect x={0} y={0} width={650} height={496} fill="url(#tunisia-fade)" />
            </mask>
          </defs>

          {/* Grille isométrique d'arrière-plan */}
          <rect
            x={0}
            y={0}
            width={650}
            height={496}
            fill="url(#tunisia-iso-grid)"
            mask="url(#tunisia-fade-mask)"
          />

          {/* Repère nord discret en haut à gauche */}
          <g transform="translate(36 38)" aria-hidden="true" opacity={0.85}>
            <circle
              cx={0}
              cy={0}
              r={13}
              fill="var(--pill-bg)"
              stroke="var(--line-strong)"
              strokeWidth={1.1}
            />
            <path d="M 0 -8 L 3.5 3 L 0 0.5 L -3.5 3 Z" fill="var(--ink)" />
            <text
              x={0}
              y={22}
              textAnchor="middle"
              fill="var(--muted)"
              style={{ fontFamily: 'var(--font-mono)', fontSize: '9px', fontWeight: 700 }}
            >
              N
            </text>
          </g>

          {/* Ombre portée de la plaque Tunisie */}
          <g transform="translate(5 6)" aria-hidden="true">
            {TUNISIA_REGIONS.map((reg) =>
              reg.paths.map((d, idx) => (
                <path key={`shadow-${reg.id}-${idx}`} d={d} fill="var(--stage-shadow)" />
              ))
            )}
          </g>

          {/* Couche 1 : Polygones régionaux (chaque région est focusable et interactive) */}
          {TUNISIA_REGIONS.map((reg, index) => {
            const isSelected = selectedRegionId === reg.id;
            const isHovered = hoveredRegionId === reg.id;
            const isFocusedOrSelected = isSelected || isHovered;
            const hasSelection = Boolean(selectedRegionId);
            const tone = getRegionTone(reg.emissions_mt_co2);

            const fill = isFocusedOrSelected ? tone.hoverFill : tone.fill;
            const opacity = hasSelection && !isSelected && !isHovered ? 0.58 : 1;

            // Calcul géométrique de la pastille de rappel
            const pillText = `${reg.region} · ${formatMt(reg.emissions_mt_co2)} Mt`;
            const pillW = Math.max(152, pillText.length * 6.8 + 26);
            const [cx, cy] = reg.calloutPos;
            const [ax, ay] = reg.anchor;
            const lineStartX = reg.side === 'right' ? cx - pillW / 2 : cx + pillW / 2;

            const pillBg = isSelected
              ? '#cfe3b2'
              : isHovered
                ? '#f6cd82'
                : 'var(--pill-bg)';
            const pillStroke = isFocusedOrSelected ? '#1d1b18' : 'var(--ink)';
            const pillFg = isFocusedOrSelected ? '#1d1b18' : 'var(--pill-ink)';

            return (
              <g
                key={reg.id}
                ref={(el) => {
                  regionRefs.current[reg.id] = el;
                }}
                tabIndex={0}
                role="button"
                aria-pressed={isSelected}
                aria-label={`${reg.region} : ${formatMt(reg.emissions_mt_co2)} Mt CO₂, ${formatGwh(reg.consommation_gwh)} GWh`}
                className="cursor-pointer outline-none focus-visible:[&_.region-focus-halo]:opacity-100"
                onClick={(e) => {
                  e.stopPropagation();
                  onSelectRegion(isSelected ? null : reg.id);
                }}
                onMouseEnter={() => onHoverRegion(reg.id)}
                onMouseLeave={() => onHoverRegion(null)}
                onFocus={() => onHoverRegion(reg.id)}
                onBlur={() => onHoverRegion(null)}
                onKeyDown={(e) => handleRegionKeyDown(e, index, reg.id)}
                style={{ opacity, transition: 'opacity 160ms ease' }}
              >
                {/* Halo de focus clavier accessible */}
                <g className="region-focus-halo opacity-0 transition-opacity pointer-events-none">
                  {reg.paths.map((d, idx) => (
                    <path
                      key={`focus-${idx}`}
                      d={d}
                      fill="none"
                      stroke="var(--ink)"
                      strokeWidth={5}
                      strokeLinejoin="round"
                      opacity={0.32}
                    />
                  ))}
                  <rect
                    x={cx - pillW / 2 - 3}
                    y={cy - 15}
                    width={pillW + 6}
                    height={30}
                    rx={14}
                    fill="none"
                    stroke="var(--ink)"
                    strokeWidth={2}
                    strokeDasharray="3 2"
                  />
                </g>

                {/* Formes de la région */}
                <g transform={isSelected ? 'translate(-1.5 -2.5)' : undefined}>
                  {reg.paths.map((d, idx) => (
                    <path
                      key={`poly-${idx}`}
                      d={d}
                      fill={fill}
                      stroke="#1d1b18"
                      strokeWidth={isFocusedOrSelected ? 2.1 : 1.35}
                      strokeLinejoin="round"
                      style={{ transition: 'fill 150ms ease, stroke-width 150ms ease' }}
                    />
                  ))}
                </g>

                {/* Médaillon d'agrandissement pour Grand Tunis */}
                {reg.id === 'grand-tunis' && (
                  <g aria-hidden="true">
                    <line
                      x1={ax}
                      y1={ay}
                      x2={412}
                      y2={52}
                      stroke="var(--ink)"
                      strokeWidth={1}
                      strokeDasharray="3 2"
                      opacity={0.75}
                    />
                    <circle
                      cx={412}
                      cy={52}
                      r={17}
                      fill="var(--stage-solid)"
                      stroke="var(--ink)"
                      strokeWidth={isFocusedOrSelected ? 2 : 1.3}
                    />
                    <path
                      d="M 413 41 L 418 48 L 419 54 L 424 60 L 412 65 L 401 61 L 399 51 L 405 43 Z"
                      fill={fill}
                      stroke="#1d1b18"
                      strokeWidth={1.3}
                      strokeLinejoin="round"
                    />
                  </g>
                )}

                {/* Ligne de rappel et point d'ancrage */}
                <line
                  x1={reg.id === 'grand-tunis' ? 429 : ax}
                  y1={reg.id === 'grand-tunis' ? 56 : ay}
                  x2={lineStartX}
                  y2={cy}
                  stroke={isFocusedOrSelected ? 'var(--ink)' : 'var(--muted-2)'}
                  strokeWidth={isFocusedOrSelected ? 1.5 : 1.1}
                  strokeDasharray={isFocusedOrSelected ? undefined : '3 2.5'}
                />
                <circle
                  cx={ax}
                  cy={ay}
                  r={isFocusedOrSelected ? 4 : 3}
                  fill={isFocusedOrSelected ? 'var(--ink)' : 'var(--pill-bg)'}
                  stroke="#1d1b18"
                  strokeWidth={1.3}
                />

                {/* Pastille de données CO₂ */}
                <g transform={`translate(${cx} ${cy})`}>
                  <rect
                    x={-pillW / 2 + 1.5}
                    y={-10}
                    width={pillW}
                    height={24}
                    rx={12}
                    fill="var(--shadow-color)"
                  />
                  <rect
                    x={-pillW / 2}
                    y={-12}
                    width={pillW}
                    height={24}
                    rx={12}
                    fill={pillBg}
                    stroke={pillStroke}
                    strokeWidth={isFocusedOrSelected ? 1.7 : 1.3}
                  />
                  <circle
                    cx={-pillW / 2 + 13}
                    cy={0}
                    r={4.2}
                    fill={tone.fill}
                    stroke="#1d1b18"
                    strokeWidth={1}
                  />
                  <text
                    x={-pillW / 2 + 23}
                    y={3.5}
                    textAnchor="start"
                    fill={pillFg}
                    style={{
                      fontFamily: 'var(--font-sans)',
                      fontSize: '10.5px',
                      fontWeight: 700,
                    }}
                  >
                    {reg.region}
                  </text>
                  <text
                    x={pillW / 2 - 10}
                    y={3.5}
                    textAnchor="end"
                    fill={pillFg}
                    style={{
                      fontFamily: 'var(--font-mono)',
                      fontSize: '10.5px',
                      fontWeight: 700,
                    }}
                  >
                    {formatMt(reg.emissions_mt_co2)} Mt
                  </text>
                </g>
              </g>
            );
          })}
        </svg>

        {!activeRegion && (
          <div className="pointer-events-none absolute bottom-2.5 left-3 text-[11.5px] text-[#6f6961] dark:text-[#a69e92]">
            Sélectionnez une région sur la carte pour afficher son détail
          </div>
        )}
      </div>

      {/* Légende d'intensité */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-2.5 px-0.5">
        <div className="flex flex-wrap items-center gap-4">
          <span className="inline-flex items-center gap-1.5 text-[11.5px] text-[#6f6961] dark:text-[#a69e92]">
            <span className="inline-block w-3 h-3 rounded-sm bg-[#cfe3b2] border border-[#1d1b18]" />
            <span>Modéré (&lt; 1,5 Mt CO₂)</span>
          </span>
          <span className="inline-flex items-center gap-1.5 text-[11.5px] text-[#6f6961] dark:text-[#a69e92]">
            <span className="inline-block w-3 h-3 rounded-sm bg-[#f6cd82] border border-[#1d1b18]" />
            <span>Intermédiaire (1,5 à 2,5 Mt CO₂)</span>
          </span>
          <span className="inline-flex items-center gap-1.5 text-[11.5px] text-[#6f6961] dark:text-[#a69e92]">
            <span className="inline-block w-3 h-3 rounded-sm bg-[#f3c1a5] border border-[#1d1b18]" />
            <span>Élevé (&gt; 2,5 Mt CO₂)</span>
          </span>
        </div>
        <span className="font-mono-tech text-[11.5px] font-semibold text-[#1d1b18] dark:text-[#f1ebe0] tabular-nums">
          Total : {formatMt(totalMt)} Mt CO₂ · {formatGwh(totalGwh)} GWh
        </span>
      </div>
    </section>
  );
};
