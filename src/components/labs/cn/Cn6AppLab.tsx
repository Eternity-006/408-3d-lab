import React from 'react';
import { useAppStore } from '../../../store/useAppStore';
import { calcHttpTiming } from '../../../utils/cnSim';

export const Cn6AppLab: React.FC = () => {
  const app = useAppStore((s) => s.cnAppState);
  const update = useAppStore((s) => s.updateCnApp);
  const http = calcHttpTiming(app.objects, app.rttMs);

  return (
    <div className="space-y-3 text-xs">
      <div className="grid grid-cols-2 gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-700/60">
        <button onClick={() => update({ mode: 'dns' })} className={`py-1.5 rounded-md font-medium ${app.mode === 'dns' ? 'bg-white dark:bg-purple-500/20 text-purple-700 dark:text-purple-200 shadow-sm border border-slate-200 dark:border-purple-400/40' : 'text-slate-600 dark:text-slate-400'}`}>
          DNS 域名解析
        </button>
        <button onClick={() => update({ mode: 'http' })} className={`py-1.5 rounded-md font-medium ${app.mode === 'http' ? 'bg-white dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-200 shadow-sm border border-slate-200 dark:border-emerald-400/40' : 'text-slate-600 dark:text-slate-400'}`}>
          HTTP RTT 对比
        </button>
      </div>

      {app.mode === 'dns' ? (
        <div className="space-y-3">
          <div className="rounded-xl border border-slate-200 dark:border-slate-700/60 bg-slate-50/80 dark:bg-slate-900/70 p-3 space-y-2.5">
            <div className="grid grid-cols-2 gap-1.5">
              <button onClick={() => update({ dnsMode: 'iterative', dnsStep: 4 })} className={`py-1.5 rounded-md border font-medium ${app.dnsMode === 'iterative' ? 'bg-purple-600 border-purple-600 text-white' : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400'}`}>
                递归 + 迭代 (实际)
              </button>
              <button onClick={() => update({ dnsMode: 'recursive', dnsStep: 4 })} className={`py-1.5 rounded-md border font-medium ${app.dnsMode === 'recursive' ? 'bg-amber-600 border-amber-600 text-white' : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400'}`}>
                全递归查询
              </button>
            </div>
            <div className="flex items-center gap-2">
              <button onClick={() => update({ dnsStep: Math.max(0, app.dnsStep - 1) })} className="px-2.5 py-1 rounded bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700">上一步</button>
              <button onClick={() => update({ dnsStep: (app.dnsStep % 4) + 1 })} className="flex-1 py-1 rounded bg-purple-600 text-white font-medium">步进查询 ({app.dnsStep}/4)</button>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-3 space-y-1.5 text-[11px]">
            <div className="font-bold text-slate-800 dark:text-sky-300">408 高频协议端口速查表</div>
            <div className="grid grid-cols-2 gap-1 font-mono text-[10px] text-slate-700 dark:text-slate-300">
              <span>HTTP: TCP 80</span><span>HTTPS: TCP 443</span>
              <span>FTP: TCP 21/20</span><span>SMTP/POP3: TCP 25/110</span>
              <span>DNS: UDP/TCP 53</span><span>DHCP: UDP 67/68</span>
              <span>RIP: UDP 520</span><span>BGP: TCP 179</span>
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          <div className="rounded-xl border border-slate-200 dark:border-slate-700/60 bg-slate-50/80 dark:bg-slate-900/70 p-3 space-y-2.5">
            <label className="block space-y-1">
              <div className="flex justify-between text-slate-600 dark:text-slate-300"><span>页面内嵌对象数 N</span><span className="font-mono font-bold text-blue-700 dark:text-sky-300">{app.objects} 个</span></div>
              <input type="range" min={1} max={12} value={app.objects} onChange={(e) => update({ objects: Number(e.target.value) })} className="w-full" />
            </label>
            <label className="block space-y-1">
              <div className="flex justify-between text-slate-600 dark:text-slate-300"><span>往返时延 RTT</span><span className="font-mono font-bold text-emerald-700 dark:text-emerald-300">{app.rttMs} ms</span></div>
              <input type="range" min={5} max={100} step={5} value={app.rttMs} onChange={(e) => update({ rttMs: Number(e.target.value) })} className="w-full" />
            </label>
          </div>
          <div className="space-y-1.5">
            {[
              { id: 'non_persist', name: 'HTTP/1.0 非持续连接', rtt: http.nonPersistentRtts, ms: http.nonPersistentMs, cls: 'text-rose-700 dark:text-rose-300' },
              { id: 'persist_non_pipe', name: 'HTTP/1.1 持续非流水', rtt: http.persistentNonPipeRtts, ms: http.persistentNonPipeMs, cls: 'text-amber-700 dark:text-amber-300' },
              { id: 'persist_pipe', name: 'HTTP/1.1 持续流水线', rtt: http.persistentPipeRtts, ms: http.persistentPipeMs, cls: 'text-emerald-700 dark:text-emerald-300' },
            ].map((item) => (
              <button
                key={item.id}
                onClick={() => update({ httpMode: item.id as typeof app.httpMode })}
                className={`w-full rounded-lg border px-3 py-2 flex justify-between items-center transition ${app.httpMode === item.id ? 'bg-blue-50 dark:bg-sky-500/15 border-blue-400' : 'bg-white dark:bg-slate-900/60 border-slate-200 dark:border-slate-800'}`}
              >
                <span className="font-semibold text-slate-800 dark:text-slate-200">{item.name}</span>
                <span className={`font-mono font-bold ${item.cls}`}>{item.rtt} RTT ({item.ms}ms)</span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
