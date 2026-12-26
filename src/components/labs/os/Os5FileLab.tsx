import React, { useMemo } from 'react';
import { useAppStore } from '../../../store/useAppStore';
import { DEFAULT_DISK_REQUESTS, DiskAlgoId, calcUnixInode, simulateDiskSchedule } from '../../../utils/osSim';
import { CodeStepperBox } from '../ds/CodeStepperBox';

export const Os5FileLab: React.FC = () => {
  const s = useAppStore((st) => st.osFileState);
  const update = useAppStore((st) => st.updateOsFile);

  const info = useMemo(
    () => calcUnixInode(s.blockBytes, s.addrBytes, 10, 1, 1, 1, s.targetOffsetKB),
    [s.blockBytes, s.addrBytes, s.targetOffsetKB],
  );
  const disk = useMemo(
    () => simulateDiskSchedule(s.diskAlgo, s.startCyl, DEFAULT_DISK_REQUESTS, s.diskDir, 199),
    [s.diskAlgo, s.startCyl, s.diskDir],
  );

  return (
    <div className="space-y-3 text-xs">
      <div className="grid grid-cols-2 gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-700/60">
        <button onClick={() => update({ mode: 'inode' })} className={`py-1.5 rounded-md font-medium ${s.mode === 'inode' ? 'bg-white dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-200 shadow-sm border border-slate-200 dark:border-emerald-400/40' : 'text-slate-600 dark:text-slate-400'}`}>
          i-node 混合索引
        </button>
        <button onClick={() => update({ mode: 'disk' })} className={`py-1.5 rounded-md font-medium ${s.mode === 'disk' ? 'bg-white dark:bg-blue-500/20 text-blue-700 dark:text-sky-200 shadow-sm border border-slate-200 dark:border-sky-400/40' : 'text-slate-600 dark:text-slate-400'}`}>
          磁盘调度算法
        </button>
      </div>

      {s.mode === 'inode' ? (
        <div className="rounded-xl border border-slate-200 dark:border-slate-700/60 bg-slate-50/80 dark:bg-slate-900/70 p-3 space-y-2.5">
          <div className="grid grid-cols-2 gap-2">
            <select value={s.blockBytes} onChange={(e) => update({ blockBytes: Number(e.target.value) })} className="px-2 py-1.5 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 font-mono">
              <option value={1024}>盘块 1 KB</option>
              <option value={4096}>盘块 4 KB</option>
            </select>
            <select value={s.addrBytes} onChange={(e) => update({ addrBytes: Number(e.target.value) })} className="px-2 py-1.5 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 font-mono">
              <option value={4}>地址项 4 B</option>
              <option value={8}>地址项 8 B</option>
            </select>
          </div>
          <label className="block space-y-1">
            <div className="flex justify-between"><span>目标文件偏移</span><span className="font-mono font-bold text-emerald-700">{s.targetOffsetKB} KB</span></div>
            <input type="range" min={0} max={8192} step={32} value={s.targetOffsetKB} onChange={(e) => update({ targetOffsetKB: Number(e.target.value) })} className="w-full" />
          </label>
          <div className="font-mono text-[10.5px] bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg p-2 space-y-1">
            <div>索引块项数 k = {info.entriesPerBlock}</div>
            <div>逻辑块号 #{info.targetBlockIdx} → 命中 <b>{info.hitTier.toUpperCase()}</b></div>
            <div className="text-emerald-700 font-bold">访盘次数（i-node 已在内存）：{info.diskReads} 次</div>
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          <div className="grid grid-cols-5 gap-1">
            {(['fcfs', 'sstf', 'scan', 'cscan', 'look'] as DiskAlgoId[]).map((a) => (
              <button
                key={a}
                onClick={() => update({ diskAlgo: a, diskStep: 7 })}
                className={`py-1.5 rounded border text-[10px] font-semibold uppercase ${
                  s.diskAlgo === a ? 'bg-blue-600 border-blue-600 text-white' : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700'
                }`}
              >
                {a}
              </button>
            ))}
          </div>
          <div className="grid grid-cols-2 gap-1.5">
            <button onClick={() => update({ diskDir: 'up' })} className={`py-1 rounded border text-[11px] font-medium ${s.diskDir === 'up' ? 'bg-emerald-600 border-emerald-600 text-white' : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700'}`}>向高柱面 (→199)</button>
            <button onClick={() => update({ diskDir: 'down' })} className={`py-1 rounded border text-[11px] font-medium ${s.diskDir === 'down' ? 'bg-emerald-600 border-emerald-600 text-white' : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700'}`}>向低柱面 (→0)</button>
          </div>
          <CodeStepperBox
            step={Math.min(s.diskStep, disk.sequence.length - 1)}
            totalSteps={disk.sequence.length}
            onChangeStep={(next) => update({ diskStep: next })}
            note={`总寻道 ${disk.totalSeek} 道 · 平均 ${disk.avgSeek.toFixed(1)} 道（起点 ${s.startCyl}）`}
            codeLines={disk.codeLines}
            activeCodeLine={1}
          />
        </div>
      )}
    </div>
  );
};
