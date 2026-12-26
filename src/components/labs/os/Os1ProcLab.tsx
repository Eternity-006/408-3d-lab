import React, { useMemo } from 'react';
import { useAppStore } from '../../../store/useAppStore';
import { CpuSchedAlgo, DEFAULT_PROCESSES, simulateCpuSchedule } from '../../../utils/osSim';

const SCHED_ALGOS: { id: CpuSchedAlgo; label: string }[] = [
  { id: 'fcfs', label: 'FCFS' },
  { id: 'sjf', label: 'SJF' },
  { id: 'srtf', label: 'SRTF' },
  { id: 'rr', label: 'RR 轮转' },
  { id: 'hrrn', label: 'HRRN' },
];

export const Os1ProcLab: React.FC = () => {
  const s = useAppStore((st) => st.osProcState);
  const update = useAppStore((st) => st.updateOsProc);
  const sim = useMemo(() => simulateCpuSchedule(s.schedAlgo, DEFAULT_PROCESSES, s.rrQuantum), [s.schedAlgo, s.rrQuantum]);

  const tryTransition = (target: typeof s.procState, label: string, illegal = false) => {
    if (illegal) {
      update({ lastActionNote: `❌ 内核拦截：阻塞态绝不能直接跳到运行态！必须先被唤醒进入就绪队列！` });
      return;
    }
    update({ procState: target, lastActionNote: `✓ 已执行「${label}」，PCB 迁移至 ${target.toUpperCase()} 状态。` });
  };

  return (
    <div className="space-y-3 text-xs">
      <div className="grid grid-cols-2 gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-700/60">
        <button onClick={() => update({ mode: 'states' })} className={`py-1.5 rounded-md font-medium ${s.mode === 'states' ? 'bg-white dark:bg-purple-500/20 text-purple-700 dark:text-purple-200 shadow-sm border border-slate-200 dark:border-purple-400/40' : 'text-slate-600 dark:text-slate-400'}`}>
          五状态迁移机
        </button>
        <button onClick={() => update({ mode: 'schedule' })} className={`py-1.5 rounded-md font-medium ${s.mode === 'schedule' ? 'bg-white dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-200 shadow-sm border border-slate-200 dark:border-emerald-400/40' : 'text-slate-600 dark:text-slate-400'}`}>
          CPU 调度甘特
        </button>
      </div>

      {s.mode === 'states' ? (
        <div className="rounded-xl border border-slate-200 dark:border-slate-700/60 bg-slate-50/80 dark:bg-slate-900/70 p-3 space-y-2.5">
          <div className="grid grid-cols-2 gap-1.5">
            <button onClick={() => tryTransition('ready', '创建/接纳 → 就绪')} className="py-1.5 px-2 rounded border bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 hover:border-blue-400">接纳 → 就绪</button>
            <button onClick={() => tryTransition('running', '调度分派 → 运行')} className="py-1.5 px-2 rounded border bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 hover:border-emerald-400">调度 → 运行</button>
            <button onClick={() => tryTransition('ready', '时间片完/抢占 → 就绪')} className="py-1.5 px-2 rounded border bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 hover:border-amber-400">时间片完 → 就绪</button>
            <button onClick={() => tryTransition('blocked', '等待 I/O / P(S) → 阻塞')} className="py-1.5 px-2 rounded border bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 hover:border-rose-400">等待 I/O → 阻塞</button>
            <button onClick={() => tryTransition('ready', 'I/O 完成 / V(S) 唤醒 → 就绪')} className="py-1.5 px-2 rounded border bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 hover:border-blue-400">唤醒 → 就绪</button>
            <button onClick={() => tryTransition('terminated', 'exit() → 终止')} className="py-1.5 px-2 rounded border bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 hover:border-purple-400">结束 → 终止</button>
          </div>
          <button
            onClick={() => tryTransition('running', '阻塞 → 运行', true)}
            className="w-full py-1.5 rounded-lg bg-rose-50 dark:bg-rose-950/30 border border-rose-300 dark:border-rose-500/40 text-rose-700 dark:text-rose-200 font-semibold"
          >
            测试非法转换：阻塞态 → 运行态 ❌
          </button>
          <div className="rounded-lg bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-2 text-[11px] text-slate-700 dark:text-slate-200 leading-relaxed">
            {s.lastActionNote}
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          <div className="grid grid-cols-5 gap-1">
            {SCHED_ALGOS.map((a) => (
              <button
                key={a.id}
                onClick={() => update({ schedAlgo: a.id })}
                className={`py-1.5 rounded border text-[10.5px] font-semibold ${
                  s.schedAlgo === a.id
                    ? 'bg-emerald-600 border-emerald-600 text-white'
                    : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                }`}
              >
                {a.label}
              </button>
            ))}
          </div>
          {s.schedAlgo === 'rr' && (
            <label className="block rounded-xl border border-slate-200 dark:border-slate-700/60 bg-slate-50/80 dark:bg-slate-900/70 p-2.5 space-y-1">
              <div className="flex justify-between"><span>RR 时间片大小 q</span><span className="font-mono font-bold text-emerald-700">{s.rrQuantum}</span></div>
              <input type="range" min={1} max={5} value={s.rrQuantum} onChange={(e) => update({ rrQuantum: Number(e.target.value) })} className="w-full" />
            </label>
          )}
          <div className="grid grid-cols-3 gap-2 text-center font-mono">
            <div className="rounded-lg bg-blue-50 dark:bg-sky-950/30 border border-blue-200 p-2"><div className="text-[10px] text-slate-500">平均周转</div><div className="font-bold text-blue-700">{sim.avgTurnaround.toFixed(2)}</div></div>
            <div className="rounded-lg bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 p-2"><div className="text-[10px] text-slate-500">平均带权</div><div className="font-bold text-emerald-700">{sim.avgWeightedTurnaround.toFixed(2)}</div></div>
            <div className="rounded-lg bg-amber-50 dark:bg-amber-950/30 border border-amber-200 p-2"><div className="text-[10px] text-slate-500">平均等待</div><div className="font-bold text-amber-800">{sim.avgWait.toFixed(2)}</div></div>
          </div>
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden bg-white dark:bg-slate-950">
            <table className="w-full text-center font-mono text-[10.5px]">
              <thead className="bg-slate-100 dark:bg-slate-900 text-slate-500">
                <tr><th className="py-1">进程</th><th>到达/服务</th><th>完成</th><th>周转</th><th>带权</th></tr>
              </thead>
              <tbody>
                {sim.metrics.map((m) => (
                  <tr key={m.pid} className="border-t border-slate-100 dark:border-slate-800">
                    <td className="py-1 font-bold">{m.pid}</td>
                    <td>{m.arrive}/{m.burst}</td>
                    <td>{m.finish}</td>
                    <td>{m.turnaround}</td>
                    <td>{m.weightedTurnaround.toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
