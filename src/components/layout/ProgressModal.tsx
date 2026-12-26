import React, { useEffect, useState } from 'react';
import { RotateCcw, X } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { COA_MODULES } from '../../data/coaModules';
import { CN_MODULES } from '../../data/cnModules';
import { DS_MODULES } from '../../data/dsModules';
import { OS_MODULES } from '../../data/osModules';
import { QUIZ_QUESTIONS } from '../../data/quizzes';
import { CN_QUIZ_QUESTIONS } from '../../data/cnQuizzes';
import { DS_QUIZ_QUESTIONS } from '../../data/dsQuizzes';
import { OS_QUIZ_QUESTIONS } from '../../data/osQuizzes';
import { SUBJECTS } from '../../data/subjects';

export const ProgressModal: React.FC = () => {
  const open = useAppStore((s) => s.progressModalOpen);
  const setOpen = useAppStore((s) => s.setProgressModalOpen);
  const activeSubject = useAppStore((s) => s.activeSubject);
  const masteryMap = useAppStore((s) => s.masteryMap);
  const quizResults = useAppStore((s) => s.quizResults);
  const setActiveModule = useAppStore((s) => s.setActiveModule);
  const resetProgress = useAppStore((s) => s.resetProgress);
  const comingSoonSubject = useAppStore((s) => s.comingSoonSubject);
  const setComingSoonSubject = useAppStore((s) => s.setComingSoonSubject);

  const [tab, setTab] = useState<'coa' | 'ds' | 'os' | 'cn'>('coa');

  useEffect(() => {
    if (open) setTab(activeSubject);
  }, [open, activeSubject]);

  const modules = tab === 'cn' ? CN_MODULES : tab === 'ds' ? DS_MODULES : tab === 'os' ? OS_MODULES : COA_MODULES;
  const quizzes = tab === 'cn' ? CN_QUIZ_QUESTIONS : tab === 'ds' ? DS_QUIZ_QUESTIONS : tab === 'os' ? OS_QUIZ_QUESTIONS : QUIZ_QUESTIONS;

  const totalQ = quizzes.length;
  const answeredList = quizzes.map((q) => quizResults[q.id]).filter(Boolean);
  const answeredQ = answeredList.length;
  const correctQ = answeredList.filter((r) => r.correct).length;
  const acc = answeredQ > 0 ? Math.round((correctQ / answeredQ) * 100) : 0;

  const mastered = modules.filter((m) => masteryMap[m.id] === 'mastered').length;
  const fuzzy = modules.filter((m) => masteryMap[m.id] === 'fuzzy').length;
  const forgot = modules.filter((m) => masteryMap[m.id] === 'forgot').length;

  const comingSub = SUBJECTS.find((s) => s.id === comingSoonSubject);

  return (
    <>
      {open && (
        <div className="fixed inset-0 z-50 bg-slate-950/35 dark:bg-black/65 backdrop-blur-[6px] flex items-center justify-center p-2.5 sm:p-4 animate-overlay-in">
          <div className="w-full max-w-2xl max-h-[90dvh] overflow-y-auto glass-panel border border-slate-900/[0.08] dark:border-white/[0.08] rounded-2xl shadow-float animate-scale-in">
            <div className="px-5 py-3.5 border-b border-slate-900/[0.06] dark:border-white/[0.06] flex items-center justify-between gap-2">
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">408 全四科复习进度总看板</h3>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">记录保存在 LocalStorage，已打通计组 / 数据结构 / 操作系统 / 计网</p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <div className="flex p-0.5 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-[11px]">
                  <button onClick={() => setTab('coa')} className={`px-2 py-1 rounded-md font-medium transition ${tab === 'coa' ? 'bg-white dark:bg-sky-500/20 text-slate-900 dark:text-sky-200 shadow-sm' : 'text-slate-500 dark:text-slate-400'}`}>计组({COA_MODULES.length})</button>
                  <button onClick={() => setTab('ds')} className={`px-2 py-1 rounded-md font-medium transition ${tab === 'ds' ? 'bg-white dark:bg-emerald-500/20 text-slate-900 dark:text-emerald-200 shadow-sm' : 'text-slate-500 dark:text-slate-400'}`}>DS({DS_MODULES.length})</button>
                  <button onClick={() => setTab('os')} className={`px-2 py-1 rounded-md font-medium transition ${tab === 'os' ? 'bg-white dark:bg-purple-500/20 text-slate-900 dark:text-purple-200 shadow-sm' : 'text-slate-500 dark:text-slate-400'}`}>OS({OS_MODULES.length})</button>
                  <button onClick={() => setTab('cn')} className={`px-2 py-1 rounded-md font-medium transition ${tab === 'cn' ? 'bg-white dark:bg-sky-500/20 text-slate-900 dark:text-sky-200 shadow-sm' : 'text-slate-500 dark:text-slate-400'}`}>计网({CN_MODULES.length})</button>
                </div>
                <button onClick={() => setOpen(false)} className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 hover:text-slate-900 dark:hover:text-white">
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="p-5 space-y-4">
              <div className="grid grid-cols-4 gap-2 text-center">
                <div className="rounded-xl bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/30 p-3">
                  <div className="text-xl font-bold font-mono text-emerald-700 dark:text-emerald-300">{mastered}</div>
                  <div className="text-[10px] text-slate-600 dark:text-slate-300">已掌握模块</div>
                </div>
                <div className="rounded-xl bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/30 p-3">
                  <div className="text-xl font-bold font-mono text-amber-700 dark:text-amber-300">{fuzzy}</div>
                  <div className="text-[10px] text-slate-600 dark:text-slate-300">模糊待巩固</div>
                </div>
                <div className="rounded-xl bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/30 p-3">
                  <div className="text-xl font-bold font-mono text-rose-700 dark:text-rose-300">{forgot}</div>
                  <div className="text-[10px] text-slate-600 dark:text-slate-300">遗忘需重刷</div>
                </div>
                <div className="rounded-xl bg-blue-50 dark:bg-sky-500/10 border border-blue-200 dark:border-sky-500/30 p-3">
                  <div className="text-xl font-bold font-mono text-blue-700 dark:text-sky-300">{acc}%</div>
                  <div className="text-[10px] text-slate-600 dark:text-slate-300">闪卡 ({answeredQ}/{totalQ})</div>
                </div>
              </div>

              <div className="space-y-1.5 max-h-64 overflow-y-auto pr-1">
                {modules.map((m) => {
                  const st = masteryMap[m.id];
                  const mQs = quizzes.filter((q) => q.moduleId === m.id);
                  const mDone = mQs.filter((q) => quizResults[q.id]).length;
                  return (
                    <button
                      key={m.id}
                      onClick={() => {
                        setActiveModule(m.id);
                        setOpen(false);
                      }}
                      className="w-full rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/70 hover:border-blue-400 px-3 py-2 flex items-center justify-between text-xs transition"
                    >
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-[10px] text-slate-400">{m.code}</span>
                        <span className="font-semibold text-slate-800 dark:text-slate-100">{m.title}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-mono text-slate-500 dark:text-slate-400">题 {mDone}/{mQs.length}</span>
                        <span
                          className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${
                            st === 'mastered'
                              ? 'bg-emerald-100 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-300'
                              : st === 'fuzzy'
                                ? 'bg-amber-100 dark:bg-amber-500/20 text-amber-800 dark:text-amber-300'
                                : st === 'forgot'
                                  ? 'bg-rose-100 dark:bg-rose-500/20 text-rose-700 dark:text-rose-300'
                                  : 'bg-slate-200/80 dark:bg-slate-800 text-slate-500 dark:text-slate-400'
                          }`}
                        >
                          {st === 'mastered' ? '已掌握' : st === 'fuzzy' ? '模糊' : st === 'forgot' ? '遗忘' : '未标记'}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="flex justify-between items-center pt-2 border-t border-slate-200 dark:border-slate-800">
                <button onClick={resetProgress} className="text-xs text-slate-500 hover:text-rose-600 flex items-center gap-1 transition">
                  <RotateCcw className="w-3.5 h-3.5" />
                  清空本地记录
                </button>
                <button onClick={() => setOpen(false)} className="px-4 py-1.5 rounded-lg bg-blue-600 text-white text-xs font-medium hover:bg-blue-700">
                  继续复习
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {comingSub && (
        <div className="fixed inset-0 z-50 bg-slate-950/35 dark:bg-black/65 backdrop-blur-[6px] flex items-center justify-center p-4 animate-overlay-in">
          <div className="w-full max-w-md glass-panel border border-slate-900/[0.08] dark:border-white/[0.08] rounded-2xl overflow-hidden shadow-float animate-scale-in">
            <div className="px-5 py-3.5 border-b border-slate-900/[0.06] dark:border-white/[0.06] flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  408 · {comingSub.name}（规划扩展槽）
                </h3>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">{comingSub.summary}</p>
              </div>
              <button onClick={() => setComingSoonSubject(null)} className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-5 space-y-3 text-xs">
              <div className="text-slate-700 dark:text-slate-300 font-semibold">后续 3D 沙盘规划亮点：</div>
              <ul className="space-y-1.5 list-disc pl-4 text-slate-600 dark:text-slate-300">
                {comingSub.plannedHighlights.map((item, i) => (
                  <li key={i}>{item}</li>
                ))}
              </ul>
              <button onClick={() => setComingSoonSubject(null)} className="w-full py-2 rounded-lg bg-blue-600 text-white font-medium hover:bg-blue-700">
                返回当前 3D 实验室
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
