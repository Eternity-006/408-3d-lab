import React, { useMemo } from 'react';
import { DatapathInstruction, PipelinePreset, useAppStore } from '../../store/useAppStore';
import { PIPELINE_PRESETS, simulatePipeline } from '../../utils/pipelineSim';
import { DATAPATH_PROGRAMS } from '../three/scenes/CpuPipelineScene';

export const Ch5CpuLab: React.FC = () => {
  const cpu = useAppStore((s) => s.cpuState);
  const updateCpu = useAppStore((s) => s.updateCpu);

  const sim = useMemo(() => simulatePipeline(cpu.pipelinePreset, cpu.forwarding, cpu.branchPredict), [cpu.pipelinePreset, cpu.forwarding, cpu.branchPredict]);
  const dpSteps = DATAPATH_PROGRAMS[cpu.instruction];
  const dpStep = dpSteps[Math.min(cpu.microStep, dpSteps.length - 1)];

  return (
    <div className="space-y-3 text-xs">
      <div className="grid grid-cols-2 gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-700/60">
        <button onClick={() => updateCpu({ mode: 'pipeline' })} className={`py-1.5 rounded-md font-medium ${cpu.mode === 'pipeline' ? 'bg-white dark:bg-rose-500/20 text-rose-700 dark:text-rose-200 shadow-sm border border-slate-200 dark:border-rose-400/40' : 'text-slate-600 dark:text-slate-400'}`}>
          5 级指令流水线
        </button>
        <button onClick={() => updateCpu({ mode: 'datapath' })} className={`py-1.5 rounded-md font-medium ${cpu.mode === 'datapath' ? 'bg-white dark:bg-amber-500/20 text-amber-800 dark:text-amber-200 shadow-sm border border-slate-200 dark:border-amber-400/40' : 'text-slate-600 dark:text-slate-400'}`}>
          单总线数据通路
        </button>
      </div>

      {cpu.mode === 'pipeline' ? (
        <div className="space-y-3">
          <div className="rounded-xl border border-slate-200 dark:border-slate-700/60 bg-slate-50/80 dark:bg-slate-900/70 p-3 space-y-2">
            <div className="text-slate-800 dark:text-slate-300 font-semibold">选择经典 408 冒险 / 真题场景</div>
            <div className="grid grid-cols-2 gap-1.5">
              {(Object.keys(PIPELINE_PRESETS) as PipelinePreset[]).map((p) => (
                <button
                  key={p}
                  onClick={() => updateCpu({ pipelinePreset: p, cycle: p === 'exam2024' ? 5 : 4 })}
                  className={`py-1.5 px-1.5 rounded-md border text-[10px] font-medium transition ${
                    cpu.pipelinePreset === p
                      ? p === 'exam2024'
                        ? 'bg-rose-600 border-rose-600 text-white dark:bg-rose-500/25 dark:border-rose-400 dark:text-rose-100'
                        : 'bg-blue-600 border-blue-600 text-white dark:bg-sky-500/20 dark:border-sky-400 dark:text-sky-200'
                      : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-400 hover:border-blue-400'
                  }`}
                >
                  {p === 'alu_raw' ? 'ALU-ALU 冒险' : p === 'load_use' ? 'LOAD-USE 冒险' : p === 'branch' ? 'BEQ 分支冲刷' : '★ 2024真题 sum+=a[i]'}
                </button>
              ))}
            </div>
            <p className="text-[10px] text-slate-600 dark:text-slate-400 leading-relaxed">{PIPELINE_PRESETS[cpu.pipelinePreset].desc}</p>

            <div className="flex items-center justify-between pt-1">
              <label className="flex items-center gap-1.5 cursor-pointer">
                <input type="checkbox" checked={cpu.forwarding} onChange={(e) => updateCpu({ forwarding: e.target.checked, cycle: 4 })} />
                <span className="text-emerald-700 dark:text-emerald-300 font-medium">开启转发旁路 (Forwarding)</span>
              </label>
              {cpu.pipelinePreset === 'branch' && (
                <label className="flex items-center gap-1.5 cursor-pointer">
                  <input type="checkbox" checked={cpu.branchPredict} onChange={(e) => updateCpu({ branchPredict: e.target.checked, cycle: 3 })} />
                  <span className="text-amber-700 dark:text-amber-300 font-medium">分支预测命中</span>
                </label>
              )}
            </div>

            <div className="flex items-center gap-2 pt-1">
              <button onClick={() => updateCpu({ cycle: Math.max(1, cpu.cycle - 1) })} className="px-2.5 py-1 rounded bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200">-1 拍</button>
              <input type="range" min={1} max={sim.totalCycles} value={Math.min(cpu.cycle, sim.totalCycles)} onChange={(e) => updateCpu({ cycle: Number(e.target.value) })} className="flex-1" />
              <button onClick={() => updateCpu({ cycle: Math.min(sim.totalCycles, cpu.cycle + 1) })} className="px-2.5 py-1 rounded bg-rose-600 dark:bg-rose-500/20 border border-rose-600 dark:border-rose-400/50 text-white dark:text-rose-200">+1 拍</button>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 dark:border-slate-700/60 bg-white dark:bg-slate-950/80 p-2.5 overflow-x-auto shadow-sm">
            <div className="flex justify-between text-[10px] text-slate-500 dark:text-slate-400 mb-1.5">
              <span className="font-bold text-slate-800 dark:text-slate-200">流水线时空图（点列联动 3D）</span>
              <span className="font-mono text-amber-700 dark:text-amber-300 font-semibold">
                总 {sim.totalCycles} 拍 · 停顿 {sim.stallCount} · {sim.speedupVsSingle.toFixed(2)}×
              </span>
            </div>
            <table className="w-full text-[9px] font-mono border-collapse">
              <thead>
                <tr>
                  <th className="text-left text-slate-400 pr-2">指令</th>
                  {Array.from({ length: sim.totalCycles }).map((_, ci) => (
                    <th key={ci} onClick={() => updateCpu({ cycle: ci + 1 })} className={`px-1 py-0.5 cursor-pointer rounded-t ${cpu.cycle === ci + 1 ? 'bg-blue-100 dark:bg-sky-500/30 text-blue-700 dark:text-sky-200 font-bold' : 'text-slate-500'}`}>
                      C{ci + 1}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {sim.instructions.map((ins, ri) => (
                  <tr key={ins.id} className="border-t border-slate-100 dark:border-slate-800/80">
                    <td className="py-1 pr-1.5 whitespace-nowrap font-semibold text-slate-700 dark:text-slate-300">{ins.text.split(',')[0]}</td>
                    {sim.matrix[ri].map((cell, ci) => (
                      <td key={ci} onClick={() => updateCpu({ cycle: ci + 1 })} className={`text-center px-0.5 py-1 cursor-pointer ${cpu.cycle === ci + 1 ? 'bg-blue-50 dark:bg-sky-500/15' : ''}`}>
                        {cell && (
                          <span className={`inline-block rounded px-1 py-0.5 font-semibold ${cell.includes('*') ? 'bg-rose-100 dark:bg-rose-500/30 text-rose-700 dark:text-rose-200' : 'bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-100'}`}>
                            {cell}
                          </span>
                        )}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          <div className="rounded-xl border border-slate-200 dark:border-slate-700/60 bg-slate-50/80 dark:bg-slate-900/70 p-3 space-y-2">
            <div className="grid grid-cols-3 gap-1.5">
              {(['LOAD', 'ADD', 'BEQ'] as DatapathInstruction[]).map((ins) => (
                <button key={ins} onClick={() => updateCpu({ instruction: ins, microStep: 0 })} className={`py-1.5 rounded-md border font-mono font-bold ${cpu.instruction === ins ? 'bg-amber-600 border-amber-600 text-white dark:bg-amber-500/20 dark:border-amber-400 dark:text-amber-200' : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400'}`}>
                  {ins}
                </button>
              ))}
            </div>
            <div className="grid grid-cols-2 gap-1.5 pt-1">
              <button onClick={() => updateCpu({ controlType: 'hardwired' })} className={`py-1 rounded border text-[11px] ${cpu.controlType === 'hardwired' ? 'bg-blue-600 border-blue-600 text-white dark:bg-sky-500/20 dark:border-sky-400 dark:text-sky-200' : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400'}`}>
                硬布线控制器
              </button>
              <button onClick={() => updateCpu({ controlType: 'microprogram' })} className={`py-1 rounded border text-[11px] ${cpu.controlType === 'microprogram' ? 'bg-purple-600 border-purple-600 text-white dark:bg-purple-500/20 dark:border-purple-400 dark:text-purple-200' : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400'}`}>
                微程序控制器 (CM)
              </button>
            </div>
            <div className="flex items-center gap-2 pt-1">
              <button onClick={() => updateCpu({ microStep: Math.max(0, cpu.microStep - 1) })} className="px-2.5 py-1 rounded bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700">上一拍</button>
              <button onClick={() => updateCpu({ microStep: Math.min(dpSteps.length - 1, cpu.microStep + 1) })} className="px-2.5 py-1 rounded bg-amber-600 dark:bg-amber-500/20 border border-amber-600 dark:border-amber-400/50 text-white dark:text-amber-200">下一微操作</button>
              <span className="ml-auto font-mono text-slate-500 dark:text-slate-400">{cpu.microStep + 1}/{dpSteps.length}</span>
            </div>
          </div>

          <div className="space-y-1.5">
            {dpSteps.map((s, idx) => (
              <div key={idx} onClick={() => updateCpu({ microStep: idx })} className={`rounded-lg border p-2 cursor-pointer transition ${idx === cpu.microStep ? 'bg-amber-50 dark:bg-amber-500/15 border-amber-400 text-slate-900 dark:text-white' : 'bg-white dark:bg-slate-900/60 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400'}`}>
                <div className="font-semibold">{s.phase} · {s.title}</div>
                <div className="font-mono text-[10px] text-amber-700 dark:text-amber-300 mt-0.5">{s.signals.join(' , ')}</div>
              </div>
            ))}
          </div>
          <div className="rounded-lg bg-slate-900 dark:bg-slate-950/70 border border-slate-800 p-2 font-mono text-[10px] text-amber-300">
            当前微操作：{dpStep.signals.join(' → ')}
          </div>
        </div>
      )}
    </div>
  );
};
