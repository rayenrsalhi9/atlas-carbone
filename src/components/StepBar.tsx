import React from 'react';
import { LessonStep } from '../types/course';
import { Check } from 'lucide-react';

interface StepBarProps {
  steps: LessonStep[];
  currentStepIndex: number;
  onSelectStep: (idx: number) => void;
}

export const StepBar: React.FC<StepBarProps> = ({
  steps,
  currentStepIndex,
  onSelectStep,
}) => {
  return (
    <div className="pt-2.5 pb-3 border-t border-[#ddd3c5] dark:border-[#37312b] shrink-0">
      <div className="flex items-center justify-between mb-2 px-0.5">
        <span className="text-[11.5px] font-semibold text-[#6f6961] dark:text-[#a69e92]">
          Dans cette leçon
        </span>
        <span className="font-mono-tech text-[11.5px] text-[#6f6961] dark:text-[#a69e92] tabular-nums">
          Étape {currentStepIndex + 1} sur {steps.length}
        </span>
      </div>

      <ol
        aria-label="Étapes de la leçon"
        className="flex items-center gap-1.5 overflow-x-auto pb-1"
      >
        {steps.map((step, idx) => {
          const isActive = idx === currentStepIndex;
          const isDone = idx < currentStepIndex;

          return (
            <React.Fragment key={idx}>
              <li className="shrink-0">
                <button
                  type="button"
                  aria-current={isActive ? 'step' : undefined}
                  onClick={() => onSelectStep(idx)}
                  className={`inline-flex items-center gap-2 px-2.5 py-1.5 rounded-lg border text-[12px] font-medium transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                    isActive
                      ? 'bg-[#1d1b18] dark:bg-[#f1ebe0] border-[#1d1b18] dark:border-[#f1ebe0] text-[#f4ebe0] dark:text-[#171513] font-semibold'
                      : isDone
                      ? 'bg-[#f9f2e8] dark:bg-[#24201c] border-[#c6bbac] dark:border-[#4e463d] text-[#1d1b18] dark:text-[#f1ebe0] hover:border-[#1d1b18] dark:hover:border-[#f1ebe0]'
                      : 'bg-[#f9f2e8] dark:bg-[#24201c] border-[#ddd3c5] dark:border-[#37312b] text-[#6f6961] dark:text-[#a69e92] hover:border-[#1d1b18] dark:hover:border-[#f1ebe0] hover:text-[#1d1b18] dark:hover:text-[#f1ebe0]'
                  }`}
                >
                  <span
                    className={`font-mono-tech inline-grid place-items-center w-[18px] h-[18px] rounded-full text-[11px] font-bold border tabular-nums ${
                      isActive
                        ? 'bg-[#f6cd82] border-[#f6cd82] text-[#1d1b18]'
                        : isDone
                        ? 'bg-[#cfe3b2] border-[#1d1b18] text-[#1d1b18]'
                        : 'bg-[#f4ebe0] dark:bg-[#2c2722] border-[#c6bbac] dark:border-[#4e463d] text-[#6f6961] dark:text-[#a69e92]'
                    }`}
                  >
                    {isDone ? <Check className="w-2.5 h-2.5 stroke-[2.6]" /> : idx + 1}
                  </span>
                  <span>{step.short}</span>
                </button>
              </li>
              {idx < steps.length - 1 && (
                <li
                  aria-hidden="true"
                  className="w-3 h-px bg-[#c6bbac] dark:bg-[#4e463d] shrink-0"
                />
              )}
            </React.Fragment>
          );
        })}
      </ol>
    </div>
  );
};
