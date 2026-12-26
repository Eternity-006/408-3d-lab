import React, { useState } from 'react';
import { RoundedBox, Text } from '@react-three/drei';
import { useAppStore } from '../../../store/useAppStore';
import { calcHttpTiming } from '../../../utils/cnSim';
import { SIGNAL_COLORS } from '../../../types/course';
import { LabelBadge, SignalPulse } from '../shared/HardwarePrimitives';
import { HostTower3D, StudioBasePlate } from '../shared/NetworkPrimitives';

const DnsView: React.FC = () => {
  const { dnsMode, dnsStep } = useAppStore((s) => s.cnAppState);

  const clientPos: [number, number, number] = [-5.2, 0, 1.4];
  const localPos: [number, number, number] = [-1.6, 0, 0.2];
  const rootPos: [number, number, number] = [2.2, 0, -2.5];
  const tldPos: [number, number, number] = [5.1, 0, 0.0];
  const authPos: [number, number, number] = [2.2, 0, 2.5];

  const iterPaths: [number, number, number][][] = [
    [[-4.4, 0.45, 1.1], [-2.3, 0.45, 0.4]],
    [[-0.8, 0.45, -0.1], [1.5, 0.45, -2.2]],
    [[-0.8, 0.45, 0.2], [4.3, 0.45, 0.0]],
    [[-0.8, 0.45, 0.5], [1.5, 0.45, 2.2]],
  ];

  const recurPaths: [number, number, number][][] = [
    [[-4.4, 0.45, 1.1], [-2.3, 0.45, 0.4]],
    [[-0.8, 0.45, -0.1], [1.5, 0.45, -2.2]],
    [[2.8, 0.45, -2.0], [4.5, 0.45, -0.5]],
    [[4.5, 0.45, 0.5], [2.8, 0.45, 2.0]],
  ];

  const paths = dnsMode === 'iterative' ? iterPaths : recurPaths;

  return (
    <group>
      <StudioBasePlate size={[14.4, 0.22, 7.8]} title="CN06  //  DNS HIERARCHICAL RESOLUTION (CLICK ANY SERVER)" />

      <HostTower3D
        position={clientPos}
        kind="workstation"
        code="HOST"
        label="客户端"
        subLabel="查 www.408lab.cn"
        accent={SIGNAL_COLORS.addr}
        highlighted
        inspect={{
          id: 'dns-client',
          title: 'DNS 解析客户端（浏览器主机）',
          badge: '查询发起方 · 递归请求',
          accent: SIGNAL_COLORS.addr,
          summary: '用户输入域名后，主机先查本机 hosts 与 DNS 缓存；未命中时向「本地域名服务器」发起一次递归查询（UDP 53）。',
          specs: ['查询协议：优先 UDP 53 端口（单次往返开销极低）', '查询方式：主机 → 本地 DNS 几乎总是采用递归查询'],
          examTip: '408 易错：若本地高速缓存已命中，0 次外部请求即可立刻获得 IP！',
        }}
      />

      <HostTower3D
        position={localPos}
        kind="dns"
        code="LOCAL"
        label="本地 DNS"
        subLabel={dnsMode === 'iterative' ? '代理迭代查询' : '递归转发'}
        accent={SIGNAL_COLORS.cache}
        highlighted={dnsStep >= 1}
        inspect={{
          id: 'dns-local',
          title: '本地域名服务器 (Local DNS / 默认 DNS)',
          badge: '代理查询中枢 · 缓存加速',
          accent: SIGNAL_COLORS.cache,
          summary: '通常由校园网或运营商(ISP)提供（如 DHCP 下发）。代替客户端依次向根、顶级、权威服务器发起迭代查询，并将结果缓存。',
          specs: [
            `当前模式：${dnsMode === 'iterative' ? '对外迭代查询（真实互联网标准）' : '全递归转发（会压垮根服务器，极少使用）'}`,
            '缓存未过期前，局域网其他主机再查同一域名可直接秒回',
          ],
          examTip: '记牢黄金组合：主机→本地 DNS 用「递归」，本地 DNS→根/顶级/权威用「迭代」！',
        }}
      />

      <HostTower3D
        position={rootPos}
        kind="dns"
        code="ROOT"
        label="根域名 (.)"
        subLabel="返回 .cn 地址"
        accent={SIGNAL_COLORS.ctrl}
        highlighted={dnsStep >= 2}
        scale={0.92}
        inspect={{
          id: 'dns-root',
          title: '根域名服务器 (Root DNS · ".")',
          badge: '最高层域名索引',
          accent: SIGNAL_COLORS.ctrl,
          summary: '全球最高层域名服务器（13 组逻辑根，经任播部署数百镜像）。它不直接存具体网站的 IP，只告诉本地 DNS 应该去找哪个顶级域(TLD)服务器！',
          specs: ['收到 www.408lab.cn 查询后，返回负责「.cn」的顶级域名服务器 IP', '不直接负责全网递归转发，否则全球流量瞬间压垮根服务器'],
        }}
      />

      <HostTower3D
        position={tldPos}
        kind="dns"
        code=".CN"
        label="顶级域 (.cn)"
        subLabel="返回权威地址"
        accent={SIGNAL_COLORS.data}
        highlighted={dnsStep >= 3}
        scale={0.92}
        inspect={{
          id: 'dns-tld',
          title: '顶级域名服务器 (TLD · .cn / .com)',
          badge: '国家/通用顶级域',
          accent: SIGNAL_COLORS.data,
          summary: '管理该顶级域下注册的所有二级域名（如 408lab.cn），返回负责该域名的权威域名服务器 IP。',
          specs: ['常见顶级域：国家顶级域(.cn/.uk)、通用顶级域(.com/.org/.edu)', '迭代模式下，回复权威 DNS 地址后即结束本次对话'],
        }}
      />

      <HostTower3D
        position={authPos}
        kind="dns"
        code="AUTH"
        label="权威 DNS"
        subLabel="返回 120.24.8.1"
        accent={SIGNAL_COLORS.alert}
        highlighted={dnsStep >= 4}
        scale={0.92}
        inspect={{
          id: 'dns-auth',
          title: '权限/权威域名服务器 (Authoritative DNS)',
          badge: '最终 A 记录归属地',
          accent: SIGNAL_COLORS.alert,
          summary: '真正保存着 `www.408lab.cn → 120.24.8.1` 映射记录（A 记录）的最终权威机构服务器，返回精确公网 IP！',
          specs: ['记录类型：A(IPv4)、AAAA(IPv6)、CNAME(别名)、MX(邮件)、NS(域名服务器)', '区域传送同步数据超过 512B 时改用 TCP 53'],
        }}
      />

      {paths.map((pts, i) => (
        <SignalPulse
          key={i}
          points={pts}
          color={i === 0 ? SIGNAL_COLORS.addr : i === 1 ? SIGNAL_COLORS.ctrl : i === 2 ? SIGNAL_COLORS.data : SIGNAL_COLORS.alert}
          active={dnsStep >= i + 1}
          speed={0.9}
          count={2}
          tubeRadius={0.036}
        />
      ))}

      <LabelBadge
        position={[-0.2, 2.95, -2.2]}
        text={dnsMode === 'iterative' ? '标准模式：主机→本地(递归) + 本地→各级(迭代)' : '全递归模式（根服务器压力大，实际极少用）'}
        subText="优先使用 UDP 53 端口 · 点击任意塔查看职责"
        color={SIGNAL_COLORS.cache}
        alwaysShow
      />
    </group>
  );
};

const HttpView: React.FC = () => {
  const { httpMode, objects, rttMs } = useAppStore((s) => s.cnAppState);
  const updateCnApp = useAppStore((s) => s.updateCnApp);
  const setInspected = useAppStore((s) => s.setInspectedComponent);
  const [hoverMode, setHoverMode] = useState<string | null>(null);
  const res = calcHttpTiming(objects, rttMs);

  const modes = [
    {
      id: 'non_persist' as const,
      z: -1.8,
      label: 'HTTP/1.0 非持续',
      rtts: res.nonPersistentRtts,
      ms: res.nonPersistentMs,
      color: SIGNAL_COLORS.alert,
      summary: `每传输 1 个对象就重新做一次 TCP 三次握手（耗 1 RTT）+ 1 RTT 请求响应。1 个基页 + ${objects} 个对象串行总需 2×(1+${objects}) = ${res.nonPersistentRtts} RTT！`,
      formula: `T = 2(1 + N) × RTT = ${res.nonPersistentRtts} × ${rttMs}ms = ${res.nonPersistentMs} ms`,
    },
    {
      id: 'persist_non_pipe' as const,
      z: 0.0,
      label: 'HTTP/1.1 持续非流水',
      rtts: res.persistentNonPipeRtts,
      ms: res.persistentNonPipeMs,
      color: SIGNAL_COLORS.ctrl,
      summary: `复用同一条 TCP 连接（省去后续 ${objects} 次握手！），但必须等前一个对象完全收到后再发下一个请求，总需 1(握手) + 1(基页) + ${objects} = ${res.persistentNonPipeRtts} RTT。`,
      formula: `T = (2 + N) × RTT = ${res.persistentNonPipeRtts} × ${rttMs}ms = ${res.persistentNonPipeMs} ms`,
    },
    {
      id: 'persist_pipe' as const,
      z: 1.8,
      label: 'HTTP/1.1 持续流水线',
      rtts: res.persistentPipeRtts,
      ms: res.persistentPipeMs,
      color: SIGNAL_COLORS.data,
      summary: `复用 1 条 TCP 连接，收到基页后一口气连续发出全部 ${objects} 个对象请求（无需等待前一个返回），总计仅需 1(握手) + 1(基页) + 1(批量) = 3 RTT！`,
      formula: `T = 3 × RTT = 3 × ${rttMs}ms = ${res.persistentPipeMs} ms`,
    },
  ];

  const maxRtt = Math.max(res.nonPersistentRtts, 4);

  return (
    <group>
      <StudioBasePlate size={[14.4, 0.22, 6.8]} title="CN06  //  HTTP CONNECTION MODE RTT COMPARISON (CLICK ANY BAR)" />

      {modes.map((m) => {
        const w = Math.max(1.8, (m.rtts / maxRtt) * 9.6);
        const active = httpMode === m.id || hoverMode === m.id;
        // First 1-RTT TCP handshake block width
        const tcpBlockW = Math.min(w * 0.4, (1 / maxRtt) * 9.6);

        return (
          <group
            key={m.id}
            position={[-5.2, 0.35, m.z]}
            onClick={(e) => {
              e.stopPropagation();
              updateCnApp({ httpMode: m.id });
              setInspected({
                id: `http-${m.id}`,
                title: `${m.label}（耗时 ${m.rtts} RTT = ${m.ms} ms）`,
                badge: `1 基页 + ${objects} 对象`,
                accent: m.color,
                summary: m.summary,
                specs: [m.formula, `当前单次往返时延 RTT = ${rttMs} ms`, '默认端口：HTTP(TCP 80) / HTTPS(TCP 443)'],
                examTip: '408 选择题高频：默认 HTTP/1.1 使用持续连接；若题目问“建立 TCP 连接次数”，非持续是 1+N 次，持续仅 1 次！',
              });
            }}
            onPointerOver={(e) => {
              e.stopPropagation();
              setHoverMode(m.id);
              document.body.style.cursor = 'pointer';
            }}
            onPointerOut={() => {
              setHoverMode(null);
              document.body.style.cursor = 'auto';
            }}
          >
            <RoundedBox args={[w, active ? 0.58 : 0.4, 1.08]} position={[w / 2, 0, 0]} radius={0.06} smoothness={2} castShadow>
              <meshStandardMaterial color={active ? '#ffffff' : '#e2e8f0'} roughness={0.3} />
            </RoundedBox>
            {/* Leading TCP Handshake Segment Block */}
            <mesh position={[tcpBlockW / 2 + 0.04, active ? 0.295 : 0.205, 0]}>
              <boxGeometry args={[tcpBlockW, 0.025, 0.92]} />
              <meshStandardMaterial color="#2563eb" transparent opacity={0.32} />
            </mesh>
            <mesh position={[w / 2, active ? 0.3 : 0.21, 0.44]}>
              <boxGeometry args={[w - 0.16, 0.045, 0.14]} />
              <meshStandardMaterial color={m.color} emissive={active ? m.color : '#000000'} emissiveIntensity={active ? 0.7 : 0} />
            </mesh>
            <Text position={[w / 2, active ? 0.31 : 0.22, -0.06]} rotation={[-Math.PI / 2, 0, 0]} fontSize={0.24} color="#0f172a">
              {`${m.rtts} RTT (${m.ms} ms)`}
            </Text>
            <LabelBadge position={[-0.3, 0.74, 0]} text={m.label} color={m.color} compact />
          </group>
        );
      })}

      <LabelBadge
        position={[0.6, 2.55, -2.5]}
        text={`1 基页 + ${objects} 对象（单次 RTT = ${rttMs}ms）`}
        subText={`流水线比非持续快 ${(res.nonPersistentRtts / res.persistentPipeRtts).toFixed(1)}× · 点击任意条看公式`}
        color={SIGNAL_COLORS.data}
        alwaysShow
      />
    </group>
  );
};

export const CnAppScene: React.FC = () => {
  const mode = useAppStore((s) => s.cnAppState.mode);
  return mode === 'http' ? <HttpView /> : <DnsView />;
};
