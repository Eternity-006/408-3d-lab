import React from 'react';
import {
  Activity,
  Award,
  BarChart2,
  Binary,
  BookOpen,
  ChevronRight,
  Compass,
  Cpu,
  FolderTree,
  GitCompare,
  GitFork,
  Globe,
  HardDrive,
  HardDriveDownload,
  Layers,
  List,
  ListTree,
  Lock,
  MemoryStick,
  Network,
  Route,
  Scale,
  Search,
  Server,
  Share2,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Waves,
  Workflow,
  X,
} from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { SUBJECTS } from '../../data/subjects';
import { COA_MODULES } from '../../data/coaModules';
import { CN_MODULES } from '../../data/cnModules';
import { DS_MODULES } from '../../data/dsModules';
import { OS_MODULES } from '../../data/osModules';
import { ModuleId } from '../../types/course';

const ICON_CLS = 'w-[15px] h-[15px]';

const MODULE_ICONS: Record<ModuleId, React.ReactNode> = {
  overview: <BookOpen className={ICON_CLS} />,
  alu: <Binary className={ICON_CLS} />,
  memory: <HardDrive className={ICON_CLS} />,
  instruction: <ListTree className={ICON_CLS} />,
  cpu: <Cpu className={ICON_CLS} />,
  bus: <Network className={ICON_CLS} />,
  io: <Activity className={ICON_CLS} />,
  story: <Sparkles className={ICON_CLS} />,
  cn_arch: <Globe className={ICON_CLS} />,
  cn_phy: <Waves className={ICON_CLS} />,
  cn_link: <GitCompare className={ICON_CLS} />,
  cn_net: <Route className={ICON_CLS} />,
  cn_trans: <ShieldCheck className={ICON_CLS} />,
  cn_app: <Server className={ICON_CLS} />,
  cn_story: <Sparkles className={ICON_CLS} />,
  ds_linear: <List className={ICON_CLS} />,
  ds_stack_kmp: <Layers className={ICON_CLS} />,
  ds_tree: <GitFork className={ICON_CLS} />,
  ds_balanced: <Scale className={ICON_CLS} />,
  ds_graph: <Share2 className={ICON_CLS} />,
  ds_search: <Search className={ICON_CLS} />,
  ds_sort: <BarChart2 className={ICON_CLS} />,
  ds_story: <Sparkles className={ICON_CLS} />,
  os_proc: <Workflow className={ICON_CLS} />,
  os_sync: <Lock className={ICON_CLS} />,
  os_deadlock: <ShieldAlert className={ICON_CLS} />,
  os_mem: <MemoryStick className={ICON_CLS} />,
  os_file: <FolderTree className={ICON_CLS} />,
  os_io_boot: <HardDriveDownload className={ICON_CLS} />,
  os_story: <Sparkles className={ICON_CLS} />,
  grand_408: <Compass className={ICON_CLS} />,
};

const SUBJECT_TITLE: Record<string, { name: string; pts: string; examHint: string }> = {
  coa: { name: '计算机组成原理', pts: '45', examHint: '2020–2025 综合大题' },
  ds: { name: '数据结构', pts: '45', examHint: '2020–2025 第 41 / 42 题' },
  os: { name: '操作系统', pts: '35', examHint: '2020–2025 第 45 / 46 题' },
  cn: { name: '计算机网络', pts: '25', examHint: '2020–2025 第 47 题' },
};

interface FeatureRowProps {
  active: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  title: string;
  sub: string;
  trailing?: React.ReactNode;
}

const FeatureRow: React.FC<FeatureRowProps> = ({ active, onClick, icon, title, sub, trailing }) => (
  <button
    onClick={onClick}
    className={`group relative w-full pl-3 pr-2 py-2.5 text-left flex items-center gap-2.5 transition-colors ${
      active
        ? 'bg-slate-900/[0.045] dark:bg-white/[0.06] text-[#111418] dark:text-[#eceff4]'
        : 'bg-transparent text-slate-700 dark:text-slate-300 hover:bg-slate-900/[0.03] dark:hover:bg-white/[0.04]'
    }`}
  >
    <span
      className={`absolute left-0 top-2 bottom-2 w-[2.5px] rounded-full transition-all duration-300 ease-out-expo ${
        active ? 'bg-[#111418] dark:bg-[#eceff4] opacity-100 scale-y-100' : 'opacity-0 scale-y-50'
      }`}
    />
    <span
      className={`w-5 h-5 flex items-center justify-center shrink-0 ${
        active ? 'text-[#111418] dark:text-[#eceff4]' : 'text-slate-500 dark:text-slate-400 group-hover:text-slate-800 dark:group-hover:text-slate-200'
      }`}
    >
      {icon}
    </span>
    <span className="min-w-0 flex-1">
      <span className="block text-[12.5px] font-semibold tracking-tight truncate">{title}</span>
      <span className="block text-[10.5px] text-slate-500 dark:text-slate-400 truncate">{sub}</span>
    </span>
    {trailing ?? (
      <ChevronRight
        className={`w-3.5 h-3.5 shrink-0 transition-transform duration-300 ease-out-expo ${
          active ? 'text-slate-600 dark:text-slate-300 translate-x-0.5' : 'text-slate-300 dark:text-slate-600 group-hover:translate-x-0.5'
        }`}
      />
    )}
  </button>
);

export const LeftSidebar: React.FC = () => {
  const leftCollapsed = useAppStore((s) => s.leftCollapsed);
  const activeSubject = useAppStore((s) => s.activeSubject);
  const activeModule = useAppStore((s) => s.activeModule);
  const setActiveModule = useAppStore((s) => s.setActiveModule);
  const setActiveSubject = useAppStore((s) => s.setActiveSubject);
  const setLeftCollapsed = useAppStore((s) => s.setLeftCollapsed);
  const masteryMap = useAppStore((s) => s.masteryMap);
  const setPastExamsModalOpen = useAppStore((s) => s.setPastExamsModalOpen);

  if (leftCollapsed) return null;

  const closeIfCompact = () => {
    if (typeof window !== 'undefined' && window.innerWidth < 1024) {
      setLeftCollapsed(true);
    }
  };

  const selectModule = (id: ModuleId, tab?: 'guide' | 'lab' | 'quiz') => {
    setActiveModule(id, tab);
    closeIfCompact();
  };

  const isCn = activeSubject === 'cn';
  const isDs = activeSubject === 'ds';
  const isOs = activeSubject === 'os';
  const moduleList = isCn ? CN_MODULES : isDs ? DS_MODULES : isOs ? OS_MODULES : COA_MODULES;
  const storyId: ModuleId = isCn ? 'cn_story' : isDs ? 'ds_story' : isOs ? 'os_story' : 'story';
  const storyModule = moduleList.find((m) => m.id === storyId)!;
  const chapters = moduleList.filter((m) => m.id !== storyId);
  const subj = SUBJECT_TITLE[activeSubject];

  const mastered = moduleList.filter((m) => masteryMap[m.id] === 'mastered').length;
  const fuzzy = moduleList.filter((m) => masteryMap[m.id] === 'fuzzy').length;
  const forgot = moduleList.filter((m) => masteryMap[m.id] === 'forgot').length;
  const total = moduleList.length;

  const dotColor = (id: ModuleId) => {
    const st = masteryMap[id];
    if (st === 'mastered') return 'bg-emerald-500';
    if (st === 'fuzzy') return 'bg-amber-400';
    if (st === 'forgot') return 'bg-rose-500';
    return 'bg-slate-200 dark:bg-white/15';
  };

  return (
    <>
      {/* Mobile / Tablet backdrop overlay */}
      <div
        onClick={() => setLeftCollapsed(true)}
        onPointerDown={(e) => e.stopPropagation()}
        onTouchStart={(e) => e.stopPropagation()}
        className="lg:hidden fixed inset-0 z-30 bg-slate-950/35 dark:bg-black/60 backdrop-blur-[2px] animate-overlay-in"
      />
      <aside
        onPointerDown={(e) => e.stopPropagation()}
        onTouchStart={(e) => e.stopPropagation()}
        className="fixed inset-y-0 left-0 z-40 w-[84vw] max-w-[300px] shadow-float animate-slide-in-left lg:animate-none lg:static lg:inset-auto lg:z-20 lg:w-[248px] lg:shadow-none shrink-0 chrome-surface border-r flex flex-col overflow-hidden"
      >
        {/* Mobile close header + embedded 4-subject switcher */}
        <div className="lg:hidden px-3 pt-3 pb-2 border-b border-slate-900/[0.06] dark:border-white/[0.06] space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-[12.5px] font-semibold text-slate-900 dark:text-white">选择科目与章节</span>
            <button
              onClick={() => setLeftCollapsed(true)}
              className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-500 hover:bg-slate-900/[0.06] dark:hover:bg-white/10"
              aria-label="关闭目录"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="md:hidden grid grid-cols-4 gap-1 p-1 rounded-xl bg-slate-900/[0.045] dark:bg-white/[0.06]">
            {SUBJECTS.map((sub) => {
              const cur = activeModule !== 'grand_408' && sub.id === activeSubject;
              return (
                <button
                  key={sub.id}
                  onClick={() => setActiveSubject(sub.id)}
                  className={`h-8 rounded-lg text-[11px] font-medium whitespace-nowrap ${
                    cur
                      ? 'bg-white dark:bg-white/[0.14] text-slate-900 dark:text-white shadow-soft font-semibold'
                      : 'text-slate-500 dark:text-slate-400'
                  }`}
                >
                  {sub.shortName}
                </button>
              );
            })}
          </div>
        </div>

      {/* Subject header with segmented mastery bar */}
      <div key={activeSubject} className="px-4 pt-4 pb-3 animate-fade-in">
        <div className="flex items-baseline justify-between">
          <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">当前科目</div>
          <div className="text-[10.5px] font-mono text-slate-400 tabular-nums">
            {mastered}/{total} 已掌握
          </div>
        </div>
        <div className="mt-0.5 flex items-baseline gap-1.5">
          <h2 className="text-[17px] font-semibold tracking-tight text-slate-900 dark:text-white">{subj.name}</h2>
          <span className="text-[11px] font-mono text-accent font-semibold">{subj.pts} 分</span>
        </div>
        <div className="mt-2.5 h-1.5 w-full rounded-full bg-slate-900/[0.06] dark:bg-white/[0.08] overflow-hidden flex">
          <div className="h-full bg-emerald-500 transition-all duration-700 ease-out-expo" style={{ width: `${(mastered / total) * 100}%` }} />
          <div className="h-full bg-amber-400 transition-all duration-700 ease-out-expo" style={{ width: `${(fuzzy / total) * 100}%` }} />
          <div className="h-full bg-rose-500 transition-all duration-700 ease-out-expo" style={{ width: `${(forgot / total) * 100}%` }} />
        </div>
      </div>

      {/* Featured entries: quiet Swiss instrument rows with hairline dividers */}
      <div className="border-y border-slate-900/[0.07] dark:border-white/[0.07] divide-y divide-slate-900/[0.06] dark:divide-white/[0.06]">
        <FeatureRow
          active={activeModule === 'grand_408'}
          onClick={() => selectModule('grand_408', 'lab')}
          icon={<Compass className="w-[15px] h-[15px]" />}
          title="四科融汇全景"
          sub="150ms 搜索的一生 · 12 步"
          trailing={
            <span className="grid grid-cols-2 gap-[2px] shrink-0" aria-hidden="true">
              <span className="w-1.5 h-1.5 rounded-full bg-[#1d4ed8] dark:bg-[#60a5fa]" />
              <span className="w-1.5 h-1.5 rounded-full bg-[#047857] dark:bg-[#34d399]" />
              <span className="w-1.5 h-1.5 rounded-full bg-[#6d28d9] dark:bg-[#a78bfa]" />
              <span className="w-1.5 h-1.5 rounded-full bg-[#b45309] dark:bg-[#fbbf24]" />
            </span>
          }
        />
        <FeatureRow
          active={activeModule === storyId}
          onClick={() => selectModule(storyId, 'lab')}
          icon={<Sparkles className="w-[15px] h-[15px]" />}
          title={isCn ? '全网大串联' : '全书大串联'}
          sub={storyModule.title.replace('★ ', '')}
        />
        <FeatureRow
          active={false}
          onClick={() => {
            setPastExamsModalOpen(true);
            closeIfCompact();
          }}
          icon={<Award className="w-[15px] h-[15px]" />}
          title="近五年真题演练"
          sub={subj.examHint}
          trailing={
            <span className="text-[10px] font-mono font-semibold text-slate-500 dark:text-slate-400 tabular-nums">
              06
            </span>
          }
        />
      </div>

      {/* Chapters */}
      <div className="flex-1 overflow-y-auto px-2 pt-3 pb-2">
        <div className="px-2 pb-1.5 text-[10.5px] font-medium uppercase tracking-[0.08em] text-slate-400 dark:text-slate-500">
          考纲章节
        </div>
        <div key={activeSubject} className="space-y-px stagger">
          {chapters.map((m, idx) => {
            const active = activeModule === m.id;
            return (
              <button
                key={m.id}
                onClick={() => selectModule(m.id)}
                className={`group relative w-full rounded-[10px] pl-2.5 pr-2 py-2 text-left flex items-center gap-2.5 ${
                  active
                    ? 'bg-accent/[0.08] dark:bg-accent/[0.14]'
                    : 'hover:bg-slate-900/[0.04] dark:hover:bg-white/[0.05]'
                }`}
              >
                <span
                  className={`absolute left-0 top-2 bottom-2 w-[3px] rounded-full bg-accent transition-all duration-300 ease-out-expo ${
                    active ? 'opacity-100 scale-y-100' : 'opacity-0 scale-y-50'
                  }`}
                />
                <span
                  className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${
                    active
                      ? 'bg-accent text-white shadow-[0_4px_10px_-4px_rgb(var(--accent-rgb)/0.7)]'
                      : 'bg-slate-900/[0.04] text-slate-500 group-hover:text-slate-700 dark:bg-white/[0.06] dark:text-slate-400'
                  }`}
                >
                  {MODULE_ICONS[m.id]}
                </span>
                <span className="min-w-0 flex-1">
                  <span
                    className={`block text-[12.5px] leading-snug truncate ${
                      active ? 'font-semibold text-slate-900 dark:text-white' : 'font-medium text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    {m.title}
                  </span>
                  <span className="block text-[10.5px] text-slate-400 dark:text-slate-500 truncate">
                    <span className="font-mono">{String(idx + 1).padStart(2, '0')}</span>
                    <span className="mx-1">·</span>
                    {m.weightLabel}
                  </span>
                </span>
                <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${dotColor(m.id)}`} title="复习掌握度" />
              </button>
            );
          })}
        </div>
      </div>

      <div className="px-4 py-2.5 border-t border-slate-900/[0.06] dark:border-white/[0.06] text-[10.5px] text-slate-500 dark:text-slate-400 flex items-center justify-between safe-bottom lg:pb-2.5">
        <span className="flex items-center gap-1.5"><span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />已掌握</span>
        <span className="flex items-center gap-1.5"><span className="w-1.5 h-1.5 rounded-full bg-amber-400" />模糊</span>
        <span className="flex items-center gap-1.5"><span className="w-1.5 h-1.5 rounded-full bg-rose-500" />遗忘</span>
      </div>
    </aside>
    </>
  );
};
