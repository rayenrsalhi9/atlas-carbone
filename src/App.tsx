import { useState, useEffect, useCallback } from 'react';
import { CURRICULUM } from './data/curriculum';
import { TopBar } from './components/TopBar';
import { CourseSidebar } from './components/CourseSidebar';
import { IsometricStage } from './components/IsometricStage';
import { LessonRail } from './components/LessonRail';
import { TunisiaMapStage } from './components/TunisiaMapStage';
import { RegionDetailRail } from './components/RegionDetailRail';
import { WorldMapStage } from './components/WorldMapStage';
import { WorldDetailRail } from './components/WorldDetailRail';
import { MapScope } from './components/MapScopeNav';

const STORAGE_KEY = 'atlas-carbone.progression.v1';
const THEME_STORAGE_KEY = 'atlas-carbone.theme.v1';

function getInitialTheme(): 'light' | 'dark' {
  try {
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === 'dark' || saved === 'light') return saved;
    if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
      return 'dark';
    }
  } catch {
    // Ignore
  }
  return 'light';
}

function parseHash(): { lessonIdx: number; stepIdx: number } {
  const match = /^#\/([a-z0-9-]+)(?:\/(\d+))?/i.exec(window.location.hash);
  if (!match) return { lessonIdx: 0, stepIdx: 0 };
  const lIdx = CURRICULUM.lessons.findIndex((l) => l.id === match[1]);
  if (lIdx < 0) return { lessonIdx: 0, stepIdx: 0 };
  const lesson = CURRICULUM.lessons[lIdx];
  const rawStep = match[2] ? Number(match[2]) - 1 : 0;
  const sIdx = Math.max(0, Math.min(lesson.steps.length - 1, rawStep));
  return { lessonIdx: lIdx, stepIdx: sIdx };
}

// Rewrites an unknown or out-of-range hash to the place we actually landed on,
// so the URL never disagrees with the screen.
function syncHashToState(lessonIdx: number, stepIdx: number) {
  const target = `#/${CURRICULUM.lessons[lessonIdx].id}/${stepIdx + 1}`;
  if (window.location.hash !== target) {
    window.history.replaceState(null, '', target);
  }
}

export default function App() {
  const initial = parseHash();
  const [lessonIdx, setLessonIdx] = useState(initial.lessonIdx);
  const [stepIdx, setStepIdx] = useState(initial.stepIdx);
  const [playing, setPlaying] = useState(true);
  const [flowSeed, setFlowSeed] = useState(0);
  const [theme, setTheme] = useState<'light' | 'dark'>(getInitialTheme);
  const [mapScope, setMapScope] = useState<MapScope>('national');
  const [selectedRegionId, setSelectedRegionId] = useState<string | null>(null);
  const [hoveredRegionId, setHoveredRegionId] = useState<string | null>(null);
  const [exploredRegionIds, setExploredRegionIds] = useState<string[]>([]);
  const [selectedWorldId, setSelectedWorldId] = useState<string | null>(null);
  const [hoveredWorldId, setHoveredWorldId] = useState<string | null>(null);
  const [exploredWorldIds, setExploredWorldIds] = useState<string[]>([]);
  const [seenSteps, setSeenSteps] = useState<Record<string, number>>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return {};
      const parsed: unknown = JSON.parse(raw);
      if (
        !parsed ||
        typeof parsed !== 'object' ||
        Array.isArray(parsed) ||
        !Object.values(parsed).every(
          (value) => typeof value === 'number' && Number.isFinite(value)
        )
      ) {
        return {};
      }
      return parsed as Record<string, number>;
    } catch {
      return {};
    }
  });

  const activeLesson = CURRICULUM.lessons[lessonIdx] || CURRICULUM.lessons[0];
  const activeModule =
    CURRICULUM.modules.find((m) => m.id === activeLesson.moduleId) ||
    CURRICULUM.modules[0];
  const modLessons = activeModule.lessons
    .map((id) => CURRICULUM.lessons.find((l) => l.id === id))
    .filter((l): l is NonNullable<typeof l> => Boolean(l));
  const lessonNumberInModule =
    modLessons.findIndex((l) => l.id === activeLesson.id) + 1;

  // Sync URL hash & seen progress
  const navigateTo = useCallback((nextLessonIdx: number, nextStepIdx: number) => {
    const safeL = Math.max(0, Math.min(CURRICULUM.lessons.length - 1, nextLessonIdx));
    const lesson = CURRICULUM.lessons[safeL];
    const safeS = Math.max(0, Math.min(lesson.steps.length - 1, nextStepIdx));
    setLessonIdx(safeL);
    setStepIdx(safeS);
    const targetHash = `#/${lesson.id}/${safeS + 1}`;
    if (window.location.hash !== targetHash) {
      window.history.pushState(null, '', targetHash);
    }
  }, []);

  useEffect(() => {
    setSeenSteps((prev) => {
      const currentMax = prev[activeLesson.id] || 0;
      const nextVal = Math.max(currentMax, stepIdx + 1);
      if (nextVal === currentMax) return prev;
      const updated = { ...prev, [activeLesson.id]: nextVal };
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      } catch {
        // Ignore storage restrictions
      }
      return updated;
    });
  }, [activeLesson.id, stepIdx]);

  useEffect(() => {
    document.body.classList.toggle('sim-paused', !playing);
  }, [playing]);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Ignore storage restrictions
    }
  }, [theme]);

  useEffect(() => {
    const step = activeLesson.steps[stepIdx];
    document.title = `${step.title} · Oubeid Allah Fadhel`;
  }, [activeLesson, stepIdx]);

  const isTunisiaMap = activeLesson.interactiveMap === 'tunisia';

  const handleSelectRegion = useCallback((regionId: string | null) => {
    setSelectedRegionId(regionId);
    if (regionId) {
      setExploredRegionIds((prev) =>
        prev.includes(regionId) ? prev : [...prev, regionId]
      );
    }
  }, []);

  const handleHoverRegion = useCallback((regionId: string | null) => {
    setHoveredRegionId(regionId);
  }, []);

  const handleSelectWorld = useCallback((itemId: string | null) => {
    setSelectedWorldId(itemId);
    if (itemId) {
      setExploredWorldIds((prev) =>
        prev.includes(itemId) ? prev : [...prev, itemId]
      );
    }
  }, []);

  const handleHoverWorld = useCallback((itemId: string | null) => {
    setHoveredWorldId(itemId);
  }, []);

  const handleChangeMapScope = useCallback((nextScope: MapScope) => {
    setMapScope(nextScope);
    setHoveredRegionId(null);
    setHoveredWorldId(null);
  }, []);

  // Keyboard navigation
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target?.closest(
          'button, a, input, select, textarea, [role="button"]'
        )
      ) return;
      if (isTunisiaMap) return;

      if (e.key === 'ArrowRight') {
        e.preventDefault();
        navigateTo(lessonIdx, stepIdx + 1);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        navigateTo(lessonIdx, stepIdx - 1);
      } else if (e.key === ' ') {
        e.preventDefault();
        setPlaying((p) => !p);
      } else if (e.key === 'Enter') {
        setFlowSeed((s) => s + 1);
        setPlaying(true);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lessonIdx, stepIdx, navigateTo, isTunisiaMap]);

  // Listen to browser hashchange. `initial` is intentionally read once: the
  // mount sync canonicalises a bad URL, later updates come from hashchange.
  useEffect(() => {
    syncHashToState(initial.lessonIdx, initial.stepIdx);
    const onHash = () => {
      const parsed = parseHash();
      setLessonIdx(parsed.lessonIdx);
      setStepIdx(parsed.stepIdx);
      syncHashToState(parsed.lessonIdx, parsed.stepIdx);
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  const handleSelectModule = (moduleId: string) => {
    const mod = CURRICULUM.modules.find((m) => m.id === moduleId);
    if (!mod || !mod.lessons.length) return;
    const firstLessonIdx = CURRICULUM.lessons.findIndex((l) => l.id === mod.lessons[0]);
    if (firstLessonIdx >= 0) navigateTo(firstLessonIdx, 0);
  };

  const handleSelectLesson = (lessonId: string) => {
    const idx = CURRICULUM.lessons.findIndex((l) => l.id === lessonId);
    if (idx >= 0) navigateTo(idx, 0);
  };

  const handleResetProgress = () => {
    setSeenSteps({});
    setSelectedRegionId(null);
    setHoveredRegionId(null);
    setExploredRegionIds([]);
    setSelectedWorldId(null);
    setHoveredWorldId(null);
    setExploredWorldIds([]);
    setMapScope('national');
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore
    }
    navigateTo(0, 0);
  };

  const hasNextLesson = lessonIdx < CURRICULUM.lessons.length - 1;

  return (
    <div className="flex flex-col h-screen bg-[#f4ebe0] dark:bg-[#171513] text-[#1d1b18] dark:text-[#f1ebe0] overflow-hidden transition-colors duration-200">
      <TopBar
        modules={CURRICULUM.modules}
        activeModuleId={activeModule.id}
        theme={theme}
        onToggleTheme={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
        onSelectModule={handleSelectModule}
        onResetProgress={handleResetProgress}
      />

      <main className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-[276px_minmax(0,1fr)_376px] overflow-y-auto lg:overflow-hidden">
        <div className="lg:h-full lg:min-h-0">
          <CourseSidebar
            modules={CURRICULUM.modules}
            lessons={CURRICULUM.lessons}
            activeLessonId={activeLesson.id}
            seenSteps={seenSteps}
            onSelectLesson={handleSelectLesson}
          />
        </div>

        <div className="min-h-[540px] lg:h-full lg:min-h-0">
          {isTunisiaMap ? (
            mapScope === 'national' ? (
              <TunisiaMapStage
                module={activeModule}
                lesson={activeLesson}
                lessonNumberInModule={lessonNumberInModule}
                totalLessonsInModule={modLessons.length}
                mapScope={mapScope}
                onChangeMapScope={handleChangeMapScope}
                selectedRegionId={selectedRegionId}
                hoveredRegionId={hoveredRegionId}
                onSelectRegion={handleSelectRegion}
                onHoverRegion={handleHoverRegion}
              />
            ) : (
              <WorldMapStage
                module={activeModule}
                lesson={activeLesson}
                lessonNumberInModule={lessonNumberInModule}
                totalLessonsInModule={modLessons.length}
                mapScope={mapScope}
                onChangeMapScope={handleChangeMapScope}
                selectedItemId={selectedWorldId}
                hoveredItemId={hoveredWorldId}
                onSelectItem={handleSelectWorld}
                onHoverItem={handleHoverWorld}
              />
            )
          ) : (
            <IsometricStage
              module={activeModule}
              lesson={activeLesson}
              lessonNumberInModule={lessonNumberInModule}
              totalLessonsInModule={modLessons.length}
              stepIndex={stepIdx}
              playing={playing}
              flowSeed={flowSeed}
              onStepSelect={(nextS) => navigateTo(lessonIdx, nextS)}
              onTogglePlay={() => setPlaying((p) => !p)}
              onReplay={() => {
                setFlowSeed((s) => s + 1);
                setPlaying(true);
              }}
            />
          )}
        </div>

        <div className="lg:h-full lg:min-h-0">
          {isTunisiaMap ? (
            mapScope === 'national' ? (
              <RegionDetailRail
                selectedRegionId={selectedRegionId}
                hoveredRegionId={hoveredRegionId}
                exploredRegionIds={exploredRegionIds}
                onSelectRegion={handleSelectRegion}
                onHoverRegion={handleHoverRegion}
              />
            ) : (
              <WorldDetailRail
                selectedItemId={selectedWorldId}
                hoveredItemId={hoveredWorldId}
                exploredItemIds={exploredWorldIds}
                onSelectItem={handleSelectWorld}
                onHoverItem={handleHoverWorld}
              />
            )
          ) : (
            <LessonRail
              lesson={activeLesson}
              stepIndex={stepIdx}
              onStepChange={(nextS) => navigateTo(lessonIdx, nextS)}
              onNextLesson={
                hasNextLesson ? () => navigateTo(lessonIdx + 1, 0) : undefined
              }
            />
          )}
        </div>
      </main>
    </div>
  );
}
