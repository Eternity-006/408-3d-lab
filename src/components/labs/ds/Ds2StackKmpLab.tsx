import React, { useMemo } from 'react';
import { useAppStore } from '../../../store/useAppStore';
import { calcCircularQueue, simulateInfixToPostfix, simulateKmp } from '../../../utils/dsSim';
import { CodeStepperBox } from './CodeStepperBox';

export const Ds2StackKmpLab: React.FC = () => {
  const st = useAppStore((s) => s.dsStackKmpState);
  const update = useAppStore((s) => s.updateDsStackKmp);

  const kmpSim = useMemo(
    () => simulateKmp(st.kmpText, st.kmpPattern, st.useNextVal),
    [st.kmpText, st.kmpPattern, st.useNextVal],
  );
  const rpnSim = useMemo(() => simulateInfixToPostfix(st.rpnExpr), [st.rpnExpr]);
  const qInfo = calcCircularQueue(st.qFront, st.qRear, 8);

  const enqueue = () => {
    if (qInfo.isFull) return;
    const items = [...st.queueItems];
    const ch = String.fromCharCode(65 + ((st.qRear + 3) % 26));
    items[qInfo.rear] = ch;
    update({ queueItems: items, qRear: (qInfo.rear + 1) % 8 });
  };
  const dequeue = () => {
    if (qInfo.isEmpty) return;
    const items = [...st.queueItems];
    items[qInfo.front] = null;
    update({ queueItems: items, qFront: (qInfo.front + 1) % 8 });
  };

  return (
    <div className="space-y-3 text-xs">
      <div className="grid grid-cols-3 gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-700/60">
        {[
          { id: 'kmp', label: 'KMP 串匹配' },
          { id: 'stack_rpn', label: '中缀转后缀' },
          { id: 'queue', label: '循环队列' },
        ].map((m) => (
          <button
            key={m.id}
            onClick={() => update({ mode: m.id as typeof st.mode })}
            className={`py-1.5 rounded-md font-medium ${
              st.mode === m.id
                ? 'bg-white dark:bg-blue-500/20 text-blue-700 dark:text-sky-200 shadow-sm border border-slate-200 dark:border-sky-400/40'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            {m.label}
          </button>
        ))}
      </div>

      {st.mode === 'kmp' && (
        <div className="space-y-3">
          <div className="rounded-xl border border-slate-200 dark:border-slate-700/60 bg-slate-50/80 dark:bg-slate-900/70 p-3 space-y-2">
            <div className="grid grid-cols-2 gap-2">
              <label className="space-y-1">
                <span className="text-[10px] text-slate-500">主串 S</span>
                <input
                  value={st.kmpText}
                  onChange={(e) => update({ kmpText: e.target.value, kmpStep: 0 })}
                  className="w-full px-2 py-1 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 font-mono text-xs"
                />
              </label>
              <label className="space-y-1">
                <span className="text-[10px] text-slate-500">模式串 T</span>
                <input
                  value={st.kmpPattern}
                  onChange={(e) => update({ kmpPattern: e.target.value, kmpStep: 0 })}
                  className="w-full px-2 py-1 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 font-mono text-xs"
                />
              </label>
            </div>
            <div className="flex flex-wrap gap-1.5">
              <button onClick={() => update({ kmpText: 'ababaabcac', kmpPattern: 'abaabcac', kmpStep: 0 })} className="px-2 py-0.5 rounded bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-[10px]">经典 abaabcac</button>
              <button onClick={() => update({ kmpText: 'aaaaabaaaab', kmpPattern: 'aaaab', kmpStep: 0 })} className="px-2 py-0.5 rounded bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-[10px]">杀手 aaaab</button>
              <button
                onClick={() => update({ useNextVal: !st.useNextVal, kmpStep: 0 })}
                className={`ml-auto px-2 py-0.5 rounded text-[10px] font-semibold border ${
                  st.useNextVal
                    ? 'bg-emerald-600 border-emerald-600 text-white'
                    : 'bg-amber-500 border-amber-500 text-white'
                }`}
              >
                {st.useNextVal ? '当前：nextval' : '当前：next'}
              </button>
            </div>
            <div className="rounded-lg bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-2 font-mono text-[10.5px] space-y-1 overflow-x-auto">
              <div>下标 j : {kmpSim.pattern.split('').map((_, i) => String(i + 1).padStart(2, ' ')).join(' ')}</div>
              <div>字符 T : {kmpSim.pattern.split('').map((c) => ` ${c}`).join(' ')}</div>
              <div className="text-blue-700 dark:text-sky-300">next   : {kmpSim.next.map((v) => String(v).padStart(2, ' ')).join(' ')}</div>
              <div className="text-emerald-700 dark:text-emerald-300 font-bold">nextval: {kmpSim.nextval.map((v) => String(v).padStart(2, ' ')).join(' ')}</div>
            </div>
          </div>

          <CodeStepperBox
            step={Math.min(st.kmpStep, kmpSim.steps.length - 1)}
            totalSteps={kmpSim.steps.length}
            onChangeStep={(next) => update({ kmpStep: next })}
            note={kmpSim.steps[Math.min(st.kmpStep, kmpSim.steps.length - 1)].note}
            codeLines={kmpSim.codeLines}
            activeCodeLine={kmpSim.steps[Math.min(st.kmpStep, kmpSim.steps.length - 1)].activeCodeLine}
            title="408 标准 1-based KMP 代码"
          />
        </div>
      )}

      {st.mode === 'stack_rpn' && (
        <div className="space-y-3">
          <div className="rounded-xl border border-slate-200 dark:border-slate-700/60 bg-slate-50/80 dark:bg-slate-900/70 p-3 space-y-1.5">
            <span className="text-[10px] text-slate-500">中缀表达式（支持 + - * / ( )）</span>
            <input
              value={st.rpnExpr}
              onChange={(e) => update({ rpnExpr: e.target.value, rpnStep: 0 })}
              className="w-full px-2 py-1 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 font-mono text-xs"
            />
          </div>
          <CodeStepperBox
            step={Math.min(st.rpnStep, rpnSim.steps.length - 1)}
            totalSteps={rpnSim.steps.length}
            onChangeStep={(next) => update({ rpnStep: next })}
            note={rpnSim.steps[Math.min(st.rpnStep, rpnSim.steps.length - 1)].note}
            codeLines={rpnSim.codeLines}
            activeCodeLine={rpnSim.steps[Math.min(st.rpnStep, rpnSim.steps.length - 1)].activeCodeLine}
          />
        </div>
      )}

      {st.mode === 'queue' && (
        <div className="rounded-xl border border-slate-200 dark:border-slate-700/60 bg-slate-50/80 dark:bg-slate-900/70 p-3 space-y-3">
          <div className="grid grid-cols-3 gap-2 text-center font-mono">
            <div className="p-2 rounded-lg bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
              <div className="text-[10px] text-slate-500">front</div>
              <div className="text-base font-bold text-blue-700 dark:text-sky-300">{qInfo.front}</div>
            </div>
            <div className="p-2 rounded-lg bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
              <div className="text-[10px] text-slate-500">rear</div>
              <div className="text-base font-bold text-amber-700 dark:text-amber-300">{qInfo.rear}</div>
            </div>
            <div className="p-2 rounded-lg bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
              <div className="text-[10px] text-slate-500">长度</div>
              <div className="text-base font-bold text-emerald-700 dark:text-emerald-300">{qInfo.count}/7</div>
            </div>
          </div>
          <div className="flex gap-2">
            <button onClick={enqueue} disabled={qInfo.isFull} className="flex-1 py-1.5 rounded-lg bg-emerald-600 text-white font-semibold disabled:opacity-40">
              入队 EnQueue
            </button>
            <button onClick={dequeue} disabled={qInfo.isEmpty} className="flex-1 py-1.5 rounded-lg bg-blue-600 text-white font-semibold disabled:opacity-40">
              出队 DeQueue
            </button>
          </div>
          <div className="rounded-lg bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-500/30 p-2 text-[11px] text-amber-900 dark:text-amber-200 space-y-0.5 font-mono">
            <div>判空：front == rear → {String(qInfo.isEmpty)}</div>
            <div>判满：(rear+1)%8 == front → {String(qInfo.isFull)}</div>
            <div>个数：(rear-front+8)%8 = {qInfo.count}</div>
          </div>
        </div>
      )}
    </div>
  );
};
