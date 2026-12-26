import React from 'react';
import { ChevronLeft, ChevronRight, Pause, Play, RotateCcw } from 'lucide-react';

interface CodeStepperBoxProps {
  step: number;
  totalSteps: number;
  onChangeStep: (next: number) => void;
  note: string;
  codeLines: string[];
  activeCodeLine: number; // 1-based
  autoPlay?: boolean;
  onToggleAutoPlay?: () => void;
  title?: string;
}

/** Reusable 408 Data Structures Lab Stepper + Synchronized C/C++ Code Highlighter */
export const CodeStepperBox: React.FC<CodeStepperBoxProps> = ({
  step,
  totalSteps,
  onChangeStep,
  note,
  codeLines,
  activeCodeLine,
  autoPlay,
  onToggleAutoPlay,
  title = 'C/C++ 核心代码同步追踪',
}) => {
  const safeTotal = Math.max(1, totalSteps);
  const safeStep = Math.min(Math.max(0, step), safeTotal - 1);

  return (
    <div className="space-y-2.5 text-xs">
      {/* Step Playback Bar */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-700/60 bg-slate-50/80 dark:bg-slate-900/70 p-2.5 space-y-2">
        <div className="flex items-center justify-between">
          <span className="font-bold text-slate-900 dark:text-sky-300">执行步进</span>
          <span className="font-mono text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">
            步骤 {safeStep + 1} / {safeTotal}
          </span>
        </div>

        <input
          type="range"
          min={0}
          max={safeTotal - 1}
          value={safeStep}
          onChange={(e) => onChangeStep(Number(e.target.value))}
          className="w-full"
        />

        <div className="flex items-center gap-1.5">
          <button
            onClick={() => onChangeStep(0)}
            className="p-1.5 rounded-md bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-slate-400"
            title="回到第 1 步"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => onChangeStep(Math.max(0, safeStep - 1))}
            className="px-2.5 py-1 rounded-md bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-slate-400 flex items-center gap-0.5"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
            上一步
          </button>
          {onToggleAutoPlay && (
            <button
              onClick={onToggleAutoPlay}
              className={`px-2.5 py-1 rounded-md border flex items-center gap-1 font-medium transition ${
                autoPlay
                  ? 'bg-emerald-600 border-emerald-600 text-white'
                  : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200'
              }`}
            >
              {autoPlay ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
              {autoPlay ? '暂停' : '演示'}
            </button>
          )}
          <button
            onClick={() => onChangeStep(Math.min(safeTotal - 1, safeStep + 1))}
            className="flex-1 py-1 rounded-md bg-emerald-600 hover:bg-emerald-700 text-white font-medium flex items-center justify-center gap-0.5 transition"
          >
            下一步
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="rounded-lg bg-white dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800 px-2.5 py-2 text-[11px] text-slate-700 dark:text-slate-200 leading-relaxed">
          {note}
        </div>
      </div>

      {/* Synchronized C/C++ Code Highlighter */}
      <div className="rounded-xl overflow-hidden border border-slate-800 bg-slate-900 dark:bg-slate-950 shadow-sm">
        <div className="px-3 py-1.5 bg-slate-800/80 border-b border-slate-700/70 flex items-center justify-between text-[10px]">
          <span className="font-semibold text-emerald-300">{title}</span>
          <span className="font-mono text-slate-400">LINE {activeCodeLine}</span>
        </div>
        <div className="p-2 font-mono text-[10px] leading-relaxed overflow-x-auto">
          <div className="min-w-max">
          {codeLines.map((line, i) => {
            const lineNum = i + 1;
            const isAct = lineNum === activeCodeLine;
            return (
              <div
                key={i}
                className={`flex items-start px-1.5 py-0.5 rounded-sm whitespace-pre transition ${
                  isAct
                    ? 'bg-emerald-500/25 text-emerald-100 border-l-2 border-emerald-400 font-semibold'
                    : 'text-slate-300 border-l-2 border-transparent'
                }`}
              >
                <span className="w-5 shrink-0 select-none text-slate-500 text-right mr-2">
                  {isAct ? '▶' : lineNum}
                </span>
                <span>{line}</span>
              </div>
            );
          })}
          </div>
        </div>
      </div>
    </div>
  );
};
