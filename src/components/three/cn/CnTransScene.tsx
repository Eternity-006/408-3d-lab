import React, { useMemo, useState } from 'react';
import { RoundedBox, Text } from '@react-three/drei';
import { useAppStore } from '../../../store/useAppStore';
import { simulateTcpReno } from '../../../utils/cnSim';
import { SIGNAL_COLORS } from '../../../types/course';
import { LabelBadge, LedIndicator, SignalPulse } from '../shared/HardwarePrimitives';
import { SelectionHalo, StudioBasePlate } from '../shared/NetworkPrimitives';

const HandshakeView: React.FC = () => {
  const { handshakePhase, handshakeStep, initSeq } = useAppStore((s) => s.cnTransState);
  const setInspected = useAppStore((s) => s.setInspectedComponent);
  const inspectedId = useAppStore((s) => s.inspectedComponent?.id);
  const [hoverId, setHoverId] = useState<string | null>(null);
  const sSeq = 500;

  const connectSteps = [
    {
      from: 'C',
      label: `① SYN=1, seq=${initSeq}`,
      cState: 'SYN-SENT',
      sState: 'LISTEN',
      y: 2.35,
      color: SIGNAL_COLORS.addr,
      desc: `客户端主动发起连接：置 SYN=1, ACK=0，选取初始序号 seq=${initSeq}。SYN 报文虽不携带数据，但消耗 1 个序号！`,
    },
    {
      from: 'S',
      label: `② SYN=1, ACK=1, seq=${sSeq}, ack=${initSeq + 1}`,
      cState: 'SYN-SENT',
      sState: 'SYN-RCVD',
      y: 1.55,
      color: SIGNAL_COLORS.ctrl,
      desc: `服务端同意建立连接并分配缓存：置 SYN=1, ACK=1，确认号 ack=${initSeq + 1}，并宣告己方初始序号 seq=${sSeq}（同样消耗 1 个序号）。`,
    },
    {
      from: 'C',
      label: `③ ACK=1, seq=${initSeq + 1}, ack=${sSeq + 1}`,
      cState: 'ESTABLISHED',
      sState: 'ESTABLISHED',
      y: 0.75,
      color: SIGNAL_COLORS.data,
      desc: `客户端回复最终确认：ACK=1, seq=${initSeq + 1}, ack=${sSeq + 1}。第 3 次握手允许顺带捎带 HTTP 请求数据；若不携数据，纯 ACK 不消耗序号！`,
    },
  ];

  const closeSteps = [
    {
      from: 'C',
      label: `① FIN=1, seq=${initSeq + 1}`,
      cState: 'FIN-WAIT-1',
      sState: 'ESTABLISHED',
      y: 2.45,
      color: SIGNAL_COLORS.alert,
      desc: `主动关闭方发出释放请求：FIN=1, seq=${initSeq + 1}，停止向服务端发送新数据（但仍可接收服务端数据）。FIN 消耗 1 个序号！`,
    },
    {
      from: 'S',
      label: `② ACK=1, ack=${initSeq + 2}`,
      cState: 'FIN-WAIT-2',
      sState: 'CLOSE-WAIT',
      y: 1.82,
      color: SIGNAL_COLORS.ctrl,
      desc: `服务端立即确认收到 FIN（ack=${initSeq + 2}），此时连接处于「半关闭」状态：服务端仍可把剩余数据发完再挥手。`,
    },
    {
      from: 'S',
      label: `③ FIN=1, ACK=1, seq=${sSeq + 1}, ack=${initSeq + 2}`,
      cState: 'TIME-WAIT (2MSL)',
      sState: 'LAST-ACK',
      y: 1.18,
      color: SIGNAL_COLORS.alert,
      desc: `服务端数据发完，发 FIN=1 申请关闭己方发送通道（消耗 1 个序号），进入 LAST-ACK 等待最后确认。`,
    },
    {
      from: 'C',
      label: `④ ACK=1, seq=${initSeq + 2}, ack=${sSeq + 2}`,
      cState: 'TIME-WAIT → CLOSED',
      sState: 'CLOSED',
      y: 0.54,
      color: SIGNAL_COLORS.data,
      desc: `主动方发出最终 ACK 并等待 2MSL（最长报文段寿命的 2 倍）：① 保证最后 ACK 丢失时能重发响应重传的 FIN；② 使本连接旧报文全网消逝！`,
    },
  ];

  const list = handshakePhase === 'connect' ? connectSteps : closeSteps;
  const curIdx = Math.min(handshakeStep, list.length - 1);
  const cur = list[curIdx];

  return (
    <group>
      <StudioBasePlate size={[14.4, 0.22, 7.0]} title="CN05  //  TCP STATE MACHINE (CLICK TOWERS OR HANDSHAKE BEAMS)" />

      {/* Client Industrial State Machine Tower (Clickable!) */}
      <group
        position={[-4.55, 0, 0]}
        onClick={(e) => {
          e.stopPropagation();
          setInspected({
            id: 'tcp-client',
            title: `TCP 客户端状态塔 · 当前：${cur.cState}`,
            badge: handshakePhase === 'connect' ? '主动打开方' : '主动关闭方',
            accent: SIGNAL_COLORS.addr,
            summary:
              handshakePhase === 'connect'
                ? '客户端调用 connect() 主动发送第一个 SYN 报文进入 SYN-SENT，收到 SYN+ACK 并回复 ACK 后进入 ESTABLISHED。'
                : '客户端调用 close() 主动发送 FIN，历经 FIN-WAIT-1 → FIN-WAIT-2 → TIME-WAIT（等待 2MSL）→ CLOSED。',
            specs: [
              `初始序列号 ISN：seq = ${initSeq}`,
              `当前 FSM 状态：${cur.cState}`,
              handshakePhase === 'close' ? '重点：主动关闭方必须等待 2MSL 才进入 CLOSED！' : '第 3 次握手可捎带应用层数据',
            ],
            examTip: '等待 2MSL 的两大原因（可靠确保最后 ACK 抵达 + 消除本连接旧报文）几乎必考！',
          });
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHoverId('tcp-client');
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          setHoverId(null);
          document.body.style.cursor = 'auto';
        }}
      >
        <SelectionHalo radius={1.35} color={SIGNAL_COLORS.addr} active={hoverId === 'tcp-client' || inspectedId === 'tcp-client'} />
        {/* Machined Aluminum Base Pedestal */}
        <RoundedBox args={[1.9, 0.16, 1.65]} position={[0, 0.08, 0]} radius={0.05} smoothness={2} castShadow>
          <meshStandardMaterial color="#cbd5e1" metalness={0.78} roughness={0.25} />
        </RoundedBox>
        {/* Main Matte Tower Column */}
        <RoundedBox args={[1.66, 3.0, 1.38]} position={[0, 1.62, 0]} radius={0.08} smoothness={3} castShadow>
          <meshStandardMaterial color="#f8fafc" metalness={0.38} roughness={0.28} />
        </RoundedBox>
        {/* Illuminated Vertical State Progress Rail */}
        <mesh position={[0.78, 1.62, 0.45]}>
          <boxGeometry args={[0.09, 2.55, 0.09]} />
          <meshStandardMaterial color={SIGNAL_COLORS.addr} emissive={SIGNAL_COLORS.addr} emissiveIntensity={0.65} />
        </mesh>
        {/* Front OLED Status Bezel */}
        <mesh position={[0, 2.7, 0.7]}>
          <boxGeometry args={[1.34, 0.36, 0.03]} />
          <meshStandardMaterial color="#0f172a" roughness={0.2} />
        </mesh>
        <Text position={[0, 2.7, 0.722]} fontSize={0.13} color="#38bdf8" anchorX="center" anchorY="middle">
          {cur.cState}
        </Text>
        {[2.1, 1.5, 0.9].map((ly, i) => (
          <LedIndicator key={i} position={[-0.55, ly, 0.71]} active={i <= curIdx} color={SIGNAL_COLORS.addr} radius={0.045} />
        ))}
        <LabelBadge position={[0, 3.6, 0]} text="客户端 Client" subText={cur.cState} color={SIGNAL_COLORS.addr} alwaysShow />
      </group>

      {/* Server Industrial State Machine Tower (Clickable!) */}
      <group
        position={[4.55, 0, 0]}
        onClick={(e) => {
          e.stopPropagation();
          setInspected({
            id: 'tcp-server',
            title: `TCP 服务端状态塔 · 当前：${cur.sState}`,
            badge: handshakePhase === 'connect' ? '被动监听方 (LISTEN)' : '被动关闭方',
            accent: SIGNAL_COLORS.data,
            summary:
              handshakePhase === 'connect'
                ? '服务端预先处于 LISTEN 状态等待连接，收到 SYN 后回复 SYN+ACK 进入 SYN-RCVD，收到第 3 次 ACK 进入 ESTABLISHED。'
                : '服务端收到客户端 FIN 后先回 ACK 进入 CLOSE-WAIT（可继续发送剩余数据），发完后再发 FIN 进入 LAST-ACK。',
            specs: [
              `服务端初始序列号 ISN：seq = ${sSeq}`,
              `当前 FSM 状态：${cur.sState}`,
              '半连接队列防 SYN 洪泛攻击是常见工程延伸题',
            ],
            examTip: '为什么握手要 3 次而不是 2 次？防止历史滞留的旧 SYN 突然到达导致服务端空耗资源！',
          });
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHoverId('tcp-server');
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          setHoverId(null);
          document.body.style.cursor = 'auto';
        }}
      >
        <SelectionHalo radius={1.35} color={SIGNAL_COLORS.data} active={hoverId === 'tcp-server' || inspectedId === 'tcp-server'} />
        <RoundedBox args={[1.9, 0.16, 1.65]} position={[0, 0.08, 0]} radius={0.05} smoothness={2} castShadow>
          <meshStandardMaterial color="#cbd5e1" metalness={0.78} roughness={0.25} />
        </RoundedBox>
        <RoundedBox args={[1.66, 3.0, 1.38]} position={[0, 1.62, 0]} radius={0.08} smoothness={3} castShadow>
          <meshStandardMaterial color="#1e2633" metalness={0.55} roughness={0.34} />
        </RoundedBox>
        <mesh position={[-0.78, 1.62, 0.45]}>
          <boxGeometry args={[0.09, 2.55, 0.09]} />
          <meshStandardMaterial color={SIGNAL_COLORS.data} emissive={SIGNAL_COLORS.data} emissiveIntensity={0.65} />
        </mesh>
        <mesh position={[0, 2.7, 0.7]}>
          <boxGeometry args={[1.34, 0.36, 0.03]} />
          <meshStandardMaterial color="#0b1528" roughness={0.2} />
        </mesh>
        <Text position={[0, 2.7, 0.722]} fontSize={0.13} color="#34d399" anchorX="center" anchorY="middle">
          {cur.sState}
        </Text>
        {[2.1, 1.5, 0.9].map((ly, i) => (
          <LedIndicator key={i} position={[0.55, ly, 0.71]} active={i <= curIdx} color={SIGNAL_COLORS.data} radius={0.045} />
        ))}
        <LabelBadge position={[0, 3.6, 0]} text="服务端 Server" subText={cur.sState} color={SIGNAL_COLORS.data} alwaysShow />
      </group>

      {/* Clickable Angled Directional Message Beams + Center Packet Node */}
      {list.map((st, idx) => {
        const active = idx <= curIdx;
        const isCurrent = idx === curIdx;
        const pStart: [number, number, number] = st.from === 'C' ? [-3.6, st.y + 0.15, 0] : [3.6, st.y + 0.15, 0];
        const pEnd: [number, number, number] = st.from === 'C' ? [3.6, st.y - 0.15, 0] : [-3.6, st.y - 0.15, 0];
        const msgId = `tcp-msg-${handshakePhase}-${idx}`;

        return (
          <group key={idx}>
            <SignalPulse
              points={[pStart, pEnd]}
              color={isCurrent ? st.color : active ? '#94a3b8' : '#cbd5e1'}
              active={active}
              speed={isCurrent ? 0.85 : 0.35}
              count={isCurrent ? 3 : 1}
              tubeRadius={isCurrent ? 0.045 : 0.022}
            />
            {active && (
              <group
                position={[0, st.y, 0.02]}
                onClick={(e) => {
                  e.stopPropagation();
                  setInspected({
                    id: msgId,
                    title: st.label,
                    badge: st.from === 'C' ? '客户端 → 服务端' : '服务端 → 客户端',
                    accent: st.color,
                    summary: st.desc,
                    specs: [`客户端状态：${st.cState}`, `服务端状态：${st.sState}`],
                    examTip: '记住规律：带 SYN 或 FIN 的报文各占 1 个序号；纯 ACK 不占序号！',
                  });
                }}
                onPointerOver={(e) => {
                  e.stopPropagation();
                  document.body.style.cursor = 'pointer';
                }}
                onPointerOut={() => (document.body.style.cursor = 'auto')}
              >
                <RoundedBox args={[0.92, 0.24, 0.34]} radius={0.05} smoothness={2} castShadow>
                  <meshStandardMaterial color={isCurrent ? '#ffffff' : '#e2e8f0'} roughness={0.28} />
                </RoundedBox>
                <mesh position={[0, 0, 0.175]}>
                  <boxGeometry args={[0.74, 0.06, 0.02]} />
                  <meshStandardMaterial color={st.color} emissive={isCurrent ? st.color : '#000000'} emissiveIntensity={isCurrent ? 0.9 : 0} />
                </mesh>
                <LabelBadge position={[0, 0.28, 0.22]} text={st.label} color={isCurrent ? st.color : '#64748b'} compact />
              </group>
            )}
          </group>
        );
      })}
    </group>
  );
};

const CongestionView: React.FC = () => {
  const tr = useAppStore((s) => s.cnTransState);
  const toggleLoss = useAppStore((s) => s.toggleCnTcpLoss);
  const updateCnTrans = useAppStore((s) => s.updateCnTrans);
  const setInspected = useAppStore((s) => s.setInspectedComponent);
  const [hoverRtt, setHoverRtt] = useState<number | null>(null);

  const points = useMemo(
    () => simulateTcpReno(tr.initSsthresh, tr.rwnd, tr.lossEvents, 16),
    [tr.initSsthresh, tr.rwnd, tr.lossEvents],
  );

  const maxH = Math.max(16, tr.rwnd + 2, ...points.map((p) => p.cwnd));
  const scaleY = 3.2 / maxH;
  const gap = 0.78;
  const startX = -((points.length - 1) * gap) / 2;
  const curPt = points[Math.min(Math.max(0, tr.activeRtt - 1), points.length - 1)];

  const linePts = useMemo(
    () => points.map((p, i) => [startX + i * gap, p.cwnd * scaleY + 0.12, 0.45] as [number, number, number]),
    [points, startX, gap, scaleY],
  );

  return (
    <group>
      <StudioBasePlate size={[14.8, 0.22, 6.8]} title="CN05  //  TCP RENO CONGESTION CONTROL (CLICK ANY BAR / PLANE)" />

      {/* Vertical Metallic Scale Axis on Left */}
      <mesh position={[-6.5, 1.7, -0.25]}>
        <cylinderGeometry args={[0.025, 0.025, 3.4, 8]} />
        <meshStandardMaterial color="#94a3b8" metalness={0.8} roughness={0.3} />
      </mesh>

      {/* Clickable Translucent RWND Ceiling Plane */}
      <mesh
        position={[0, tr.rwnd * scaleY, -0.25]}
        onClick={(e) => {
          e.stopPropagation();
          setInspected({
            id: 'tcp-rwnd-plane',
            title: `接收窗口上限平面 rwnd = ${tr.rwnd} MSS`,
            badge: '流量控制 (端到端)',
            accent: SIGNAL_COLORS.data,
            summary: '由接收方根据自身剩余接收缓存大小在 TCP 首部窗口字段中通告，防止发送方发得太快把接收缓存冲爆。',
            specs: [
              `当前通告值：rwnd = ${tr.rwnd} MSS`,
              '发送方实际能发送的窗口大小永远不超过 min(cwnd, rwnd)',
            ],
            examTip: '408 必考区分：rwnd 管流量控制（点对点），cwnd 管拥塞控制（全网路由器）！',
          });
        }}
        onPointerOver={() => (document.body.style.cursor = 'pointer')}
        onPointerOut={() => (document.body.style.cursor = 'auto')}
      >
        <boxGeometry args={[12.8, 0.045, 1.55]} />
        <meshStandardMaterial color={SIGNAL_COLORS.data} transparent opacity={0.45} />
      </mesh>
      <LabelBadge position={[6.1, tr.rwnd * scaleY + 0.25, -0.25]} text={`rwnd=${tr.rwnd}`} color={SIGNAL_COLORS.data} compact />

      {/* Clickable Current ssthresh Reference Plane */}
      <mesh
        position={[0, curPt.ssthresh * scaleY, -0.25]}
        onClick={(e) => {
          e.stopPropagation();
          setInspected({
            id: 'tcp-ssthresh-plane',
            title: `慢开始门限平面 ssthresh = ${curPt.ssthresh} MSS`,
            badge: '慢开始 ↔ 拥塞避免分界线',
            accent: SIGNAL_COLORS.ctrl,
            summary: '当 cwnd < ssthresh 时执行指数翻倍的「慢开始」；一旦达到 ssthresh 即刻切换为每轮 +1 的「拥塞避免」。',
            specs: [
              `初始 ssthresh = ${tr.initSsthresh} MSS · 当前第 ${curPt.rtt} 轮 ssthresh = ${curPt.ssthresh} MSS`,
              '无论遭遇 3-ACK 还是超时 RTO，新 ssthresh 均更新为 max(2, ⌊cwnd / 2⌋)',
            ],
            examTip: '切记：减半后的下限通常是 2 MSS，且 Reno 快恢复直接令 cwnd = 新 ssthresh！',
          });
        }}
        onPointerOver={() => (document.body.style.cursor = 'pointer')}
        onPointerOut={() => (document.body.style.cursor = 'auto')}
      >
        <boxGeometry args={[12.8, 0.04, 1.55]} />
        <meshStandardMaterial color={SIGNAL_COLORS.ctrl} transparent opacity={0.55} />
      </mesh>
      <LabelBadge position={[-6.1, curPt.ssthresh * scaleY + 0.25, -0.25]} text={`ssthresh=${curPt.ssthresh}`} color={SIGNAL_COLORS.ctrl} compact />

      {/* 16 RTT Precision Aluminum Pillars (Click to toggle loss & inspect!) */}
      {points.map((pt, i) => {
        const x = startX + i * gap;
        const h = Math.max(0.18, pt.cwnd * scaleY);
        const loss = tr.lossEvents.find((e) => e.rtt === pt.rtt);
        const isAct = pt.rtt === tr.activeRtt || hoverRtt === pt.rtt;
        const barColor = loss
          ? SIGNAL_COLORS.alert
          : pt.phase === '慢开始'
            ? SIGNAL_COLORS.addr
            : pt.phase === '快恢复'
              ? SIGNAL_COLORS.ctrl
              : SIGNAL_COLORS.data;

        return (
          <group
            key={pt.rtt}
            position={[x, 0, -0.25]}
            onClick={(e) => {
              e.stopPropagation();
              updateCnTrans({ activeRtt: pt.rtt });
              toggleLoss(pt.rtt);
              const nextState = !loss ? '注入 3-ACK（下轮 Reno 快恢复减半）' : loss.type === 'tdack' ? '切换为超时 RTO（下轮 cwnd 归 1）' : '已清除本轮丢包故障';
              setInspected({
                id: `tcp-rtt-${pt.rtt}`,
                title: `第 ${pt.rtt} 轮 RTT · cwnd = ${pt.cwnd} MSS（${pt.phase}）`,
                badge: nextState,
                accent: barColor,
                summary: pt.event ?? `本轮处于「${pt.phase}」阶段，实际发送窗口 SendWin = min(cwnd=${pt.cwnd}, rwnd=${tr.rwnd}) = ${pt.effectiveWin} MSS。再次点击此柱可循环切换 3-ACK / RTO / 正常。`,
                specs: [
                  `拥塞窗口 cwnd = ${pt.cwnd} MSS · 阈值 ssthresh = ${pt.ssthresh} MSS`,
                  `实际发送窗口 = min(${pt.cwnd}, ${tr.rwnd}) = ${pt.effectiveWin} MSS`,
                  `下次切换：点击柱体在「正常 → 3-ACK → RTO」间循环`,
                ],
                examTip: '2023 408 第 47 题：记住慢开始 1→2→4→8 达门限后改为 +1 线性增长！',
              });
            }}
            onPointerOver={(e) => {
              e.stopPropagation();
              setHoverRtt(pt.rtt);
              document.body.style.cursor = 'pointer';
            }}
            onPointerOut={() => {
              setHoverRtt(null);
              document.body.style.cursor = 'auto';
            }}
          >
            <RoundedBox args={[0.52, h, 0.72]} position={[0, h / 2, 0]} radius={0.04} smoothness={2} castShadow receiveShadow>
              <meshStandardMaterial color={isAct ? '#ffffff' : '#e2e8f0'} metalness={0.32} roughness={0.28} />
            </RoundedBox>
            <mesh position={[0, h + 0.035, 0]}>
              <boxGeometry args={[0.5, 0.075, 0.7]} />
              <meshStandardMaterial color={barColor} emissive={isAct || loss ? barColor : '#000000'} emissiveIntensity={isAct || loss ? 0.75 : 0} />
            </mesh>
            <Text position={[0, 0.02, 0.72]} rotation={[-Math.PI / 2, 0, 0]} fontSize={0.18} color={isAct ? '#0f172a' : '#64748b'}>
              {`${pt.rtt}`}
            </Text>
            <Text position={[0, h + 0.2, 0]} fontSize={0.18} color={barColor}>
              {`${pt.cwnd}`}
            </Text>
            {loss && (
              <LabelBadge position={[0, h + 0.72, 0]} text={loss.type === 'tdack' ? '3-ACK' : 'RTO'} color={SIGNAL_COLORS.alert} compact />
            )}
          </group>
        );
      })}

      {/* Flowing cwnd Curve Overlay */}
      <SignalPulse points={linePts} color={SIGNAL_COLORS.addr} speed={0.35} count={2} tubeRadius={0.028} radius={0.07} />

      <LabelBadge
        position={[0, 3.85, -0.4]}
        text={`RTT ${curPt.rtt} · cwnd=${curPt.cwnd} MSS · 实际窗口 min(${curPt.cwnd},${tr.rwnd})=${curPt.effectiveWin}`}
        subText={curPt.event ?? `${curPt.phase}（点击任意柱切换 3-ACK / RTO）`}
        color={curPt.event ? SIGNAL_COLORS.alert : SIGNAL_COLORS.addr}
        alwaysShow
      />
    </group>
  );
};

export const CnTransScene: React.FC = () => {
  const mode = useAppStore((s) => s.cnTransState.mode);
  return mode === 'handshake' ? <HandshakeView /> : <CongestionView />;
};
