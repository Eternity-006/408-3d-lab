import React, { useState } from 'react';
import { RoundedBox, Text } from '@react-three/drei';
import { useAppStore } from '../../../store/useAppStore';
import { CnModuleId, SIGNAL_COLORS } from '../../../types/course';
import { LabelBadge, SignalPulse } from '../shared/HardwarePrimitives';
import { SelectionHalo, StudioBasePlate } from '../shared/NetworkPrimitives';

interface LayerMeta {
  idx: number;
  code: string;
  name: string;
  pdu: string;
  color: string;
  y: number;
  summary: string;
  specs: string[];
  examTip: string;
  jumpTo: CnModuleId;
}

const LAYERS: LayerMeta[] = [
  {
    idx: 4,
    code: 'L5 APP',
    name: '应用层 (Application)',
    pdu: '报文 (Message)',
    color: '#0891b2',
    y: 2.88,
    summary: '直接为应用程序提供网络通信服务，定义用户进程间交互的报文格式与语义。',
    specs: ['传输单位 PDU：报文（Message）', '典型协议：HTTP(80)、DNS(53)、FTP(21/20)、SMTP(25)、DHCP(67/68)', '工作设备：仅端系统主机（中间路由器/交换机不解析应用层）'],
    examTip: 'FTP 控制连接(21)持久、数据连接(20)非持久；DNS 优先用 UDP 53。',
    jumpTo: 'cn_app',
  },
  {
    idx: 3,
    code: 'L4 TCP',
    name: '传输层 (Transport)',
    pdu: '报文段 (Segment)',
    color: '#e11d48',
    y: 2.25,
    summary: '负责端到端（进程到进程）通信，通过端口号实现复用与分用，提供可靠或尽最大努力交付。',
    specs: ['传输单位 PDU：TCP 报文段 / UDP 用户数据报', '核心功能：三次握手/四次挥手、滑动窗口流量控制、Reno 拥塞控制', '首部长度：TCP 固定至少 20B；UDP 固定 8B'],
    examTip: '实际发送窗口 = min(rwnd, cwnd)；SYN 与 FIN 各消耗 1 个序号，纯 ACK 不占序号。',
    jumpTo: 'cn_trans',
  },
  {
    idx: 2,
    code: 'L3 IP',
    name: '网络层 (Network)',
    pdu: '分组 / IP 数据报',
    color: '#7c3aed',
    y: 1.62,
    summary: '负责主机到主机的跨网段路由转发，屏蔽底层不同物理网络的异构差异。',
    specs: ['传输单位 PDU：IP 数据报（分组 / Packet）', '核心协议：IPv4/IPv6、CIDR、ARP、ICMP、RIP、OSPF、BGP', '工作设备：路由器（拆到第 3 层查转发表，TTL-1）'],
    examTip: 'IP 分片除末片外载荷必为 8B 整数倍；路由转发严格执行最长前缀匹配！',
    jumpTo: 'cn_net',
  },
  {
    idx: 1,
    code: 'L2 MAC',
    name: '数据链路层 (Data Link)',
    pdu: '帧 (Frame)',
    color: '#d97706',
    y: 0.99,
    summary: '负责相邻两节点之间的可靠成帧、差错检测（CRC/FCS）与介质访问控制。',
    specs: ['传输单位 PDU：以太网帧（Frame，加 14B 帧头 + 4B FCS 帧尾）', '核心机制：透明传输、GBN/SR 滑动窗口、CSMA/CD、MAC 自学习', '工作设备：以太网交换机、网桥（隔冲突域不隔广播域）'],
    examTip: '跨网段通信时，帧的目的 MAC 永远是下一跳网关接口 MAC，而非最终服务器 MAC！',
    jumpTo: 'cn_link',
  },
  {
    idx: 0,
    code: 'L1 PHY',
    name: '物理层 (Physical)',
    pdu: '比特流 (Bit)',
    color: '#059669',
    y: 0.36,
    summary: '在物理传输介质上透明地传输 0/1 原始比特流，规定机械、电气、功能与规程特性。',
    specs: ['传输单位 PDU：比特（Bit）', '核心技术：曼彻斯特/差分曼彻斯特编码、奈奎斯特与香农信道极限', '工作设备：集线器(Hub)、中继器（不隔冲突域也不隔广播域）'],
    examTip: '曼彻斯特编码自带时钟同步但频带加倍；求信道容量同时给 V 和 dB 时取两者最小值。',
    jumpTo: 'cn_phy',
  },
];

const STEP_INFO = [
  { pos: [-5.2, 2.88, 1.05] as [number, number, number], shells: 0, label: '应用层产生 HTTP 报文' },
  { pos: [-5.2, 2.25, 1.05] as [number, number, number], shells: 1, label: '传输层封装 TCP 首部 (报文段)' },
  { pos: [-5.2, 1.62, 1.05] as [number, number, number], shells: 2, label: '网络层封装 IP 首部 (分组)' },
  { pos: [-5.2, 0.99, 1.05] as [number, number, number], shells: 3, label: '链路层封装 MAC 帧头 + FCS 尾' },
  { pos: [-1.8, 0.99, 1.05] as [number, number, number], shells: 3, label: 'L2 交换机拆至链路层查 MAC 转发' },
  { pos: [1.8, 1.62, 1.05] as [number, number, number], shells: 2, label: 'L3 路由器拆至网络层查路由、TTL-1、重封 MAC' },
  { pos: [5.2, 0.99, 1.05] as [number, number, number], shells: 3, label: '目标主机链路层校验 FCS 并剥去 MAC' },
  { pos: [5.2, 2.25, 1.05] as [number, number, number], shells: 1, label: '剥去 IP / TCP 首部，按端口号交付' },
  { pos: [5.2, 2.88, 1.05] as [number, number, number], shells: 0, label: '目标应用层还原完整 HTTP 报文！' },
];

const ProtocolTower: React.FC<{
  towerId: string;
  x: number;
  maxLayer: number;
  title: string;
  activeLayer?: number;
}> = ({ towerId, x, maxLayer, title, activeLayer }) => {
  const [hoveredLayer, setHoveredLayer] = useState<number | null>(null);
  const inspectedId = useAppStore((s) => s.inspectedComponent?.id);
  const setInspected = useAppStore((s) => s.setInspectedComponent);

  const visibleLayers = LAYERS.filter((l) => l.idx < maxLayer);
  const rodHeight = maxLayer * 0.63 + 0.12;
  const rodCorners: [number, number][] = [
    [-1.02, -0.66],
    [1.02, -0.66],
    [-1.02, 0.66],
    [1.02, 0.66],
  ];

  return (
    <group position={[x, 0, -0.35]}>
      {/* Anodized machined tower base plinth */}
      <RoundedBox args={[2.32, 0.14, 1.62]} position={[0, 0.07, 0]} radius={0.04} smoothness={2} castShadow receiveShadow>
        <meshStandardMaterial color="#cbd5e1" metalness={0.78} roughness={0.28} />
      </RoundedBox>

      {/* 4 Precision brushed-steel corner structural rods (architectural rack frame) */}
      {rodCorners.map(([rx, rz], i) => (
        <mesh key={`rod-${i}`} position={[rx, rodHeight / 2 + 0.08, rz]} castShadow>
          <cylinderGeometry args={[0.024, 0.024, rodHeight, 10]} />
          <meshStandardMaterial color="#94a3b8" metalness={0.88} roughness={0.22} />
        </mesh>
      ))}

      {visibleLayers.map((l) => {
        const compId = `${towerId}-${l.code}`;
        const isSel = inspectedId === compId;
        const isHov = hoveredLayer === l.idx;
        const isAct = activeLayer === l.idx || isSel || isHov;

        return (
          <group
            key={l.code}
            position={[0, l.y, 0]}
            onClick={(e) => {
              e.stopPropagation();
              setInspected({
                id: compId,
                title: `${title} · ${l.name}`,
                badge: `${l.code} · ${l.pdu}`,
                accent: l.color,
                summary: l.summary,
                specs: l.specs,
                examTip: l.examTip,
                jumpToModule: l.jumpTo,
                jumpLabel: `深入 ${l.name.split(' ')[0]} 3D 实验`,
              });
            }}
            onPointerOver={(e) => {
              e.stopPropagation();
              setHoveredLayer(l.idx);
              document.body.style.cursor = 'pointer';
            }}
            onPointerOut={() => {
              setHoveredLayer(null);
              document.body.style.cursor = 'auto';
            }}
          >
            {/* Chamfered translucent frosted-glass protocol tray */}
            <RoundedBox args={[2.14, 0.4, 1.44]} radius={0.06} smoothness={3} castShadow receiveShadow>
              <meshPhysicalMaterial
                color={isAct ? '#ffffff' : '#eef3f9'}
                transparent
                opacity={isAct ? 0.96 : 0.78}
                roughness={0.18}
                metalness={0.14}
              />
            </RoundedBox>
            {/* Subtle aluminum top frame rim */}
            <mesh position={[0, 0.205, 0]}>
              <boxGeometry args={[2.0, 0.012, 1.3]} />
              <meshStandardMaterial color={isSel ? l.color : '#dce3ec'} metalness={0.5} roughness={0.35} transparent opacity={isSel ? 0.25 : 0.45} />
            </mesh>
            {/* Front illuminated protocol edge strip */}
            <mesh position={[0, 0, 0.725]}>
              <boxGeometry args={[1.92, 0.085, 0.036]} />
              <meshStandardMaterial color={l.color} emissive={isAct ? l.color : '#000000'} emissiveIntensity={isAct ? 0.95 : 0.1} />
            </mesh>
            <Text position={[0, 0.214, -0.05]} rotation={[-Math.PI / 2, 0, 0]} fontSize={0.195} color="#1e293b">
              {l.code}
            </Text>
            <Text position={[0, 0.214, 0.34]} rotation={[-Math.PI / 2, 0, 0]} fontSize={0.12} color="#64748b">
              {l.pdu.split(' ')[0]}
            </Text>
          </group>
        );
      })}

      <LabelBadge
        position={[0, maxLayer * 0.63 + 0.62, 0]}
        text={title}
        subText={`${maxLayer} 层设备 · 可点每层`}
        color={maxLayer === 5 ? SIGNAL_COLORS.addr : maxLayer === 3 ? SIGNAL_COLORS.cache : SIGNAL_COLORS.ctrl}
        pinHeight={0.32}
      />
    </group>
  );
};

export const CnArchScene: React.FC = () => {
  const { encapStep, switchMode } = useAppStore((s) => s.cnArchState);
  const inspectedId = useAppStore((s) => s.inspectedComponent?.id);
  const setInspected = useAppStore((s) => s.setInspectedComponent);
  const [pktHover, setPktHover] = useState(false);

  const cur = STEP_INFO[Math.min(encapStep, STEP_INFO.length - 1)];

  const activeLeft = encapStep <= 3 ? 4 - encapStep : -1;
  const activeSw = encapStep === 4 ? 1 : -1;
  const activeRtr = encapStep === 5 ? 2 : -1;
  const activeRight = encapStep === 6 ? 1 : encapStep === 7 ? 3 : encapStep === 8 ? 4 : -1;

  const pktText =
    cur.shells === 0
      ? 'HTTP DATA'
      : cur.shells === 1
        ? 'TCP | DATA'
        : cur.shells === 2
          ? 'IP | TCP | DATA'
          : 'MAC | IP | TCP | DATA | FCS';

  return (
    <group>
      <StudioBasePlate size={[14.8, 0.22, 6.8]} title="CN01  //  FIVE-LAYER PROTOCOL STACK & ENCAPSULATION (CLICK ANY LAYER)" />

      {/* Left Host (5 Layers), Switch (2 Layers), Router (3 Layers), Right Host (5 Layers) */}
      <ProtocolTower towerId="hostA" x={-5.2} maxLayer={5} title="发送主机 A" activeLayer={activeLeft} />
      <ProtocolTower towerId="l2sw" x={-1.8} maxLayer={2} title="L2 交换机" activeLayer={activeSw} />
      <ProtocolTower towerId="l3rtr" x={1.8} maxLayer={3} title="L3 路由器" activeLayer={activeRtr} />
      <ProtocolTower towerId="hostB" x={5.2} maxLayer={5} title="接收主机 B" activeLayer={activeRight} />

      {/* Physical Bottom Links */}
      <SignalPulse points={[[-5.2, 0.2, 0.45], [-1.8, 0.2, 0.45]]} color={SIGNAL_COLORS.data} speed={switchMode === 'packet' ? 0.9 : 0.45} count={switchMode === 'packet' ? 3 : 1} tubeRadius={0.032} />
      <SignalPulse points={[[-1.8, 0.2, 0.45], [1.8, 0.2, 0.45]]} color={SIGNAL_COLORS.addr} speed={switchMode === 'packet' ? 0.9 : 0.45} count={switchMode === 'packet' ? 3 : 1} tubeRadius={0.032} />
      <SignalPulse points={[[1.8, 0.2, 0.45], [5.2, 0.2, 0.45]]} color={SIGNAL_COLORS.data} speed={switchMode === 'packet' ? 0.9 : 0.45} count={switchMode === 'packet' ? 3 : 1} tubeRadius={0.032} />

      {/* Dynamic Clickable Nested-Shell 3D Packet Cartridge */}
      <group
        position={cur.pos}
        onClick={(e) => {
          e.stopPropagation();
          setInspected({
            id: 'cn01-packet',
            title: `当前 3D 嵌套数据包：${pktText}`,
            badge: `步骤 ${encapStep + 1}/9 · ${cur.shells} 层封装壳`,
            accent: cur.shells === 3 ? '#d97706' : cur.shells === 2 ? '#7c3aed' : cur.shells === 1 ? '#e11d48' : '#0891b2',
            summary: `当前处于「${cur.label}」。每向下穿过一层，就在原 PDU 外套上一层新控制首部（链路层还附加 4B FCS 校验尾）。`,
            specs: [
              '青色内芯：应用层 HTTP 原始报文',
              cur.shells >= 1 ? '红色外壳：+20B TCP 首部（含源/目的端口、seq、ack）' : '尚未封装 TCP 首部',
              cur.shells >= 2 ? '紫色外壳：+20B IP 首部（含源/目的 IP、TTL、分片字段）' : '尚未封装 IP 首部',
              cur.shells >= 3 ? '琥珀外壳：+14B 以太网帧头(MAC) + 4B FCS 校验尾' : '尚未封装链路层帧头/尾',
            ],
            examTip: '只有数据链路层既加「帧头」又加「帧尾(FCS)」，其余各层只加首部！',
          });
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          setPktHover(true);
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          setPktHover(false);
          document.body.style.cursor = 'auto';
        }}
      >
        <SelectionHalo radius={0.95} color="#2563eb" active={pktHover || inspectedId === 'cn01-packet'} y={-0.32} />
        <RoundedBox args={[0.56, 0.34, 0.56]} radius={0.05} smoothness={2} castShadow>
          <meshStandardMaterial color="#0891b2" roughness={0.28} />
        </RoundedBox>
        {cur.shells >= 1 && (
          <RoundedBox args={[0.84, 0.42, 0.72]} radius={0.06} smoothness={2}>
            <meshPhysicalMaterial color="#e11d48" transparent opacity={0.36} roughness={0.14} />
          </RoundedBox>
        )}
        {cur.shells >= 2 && (
          <RoundedBox args={[1.14, 0.5, 0.86]} radius={0.07} smoothness={2}>
            <meshPhysicalMaterial color="#7c3aed" transparent opacity={0.28} roughness={0.14} />
          </RoundedBox>
        )}
        {cur.shells >= 3 && (
          <RoundedBox args={[1.48, 0.58, 1.0]} radius={0.08} smoothness={2}>
            <meshPhysicalMaterial color="#d97706" transparent opacity={0.24} roughness={0.14} />
          </RoundedBox>
        )}
        <LabelBadge
          position={[0, 0.75, 0.25]}
          text={pktText}
          color={cur.shells === 3 ? '#d97706' : cur.shells === 2 ? '#7c3aed' : cur.shells === 1 ? '#e11d48' : '#0891b2'}
          compact
        />
      </group>

      <LabelBadge
        position={[0, 4.18, 0]}
        text={`步骤 ${encapStep + 1}/9 · ${cur.label}`}
        subText={switchMode === 'packet' ? '分组交换流水线 · 点击任意层查看详情' : '电路交换独占信道 · 点击任意层查看详情'}
        color={SIGNAL_COLORS.addr}
        alwaysShow
      />
    </group>
  );
};
