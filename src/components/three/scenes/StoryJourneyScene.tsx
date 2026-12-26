import React, { useEffect } from 'react';
import { Text } from '@react-three/drei';
import { useAppStore } from '../../../store/useAppStore';
import { STORY_STEPS } from '../../../data/storySteps';
import { SIGNAL_COLORS } from '../../../types/course';
import {
  CPUSocketAssembly,
  DIMMModule,
  HDDAssembly,
  ICChip,
  LabelBadge,
  PCBBoard,
  SignalPulse,
} from '../shared/HardwarePrimitives';

export const StoryJourneyScene: React.FC = () => {
  const { stepIndex, autoPlay } = useAppStore((s) => s.storyState);
  const updateStory = useAppStore((s) => s.updateStory);
  const setCamera = useAppStore((s) => s.setCamera);
  const isPlaying = useAppStore((s) => s.isPlaying);

  const step = STORY_STEPS[Math.min(stepIndex, STORY_STEPS.length - 1)];

  useEffect(() => {
    setCamera(step.cameraPos, step.cameraTarget);
  }, [stepIndex, step.cameraPos, step.cameraTarget, setCamera]);

  useEffect(() => {
    if (!autoPlay) return;
    const id = window.setInterval(() => {
      updateStory({ stepIndex: (useAppStore.getState().storyState.stepIndex + 1) % STORY_STEPS.length });
    }, 4800);
    return () => window.clearInterval(id);
  }, [autoPlay, updateStory]);

  const hl = (node: string) => step.highlightNodes.includes(node);
  const pathOn = (p: string) => step.activePaths.includes(p);

  return (
    <group>
      <PCBBoard size={[14.4, 0.24, 9.6]} position={[0, -0.12, 0]} showVrm />

      <CPUSocketAssembly
        position={[-3.35, 0, -1.25]}
        exploded={false}
        highlighted={hl('cpu')}
        isPlaying={isPlaying}
        label="CPU"
        subLabel={stepIndex === 4 || stepIndex === 5 ? '5级流水线' : stepIndex === 6 ? 'ALU运算' : '核心'}
      />

      <group position={[0.95, 0, -1.6]}>
        <ICChip
          position={[0, 0.2, 0]}
          size={[2.1, 0.38, 2.55]}
          code="CACHE"
          accent={SIGNAL_COLORS.cache}
          label="Cache"
          subLabel={stepIndex === 7 ? 'Dirty=1' : 'SRAM'}
          highlighted={hl('cache')}
          metallicCap
        />
        <ICChip
          position={[0, 0.16, 1.95]}
          size={[1.55, 0.3, 0.78]}
          code="TLB"
          accent={SIGNAL_COLORS.cache}
          highlighted={stepIndex === 1}
          showPins={false}
        />
      </group>

      <group position={[4.45, 0, -1.45]}>
        {[-1.05, -0.35, 0.35, 1.05].map((z, idx) => (
          <DIMMModule key={idx} position={[0, 0, z]} highlighted={hl('ram')} isPlaying={isPlaying} phaseOffset={idx * 0.6} />
        ))}
        <LabelBadge position={[0, 1.82, 0]} text="主存 DRAM" color={SIGNAL_COLORS.data} pinHeight={0.42} />
      </group>

      <group position={[1.45, 0, 2.75]}>
        <ICChip position={[-3.45, 0.17, 0]} size={[1.95, 0.32, 1.35]} code="PIC" accent={SIGNAL_COLORS.alert} highlighted={stepIndex === 8} />
        <ICChip position={[-0.35, 0.17, 0]} size={[2.05, 0.32, 1.35]} code="DMA" accent={SIGNAL_COLORS.cache} label="DMA" highlighted={hl('dma')} metallicCap />
        <mesh position={[1.45, 0.08, 0]}>
          <boxGeometry args={[1.55, 0.04, 0.38]} />
          <meshStandardMaterial color="#1f252e" roughness={0.6} />
        </mesh>
        <HDDAssembly position={[3.45, 0, 0]} scale={0.94} active={hl('disk') || isPlaying} label="磁盘 I/O" />
      </group>

      {/* Active Narrative Signal Flows */}
      <SignalPulse points={[[4.45, 0.12, 1.22], [-5.5, 0.12, 1.22]]} color={SIGNAL_COLORS.addr} active={pathOn('ram_to_cpu_addr') || hl('bus')} speed={0.8} count={3} tubeRadius={0.032} />
      <SignalPulse points={[[4.45, 0.12, 1.48], [-5.5, 0.12, 1.48]]} color={SIGNAL_COLORS.data} active={pathOn('ram_to_cpu_data')} speed={0.95} count={4} tubeRadius={0.036} />
      <SignalPulse points={[[-5.5, 0.12, 1.74], [4.45, 0.12, 1.74]]} color={SIGNAL_COLORS.ctrl} active={pathOn('cpu_to_ram_ctrl')} speed={0.75} count={3} tubeRadius={0.03} />

      <SignalPulse points={[[-1.25, 0.28, -1.6], [-0.12, 0.28, -1.6]]} color={SIGNAL_COLORS.cache} active={pathOn('cpu_to_cache')} speed={1.1} count={3} tubeRadius={0.036} />
      <SignalPulse points={[[2.0, 0.28, -1.6], [2.95, 0.28, -1.6]]} color={SIGNAL_COLORS.data} active={pathOn('cache_to_ram')} speed={0.95} count={3} tubeRadius={0.036} />
      <SignalPulse points={[[-4.2, 0.55, -1.8], [-2.4, 1.15, -1.2], [-2.4, 0.55, -0.4]]} color={stepIndex === 5 ? SIGNAL_COLORS.alert : SIGNAL_COLORS.data} active={pathOn('cpu_internal')} curved speed={1.0} count={3} tubeRadius={0.034} />
      <SignalPulse points={[[4.45, 0.28, 0.25], [4.45, 0.28, 2.05], [1.1, 0.28, 2.75]]} color={SIGNAL_COLORS.data} active={pathOn('ram_to_dma')} speed={1.0} count={3} tubeRadius={0.036} />
      <SignalPulse points={[[2.15, 0.28, 2.75], [3.65, 0.28, 2.75]]} color={SIGNAL_COLORS.data} active={pathOn('dma_to_disk')} speed={1.2} count={3} tubeRadius={0.038} />
      <SignalPulse points={[[3.65, 0.6, 2.75], [-2.0, 1.15, 2.75], [-3.35, 0.65, -0.2]]} color={SIGNAL_COLORS.alert} active={pathOn('disk_irq_cpu')} curved speed={0.9} count={2} tubeRadius={0.032} />

      <LabelBadge
        position={[0.6, 3.2, -1.0]}
        text={`STEP ${step.index + 1}/9 · ${step.title}`}
        subText={step.subtitle}
        color={SIGNAL_COLORS.ctrl}
        alwaysShow
      />
      <Text position={[-6.1, 0.01, 4.18]} rotation={[-Math.PI / 2, 0, 0]} fontSize={0.28} color="#9ec7b6" anchorX="left">
        a[i] = b[i] + c  //  FULL 408 JOURNEY
      </Text>
    </group>
  );
};
