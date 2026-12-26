import React, { useEffect, useState } from 'react';
import { Award, ChevronDown, ChevronUp, Play, X } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { PAST_EXAMS } from '../../data/pastExams';
import { CN_PAST_EXAMS } from '../../data/cnPastExams';
import { DS_PAST_EXAMS } from '../../data/dsPastExams';
import { OS_PAST_EXAMS } from '../../data/osPastExams';

const YEARS = ['全部', 2025, 2024, 2023, 2022, 2021, 2020] as const;

const BTN_STYLES = {
  sky: 'bg-blue-50 border-blue-200 text-blue-700 hover:bg-blue-100 dark:bg-sky-500/20 dark:border-sky-400/50 dark:text-sky-200',
  emerald: 'bg-emerald-50 border-emerald-200 text-emerald-700 hover:bg-emerald-100 dark:bg-emerald-500/20 dark:border-emerald-400/50 dark:text-emerald-200',
  amber: 'bg-amber-50 border-amber-200 text-amber-800 hover:bg-amber-100 dark:bg-amber-500/20 dark:border-amber-400/50 dark:text-amber-200',
  rose: 'bg-rose-50 border-rose-200 text-rose-700 hover:bg-rose-100 dark:bg-rose-500/20 dark:border-rose-400/50 dark:text-rose-200',
  purple: 'bg-purple-50 border-purple-200 text-purple-700 hover:bg-purple-100 dark:bg-purple-500/20 dark:border-purple-400/50 dark:text-purple-200',
};

export const PastExamsModal: React.FC = () => {
  const open = useAppStore((s) => s.pastExamsModalOpen);
  const setOpen = useAppStore((s) => s.setPastExamsModalOpen);
  const activeSubject = useAppStore((s) => s.activeSubject);
  const [subjectTab, setSubjectTab] = useState<'coa' | 'ds' | 'os' | 'cn'>('coa');
  const [selectedYear, setSelectedYear] = useState<(typeof YEARS)[number]>('全部');
  const [expandedId, setExpandedId] = useState<string | null>('exam-2024-44');

  useEffect(() => {
    if (open) {
      setSubjectTab(activeSubject);
      setSelectedYear('全部');
      setExpandedId(
        activeSubject === 'cn'
          ? 'cn-exam-2023-47'
          : activeSubject === 'ds'
            ? 'ds-exam-2024-41'
            : activeSubject === 'os'
              ? 'os-exam-2024-45'
              : 'exam-2024-44',
      );
    }
  }, [open, activeSubject]);

  if (!open) return null;

  const examList =
    subjectTab === 'cn'
      ? CN_PAST_EXAMS
      : subjectTab === 'ds'
        ? DS_PAST_EXAMS
        : subjectTab === 'os'
          ? OS_PAST_EXAMS
          : PAST_EXAMS;
  const filtered =
    selectedYear === '全部'
      ? examList
      : examList.filter((e) => e.year === selectedYear);

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/35 dark:bg-black/65 backdrop-blur-[6px] flex items-center justify-center p-2.5 sm:p-4 animate-overlay-in">
      <div className="w-full max-w-3xl max-h-[90dvh] sm:max-h-[88vh] glass-panel border border-slate-900/[0.08] dark:border-white/[0.08] rounded-2xl flex flex-col overflow-hidden shadow-float animate-scale-in">
        <div className="px-5 py-3.5 border-b border-slate-900/[0.06] dark:border-white/[0.06] flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-lg bg-rose-600 flex items-center justify-center shadow-sm shrink-0">
              <Award className="w-4 h-4 text-white" />
            </div>
            <div className="min-w-0">
              <h3 className="text-base font-bold text-slate-900 dark:text-white truncate">
                {subjectTab === 'cn'
                  ? '408 计网近五年真题 3D 联动实验室（2020–2025）'
                  : subjectTab === 'ds'
                    ? '408 数据结构近五年真题 3D 联动实验室（2020–2025）'
                    : subjectTab === 'os'
                      ? '408 操作系统近五年真题 3D 联动实验室（2020–2025）'
                      : '408 计组近五年真题 3D 联动实验室（2020–2025）'}
              </h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                {subjectTab === 'os'
                  ? '点击任意 45/46 题「一键载入 3D 沙盘」，直接演练 PV 死锁 / Belady / 银行家 / i-node'
                  : subjectTab === 'cn'
                    ? '点击任意第 47 题「一键载入 3D 沙盘」，直接还原 CIDR / IPv4 分片 / TCP 拥塞 / CSMA/CD 场景'
                    : subjectTab === 'ds'
                      ? '点击任意 41/42 题「一键载入 3D 沙盘」，附标准 15 分 C 代码与复杂度模板'
                      : '点击任意真题「一键载入 3D 沙盘」，直接还原考题参数与流水线/Cache 真实执行过程'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <div className="flex p-0.5 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-[11px]">
              <button onClick={() => { setSubjectTab('coa'); setExpandedId('exam-2024-44'); }} className={`px-2 py-1 rounded-md font-medium transition ${subjectTab === 'coa' ? 'bg-white dark:bg-sky-500/20 text-slate-900 dark:text-sky-200 shadow-sm' : 'text-slate-500 dark:text-slate-400'}`}>计组</button>
              <button onClick={() => { setSubjectTab('ds'); setExpandedId('ds-exam-2024-41'); }} className={`px-2 py-1 rounded-md font-medium transition ${subjectTab === 'ds' ? 'bg-white dark:bg-emerald-500/20 text-slate-900 dark:text-emerald-200 shadow-sm' : 'text-slate-500 dark:text-slate-400'}`}>DS</button>
              <button onClick={() => { setSubjectTab('os'); setExpandedId('os-exam-2024-45'); }} className={`px-2 py-1 rounded-md font-medium transition ${subjectTab === 'os' ? 'bg-white dark:bg-purple-500/20 text-slate-900 dark:text-purple-200 shadow-sm' : 'text-slate-500 dark:text-slate-400'}`}>OS</button>
              <button onClick={() => { setSubjectTab('cn'); setExpandedId('cn-exam-2023-47'); }} className={`px-2 py-1 rounded-md font-medium transition ${subjectTab === 'cn' ? 'bg-white dark:bg-sky-500/20 text-slate-900 dark:text-sky-200 shadow-sm' : 'text-slate-500 dark:text-slate-400'}`}>计网</button>
            </div>
            <button onClick={() => setOpen(false)} className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 hover:text-slate-900 dark:hover:text-white transition">
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="px-5 py-2.5 border-b border-slate-900/[0.06] dark:border-white/[0.06] flex flex-wrap items-center gap-1.5 bg-slate-50/50 dark:bg-white/[0.02] shrink-0">
          {YEARS.map((y) => (
            <button
              key={String(y)}
              onClick={() => setSelectedYear(y)}
              className={`px-3 py-1 rounded-full text-xs font-medium border transition ${
                selectedYear === y
                  ? 'bg-blue-600 border-blue-600 text-white dark:bg-sky-500/20 dark:border-sky-400 dark:text-sky-200'
                  : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:text-slate-900'
              }`}
            >
              {y === '全部' ? `全部 (${examList.length}套)` : `${y} 年`}
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-3.5 bg-slate-50/50 dark:bg-transparent">
          {filtered.map((exam) => {
            const isExpanded = expandedId === exam.id;
            return (
              <div key={exam.id} className="rounded-xl border border-slate-200 dark:border-slate-700/70 bg-white dark:bg-slate-900/75 overflow-hidden shadow-sm">
                <div className="p-4 space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded font-mono text-xs font-bold border border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-400/40 dark:bg-rose-500/15 dark:text-rose-200">
                        {exam.year} 408 · {exam.qNum}
                      </span>
                      <div className="flex flex-wrap gap-1">
                        {exam.tags.map((t) => (
                          <span key={t} className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-[10px] text-slate-600 dark:text-slate-300">
                            {t}
                          </span>
                        ))}
                      </div>
                    </div>
                    <button onClick={() => setExpandedId(isExpanded ? null : exam.id)} className="text-[11px] text-blue-600 dark:text-sky-300 hover:underline flex items-center gap-0.5 font-medium">
                      {isExpanded ? '收起解析' : '查看逐问解析'}
                      {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                    </button>
                  </div>

                  <div className="text-sm font-bold text-slate-900 dark:text-white">{exam.title}</div>
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">{exam.setup}</p>

                  {exam.codeSnippet && (
                    <pre className="rounded-lg bg-slate-900 dark:bg-slate-950 border border-slate-800 px-3 py-2 font-mono text-[11px] text-emerald-300 overflow-x-auto leading-relaxed">
                      {exam.codeSnippet}
                    </pre>
                  )}

                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    {exam.actions.map((act, i) => (
                      <button
                        key={i}
                        onClick={act.run}
                        className={`px-3 py-1.5 rounded-lg border text-xs font-semibold flex items-center gap-1.5 transition ${BTN_STYLES[act.accent ?? 'sky']}`}
                      >
                        <Play className="w-3 h-3 fill-current" />
                        {act.label}
                      </button>
                    ))}
                  </div>
                </div>

                {isExpanded && (
                  <div className="border-t border-slate-200 dark:border-slate-800 bg-slate-50/90 dark:bg-slate-950/60 p-4 space-y-2.5 text-xs">
                    {exam.subQuestions.map((sq, idx) => (
                      <div key={idx} className="space-y-1">
                        <div className="font-semibold text-amber-800 dark:text-amber-300">{sq.q}</div>
                        <p className="text-slate-700 dark:text-slate-200 leading-relaxed pl-3 border-l-2 border-blue-400 dark:border-sky-500/40">
                          {sq.a}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
