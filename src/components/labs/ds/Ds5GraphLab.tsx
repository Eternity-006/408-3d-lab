import React, { useMemo } from 'react';
import { useAppStore } from '../../../store/useAppStore';
import { GraphAlgoId, simulateGraphAlgo } from '../../../utils/dsSim';
import { CodeStepperBox } from './CodeStepperBox';

const GRAPH_ALGOS: { id: GraphAlgoId; label: string }[] = [
  { id: 'bfs', label: 'BFS 广搜' },
  { id: 'dfs', label: 'DFS 深搜' },
  { id: 'prim', label: 'Prim 最小树' },
  { id: 'kruskal', label: 'Kruskal' },
  { id: 'dijkstra', label: 'Dijkstra' },
  { id: 'floyd', label: 'Floyd' },
  { id: 'topo', label: '拓扑排序' },
  { id: 'aoe', label: 'AOE 关键路' },
];

export const Ds5GraphLab: React.FC = () => {
  const g = useAppStore((s) => s.dsGraphState);
  const update = useAppStore((s) => s.updateDsGraph);

  const sim = useMemo(() => simulateGraphAlgo(g.algo, 0), [g.algo]);
  const safeStep = Math.min(g.step, sim.steps.length - 1);
  const cur = sim.steps[safeStep];

  return (
    <div className="space-y-3 text-xs">
      <div className="grid grid-cols-4 gap-1">
        {GRAPH_ALGOS.map((a) => (
          <button
            key={a.id}
            onClick={() => update({ algo: a.id, step: 0 })}
            className={`py-1.5 rounded-md border text-[10.5px] font-medium transition ${
              g.algo === a.id
                ? 'bg-purple-600 border-purple-600 text-white'
                : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
            }`}
          >
            {a.label}
          </button>
        ))}
      </div>

      {/* Live Distance / AOE ve-vl Table */}
      {g.algo === 'dijkstra' && cur.dist && (
        <div className="rounded-xl border border-slate-200 dark:border-slate-700/60 bg-slate-50/80 dark:bg-slate-900/70 p-2.5">
          <div className="text-[10px] font-bold text-slate-500 mb-1.5">源点 V0 → 各顶点实时 dist[] / path[]</div>
          <div className="grid grid-cols-6 gap-1 text-center font-mono text-[10px]">
            {cur.dist.map((d, i) => (
              <div
                key={i}
                className={`rounded border p-1 ${
                  cur.visitedVertices.includes(i)
                    ? 'bg-emerald-50 border-emerald-300 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-200'
                    : 'bg-white border-slate-200 dark:bg-slate-950 dark:border-slate-800'
                }`}
              >
                <div className="font-bold">V{i}</div>
                <div>{d >= 999 ? '∞' : d}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {g.algo === 'aoe' && sim.aoeSummary && (
        <div className="rounded-xl border border-rose-200 dark:border-rose-500/35 bg-rose-50/70 dark:bg-rose-950/25 p-2.5">
          <div className="flex justify-between text-[10px] font-bold text-rose-800 dark:text-rose-200 mb-1.5">
            <span>AOE 事件最早/最迟时间 (ve / vl)</span>
            <span>总工期 = {sim.aoeSummary.projectDuration}</span>
          </div>
          <div className="grid grid-cols-6 gap-1 text-center font-mono text-[10px]">
            {sim.aoeSummary.ve.map((v, i) => {
              const vl = sim.aoeSummary!.vl[i];
              const isCrit = v === vl;
              return (
                <div
                  key={i}
                  className={`rounded border p-1 ${
                    isCrit ? 'bg-rose-100 border-rose-300 text-rose-800 font-bold' : 'bg-white border-slate-200 text-slate-600'
                  }`}
                >
                  <div>V{i}</div>
                  <div>{v}/{vl}</div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      <CodeStepperBox
        step={safeStep}
        totalSteps={sim.steps.length}
        onChangeStep={(next) => update({ step: next })}
        note={cur.note}
        codeLines={sim.codeLines}
        activeCodeLine={cur.activeCodeLine}
      />
    </div>
  );
};
