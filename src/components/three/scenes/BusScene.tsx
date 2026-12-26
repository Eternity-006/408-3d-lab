import React from 'react';
import { useAppStore } from '../../../store/useAppStore';
import { SIGNAL_COLORS } from '../../../types/course';
import {
  ICChip,
  LabelBadge,
  LedIndicator,
  PCBBoard,
  SignalPulse,
} from '../shared/HardwarePrimitives';

export const BusScene: React.FC = () => {
  const bus = useAppStore((s) => s.busState);

  const reqIndices = bus.requests.map((on, i) => (on ? i : -1)).filter((i) => i >= 0);

  let winner = -1;
  if (reqIndices.length > 0) {
    if (bus.arbMode === 'chain') {
      winner = reqIndices[0];
    } else {
      winner = reqIndices[bus.step % reqIndices.length];
    }
  }

  const devX = [-2.2, 0.1, 2.4, 4.7];

  return (
    <group>
      <PCBBoard size={[13.2, 0.24, 7.2]} position={[0, -0.12, 0]} />

      <ICChip
        position={[-4.8, 0.24, -1.55]}
        size={[2.15, 0.42, 1.9]}
        code="ARB"
        accent={SIGNAL_COLORS.ctrl}
        label="总线判优器"
        subLabel={bus.arbMode === 'chain' ? '链式查询' : bus.arbMode === 'counter' ? '计数器查询' : '独立请求'}
        highlighted
        metallicCap
      />

      {/* 3 Parallel System Bus Channels */}
      <SignalPulse points={[[-5.6, 0.12, 0.65], [5.8, 0.12, 0.65]]} color={SIGNAL_COLORS.addr} speed={bus.burst ? 0.9 : 0.45} count={bus.burst ? 2 : 3} tubeRadius={0.036} />
      <SignalPulse points={[[-5.6, 0.12, 1.05], [5.8, 0.12, 1.05]]} color={SIGNAL_COLORS.data} speed={bus.burst ? 1.15 : 0.5} count={bus.burst ? 5 : 2} reverse tubeRadius={0.04} />
      <SignalPulse points={[[-5.6, 0.12, 1.45], [5.8, 0.12, 1.45]]} color={SIGNAL_COLORS.ctrl} speed={bus.timingMode === 'sync' ? 0.75 : 0.45} count={3} tubeRadius={0.03} />
      <LabelBadge
        position={[-4.7, 0.62, 1.95]}
        text={`${bus.busWidthBits}位 · ${bus.timingMode === 'sync' ? '同步' : '异步'}`}
        subText={bus.burst ? '突发 Burst' : '单次传输'}
        color={SIGNAL_COLORS.data}
        compact
        pinHeight={0.32}
      />

      {devX.map((x, idx) => {
        const req = bus.requests[idx];
        const granted = idx === winner;
        return (
          <group key={idx} position={[x, 0, -1.55]}>
            <ICChip
              position={[0, 0.22, 0]}
              size={[1.6, 0.36, 1.55]}
              code={`DEV${idx}`}
              accent={granted ? SIGNAL_COLORS.data : req ? SIGNAL_COLORS.alert : SIGNAL_COLORS.addr}
              label={`D${idx}`}
              subLabel={granted ? '已授权' : req ? 'REQ' : '空闲'}
              highlighted={granted}
            />
            <LedIndicator position={[0.52, 0.46, -0.52]} active={req || granted} color={granted ? SIGNAL_COLORS.data : SIGNAL_COLORS.alert} radius={0.08} />
            <SignalPulse points={[[0, 0.16, 0.8], [0, 0.12, 2.6]]} color={granted ? SIGNAL_COLORS.data : '#64748b'} active={granted} speed={1.0} count={2} tubeRadius={0.032} />
          </group>
        );
      })}

      {bus.arbMode === 'chain' && (
        <group>
          <SignalPulse points={[[-3.7, 0.45, -1.55], [devX[0], 0.45, -1.55], [devX[1], 0.45, -1.55], [devX[2], 0.45, -1.55], [devX[3], 0.45, -1.55]]} color={SIGNAL_COLORS.ctrl} speed={0.55} count={2} tubeRadius={0.03} />
          <LabelBadge position={[0.8, 1.8, -2.5]} text="BG 授权信号串行链式传递" subText="D0 优先级最高；节点故障影响后续" color={SIGNAL_COLORS.ctrl} alwaysShow />
        </group>
      )}

      {bus.arbMode === 'counter' && (
        <group>
          {devX.map((x, i) => (
            <SignalPulse
              key={i}
              points={[[-3.7, 0.5, -2.0], [(x - 3.7) / 2, 1.45, -2.1], [x, 0.5, -2.0]]}
              color={i === winner ? SIGNAL_COLORS.data : SIGNAL_COLORS.addr}
              curved
              active
              speed={i === winner ? 0.9 : 0.45}
              count={1}
              tubeRadius={i === winner ? 0.032 : 0.016}
            />
          ))}
          <LabelBadge position={[0.8, 2.05, -2.5]} text="计数器广播设备地址" subText={`命中授权: ${winner >= 0 ? `D${winner}` : '无'}`} color={SIGNAL_COLORS.addr} alwaysShow />
        </group>
      )}

      {bus.arbMode === 'independent' && (
        <group>
          {devX.map((x, i) => (
            <React.Fragment key={i}>
              <SignalPulse
                points={[[x, 0.45, -2.1], [(x - 3.7) / 2, 1.55 + i * 0.18, -2.2], [-3.7, 0.45, -2.1]]}
                color={bus.requests[i] ? SIGNAL_COLORS.alert : '#64748b'}
                curved
                active={bus.requests[i]}
                speed={0.95}
                count={1}
                tubeRadius={0.025}
              />
              <SignalPulse
                points={[[-3.7, 0.45, -0.95], [(x - 3.7) / 2, 1.05 + i * 0.14, -0.65], [x, 0.45, -0.95]]}
                color={i === winner ? SIGNAL_COLORS.data : '#64748b'}
                curved
                active={i === winner}
                speed={1.1}
                count={2}
                tubeRadius={0.036}
              />
            </React.Fragment>
          ))}
          <LabelBadge position={[0.8, 2.35, -2.5]} text="独立请求：各设备独占 BRi / BGi 线对" subText="响应最快 · 2n 根控制线" color={SIGNAL_COLORS.data} alwaysShow />
        </group>
      )}
    </group>
  );
};
