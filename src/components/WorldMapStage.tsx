import React, { useRef } from 'react';
import { Lesson, Module } from '../types/course';
import {
  WORLD_EMISSIONS_RAW,
  WORLD_REGIONS,
  WorldRegionItem,
  getWorldTone,
} from '../data/worldEmissions';
import { MapScope, MapScopeNav } from './MapScopeNav';
import { RotateCcw } from 'lucide-react';

interface WorldMapStageProps {
  module: Module;
  lesson: Lesson;
  lessonNumberInModule: number;
  totalLessonsInModule: number;
  mapScope: MapScope;
  onChangeMapScope: (scope: MapScope) => void;
  selectedItemId: string | null;
  hoveredItemId: string | null;
  onSelectItem: (itemId: string | null) => void;
  onHoverItem: (itemId: string | null) => void;
}

function formatWorldMt(val: number): string {
  return val.toLocaleString('fr-FR', {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  });
}

export const WorldMapStage: React.FC<WorldMapStageProps> = ({
  module,
  lessonNumberInModule,
  totalLessonsInModule,
  mapScope,
  onChangeMapScope,
  selectedItemId,
  hoveredItemId,
  onSelectItem,
  onHoverItem,
}) => {
  const itemRefs = useRef<Record<string, SVGGElement | null>>({});

  const activeItemId = hoveredItemId ?? selectedItemId;
  const activeItem: WorldRegionItem | null =
    WORLD_REGIONS.find((r) => r.id === activeItemId) || null;

  const totalMt = WORLD_EMISSIONS_RAW.total_mondial.emissions_mt_co2;
  const displayedName = activeItem
    ? activeItem.region
    : `Monde (${WORLD_EMISSIONS_RAW.annee})`;
  const displayedMt = activeItem ? activeItem.emissions_mt_co2 : totalMt;
  const displayedShare = ((displayedMt / totalMt) * 100)
    .toFixed(1)
    .replace('.', ',');

  const handleKeyDown = (
    e: React.KeyboardEvent<SVGGElement>,
    index: number,
    itemId: string
  ) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onSelectItem(selectedItemId === itemId ? null : itemId);
    } else if (e.key === 'Escape') {
      e.preventDefault();
      onSelectItem(null);
      onHoverItem(null);
    } else if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
      e.preventDefault();
      const next = WORLD_REGIONS[(index + 1) % WORLD_REGIONS.length];
      itemRefs.current[next.id]?.focus();
    } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
      e.preventDefault();
      const prev =
        WORLD_REGIONS[(index - 1 + WORLD_REGIONS.length) % WORLD_REGIONS.length];
      itemRefs.current[prev.id]?.focus();
    }
  };

  return (
    <section
      aria-label="Carte mondiale interactive des émissions de CO₂ en 2023"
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
          Émissions mondiales de CO₂ ({WORLD_EMISSIONS_RAW.annee})
        </h1>
        <p className="font-mono-tech text-[11.5px] text-[#6f6961] dark:text-[#a69e92] tabular-nums">
          Monde · 6 régions + transport international
        </p>
      </div>

      <p className="mt-0.5 text-[13.5px] text-[#6f6961] dark:text-[#a69e92] max-w-[72ch]">
        Répartition des {formatWorldMt(totalMt)} {WORLD_EMISSIONS_RAW.unite} par grande région géographique et transport maritime et aérien international.
      </p>

      {/* Indicateurs & Bouton Vue mondiale */}
      <div className="flex flex-wrap items-center gap-2.5 mt-3 mb-2.5">
        <div className="flex flex-wrap items-stretch gap-2">
          <div className="px-3 py-1.5 rounded-lg border border-[#c6bbac] dark:border-[#3d362e] bg-[#f9f2e8] dark:bg-[#24201c]">
            <div className="text-[11px] font-medium text-[#6f6961] dark:text-[#a69e92]">
              Périmètre
            </div>
            <div className="font-mono-tech text-[14px] font-bold text-[#1d1b18] dark:text-[#f1ebe0] leading-snug">
              {displayedName}
            </div>
          </div>

          <div className="px-3 py-1.5 rounded-lg border border-[#c6bbac] dark:border-[#3d362e] bg-[#f9f2e8] dark:bg-[#24201c]">
            <div className="text-[11px] font-medium text-[#6f6961] dark:text-[#a69e92]">
              Émissions CO₂
            </div>
            <div className="font-mono-tech text-[14px] font-bold text-[#1d1b18] dark:text-[#f1ebe0] tabular-nums leading-snug">
              {formatWorldMt(displayedMt)}
              <span className="ml-1 text-[11px] font-normal text-[#6f6961] dark:text-[#a69e92]">
                Mt CO₂
              </span>
            </div>
          </div>

          <div className="px-3 py-1.5 rounded-lg border border-[#c6bbac] dark:border-[#3d362e] bg-[#f9f2e8] dark:bg-[#24201c]">
            <div className="text-[11px] font-medium text-[#6f6961] dark:text-[#a69e92]">
              Part mondiale
            </div>
            <div className="font-mono-tech text-[14px] font-bold text-[#1d1b18] dark:text-[#f1ebe0] tabular-nums leading-snug">
              {displayedShare} %
            </div>
          </div>

          <div className="px-3 py-1.5 rounded-lg border border-[#c6bbac] dark:border-[#3d362e] bg-[#f9f2e8] dark:bg-[#24201c]">
            <div className="text-[11px] font-medium text-[#6f6961] dark:text-[#a69e92]">
              Année
            </div>
            <div className="font-mono-tech text-[14px] font-bold text-[#1d1b18] dark:text-[#f1ebe0] tabular-nums leading-snug">
              {WORLD_EMISSIONS_RAW.annee}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 ml-auto">
          <button
            type="button"
            disabled={!selectedItemId}
            onClick={() => {
              onSelectItem(null);
              onHoverItem(null);
            }}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-[12px] font-semibold text-[#1d1b18] dark:text-[#f1ebe0] bg-[#f9f2e8] dark:bg-[#2c2722] border border-[#c6bbac] dark:border-[#4e463d] rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
              selectedItemId
                ? 'hover:border-[#1d1b18] dark:hover:border-[#f1ebe0]'
                : 'opacity-45 pointer-events-none'
            }`}
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Vue mondiale</span>
          </button>
        </div>
      </div>

      {/* Cadre SVG Carte du Monde */}
      <div
        className="relative flex-1 min-h-[340px] border border-[#c6bbac] dark:border-[#3d362e] rounded-xl overflow-hidden"
        style={{ background: 'var(--stage-bg)' }}
      >
        <svg
          viewBox="0 0 780 470"
          preserveAspectRatio="xMidYMid meet"
          role="region"
          aria-label="Carte mondiale interactive des émissions de CO₂ en 2023"
          className="block w-full h-full select-none"
          onClick={() => onSelectItem(null)}
        >
          <defs>
            <pattern id="world-iso-grid" width="28" height="14" patternUnits="userSpaceOnUse">
              <path
                d="M0 7 L14 0 L28 7 L14 14 Z"
                fill="none"
                stroke="var(--stage-grid)"
                strokeWidth="0.7"
              />
            </pattern>
            <radialGradient id="world-fade" cx="50%" cy="50%" r="55%">
              <stop offset="0.48" stopColor="#ffffff" />
              <stop offset="1" stopColor="#ffffff" stopOpacity="0" />
            </radialGradient>
            <mask id="world-fade-mask">
              <rect x={0} y={0} width={780} height={470} fill="url(#world-fade)" />
            </mask>
          </defs>

          {/* Grille isométrique d'arrière-plan */}
          <rect
            x={0}
            y={0}
            width={780}
            height={470}
            fill="url(#world-iso-grid)"
            mask="url(#world-fade-mask)"
          />

          {/* Ligne d'équateur et méridien discrets */}
          <g aria-hidden="true" opacity={0.35}>
            <line
              x1={46}
              y1={242}
              x2={734}
              y2={242}
              stroke="var(--line-strong)"
              strokeWidth={0.8}
              strokeDasharray="4 4"
            />
            <line
              x1={375}
              y1={42}
              x2={375}
              y2={394}
              stroke="var(--line-strong)"
              strokeWidth={0.8}
              strokeDasharray="4 4"
            />
          </g>

          {/* Ombre portée des continents */}
          <g transform="translate(5 6)" aria-hidden="true">
            {WORLD_REGIONS.map((item) =>
              item.paths.map((d, idx) => (
                <path key={`shadow-${item.id}-${idx}`} d={d} fill="var(--stage-shadow)" />
              ))
            )}
          </g>

          {/* Couche interactive : Continents + Corridors maritimes et aériens internationaux */}
          {WORLD_REGIONS.map((item, index) => {
            const isSelected = selectedItemId === item.id;
            const isHovered = hoveredItemId === item.id;
            const isFocusedOrSelected = isSelected || isHovered;
            const hasSelection = Boolean(selectedItemId);
            const tone = getWorldTone(item.emissions_mt_co2);

            const fill = isFocusedOrSelected ? tone.hoverFill : tone.fill;
            const opacity = hasSelection && !isSelected && !isHovered ? 0.54 : 1;

            const pillText = `${item.mapLabel} · ${formatWorldMt(item.emissions_mt_co2)} Mt`;
            const pillW = Math.max(142, pillText.length * 6.0 + 34);
            const [cx, cy] = item.calloutPos;
            const [ax, ay] = item.anchor;

            let lineEndX = cx;
            let lineEndY = cy;
            if (item.calloutSide === 'right') {
              lineEndX = cx + pillW / 2;
            } else if (item.calloutSide === 'left') {
              lineEndX = cx - pillW / 2;
            } else if (item.calloutSide === 'top') {
              lineEndY = cy - 12;
            } else if (item.calloutSide === 'bottom') {
              lineEndY = cy + 12;
            }

            const pillBg = isSelected
              ? '#cfe3b2'
              : isHovered
                ? '#f6cd82'
                : 'var(--pill-bg)';
            const pillStroke = isFocusedOrSelected ? '#1d1b18' : 'var(--ink)';
            const pillFg = isFocusedOrSelected ? '#1d1b18' : 'var(--pill-ink)';

            return (
              <g
                key={item.id}
                ref={(el) => {
                  itemRefs.current[item.id] = el;
                }}
                tabIndex={0}
                role="button"
                aria-pressed={isSelected}
                aria-label={`${item.region} : ${formatWorldMt(item.emissions_mt_co2)} Mt CO₂`}
                className="cursor-pointer outline-none focus-visible:[&_.world-focus-halo]:opacity-100"
                onClick={(e) => {
                  e.stopPropagation();
                  onSelectItem(isSelected ? null : item.id);
                }}
                onMouseEnter={() => onHoverItem(item.id)}
                onMouseLeave={() => onHoverItem(null)}
                onFocus={() => onHoverItem(item.id)}
                onBlur={() => onHoverItem(null)}
                onKeyDown={(e) => handleKeyDown(e, index, item.id)}
                style={{ opacity, transition: 'opacity 160ms ease' }}
              >
                {/* Halo de focus clavier accessible */}
                <g className="world-focus-halo opacity-0 transition-opacity pointer-events-none">
                  {item.paths.map((d, idx) => (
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
                  {item.kind === 'international' && (
                    <circle
                      cx={ax}
                      cy={ay}
                      r={24}
                      fill="none"
                      stroke="var(--ink)"
                      strokeWidth={2.5}
                      strokeDasharray="3 2"
                    />
                  )}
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

                {item.kind === 'continent' ? (
                  <g transform={isSelected ? 'translate(-1.5 -2.5)' : undefined}>
                    {item.paths.map((d, idx) => (
                      <path
                        key={`poly-${idx}`}
                        d={d}
                        fill={fill}
                        stroke="#1d1b18"
                        strokeWidth={isFocusedOrSelected ? 2.1 : 1.3}
                        strokeLinejoin="round"
                        style={{ transition: 'fill 150ms ease, stroke-width 150ms ease' }}
                      />
                    ))}
                  </g>
                ) : (
                  /* Corridors maritimes & aériens internationaux */
                  <g>
                    {/* Routes transocéaniques reliant Amériques, Europe, Afrique et Asie-Océanie */}
                    <path
                      d="M 255 152 Q 312 128 360 132"
                      fill="none"
                      stroke={isFocusedOrSelected ? 'var(--flow-goods)' : 'var(--muted-2)'}
                      strokeWidth={isFocusedOrSelected ? 2 : 1.2}
                      strokeDasharray="4 3"
                    />
                    <path
                      d="M 304 282 Q 328 320 398 312"
                      fill="none"
                      stroke={isFocusedOrSelected ? 'var(--flow-goods)' : 'var(--muted-2)'}
                      strokeWidth={isFocusedOrSelected ? 2 : 1.2}
                      strokeDasharray="4 3"
                    />
                    <path
                      d="M 454 280 Q 524 274 584 294"
                      fill="none"
                      stroke={isFocusedOrSelected ? 'var(--flow-goods)' : 'var(--muted-2)'}
                      strokeWidth={isFocusedOrSelected ? 2 : 1.2}
                      strokeDasharray="4 3"
                    />

                    {/* Jeton océanique interactif (Navire + Avion) */}
                    <g transform={`translate(${ax} ${ay})`}>
                      <circle
                        cx={1.5}
                        cy={2.5}
                        r={19}
                        fill="var(--stage-shadow)"
                      />
                      <circle
                        cx={0}
                        cy={0}
                        r={19}
                        fill={isSelected ? '#cfe3b2' : isHovered ? '#f6cd82' : 'var(--pill-bg)'}
                        stroke="#1d1b18"
                        strokeWidth={isFocusedOrSelected ? 2 : 1.35}
                      />
                      {/* Silhouette stylisée d'avion (haut) */}
                      <path
                        d="M -7 -6 L 7 -6 L 9 -8 L 10 -6 L 6 -3 L -1 -3 L -4 1 L -6 1 L -4 -3 L -8 -4 Z"
                        fill="#1d1b18"
                        transform="translate(0 -1) scale(0.85)"
                      />
                      {/* Silhouette stylisée de cargo maritime (bas) */}
                      <path
                        d="M -9 5 L 9 5 L 7 10 L -7 10 Z M -5 2 L 2 2 L 2 5 L -5 5 Z"
                        fill="#476a97"
                        stroke="#1d1b18"
                        strokeWidth={0.9}
                        strokeLinejoin="round"
                      />
                    </g>
                  </g>
                )}

                {/* Ligne de rappel et point d'ancrage */}
                <line
                  x1={ax}
                  y1={item.kind === 'international' ? ay + 19 : ay}
                  x2={lineEndX}
                  y2={lineEndY}
                  stroke={isFocusedOrSelected ? 'var(--ink)' : 'var(--muted-2)'}
                  strokeWidth={isFocusedOrSelected ? 1.5 : 1.1}
                  strokeDasharray={isFocusedOrSelected ? undefined : '3 2.5'}
                />
                {item.kind === 'continent' && (
                  <circle
                    cx={ax}
                    cy={ay}
                    r={isFocusedOrSelected ? 4 : 3}
                    fill={isFocusedOrSelected ? 'var(--ink)' : 'var(--pill-bg)'}
                    stroke="#1d1b18"
                    strokeWidth={1.3}
                  />
                )}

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
                    cx={-pillW / 2 + 12}
                    cy={0}
                    r={4}
                    fill={tone.fill}
                    stroke="#1d1b18"
                    strokeWidth={1}
                  />
                  <text
                    x={-pillW / 2 + 21}
                    y={3.5}
                    textAnchor="start"
                    fill={pillFg}
                    style={{
                      fontFamily: 'var(--font-sans)',
                      fontSize: '10px',
                      fontWeight: 700,
                    }}
                  >
                    {item.mapLabel}
                  </text>
                  <text
                    x={pillW / 2 - 9}
                    y={3.5}
                    textAnchor="end"
                    fill={pillFg}
                    style={{
                      fontFamily: 'var(--font-mono)',
                      fontSize: '10px',
                      fontWeight: 700,
                    }}
                  >
                    {formatWorldMt(item.emissions_mt_co2)} Mt
                  </text>
                </g>
              </g>
            );
          })}
        </svg>

        {!activeItem && (
          <div className="pointer-events-none absolute bottom-2.5 left-3 text-[11.5px] text-[#6f6961] dark:text-[#a69e92]">
            Survolez ou sélectionnez une région sur la carte pour afficher sa part mondiale
          </div>
        )}
      </div>

      {/* Légende d'intensité */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-2.5 px-0.5">
        <div className="flex flex-wrap items-center gap-4">
          <span className="inline-flex items-center gap-1.5 text-[11.5px] text-[#6f6961] dark:text-[#a69e92]">
            <span className="inline-block w-3 h-3 rounded-sm bg-[#cfe3b2] border border-[#1d1b18]" />
            <span>Modéré (&lt; 2 000 Mt CO₂)</span>
          </span>
          <span className="inline-flex items-center gap-1.5 text-[11.5px] text-[#6f6961] dark:text-[#a69e92]">
            <span className="inline-block w-3 h-3 rounded-sm bg-[#f6cd82] border border-[#1d1b18]" />
            <span>Intermédiaire (2 000 à 10 000 Mt CO₂)</span>
          </span>
          <span className="inline-flex items-center gap-1.5 text-[11.5px] text-[#6f6961] dark:text-[#a69e92]">
            <span className="inline-block w-3 h-3 rounded-sm bg-[#f3c1a5] border border-[#1d1b18]" />
            <span>Élevé (&gt; 10 000 Mt CO₂)</span>
          </span>
        </div>
        <span className="font-mono-tech text-[11.5px] font-semibold text-[#1d1b18] dark:text-[#f1ebe0] tabular-nums">
          Total mondial ({WORLD_EMISSIONS_RAW.annee}) : {formatWorldMt(totalMt)} Mt CO₂
        </span>
      </div>
    </section>
  );
};
