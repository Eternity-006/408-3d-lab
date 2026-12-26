import React, { useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { RoundedBox, Text } from '@react-three/drei';
import * as THREE from 'three';
import { useAppStore } from '../../../store/useAppStore';
import { analyzeSlidingWindow, calcCsmaCd } from '../../../utils/cnSim';
import { SIGNAL_COLORS } from '../../../types/course';
import { LabelBadge, SignalPulse } from '../shared/HardwarePrimitives';
import { HostTower3D, Hub3D, Router3D, StudioBasePlate, Switch3D } from '../shared/NetworkPrimitives';

const SlidingWindowView: React.FC = () => {
  const link = useAppStore((s) => s.cnLinkState);
  const updateCnLink = useAppStore((s) => s.updateCnLink);
  const setInspected = useAppStore((s) => s.setInspectedComponent);
  const inspectedId = useAppStore((s) => s.inspectedComponent?.id);
  const [hoverIdx, setHoverIdx] = useState<string | null>(null);

  const check = useMemo(
    () => analyzeSlidingWindow(link.protocol, link.seqBits, link.winTx, link.winRx, link.droppedFrame),
    [link.protocol, link.seqBits, link.winTx, link.winRx, link.droppedFrame],
  );

  const slots = Math.min(8, check.seqSpace);
  const gap = 1.42;
  const startX = -((slots - 1) * gap) / 2;
  const effRx = link.protocol === 'sr' ? link.winRx : 1;

  return (
    <group>
      <StudioBasePlate size={[14.4, 0.22, 7.6]} title="CN03  //  SLIDING WINDOW ARQ (CLICK FRAME TO DROP & INSPECT)" />

      {/* Sender Window Track (Back Row) */}
      <LabelBadge position={[-5.6, 1.25, -1.6]} text="发送窗口 W_T" subText={`${link.winTx} 帧`} color={SIGNAL_COLORS.addr} compact />
      {/* Receiver Window Track (Front Row) */}
      <LabelBadge position={[-5.6, 1.25, 1.65]} text="接收窗口 W_R" subText={`${effRx} 帧`} color={SIGNAL_COLORS.data} compact />

      {/* Translucent Clickable Sliding Window Brackets */}
      <RoundedBox
        args={[link.winTx * gap - 0.12, 0.72, 1.38]}
        position={[startX + ((link.winTx - 1) * gap) / 2, 0.42, -1.5]}
        radius={0.07}
        smoothness={2}
        onClick={(e) => {
          e.stopPropagation();
          setInspected({
            id: 'sw-tx-win',
            title: `发送窗口 W_T = ${link.winTx}（${link.protocol.toUpperCase()} 协议）`,
            badge: `序号空间 2^${link.seqBits} = ${check.seqSpace}`,
            accent: check.valid ? SIGNAL_COLORS.addr : SIGNAL_COLORS.alert,
            summary: check.ruleText,
            specs: [
              `允许发送窗口上限：W_T ≤ ${check.maxTx}`,
              `当前窗口和：W_T + W_R = ${link.winTx + effRx} ${link.winTx + effRx <= check.seqSpace ? '≤' : '>'} ${check.seqSpace}`,
              check.valid ? '状态：窗口配置合法，不会出现新旧帧号歧义' : '警告：超过界限！超时重传旧帧可能被接收方误认作新帧',
            ],
            examTip: '3 位序号 (8个号)：GBN 最大发送窗口为 7 (2ⁿ-1)，SR 最大发送窗口为 4 (2ⁿ⁻¹)！',
          });
        }}
        onPointerOver={() => (document.body.style.cursor = 'pointer')}
        onPointerOut={() => (document.body.style.cursor = 'auto')}
      >
        <meshPhysicalMaterial color={check.valid ? SIGNAL_COLORS.addr : SIGNAL_COLORS.alert} transparent opacity={0.18} roughness={0.12} />
      </RoundedBox>
      <RoundedBox
        args={[effRx * gap - 0.12, 0.72, 1.38]}
        position={[startX + ((effRx - 1) * gap) / 2, 0.42, 1.65]}
        radius={0.07}
        smoothness={2}
        onClick={(e) => {
          e.stopPropagation();
          setInspected({
            id: 'sw-rx-win',
            title: `接收窗口 W_R = ${effRx}（${link.protocol === 'sr' ? '可缓存乱序帧' : '仅按序接收'}）`,
            badge: link.protocol === 'sr' ? 'SR 逐帧确认' : 'GBN/SW 累计确认',
            accent: SIGNAL_COLORS.data,
            summary:
              link.protocol === 'sr'
                ? '选择重传(SR)协议接收方配有缓存窗口，先到达的乱序正确帧暂存(BUF)并逐帧发送独立 ACK，待缺失帧补齐后一并上交。'
                : '停等与 GBN 协议的接收窗口恒为 W_R = 1，只认当前期待的唯一帧号，任何后续提前到达的乱序帧都会直接丢弃(DROP)！',
            specs: [
              `当前 W_R = ${effRx}（允许上限 ${check.maxRx}）`,
              link.protocol === 'sr' ? '确认方式：单独确认每一帧' : '确认方式：累计确认（ACK k 表示 k 及之前全部收到）',
            ],
            examTip: '只要题目说「接收方缓存乱序到达的帧」，就必然是 SR 协议，且满足 W_T + W_R ≤ 2ⁿ。',
          });
        }}
        onPointerOver={() => (document.body.style.cursor = 'pointer')}
        onPointerOut={() => (document.body.style.cursor = 'auto')}
      >
        <meshPhysicalMaterial color={SIGNAL_COLORS.data} transparent opacity={0.18} roughness={0.12} />
      </RoundedBox>

      {/* Frame Cartridges */}
      {Array.from({ length: slots }).map((_, i) => {
        const x = startX + i * gap;
        const inTx = i < link.winTx;
        const isDropped = link.droppedFrame === i;
        const isRetx = check.retransmitFrames.includes(i);
        const rxBuffered = link.protocol === 'sr' && inTx && link.droppedFrame !== null && i > link.droppedFrame;
        const rxDiscarded = link.protocol === 'gbn' && inTx && link.droppedFrame !== null && i > link.droppedFrame;
        const txKey = `tx-${i}`;
        const rxKey = `rx-${i}`;

        return (
          <group key={i}>
            {/* Sender Frame Cartridge */}
            <group
              position={[x, 0.34, -1.5]}
              onClick={(e) => {
                e.stopPropagation();
                const nextDrop = inTx ? (isDropped ? null : i) : link.droppedFrame;
                if (inTx) updateCnLink({ droppedFrame: nextDrop });
                setInspected({
                  id: txKey,
                  title: `发送端数据帧 F${i}（${!inTx ? '窗口外待发' : nextDrop === i ? '已触发丢包！' : '窗口内已发出'}）`,
                  badge: `${link.protocol.toUpperCase()} · 发送帧`,
                  accent: nextDrop === i ? SIGNAL_COLORS.alert : SIGNAL_COLORS.addr,
                  summary: !inTx
                    ? `帧 F${i} 位于发送窗口 W_T 之外，必须等待前方帧收到 ACK、窗口向前滑动后才能发送。`
                    : nextDrop === i
                      ? `你刚刚制造了帧 F${i} 丢包！${link.protocol === 'gbn' ? `在 GBN 下，将触发回退重传 F${i}～F${link.winTx - 1} 共 ${link.winTx - i} 帧。` : `在 ${link.protocol.toUpperCase()} 下，仅超时重传 F${i} 这 1 帧。`}`
                      : `帧 F${i} 正在信道中传输，点击可切换丢包故障演练。`,
                  specs: [
                    `帧序号：${i}（占用 ${link.seqBits} 位编号）`,
                    `协议模式：${link.protocol.toUpperCase()}`,
                    nextDrop === i ? '状态：信道丢失（触发定时器超时）' : '状态：正常发射',
                  ],
                  examTip: '对比 GBN 与 SR 丢包代价：信道误码率高时，SR 省去大量无效重传，利用率远高于 GBN！',
                });
              }}
              onPointerOver={(e) => {
                e.stopPropagation();
                setHoverIdx(txKey);
                document.body.style.cursor = 'pointer';
              }}
              onPointerOut={() => {
                setHoverIdx(null);
                document.body.style.cursor = 'auto';
              }}
            >
              <RoundedBox args={[1.12, hoverIdx === txKey || inspectedId === txKey ? 0.5 : 0.44, 1.02]} radius={0.06} smoothness={2} castShadow>
                <meshStandardMaterial color={isDropped ? '#ffe4e6' : inTx ? '#ffffff' : '#cbd5e1'} roughness={0.3} />
              </RoundedBox>
              <mesh position={[0, 0.24, 0.34]}>
                <boxGeometry args={[0.88, 0.032, 0.14]} />
                <meshStandardMaterial color={isDropped ? SIGNAL_COLORS.alert : isRetx ? SIGNAL_COLORS.ctrl : inTx ? SIGNAL_COLORS.addr : '#94a3b8'} />
              </mesh>
              <Text position={[0, 0.36, 0.32]} rotation={[-0.28, 0, 0]} fontSize={0.24} color={isDropped ? '#be123c' : '#0f172a'} anchorX="center" anchorY="middle">
                {`F${i}`}
              </Text>
            </group>

            {/* In-flight channel pulse */}
            {inTx && (
              <SignalPulse
                points={isDropped ? [[x, 0.36, -0.95], [x, 0.36, 0.05]] : [[x, 0.36, -0.95], [x, 0.36, 1.1]]}
                color={isDropped ? SIGNAL_COLORS.alert : rxBuffered ? SIGNAL_COLORS.cache : rxDiscarded ? SIGNAL_COLORS.ctrl : SIGNAL_COLORS.data}
                speed={0.65}
                count={1}
                tubeRadius={0.025}
              />
            )}

            {/* Receiver Slot (Clickable!) */}
            <group
              position={[x, 0.34, 1.65]}
              onClick={(e) => {
                e.stopPropagation();
                setInspected({
                  id: rxKey,
                  title: `接收端槽位 R${i}（${isDropped ? '未收到/丢失' : rxBuffered ? '乱序缓存 BUF' : rxDiscarded ? '乱序丢弃 DROP' : inTx ? `有序接收 ACK${i}` : '等待到来'}）`,
                  badge: '接收方处理结果',
                  accent: rxBuffered ? SIGNAL_COLORS.cache : rxDiscarded || isDropped ? SIGNAL_COLORS.alert : SIGNAL_COLORS.data,
                  summary: rxBuffered
                    ? `由于 F${link.droppedFrame} 尚未到达，SR 接收方先将正确到达的 F${i} 存入缓存，并单独回复 ACK${i}。`
                    : rxDiscarded
                      ? `GBN 接收窗口仅为 1，因期待的 F${link.droppedFrame} 丢失，提前到达的 F${i} 即使完好也只能直接丢弃！`
                      : isDropped
                        ? `F${i} 在中途丢失，接收方未收到该帧。`
                        : inTx
                          ? `F${i} 按序到达，交付上层网络层并回复确认。`
                          : `尚未收到 F${i}。`,
                  specs: [`协议：${link.protocol.toUpperCase()}`, `接收窗口 W_R = ${effRx}`],
                });
              }}
              onPointerOver={(e) => {
                e.stopPropagation();
                setHoverIdx(rxKey);
                document.body.style.cursor = 'pointer';
              }}
              onPointerOut={() => {
                setHoverIdx(null);
                document.body.style.cursor = 'auto';
              }}
            >
              <RoundedBox args={[1.12, hoverIdx === rxKey || inspectedId === rxKey ? 0.5 : 0.44, 1.02]} radius={0.06} smoothness={2} castShadow>
                <meshStandardMaterial color={rxBuffered ? '#f5f3ff' : rxDiscarded ? '#fef2f2' : inTx && !isDropped ? '#ecfdf5' : '#e2e8f0'} roughness={0.34} />
              </RoundedBox>
              <Text position={[0, 0.36, 0.32]} rotation={[-0.28, 0, 0]} fontSize={0.19} color={rxBuffered ? '#6d28d9' : rxDiscarded ? '#be123c' : '#1e293b'} anchorX="center" anchorY="middle">
                {isDropped ? 'LOST' : rxBuffered ? 'BUF' : rxDiscarded ? 'DROP' : inTx ? `ACK${i}` : `R${i}`}
              </Text>
            </group>
          </group>
        );
      })}

      <LabelBadge
        position={[0, 2.42, 0]}
        text={`${link.protocol.toUpperCase()} · ${check.valid ? '窗口合法' : '⚠ 超过 2ⁿ 序号界限！'}`}
        subText={check.summary}
        color={check.valid ? SIGNAL_COLORS.addr : SIGNAL_COLORS.alert}
        alwaysShow
      />
    </group>
  );
};

const CsmaCdView: React.FC = () => {
  const link = useAppStore((s) => s.cnLinkState);
  const isPlaying = useAppStore((s) => s.isPlaying);
  const setInspected = useAppStore((s) => s.setInspectedComponent);
  const res = useMemo(() => calcCsmaCd(link.csmaCableM, link.csmaRateMbps), [link.csmaCableM, link.csmaRateMbps]);
  const ringRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    if (!ringRef.current || !isPlaying) return;
    const s = 1 + 0.35 * Math.sin(state.clock.elapsedTime * 5);
    ringRef.current.scale.set(s, s, 1);
  });

  return (
    <group>
      <StudioBasePlate size={[14.4, 0.22, 6.8]} title="CN03  //  CSMA/CD SHARED BUS & CONTENTION WINDOW" />

      <HostTower3D
        position={[-5.1, 0, 0]}
        kind="workstation"
        code="STA-A"
        label="站点 A"
        subLabel="t=0 发帧"
        accent={SIGNAL_COLORS.addr}
        highlighted
        inspect={{
          id: 'csma-a',
          title: '以太网发送站点 A（CSMA/CD）',
          badge: 'CN03 · 介质访问控制',
          accent: SIGNAL_COLORS.addr,
          summary: '在 t=0 侦听到总线空闲后立即发送数据帧，同时开启边发边听（碰撞检测）。',
          specs: [
            `单程传播时延 τ = ${res.tauUs.toFixed(2)} μs`,
            `最坏碰撞检测耗时（争用期）：2τ = ${res.contentionUs.toFixed(2)} μs`,
            '若 2τ 内未检测到碰撞，后续发送保证不再发生碰撞！',
          ],
          examTip: '半双工共享以太网才用 CSMA/CD；全双工交换机直连无需 CSMA/CD！',
        }}
      />

      <HostTower3D
        position={[5.1, 0, 0]}
        kind="workstation"
        code="STA-B"
        label="站点 B"
        subLabel="t<τ 并发"
        accent={SIGNAL_COLORS.ctrl}
        highlighted={link.csmaCollide}
        inspect={{
          id: 'csma-b',
          title: '远端竞争站点 B',
          badge: 'CN03 · 潜在碰撞源',
          accent: SIGNAL_COLORS.ctrl,
          summary: '在 A 的信号尚未传播到达（t < τ）时，B 误以为总线空闲也开始发帧，从而在线路中引发电磁波叠加碰撞！',
          specs: [
            `总线电缆长度：${link.csmaCableM} m · 速率：${link.csmaRateMbps} Mb/s`,
            '碰撞后双方发 32/48 bit 人为干扰信号 Jam 通知全网',
            '执行截断二进制指数退避：k = min(重传次数, 10)，从 [0, 2ᵏ-1] 随机选 r 倍争用期',
          ],
          examTip: '重传达到 16 次仍碰撞则丢弃该帧并向上层报错！',
        }}
      />

      {/* Shared Coaxial Bus + Brass 50Ω Terminators & T-Connectors (Clickable!) */}
      <group
        position={[0, 0.32, 0]}
        onClick={(e) => {
          e.stopPropagation();
          setInspected({
            id: 'csma-bus',
            title: `共享以太网总线 (${link.csmaCableM}m · ${link.csmaRateMbps}Mb/s)`,
            badge: `理论最短帧 ${res.minFrameBytes.toFixed(1)} B`,
            accent: SIGNAL_COLORS.ctrl,
            summary: '多站点共享的半双工广播信道，电磁波传播速率约 2×10⁸ m/s (200 m/μs)。为保证发完帧前能感知碰撞，帧长必须 ≥ 2τ × R。',
            specs: [
              `争用期 2τ = ${res.contentionUs.toFixed(2)} μs`,
              `最短帧长 L_min = 2τ × R = ${res.minFrameBits.toFixed(0)} bit (${res.minFrameBytes.toFixed(1)} B)`,
              `若按标准 64B 最短帧，${link.csmaRateMbps}Mb/s 下无中继理论最大距离 = ${res.maxCableFor64BMeters.toFixed(0)} m`,
            ],
            examTip: '2022 408 第 47 题核心考点：100Mbps 以太网 64B 最短帧对应争用期 5.12μs！',
          });
        }}
        onPointerOver={() => (document.body.style.cursor = 'pointer')}
        onPointerOut={() => (document.body.style.cursor = 'auto')}
      >
        <mesh rotation={[0, 0, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[0.085, 0.085, 8.6, 16]} />
          <meshStandardMaterial color="#334155" metalness={0.78} roughness={0.28} />
        </mesh>
        {/* Brass 50-ohm End Terminators */}
        {[-4.35, 4.35].map((bx, i) => (
          <mesh key={i} position={[bx, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.125, 0.125, 0.22, 6]} />
            <meshStandardMaterial color="#c9a24b" metalness={0.92} roughness={0.22} />
          </mesh>
        ))}
      </group>

      <SignalPulse points={[[-4.2, 0.36, 0], [link.csmaCollide ? 0 : 4.2, 0.36, 0]]} color={SIGNAL_COLORS.addr} speed={0.85} count={2} tubeRadius={0.04} />
      {link.csmaCollide && (
        <>
          <SignalPulse points={[[4.2, 0.36, 0], [0, 0.36, 0]]} color={SIGNAL_COLORS.ctrl} speed={0.85} count={2} tubeRadius={0.04} />
          <mesh
            ref={ringRef}
            position={[0, 0.38, 0]}
            rotation={[-Math.PI / 2, 0, 0]}
            onClick={(e) => {
              e.stopPropagation();
              setInspected({
                id: 'csma-jam',
                title: '碰撞发生点 & Jam 人为干扰信号',
                badge: 'CSMA/CD 冲突检测',
                accent: SIGNAL_COLORS.alert,
                summary: '两股电信号叠加导致电压幅值异常超过阈值，网卡立即停发并发送 Jam 信号确保全网所有站都能可靠检测到此次冲突。',
                specs: ['发送 Jam 强化阻塞信号', '执行二进制指数退避后再次先听后发', '凡长度小于 64 字节的帧必为碰撞产生的无效碎片，直接丢弃'],
              });
            }}
          >
            <ringGeometry args={[0.45, 0.72, 32]} />
            <meshBasicMaterial color={SIGNAL_COLORS.alert} transparent opacity={0.75} side={THREE.DoubleSide} />
          </mesh>
          <LabelBadge position={[0, 1.4, 0]} text="💥 碰撞！发送 Jam 阻塞信号并退避" color={SIGNAL_COLORS.alert} pinHeight={0.5} />
        </>
      )}

      <LabelBadge
        position={[0, 2.7, -0.4]}
        text={`争用期 2τ = ${res.contentionUs.toFixed(2)} μs · 理论最短帧 ${res.minFrameBytes.toFixed(1)} B`}
        subText={`100Mbps/64B 最大理论距离 ${res.maxCableFor64BMeters.toFixed(0)} m`}
        color={SIGNAL_COLORS.ctrl}
        alwaysShow
      />
    </group>
  );
};

const SwitchDomainView: React.FC = () => {
  const { switchStep } = useAppStore((s) => s.cnLinkState);
  return (
    <group>
      <StudioBasePlate size={[14.4, 0.22, 8.0]} title="CN03  //  HUB (L1) vs SWITCH (L2) vs ROUTER (L3) DOMAINS" />

      <Router3D
        position={[0, 0, -2.2]}
        label="路由器 R"
        subLabel="隔冲突域 + 广播域"
        accent={SIGNAL_COLORS.cache}
        highlighted
        inspect={{
          id: 'dom-router',
          title: 'L3 路由器 (Router)',
          badge: '第 3 层 · 网络层设备',
          accent: SIGNAL_COLORS.cache,
          summary: '每个接口连接一个独立子网，既隔离冲突域，又隔离广播域（绝不转发局域网广播帧如 ARP/DHCP Discover）！',
          specs: ['工作层次：物理层 + 链路层 + 网络层', '本图左侧和右侧被路由器划分为 2 个独立广播域', '跨接口转发时重写源/目的 MAC，TTL - 1'],
          examTip: '408 必考数域题：遇到路由器，广播域数量按其连接的独立局域网接口数划分！',
          jumpToModule: 'cn_net',
          jumpLabel: '进入网络层 CIDR 路由实验',
        }}
      />

      <Switch3D
        position={[-3.4, 0, 0.2]}
        label="L2 交换机 SW"
        subLabel="隔冲突域 · 不隔广播域"
        accent={SIGNAL_COLORS.ctrl}
        highlighted={switchStep >= 1}
        inspect={{
          id: 'dom-switch',
          title: 'L2 以太网交换机 (Switch)',
          badge: '第 2 层 · 数据链路层设备',
          accent: SIGNAL_COLORS.ctrl,
          summary: '实质是多端口网桥：每个端口独享全双工带宽与独立冲突域，依靠「源 MAC 自学习 + 目的 MAC 查表」单播转发。',
          specs: ['隔离冲突域：是！（本侧 H1、H2、连路由器接口共 3 个冲突域）', '隔离广播域：否！（未划 VLAN 时全端口同属 1 个广播域）', '遇到未知目的 MAC 或 FF-FF-FF-FF-FF-FF 广播时向除入端口外泛洪'],
          examTip: '2022 408 第 47 题：隔离冲突域选交换机，不隔离冲突域是集线器！',
        }}
      />
      <HostTower3D
        position={[-5.1, 0, 2.4]}
        kind="workstation"
        code="H1"
        label="主机 H1"
        accent={SIGNAL_COLORS.addr}
        scale={0.78}
        inspect={{
          id: 'dom-h1',
          title: '交换机直连主机 H1',
          badge: '独立冲突域 #1',
          accent: SIGNAL_COLORS.addr,
          summary: '直连 L2 交换机端口，独享端口带宽（如 100Mbps 全双工），与 H2 同时通信也不会碰撞！',
          specs: ['所属广播域：左广播域（与 H2 同域）', '所属冲突域：独立冲突域（被交换机隔离）'],
        }}
      />
      <HostTower3D
        position={[-1.9, 0, 2.4]}
        kind="workstation"
        code="H2"
        label="主机 H2"
        accent={SIGNAL_COLORS.addr}
        scale={0.78}
        inspect={{
          id: 'dom-h2',
          title: '交换机直连主机 H2',
          badge: '独立冲突域 #2',
          accent: SIGNAL_COLORS.addr,
          summary: '直连 L2 交换机另一端口，与 H1 处于不同冲突域，但同属左广播域（会收到 H1 的 ARP 广播）。',
          specs: ['所属广播域：左广播域', '所属冲突域：独立冲突域'],
        }}
      />

      {/* Distinct Dedicated L1 Hub3D! */}
      <Hub3D
        position={[3.4, 0, 0.2]}
        label="L1 集线器 Hub"
        subLabel="全端口 1 冲突域"
        accent={SIGNAL_COLORS.alert}
        highlighted={switchStep >= 2}
        inspect={{
          id: 'dom-hub',
          title: 'L1 集线器 (Hub / 多端口中继器)',
          badge: '第 1 层 · 物理层设备',
          accent: SIGNAL_COLORS.alert,
          summary: '仅对电信号进行再生放大并向所有其他端口广播转发，逻辑上仍是一条共享总线！所有端口共享带宽，必须跑 CSMA/CD。',
          specs: ['隔离冲突域：否！（H3、H4 及连路由器端口合为 1 个冲突域）', '隔离广播域：否！', 'N 台主机连 100Mbps Hub，平均每台仅分得 100/N Mbps'],
          examTip: '408 经典坑：集线器接多少台主机，冲突域总数始终只算 1 个！',
        }}
      />
      <HostTower3D
        position={[1.9, 0, 2.4]}
        kind="workstation"
        code="H3"
        label="主机 H3"
        accent={SIGNAL_COLORS.alert}
        scale={0.78}
        inspect={{
          id: 'dom-h3',
          title: '集线器接入主机 H3',
          badge: '共享冲突域 #4',
          accent: SIGNAL_COLORS.alert,
          summary: '接入 L1 集线器，与 H4 共享同一物理介质；若同时发帧立即引发碰撞！',
          specs: ['所属广播域：右广播域', '所属冲突域：与 H4 及 Hub 上行口共享同一冲突域'],
        }}
      />
      <HostTower3D
        position={[5.1, 0, 2.4]}
        kind="workstation"
        code="H4"
        label="主机 H4"
        accent={SIGNAL_COLORS.alert}
        scale={0.78}
        inspect={{
          id: 'dom-h4',
          title: '集线器接入主机 H4',
          badge: '共享冲突域 #4',
          accent: SIGNAL_COLORS.alert,
          summary: '与 H3 共用集线器总线，发送 DHCP Discover 广播（目的 MAC 全 F）会到达路由器右接口但不会传到左侧子网。',
          specs: ['所属广播域：右广播域', '无法与 H3 同时无冲突发包'],
        }}
      />

      {/* Broadcast Domain Floor Rings */}
      <mesh position={[-3.5, 0.04, 1.2]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[2.55, 2.7, 48]} />
        <meshBasicMaterial color={SIGNAL_COLORS.addr} transparent opacity={0.45} />
      </mesh>
      <mesh position={[3.5, 0.04, 1.2]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[2.55, 2.7, 48]} />
        <meshBasicMaterial color={SIGNAL_COLORS.alert} transparent opacity={0.45} />
      </mesh>

      <SignalPulse points={[[0, 0.25, -1.35], [-3.4, 0.25, 0.2]]} color={SIGNAL_COLORS.addr} speed={0.7} count={2} />
      <SignalPulse points={[[0, 0.25, -1.35], [3.4, 0.25, 0.2]]} color={SIGNAL_COLORS.alert} speed={0.7} count={2} />
      <SignalPulse points={[[-3.4, 0.25, 0.8], [-5.1, 0.25, 1.8]]} color={SIGNAL_COLORS.data} speed={0.85} count={2} />
      <SignalPulse points={[[-3.4, 0.25, 0.8], [-1.9, 0.25, 1.8]]} color={SIGNAL_COLORS.data} speed={0.85} count={2} />
      <SignalPulse points={[[3.4, 0.25, 0.8], [1.9, 0.25, 1.8]]} color={SIGNAL_COLORS.alert} speed={0.85} count={2} />
      <SignalPulse points={[[3.4, 0.25, 0.8], [5.1, 0.25, 1.8]]} color={SIGNAL_COLORS.alert} speed={0.85} count={2} />

      <LabelBadge position={[0, 3.05, -2.2]} text="总计：2 个广播域 · 4 个冲突域（左 3 + 右 1）" subText="点击任意设备查看隔离域规则" color={SIGNAL_COLORS.cache} alwaysShow />
    </group>
  );
};

export const CnLinkScene: React.FC = () => {
  const mode = useAppStore((s) => s.cnLinkState.mode);
  if (mode === 'csmacd') return <CsmaCdView />;
  if (mode === 'switch') return <SwitchDomainView />;
  return <SlidingWindowView />;
};
