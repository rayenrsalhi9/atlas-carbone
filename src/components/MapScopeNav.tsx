import React from 'react';
import { Globe, MapPin } from 'lucide-react';

export type MapScope = 'national' | 'international';

interface MapScopeNavProps {
  scope: MapScope;
  onChange: (scope: MapScope) => void;
}

export const MapScopeNav: React.FC<MapScopeNavProps> = ({ scope, onChange }) => {
  return (
    <nav
      aria-label="Sélection de l'échelle géographique"
      className="inline-flex items-center p-0.5 rounded-lg border border-[#c6bbac] dark:border-[#4e463d] bg-[#f9f2e8] dark:bg-[#24201c] shrink-0"
    >
      <button
        type="button"
        aria-current={scope === 'national' ? 'page' : undefined}
        onClick={() => onChange('national')}
        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[12px] transition-colors duration-150 whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#1d1b18] dark:focus-visible:outline-[#f1ebe0] ${
          scope === 'national'
            ? 'bg-[#cfe3b2] border border-[#1d1b18] text-[#1d1b18] font-semibold'
            : 'border border-transparent text-[#6f6961] dark:text-[#a69e92] hover:text-[#1d1b18] dark:hover:text-[#f1ebe0] font-medium'
        }`}
      >
        <MapPin className="w-3.5 h-3.5 shrink-0" />
        <span>National (Tunisie)</span>
      </button>

      <button
        type="button"
        aria-current={scope === 'international' ? 'page' : undefined}
        onClick={() => onChange('international')}
        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[12px] transition-colors duration-150 whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#1d1b18] dark:focus-visible:outline-[#f1ebe0] ${
          scope === 'international'
            ? 'bg-[#cfe3b2] border border-[#1d1b18] text-[#1d1b18] font-semibold'
            : 'border border-transparent text-[#6f6961] dark:text-[#a69e92] hover:text-[#1d1b18] dark:hover:text-[#f1ebe0] font-medium'
        }`}
      >
        <Globe className="w-3.5 h-3.5 shrink-0" />
        <span>International (Monde)</span>
      </button>
    </nav>
  );
};
