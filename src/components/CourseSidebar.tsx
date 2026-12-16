import React, { useState, useEffect } from 'react';
import { Lesson, Module } from '../types/course';
import { ChevronDown, ChevronRight, Check, Folder, FileText } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';

interface CourseSidebarProps {
  modules: Module[];
  lessons: Lesson[];
  activeLessonId: string;
  seenSteps: Record<string, number>;
  onSelectLesson: (lessonId: string) => void;
}

const MODULE_FOLDER_COLORS: Record<string, string> = {
  'les-trois-scopes': '#f6cd82',
  macf: '#cfe0f5',
  formules: '#cfe3b2',
  'emissions-region': '#f3c1a5',
};

export const CourseSidebar: React.FC<CourseSidebarProps> = ({
  modules,
  lessons,
  activeLessonId,
  seenSteps,
  onSelectLesson,
}) => {
  const activeLesson = lessons.find((l) => l.id === activeLessonId) || lessons[0];
  const [openModules, setOpenModules] = useState<Record<string, boolean>>(() => {
    const init: Record<string, boolean> = {};
    for (const m of modules) {
      init[m.id] = m.id === activeLesson.moduleId;
    }
    return init;
  });

  useEffect(() => {
    setOpenModules((prev) => ({
      ...prev,
      [activeLesson.moduleId]: true,
    }));
  }, [activeLesson.moduleId]);

  const totalSteps = lessons.reduce((sum, l) => sum + l.steps.length, 0);
  const totalCompleted = lessons.reduce(
    (sum, l) => sum + Math.min(seenSteps[l.id] || 0, l.steps.length),
    0
  );

  const toggleModule = (modId: string) => {
    setOpenModules((prev) => ({ ...prev, [modId]: !prev[modId] }));
  };

  return (
    <aside
      aria-label="Sommaire du cours"
      className="border-b lg:border-b-0 lg:border-r border-[#c6bbac] dark:border-[#3d362e] bg-[#f7efe4] dark:bg-[#1e1b18] px-3 py-4 overflow-y-auto max-h-[260px] lg:max-h-none lg:h-full transition-colors duration-150"
    >
      <div className="flex items-center justify-between px-2 pb-3 mb-3 border-b border-[#ddd3c5] dark:border-[#37312b]">
        <div className="inline-flex items-center gap-2 text-[13px] font-bold text-[#1d1b18] dark:text-[#f1ebe0]">
          <Folder className="w-4 h-4 fill-[#1d1b18] text-[#1d1b18] dark:fill-[#f6cd82] dark:text-[#f6cd82]" />
          <span>Cours</span>
        </div>
        <span className="font-mono-tech text-[11.5px] font-medium text-[#6f6961] dark:text-[#a69e92] tabular-nums">
          {totalCompleted} / {totalSteps}
        </span>
      </div>

      <nav className="space-y-1.5">
        {modules.map((mod) => {
          const modLessons = mod.lessons
            .map((id) => lessons.find((l) => l.id === id))
            .filter((l): l is Lesson => Boolean(l));

          const modDone = modLessons.reduce(
            (sum, l) => sum + Math.min(seenSteps[l.id] || 0, l.steps.length),
            0
          );
          const modTotal = modLessons.reduce((sum, l) => sum + l.steps.length, 0);
          const isOpen = Boolean(openModules[mod.id]);
          const folderFill = MODULE_FOLDER_COLORS[mod.id] || '#e9e3d8';

          return (
            <div key={mod.id} className="select-none">
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() => toggleModule(mod.id)}
                className={`w-full grid grid-cols-[14px_18px_minmax(0,1fr)_auto] items-center gap-2 px-2 py-2 rounded-lg text-left border transition-colors duration-150 cursor-pointer ${
                  isOpen
                    ? 'bg-[#f9f2e8] dark:bg-[#24201c] border-[#ddd3c5] dark:border-[#3d362e]'
                    : 'bg-transparent border-transparent hover:bg-[#f6eee3] dark:hover:bg-[#24201c] hover:border-[#ddd3c5] dark:hover:border-[#3d362e]'
                }`}
              >
                {isOpen ? (
                  <ChevronDown className="w-3.5 h-3.5 text-[#6f6961] dark:text-[#a69e92]" />
                ) : (
                  <ChevronRight className="w-3.5 h-3.5 text-[#6f6961] dark:text-[#a69e92]" />
                )}
                <Folder
                  className="w-4 h-4 text-[#1d1b18] shrink-0"
                  style={{ fill: folderFill }}
                />
                <span className="text-[13px] font-semibold text-[#1d1b18] dark:text-[#f1ebe0] truncate">
                  {mod.num}. {mod.title}
                </span>
                <span className="font-mono-tech text-[11px] text-[#8b847a] dark:text-[#a69e92] tabular-nums">
                  {modDone}/{modTotal}
                </span>
              </button>

              <AnimatePresence initial={false}>
                {isOpen && (
                  <motion.ul
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                    className="overflow-hidden ml-4 pl-3 pr-0.5 py-1.5 space-y-1.5 border-l border-[#c6bbac] dark:border-[#3d362e]"
                  >
                    {modLessons.map((lesson) => {
                      const isActive = lesson.id === activeLessonId;
                      const seen = Math.min(seenSteps[lesson.id] || 0, lesson.steps.length);
                      const isDone = seen >= lesson.steps.length;

                      return (
                        <li key={lesson.id} className="relative">
                          <span
                            aria-hidden="true"
                            className="absolute -left-3 top-1/2 w-2.5 h-px bg-[#c6bbac] dark:bg-[#3d362e]"
                          />
                          <button
                            type="button"
                            onClick={() => onSelectLesson(lesson.id)}
                            className={`w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg text-left border transition-colors duration-150 cursor-pointer ${
                              isActive
                                ? 'bg-[#cfe3b2] border-[#1d1b18] text-[#1d1b18] font-semibold'
                                : 'bg-transparent border-transparent text-[#34302b] dark:text-[#d4ccc0] hover:bg-[#f6eee3] dark:hover:bg-[#24201c] hover:border-[#ddd3c5] dark:hover:border-[#3d362e]'
                            }`}
                          >
                            <span className="flex items-center gap-2 min-w-0">
                              <FileText
                                className={`w-3.5 h-3.5 shrink-0 ${
                                  isActive
                                    ? 'text-[#1d1b18]'
                                    : 'text-[#6f6961] dark:text-[#a69e92]'
                                }`}
                              />
                              <span className="text-[12.5px] leading-snug truncate">
                                {lesson.title}
                              </span>
                            </span>
                            <span
                              className={`font-mono-tech text-[11px] shrink-0 inline-flex items-center gap-1 tabular-nums ${
                                isActive
                                  ? 'text-[#1d1b18] font-semibold'
                                  : 'text-[#8b847a] dark:text-[#a69e92]'
                              }`}
                            >
                              {isDone && (
                                <Check
                                  className={`w-3 h-3 stroke-[2.5] ${
                                    isActive
                                      ? 'text-[#2f5e36]'
                                      : 'text-[#2f5e36] dark:text-[#9cd17e]'
                                  }`}
                                />
                              )}
                              {seen}/{lesson.steps.length}
                            </span>
                          </button>
                        </li>
                      );
                    })}
                  </motion.ul>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </nav>
    </aside>
  );
};
