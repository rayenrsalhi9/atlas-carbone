import React from 'react';
import { Module } from '../types/course';
import { Moon, RotateCcw, Sun } from 'lucide-react';
import { BrandLogo } from './BrandLogo';

interface TopBarProps {
  modules: Module[];
  activeModuleId: string;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  onSelectModule: (moduleId: string) => void;
  onResetProgress: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  modules,
  activeModuleId,
  theme,
  onToggleTheme,
  onSelectModule,
  onResetProgress,
}) => {
  const isDark = theme === 'dark';

  return (
    <header className="flex items-center justify-between gap-8 h-[52px] px-5 border-b border-[#c6bbac] dark:border-[#3d362e] bg-[#f7efe4] dark:bg-[#1e1b18] relative z-20 shrink-0 transition-colors duration-150">
      {/* Zone 1 : Marque sur une ligne */}
      <a
        href="#/scope-1/1"
        onClick={(e) => {
          e.preventDefault();
          onSelectModule(modules[0].id);
        }}
        className="inline-flex items-center gap-2.5 text-[15px] font-bold tracking-tight text-[#1d1b18] dark:text-[#f1ebe0] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1d1b18] dark:focus-visible:outline-[#f1ebe0] rounded"
      >
        <BrandLogo size={26} />
        <span className="text-[12px]">Oubeid Allah Fadhel</span>
      </a>

      {/* Zone 2 : Navigation des modules */}
      <nav className="hidden md:flex items-center gap-6 text-[13px] font-medium text-[#6f6961] dark:text-[#a69e92]">
        {modules.map((mod) => {
          const isActive = mod.id === activeModuleId;
          return (
            <button
              key={mod.id}
              type="button"
              onClick={() => onSelectModule(mod.id)}
              className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1d1b18] dark:focus-visible:outline-[#f1ebe0] ${
                isActive
                  ? 'border-[#1d1b18] dark:border-[#f6cd82] text-[#1d1b18] dark:text-[#f1ebe0] font-semibold'
                  : 'border-transparent hover:text-[#1d1b18] dark:hover:text-[#f1ebe0]'
              }`}
            >
              {mod.title}
            </button>
          );
        })}
      </nav>

      {/* Zone 3 : Thème + Réinitialiser */}
      <div className="flex items-center gap-2 shrink-0">
        <button
          type="button"
          onClick={onToggleTheme}
          aria-pressed={isDark}
          aria-label={isDark ? 'Passer au thème clair' : 'Passer au thème sombre'}
          title={isDark ? 'Thème clair' : 'Thème sombre'}
          className="inline-flex items-center justify-center w-8 h-8 text-[#1d1b18] dark:text-[#f1ebe0] bg-[#f9f2e8] dark:bg-[#2c2722] border border-[#c6bbac] dark:border-[#4e463d] hover:border-[#1d1b18] dark:hover:border-[#f1ebe0] rounded-lg transition-colors duration-150 shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1d1b18] dark:focus-visible:outline-[#f1ebe0]"
        >
          {isDark ? (
            <Sun className="w-4 h-4 text-[#f6cd82]" />
          ) : (
            <Moon className="w-4 h-4" />
          )}
        </button>

        <button
          type="button"
          onClick={onResetProgress}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[12px] font-semibold text-[#1d1b18] dark:text-[#f1ebe0] bg-[#f9f2e8] dark:bg-[#2c2722] border border-[#c6bbac] dark:border-[#4e463d] hover:border-[#1d1b18] dark:hover:border-[#f1ebe0] rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1d1b18] dark:focus-visible:outline-[#f1ebe0]"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Réinitialiser</span>
        </button>
      </div>
    </header>
  );
};
