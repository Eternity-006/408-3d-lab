import React from 'react';
import { RoundedBox } from '@react-three/drei';
import { useAppStore } from '../../../store/useAppStore';
import { calcBufferTime } from '../../../utils/osSim';
import { SIGNAL_COLORS } from '../../../types/course';
import { HDDAssembly, LabelBadge, SignalPulse } from '../shared/HardwarePrimitives';
import { HostTower3D, StudioBasePlate } from '../shared/NetworkPrimitives';
import { DataNode3D } from '../shared/DsPrimitives';

const BufferView: React.FC = () => {
  const { bufT, bufM, bufC, bufBlocks } = useAppStore((s) => s.osIoBootState);
  const res = calcBufferTime(bufT, bufM, bufC, bufBlocks);

  return (
    <group>
      <StudioBasePlate size={[14.6, 0.22, 6.8]} title="OS06  //  SINGLE vs DOUBLE I/O BUFFERING PIPELINE" />

      <HDDAssembly position={[-5.1, 0, 0]} scale={0.95} label="磁盘 DMA (T)" subLabel={`T = ${bufT}`} />

      {/* Dual Translucent Glass Buffer Tanks */}
      <group position={[-0.9, 0.65, -1.05]}>
        <RoundedBox args={[2.1, 0.95, 1.3]} radius={0.08} smoothness={2}>
          <meshPhysicalMaterial color="#dbeafe" transparent opacity={0.62} roughness={0.14} />
        </RoundedBox>
        <LabelBadge position={[0, 0.85, 0]} text="缓冲区 Buf1" subText="交替充放" color={SIGNAL_COLORS.addr} compact alwaysShow />
      </group>
      <group position={[-0.9, 0.65, 1.05]}>
        <RoundedBox args={[2.1, 0.95, 1.3]} radius={0.08} smoothness={2}>
          <meshPhysicalMaterial color="#d1fae5" transparent opacity={0.62} roughness={0.14} />
        </RoundedBox>
        <LabelBadge position={[0, 0.85, 0]} text="缓冲区 Buf2" subText="双缓冲并行" color={SIGNAL_COLORS.data} compact alwaysShow />
      </group>

      <DataNode3D position={[2.5, 0.55, 0]} value="USER" subText={`M=${bufM}`} accent={SIGNAL_COLORS.ctrl} kind="box" scale={1.3} highlighted />
      <HostTower3D position={[5.3, 0, 0]} kind="server" code="CPU" label="CPU 计算 (C)" subLabel={`C = ${bufC}`} accent={SIGNAL_COLORS.cache} highlighted />

      <SignalPulse points={[[-4.0, 0.65, -0.3], [-2.0, 0.65, -1.05]]} color={SIGNAL_COLORS.addr} speed={0.9} count={2} />
      <SignalPulse points={[[-4.0, 0.65, 0.3], [-2.0, 0.65, 1.05]]} color={SIGNAL_COLORS.data} speed={0.9} count={2} />
      <SignalPulse points={[[0.2, 0.65, -1.05], [1.7, 0.65, 0]]} color={SIGNAL_COLORS.ctrl} speed={0.9} count={2} />
      <SignalPulse points={[[0.2, 0.65, 1.05], [1.7, 0.65, 0]]} color={SIGNAL_COLORS.ctrl} speed={0.9} count={2} />
      <SignalPulse points={[[3.3, 0.55, 0], [4.5, 0.55, 0]]} color={SIGNAL_COLORS.cache} speed={0.95} count={2} />

      <LabelBadge
        position={[0, 2.75, -1.5]}
        text={`单缓冲 ${res.singlePerBlock}/块 · 双缓冲 ${res.doublePerBlock}/块`}
        subText={`双缓冲提速 ${res.speedup.toFixed(2)}×（max(T, C+M)）`}
        color={SIGNAL_COLORS.data}
        alwaysShow
      />
    </group>
  );
};

const SpoolingView: React.FC = () => {
  const { spoolStep } = useAppStore((s) => s.osIoBootState);
  const stages = [
    { x: -5.0, code: 'USER', label: '用户进程', sub: 'Ring 3 用户态', accent: SIGNAL_COLORS.addr },
    { x: -2.0, code: 'TRAP', label: '系统调用闸', sub: '切内核态 Ring 0', accent: SIGNAL_COLORS.alert },
    { x: 1.0, code: 'WELL', label: '磁盘输出井', sub: '异步排队缓存', accent: SIGNAL_COLORS.cache },
    { x: 4.5, code: 'PRINT', label: '物理打印机', sub: '独占变共享虚拟化', accent: SIGNAL_COLORS.data },
  ];

  return (
    <group>
      <StudioBasePlate size={[14.6, 0.22, 6.8]} title="OS06  //  SPOOLING VIRTUAL PRINTER & SYSCALL TRAP" />
      {stages.map((st, i) => (
        <group key={st.code}>
          <DataNode3D
            position={[st.x, 0.6, 0]}
            value={st.code}
            accent={st.accent}
            kind="box"
            scale={1.32}
            highlighted={spoolStep >= i}
          />
          <LabelBadge position={[st.x, 1.5, 0]} text={st.label} subText={st.sub} color={st.accent} compact alwaysShow />
          {i < stages.length - 1 && (
            <SignalPulse points={[[st.x + 0.78, 0.6, 0], [stages[i + 1].x - 0.78, 0.6, 0]]} color={st.accent} active={spoolStep >= i} speed={0.9} count={2} />
          )}
        </group>
      ))}
      <LabelBadge
        position={[0, 2.75, -1.5]}
        text="SPOOLing 假脱机：输入/输出井位于磁盘上"
        subText="用户态发 TRAP 请求 → 写入输出井即刻返回并发运行"
        color={SIGNAL_COLORS.cache}
        alwaysShow
      />
    </group>
  );
};

export const Os6IoBootScene: React.FC = () => {
  const mode = useAppStore((s) => s.osIoBootState.mode);
  return mode === 'spooling' ? <SpoolingView /> : <BufferView />;
};
