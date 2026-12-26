import React from 'react';
import { ArrowRight, Pause, Play, SkipBack, SkipForward } from 'lucide-react';
import { useAppStore } from '../../../store/useAppStore';
import { DS_STORY_STEPS } from '../../../data/dsStorySteps';

export const DsStoryPanel: React.FC = () => {
  const { stepIndex, autoPlay } = useAppStore((s) => s.dsStoryState);
  const update = useAppStore((s) => s.updateDsStory);
  const setActiveModule = useAppStore((s) => s.setActiveModule);

  const step = DS_STORY_STEPS[Math.min(stepIndex, DS_STORY_STEPS.length - 1)];

  return (
    <div className="space-y-3 text-xs">
      <div className="rounded-xl border border-emerald-200 dark:border-emerald-500/30 bg-emerald-50/70 dark:bg-emerald-950/20 p-3 space-y-2.5">
        <div className="flex items-center justify-between">
          <span className="font-bold text-emerald-800 dark:text-emerald-300">步骤 {step.index + 1} / {DS_STORY_STEPS.length}</span>
          <span className="px-2 py-0.5 rounded bg-white dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-transparent text-[10px] font-semibold">
            {step.chapterBadge}
          </span>
        </div>
        <div className="text-sm font-bold text-slate-900 dark:text-white">{step.title}</div>
        <div className="font-mono text-[11px] text-blue-700 dark:text-sky-300 font-semibold">{step.subtitle}</div>
        <p className="text-slate-700 dark:text-slate-200 leading-relaxed">{step.description}</p>
        <div className="rounded-lg bg-white dark:bg-slate-950/70 border border-emerald-200 dark:border-slate-700/60 p-2 text-[11px] text-amber-900 dark:text-amber-200">
          ★ 考点速记：{step.keyTakeaway}
        </div>
        <div className="text-[10px] text-slate-500 dark:text-slate-400">信号说明：{step.signalNote}</div>

        <div className="flex items-center gap-1.5 pt-1">
          <button
            onClick={() => update({ stepIndex: Math.max(0, stepIndex - 1), autoPlay: false })}
            className="p-2 rounded-lg bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 hover:border-slate-400 text-slate-700 dark:text-slate-200"
            title="上一步"
            aria-label="上一步"
          >
            <SkipBack className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => update({ autoPlay: !autoPlay })}
            className={`flex-1 py-2 rounded-lg border font-semibold flex items-center justify-center gap-1.5 transition ${
              autoPlay
                ? 'bg-emerald-600 border-emerald-600 text-white'
                : 'bg-emerald-600 border-emerald-600 text-white hover:bg-emerald-700'
            }`}
          >
            {autoPlay ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            {autoPlay ? '暂停漫游' : '自动漫游全书'}
          </button>
          <button
            onClick={() => update({ stepIndex: (stepIndex + 1) % DS_STORY_STEPS.length, autoPlay: false })}
            className="p-2 rounded-lg bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 hover:border-slate-400 text-slate-700 dark:text-slate-200"
            title="下一步"
            aria-label="下一步"
          >
            <SkipForward className="w-3.5 h-3.5" />
          </button>
        </div>

        <button
          onClick={() => setActiveModule(step.chapterRef, 'lab')}
          className="w-full py-1.5 rounded-lg bg-slate-900 dark:bg-slate-800 text-white hover:bg-slate-800 text-[11px] font-medium flex items-center justify-center gap-1"
        >
          进入 {step.chapterBadge} 专项实验 <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      <div className="space-y-1">
        {DS_STORY_STEPS.map((st) => (
          <button
            key={st.index}
            onClick={() => update({ stepIndex: st.index, autoPlay: false })}
            className={`w-full text-left px-2.5 py-2 rounded-lg border flex items-center justify-between gap-2 transition ${
              st.index === stepIndex
                ? 'bg-emerald-50 dark:bg-emerald-500/20 border-emerald-400 text-emerald-900 dark:text-white font-semibold'
                : 'bg-white dark:bg-slate-900/50 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:text-slate-900'
            }`}
          >
            <span className="truncate">{st.index + 1}. {st.title}</span>
            <span className="text-[10px] font-mono text-slate-400 shrink-0">{st.chapterBadge}</span>
          </button>
        ))}
      </div>
    </div>
  );
};
