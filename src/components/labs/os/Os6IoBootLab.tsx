import React from 'react';
import { useAppStore } from '../../../store/useAppStore';
import { calcBufferTime } from '../../../utils/osSim';

export const Os6IoBootLab: React.FC = () => {
  const s = useAppStore((st) => st.osIoBootState);
  const update = useAppStore((st) => st.updateOsIoBoot);
  const res = calcBufferTime(s.bufT, s.bufM, s.bufC, s.bufBlocks);

  return (
    <div className="space-y-3 text-xs">
      <div className="grid grid-cols-2 gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-700/60">
        <button onClick={() => update({ mode: 'buffer' })} className={`py-1.5 rounded-md font-medium ${s.mode === 'buffer' ? 'bg-white dark:bg-cyan-500/20 text-cyan-800 dark:text-cyan-200 shadow-sm border border-slate-200 dark:border-cyan-400/40' : 'text-slate-600 dark:text-slate-400'}`}>
          单/双缓冲计算
        </button>
        <button onClick={() => update({ mode: 'spooling' })} className={`py-1.5 rounded-md font-medium ${s.mode === 'spooling' ? 'bg-white dark:bg-purple-500/20 text-purple-700 dark:text-purple-200 shadow-sm border border-slate-200 dark:border-purple-400/40' : 'text-slate-600 dark:text-slate-400'}`}>
          SPOOLing 与 TRAP
        </button>
      </div>

      {s.mode === 'buffer' ? (
        <div className="space-y-3">
          <div className="rounded-xl border border-slate-200 dark:border-slate-700/60 bg-slate-50/80 dark:bg-slate-900/70 p-3 space-y-2.5">
            <label className="block space-y-1">
              <div className="flex justify-between"><span>磁盘→缓冲区 T</span><span className="font-mono font-bold text-blue-700">{s.bufT} ms</span></div>
              <input type="range" min={2} max={20} value={s.bufT} onChange={(e) => update({ bufT: Number(e.target.value) })} className="w-full" />
            </label>
            <label className="block space-y-1">
              <div className="flex justify-between"><span>缓冲区→用户区 M</span><span className="font-mono font-bold text-amber-700">{s.bufM} ms</span></div>
              <input type="range" min={1} max={12} value={s.bufM} onChange={(e) => update({ bufM: Number(e.target.value) })} className="w-full" />
            </label>
            <label className="block space-y-1">
              <div className="flex justify-between"><span>CPU 处理时间 C</span><span className="font-mono font-bold text-purple-700">{s.bufC} ms</span></div>
              <input type="range" min={1} max={15} value={s.bufC} onChange={(e) => update({ bufC: Number(e.target.value) })} className="w-full" />
            </label>
          </div>
          <div className="grid grid-cols-2 gap-2 text-center font-mono">
            <div className="rounded-lg bg-amber-50 dark:bg-amber-950/30 border border-amber-200 p-2.5">
              <div className="text-[10px] text-slate-500">单缓冲 max(C,T)+M</div>
              <div className="text-base font-bold text-amber-800">{res.singlePerBlock} ms/块</div>
            </div>
            <div className="rounded-lg bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 p-2.5">
              <div className="text-[10px] text-slate-500">双缓冲 max(T,C+M)</div>
              <div className="text-base font-bold text-emerald-700">{res.doublePerBlock} ms/块</div>
            </div>
          </div>
          <div className="rounded-lg bg-blue-50 dark:bg-sky-950/30 border border-blue-200 p-2 font-mono text-[11px] text-blue-900 dark:text-sky-200">
            处理 {s.bufBlocks} 块总耗时：单 {res.singleTotal} vs 双 {res.doubleTotal}（提速 {res.speedup.toFixed(2)}×）
          </div>
        </div>
      ) : (
        <div className="rounded-xl border border-slate-200 dark:border-slate-700/60 bg-slate-50/80 dark:bg-slate-900/70 p-3 space-y-2.5">
          <div className="font-bold text-slate-900 dark:text-purple-300">SPOOLing 4 步假脱机流程</div>
          <input type="range" min={0} max={3} value={s.spoolStep} onChange={(e) => update({ spoolStep: Number(e.target.value) })} className="w-full" />
          <div className="text-[11px] text-slate-700 dark:text-slate-200 leading-relaxed">
            {[
              '① 用户进程在 Ring 3 用户态调用 printf / write 请求打印。',
              '② 触发 TRAP 陷阱指令切入 Ring 0 内核态执行设备独立层代码。',
              '③ 数据迅速写入磁盘上的「输出井」排队，用户进程立刻返回继续并发运行！',
              '④ 后台缓输出进程异步将输出井任务逐一送往物理打印机（独占变共享）。',
            ][s.spoolStep]}
          </div>
        </div>
      )}
    </div>
  );
};
