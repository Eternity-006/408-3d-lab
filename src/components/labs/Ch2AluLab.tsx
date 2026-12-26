import React, { useMemo } from 'react';
import { useAppStore } from '../../store/useAppStore';
import { computeBoothMul, computeComplementOp, parseFloat32Input } from '../../utils/binaryMath';

export const Ch2AluLab: React.FC = () => {
  const alu = useAppStore((s) => s.aluState);
  const updateAlu = useAppStore((s) => s.updateAlu);

  const comp = useMemo(() => computeComplementOp(alu.opA, alu.opB, alu.operation), [alu.opA, alu.opB, alu.operation]);
  const f754 = useMemo(() => parseFloat32Input(alu.floatInput), [alu.floatInput]);
  const booth = useMemo(() => computeBoothMul(alu.boothA, alu.boothB), [alu.boothA, alu.boothB]);

  return (
    <div className="space-y-3 text-xs">
      <div className="grid grid-cols-3 gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-700/60">
        {[
          { id: 'complement', label: '补码与溢出' },
          { id: 'float754', label: 'IEEE 754' },
          { id: 'booth', label: 'Booth 乘法' },
        ].map((t) => (
          <button
            key={t.id}
            onClick={() => updateAlu({ mode: t.id as typeof alu.mode })}
            className={`py-1.5 rounded-md font-medium transition ${
              alu.mode === t.id
                ? 'bg-white dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 shadow-sm border border-slate-200 dark:border-emerald-400/40'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {alu.mode === 'complement' && (
        <div className="space-y-3">
          <div className="rounded-xl border border-slate-200 dark:border-slate-700/60 bg-slate-50/80 dark:bg-slate-900/70 p-3 space-y-2.5">
            <div className="grid grid-cols-2 gap-2">
              <label className="space-y-1">
                <span className="text-slate-600 dark:text-slate-400">操作数 A (-128~127)</span>
                <input type="number" min={-128} max={127} value={alu.opA} onChange={(e) => updateAlu({ opA: Number(e.target.value) })} className="w-full rounded-md bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 px-2 py-1 font-mono text-blue-700 dark:text-sky-300" />
              </label>
              <label className="space-y-1">
                <span className="text-slate-600 dark:text-slate-400">操作数 B (-128~127)</span>
                <input type="number" min={-128} max={127} value={alu.opB} onChange={(e) => updateAlu({ opB: Number(e.target.value) })} className="w-full rounded-md bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 px-2 py-1 font-mono text-emerald-700 dark:text-emerald-300" />
              </label>
            </div>
            <div className="flex gap-2">
              <button onClick={() => updateAlu({ operation: 'add' })} className={`flex-1 py-1.5 rounded-md border font-semibold ${alu.operation === 'add' ? 'bg-blue-600 border-blue-600 text-white dark:bg-sky-500/20 dark:border-sky-400 dark:text-sky-200' : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400'}`}>
                加法 A + B
              </button>
              <button onClick={() => updateAlu({ operation: 'sub' })} className={`flex-1 py-1.5 rounded-md border font-semibold ${alu.operation === 'sub' ? 'bg-amber-600 border-amber-600 text-white dark:bg-amber-500/20 dark:border-amber-400 dark:text-amber-200' : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400'}`}>
                减法 A - B
              </button>
            </div>
            <div className="flex flex-wrap gap-1.5 pt-1">
              <button onClick={() => updateAlu({ opA: 98, opB: 45, operation: 'add' })} className="px-2 py-0.5 rounded bg-rose-50 dark:bg-rose-500/15 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-500/30">正溢出 98+45</button>
              <button onClick={() => updateAlu({ opA: -90, opB: -60, operation: 'add' })} className="px-2 py-0.5 rounded bg-rose-50 dark:bg-rose-500/15 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-500/30">负溢出 -90-60</button>
              <button onClick={() => updateAlu({ opA: 32, opB: 48, operation: 'sub' })} className="px-2 py-0.5 rounded bg-blue-50 dark:bg-sky-500/15 text-blue-700 dark:text-sky-300 border border-blue-200 dark:border-sky-500/30">CF借位 32-48</button>
            </div>
          </div>

          <div className="grid grid-cols-4 gap-1.5">
            {[
              { k: 'OF', v: comp.OF, tip: '有符号溢出' },
              { k: 'SF', v: comp.SF, tip: '符号位' },
              { k: 'ZF', v: comp.ZF, tip: '结果为零' },
              { k: 'CF', v: comp.CF, tip: '进/借位' },
            ].map((f) => (
              <div key={f.k} className={`rounded-lg border p-2 text-center ${f.v ? 'bg-amber-50 dark:bg-slate-800 border-amber-400 text-slate-900 dark:text-white' : 'bg-white dark:bg-slate-900/70 border-slate-200 dark:border-slate-700/50 text-slate-600 dark:text-slate-300'}`}>
                <div className="font-mono font-bold text-sm">{f.k}={f.v}</div>
                <div className="text-[9px] text-slate-500 dark:text-slate-400">{f.tip}</div>
              </div>
            ))}
          </div>

          <div className="rounded-xl border border-slate-200 dark:border-slate-700/50 bg-slate-900 dark:bg-slate-950/70 p-2.5 font-mono text-[11px] text-slate-200 space-y-1">
            <div>[A]补  = <span className="text-sky-300">{comp.aBin}</span> ({comp.aDec})</div>
            <div>{comp.operation === 'add' ? '[B]补 ' : '[-B]补'} = <span className="text-emerald-300">{comp.bEffBin}</span></div>
            <div className="border-t border-slate-700 pt-1">
              结果   = <span className={comp.OF ? 'text-rose-400' : 'text-amber-300'}>{comp.sumBin}</span> (双符号 {comp.doubleSignSum.slice(0, 2)})
            </div>
          </div>
          <p className={`rounded-lg p-2.5 border leading-relaxed ${comp.OF ? 'bg-rose-50 dark:bg-rose-500/10 border-rose-200 dark:border-rose-500/30 text-rose-800 dark:text-rose-200' : 'bg-emerald-50 dark:bg-emerald-500/10 border-emerald-200 dark:border-emerald-500/30 text-emerald-900 dark:text-emerald-100'}`}>
            {comp.explanation}
          </p>
        </div>
      )}

      {alu.mode === 'float754' && (
        <div className="space-y-3">
          <div className="rounded-xl border border-slate-200 dark:border-slate-700/60 bg-slate-50/80 dark:bg-slate-900/70 p-3 space-y-2">
            <label className="block space-y-1">
              <span className="text-slate-700 dark:text-slate-300 font-medium">输入十进制 / 0x十六进制 / 32位二进制</span>
              <input type="text" value={alu.floatInput} onChange={(e) => updateAlu({ floatInput: e.target.value })} className="w-full rounded-md bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 px-2.5 py-1.5 font-mono text-blue-700 dark:text-sky-300" placeholder="-13.625 或 0xC15A0000" />
            </label>
            <div className="flex flex-wrap gap-1.5">
              {['-13.625', '0.15625', '0x00400000', '0x7F800000', '0x7FC00000', '-0'].map((ex) => (
                <button key={ex} onClick={() => updateAlu({ floatInput: ex })} className="px-2 py-0.5 rounded bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-blue-400 font-mono text-[10px]">
                  {ex === '0x00400000' ? '非规格化' : ex === '0x7F800000' ? '+∞' : ex === '0x7FC00000' ? 'NaN' : ex}
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 dark:border-slate-700/50 bg-white dark:bg-slate-950/70 p-3 space-y-2 font-mono shadow-sm">
            <div className="flex justify-between">
              <span className="text-slate-500 dark:text-slate-400">十六进制</span>
              <span className="text-amber-700 dark:text-amber-300 font-bold">{f754.hex}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500 dark:text-slate-400">分类</span>
              <span className="text-purple-700 dark:text-purple-300 font-semibold">{f754.kindLabel}</span>
            </div>
            <div className="flex gap-1 text-[10px] pt-1">
              <div className="bg-rose-50 dark:bg-rose-500/20 border border-rose-200 dark:border-rose-400/40 rounded px-1.5 py-1 text-rose-700 dark:text-rose-300">S:{f754.signBit}</div>
              <div className="bg-blue-50 dark:bg-sky-500/20 border border-blue-200 dark:border-sky-400/40 rounded px-1.5 py-1 text-blue-700 dark:text-sky-300">E:{f754.expBits} ({f754.expRaw})</div>
              <div className="bg-emerald-50 dark:bg-emerald-500/20 border border-emerald-200 dark:border-emerald-400/40 rounded px-1.5 py-1 text-emerald-700 dark:text-emerald-300 truncate flex-1">M:{f754.mantBits}</div>
            </div>
            <p className="text-[11px] font-sans text-slate-700 dark:text-slate-200 leading-relaxed pt-1">{f754.formulaText}</p>
            <p className="text-[10px] font-sans text-amber-700 dark:text-amber-300/90">
              💡 可直接点击左侧 3D 机械键帽翻转任意一位，观察规格化与非规格化跳变！
            </p>
          </div>
        </div>
      )}

      {alu.mode === 'booth' && (
        <div className="space-y-3">
          <div className="rounded-xl border border-slate-200 dark:border-slate-700/60 bg-slate-50/80 dark:bg-slate-900/70 p-3 space-y-2">
            <div className="grid grid-cols-2 gap-2">
              <label className="space-y-1">
                <span className="text-slate-600 dark:text-slate-400">被乘数 X (-7~7)</span>
                <input type="number" min={-7} max={7} value={alu.boothA} onChange={(e) => updateAlu({ boothA: Number(e.target.value), boothStep: 0 })} className="w-full rounded-md bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 px-2 py-1 font-mono text-blue-700 dark:text-sky-300" />
              </label>
              <label className="space-y-1">
                <span className="text-slate-600 dark:text-slate-400">乘数 Y (-7~7)</span>
                <input type="number" min={-7} max={7} value={alu.boothB} onChange={(e) => updateAlu({ boothB: Number(e.target.value), boothStep: 0 })} className="w-full rounded-md bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 px-2 py-1 font-mono text-emerald-700 dark:text-emerald-300" />
              </label>
            </div>
            <div className="flex items-center gap-2 pt-1">
              <button onClick={() => updateAlu({ boothStep: Math.max(0, alu.boothStep - 1) })} className="px-2.5 py-1 rounded bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200">上一步</button>
              <button onClick={() => updateAlu({ boothStep: Math.min(booth.steps.length - 1, alu.boothStep + 1) })} className="px-2.5 py-1 rounded bg-emerald-600 dark:bg-emerald-500/20 border border-emerald-600 dark:border-emerald-400/50 text-white dark:text-emerald-200">下一步</button>
              <span className="text-slate-500 dark:text-slate-400 ml-auto font-mono">{alu.boothStep} / {booth.steps.length - 1}</span>
            </div>
          </div>

          <div className="space-y-1.5">
            {booth.steps.map((s) => (
              <div key={s.step} onClick={() => updateAlu({ boothStep: s.step })} className={`rounded-lg border p-2 cursor-pointer font-mono text-[10px] transition ${alu.boothStep === s.step ? 'bg-emerald-50 dark:bg-emerald-500/15 border-emerald-400 text-slate-900 dark:text-white' : 'bg-white dark:bg-slate-900/60 border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400'}`}>
                <div className="flex justify-between">
                  <span className="font-sans font-semibold">{s.label}</span>
                  <span>ACC:{s.acc} | MQ:{s.mq} | Q₋₁:{s.qMinus1}</span>
                </div>
                <div className="font-sans text-[10px] mt-0.5 text-slate-600 dark:text-slate-300">{s.action}</div>
              </div>
            ))}
          </div>
          <div className="rounded-lg bg-blue-50 dark:bg-sky-500/10 border border-blue-200 dark:border-sky-500/30 p-2 font-mono text-blue-800 dark:text-sky-200 font-semibold">
            最终积：{booth.aDec} × {booth.bDec} = {booth.productDec}（补码 {booth.productBin}）
          </div>
        </div>
      )}
    </div>
  );
};
