import React from 'react';
import {
  ArrowRight,
  Compass,
  Eye,
  Pause,
  Play,
  SkipBack,
  SkipForward,
  Video,
} from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { GRAND_408_STEPS } from '../../data/grand408Steps';
import { SubjectId } from '../../types/course';

const SUBJECT_META: Record<
  SubjectId,
  { label: string; dot: string; activeCls: string }
> = {
  coa: {
    label: '计组 COA',
    dot: 'bg-blue-500',
    activeCls: 'bg-blue-500/[0.1] text-blue-700 ring-1 ring-inset ring-blue-500/35 dark:bg-blue-500/20 dark:text-blue-200',
  },
  ds: {
    label: '数据结构 DS',
    dot: 'bg-emerald-500',
    activeCls: 'bg-emerald-500/[0.1] text-emerald-700 ring-1 ring-inset ring-emerald-500/35 dark:bg-emerald-500/20 dark:text-emerald-200',
  },
  os: {
    label: '操作系统 OS',
    dot: 'bg-violet-500',
    activeCls: 'bg-violet-500/[0.1] text-violet-700 ring-1 ring-inset ring-violet-500/35 dark:bg-violet-500/20 dark:text-violet-200',
  },
  cn: {
    label: '计网 CN',
    dot: 'bg-amber-500',
    activeCls: 'bg-amber-500/[0.12] text-amber-800 ring-1 ring-inset ring-amber-500/35 dark:bg-amber-500/20 dark:text-amber-200',
  },
};

export const Grand408Panel: React.FC = () => {
  const { stepIndex, autoPlay, birdEye } = useAppStore((s) => s.grandState);
  const updateGrand = useAppStore((s) => s.updateGrand);
  const setActiveModule = useAppStore((s) => s.setActiveModule);

  const step = GRAND_408_STEPS[Math.min(stepIndex, GRAND_408_STEPS.length - 1)];
  const isSynergy = step.subjects.length >= 2;

  return (
    <div className="space-y-3 text-xs">
      {/* Live 4-Subject Synergy Activation Strip */}
      <div className="rounded-xl bg-white/85 dark:bg-white/[0.03] shadow-hairline dark:ring-1 dark:ring-white/[0.07] p-3 space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-[10.5px] font-mono font-semibold uppercase tracking-[0.06em] text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
            四科实时激活状态
          </span>
          {isSynergy && (
            <span className="inline-flex items-center gap-1.5 text-[9.5px] font-mono font-semibold px-2 py-0.5 rounded-full border border-slate-900/15 dark:border-white/20 bg-white/70 dark:bg-white/[0.06] text-[#111418] dark:text-[#eceff4] animate-scale-in">
              <span className="grid grid-cols-2 gap-[1.5px]" aria-hidden="true">
                <span className="w-1 h-1 rounded-full bg-[#1d4ed8] dark:bg-[#60a5fa]" />
                <span className="w-1 h-1 rounded-full bg-[#047857] dark:bg-[#34d399]" />
                <span className="w-1 h-1 rounded-full bg-[#6d28d9] dark:bg-[#a78bfa]" />
                <span className="w-1 h-1 rounded-full bg-[#b45309] dark:bg-[#fbbf24]" />
              </span>
              跨科联动 ×{step.subjects.length}
            </span>
          )}
        </div>
        <div className="grid grid-cols-2 gap-1.5">
          {(['coa', 'os', 'cn', 'ds'] as SubjectId[]).map((sid) => {
            const meta = SUBJECT_META[sid];
            const active = step.subjects.includes(sid);
            return (
              <div
                key={sid}
                className={`px-2.5 py-1.5 rounded-lg text-[11px] font-semibold flex items-center gap-2 transition-all duration-300 ease-out-expo ${
                  active
                    ? meta.activeCls
                    : 'bg-slate-900/[0.025] dark:bg-white/[0.03] text-slate-400 dark:text-slate-600'
                }`}
              >
                <span
                  className={`w-2 h-2 rounded-full shrink-0 transition-transform ${
                    active ? `${meta.dot} animate-breathe` : 'bg-slate-300 dark:bg-slate-700'
                  }`}
                />
                <span>{meta.label}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Sliding Camera Mode Toggle: Overview vs Step Follow */}
      <div className="relative grid grid-cols-2 p-[3px] rounded-[11px] bg-slate-900/[0.045] dark:bg-white/[0.06]">
        <span
          className="absolute top-[3px] bottom-[3px] left-[3px] w-[calc((100%-6px)/2)] rounded-[8px] bg-white dark:bg-white/[0.12] shadow-soft transition-transform duration-300 ease-out-expo"
          style={{ transform: `translateX(${birdEye ? 0 : 100}%)` }}
        />
        <button
          onClick={() => updateGrand({ birdEye: true })}
          className={`relative z-10 h-7 rounded-[8px] text-[11.5px] font-medium flex items-center justify-center gap-1.5 ${
            birdEye ? 'text-indigo-700 dark:text-indigo-200 font-semibold' : 'text-slate-500 dark:text-slate-400'
          }`}
        >
          <Eye className="w-3.5 h-3.5" />
          全景鸟瞰
        </button>
        <button
          onClick={() => updateGrand({ birdEye: false })}
          className={`relative z-10 h-7 rounded-[8px] text-[11.5px] font-medium flex items-center justify-center gap-1.5 ${
            !birdEye ? 'text-indigo-700 dark:text-indigo-200 font-semibold' : 'text-slate-500 dark:text-slate-400'
          }`}
        >
          <Video className="w-3.5 h-3.5" />
          镜头跟随步骤
        </button>
      </div>

      {/* Current Step Detail Card */}
      <div key={step.index} className="rounded-2xl bg-white dark:bg-white/[0.04] shadow-soft ring-1 ring-inset ring-slate-900/[0.06] dark:ring-white/[0.08] p-3.5 space-y-2.5 animate-fade-up">
        <div className="flex items-center justify-between gap-2">
          <span className="font-mono text-[10.5px] font-semibold px-2 py-0.5 rounded-full bg-indigo-600 text-white">
            t = {step.timeLabel}
          </span>
          <span className="font-mono text-[10.5px] text-slate-400 dark:text-slate-500 tabular-nums">
            步骤 {step.index + 1} / {GRAND_408_STEPS.length}
          </span>
        </div>

        <div className="space-y-1">
          <div className="text-[14px] font-semibold text-slate-900 dark:text-white leading-snug tracking-tight">
            {step.title}
          </div>
          <div className="font-mono text-[10.5px] text-indigo-600 dark:text-indigo-300 font-medium leading-snug">
            {step.subtitle}
          </div>
        </div>
        <p className="text-[11.5px] text-slate-600 dark:text-slate-300 leading-relaxed">{step.description}</p>

        <div className="rounded-xl bg-amber-50/75 dark:bg-amber-950/25 ring-1 ring-inset ring-amber-500/20 p-2.5 space-y-1">
          <div className="text-[10.5px] font-semibold text-amber-800 dark:text-amber-300 flex items-center gap-1.5">
            <Compass className="w-3 h-3" />
            为什么 408 要考这门课？
          </div>
          <p className="text-[11px] text-amber-950/90 dark:text-amber-100 leading-relaxed">{step.why408Matters}</p>
        </div>

        {/* Playback Controls */}
        <div className="flex items-center gap-1.5 pt-0.5">
          <button
            onClick={() => updateGrand({ stepIndex: Math.max(0, stepIndex - 1), autoPlay: false })}
            className="w-9 h-9 rounded-xl bg-slate-900/[0.04] dark:bg-white/[0.06] hover:bg-slate-900/[0.08] dark:hover:bg-white/[0.1] text-slate-700 dark:text-slate-200 flex items-center justify-center"
            title="上一步"
            aria-label="上一步"
          >
            <SkipBack className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => updateGrand({ autoPlay: !autoPlay })}
            className="flex-1 h-9 rounded-xl bg-[#111418] dark:bg-[#eceff4] text-white dark:text-[#0a0c10] hover:opacity-90 font-semibold flex items-center justify-center gap-1.5"
          >
            {autoPlay ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            {autoPlay ? '暂停四科漫游' : '自动漫游 150ms'}
          </button>
          <button
            onClick={() => updateGrand({ stepIndex: (stepIndex + 1) % GRAND_408_STEPS.length, autoPlay: false })}
            className="w-9 h-9 rounded-xl bg-slate-900/[0.04] dark:bg-white/[0.06] hover:bg-slate-900/[0.08] dark:hover:bg-white/[0.1] text-slate-700 dark:text-slate-200 flex items-center justify-center"
            title="下一步"
            aria-label="下一步"
          >
            <SkipForward className="w-3.5 h-3.5" />
          </button>
        </div>

        <button
          onClick={() => setActiveModule(step.chapterRef, 'lab')}
          className="group w-full h-8 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 hover:opacity-90 text-[11px] font-semibold flex items-center justify-center gap-1"
        >
          深入 {step.chapterLabel}
          <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
        </button>
      </div>

      {/* Interactive 12-Step Timeline */}
      <div className="space-y-0.5">
        <div className="text-[10.5px] font-semibold uppercase tracking-[0.06em] text-slate-400 dark:text-slate-500 px-2 pb-1">
          150ms 全栈时间轴
        </div>
        {GRAND_408_STEPS.map((st) => {
          const active = st.index === stepIndex;
          return (
            <button
              key={st.index}
              onClick={() => updateGrand({ stepIndex: st.index, autoPlay: false })}
              className={`relative w-full text-left pl-3 pr-2.5 py-2 rounded-[10px] flex items-center justify-between gap-2 ${
                active
                  ? 'bg-indigo-500/[0.09] dark:bg-indigo-500/[0.18] text-slate-900 dark:text-white font-semibold'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-900/[0.04] dark:hover:bg-white/[0.05] hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              <span
                className={`absolute left-0 top-2 bottom-2 w-[3px] rounded-full bg-indigo-500 transition-all duration-300 ease-out-expo ${
                  active ? 'opacity-100 scale-y-100' : 'opacity-0 scale-y-50'
                }`}
              />
              <div className="flex items-center gap-2 min-w-0">
                <span className="font-mono text-[10px] text-indigo-600 dark:text-indigo-300 shrink-0 w-12 tabular-nums">
                  {st.timeLabel}
                </span>
                <span className="truncate text-[11.5px]">{st.index + 1}. {st.title}</span>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                {st.subjects.map((sub) => (
                  <span
                    key={sub}
                    className={`w-1.5 h-1.5 rounded-full ${SUBJECT_META[sub].dot}`}
                    title={SUBJECT_META[sub].label}
                  />
                ))}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
