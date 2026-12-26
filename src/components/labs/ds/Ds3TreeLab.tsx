import React, { useMemo } from 'react';
import { useAppStore } from '../../../store/useAppStore';
import { simulateHuffman, simulateTreeTraversal } from '../../../utils/dsSim';
import { CodeStepperBox } from './CodeStepperBox';

export const Ds3TreeLab: React.FC = () => {
  const tr = useAppStore((s) => s.dsTreeState);
  const update = useAppStore((s) => s.updateDsTree);

  const travSim = useMemo(() => simulateTreeTraversal(tr.travOrder), [tr.travOrder]);
  const weights = useMemo(
    () => tr.huffWeights.split(/[,，\s]+/).map(Number).filter((x) => Number.isFinite(x) && x > 0),
    [tr.huffWeights],
  );
  const huffSim = useMemo(() => simulateHuffman(weights), [weights]);

  return (
    <div className="space-y-3 text-xs">
      <div className="grid grid-cols-3 gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-700/60">
        {[
          { id: 'traversal', label: '四种遍历' },
          { id: 'threaded', label: '中序线索化' },
          { id: 'huffman', label: '哈夫曼树' },
        ].map((m) => (
          <button
            key={m.id}
            onClick={() => update({ mode: m.id as typeof tr.mode })}
            className={`py-1.5 rounded-md font-medium ${
              tr.mode === m.id
                ? 'bg-white dark:bg-cyan-500/20 text-cyan-800 dark:text-cyan-200 shadow-sm border border-slate-200 dark:border-cyan-400/40'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            {m.label}
          </button>
        ))}
      </div>

      {tr.mode === 'traversal' && (
        <div className="space-y-3">
          <div className="grid grid-cols-4 gap-1">
            {[
              { id: 'pre', label: '先序' },
              { id: 'in', label: '中序' },
              { id: 'post', label: '后序' },
              { id: 'level', label: '层序' },
            ].map((o) => (
              <button
                key={o.id}
                onClick={() => update({ travOrder: o.id as typeof tr.travOrder, travStep: 0 })}
                className={`py-1 rounded border text-[11px] font-medium ${
                  tr.travOrder === o.id
                    ? 'bg-cyan-600 border-cyan-600 text-white'
                    : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400'
                }`}
              >
                {o.label}
              </button>
            ))}
          </div>
          <CodeStepperBox
            step={Math.min(tr.travStep, travSim.steps.length - 1)}
            totalSteps={travSim.steps.length}
            onChangeStep={(next) => update({ travStep: next })}
            note={travSim.steps[Math.min(tr.travStep, travSim.steps.length - 1)].note}
            codeLines={travSim.codeLines}
            activeCodeLine={travSim.steps[Math.min(tr.travStep, travSim.steps.length - 1)].activeCodeLine}
          />
        </div>
      )}

      {tr.mode === 'threaded' && (
        <div className="rounded-xl border border-slate-200 dark:border-slate-700/60 bg-slate-50/80 dark:bg-slate-900/70 p-3 space-y-2 text-[11px]">
          <div className="font-bold text-slate-900 dark:text-purple-300">中序线索二叉树速记（D-B-E-A-F-C-G）</div>
          <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
            含 n=7 个结点的二叉链表共有 n+1 = 8 个空链域，全部用于存放中序前驱（橙色虚线）与中序后继（紫色虚线）。
          </p>
          <ul className="space-y-1 text-slate-700 dark:text-slate-200 list-disc pl-4">
            <li><span className="font-mono font-bold">ltag=1</span> → lchild 指向中序前驱</li>
            <li><span className="font-mono font-bold">rtag=1</span> → rchild 指向中序后继</li>
            <li><span className="font-mono font-bold">rtag=0</span> → 后继是「右子树最左下角结点」</li>
            <li>直接点击 3D 场景中的任意树结点查看其 ltag/rtag！</li>
          </ul>
        </div>
      )}

      {tr.mode === 'huffman' && (
        <div className="space-y-3">
          <div className="rounded-xl border border-slate-200 dark:border-slate-700/60 bg-slate-50/80 dark:bg-slate-900/70 p-3 space-y-2">
            <label className="block space-y-1">
              <span className="text-[10px] text-slate-500">叶子权值（逗号分隔，2~7 个正整数）</span>
              <input
                value={tr.huffWeights}
                onChange={(e) => update({ huffWeights: e.target.value, huffStep: 0 })}
                className="w-full px-2 py-1 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 font-mono text-xs"
              />
            </label>
            <div className="rounded-lg bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-2 font-mono text-[11px] flex flex-wrap justify-between gap-2">
              <span className="text-emerald-700 dark:text-emerald-300 font-bold">总 WPL = {huffSim.wpl}</span>
              <span className="text-slate-500">总结点 = 2×{huffSim.leafCount}-1 = {2 * huffSim.leafCount - 1}</span>
            </div>
          </div>

          <CodeStepperBox
            step={Math.min(tr.huffStep, huffSim.steps.length - 1)}
            totalSteps={huffSim.steps.length}
            onChangeStep={(next) => update({ huffStep: next })}
            note={huffSim.steps[Math.min(tr.huffStep, huffSim.steps.length - 1)].note}
            codeLines={huffSim.codeLines}
            activeCodeLine={huffSim.steps[Math.min(tr.huffStep, huffSim.steps.length - 1)].activeCodeLine}
          />
        </div>
      )}
    </div>
  );
};
