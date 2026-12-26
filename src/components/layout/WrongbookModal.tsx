import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  BookMarked,
  CheckCircle2,
  FlaskConical,
  HelpCircle,
  Sparkles,
  Target,
  X,
  XCircle,
} from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { COA_MODULES } from '../../data/coaModules';
import { CN_MODULES } from '../../data/cnModules';
import { DS_MODULES } from '../../data/dsModules';
import { OS_MODULES } from '../../data/osModules';
import { GRAND_408_MODULE, GRAND_408_QUIZZES } from '../../data/grand408Steps';
import { QUIZ_QUESTIONS } from '../../data/quizzes';
import { CN_QUIZ_QUESTIONS } from '../../data/cnQuizzes';
import { DS_QUIZ_QUESTIONS } from '../../data/dsQuizzes';
import { OS_QUIZ_QUESTIONS } from '../../data/osQuizzes';
import { ModuleId, QuizQuestion } from '../../types/course';

const ALL_MODULES = [...COA_MODULES, ...DS_MODULES, ...OS_MODULES, ...CN_MODULES, GRAND_408_MODULE];
const ALL_QUIZZES: QuizQuestion[] = [
  ...QUIZ_QUESTIONS,
  ...DS_QUIZ_QUESTIONS,
  ...OS_QUIZ_QUESTIONS,
  ...CN_QUIZ_QUESTIONS,
  ...GRAND_408_QUIZZES,
];

function getSubBadge(moduleId: ModuleId): { label: string; cls: string } {
  if (moduleId === 'grand_408') {
    return { label: '四科', cls: 'bg-indigo-100 text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-200' };
  }
  if (moduleId.startsWith('ds_')) {
    return { label: 'DS', cls: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-200' };
  }
  if (moduleId.startsWith('os_')) {
    return { label: 'OS', cls: 'bg-purple-100 text-purple-700 dark:bg-purple-500/20 dark:text-purple-200' };
  }
  if (moduleId.startsWith('cn_')) {
    return { label: '计网', cls: 'bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-200' };
  }
  return { label: '计组', cls: 'bg-blue-100 text-blue-700 dark:bg-blue-500/20 dark:text-blue-200' };
}

export const WrongbookModal: React.FC = () => {
  const open = useAppStore((s) => s.wrongbookModalOpen);
  const setOpen = useAppStore((s) => s.setWrongbookModalOpen);
  const quizResults = useAppStore((s) => s.quizResults);
  const masteryMap = useAppStore((s) => s.masteryMap);
  const recordQuizResult = useAppStore((s) => s.recordQuizResult);
  const setMastery = useAppStore((s) => s.setMastery);
  const setActiveModule = useAppStore((s) => s.setActiveModule);

  const [tab, setTab] = useState<'quiz' | 'modules'>('quiz');
  const [practiceMode, setPracticeMode] = useState<'wrong' | 'hard'>('wrong');
  const [sessionQueue, setSessionQueue] = useState<string[]>([]);
  const [sessionIdx, setSessionIdx] = useState(0);
  const [sessionSelection, setSessionSelection] = useState<Record<string, number>>({});

  const wrongQuestions = useMemo(
    () => ALL_QUIZZES.filter((q) => quizResults[q.id] && !quizResults[q.id].correct),
    [quizResults],
  );
  const hardQuestions = useMemo(
    () => ALL_QUIZZES.filter((q) => q.difficulty === '压轴'),
    [],
  );
  const forgotModules = useMemo(
    () => ALL_MODULES.filter((m) => masteryMap[m.id] === 'forgot'),
    [masteryMap],
  );
  const fuzzyModules = useMemo(
    () => ALL_MODULES.filter((m) => masteryMap[m.id] === 'fuzzy'),
    [masteryMap],
  );

  // Initialize session queue snapshot when opening or switching practice mode
  useEffect(() => {
    if (!open) return;
    const wrongIds = ALL_QUIZZES.filter((q) => {
      const r = useAppStore.getState().quizResults[q.id];
      return r && !r.correct;
    }).map((q) => q.id);
    const hardIds = ALL_QUIZZES.filter((q) => q.difficulty === '压轴').map((q) => q.id);

    setSessionSelection({});
    setSessionIdx(0);
    if (practiceMode === 'wrong') {
      setSessionQueue(wrongIds);
    } else {
      setSessionQueue(hardIds);
    }
  }, [open, practiceMode]);

  // Escape to close
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, setOpen]);

  if (!open) return null;

  const activeQId = sessionQueue[Math.min(sessionIdx, Math.max(0, sessionQueue.length - 1))];
  const activeQ = activeQId ? ALL_QUIZZES.find((q) => q.id === activeQId) : undefined;
  const pickedOption = activeQ ? sessionSelection[activeQ.id] : undefined;
  const hasAnsweredNow = pickedOption !== undefined;
  const answeredRightNow = activeQ && hasAnsweredNow && pickedOption === activeQ.answerIndex;

  const handleSelectOption = (q: QuizQuestion, oi: number) => {
    setSessionSelection((prev) => ({ ...prev, [q.id]: oi }));
    recordQuizResult(q.id, oi, oi === q.answerIndex);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/35 dark:bg-black/65 backdrop-blur-[6px] flex items-center justify-center p-2.5 sm:p-4 animate-overlay-in"
      onClick={() => setOpen(false)}
    >
      <div
        className="w-full max-w-3xl max-h-[90dvh] sm:max-h-[86vh] glass-panel border border-slate-900/[0.08] dark:border-white/[0.08] rounded-2xl flex flex-col overflow-hidden shadow-float animate-scale-in"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 py-3.5 border-b border-slate-900/[0.06] dark:border-white/[0.06] flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-rose-500 to-amber-500 flex items-center justify-center shadow-sm shrink-0">
              <Target className="w-4 h-4 text-white" />
            </div>
            <div className="min-w-0">
              <h3 className="text-base font-bold text-slate-900 dark:text-white truncate">
                408 错题本 & 薄弱模块专刷
              </h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                答对的错题会自动移出待巩固清单；也可随时冲刺全四科压轴题
              </p>
            </div>
          </div>
          <button
            onClick={() => setOpen(false)}
            className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 hover:text-slate-900 dark:hover:text-white transition"
            aria-label="关闭错题本"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Summary Stats & Main Tabs */}
        <div className="px-5 py-2.5 border-b border-slate-900/[0.06] dark:border-white/[0.06] bg-slate-50/50 dark:bg-white/[0.02] flex flex-wrap items-center justify-between gap-2 shrink-0">
          <div className="flex p-0.5 rounded-lg bg-slate-200/70 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs">
            <button
              onClick={() => setTab('quiz')}
              className={`px-3 py-1 rounded-md font-semibold flex items-center gap-1.5 transition ${
                tab === 'quiz'
                  ? 'bg-white dark:bg-rose-500/20 text-slate-900 dark:text-rose-200 shadow-sm'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              <BookMarked className="w-3.5 h-3.5" />
              错题与压轴专刷 ({wrongQuestions.length})
            </button>
            <button
              onClick={() => setTab('modules')}
              className={`px-3 py-1 rounded-md font-semibold flex items-center gap-1.5 transition ${
                tab === 'modules'
                  ? 'bg-white dark:bg-amber-500/20 text-slate-900 dark:text-amber-200 shadow-sm'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              <FlaskConical className="w-3.5 h-3.5" />
              薄弱章节清单 ({forgotModules.length + fuzzyModules.length})
            </button>
          </div>

          <div className="flex items-center gap-2 text-[11px] font-mono">
            <span className="px-2 py-0.5 rounded-full bg-rose-50 dark:bg-rose-500/15 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-500/30">
              待攻克 {wrongQuestions.length}
            </span>
            <span className="px-2 py-0.5 rounded-full bg-amber-50 dark:bg-amber-500/15 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-500/30">
              压轴题 {hardQuestions.length}
            </span>
            <span className="px-2 py-0.5 rounded-full bg-purple-50 dark:bg-purple-500/15 text-purple-700 dark:text-purple-300 border border-purple-200 dark:border-purple-500/30">
              薄弱章 {forgotModules.length + fuzzyModules.length}
            </span>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {tab === 'quiz' && (
            <div className="space-y-3.5">
              {/* Sub-mode switcher */}
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setPracticeMode('wrong')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition ${
                    practiceMode === 'wrong'
                      ? 'bg-rose-600 border-rose-600 text-white'
                      : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-rose-400'
                  }`}
                >
                  历史错题本 ({wrongQuestions.length})
                </button>
                <button
                  onClick={() => setPracticeMode('hard')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition flex items-center gap-1 ${
                    practiceMode === 'hard'
                      ? 'bg-indigo-600 border-indigo-600 text-white'
                      : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-indigo-400'
                  }`}
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  四科高频压轴题精选 ({hardQuestions.length})
                </button>
              </div>

              {sessionQueue.length === 0 || !activeQ ? (
                <div className="rounded-2xl border border-emerald-200 dark:border-emerald-500/30 bg-emerald-50/70 dark:bg-emerald-950/20 p-8 text-center space-y-3">
                  <CheckCircle2 className="w-10 h-10 text-emerald-600 dark:text-emerald-400 mx-auto" />
                  <div className="text-sm font-bold text-emerald-900 dark:text-emerald-200">
                    当前没有待重刷的历史错题！
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-300 max-w-md mx-auto leading-relaxed">
                    你在任意章节闪卡或下方「四科高频压轴题精选」中答错的题目，都会自动收入错题本，便于考前集中清零。
                  </p>
                  <button
                    onClick={() => setPracticeMode('hard')}
                    className="px-4 py-2 rounded-lg bg-indigo-600 text-white text-xs font-semibold hover:bg-indigo-700 inline-flex items-center gap-1.5 transition"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    马上挑战四科压轴精选（{hardQuestions.length} 题）
                  </button>
                </div>
              ) : (
                <div className="space-y-3">
                  {/* Progress indicator */}
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-mono text-slate-500 dark:text-slate-400">
                      专刷第 {sessionIdx + 1} / {sessionQueue.length} 题
                    </span>
                    <div className="flex items-center gap-1.5">
                      {(() => {
                        const sb = getSubBadge(activeQ.moduleId);
                        return <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${sb.cls}`}>{sb.label}</span>;
                      })()}
                      <span className="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-[10px] text-slate-600 dark:text-slate-300">
                        {activeQ.tag}
                      </span>
                      <span className="px-2 py-0.5 rounded bg-rose-50 dark:bg-rose-500/20 text-rose-700 dark:text-rose-300 text-[10px] font-semibold">
                        {activeQ.difficulty}
                      </span>
                    </div>
                  </div>

                  {/* Interactive Question Card */}
                  <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900/80 p-4 space-y-3 shadow-sm">
                    <p className="text-sm font-semibold text-slate-900 dark:text-white leading-relaxed">
                      {activeQ.question}
                    </p>

                    <div className="space-y-1.5">
                      {activeQ.options.map((opt, oi) => {
                        const isPicked = pickedOption === oi;
                        const isRight = oi === activeQ.answerIndex;
                        let cls =
                          'border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-950/60 text-slate-800 dark:text-slate-200 hover:border-blue-400';
                        if (hasAnsweredNow) {
                          if (isRight) {
                            cls = 'border-emerald-400 bg-emerald-50 dark:bg-emerald-500/15 text-emerald-900 dark:text-emerald-100 font-medium';
                          } else if (isPicked && !isRight) {
                            cls = 'border-rose-400 bg-rose-50 dark:bg-rose-500/15 text-rose-900 dark:text-rose-100';
                          } else {
                            cls = 'border-slate-200/70 dark:border-slate-800 bg-slate-50/40 dark:bg-slate-950/40 text-slate-400 dark:text-slate-500';
                          }
                        }
                        return (
                          <button
                            key={oi}
                            onClick={() => handleSelectOption(activeQ, oi)}
                            className={`w-full text-left rounded-lg border px-3 py-2 text-xs transition flex items-start gap-2 ${cls}`}
                          >
                            <span className="font-mono font-bold text-slate-500 dark:text-slate-400 shrink-0">
                              {String.fromCharCode(65 + oi)}.
                            </span>
                            <span className="flex-1">{opt}</span>
                            {hasAnsweredNow && isRight && <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />}
                            {hasAnsweredNow && isPicked && !isRight && <XCircle className="w-4 h-4 text-rose-600 shrink-0" />}
                          </button>
                        );
                      })}
                    </div>

                    {hasAnsweredNow && (
                      <div
                        className={`rounded-lg border p-3 text-xs space-y-1.5 ${
                          answeredRightNow
                            ? 'bg-emerald-50/80 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-500/35'
                            : 'bg-rose-50/80 dark:bg-rose-950/30 border-rose-200 dark:border-rose-500/35'
                        }`}
                      >
                        <div className={`font-bold flex items-center gap-1.5 ${answeredRightNow ? 'text-emerald-800 dark:text-emerald-300' : 'text-rose-800 dark:text-rose-300'}`}>
                          {answeredRightNow ? (
                            <>
                              <CheckCircle2 className="w-4 h-4" />
                              {practiceMode === 'wrong'
                                ? '已攻克！本题已实时移出历史错题本'
                                : '回答正确！标准答案 ' + String.fromCharCode(65 + activeQ.answerIndex)}
                            </>
                          ) : (
                            <>
                              <XCircle className="w-4 h-4" />
                              再巩固一下！本题已记录进错题本，标准答案：{String.fromCharCode(65 + activeQ.answerIndex)}
                            </>
                          )}
                        </div>
                        <p className="text-[11px] text-slate-700 dark:text-slate-200 leading-relaxed">
                          {activeQ.explanation}
                        </p>
                      </div>
                    )}

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={() => setSessionIdx((i) => Math.max(0, i - 1))}
                          disabled={sessionIdx === 0}
                          className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs text-slate-700 dark:text-slate-200 disabled:opacity-40 hover:border-slate-400"
                        >
                          上一题
                        </button>
                        <button
                          onClick={() => setSessionIdx((i) => (i + 1) % sessionQueue.length)}
                          className="px-3 py-1.5 rounded-lg bg-slate-900 dark:bg-slate-800 text-white text-xs font-medium hover:bg-slate-800"
                        >
                          下一题
                        </button>
                      </div>
                      <button
                        onClick={() => {
                          setOpen(false);
                          setActiveModule(activeQ.moduleId, 'lab');
                        }}
                        className="px-3 py-1.5 rounded-lg bg-blue-50 dark:bg-sky-500/15 border border-blue-200 dark:border-sky-400/40 text-blue-700 dark:text-sky-200 text-xs font-medium flex items-center gap-1 hover:bg-blue-100 transition"
                      >
                        去本章 3D 实验台复习 <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {tab === 'modules' && (
            <div className="space-y-4">
              {forgotModules.length === 0 && fuzzyModules.length === 0 ? (
                <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 p-8 text-center space-y-2 text-xs text-slate-600 dark:text-slate-300">
                  <HelpCircle className="w-9 h-9 text-slate-400 mx-auto" />
                  <div className="text-sm font-bold text-slate-800 dark:text-white">还没有标记「遗忘」或「模糊」的章节</div>
                  <p className="max-w-md mx-auto leading-relaxed">
                    在右侧栏底部点击「遗忘」或「模糊」，这些薄弱章节就会自动汇总在这里，方便考前一轮清扫。
                  </p>
                </div>
              ) : (
                <>
                  {[
                    { title: '急需重刷 · 遗忘章节', items: forgotModules, badgeCls: 'bg-rose-100 text-rose-700 dark:bg-rose-500/20 dark:text-rose-300' },
                    { title: '待巩固 · 模糊章节', items: fuzzyModules, badgeCls: 'bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300' },
                  ].map((group) =>
                    group.items.length === 0 ? null : (
                      <div key={group.title} className="space-y-2">
                        <div className="text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center gap-2">
                          <span className={`px-2 py-0.5 rounded-full text-[10px] ${group.badgeCls}`}>{group.items.length}</span>
                          {group.title}
                        </div>
                        {group.items.map((m) => {
                          const sb = getSubBadge(m.id);
                          const mQs = ALL_QUIZZES.filter((q) => q.moduleId === m.id);
                          const mDone = mQs.filter((q) => quizResults[q.id]);
                          const mOk = mDone.filter((q) => quizResults[q.id].correct).length;
                          return (
                            <div
                              key={m.id}
                              className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-3 flex flex-wrap items-center justify-between gap-2"
                            >
                              <div className="min-w-0 space-y-0.5">
                                <div className="flex items-center gap-1.5">
                                  <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${sb.cls}`}>{sb.label}</span>
                                  <span className="font-mono text-[10px] text-slate-400">{m.code}</span>
                                  <span className="text-xs font-bold text-slate-900 dark:text-white truncate">{m.title}</span>
                                </div>
                                <div className="text-[10.5px] text-slate-500 dark:text-slate-400 font-mono">
                                  闪卡 {mOk}/{mQs.length} 答对
                                </div>
                              </div>
                              <div className="flex items-center gap-1.5 shrink-0">
                                <button
                                  onClick={() => {
                                    setOpen(false);
                                    setActiveModule(m.id, 'lab');
                                  }}
                                  className="px-2.5 py-1 rounded-lg bg-blue-50 dark:bg-sky-500/15 border border-blue-200 dark:border-sky-400/40 text-blue-700 dark:text-sky-200 text-[11px] font-medium hover:bg-blue-100"
                                >
                                  3D 实验
                                </button>
                                <button
                                  onClick={() => {
                                    setOpen(false);
                                    setActiveModule(m.id, 'quiz');
                                  }}
                                  className="px-2.5 py-1 rounded-lg bg-amber-50 dark:bg-amber-500/15 border border-amber-200 dark:border-amber-400/40 text-amber-800 dark:text-amber-200 text-[11px] font-medium hover:bg-amber-100"
                                >
                                  刷闪卡
                                </button>
                                <button
                                  onClick={() => setMastery(m.id, 'mastered')}
                                  className="px-2.5 py-1 rounded-lg bg-emerald-50 dark:bg-emerald-500/15 border border-emerald-200 dark:border-emerald-400/40 text-emerald-700 dark:text-emerald-200 text-[11px] font-medium hover:bg-emerald-100"
                                >
                                  标已掌握
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    ),
                  )}
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
