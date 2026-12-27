import React, { useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Award,
  BookOpen,
  ChevronDown,
  ChevronUp,
  FlaskConical,
  HelpCircle,
  X,
} from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { COA_MODULES } from '../../data/coaModules';
import { CN_MODULES } from '../../data/cnModules';
import { DS_MODULES } from '../../data/dsModules';
import { OS_MODULES } from '../../data/osModules';
import { PAST_EXAMS } from '../../data/pastExams';
import { CN_PAST_EXAMS } from '../../data/cnPastExams';
import { DS_PAST_EXAMS } from '../../data/dsPastExams';
import { OS_PAST_EXAMS } from '../../data/osPastExams';
import { MasteryStatus } from '../../types/course';
import { Ch1PerfLab } from '../labs/Ch1PerfLab';
import { Ch2AluLab } from '../labs/Ch2AluLab';
import { Ch3MemoryLab } from '../labs/Ch3MemoryLab';
import { Ch4InstLab } from '../labs/Ch4InstLab';
import { Ch5CpuLab } from '../labs/Ch5CpuLab';
import { Ch6BusLab } from '../labs/Ch6BusLab';
import { Ch7IoLab } from '../labs/Ch7IoLab';
import { StoryControlPanel } from '../labs/StoryControlPanel';
import { Cn1ArchLab } from '../labs/cn/Cn1ArchLab';
import { Cn2PhyLab } from '../labs/cn/Cn2PhyLab';
import { Cn3LinkLab } from '../labs/cn/Cn3LinkLab';
import { Cn4NetLab } from '../labs/cn/Cn4NetLab';
import { Cn5TransLab } from '../labs/cn/Cn5TransLab';
import { Cn6AppLab } from '../labs/cn/Cn6AppLab';
import { CnStoryPanel } from '../labs/cn/CnStoryPanel';
import { Ds1LinearLab } from '../labs/ds/Ds1LinearLab';
import { Ds2StackKmpLab } from '../labs/ds/Ds2StackKmpLab';
import { Ds3TreeLab } from '../labs/ds/Ds3TreeLab';
import { Ds4BalancedLab } from '../labs/ds/Ds4BalancedLab';
import { Ds5GraphLab } from '../labs/ds/Ds5GraphLab';
import { Ds6SearchLab } from '../labs/ds/Ds6SearchLab';
import { Ds7SortLab } from '../labs/ds/Ds7SortLab';
import { DsStoryPanel } from '../labs/ds/DsStoryPanel';
import { Os1ProcLab } from '../labs/os/Os1ProcLab';
import { Os2SyncLab } from '../labs/os/Os2SyncLab';
import { Os3DeadlockLab } from '../labs/os/Os3DeadlockLab';
import { Os4MemLab } from '../labs/os/Os4MemLab';
import { Os5FileLab } from '../labs/os/Os5FileLab';
import { Os6IoBootLab } from '../labs/os/Os6IoBootLab';
import { OsStoryPanel } from '../labs/os/OsStoryPanel';
import { Grand408Panel } from '../labs/Grand408Panel';
import { GRAND_408_MODULE } from '../../data/grand408Steps';
import { QuizPanel } from './QuizPanel';

const ALL_MODULES = [...COA_MODULES, ...CN_MODULES, ...DS_MODULES, ...OS_MODULES, GRAND_408_MODULE];
const ALL_EXAMS = [...PAST_EXAMS, ...CN_PAST_EXAMS, ...DS_PAST_EXAMS, ...OS_PAST_EXAMS];

const TABS = [
  { id: 'guide' as const, label: '串讲考点', icon: <BookOpen className="w-3.5 h-3.5" /> },
  { id: 'lab' as const, label: '3D 实验台', icon: <FlaskConical className="w-3.5 h-3.5" /> },
  { id: 'quiz' as const, label: '闪卡自测', icon: <HelpCircle className="w-3.5 h-3.5" /> },
];

const LabSwitcher: React.FC<{ moduleId: string }> = ({ moduleId }) => {
  switch (moduleId) {
    case 'overview':
      return <Ch1PerfLab />;
    case 'alu':
      return <Ch2AluLab />;
    case 'memory':
      return <Ch3MemoryLab />;
    case 'instruction':
      return <Ch4InstLab />;
    case 'cpu':
      return <Ch5CpuLab />;
    case 'bus':
      return <Ch6BusLab />;
    case 'io':
      return <Ch7IoLab />;
    case 'story':
      return <StoryControlPanel />;
    case 'cn_arch':
      return <Cn1ArchLab />;
    case 'cn_phy':
      return <Cn2PhyLab />;
    case 'cn_link':
      return <Cn3LinkLab />;
    case 'cn_net':
      return <Cn4NetLab />;
    case 'cn_trans':
      return <Cn5TransLab />;
    case 'cn_app':
      return <Cn6AppLab />;
    case 'cn_story':
      return <CnStoryPanel />;
    case 'ds_linear':
      return <Ds1LinearLab />;
    case 'ds_stack_kmp':
      return <Ds2StackKmpLab />;
    case 'ds_tree':
      return <Ds3TreeLab />;
    case 'ds_balanced':
      return <Ds4BalancedLab />;
    case 'ds_graph':
      return <Ds5GraphLab />;
    case 'ds_search':
      return <Ds6SearchLab />;
    case 'ds_sort':
      return <Ds7SortLab />;
    case 'ds_story':
      return <DsStoryPanel />;
    case 'os_proc':
      return <Os1ProcLab />;
    case 'os_sync':
      return <Os2SyncLab />;
    case 'os_deadlock':
      return <Os3DeadlockLab />;
    case 'os_mem':
      return <Os4MemLab />;
    case 'os_file':
      return <Os5FileLab />;
    case 'os_io_boot':
      return <Os6IoBootLab />;
    case 'os_story':
      return <OsStoryPanel />;
    case 'grand_408':
      return <Grand408Panel />;
    default:
      return <Ch1PerfLab />;
  }
};

export const RightInspector: React.FC = () => {
  const rightCollapsed = useAppStore((s) => s.rightCollapsed);
  const setRightCollapsed = useAppStore((s) => s.setRightCollapsed);
  const activeModule = useAppStore((s) => s.activeModule);
  const inspectorTab = useAppStore((s) => s.inspectorTab);
  const setInspectorTab = useAppStore((s) => s.setInspectorTab);
  const setActiveModule = useAppStore((s) => s.setActiveModule);
  const masteryMap = useAppStore((s) => s.masteryMap);
  const setMastery = useAppStore((s) => s.setMastery);
  const activeExamId = useAppStore((s) => s.activeExamId);
  const setActiveExamId = useAppStore((s) => s.setActiveExamId);
  const [examQaOpen, setExamQaOpen] = useState(true);

  if (rightCollapsed) return null;

  const meta = ALL_MODULES.find((m) => m.id === activeModule) ?? COA_MODULES[0];
  const currentMastery = masteryMap[meta.id];
  const activeExam = activeExamId ? ALL_EXAMS.find((e) => e.id === activeExamId) : null;
  const tabIndex = Math.max(0, TABS.findIndex((t) => t.id === inspectorTab));

  const masteryBtns: { id: MasteryStatus; label: string; dot: string; activeCls: string }[] = [
    {
      id: 'forgot',
      label: '遗忘',
      dot: 'bg-rose-500',
      activeCls: 'bg-rose-500/12 text-rose-700 ring-1 ring-inset ring-rose-500/35 dark:bg-rose-500/20 dark:text-rose-200',
    },
    {
      id: 'fuzzy',
      label: '模糊',
      dot: 'bg-amber-400',
      activeCls: 'bg-amber-500/14 text-amber-800 ring-1 ring-inset ring-amber-500/35 dark:bg-amber-500/20 dark:text-amber-200',
    },
    {
      id: 'mastered',
      label: '已掌握',
      dot: 'bg-emerald-500',
      activeCls: 'bg-emerald-500/12 text-emerald-700 ring-1 ring-inset ring-emerald-500/35 dark:bg-emerald-500/20 dark:text-emerald-200',
    },
  ];

  return (
    <>
      {/* Mobile / Tablet backdrop overlay */}
      <div
        onClick={() => setRightCollapsed(true)}
        onPointerDown={(e) => e.stopPropagation()}
        onTouchStart={(e) => e.stopPropagation()}
        className="lg:hidden fixed inset-0 z-30 bg-slate-950/35 dark:bg-black/60 backdrop-blur-[2px] animate-overlay-in"
      />
      <aside
        onPointerDown={(e) => e.stopPropagation()}
        onTouchStart={(e) => e.stopPropagation()}
        className="fixed inset-x-0 bottom-0 h-[76dvh] rounded-t-3xl border-t shadow-float z-40 animate-sheet-up md:animate-slide-in-right md:inset-x-auto md:inset-y-0 md:right-0 md:h-auto md:w-[390px] md:rounded-none md:border-t-0 md:border-l lg:animate-none lg:static lg:inset-auto lg:z-20 lg:w-[364px] xl:w-[396px] lg:shadow-none shrink-0 chrome-surface flex flex-col overflow-hidden"
      >
        {/* Mobile bottom-sheet grabber pill */}
        <div className="md:hidden pt-2.5 pb-1 flex justify-center shrink-0" onClick={() => setRightCollapsed(true)}>
          <span className="w-10 h-1 rounded-full bg-slate-300 dark:bg-white/20" />
        </div>

      {/* Module Header */}
      <div key={meta.id} className="px-4 pt-2 md:pt-4 pb-3 border-b border-slate-900/[0.06] dark:border-white/[0.06] space-y-2.5 animate-fade-in">
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 text-[10.5px] font-mono font-semibold px-2 py-0.5 rounded-full bg-accent/[0.09] text-accent">
            <span className="w-1.5 h-1.5 rounded-full bg-accent" />
            {meta.code} · {meta.weightLabel}
          </span>
          <button
            onClick={() => setRightCollapsed(true)}
            className="lg:hidden w-7 h-7 rounded-lg flex items-center justify-center text-slate-500 hover:bg-slate-900/[0.06] dark:hover:bg-white/10"
            aria-label="收起面板"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="space-y-1">
          <h2 className="text-[15.5px] font-semibold text-slate-900 dark:text-white tracking-tight leading-snug">
            {meta.title}
          </h2>
          <p className="text-[11.5px] text-slate-500 dark:text-slate-400 leading-relaxed">{meta.tagline}</p>
        </div>

        {/* Sliding Segmented 3-Tab Control */}
        <div className="relative grid grid-cols-3 p-[3px] rounded-[11px] bg-slate-900/[0.045] dark:bg-white/[0.06]">
          <span
            className="absolute top-[3px] bottom-[3px] left-[3px] w-[calc((100%-6px)/3)] rounded-[8px] bg-white dark:bg-white/[0.12] shadow-soft transition-transform duration-300 ease-out-expo"
            style={{ transform: `translateX(${tabIndex * 100}%)` }}
          />
          {TABS.map((t) => {
            const active = inspectorTab === t.id;
            return (
              <button
                key={t.id}
                onClick={() => setInspectorTab(t.id)}
                className={`relative z-10 h-7 rounded-[8px] text-[11.5px] font-medium flex items-center justify-center gap-1.5 ${
                  active
                    ? 'text-slate-900 dark:text-white font-semibold'
                    : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
                }`}
              >
                <span className={active ? 'text-accent' : ''}>{t.icon}</span>
                {t.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Scrollable Body */}
      <div className="flex-1 overflow-y-auto p-4">
        <div key={`${meta.id}-${inspectorTab}`} className="animate-fade-up">
          {inspectorTab === 'guide' && (
            <div className="divide-y divide-slate-900/[0.07] dark:divide-white/[0.08] text-[12px]">
              {/* Lead summary + inline action */}
              <div className="pb-4 space-y-3">
                <p className="text-slate-700 dark:text-slate-300 leading-[1.7]">{meta.summary}</p>
                <div className="flex items-center justify-between gap-3 pt-1">
                  <span className="text-[11px] text-slate-500 dark:text-slate-400 leading-snug">{meta.defaultLabHint}</span>
                  <button
                    onClick={() => setInspectorTab('lab')}
                    className="shrink-0 h-7 px-3 rounded-lg bg-[#111418] dark:bg-[#eceff4] text-white dark:text-[#0a0c10] text-[11px] font-semibold hover:opacity-90"
                  >
                    去实验
                  </button>
                </div>
              </div>

              {/* Open editorial sections with hairline dividers */}
              {meta.sections.map((sec, si) => (
                <section key={si} className="py-4 space-y-2">
                  <div className="flex items-baseline gap-2">
                    <span className="font-mono text-[10px] text-slate-400 dark:text-slate-500 tabular-nums">
                      {String(si + 1).padStart(2, '0')}
                    </span>
                    <h3 className="font-semibold text-[12.5px] text-[#111418] dark:text-[#eceff4] tracking-tight">
                      {sec.title}
                    </h3>
                  </div>
                  <ul className="space-y-1.5 text-[11.5px] text-slate-600 dark:text-slate-300 list-disc pl-6 marker:text-slate-300 dark:marker:text-slate-600 leading-[1.68]">
                    {sec.points.map((pt, pi) => (
                      <li key={pi}>{pt}</li>
                    ))}
                  </ul>
                </section>
              ))}

              {/* Left-bordered monospace formula blocks */}
              {meta.formulas.length > 0 && (
                <section className="py-4 space-y-2.5">
                  <div className="text-[10.5px] font-mono font-semibold uppercase tracking-[0.08em] text-emerald-700 dark:text-emerald-400">
                    Formulas · 必背核心公式
                  </div>
                  <div className="space-y-2.5">
                    {meta.formulas.map((f, fi) => (
                      <div
                        key={fi}
                        className="pl-3 py-1 border-l-2 border-l-emerald-600 dark:border-l-emerald-400 space-y-0.5"
                      >
                        <div className="flex items-baseline justify-between gap-2 text-[10.5px]">
                          <span className="font-semibold text-emerald-800 dark:text-emerald-300">{f.label}</span>
                          <span className="text-slate-400 dark:text-slate-500 truncate">{f.note}</span>
                        </div>
                        <div className="font-mono text-[12px] text-[#111418] dark:text-[#eceff4] font-semibold leading-snug">
                          {f.expr}
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {/* Subtle pitfall left-bar entries */}
              {meta.pitfalls.length > 0 && (
                <section className="py-4 space-y-2.5">
                  <div className="text-[10.5px] font-mono font-semibold uppercase tracking-[0.08em] text-rose-700 dark:text-rose-400 flex items-center gap-1.5">
                    <AlertTriangle className="w-3 h-3" />
                    Pitfalls · 408 高频易错
                  </div>
                  <div className="space-y-2.5">
                    {meta.pitfalls.map((p, pi) => (
                      <div
                        key={pi}
                        className={`pl-3 py-0.5 border-l-2 space-y-0.5 ${
                          p.level === 'high'
                            ? 'border-l-rose-500 dark:border-l-rose-400'
                            : 'border-l-amber-500 dark:border-l-amber-400'
                        }`}
                      >
                        <div className="font-semibold text-[#111418] dark:text-[#eceff4] flex items-center gap-1.5 text-[11.5px]">
                          <span
                            className={`text-[9.5px] font-mono font-semibold uppercase ${
                              p.level === 'high'
                                ? 'text-rose-600 dark:text-rose-400'
                                : 'text-amber-700 dark:text-amber-400'
                            }`}
                          >
                            [{p.level === 'high' ? '极易错' : '注意'}]
                          </span>
                          {p.title}
                        </div>
                        <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed">{p.detail}</p>
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {/* Clean hairline jump list rows */}
              {meta.bridges.length > 0 && (
                <section className="pt-4 pb-1 space-y-1">
                  <div className="text-[10.5px] font-mono font-semibold uppercase tracking-[0.08em] text-slate-400 dark:text-slate-500 pb-1">
                    Cross-Links · 关联串联跳转
                  </div>
                  <div className="divide-y divide-slate-900/[0.05] dark:divide-white/[0.06]">
                    {meta.bridges.map((b, bi) => (
                      <button
                        key={bi}
                        onClick={() => setActiveModule(b.target)}
                        className="group w-full text-left py-2.5 px-1 flex items-center justify-between gap-2 hover:bg-slate-900/[0.025] dark:hover:bg-white/[0.03] rounded-md"
                      >
                        <div className="min-w-0">
                          <div className="font-semibold text-[#111418] dark:text-[#eceff4] text-[12px] truncate">{b.label}</div>
                          <div className="text-[10.5px] text-slate-500 dark:text-slate-400 mt-0.5 truncate">{b.reason}</div>
                        </div>
                        <ArrowRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-accent group-hover:translate-x-0.5 transition-all duration-200 shrink-0" />
                      </button>
                    ))}
                  </div>
                </section>
              )}
            </div>
          )}

          {inspectorTab === 'lab' && (
            <div className="space-y-3">
              {activeExam && (
                <div className="rounded-xl bg-rose-50/75 dark:bg-rose-950/25 ring-1 ring-inset ring-rose-500/20 p-3 space-y-2 text-xs animate-scale-in">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-1.5 font-semibold text-rose-800 dark:text-rose-200">
                      <Award className="w-3.5 h-3.5 text-rose-500 shrink-0" />
                      <span>正在演练：{activeExam.year} 408 {activeExam.qNum}</span>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        onClick={() => setExamQaOpen(!examQaOpen)}
                        className="p-0.5 rounded hover:bg-rose-500/10 text-rose-700 dark:text-rose-200"
                        title="展开/收起解析"
                      >
                        {examQaOpen ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                      </button>
                      <button
                        onClick={() => setActiveExamId(null)}
                        className="p-0.5 rounded hover:bg-rose-500/10 text-slate-500 hover:text-slate-900 dark:hover:text-white"
                        title="退出真题卡片"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                  <div className="text-[11.5px] font-semibold text-slate-900 dark:text-white">{activeExam.title}</div>
                  {examQaOpen && (
                    <div className="space-y-1.5 pt-2 border-t border-rose-500/15 text-[11px]">
                      {activeExam.subQuestions.map((sq, i) => (
                        <div key={i} className="space-y-0.5">
                          <div className="text-amber-800 dark:text-amber-300 font-semibold">{sq.q}</div>
                          <div className="text-slate-700 dark:text-slate-200 leading-relaxed">{sq.a}</div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
              <LabSwitcher moduleId={meta.id} />
            </div>
          )}

          {inspectorTab === 'quiz' && <QuizPanel />}
        </div>
      </div>

      {/* Mastery Status Footer */}
      <div className="px-4 py-2.5 border-t border-slate-900/[0.06] dark:border-white/[0.06] flex items-center gap-2 safe-bottom lg:pb-2.5">
        <span className="text-[11px] font-medium text-slate-400 dark:text-slate-500 shrink-0">掌握度</span>
        <div className="flex-1 grid grid-cols-3 gap-1">
          {masteryBtns.map((b) => {
            const selected = currentMastery === b.id;
            return (
              <button
                key={b.id}
                onClick={() => setMastery(meta.id, b.id)}
                className={`h-8 lg:h-7 rounded-lg text-[11px] font-medium inline-flex items-center justify-center gap-1.5 ${
                  selected
                    ? b.activeCls
                    : 'bg-slate-900/[0.035] dark:bg-white/[0.05] text-slate-600 dark:text-slate-400 hover:bg-slate-900/[0.065] dark:hover:bg-white/[0.09]'
                }`}
              >
                <span className={`w-1.5 h-1.5 rounded-full ${b.dot} ${selected ? 'opacity-100' : 'opacity-45'}`} />
                {b.label}
              </button>
            );
          })}
        </div>
      </div>
    </aside>
    </>
  );
};
