import React from 'react';
import { ArrowRight, Pause, Play, SkipBack, SkipForward } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { STORY_STEPS } from '../../data/storySteps';

export const StoryControlPanel: React.FC = () => {
  const { stepIndex, autoPlay } = useAppStore((s) => s.storyState);
  const updateStory = useAppStore((s) => s.updateStory);
  const setActiveModule = useAppStore((s) => s.setActiveModule);

  const step = STORY_STEPS[Math.min(stepIndex, STORY_STEPS.length - 1)];

  return (
    <div className="space-y-3 text-xs">
      <div className="rounded-xl border border-amber-200 dark:border-amber-500/30 bg-amber-50/70 dark:bg-amber-950/20 p-3 space-y-2.5">
        <div className="flex items-center justify-between">
          <span className="font-bold text-amber-800 dark:text-amber-300">步骤 {step.index + 1} / {STORY_STEPS.length}</span>
          <span className="px-2 py-0.5 rounded bg-blue-100 dark:bg-sky-500/20 text-blue-800 dark:text-sky-300 text-[10px] font-semibold">{step.chapterBadge}</span>
        </div>
        <div className="text-sm font-bold text-slate-900 dark:text-white">{step.title}</div>
        <div className="font-mono text-[11px] text-emerald-700 dark:text-emerald-300 font-semibold">{step.subtitle}</div>
        <p className="text-slate-700 dark:text-slate-200 leading-relaxed">{step.description}</p>
        <div className="rounded-lg bg-white dark:bg-slate-950/70 border border-amber-200 dark:border-slate-700/60 p-2 text-[11px] text-amber-900 dark:text-amber-200">
          ★ 考点速记：{step.keyTakeaway}
        </div>
        <div className="text-[10px] text-slate-500 dark:text-slate-400">信号说明：{step.signalNote}</div>

        <div className="flex items-center gap-1.5 pt-1">
          <button onClick={() => updateStory({ stepIndex: (stepIndex - 1 + STORY_STEPS.length) % STORY_STEPS.length, autoPlay: false })} className="p-1.5 rounded-md bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200" title="上一步">
            <SkipBack className="w-3.5 h-3.5" />
          </button>
          <button onClick={() => updateStory({ autoPlay: !autoPlay })} className={`flex-1 py-1.5 rounded-md border flex items-center justify-center gap-1.5 font-semibold transition ${autoPlay ? 'bg-emerald-600 border-emerald-600 text-white dark:bg-emerald-500/20 dark:border-emerald-400 dark:text-emerald-200' : 'bg-amber-600 border-amber-600 text-white dark:bg-amber-500/20 dark:border-amber-400 dark:text-amber-200'}`}>
            {autoPlay ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            {autoPlay ? '暂停漫游' : '自动漫游全流程'}
          </button>
          <button onClick={() => updateStory({ stepIndex: (stepIndex + 1) % STORY_STEPS.length, autoPlay: false })} className="p-1.5 rounded-md bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200" title="下一步">
            <SkipForward className="w-3.5 h-3.5" />
          </button>
        </div>

        <button onClick={() => setActiveModule(step.chapterRef, 'lab')} className="w-full py-1.5 rounded-md bg-blue-600 dark:bg-sky-500/15 border border-blue-600 dark:border-sky-400/40 text-white dark:text-sky-300 hover:bg-blue-700 flex items-center justify-center gap-1 font-medium transition">
          进入 {step.chapterBadge} 专项实验室 <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      <div className="space-y-1">
        {STORY_STEPS.map((s) => (
          <button key={s.index} onClick={() => updateStory({ stepIndex: s.index, autoPlay: false })} className={`w-full text-left px-2.5 py-2 rounded-lg border flex items-center justify-between transition ${s.index === stepIndex ? 'bg-amber-50 dark:bg-amber-500/15 border-amber-400 text-slate-900 dark:text-white font-semibold' : 'bg-white dark:bg-slate-900/60 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:border-slate-300'}`}>
            <span className="truncate">
              <span className="font-mono text-amber-600 dark:text-amber-400 mr-1.5">{s.index + 1}.</span>
              {s.title}
            </span>
            <span className="text-[9px] text-slate-400 dark:text-slate-500 shrink-0 ml-2">{s.chapterBadge}</span>
          </button>
        ))}
      </div>
    </div>
  );
};
