import React from 'react';
import { AddressingMode, useAppStore } from '../../store/useAppStore';

const MODES: { id: AddressingMode; name: string; ea: string; visits: number; use: string }[] = [
  { id: 'immediate', name: '立即寻址', ea: '操作数 = A', visits: 0, use: '给变量赋常量' },
  { id: 'register', name: '寄存器寻址', ea: '操作数 = (R)', visits: 0, use: '高频局部变量运算' },
  { id: 'direct', name: '直接寻址', ea: 'EA = A', visits: 1, use: '访问固定全局变量' },
  { id: 'indirect', name: '一次间接', ea: 'EA = (A)', visits: 2, use: '指针解引用/子程序参数' },
  { id: 'reg_indirect', name: '寄存器间接', ea: 'EA = (R)', visits: 1, use: '指针变量快速访问' },
  { id: 'base', name: '基址寻址', ea: 'EA = (BR) + A', visits: 1, use: 'OS 多道程序重定位' },
  { id: 'index', name: '变址寻址', ea: 'EA = (IX) + A', visits: 1, use: '遍历数组元素 a[i]' },
  { id: 'relative', name: '相对寻址', ea: 'EA = (PC+L) + A', visits: 1, use: '分支跳转/位置无关代码' },
];

export const Ch4InstLab: React.FC = () => {
  const inst = useAppStore((s) => s.instState);
  const updateInst = useAppStore((s) => s.updateInst);

  return (
    <div className="space-y-3 text-xs">
      <div className="grid grid-cols-2 gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-700/60">
        <button onClick={() => updateInst({ subMode: 'addressing' })} className={`py-1.5 rounded-md font-medium ${inst.subMode === 'addressing' ? 'bg-white dark:bg-amber-500/20 text-amber-800 dark:text-amber-200 shadow-sm border border-slate-200 dark:border-amber-400/40' : 'text-slate-600 dark:text-slate-400'}`}>
          8 种寻址方式
        </button>
        <button onClick={() => updateInst({ subMode: 'endian' })} className={`py-1.5 rounded-md font-medium ${inst.subMode === 'endian' ? 'bg-white dark:bg-amber-500/20 text-amber-800 dark:text-amber-200 shadow-sm border border-slate-200 dark:border-amber-400/40' : 'text-slate-600 dark:text-slate-400'}`}>
          大小端 & 边界对齐
        </button>
      </div>

      {inst.subMode === 'addressing' ? (
        <div className="space-y-2">
          {MODES.map((m) => (
            <button
              key={m.id}
              onClick={() => updateInst({ addressingMode: m.id })}
              className={`w-full text-left rounded-xl border p-2.5 transition ${
                inst.addressingMode === m.id
                  ? 'bg-amber-50 dark:bg-amber-500/15 border-amber-400 text-slate-900 dark:text-white shadow-sm'
                  : 'bg-white dark:bg-slate-900/70 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-slate-300'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="font-semibold">{m.name}</span>
                <span className={`font-mono text-[10px] px-1.5 py-0.5 rounded font-semibold ${m.visits === 0 ? 'bg-emerald-50 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-300' : m.visits === 2 ? 'bg-rose-50 dark:bg-rose-500/20 text-rose-700 dark:text-rose-300' : 'bg-blue-50 dark:bg-sky-500/20 text-blue-700 dark:text-sky-300'}`}>
                  {m.visits} 次访存
                </span>
              </div>
              <div className="flex justify-between mt-1 text-[10px] text-slate-500 dark:text-slate-400">
                <span className="font-mono text-blue-700 dark:text-sky-300 font-medium">{m.ea}</span>
                <span>{m.use}</span>
              </div>
            </button>
          ))}
        </div>
      ) : (
        <div className="space-y-3">
          <div className="rounded-xl border border-slate-200 dark:border-slate-700/60 bg-slate-50/80 dark:bg-slate-900/70 p-3 space-y-2.5">
            <div className="text-slate-800 dark:text-slate-300 font-semibold">32 位字：0x12345678</div>
            <div className="grid grid-cols-2 gap-2">
              <button onClick={() => updateInst({ endian: 'little' })} className={`py-2 rounded-lg border font-medium ${inst.endian === 'little' ? 'bg-emerald-600 border-emerald-600 text-white dark:bg-emerald-500/20 dark:border-emerald-400 dark:text-emerald-200' : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400'}`}>
                小端 (x86/RISC-V)
              </button>
              <button onClick={() => updateInst({ endian: 'big' })} className={`py-2 rounded-lg border font-medium ${inst.endian === 'big' ? 'bg-rose-600 border-rose-600 text-white dark:bg-rose-500/20 dark:border-rose-400 dark:text-rose-200' : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400'}`}>
                大端 (网络字节序)
              </button>
            </div>
            <label className="flex items-center justify-between pt-1 text-slate-700 dark:text-slate-300">
              <span>启用 4 字节边界对齐</span>
              <input type="checkbox" checked={inst.aligned} onChange={(e) => updateInst({ aligned: e.target.checked })} />
            </label>
          </div>

          <div className="rounded-xl bg-white dark:bg-slate-950/70 border border-slate-200 dark:border-slate-700/60 p-3 font-mono text-[11px] space-y-1 shadow-sm">
            <div className="text-slate-500 dark:text-slate-400">低地址 → 高地址 字节排布：</div>
            <div className="text-amber-700 dark:text-amber-300 font-bold text-sm">
              {inst.endian === 'little' ? '78  |  56  |  34  |  12' : '12  |  34  |  56  |  78'}
            </div>
            <div className="font-sans text-[10px] text-slate-500 dark:text-slate-400 pt-1">
              口诀：<strong>小端“小地址放低字节(LSB)”</strong>；大端按人类阅读顺序排布。
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
