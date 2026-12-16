export type ActorModel =
  | 'factory'
  | 'truck'
  | 'client'
  | 'panel'
  | 'co2'
  | 'steam'
  | 'powerplant'
  | 'substation'
  | 'pylon'
  | 'solar'
  | 'wind'
  | 'battery'
  | 'furnace'
  | 'motor'
  | 'plc'
  | 'robot'
  | 'conveyor'
  | 'evcharger'
  | 'sensor'
  | 'acunit'
  | 'warehouse'
  | 'cargo'
  | 'waste'
  | 'document'
  | 'customs';

export type ActorTone = 'green' | 'amber' | 'blue' | 'violet' | 'rust' | 'slate' | 'ink';

export type ActorState =
  | 'normal'
  | 'active'
  | 'off'
  | 'trip'
  | 'loaded'
  | 'empty'
  | 'ev'
  | 'regen'
  | 'hot'
  | 'cold'
  | 'alert';

export interface CastActor {
  id: string;
  kind: 'prop' | 'tag';
  model?: ActorModel;
  x: number;
  y: number;
  z?: number;
  label?: string;
  sublabel?: string;
  tone?: ActorTone;
  state?: ActorState;
  specs?: {
    role: string;
    scopeRef: string;
    principle: string;
  };
}

export type FlowKind = 'power' | 'goods' | 'signal' | 'co2' | 'heat';

export interface SceneFlow {
  from: string;
  to: string;
  kind: FlowKind;
  label?: string;
}

export type ChapterKind =
  | 'setup'
  | 'problem'
  | 'insight'
  | 'technique'
  | 'tradeoff'
  | 'recap';

export interface LessonStep {
  short: string;
  chapter: ChapterKind;
  title: string;
  body: string[];
  listItems?: string[];
  values: Record<string, number | string>;
  changes?: string[];
  callout?: {
    kind: 'technique' | 'problem' | 'tradeoff' | 'insight';
    text: string;
  };
  scene: {
    on: string[];
    flux?: SceneFlow[];
    states?: Record<string, ActorState>;
  };
}

export interface LessonMetric {
  key: string;
  label: string;
  unit?: string;
}

export interface LessonGoal {
  text: string;
  step: number;
}

export interface LessonQuiz {
  question: string;
  options: string[];
  answer: number;
  explanation: string;
}

export interface FormulaParams {
  activityLabel: string;
  activityUnit: string;
  activityMin: number;
  activityMax: number;
  activityStep: number;
  activityDefault: number;
  factorLabel: string;
  factorUnit: string;
  factorMin: number;
  factorMax: number;
  factorStep: number;
  factorDefault: number;
}

export interface Lesson {
  id: string;
  moduleId: string;
  num: string;
  title: string;
  short: string;
  summary: string;
  minutes: number;
  level: 'Débutant' | 'Intermédiaire' | 'Avancé';
  interactiveMap?: 'tunisia';
  metrics: LessonMetric[];
  legend: Array<{ kind: FlowKind; label: string }>;
  formulaSimulator?: FormulaParams;
  cast: Record<string, Omit<CastActor, 'id'>>;
  goals: LessonGoal[];
  steps: LessonStep[];
  quiz: LessonQuiz;
}

export interface Module {
  id: string;
  num: string;
  title: string;
  summary: string;
  lessons: string[];
}

export interface Curriculum {
  meta: {
    title: string;
    subtitle: string;
  };
  modules: Module[];
  lessons: Lesson[];
}
