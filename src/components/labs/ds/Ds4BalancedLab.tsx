import React, { useMemo } from 'react';
import { useAppStore } from '../../../store/useAppStore';
import { simulateAvl, simulateBTree, simulateRedBlack } from '../../../utils/dsSim';
import { CodeStepperBox } from './CodeStepperBox';

const AVL_PRESETS: Record<string, number[]> = {
  ll: [30, 20, 10],
  rr: [10, 20, 30],
  lr: [30, 10, 20],
  rl: [10, 30, 20],
  classic: [40, 20, 60, 10, 30, 25, 5],
};
const RB_KEYS = [10, 20, 30, 15, 25, 5, 1];
const BTREE_KEYS = [10, 20, 30, 40, 50, 25, 35];

export const Ds4BalancedLab: React.FC = () => {
  const bal = useAppStore((s) => s.dsBalancedState);
  const update = useAppStore((s) => s.updateDsBalanced);

  const avlSim = useMemo(() => simulateAvl(AVL_PRESETS[bal.avlPreset] ?? AVL_PRESETS.lr), [bal.avlPreset]);
  const rbSim = useMemo(() => simulateRedBlack(RB_KEYS), []);
  const bSim = useMemo(() => simulateBTree(BTREE_KEYS, bal.btreeOrder), [bal.btreeOrder]);

  return (
    <div className="space-y-3 text-xs">
      <div className="grid grid-cols-3 gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-700/60">
        {[
          { id: 'avl', label: 'AVL 四旋' },
          { id: 'rb', label: '红黑树' },
          { id: 'btree', label: 'B 树分裂' },
        ].map((m) => (
          <button
            key={m.id}
            onClick={() => update({ mode: m.id as typeof bal.mode })}
            className={`py-1.5 rounded-md font-medium ${
              bal.mode === m.id
                ? 'bg-white dark:bg-rose-500/20 text-rose-700 dark:text-rose-200 shadow-sm border border-slate-200 dark:border-rose-400/40'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            {m.label}
          </button>
        ))}
      </div>

      {bal.mode === 'avl' && (
        <div className="space-y-3">
          <div className="grid grid-cols-5 gap-1">
            {(['ll', 'rr', 'lr', 'rl', 'classic'] as const).map((p) => (
              <button
                key={p}
                onClick={() => update({ avlPreset: p, avlStep: p === 'classic' ? 0 : 2 })}
                className={`py-1 rounded border text-[10.5px] font-semibold uppercase ${
                  bal.avlPreset === p
                    ? 'bg-rose-600 border-rose-600 text-white'
                    : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400'
                }`}
              >
                {p === 'classic' ? '综合' : p}
              </button>
            ))}
          </div>
          <CodeStepperBox
            step={Math.min(bal.avlStep, avlSim.steps.length - 1)}
            totalSteps={avlSim.steps.length}
            onChangeStep={(next) => update({ avlStep: next })}
            note={avlSim.steps[Math.min(bal.avlStep, avlSim.steps.length - 1)].note}
            codeLines={avlSim.codeLines}
            activeCodeLine={avlSim.steps[Math.min(bal.avlStep, avlSim.steps.length - 1)].activeCodeLine}
          />
        </div>
      )}

      {bal.mode === 'rb' && (
        <div className="space-y-3">
          <div className="rounded-xl border border-slate-200 dark:border-slate-700/60 bg-slate-50/80 dark:bg-slate-900/70 p-2.5 text-[11px] space-y-1">
            <div className="font-bold text-slate-900 dark:text-rose-300">红黑树序列：[{RB_KEYS.join(', ')}]</div>
            <div className="text-slate-500">关注底部 4 盏性质 LED 灯：左根右 / 根叶黑 / 不红红 / 黑路同。</div>
          </div>
          <CodeStepperBox
            step={Math.min(bal.rbStep, rbSim.steps.length - 1)}
            totalSteps={rbSim.steps.length}
            onChangeStep={(next) => update({ rbStep: next })}
            note={rbSim.steps[Math.min(bal.rbStep, rbSim.steps.length - 1)].note}
            codeLines={rbSim.codeLines}
            activeCodeLine={rbSim.steps[Math.min(bal.rbStep, rbSim.steps.length - 1)].activeCodeLine}
          />
        </div>
      )}

      {bal.mode === 'btree' && (
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-1.5">
            {([3, 4] as const).map((ord) => (
              <button
                key={ord}
                onClick={() => update({ btreeOrder: ord, btreeStep: 0 })}
                className={`py-1.5 rounded border font-medium ${
                  bal.btreeOrder === ord
                    ? 'bg-purple-600 border-purple-600 text-white'
                    : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400'
                }`}
              >
                {ord} 阶 B 树（上限 {ord - 1} 键）
              </button>
            ))}
          </div>
          <CodeStepperBox
            step={Math.min(bal.btreeStep, bSim.steps.length - 1)}
            totalSteps={bSim.steps.length}
            onChangeStep={(next) => update({ btreeStep: next })}
            note={bSim.steps[Math.min(bal.btreeStep, bSim.steps.length - 1)].note}
            codeLines={bSim.codeLines}
            activeCodeLine={bSim.steps[Math.min(bal.btreeStep, bSim.steps.length - 1)].activeCodeLine}
          />
        </div>
      )}
    </div>
  );
};
