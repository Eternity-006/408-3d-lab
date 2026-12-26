export type SubjectId = 'coa' | 'ds' | 'os' | 'cn';

export type CoaModuleId =
  | 'overview'
  | 'alu'
  | 'memory'
  | 'instruction'
  | 'cpu'
  | 'bus'
  | 'io'
  | 'story';

export type CnModuleId =
  | 'cn_arch'
  | 'cn_phy'
  | 'cn_link'
  | 'cn_net'
  | 'cn_trans'
  | 'cn_app'
  | 'cn_story';

export type DsModuleId =
  | 'ds_linear'
  | 'ds_stack_kmp'
  | 'ds_tree'
  | 'ds_balanced'
  | 'ds_graph'
  | 'ds_search'
  | 'ds_sort'
  | 'ds_story';

export type OsModuleId =
  | 'os_proc'
  | 'os_sync'
  | 'os_deadlock'
  | 'os_mem'
  | 'os_file'
  | 'os_io_boot'
  | 'os_story';

export type CrossModuleId = 'grand_408';

export type ModuleId = CoaModuleId | CnModuleId | DsModuleId | OsModuleId | CrossModuleId;

export type MasteryStatus = 'forgot' | 'fuzzy' | 'mastered';

export type InspectorTab = 'guide' | 'lab' | 'quiz';

export interface SubjectInfo {
  id: SubjectId;
  shortName: string;
  name: string;
  status: 'ready' | 'coming_soon';
  accent: string;
  summary: string;
  plannedHighlights: string[];
}

export interface FormulaItem {
  label: string;
  expr: string;
  note: string;
}

export interface PitfallItem {
  title: string;
  detail: string;
  level: 'high' | 'medium';
}

export interface ModuleSection {
  title: string;
  points: string[];
}

export interface ModuleBridge {
  target: ModuleId;
  label: string;
  reason: string;
}

export interface CourseModuleMeta {
  id: ModuleId;
  subjectId?: SubjectId;
  code: string;
  title: string;
  shortTitle: string;
  weightLabel: string;
  accent: string;
  cameraPos: [number, number, number];
  cameraTarget: [number, number, number];
  tagline: string;
  summary: string;
  sections: ModuleSection[];
  formulas: FormulaItem[];
  pitfalls: PitfallItem[];
  bridges: ModuleBridge[];
  defaultLabHint: string;
}

export type CoaModuleMeta = CourseModuleMeta;

export interface QuizQuestion {
  id: string;
  subjectId?: SubjectId;
  moduleId: ModuleId;
  tag: string;
  difficulty: '基础' | '高频' | '压轴';
  question: string;
  options: [string, string, string, string];
  answerIndex: 0 | 1 | 2 | 3;
  explanation: string;
}

export interface StoryStep {
  index: number;
  title: string;
  chapterRef: ModuleId;
  chapterBadge: string;
  subtitle: string;
  description: string;
  keyTakeaway: string;
  signalNote: string;
  highlightNodes: string[];
  activePaths: string[];
  cameraPos: [number, number, number];
  cameraTarget: [number, number, number];
}

export interface GrandStep {
  index: number;
  timeLabel: string;
  subjects: SubjectId[];
  title: string;
  subtitle: string;
  description: string;
  why408Matters: string;
  chapterRef: ModuleId;
  chapterLabel: string;
  highlightNodes: string[];
  activePaths: string[];
  cameraPos: [number, number, number];
  cameraTarget: [number, number, number];
}

export interface InspectedComponent {
  id: string;
  title: string;
  badge: string;
  accent: string;
  summary: string;
  specs: string[];
  examTip?: string;
  jumpToModule?: ModuleId;
  jumpLabel?: string;
}

export type SignalColorKey = 'addr' | 'data' | 'ctrl' | 'alert' | 'cache';

export const SIGNAL_COLORS: Record<SignalColorKey, string> = {
  addr: '#2563eb',
  data: '#059669',
  ctrl: '#d97706',
  alert: '#e11d48',
  cache: '#7c3aed',
};
