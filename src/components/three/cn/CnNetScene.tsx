import React, { useMemo, useState } from 'react';
import { RoundedBox, Text } from '@react-three/drei';
import { useAppStore } from '../../../store/useAppStore';
import { DEFAULT_ROUTING_TABLE, fragmentIpv4, matchLongestPrefix } from '../../../utils/cnSim';
import { SIGNAL_COLORS } from '../../../types/course';
import { LabelBadge, LedIndicator, SignalPulse } from '../shared/HardwarePrimitives';
import { HostTower3D, Router3D, StudioBasePlate } from '../shared/NetworkPrimitives';

const CidrRoutingView: React.FC = () => {
  const { targetIp } = useAppStore((s) => s.cnNetState);
  const setInspected = useAppStore((s) => s.setInspectedComponent);
  const inspectedId = useAppStore((s) => s.inspectedComponent?.id);
  const [hoverPort, setHoverPort] = useState<string | null>(null);
  const res = useMemo(() => matchLongestPrefix(targetIp), [targetIp]);

  const portPos: [number, number, number][] = [
    [4.6, 0, -2.2],
    [4.6, 0, -0.75],
    [4.6, 0, 0.75],
    [4.6, 0, 2.2],
  ];

  return (
    <group>
      <StudioBasePlate size={[14.4, 0.22, 7.6]} title="CN04  //  CIDR LONGEST PREFIX MATCH ROUTER (CLICK ANY ROUTE)" />

      <HostTower3D
        position={[-4.9, 0, 0]}
        kind="workstation"
        code="SRC"
        label="入站分组"
        subLabel={`目的 ${res.ipClean}`}
        accent={SIGNAL_COLORS.addr}
        highlighted
        inspect={{
          id: 'cidr-src',
          title: `入站 IP 数据报（目的 IP：${res.ipClean}）`,
          badge: 'CN04 · 查表输入',
          accent: SIGNAL_COLORS.addr,
          summary: '该 IP 分组抵达核心路由器入接口，路由器提取其首部中的 32 位目的 IP 地址，与路由表全部表项掩码逐一按位与。',
          specs: [
            `目的 IPv4 地址：${res.ipClean}`,
            `命中的候选路由条数：${res.matchedIds.length} 条`,
            `最终胜出出口：${res.winner ? `${res.winner.dest}/${res.winner.prefix} → ${res.winner.iface}` : '无合法路由'}`,
          ],
          examTip: '路由器转发分组只看「目的 IP」，与源 IP 无关！',
        }}
      />

      <Router3D
        position={[-0.6, 0, 0]}
        label="核心路由器"
        subLabel={res.winner ? `命中 ${res.winner.iface}` : '无效 IP'}
        accent={SIGNAL_COLORS.cache}
        highlighted
        scale={1.15}
        inspect={{
          id: 'cidr-router',
          title: 'CIDR 核心查表路由器',
          badge: '最长前缀匹配引擎',
          accent: SIGNAL_COLORS.cache,
          summary: '把目的 IP 与每条路由的子网掩码做按位与运算；若同时匹配多条（如既命中 /25 又命中 /26），选择前缀最长(掩码 1 最多)的那一条！',
          specs: [
            `匹配算法：Longest Prefix Match (LPM)`,
            '转发时执行：TTL 减 1、重算 IP 首部检验和、重封下一跳 MAC',
            '无更具体路由命中时，交由默认路由 0.0.0.0/0 兜底转发',
          ],
          examTip: '2021/2024/2025 408 第 47 题高频核心：先子网划分/路由聚合，再按最长前缀匹配选接口！',
        }}
      />

      <SignalPulse points={[[-4.0, 0.4, 0], [-1.85, 0.4, 0]]} color={SIGNAL_COLORS.addr} speed={0.9} count={3} tubeRadius={0.04} />

      {/* 4 Sculpted Egress Interface Modules (Clickable!) */}
      {DEFAULT_ROUTING_TABLE.map((entry, idx) => {
        const isWin = res.winner?.id === entry.id;
        const isMatched = res.matchedIds.includes(entry.id);
        const checkItem = res.checks.find((c) => c.entry.id === entry.id);
        const [px, , pz] = portPos[idx];
        const portId = `cidr-port-${entry.id}`;
        const isHov = hoverPort === portId || inspectedId === portId;

        return (
          <group key={entry.id}>
            <group
              position={[px, 0.28, pz]}
              onClick={(e) => {
                e.stopPropagation();
                setInspected({
                  id: portId,
                  title: `出接口 ${entry.iface}（${entry.dest}/${entry.prefix}）`,
                  badge: isWin ? '★ 最长前缀胜出' : isMatched ? '次优匹配（前缀较短）' : '未匹配',
                  accent: isWin ? SIGNAL_COLORS.data : isMatched ? SIGNAL_COLORS.addr : '#64748b',
                  summary: `${entry.note}。下一跳：${entry.nextHop}。`,
                  specs: [
                    `掩码 Mask：${checkItem?.maskStr ?? '—'}（/${entry.prefix}）`,
                    `按位与结果：${res.ipClean} & Mask = ${checkItem?.maskedResult ?? '—'}`,
                    isWin
                      ? '结论：前缀最长，最终从本接口转发！'
                      : isMatched
                        ? `结论：虽然匹配，但前缀 /${entry.prefix} 短于胜出项 /${res.winner?.prefix}，落选！`
                        : `结论：与目标网络号 ${entry.dest} 不相等，不匹配。`,
                  ],
                  examTip: `/26 可用主机 62 台，/25 可用主机 126 台；0.0.0.0/0 掩码全 0 匹配任何 IP 但优先级最低。`,
                });
              }}
              onPointerOver={(e) => {
                e.stopPropagation();
                setHoverPort(portId);
                document.body.style.cursor = 'pointer';
              }}
              onPointerOut={() => {
                setHoverPort(null);
                document.body.style.cursor = 'auto';
              }}
            >
              <RoundedBox args={[3.28, isHov ? 0.56 : 0.48, 1.08]} radius={0.07} smoothness={2} castShadow>
                <meshStandardMaterial color={isWin ? '#ecfdf5' : isMatched ? '#eff6ff' : '#f1f5f9'} roughness={0.32} />
              </RoundedBox>
              {/* Metallic RJ45 Interface Connector Block on Left */}
              <mesh position={[-1.52, 0, 0]}>
                <boxGeometry args={[0.18, 0.36, 0.86]} />
                <meshStandardMaterial color={isWin ? SIGNAL_COLORS.data : isMatched ? SIGNAL_COLORS.addr : '#94a3b8'} metalness={0.45} roughness={0.35} />
              </mesh>
              <LedIndicator position={[1.42, 0.26, -0.34]} active={isWin} color="#10b981" radius={0.045} />
              <Text position={[0.08, isHov ? 0.42 : 0.38, 0.18]} rotation={[-0.28, 0, 0]} fontSize={0.21} color={isWin ? '#065f46' : '#0f172a'} anchorX="center" anchorY="middle">
                {`${entry.dest}/${entry.prefix}`}
              </Text>
              <Text position={[0.08, isHov ? 0.24 : 0.2, 0.46]} rotation={[-0.28, 0, 0]} fontSize={0.14} color="#475569" anchorX="center" anchorY="middle">
                {entry.iface}
              </Text>
            </group>
            <SignalPulse
              points={[[0.65, 0.36, 0], [1.9, 0.36, pz], [px - 1.7, 0.36, pz]]}
              color={isWin ? SIGNAL_COLORS.data : isMatched ? SIGNAL_COLORS.addr : '#cbd5e1'}
              active={isWin}
              speed={1.05}
              count={3}
              tubeRadius={isWin ? 0.046 : 0.018}
            />
          </group>
        );
      })}

      <LabelBadge
        position={[0, 2.7, -2.5]}
        text={res.winner ? `最长前缀匹配命中：${res.winner.dest}/${res.winner.prefix} → ${res.winner.iface}` : '请输入合法 IPv4 地址'}
        subText={res.matchedIds.length > 1 ? `同时匹配 ${res.matchedIds.length} 项，选前缀最长！` : '唯一命中 · 点击右侧接口看按位与'}
        color={SIGNAL_COLORS.data}
        alwaysShow
      />
    </group>
  );
};

const FragmentView: React.FC = () => {
  const { totalBytes, mtuBytes } = useAppStore((s) => s.cnNetState);
  const setInspected = useAppStore((s) => s.setInspectedComponent);
  const inspectedId = useAppStore((s) => s.inspectedComponent?.id);
  const [hoverFrag, setHoverFrag] = useState<string | null>(null);
  const fragOut = useMemo(() => fragmentIpv4(totalBytes, mtuBytes), [totalBytes, mtuBytes]);
  const frags = fragOut.fragments.slice(0, 6);

  return (
    <group>
      <StudioBasePlate size={[14.4, 0.22, 7.2]} title="CN04  //  IPv4 MTU FRAGMENTATION SLICER (CLICK ANY FRAGMENT)" />

      {/* Left Oversized Original Datagram (Clickable!) */}
      <group
        position={[-4.8, 0.48, 0]}
        onClick={(e) => {
          e.stopPropagation();
          setInspected({
            id: 'frag-orig',
            title: `原始 IPv4 数据报（总长 ${fragOut.originalTotal} B）`,
            badge: 'CN04 · 待分片原包',
            accent: SIGNAL_COLORS.addr,
            summary: `由 ${fragOut.headerLen}B 固定 IP 首部与 ${fragOut.originalPayload}B 数据载荷组成。因总长 ${fragOut.originalTotal}B 超过下游链路 MTU(${fragOut.mtu}B) 且 DF=0，必须在路由器触发分片！`,
            specs: [
              `IP 首部（紫色前端）：${fragOut.headerLen} B（首部长度字段填 ${fragOut.headerLen / 4}，单位 4B）`,
              `原数据载荷：${fragOut.originalPayload} B`,
              '分片后所有分片复制相同「标识(ID)」与 20B 首部，到终点主机才重组',
            ],
            examTip: '408 单位口诀：总长度(1B) · 首部长度(4B) · 片偏移(8B)！',
          });
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHoverFrag('orig');
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          setHoverFrag(null);
          document.body.style.cursor = 'auto';
        }}
      >
        <RoundedBox args={[2.95, 0.76, 1.58]} radius={0.07} smoothness={3} castShadow>
          <meshStandardMaterial color={hoverFrag === 'orig' || inspectedId === 'frag-orig' ? '#ffffff' : '#f1f5f9'} roughness={0.28} />
        </RoundedBox>
        {/* Distinct Metallic 20B Header Spine */}
        <RoundedBox args={[0.38, 0.79, 1.62]} position={[-1.26, 0, 0]} radius={0.04} smoothness={2}>
          <meshStandardMaterial color={SIGNAL_COLORS.cache} metalness={0.35} roughness={0.3} />
        </RoundedBox>
        <Text position={[-1.26, 0.56, 0.2]} rotation={[-0.24, 0, 0]} fontSize={0.14} color="#4f46e5" anchorX="center" anchorY="middle">
          20B HDR
        </Text>
        <Text position={[0.18, 0.44, 0.52]} rotation={[-0.24, 0, 0]} fontSize={0.28} color="#0f172a" anchorX="center" anchorY="middle">
          {`${fragOut.originalTotal} B`}
        </Text>
        <LabelBadge position={[0, 1.0, 0]} text={`原 IP 数据报 ${fragOut.originalTotal}B`} subText={`载荷 ${fragOut.originalPayload}B`} color={SIGNAL_COLORS.addr} pinHeight={0.36} />
      </group>

      {/* Center Precision Metallic MTU Guillotine / Caliper Gate (Clickable!) */}
      <group
        position={[-1.7, 0.68, 0]}
        onClick={(e) => {
          e.stopPropagation();
          setInspected({
            id: 'frag-mtu',
            title: `链路 MTU 切片闸门（MTU = ${fragOut.mtu} B）`,
            badge: `最大载荷 ${fragOut.maxPayloadPerFrag} B`,
            accent: SIGNAL_COLORS.alert,
            summary: `链路层帧数据部分上限为 ${fragOut.mtu}B。扣除 20B IP 首部余 ${fragOut.mtu - 20}B，再按 8 字节向下取整得到最大单片载荷 ${fragOut.maxPayloadPerFrag}B！`,
            specs: [
              `公式：⌊(${fragOut.mtu} - 20) / 8⌋ × 8 = ${fragOut.maxPayloadPerFrag} B`,
              `非尾片最大总长度 = 20 + ${fragOut.maxPayloadPerFrag} = ${fragOut.maxPayloadPerFrag + 20} B`,
              `共需切分为 ${fragOut.fragments.length} 个分片`,
            ],
            examTip: '408 经典陷阱：MTU=800B 时单片总长只能是 796B（载荷 776B），绝不是 800B！',
          });
        }}
        onPointerOver={() => (document.body.style.cursor = 'pointer')}
        onPointerOut={() => (document.body.style.cursor = 'auto')}
      >
        <mesh position={[0, 0, -1.08]} castShadow><boxGeometry args={[0.26, 1.4, 0.22]} /><meshStandardMaterial color="#94a3b8" metalness={0.84} roughness={0.22} /></mesh>
        <mesh position={[0, 0, 1.08]} castShadow><boxGeometry args={[0.26, 1.4, 0.22]} /><meshStandardMaterial color="#94a3b8" metalness={0.84} roughness={0.22} /></mesh>
        <RoundedBox args={[0.32, 0.2, 2.38]} position={[0, 0.72, 0]} radius={0.04} smoothness={2} castShadow>
          <meshStandardMaterial color={SIGNAL_COLORS.alert} metalness={0.35} roughness={0.3} />
        </RoundedBox>
        {/* Translucent red laser slicing plane */}
        <mesh position={[0, -0.05, 0]}>
          <boxGeometry args={[0.02, 1.25, 1.95]} />
          <meshBasicMaterial color={SIGNAL_COLORS.alert} transparent opacity={0.22} />
        </mesh>
        <LabelBadge position={[0, 1.4, 0]} text={`MTU = ${fragOut.mtu}B`} subText={`最大载荷 ${fragOut.maxPayloadPerFrag}B (8的倍数)`} color={SIGNAL_COLORS.alert} compact />
      </group>

      <SignalPulse points={[[-3.3, 0.45, 0], [-0.4, 0.45, 0]]} color={SIGNAL_COLORS.alert} speed={0.85} count={2} tubeRadius={0.036} />

      {/* Right Clickable Sliced Fragment Cartridges */}
      {frags.map((f, i) => {
        const col = i % 3;
        const row = Math.floor(i / 3);
        const x = 1.2 + col * 2.25;
        const z = frags.length <= 3 ? 0 : row === 0 ? -1.15 : 1.15;
        const fKey = `frag-${f.index}`;
        const isHov = hoverFrag === fKey || inspectedId === fKey;

        return (
          <group
            key={f.index}
            position={[x, 0.36, z]}
            onClick={(e) => {
              e.stopPropagation();
              setInspected({
                id: fKey,
                title: `IPv4 分片 #${f.index + 1}（${f.mf === 0 ? '最后一片 MF=0' : '中间分片 MF=1'}）`,
                badge: `总长 ${f.totalLen}B · 片偏移 ${f.offsetField}`,
                accent: f.mf === 1 ? SIGNAL_COLORS.ctrl : SIGNAL_COLORS.data,
                summary: `携带原始数据载荷第 ${f.offsetBytes}～${f.offsetBytes + f.payloadLen - 1} 字节（共 ${f.payloadLen}B），外加复制的 ${f.headerLen}B IP 首部。`,
                specs: [
                  `总长度 = ${f.headerLen} + ${f.payloadLen} = ${f.totalLen} B`,
                  `片偏移字段 = ${f.offsetBytes} / 8 = ${f.offsetField}`,
                  `MF 标志位 = ${f.mf}（${f.mf === 1 ? '后面还有更多分片' : '此为最后一片，可准备重组'}）`,
                ],
                examTip: '只有最后一片的数据载荷允许不是 8 的倍数，其余所有分片载荷必须整除 8！',
              });
            }}
            onPointerOver={(e) => {
              e.stopPropagation();
              setHoverFrag(fKey);
              document.body.style.cursor = 'pointer';
            }}
            onPointerOut={() => {
              setHoverFrag(null);
              document.body.style.cursor = 'auto';
            }}
          >
            <RoundedBox args={[1.88, isHov ? 0.64 : 0.56, 1.26]} radius={0.06} smoothness={2} castShadow>
              <meshStandardMaterial color="#ffffff" roughness={0.3} />
            </RoundedBox>
            <mesh position={[-0.79, 0, 0]}>
              <boxGeometry args={[0.24, isHov ? 0.66 : 0.58, 1.28]} />
              <meshStandardMaterial color={f.mf === 1 ? SIGNAL_COLORS.ctrl : SIGNAL_COLORS.data} />
            </mesh>
            <Text position={[0.12, isHov ? 0.48 : 0.44, 0.2]} rotation={[-0.28, 0, 0]} fontSize={0.22} color="#0f172a" anchorX="center" anchorY="middle">
              {`F${f.index + 1}: ${f.totalLen}B`}
            </Text>
            <Text position={[0.12, isHov ? 0.28 : 0.24, 0.48]} rotation={[-0.28, 0, 0]} fontSize={0.17} color="#475569" anchorX="center" anchorY="middle">
              {`MF=${f.mf} OFF=${f.offsetField}`}
            </Text>
          </group>
        );
      })}

      <LabelBadge
        position={[0.6, 2.65, -2.2]}
        text={`共切为 ${fragOut.fragments.length} 片 · 单片载荷 ≤ ${fragOut.maxPayloadPerFrag}B`}
        subText="片偏移 = 起始字节 / 8 · 点击任意分片看字段"
        color={SIGNAL_COLORS.cache}
        alwaysShow
      />
    </group>
  );
};

const NatArpView: React.FC = () => {
  const { natStep } = useAppStore((s) => s.cnNetState);
  const headers = [
    { title: '内网发出：源 192.168.1.10:5012 → 目的 120.24.8.1:80', mac: 'MAC: H1 → 网关G0' },
    { title: 'NAT 路由器查表转换：源改为公网 202.118.1.1:40001！', mac: 'MAC 重封: 网关G1 → ISP' },
    { title: '抵达公网 Web 服务器：收到 202.118.1.1:40001 请求', mac: 'MAC: ISP → 服务器' },
    { title: '回程经 NAT 查表还原：目的改为 192.168.1.10:5012！', mac: 'MAC 重封: 网关G0 → H1' },
  ];
  const cur = headers[Math.min(natStep, headers.length - 1)];

  return (
    <group>
      <StudioBasePlate size={[14.4, 0.22, 6.8]} title="CN04  //  NAT PORT TRANSLATION & HOP-BY-HOP MAC REWRITE" />
      <HostTower3D
        position={[-4.8, 0, 0]}
        kind="workstation"
        code="LAN"
        label="内网主机 H1"
        subLabel="192.168.1.10"
        accent={SIGNAL_COLORS.addr}
        highlighted={natStep === 0 || natStep === 3}
        inspect={{
          id: 'nat-lan',
          title: '私有内网主机 H1（192.168.1.10）',
          badge: 'RFC 1918 私网地址',
          accent: SIGNAL_COLORS.addr,
          summary: '使用私有 IP 地址（仅局域网有效，公网路由器直接丢弃私网地址），访问互联网时必须经过 NAT 网关转换。',
          specs: ['私有地址段：10.0.0.0/8、172.16.0.0/12、192.168.0.0/16', '发包源地址：192.168.1.10:5012', '帧目的 MAC：通过 ARP 获取的默认网关接口 MAC'],
          examTip: '跨网段访问公网时，ARP 只解析默认网关的 MAC！',
        }}
      />
      <Router3D
        position={[0, 0, 0]}
        label="NAT 路由器"
        subLabel="公网 202.118.1.1"
        accent={SIGNAL_COLORS.cache}
        highlighted={natStep === 1 || natStep === 3}
        scale={1.12}
        inspect={{
          id: 'nat-rtr',
          title: 'NAPT 端口地址转换路由器',
          badge: 'CN04 · 2020/2021 408 真题',
          accent: SIGNAL_COLORS.cache,
          summary: '维护「私网 IP:端口 ↔ 公网 IP:新端口」动态映射表，让多台内网主机共享同一个公网 IP 访问外部网络。',
          specs: [
            '去程修改：源 IP (192.168.1.10 → 202.118.1.1) + 源端口 (5012 → 40001)，目的 IP 不变',
            '回程修改：目的 IP (202.118.1.1 → 192.168.1.10) + 目的端口 (40001 → 5012)，源 IP 不变',
            '每经过路由器，帧的源/目的 MAC 必重写，TTL 减 1',
          ],
          examTip: '注意区分：普通路由器转发不改 IP，只有 NAT 路由器才改写 IP 和端口号！',
        }}
      />
      <HostTower3D
        position={[4.8, 0, 0]}
        kind="server"
        code="WEB"
        label="公网服务器"
        subLabel="120.24.8.1:80"
        accent={SIGNAL_COLORS.data}
        highlighted={natStep === 2}
        inspect={{
          id: 'nat-web',
          title: '公网 Web 服务器（120.24.8.1:80）',
          badge: '外部公网终点',
          accent: SIGNAL_COLORS.data,
          summary: '完全感知不到内网私网主机 H1 的真实地址，它看到的请求来源是 NAT 路由器的公网地址 202.118.1.1:40001。',
          specs: ['监听端口：TCP 80 (HTTP)', '响应报文目的地址填：202.118.1.1:40001'],
        }}
      />

      <SignalPulse points={[[-3.9, 0.4, 0], [-1.15, 0.4, 0]]} color={SIGNAL_COLORS.addr} reverse={natStep === 3} speed={0.95} count={3} tubeRadius={0.04} />
      <SignalPulse points={[[1.15, 0.4, 0], [3.9, 0.4, 0]]} color={SIGNAL_COLORS.data} reverse={natStep === 3} speed={0.95} count={3} tubeRadius={0.04} />

      <LabelBadge position={[0, 2.7, 0]} text={cur.title} subText={cur.mac} color={SIGNAL_COLORS.cache} alwaysShow />
    </group>
  );
};

export const CnNetScene: React.FC = () => {
  const mode = useAppStore((s) => s.cnNetState.mode);
  if (mode === 'fragment') return <FragmentView />;
  if (mode === 'nat') return <NatArpView />;
  return <CidrRoutingView />;
};
