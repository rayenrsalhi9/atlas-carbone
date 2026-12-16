import React, { useState, useEffect } from 'react';
import { ChapterKind, Lesson } from '../types/course';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowLeft, ArrowRight, Check } from 'lucide-react';

interface LessonRailProps {
  lesson: Lesson;
  stepIndex: number;
  onStepChange: (nextIndex: number) => void;
  onNextLesson?: () => void;
}

const CHAPTER_META: Record<ChapterKind, { label: string }> = {
  setup: { label: 'Mise en place' },
  problem: { label: 'Point d’attention' },
  insight: { label: 'À retenir' },
  technique: { label: 'Méthode' },
  tradeoff: { label: 'Arbitrage' },
  recap: { label: 'Récapitulatif' },
};

const CALLOUT_BG: Record<string, string> = {
  technique: 'bg-[#eef3fa] border-[#b0c9e6] dark:bg-[#1e2936] dark:border-[#4b6e94]',
  problem: 'bg-[#fbeee5] border-[#e2a184] dark:bg-[#33221a] dark:border-[#9b5b3f]',
  tradeoff: 'bg-[#fdf3dc] border-[#e6b45c] dark:bg-[#332a19] dark:border-[#9e7732]',
  insight: 'bg-[#f0f5e7] border-[#b3d194] dark:bg-[#212c1d] dark:border-[#5d824b]',
};

export const LessonRail: React.FC<LessonRailProps> = ({
  lesson,
  stepIndex,
  onStepChange,
  onNextLesson,
}) => {
  const step = lesson.steps[stepIndex];
  const isFirst = stepIndex === 0;
  const isLast = stepIndex === lesson.steps.length - 1;
  const ch = CHAPTER_META[step.chapter] || CHAPTER_META.technique;

  const [pickedOption, setPickedOption] = useState<number | null>(null);

  useEffect(() => {
    setPickedOption(null);
  }, [lesson.id]);

  return (
    <aside
      aria-label="Explication de l'étape"
      className="border-t lg:border-t-0 lg:border-l border-[#c6bbac] dark:border-[#3d362e] bg-[#f9f2e8] dark:bg-[#24201c] px-5 py-5 overflow-y-auto h-full flex flex-col transition-colors duration-150"
    >
      <AnimatePresence mode="wait">
        <motion.div
          key={`${lesson.id}-${stepIndex}`}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -4 }}
          transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
          className="flex-1"
        >
          {/* Kicker éditorial épuré sans pill statique ni majuscules forcées */}
          <div className="flex items-center gap-2 text-[12px] text-[#6f6961] dark:text-[#a69e92] mb-2.5">
            <span className="font-semibold text-[#1d1b18] dark:text-[#f1ebe0]">
              {ch.label}
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-mono-tech tabular-nums">
              Étape {stepIndex + 1} sur {lesson.steps.length}
            </span>
          </div>

          <h2 className="text-[19px] font-bold leading-snug tracking-tight text-[#1d1b18] dark:text-[#f1ebe0] mb-3 text-balance">
            {step.title}
          </h2>

          <div className="space-y-2.5 text-[14px] leading-relaxed text-[#34302b] dark:text-[#d4ccc0]">
            {step.body.map((paragraph, i) => (
              <p key={i}>{paragraph}</p>
            ))}
          </div>

          {step.listItems && step.listItems.length > 0 && (
            <ul className="mt-3 space-y-1.5 pl-4 list-disc text-[13.5px] leading-snug text-[#1d1b18] dark:text-[#f1ebe0]">
              {step.listItems.map((item, idx) => (
                <li key={idx}>{item}</li>
              ))}
            </ul>
          )}

          {step.callout && (
            <div
              className={`mt-4 p-3.5 rounded-lg border text-[13px] leading-relaxed text-[#1d1b18] dark:text-[#f1ebe0] ${
                CALLOUT_BG[step.callout.kind] ||
                'bg-[#f6eee3] border-[#c6bbac] dark:bg-[#2c2722] dark:border-[#4e463d]'
              }`}
            >
              {step.callout.text}
            </div>
          )}

          {step.changes && step.changes.length > 0 && (
            <p className="mt-4 pt-3 border-t border-[#ddd3c5] dark:border-[#37312b] text-[12px] text-[#6f6961] dark:text-[#a69e92]">
              <span className="font-medium text-[#34302b] dark:text-[#d4ccc0]">
                Sur le schéma :{' '}
              </span>
              {step.changes.map((c) => c.replace(/^\+\s*/, '')).join(' · ')}
            </p>
          )}

          {/* Boutons de navigation */}
          <div className="flex items-center gap-2.5 mt-5">
            <button
              type="button"
              disabled={isFirst}
              onClick={() => onStepChange(Math.max(0, stepIndex - 1))}
              className={`flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 text-[12.5px] font-semibold rounded-lg border border-[#c6bbac] dark:border-[#4e463d] bg-[#f4ebe0] dark:bg-[#2c2722] text-[#1d1b18] dark:text-[#f1ebe0] transition-colors duration-150 cursor-pointer ${
                isFirst
                  ? 'opacity-40 pointer-events-none'
                  : 'hover:border-[#1d1b18] dark:hover:border-[#f1ebe0]'
              }`}
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Précédent</span>
            </button>

            {isLast && onNextLesson ? (
              <button
                type="button"
                onClick={onNextLesson}
                className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 text-[12.5px] font-semibold rounded-lg border border-[#1d1b18] bg-[#cfe3b2] text-[#1d1b18] shadow-[1.5px_2px_0_var(--shadow-color)] hover:bg-[#c3db9f] active:translate-y-px transition-colors duration-150 cursor-pointer"
              >
                <span>Leçon suivante</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            ) : (
              <button
                type="button"
                disabled={isLast}
                onClick={() => onStepChange(Math.min(lesson.steps.length - 1, stepIndex + 1))}
                className={`flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 text-[12.5px] font-semibold rounded-lg border border-[#1d1b18] bg-[#f6cd82] text-[#1d1b18] transition-colors duration-150 cursor-pointer ${
                  isLast
                    ? 'opacity-40 pointer-events-none'
                    : 'shadow-[1.5px_2px_0_var(--shadow-color)] hover:bg-[#efc068] active:translate-y-px'
                }`}
              >
                <span>Suivant</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <p className="mt-2.5 text-[11.5px] text-[#6f6961] dark:text-[#a69e92]">
            <kbd className="px-1.5 py-0.5 font-mono-tech bg-[#f4ebe0] dark:bg-[#2c2722] border border-[#c6bbac] dark:border-[#4e463d] rounded text-[11px]">
              ←
            </kbd>{' '}
            <kbd className="px-1.5 py-0.5 font-mono-tech bg-[#f4ebe0] dark:bg-[#2c2722] border border-[#c6bbac] dark:border-[#4e463d] rounded text-[11px]">
              →
            </kbd>{' '}
            étape ·{' '}
            <kbd className="px-1.5 py-0.5 font-mono-tech bg-[#f4ebe0] dark:bg-[#2c2722] border border-[#c6bbac] dark:border-[#4e463d] rounded text-[11px]">
              Espace
            </kbd>{' '}
            pause
          </p>

          {/* Quiz en fin de leçon */}
          {isLast && (
            <div className="mt-5 p-3.5 rounded-xl border border-[#c6bbac] dark:border-[#4e463d] bg-[#f6eee3] dark:bg-[#2c2722]">
              <p className="text-[13px] font-bold text-[#1d1b18] dark:text-[#f1ebe0] mb-2.5">
                {lesson.quiz.question}
              </p>
              <div className="space-y-1.5">
                {lesson.quiz.options.map((opt, idx) => {
                  const answered = pickedOption !== null;
                  const isCorrect = idx === lesson.quiz.answer;
                  const isPicked = idx === pickedOption;
                  let cls =
                    'bg-[#f9f2e8] dark:bg-[#24201c] border-[#c6bbac] dark:border-[#4e463d] text-[#1d1b18] dark:text-[#f1ebe0] hover:border-[#1d1b18] dark:hover:border-[#f1ebe0]';
                  if (answered && isCorrect) {
                    cls = 'bg-[#cfe3b2] border-[#1d1b18] text-[#1d1b18] font-semibold';
                  } else if (answered && isPicked && !isCorrect) {
                    cls = 'bg-[#f3c1a5] border-[#1d1b18] text-[#1d1b18]';
                  }

                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setPickedOption(idx)}
                      className={`w-full text-left px-3 py-2 rounded-lg border text-[12.5px] transition-colors duration-150 cursor-pointer ${cls}`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>
              {pickedOption !== null && (
                <p className="mt-2.5 text-[12.5px] leading-snug text-[#34302b] dark:text-[#d4ccc0]">
                  {pickedOption === lesson.quiz.answer ? 'Exact. ' : 'Pas tout à fait. '}
                  {lesson.quiz.explanation}
                </p>
              )}
            </div>
          )}

          {/* Objectifs */}
          {lesson.goals.length > 0 && (
            <div className="mt-5 pt-3.5 border-t border-[#ddd3c5] dark:border-[#37312b]">
              <div className="text-[11.5px] font-semibold text-[#6f6961] dark:text-[#a69e92] mb-2">
                Objectifs
              </div>
              <ul className="space-y-1.5">
                {lesson.goals.map((goal, idx) => {
                  const done = stepIndex + 1 >= goal.step;
                  return (
                    <li
                      key={idx}
                      className={`flex items-start gap-2 text-[12.5px] ${
                        done
                          ? 'text-[#1d1b18] dark:text-[#f1ebe0] font-medium'
                          : 'text-[#6f6961] dark:text-[#a69e92]'
                      }`}
                    >
                      <span
                        className={`mt-0.5 inline-grid place-items-center w-3.5 h-3.5 rounded-[3px] border shrink-0 ${
                          done
                            ? 'bg-[#cfe3b2] border-[#1d1b18] text-[#1d1b18]'
                            : 'bg-[#f4ebe0] dark:bg-[#2c2722] border-[#c6bbac] dark:border-[#4e463d]'
                        }`}
                      >
                        {done && <Check className="w-2.5 h-2.5 stroke-[3]" />}
                      </span>
                      <span>{goal.text}</span>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}
        </motion.div>
      </AnimatePresence>
    </aside>
  );
};
