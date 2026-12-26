import React, { useMemo } from 'react';
import { useAppStore } from '../../../store/useAppStore';
import {
  SOURCE_COLORS,
  SOURCE_NAMES,
  simulateNestedInterrupts,
} from '../../../utils/interruptSim';
import { SIGNAL_COLORS } from '../../../types/course';
import {
  DIMMModule,
  HDDAssembly,
  HardwareBeacon,
  ICChip,
  LabelBadge,
  PCBBoard,
  SignalPulse,
} from '../shared/HardwarePrimitives';

export const IoScene: React.FC = () => {
  const io = useAppStore((s) => s.ioState);
  const isPlaying = useAppStore((s) => s.isPlaying);

  const intSim = useMemo(
    () => simulateNestedInterrupts(io.interruptEvents, io.maskMatrix),
    [io.interruptEvents, io.maskMatrix],
  );
  const curTick = intSim.ticks[Math.min(io.simTick, intSim.ticks.length - 1)];
  const activeSource = curTick?.active;

  const dmaSubtitle =
    io.dmaMode === 'cycle_steal'
      ? '周期挪用（偶借 1 存取周期）'
      : io.dmaMode === 'halt'
        ? '停止 CPU 访存（独占总线）'
        : '交替访存（分时复用周期）';

  return (
    <group>
      <PCBBoard size={[13.8, 0.24, 8.0]} position={[0, -0.12, 0]} />

      <ICChip
        position={[-4.35, 0.24, -1.4]}
        size={[2.75, 0.42, 2.15]}
        code="CPU"
        accent={
          io.mode === 'polling'
            ? SIGNAL_COLORS.alert
            : io.mode === 'dma' && io.dmaMode === 'halt'
              ? '#64748b'
              : activeSource !== null && io.mode === 'interrupt'
                ? SOURCE_COLORS[activeSource]
                : SIGNAL_COLORS.ctrl
        }
        label="CPU 主机"
        subLabel={
          io.mode === 'polling'
            ? '忙等轮询中'
            : io.mode === 'dma'
              ? io.dmaMode === 'halt'
                ? '暂停访存'
                : io.dmaMode === 'interleave'
                  ? '交替访存'
                  : '正常运行'
              : activeSource !== null
                ? `服务 ${SOURCE_NAMES[activeSource]}`
                : '主程序'
        }
        highlighted={!(io.mode === 'dma' && io.dmaMode === 'halt')}
        metallicCap
      />

      <group position={[0.45, 0, -1.65]}>
        <DIMMModule position={[0, 0, -0.35]} highlighted={io.mode === 'dma'} isPlaying={isPlaying} phaseOffset={0} />
        <DIMMModule position={[0, 0, 0.35]} highlighted={io.mode === 'dma'} isPlaying={isPlaying} phaseOffset={0.8} />
        <LabelBadge position={[0, 1.85, -0.55]} text="主存 DRAM" subText={io.mode === 'dma' ? 'DMA 直写' : undefined} color={SIGNAL_COLORS.data} pinHeight={0.4} />
      </group>

      {/* PIC Interrupt Controller + 4 Precision Glass-Dome Beacons */}
      <group position={[-3.45, 0, 1.85]}>
        <ICChip position={[0, 0.2, 0]} size={[2.45, 0.36, 1.45]} code="PIC" accent={SIGNAL_COLORS.alert} label="中断 PIC" highlighted={io.mode === 'interrupt'} />
        {SOURCE_NAMES.map((name, i) => (
          <HardwareBeacon
            key={name}
            position={[-0.92 + i * 0.62, 0.08, 1.18]}
            active={io.mode === 'interrupt' && activeSource === i}
            color={SOURCE_COLORS[i]}
            label={name}
            scale={0.76}
          />
        ))}
      </group>

      {/* DMA Controller */}
      <ICChip position={[0.45, 0.2, 1.85]} size={[2.35, 0.36, 1.45]} code="DMA" accent={SIGNAL_COLORS.cache} label="DMA 控制器" highlighted={io.mode === 'dma'} metallicCap />

      {/* Satin-Silver Seeking HDD + Molded Flat Cable */}
      <mesh position={[2.4, 0.08, 1.05]} rotation={[0, 0.4, 0]}>
        <boxGeometry args={[1.6, 0.04, 0.35]} />
        <meshStandardMaterial color="#1f252e" roughness={0.6} />
      </mesh>
      <HDDAssembly position={[4.45, 0, 0.25]} scale={1.06} spinSpeed={io.mode === 'dma' ? 4.2 : 2.2} label="磁盘 I/O" subLabel={io.mode === 'dma' ? '块传输' : '7200 RPM'} />

      {io.mode === 'polling' && (
        <group>
          <SignalPulse points={[[-2.9, 0.45, -0.8], [0.4, 1.45, 0.0], [3.0, 0.45, 0.2]]} color={SIGNAL_COLORS.alert} curved speed={1.35} count={4} tubeRadius={0.04} />
          <SignalPulse points={[[3.0, 0.38, 0.5], [0.4, 0.72, 0.5], [-2.9, 0.38, -0.4]]} color={SIGNAL_COLORS.addr} curved speed={1.1} count={2} tubeRadius={0.028} />
          <LabelBadge position={[0.35, 3.1, -0.2]} text="程序查询：CPU 反复询问“准备好了吗？”" subText="串行忙等" color={SIGNAL_COLORS.alert} alwaysShow />
        </group>
      )}

      {io.mode === 'interrupt' && (
        <group>
          <SignalPulse points={[[3.1, 0.32, 1.2], [-2.2, 0.32, 1.85]]} color={SIGNAL_COLORS.alert} speed={0.85} count={2} tubeRadius={0.036} />
          <SignalPulse points={[[-3.45, 0.42, 1.05], [-3.95, 0.42, -0.3]]} color={activeSource !== null ? SOURCE_COLORS[activeSource] : SIGNAL_COLORS.alert} speed={0.95} count={2} tubeRadius={0.04} />
          <LabelBadge position={[0.35, 3.1, -0.2]} text={curTick?.eventNote ?? '中断驱动模式'} subText={`序列: ${intSim.executionOrder.join('→')}`} color={activeSource !== null ? SOURCE_COLORS[activeSource] : SIGNAL_COLORS.ctrl} alwaysShow />
        </group>
      )}

      {io.mode === 'dma' && (
        <group>
          <SignalPulse points={[[3.1, 0.35, 0.9], [1.7, 0.35, 1.85]]} color={SIGNAL_COLORS.data} speed={io.dmaMode === 'halt' ? 1.85 : 1.3} count={io.dmaMode === 'halt' ? 5 : 4} tubeRadius={0.048} />
          <SignalPulse points={[[0.45, 0.38, 1.05], [0.45, 0.38, -0.8]]} color={SIGNAL_COLORS.data} speed={io.dmaMode === 'halt' ? 1.95 : 1.45} count={io.dmaMode === 'halt' ? 6 : 5} tubeRadius={0.052} />
          {io.dmaMode === 'interleave' && (
            <SignalPulse points={[[-2.9, 0.38, -1.65], [-0.95, 0.38, -1.65]]} color={SIGNAL_COLORS.addr} speed={1.35} count={3} tubeRadius={0.038} />
          )}
          <SignalPulse points={[[-0.75, 0.38, 1.85], [-2.9, 0.38, -0.4]]} color={SIGNAL_COLORS.ctrl} active={io.dmaMode !== 'interleave'} speed={0.45} count={1} tubeRadius={0.025} />
          <LabelBadge position={[0.6, 3.1, -0.2]} text={`DMA：${dmaSubtitle}`} subText="绕过 CPU 搬运数据" color={SIGNAL_COLORS.data} alwaysShow />
        </group>
      )}
    </group>
  );
};
