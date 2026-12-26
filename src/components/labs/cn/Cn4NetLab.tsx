import React, { useMemo } from 'react';
import { useAppStore } from '../../../store/useAppStore';
import { fragmentIpv4, matchLongestPrefix } from '../../../utils/cnSim';

export const Cn4NetLab: React.FC = () => {
  const net = useAppStore((s) => s.cnNetState);
  const update = useAppStore((s) => s.updateCnNet);

  const lpm = useMemo(() => matchLongestPrefix(net.targetIp), [net.targetIp]);
  const frag = useMemo(() => fragmentIpv4(net.totalBytes, net.mtuBytes), [net.totalBytes, net.mtuBytes]);

  return (
    <div className="space-y-3 text-xs">
      <div className="grid grid-cols-3 gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-700/60">
        {[
          { id: 'cidr', label: 'CIDR 路由' },
          { id: 'fragment', label: 'IPv4 分片' },
          { id: 'nat', label: 'NAT + ARP' },
        ].map((m) => (
          <button
            key={m.id}
            onClick={() => update({ mode: m.id as typeof net.mode })}
            className={`py-1.5 rounded-md font-medium ${net.mode === m.id ? 'bg-white dark:bg-purple-500/20 text-purple-700 dark:text-purple-200 shadow-sm border border-slate-200 dark:border-purple-400/40' : 'text-slate-600 dark:text-slate-400'}`}
          >
            {m.label}
          </button>
        ))}
      </div>

      {net.mode === 'cidr' && (
        <div className="space-y-3">
          <div className="rounded-xl border border-slate-200 dark:border-slate-700/60 bg-slate-50/80 dark:bg-slate-900/70 p-3 space-y-2">
            <label className="block space-y-1">
              <span className="text-slate-700 dark:text-slate-300 font-medium">输入目的 IPv4 地址测试最长前缀匹配</span>
              <input type="text" value={net.targetIp} onChange={(e) => update({ targetIp: e.target.value })} className="w-full rounded-md bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 px-2.5 py-1.5 font-mono text-blue-700 dark:text-sky-300" />
            </label>
            <div className="flex flex-wrap gap-1.5">
              {['202.118.1.35', '202.118.1.90', '202.118.5.12', '8.8.8.8'].map((ip) => (
                <button key={ip} onClick={() => update({ targetIp: ip })} className="px-2 py-0.5 rounded bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-mono text-[10px] text-slate-700 dark:text-slate-300 hover:border-blue-400">
                  {ip}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            {lpm.checks.map((c) => {
              const isWin = lpm.winner?.id === c.entry.id;
              return (
                <div key={c.entry.id} className={`rounded-lg border p-2 font-mono text-[10px] ${isWin ? 'bg-emerald-50 dark:bg-emerald-500/15 border-emerald-400 text-emerald-900 dark:text-emerald-100' : c.matched ? 'bg-blue-50/70 dark:bg-sky-500/10 border-blue-200 dark:border-sky-500/30 text-blue-900 dark:text-sky-200' : 'bg-white dark:bg-slate-900/60 border-slate-200 dark:border-slate-800 text-slate-500'}`}>
                  <div className="flex justify-between font-bold">
                    <span>{c.entry.dest}/{c.entry.prefix} → {c.entry.iface}</span>
                    <span>{isWin ? '★ 最长命中' : c.matched ? '命中(较短)' : '不匹配'}</span>
                  </div>
                  <div className="text-[9px] opacity-80 mt-0.5">掩码 {c.maskStr} · 按位与 = {c.maskedResult}</div>
                </div>
              );
            })}
          </div>

          {/* Routing Protocols quick ref (2024 Q47!) */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-700/60 bg-white dark:bg-slate-900/70 p-2.5 space-y-1.5">
            <div className="font-bold text-slate-800 dark:text-purple-300">2024 真题高频：RIP / OSPF / BGP 对比</div>
            <div className="grid grid-cols-3 gap-1">
              {(['rip', 'ospf', 'bgp'] as const).map((p) => (
                <button key={p} onClick={() => update({ protoCompare: p })} className={`py-1 rounded border text-[10px] font-mono uppercase font-bold ${net.protoCompare === p ? 'bg-purple-600 border-purple-600 text-white' : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400'}`}>
                  {p}
                </button>
              ))}
            </div>
            <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed">
              {net.protoCompare === 'rip' && 'RIP（UDP 520）：距离向量算法，最大跳数 15（16 不可达），仅适合小型网络，存在慢收敛（坏消息传得慢）。'}
              {net.protoCompare === 'ospf' && 'OSPF（直封 IP 协议号 89）：链路状态 + Dijkstra，全网洪泛链路状态，无 15 跳限制，大型 AS 首选 IGP！'}
              {net.protoCompare === 'bgp' && 'BGP（TCP 179）：AS 间用 eBGP、AS 内用 iBGP，通过 UPDATE 报文通告 AS-PATH 路径向量防环路。'}
            </p>
          </div>
        </div>
      )}

      {net.mode === 'fragment' && (
        <div className="space-y-3">
          <div className="rounded-xl border border-slate-200 dark:border-slate-700/60 bg-slate-50/80 dark:bg-slate-900/70 p-3 space-y-2.5">
            <label className="block space-y-1">
              <div className="flex justify-between text-slate-600 dark:text-slate-300"><span>原 IP 数据报总长 (含 20B 首部)</span><span className="font-mono font-bold text-blue-700 dark:text-sky-300">{net.totalBytes} B</span></div>
              <input type="range" min={800} max={5000} step={100} value={net.totalBytes} onChange={(e) => update({ totalBytes: Number(e.target.value) })} className="w-full" />
            </label>
            <label className="block space-y-1">
              <div className="flex justify-between text-slate-600 dark:text-slate-300"><span>链路 MTU 上限</span><span className="font-mono font-bold text-rose-700 dark:text-rose-300">{net.mtuBytes} B</span></div>
              <input type="range" min={500} max={1500} step={20} value={net.mtuBytes} onChange={(e) => update({ mtuBytes: Number(e.target.value) })} className="w-full" />
            </label>
            <div className="flex gap-1.5">
              <button onClick={() => update({ totalBytes: 3000, mtuBytes: 800 })} className="px-2 py-0.5 rounded bg-rose-50 dark:bg-rose-500/15 border border-rose-200 dark:border-rose-500/30 text-rose-700 dark:text-rose-300 text-[10px]">经典坑点 3000B / MTU800</button>
              <button onClick={() => update({ totalBytes: 3820, mtuBytes: 1420 })} className="px-2 py-0.5 rounded bg-blue-50 dark:bg-sky-500/15 border border-blue-200 dark:border-sky-500/30 text-blue-700 dark:text-sky-300 text-[10px]">3820B / MTU1420</button>
            </div>
          </div>

          <div className="rounded-xl border border-purple-200 dark:border-purple-500/30 bg-purple-50/70 dark:bg-purple-950/20 p-2.5 text-[11px] text-purple-900 dark:text-purple-200">
            最大分片载荷 = ⌊({frag.mtu} - 20) / 8⌋ × 8 = <strong>{frag.maxPayloadPerFrag} B</strong>（总长 {frag.maxPayloadPerFrag + 20} B）
          </div>

          <div className="space-y-1">
            {frag.fragments.map((f) => (
              <div key={f.index} className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 px-2.5 py-1.5 flex justify-between font-mono text-[10px]">
                <span className="font-bold text-slate-800 dark:text-slate-100">片#{f.index + 1} · 总长 {f.totalLen}B (载{f.payloadLen}B)</span>
                <span className={f.mf === 1 ? 'text-amber-700 dark:text-amber-300' : 'text-emerald-700 dark:text-emerald-300'}>MF={f.mf} · 偏移={f.offsetField}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {net.mode === 'nat' && (
        <div className="space-y-3">
          <div className="rounded-xl border border-slate-200 dark:border-slate-700/60 bg-slate-50/80 dark:bg-slate-900/70 p-3 space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-bold text-slate-900 dark:text-purple-300">NAT 跨网段转发步骤</span>
              <span className="font-mono text-purple-700 dark:text-purple-300">{net.natStep + 1} / 4</span>
            </div>
            <div className="flex gap-2">
              <button onClick={() => update({ natStep: Math.max(0, net.natStep - 1) })} className="px-2.5 py-1 rounded bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700">上一步</button>
              <button onClick={() => update({ natStep: (net.natStep + 1) % 4 })} className="flex-1 py-1 rounded bg-purple-600 text-white font-medium">推进转发</button>
            </div>
          </div>
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-3 font-mono text-[10px] space-y-1.5">
            <div className="font-sans font-bold text-slate-800 dark:text-slate-200">NAT 地址转换表（NAPT）</div>
            <div className="flex justify-between text-slate-600 dark:text-slate-300 border-t border-slate-200 dark:border-slate-800 pt-1">
              <span>内网 192.168.1.10:5012</span>
              <span className="text-emerald-700 dark:text-emerald-300">↔ 公网 202.118.1.1:40001</span>
            </div>
            <p className="font-sans text-[11px] text-slate-600 dark:text-slate-400 pt-1 leading-relaxed">
              ★ 记住：普通路由仅改 MAC 与 TTL；<strong>NAT 路由同步改写源 IP/源端口（去程）或目的 IP/目的端口（回程）</strong>！
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
