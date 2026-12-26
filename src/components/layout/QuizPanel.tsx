import React, { useEffect, useState } from 'react';
import { CheckCircle2, ChevronLeft, ChevronRight, HelpCircle, XCircle } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { QUIZ_QUESTIONS } from '../../data/quizzes';
import { CN_QUIZ_QUESTIONS } from '../../data/cnQuizzes';
import { DS_QUIZ_QUESTIONS } from '../../data/dsQuizzes';
import { OS_QUIZ_QUESTIONS } from '../../data/osQuizzes';
import { GRAND_408_QUIZZES } from '../../data/grand408Steps';

const ALL_QUIZZES = [...QUIZ_QUESTIONS, ...CN_QUIZ_QUESTIONS, ...DS_QUIZ_QUESTIONS, ...OS_QUIZ_QUESTIONS, ...GRAND_408_QUIZZES];

export const QuizPanel: React.FC = () => {
  const activeModule = useAppStore((s) => s.activeModule);
  const quizResults = useAppStore((s) => s.quizResults);
  const recordQuizResult = useAppStore((s) => s.recordQuizResult);

  const questions = ALL_QUIZZES.filter((q) => q.moduleId === activeModule);
  const [idx, setIdx] = useState(0);
  const [revealAnswer, setRevealAnswer] = useState(false);

  useEffect(() => {
    setIdx(0);
    setRevealAnswer(false);
  }, [activeModule]);

  if (questions.length === 0) {
    return <div className="text-xs text-slate-500">本模块暂无自测题目。</div>;
  }

  const q = questions[Math.min(idx, questions.length - 1)];
  const saved = quizResults[q.id];
  const answered = saved !== undefined;

  return (
    <div className="space-y-3 text-xs">
      <div className="flex items-center justify-between">
        <span className="text-slate-500 dark:text-slate-400 font-mono text-[11px] tabular-nums">
          闪卡 {idx + 1} / {questions.length}
        </span>
        <div className="flex items-center gap-1.5">
          <span className="px-2 py-0.5 rounded-full bg-accent/[0.09] text-accent text-[10px] font-medium">
            {q.tag}
          </span>
          <span
            className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
              q.difficulty === '压轴'
                ? 'bg-rose-500/12 text-rose-700 dark:bg-rose-500/20 dark:text-rose-300'
                : q.difficulty === '高频'
                  ? 'bg-amber-500/14 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300'
                  : 'bg-emerald-500/12 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300'
            }`}
          >
            {q.difficulty}
          </span>
        </div>
      </div>

      {/* Slim pill progress indicators */}
      <div className="flex gap-1.5">
        {questions.map((item, i) => {
          const r = quizResults[item.id];
          return (
            <button
              key={item.id}
              onClick={() => {
                setIdx(i);
                setRevealAnswer(false);
              }}
              aria-label={`跳转到第 ${i + 1} 题`}
              className={`h-1.5 flex-1 rounded-full transition-all duration-300 ease-out-expo ${
                i === idx
                  ? 'bg-accent scale-y-110'
                  : r
                    ? r.correct
                      ? 'bg-emerald-500/85'
                      : 'bg-rose-500/85'
                    : 'bg-slate-900/[0.08] dark:bg-white/[0.12] hover:bg-slate-900/[0.16]'
              }`}
            />
          );
        })}
      </div>

      <div key={q.id} className="rounded-2xl bg-white dark:bg-white/[0.04] shadow-soft ring-1 ring-inset ring-slate-900/[0.06] dark:ring-white/[0.08] p-4 space-y-3.5 animate-scale-in">
        <p className="text-[13.5px] text-slate-900 dark:text-white leading-relaxed font-medium">{q.question}</p>

        <div className="space-y-1.5">
          {q.options.map((opt, oi) => {
            const isSelected = saved?.selected === oi;
            const isRight = oi === q.answerIndex;
            let rowCls =
              'bg-slate-900/[0.025] dark:bg-white/[0.03] ring-1 ring-inset ring-slate-900/[0.07] dark:ring-white/[0.08] text-slate-700 dark:text-slate-200 hover:bg-slate-900/[0.05] dark:hover:bg-white/[0.07]';
            let chipCls = 'bg-white dark:bg-white/10 text-slate-500 dark:text-slate-300 shadow-hairline';
            if (answered || revealAnswer) {
              if (isRight) {
                rowCls = 'bg-emerald-500/[0.1] ring-1 ring-inset ring-emerald-500/40 text-emerald-950 dark:text-emerald-100 font-medium';
                chipCls = 'bg-emerald-500 text-white';
              } else if (isSelected && !isRight) {
                rowCls = 'bg-rose-500/[0.1] ring-1 ring-inset ring-rose-500/40 text-rose-950 dark:text-rose-100';
                chipCls = 'bg-rose-500 text-white';
              } else {
                rowCls = 'bg-slate-900/[0.015] dark:bg-white/[0.015] ring-1 ring-inset ring-slate-900/[0.04] dark:ring-white/[0.04] text-slate-400 dark:text-slate-500';
                chipCls = 'bg-slate-200/70 dark:bg-white/5 text-slate-400';
              }
            }
            return (
              <button
                key={oi}
                onClick={() => {
                  recordQuizResult(q.id, oi, oi === q.answerIndex);
                  setRevealAnswer(true);
                }}
                className={`w-full text-left rounded-xl px-3 py-2.5 flex items-start gap-2.5 ${rowCls}`}
              >
                <span className={`w-5 h-5 rounded-md font-mono text-[10.5px] font-bold flex items-center justify-center shrink-0 mt-0.5 ${chipCls}`}>
                  {String.fromCharCode(65 + oi)}
                </span>
                <span className="flex-1 leading-snug">{opt}</span>
                {(answered || revealAnswer) && isRight && <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />}
                {(answered || revealAnswer) && isSelected && !isRight && <XCircle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />}
              </button>
            );
          })}
        </div>

        {!answered && !revealAnswer && (
          <button
            onClick={() => setRevealAnswer(true)}
            className="text-[11px] font-medium text-slate-500 hover:text-accent dark:text-slate-400 flex items-center gap-1.5"
          >
            <HelpCircle className="w-3.5 h-3.5" />
            先思考完，直接查看解析
          </button>
        )}

        {(answered || revealAnswer) && (
          <div className="rounded-xl bg-accent/[0.06] dark:bg-accent/[0.12] ring-1 ring-inset ring-accent/15 p-3 space-y-1 animate-fade-up">
            <div className="font-semibold text-accent text-[11.5px]">
              标准答案：{String.fromCharCode(65 + q.answerIndex)}
            </div>
            <p className="text-[11.5px] text-slate-700 dark:text-slate-200 leading-relaxed">{q.explanation}</p>
          </div>
        )}
      </div>

      <div className="flex items-center justify-between gap-2">
        <button
          onClick={() => {
            setIdx((idx - 1 + questions.length) % questions.length);
            setRevealAnswer(false);
          }}
          className="h-8 px-3 rounded-lg bg-white dark:bg-white/[0.06] shadow-hairline dark:ring-1 dark:ring-white/[0.08] text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-white/[0.1] inline-flex items-center gap-1 font-medium"
        >
          <ChevronLeft className="w-3.5 h-3.5" />
          上一题
        </button>
        <button
          onClick={() => {
            setIdx((idx + 1) % questions.length);
            setRevealAnswer(false);
          }}
          className="h-8 px-3.5 rounded-lg bg-slate-900 dark:bg-white text-white dark:text-slate-900 hover:opacity-90 inline-flex items-center gap-1 font-semibold shadow-soft"
        >
          下一题
          <ChevronRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};
