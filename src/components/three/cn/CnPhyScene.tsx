import React, { useMemo, useState } from 'react';
import { RoundedBox, Text } from '@react-three/drei';
import { useAppStore } from '../../../store/useAppStore';
import { calcChannelCapacity, encodeLineSignal } from '../../../utils/cnSim';
import { SIGNAL_COLORS } from '../../../types/course';
import { LabelBadge, LedIndicator, SignalPulse } from '../shared/HardwarePrimitives';
import { StudioBasePlate } from '../shared/NetworkPrimitives';

export const CnPhyScene: React.FC = () => {
  const phy = useAppStore((s) => s.cnPhyState);
  const inspectedId = useAppStore((s) => s.inspectedComponent?.id);
  const setInspected = useAppStore((s) => s.setInspectedComponent);
  const [hoverBit, setHoverBit] = useState<number | null>(null);

  const segs = useMemo(() => encodeLineSignal(phy.bits, phy.encoding), [phy.bits, phy.encoding]);
  const cap = useMemo(() => calcChannelCapacity(phy.bandwidthHz, phy.levelsV, phy.snrDb), [phy.bandwidthHz, phy.levelsV, phy.snrDb]);

  // Build 3D square-wave path points inside the oscilloscope window (shifted slightly left to leave room for right rotary panel)
  const wavePoints = useMemo(() => {
    const pts: [number, number, number][] = [];
    const n = segs.length;
    const stepW = Math.min(1.24, 9.6 / Math.max(1, n));
    const startX = -1.1 - (n * stepW) / 2;

    segs.forEach((s, i) => {
      const x0 = startX + i * stepW;
      const xMid = x0 + stepW * 0.5;
      const x1 = x0 + stepW;
      const y1 = s.firstHalf > 0 ? 1.72 : 0.72;
      const y2 = s.secondHalf > 0 ? 1.72 : 0.72;

      if (i > 0) {
        const prevY = pts[pts.length - 1][1];
        if (prevY !== y1) pts.push([x0, y1, -0.32]);
      } else {
        pts.push([x0, y1, -0.32]);
      }
      pts.push([xMid, y1, -0.32]);
      if (y2 !== y1) pts.push([xMid, y2, -0.32]);
      pts.push([x1, y2, -0.32]);
    });
    return { pts, stepW, startX };
  }, [segs]);

  const encTitle =
    phy.encoding === 'nrz'
      ? 'NRZ 不归零码（无自同步）'
      : phy.encoding === 'manchester'
        ? '曼彻斯特编码（中点跳变自同步 · 1=低→高）'
        : '差分曼彻斯特（边界跳变=0，无跳变=1）';

  const waveColor =
    phy.encoding === 'nrz'
      ? SIGNAL_COLORS.addr
      : phy.encoding === 'manchester'
        ? SIGNAL_COLORS.data
        : SIGNAL_COLORS.cache;

  return (
    <group>
      <StudioBasePlate size={[14.6, 0.22, 6.8]} title="CN02  //  PRECISION SIGNAL OSCILLOSCOPE (CLICK SCREEN / KNOBS / BITS)" />

      {/* Braun/Tektronix Benchtop Oscilloscope Aluminum Housing */}
      <group position={[0, 1.32, -0.82]}>
        {/* Outer brushed aluminum chassis */}
        <RoundedBox args={[13.2, 2.55, 0.72]} radius={0.1} smoothness={3} castShadow receiveShadow>
          <meshStandardMaterial color="#d4dce6" metalness={0.7} roughness={0.28} />
        </RoundedBox>

        {/* Left Recessed Phosphor CRT/LCD Screen (Clickable!) */}
        <group
          position={[-1.1, 0, 0.34]}
          onClick={(e) => {
            e.stopPropagation();
            setInspected({
              id: 'phy-screen',
              title: `示波器波形屏：${encTitle}`,
              badge: `CN02 · 物理层基带编码`,
              accent: waveColor,
              summary:
                phy.encoding === 'nrz'
                  ? '不归零码(NRZ)用高电平表示 1、低电平表示 0。连 0 或连 1 时无跳变，接收端难以提取时钟同步信号。'
                  : phy.encoding === 'manchester'
                    ? '曼彻斯特编码（IEEE 802.3 以太网标准）在每个比特中点强制跳变（1=低→高，0=高→低），既携数据又带时钟！'
                    : '差分曼彻斯特编码中点恒跳变作时钟，比特边界有跳变表示 0、无跳变表示 1，抗干扰能力强于普通曼彻斯特。',
              specs: [
                `当前输入比特串：${phy.bits}`,
                phy.encoding === 'nrz' ? '波特率 = 比特率（1 码元 = 1 bit）' : '波特率 = 2 × 比特率（1 bit 占 2 码元，频带加倍）',
                '蓝色/绿色高亮方波为实际链路电压变化轨迹',
              ],
              examTip: '408 高频题：10Mbps 曼彻斯特编码的以太网，其波特率(码元速率)是 20M Baud！',
            });
          }}
          onPointerOver={(e) => {
            e.stopPropagation();
            document.body.style.cursor = 'pointer';
          }}
          onPointerOut={() => (document.body.style.cursor = 'auto')}
        >
          <RoundedBox args={[10.35, 2.18, 0.1]} radius={0.06} smoothness={2}>
            <meshStandardMaterial
              color="#141c28"
              metalness={0.3}
              roughness={0.35}
              emissive={inspectedId === 'phy-screen' ? waveColor : '#000000'}
              emissiveIntensity={inspectedId === 'phy-screen' ? 0.14 : 0}
            />
          </RoundedBox>
          {/* Horizontal calibration graticules */}
          {[-0.5, 0, 0.5].map((gy, idx) => (
            <mesh key={`hg-${idx}`} position={[0, gy, 0.055]}>
              <boxGeometry args={[9.95, idx === 1 ? 0.022 : 0.012, 0.006]} />
              <meshStandardMaterial color={idx === 1 ? '#64748b' : '#29374d'} />
            </mesh>
          ))}
          <Text position={[-4.9, 0.56, 0.06]} fontSize={0.18} color="#34d399" anchorX="left">+V</Text>
          <Text position={[-4.9, -0.52, 0.06]} fontSize={0.18} color="#fb7185" anchorX="left">-V</Text>
        </group>

        {/* Right Machined Rotary Dial Control Panel + BNC Probe Jack (Clickable!) */}
        <group
          position={[5.25, 0, 0.34]}
          onClick={(e) => {
            e.stopPropagation();
            setInspected({
              id: 'phy-panel',
              title: '信道容量极限标定面板（奈奎斯特 / 香农）',
              badge: `有效极限 ${(cap.effectiveLimitBps / 1000).toFixed(1)} kb/s`,
              accent: SIGNAL_COLORS.ctrl,
              summary: '模拟真实物理信道的带宽受限与高斯白噪声干扰，同时计算奈奎斯特极限与香农极限并自动取最小值。',
              specs: [
                `信道带宽 W = ${phy.bandwidthHz} Hz · 离散电平 V = ${phy.levelsV} · 信噪比 ${phy.snrDb} dB (S/N = ${cap.snrLinear.toFixed(0)})`,
                `奈奎斯特极限 2W·log₂V = ${(cap.nyquistBps / 1000).toFixed(1)} kb/s`,
                `香农极限 W·log₂(1+S/N) = ${(cap.shannonBps / 1000).toFixed(1)} kb/s → 当前受限于${cap.bottleneck === 'nyquist' ? '奈奎斯特' : '香农'}`,
              ],
              examTip: '30 dB 对应 S/N = 10³ = 1000（绝不是 30！）；同时给 V 和 dB 时必须取 min(奈氏, 香农)。',
            });
          }}
          onPointerOver={(e) => {
            e.stopPropagation();
            document.body.style.cursor = 'pointer';
          }}
          onPointerOut={() => (document.body.style.cursor = 'auto')}
        >
          <RoundedBox args={[1.95, 2.18, 0.08]} radius={0.05} smoothness={2}>
            <meshStandardMaterial color={inspectedId === 'phy-panel' ? '#2c394d' : '#1f2837'} roughness={0.42} />
          </RoundedBox>
          {/* 3 Machined Aluminum Rotary Knobs */}
          {[
            { y: 0.62, label: 'BAND W', color: '#2563eb' },
            { y: 0.06, label: 'LEVEL V', color: '#059669' },
            { y: -0.5, label: 'SNR dB', color: '#d97706' },
          ].map((k, idx) => (
            <group key={`kn-${idx}`} position={[-0.36, k.y, 0.08]}>
              <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
                <cylinderGeometry args={[0.18, 0.2, 0.14, 20]} />
                <meshStandardMaterial color="#cbd5e1" metalness={0.85} roughness={0.24} />
              </mesh>
              <mesh position={[0, 0.1, 0.075]}>
                <boxGeometry args={[0.03, 0.09, 0.02]} />
                <meshStandardMaterial color={k.color} emissive={k.color} emissiveIntensity={0.8} />
              </mesh>
              <Text position={[0.62, 0, 0.02]} fontSize={0.13} color="#cbd5e1" anchorX="center">
                {k.label}
              </Text>
            </group>
          ))}
          {/* Metallic BNC Coaxial Probe Input Jack */}
          <group position={[0.45, -0.82, 0.08]}>
            <mesh rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.11, 0.12, 0.12, 16]} />
              <meshStandardMaterial color="#e2e8f0" metalness={0.94} roughness={0.18} />
            </mesh>
            <mesh position={[0, 0, 0.062]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.035, 0.035, 0.04, 10]} />
              <meshStandardMaterial color="#d4af37" metalness={0.95} roughness={0.2} />
            </mesh>
          </group>
          <LedIndicator position={[-0.72, 0.9, 0.06]} active color="#10b981" radius={0.045} />
        </group>
      </group>

      {/* 3D Extruded Bit Slot Dividers & Clickable Tactile Bit Pads */}
      {segs.map((s, i) => {
        const cx = wavePoints.startX + (i + 0.5) * wavePoints.stepW;
        const bitId = `phy-bit-${i}`;
        const isSel = inspectedId === bitId || hoverBit === i;
        const transitionDesc =
          phy.encoding === 'nrz'
            ? s.bit === '1'
              ? '整个比特周期保持高电平 (+V)'
              : '整个比特周期保持低电平 (-V)'
            : phy.encoding === 'manchester'
              ? s.bit === '1'
                ? '前半 -V → 中点向上跳变 → 后半 +V'
                : '前半 +V → 中点向下跳变 → 后半 -V'
              : s.bit === '0'
                ? `起始边界跳变（表 0），前半 ${s.firstHalf > 0 ? '+V' : '-V'} → 中点跳变 → 后半 ${s.secondHalf > 0 ? '+V' : '-V'}`
                : `起始边界不跳变（表 1），前半 ${s.firstHalf > 0 ? '+V' : '-V'} → 中点跳变 → 后半 ${s.secondHalf > 0 ? '+V' : '-V'}`;

        return (
          <group key={i}>
            {/* Bit boundary vertical grid line */}
            <mesh position={[wavePoints.startX + i * wavePoints.stepW, 1.22, -0.4]}>
              <boxGeometry args={[0.018, 1.85, 0.01]} />
              <meshStandardMaterial color="#334155" />
            </mesh>
            {/* Mid-bit clock sync line for Manchester modes */}
            {phy.encoding !== 'nrz' && (
              <mesh position={[cx, 1.22, -0.4]}>
                <boxGeometry args={[0.014, 1.65, 0.01]} />
                <meshStandardMaterial color="#f59e0b" transparent opacity={0.5} />
              </mesh>
            )}
            {/* Clickable tactile bit keycap tile */}
            <group
              position={[cx, 0.14, 1.25]}
              onClick={(e) => {
                e.stopPropagation();
                setInspected({
                  id: bitId,
                  title: `第 ${i + 1} 位比特：'${s.bit}'`,
                  badge: `${phy.encoding.toUpperCase()} 码元解析`,
                  accent: s.bit === '1' ? SIGNAL_COLORS.data : SIGNAL_COLORS.addr,
                  summary: transitionDesc,
                  specs: [
                    `前半周期电平：${s.firstHalf > 0 ? '+V (高)' : '-V (低)'}`,
                    `后半周期电平：${s.secondHalf > 0 ? '+V (高)' : '-V (低)'}`,
                    `本位中点是否有跳变：${s.firstHalf !== s.secondHalf ? '有（自带时钟同步）' : '无'}`,
                  ],
                  examTip: '差分曼彻斯特只看“比特起始边界”是否跳变来判 0/1，中点永远跳变！',
                });
              }}
              onPointerOver={(e) => {
                e.stopPropagation();
                setHoverBit(i);
                document.body.style.cursor = 'pointer';
              }}
              onPointerOut={() => {
                setHoverBit(null);
                document.body.style.cursor = 'auto';
              }}
            >
              <RoundedBox args={[wavePoints.stepW * 0.84, isSel ? 0.3 : 0.24, 0.96]} radius={0.05} smoothness={2} castShadow>
                <meshStandardMaterial color={isSel ? '#ffffff' : s.bit === '1' ? '#f8fafc' : '#cbd5e1'} roughness={0.28} />
              </RoundedBox>
              <mesh position={[0, isSel ? 0.156 : 0.126, 0.34]}>
                <boxGeometry args={[wavePoints.stepW * 0.65, 0.022, 0.1]} />
                <meshStandardMaterial
                  color={s.bit === '1' ? SIGNAL_COLORS.data : SIGNAL_COLORS.addr}
                  emissive={isSel ? (s.bit === '1' ? SIGNAL_COLORS.data : SIGNAL_COLORS.addr) : '#000000'}
                  emissiveIntensity={isSel ? 0.8 : 0}
                />
              </mesh>
              <Text position={[0, isSel ? 0.16 : 0.13, -0.04]} rotation={[-Math.PI / 2, 0, 0]} fontSize={0.28} color="#0f172a">
                {s.bit}
              </Text>
            </group>
          </group>
        );
      })}

      {/* 3D Live Square Wave Signal Beam */}
      <SignalPulse points={wavePoints.pts} color={waveColor} speed={0.45} count={3} tubeRadius={0.052} radius={0.1} />

      <LabelBadge
        position={[0, 3.25, -0.5]}
        text={encTitle}
        subText={`信道瓶颈: ${cap.bottleneck === 'nyquist' ? '奈奎斯特' : '香农'} ${(cap.effectiveLimitBps / 1000).toFixed(1)} kb/s`}
        color={SIGNAL_COLORS.data}
        alwaysShow
      />
    </group>
  );
};
