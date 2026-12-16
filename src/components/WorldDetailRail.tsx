import React, { useMemo, useState } from 'react';
import {
  WORLD_EMISSIONS_RAW,
  WORLD_REGIONS,
  getWorldTone,
} from '../data/worldEmissions';
import { ArrowUpDown, Check, Plane, Ship } from 'lucide-react';

interface WorldDetailRailProps {
  selectedItemId: string | null;
  hoveredItemId: string | null;
  exploredItemIds: string[];
  onSelectItem: (itemId: string | null) => void;
  onHoverItem: (itemId: string | null) => void;
}

function formatWorldMt(val: number): string {
  return val.toLocaleString('fr-FR', {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  });
}

export const WorldDetailRail: React.FC<WorldDetailRailProps> = ({
  selectedItemId,
  hoveredItemId,
  exploredItemIds,
  onSelectItem,
  onHoverItem,
}) => {
  const [sortByEmissions, setSortByEmissions] = useState(false);

  const totalMt = WORLD_EMISSIONS_RAW.total_mondial.emissions_mt_co2;
  const maxMt = Math.max(...WORLD_REGIONS.map((r) => r.emissions_mt_co2));

  const orderedItems = useMemo(() => {
    if (!sortByEmissions) return WORLD_REGIONS;
    return [...WORLD_REGIONS].sort(
      (a, b) => b.emissions_mt_co2 - a.emissions_mt_co2
    );
  }, [sortByEmissions]);

  const activeItemId = hoveredItemId ?? selectedItemId;
  const focusedItem =
    WORLD_REGIONS.find((r) => r.id === activeItemId) || null;

  return (
    <aside
      aria-label="Détail des émissions mondiales de CO₂ par région"
      className="border-t lg:border-t-0 lg:border-l border-[#c6bbac] dark:border-[#3d362e] bg-[#f9f2e8] dark:bg-[#24201c] px-5 py-5 overflow-y-auto h-full flex flex-col transition-colors duration-150"
    >
      <div className="flex items-center justify-between gap-2 text-[12px] text-[#6f6961] dark:text-[#a69e92] mb-2.5">
        <span className="font-semibold text-[#1d1b18] dark:text-[#f1ebe0]">
          Monde · {WORLD_EMISSIONS_RAW.annee}
        </span>
        <span className="font-mono-tech tabular-nums">
          {exploredItemIds.length} / {WORLD_REGIONS.length} explorés
        </span>
      </div>

      {/* Fiche de focus actif */}
      <div className="p-3.5 rounded-xl border border-[#c6bbac] dark:border-[#4e463d] bg-[#f6eee3] dark:bg-[#2c2722]">
        <div className="text-[11.5px] font-medium text-[#6f6961] dark:text-[#a69e92]">
          {focusedItem
            ? focusedItem.kind === 'international'
              ? 'Émissions internationales'
              : 'Région sélectionnée'
            : `Total mondial (${WORLD_EMISSIONS_RAW.annee})`}
        </div>
        <h2 className="mt-0.5 text-[18px] font-bold tracking-tight text-[#1d1b18] dark:text-[#f1ebe0] leading-snug">
          {focusedItem ? focusedItem.region : '6 régions + transport international'}
        </h2>

        <div className="mt-3 grid grid-cols-2 gap-2.5 pt-2.5 border-t border-[#ddd3c5] dark:border-[#3d362e]">
          <div>
            <div className="text-[11px] font-medium text-[#6f6961] dark:text-[#a69e92]">
              Émissions CO₂
            </div>
            <div className="font-mono-tech text-[16px] font-bold text-[#1d1b18] dark:text-[#f1ebe0] tabular-nums">
              {formatWorldMt(focusedItem ? focusedItem.emissions_mt_co2 : totalMt)}{' '}
              <span className="text-[11.5px] font-normal text-[#6f6961] dark:text-[#a69e92]">
                Mt
              </span>
            </div>
          </div>
          <div>
            <div className="text-[11px] font-medium text-[#6f6961] dark:text-[#a69e92]">
              Part du total
            </div>
            <div className="font-mono-tech text-[16px] font-bold text-[#1d1b18] dark:text-[#f1ebe0] tabular-nums">
              {focusedItem
                ? ((focusedItem.emissions_mt_co2 / totalMt) * 100)
                    .toFixed(1)
                    .replace('.', ',')
                : '100,0'}{' '}
              <span className="text-[11.5px] font-normal text-[#6f6961] dark:text-[#a69e92]">
                %
              </span>
            </div>
          </div>
        </div>

        <div className="mt-2.5 text-[12.5px] text-[#34302b] dark:text-[#d4ccc0]">
          {focusedItem ? (
            <>
              Représente{' '}
              <strong className="font-mono-tech tabular-nums text-[#1d1b18] dark:text-[#f1ebe0]">
                {((focusedItem.emissions_mt_co2 / totalMt) * 100)
                  .toFixed(1)
                  .replace('.', ',')}{' '}
                %
              </strong>{' '}
              du total mondial ({formatWorldMt(totalMt)} Mt CO₂ en {WORLD_EMISSIONS_RAW.annee}).
            </>
          ) : (
            'Sélectionnez ou survolez une région sur la carte ou dans la liste pour comparer sa contribution mondiale.'
          )}
        </div>
      </div>

      {/* En-tête de liste avec tri */}
      <div className="mt-5 flex items-center justify-between gap-2 mb-2">
        <span className="text-[12px] font-semibold text-[#6f6961] dark:text-[#a69e92]">
          Répartition mondiale (2023)
        </span>
        <button
          type="button"
          onClick={() => setSortByEmissions((v) => !v)}
          className="inline-flex items-center gap-1 px-2.5 py-1 text-[11.5px] font-medium text-[#1d1b18] dark:text-[#f1ebe0] bg-[#f4ebe0] dark:bg-[#2c2722] border border-[#c6bbac] dark:border-[#4e463d] hover:border-[#1d1b18] dark:hover:border-[#f1ebe0] rounded-md transition-colors duration-150 cursor-pointer whitespace-nowrap shrink-0"
        >
          <ArrowUpDown className="w-3 h-3" />
          <span>{sortByEmissions ? 'Tri : CO₂ ↓' : 'Trier par CO₂'}</span>
        </button>
      </div>

      {/* Liste interactive des 6 régions + transport international */}
      <div className="space-y-2 flex-1">
        {orderedItems.map((item) => {
          const isSelected = selectedItemId === item.id;
          const isHovered = hoveredItemId === item.id;
          const tone = getWorldTone(item.emissions_mt_co2);
          const pctOfMax = Math.max(
            3,
            Math.round((item.emissions_mt_co2 / maxMt) * 100)
          );
          const pctOfTotal = ((item.emissions_mt_co2 / totalMt) * 100)
            .toFixed(1)
            .replace('.', ',');

          return (
            <button
              key={item.id}
              type="button"
              aria-pressed={isSelected}
              onClick={() => onSelectItem(isSelected ? null : item.id)}
              onMouseEnter={() => onHoverItem(item.id)}
              onMouseLeave={() => onHoverItem(null)}
              onFocus={() => onHoverItem(item.id)}
              onBlur={() => onHoverItem(null)}
              className={`w-full text-left p-2.5 rounded-lg border transition-colors duration-150 cursor-pointer ${
                isSelected
                  ? 'bg-[#cfe3b2] border-[#1d1b18] text-[#1d1b18]'
                  : isHovered
                    ? 'bg-[#fdf3dc] dark:bg-[#332a19] border-[#1d1b18] dark:border-[#f6cd82] text-[#1d1b18] dark:text-[#f1ebe0]'
                    : 'bg-[#f4ebe0] dark:bg-[#1e1b18] border-[#ddd3c5] dark:border-[#37312b] text-[#1d1b18] dark:text-[#f1ebe0] hover:border-[#1d1b18] dark:hover:border-[#f1ebe0]'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-2 text-[13px] font-semibold min-w-0">
                  {item.kind === 'international' ? (
                    <span className="inline-flex items-center gap-0.5 shrink-0 text-[#476a97] dark:text-[#7ab0eb]">
                      <Ship className="w-3.5 h-3.5" />
                      <Plane className="w-3 h-3" />
                    </span>
                  ) : (
                    <span
                      className="w-3 h-3 rounded-sm border border-[#1d1b18] shrink-0"
                      style={{ backgroundColor: tone.fill }}
                    />
                  )}
                  <span className="truncate">{item.region}</span>
                </span>
                <span className="font-mono-tech text-[12.5px] font-bold tabular-nums shrink-0">
                  {formatWorldMt(item.emissions_mt_co2)} Mt CO₂
                </span>
              </div>

              <div
                className={`mt-1.5 h-1.5 w-full rounded-full overflow-hidden ${
                  isSelected ? 'bg-[#b7cf97]' : 'bg-[#e6dccd] dark:bg-[#37312b]'
                }`}
              >
                <div
                  className="h-full rounded-full"
                  style={{
                    width: `${pctOfMax}%`,
                    backgroundColor: tone.hoverFill,
                  }}
                />
              </div>

              <div
                className={`mt-1 flex items-center justify-between font-mono-tech text-[11px] tabular-nums ${
                  isSelected
                    ? 'text-[#34302b]'
                    : 'text-[#6f6961] dark:text-[#a69e92]'
                }`}
              >
                <span>
                  {item.kind === 'international'
                    ? 'Hors périmètre régional'
                    : tone.bandLabel}
                </span>
                <span>{pctOfTotal} % du total</span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Ligne Total mondial */}
      <div className="mt-4 pt-3 border-t border-[#ddd3c5] dark:border-[#37312b] flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 text-[12.5px] font-bold text-[#1d1b18] dark:text-[#f1ebe0]">
          {exploredItemIds.length === WORLD_REGIONS.length && (
            <Check className="w-3.5 h-3.5 text-[#2f5e36] dark:text-[#9cd17e] stroke-[2.5]" />
          )}
          <span>Total mondial ({WORLD_EMISSIONS_RAW.annee})</span>
        </div>
        <div className="font-mono-tech text-[12px] font-bold text-[#1d1b18] dark:text-[#f1ebe0] tabular-nums">
          {formatWorldMt(totalMt)} Mt CO₂
        </div>
      </div>
    </aside>
  );
};
