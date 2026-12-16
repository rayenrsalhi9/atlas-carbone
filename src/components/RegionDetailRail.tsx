import React, { useMemo, useState } from 'react';
import {
  TUNISIA_EMISSIONS_RAW,
  TUNISIA_REGIONS,
  getRegionTone,
} from '../data/tunisiaEmissions';
import { ArrowUpDown, Check } from 'lucide-react';

interface RegionDetailRailProps {
  selectedRegionId: string | null;
  hoveredRegionId: string | null;
  exploredRegionIds: string[];
  onSelectRegion: (regionId: string | null) => void;
  onHoverRegion: (regionId: string | null) => void;
}

function formatGwh(val: number): string {
  return val.toLocaleString('fr-FR');
}

function formatMt(val: number): string {
  return val.toFixed(2);
}

export const RegionDetailRail: React.FC<RegionDetailRailProps> = ({
  selectedRegionId,
  hoveredRegionId,
  exploredRegionIds,
  onSelectRegion,
  onHoverRegion,
}) => {
  const [sortByEmissions, setSortByEmissions] = useState(false);

  const totalMt = TUNISIA_EMISSIONS_RAW.total.emissions_mt_co2;
  const totalGwh = TUNISIA_EMISSIONS_RAW.total.consommation_gwh;
  const maxMt = Math.max(...TUNISIA_REGIONS.map((r) => r.emissions_mt_co2));

  const orderedRegions = useMemo(() => {
    if (!sortByEmissions) return TUNISIA_REGIONS;
    return [...TUNISIA_REGIONS].sort(
      (a, b) => b.emissions_mt_co2 - a.emissions_mt_co2
    );
  }, [sortByEmissions]);

  const activeRegionId = hoveredRegionId ?? selectedRegionId;
  const focusedRegion =
    TUNISIA_REGIONS.find((r) => r.id === activeRegionId) || null;

  return (
    <aside
      aria-label="Détail des émissions CO₂ par région"
      className="border-t lg:border-t-0 lg:border-l border-[#c6bbac] dark:border-[#3d362e] bg-[#f9f2e8] dark:bg-[#24201c] px-5 py-5 overflow-y-auto h-full flex flex-col transition-colors duration-150"
    >
      {/* En-tête éditorial épuré sans pill statique */}
      <div className="flex items-center justify-between gap-2 text-[12px] text-[#6f6961] dark:text-[#a69e92] mb-2.5">
        <span className="font-semibold text-[#1d1b18] dark:text-[#f1ebe0]">
          Tunisie · {TUNISIA_REGIONS.length} régions
        </span>
        <span className="font-mono-tech tabular-nums">
          {exploredRegionIds.length} / {TUNISIA_REGIONS.length} explorées
        </span>
      </div>

      {/* Fiche de focus actif */}
      <div className="p-3.5 rounded-xl border border-[#c6bbac] dark:border-[#4e463d] bg-[#f6eee3] dark:bg-[#2c2722]">
        <div className="text-[11.5px] font-medium text-[#6f6961] dark:text-[#a69e92]">
          {focusedRegion ? 'Région sélectionnée' : 'Bilan national'}
        </div>
        <h2 className="mt-0.5 text-[19px] font-bold tracking-tight text-[#1d1b18] dark:text-[#f1ebe0]">
          {focusedRegion ? focusedRegion.region : 'Ensemble des 6 régions'}
        </h2>

        <div className="mt-3 grid grid-cols-2 gap-2.5 pt-2.5 border-t border-[#ddd3c5] dark:border-[#3d362e]">
          <div>
            <div className="text-[11px] font-medium text-[#6f6961] dark:text-[#a69e92]">
              Émissions CO₂
            </div>
            <div className="font-mono-tech text-[16px] font-bold text-[#1d1b18] dark:text-[#f1ebe0] tabular-nums">
              {formatMt(focusedRegion ? focusedRegion.emissions_mt_co2 : totalMt)}{' '}
              <span className="text-[11.5px] font-normal text-[#6f6961] dark:text-[#a69e92]">
                Mt
              </span>
            </div>
          </div>
          <div>
            <div className="text-[11px] font-medium text-[#6f6961] dark:text-[#a69e92]">
              Consommation
            </div>
            <div className="font-mono-tech text-[16px] font-bold text-[#1d1b18] dark:text-[#f1ebe0] tabular-nums">
              {formatGwh(focusedRegion ? focusedRegion.consommation_gwh : totalGwh)}{' '}
              <span className="text-[11.5px] font-normal text-[#6f6961] dark:text-[#a69e92]">
                GWh
              </span>
            </div>
          </div>
        </div>

        <div className="mt-2.5 text-[12.5px] text-[#34302b] dark:text-[#d4ccc0]">
          {focusedRegion ? (
            <>
              Représente{' '}
              <strong className="font-mono-tech tabular-nums text-[#1d1b18] dark:text-[#f1ebe0]">
                {((focusedRegion.emissions_mt_co2 / totalMt) * 100)
                  .toFixed(1)
                  .replace('.', ',')}{' '}
                %
              </strong>{' '}
              des émissions nationales ({formatMt(totalMt)} Mt CO₂).
            </>
          ) : (
            'Sélectionnez ou survolez une région sur la carte ou dans la liste pour comparer sa part.'
          )}
        </div>
      </div>

      {/* Liste interactive des 6 régions */}
      <div className="mt-5 flex items-center justify-between gap-2 mb-2">
        <span className="text-[12px] font-semibold text-[#6f6961] dark:text-[#a69e92]">
          Répartition par région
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

      <div className="space-y-2 flex-1">
        {orderedRegions.map((reg) => {
          const isSelected = selectedRegionId === reg.id;
          const isHovered = hoveredRegionId === reg.id;
          const tone = getRegionTone(reg.emissions_mt_co2);
          const pctOfMax = Math.round((reg.emissions_mt_co2 / maxMt) * 100);
          const pctOfTotal = ((reg.emissions_mt_co2 / totalMt) * 100)
            .toFixed(1)
            .replace('.', ',');

          return (
            <button
              key={reg.id}
              type="button"
              aria-pressed={isSelected}
              onClick={() => onSelectRegion(isSelected ? null : reg.id)}
              onMouseEnter={() => onHoverRegion(reg.id)}
              onMouseLeave={() => onHoverRegion(null)}
              onFocus={() => onHoverRegion(reg.id)}
              onBlur={() => onHoverRegion(null)}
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
                  <span
                    className="w-3 h-3 rounded-sm border border-[#1d1b18] shrink-0"
                    style={{ backgroundColor: tone.fill }}
                  />
                  <span className="truncate">{reg.region}</span>
                </span>
                <span className="font-mono-tech text-[12.5px] font-bold tabular-nums shrink-0">
                  {formatMt(reg.emissions_mt_co2)} Mt CO₂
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
                <span>{formatGwh(reg.consommation_gwh)} GWh</span>
                <span>{pctOfTotal} % du total</span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Ligne Total */}
      <div className="mt-4 pt-3 border-t border-[#ddd3c5] dark:border-[#37312b] flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 text-[12.5px] font-bold text-[#1d1b18] dark:text-[#f1ebe0]">
          {exploredRegionIds.length === TUNISIA_REGIONS.length && (
            <Check className="w-3.5 h-3.5 text-[#2f5e36] dark:text-[#9cd17e] stroke-[2.5]" />
          )}
          <span>Total national</span>
        </div>
        <div className="font-mono-tech text-[12px] font-bold text-[#1d1b18] dark:text-[#f1ebe0] tabular-nums">
          {formatGwh(totalGwh)} GWh · {formatMt(totalMt)} Mt CO₂
        </div>
      </div>
    </aside>
  );
};
