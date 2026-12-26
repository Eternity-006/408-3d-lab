import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { RoundedBox, Text } from '@react-three/drei';
import * as THREE from 'three';
import { useAppStore } from '../../../store/useAppStore';
import { simulateCache } from '../../../utils/cacheSim';
import { SIGNAL_COLORS } from '../../../types/course';
import {
  ICChip,
  LabelBadge,
  LedIndicator,
  PCBBoard,
  SignalPulse,
} from '../shared/HardwarePrimitives';

const CacheView: React.FC = () => {
  const m = useAppStore((s) => s.memoryState);
  const sim = useMemo(
    () =>
      simulateCache(
        {
          mapping: m.mapping,
          replacePolicy: m.replacePolicy,
          writePolicy: m.writePolicy,
          totalLines: m.totalLines,
          blockBytes: m.blockBytes,
          memAddrBits: m.memAddrBits,
        },
        m.traceInput,
      ),
    [m.mapping, m.replacePolicy, m.writePolicy, m.totalLines, m.blockBytes, m.memAddrBits, m.traceInput],
  );

  const stepIdx = Math.min(m.stepIndex, sim.steps.length - 1);
  const current = sim.steps[stepIdx];
  const { ways, numSets } = sim.breakdown;

  const displayedMemBlocks = useMemo(() => {
    const uniq: number[] = [];
    for (const st of sim.steps) {
      if (!uniq.includes(st.blockId)) uniq.push(st.blockId);
      if (uniq.length >= 8) break;
    }
    if (!uniq.includes(current.blockId)) uniq[uniq.length - 1] = current.blockId;
    while (uniq.length < 8) {
      const candidate = uniq.length;
      if (!uniq.includes(candidate)) uniq.push(candidate);
      else uniq.push(uniq.length + 10);
    }
    return uniq.sort((a, b) => a - b);
  }, [sim.steps, current.blockId]);

  const isNoWriteAlloc = !current.hit && current.isWrite && m.writePolicy === 'wt';

  return (
    <group>
      {/* Brushed Anodized Studio Desk Plate */}
      <RoundedBox args={[14.4, 0.24, 8.6]} position={[0, -0.12, 0]} radius={0.1} smoothness={3} receiveShadow castShadow>
        <meshStandardMaterial color="#dce3ec" metalness={0.5} roughness={0.38} />
      </RoundedBox>

      {/* Left: Address Splitter */}
      <group position={[-4.95, 0.22, 0]}>
        <LabelBadge position={[0, 1.35, -3.35]} text="物理地址切分" subText={`块 ${current.blockId}`} color={SIGNAL_COLORS.addr} compact />
        <ICChip position={[0, 0.16, -1.9]} size={[2.55, 0.32, 1.0]} accent={SIGNAL_COLORS.cache} code={`TAG:${sim.breakdown.tagBits}b`} label={`Tag=${current.tag}`} subLabel={current.tagBin} showPins={false} metallicCap />
        <ICChip position={[0, 0.16, 0.0]} size={[2.55, 0.32, 1.0]} accent={SIGNAL_COLORS.addr} code={`IDX:${sim.breakdown.indexBits}b`} label={`组=${current.index}`} subLabel={current.indexBin || '全相联'} showPins={false} metallicCap />
        <ICChip position={[0, 0.16, 1.9]} size={[2.55, 0.32, 1.0]} accent={SIGNAL_COLORS.data} code={`OFF:${sim.breakdown.offsetBits}b`} label={`偏移 ${sim.breakdown.offsetBits}b`} subLabel={`${m.blockBytes}B`} showPins={false} metallicCap />
      </group>

      {/* Center: Precision Anodized Cache Matrix */}
      <group position={[0.05, 0.14, 0]}>
        <RoundedBox args={[5.35, 0.14, 5.25]} position={[0, 0.02, 0]} radius={0.06} smoothness={2} receiveShadow>
          <meshStandardMaterial color="#1f2733" metalness={0.4} roughness={0.48} />
        </RoundedBox>
        <LabelBadge
          position={[0, 1.75, -2.95]}
          text={`Cache (${m.mapping === 'direct' ? '直接映射' : m.mapping === 'full' ? '全相联' : `${ways}路组相联`})`}
          subText={current.hit ? 'HIT 命中' : isNoWriteAlloc ? '非写分配绕过' : 'MISS 缺失'}
          color={current.hit ? SIGNAL_COLORS.data : SIGNAL_COLORS.alert}
        />
        {current.lines.map((line) => {
          const rowGap = Math.min(0.95, 4.6 / Math.max(1, numSets));
          const colGap = Math.min(1.88, 4.9 / Math.max(1, ways));
          const x = -(ways - 1) * colGap * 0.5 + line.wayIndex * colGap;
          const z = -(numSets - 1) * rowGap * 0.5 + line.setIndex * rowGap;
          const accentColor = line.justHit
            ? SIGNAL_COLORS.data
            : line.justEvicted
              ? SIGNAL_COLORS.alert
              : line.justAccessed
                ? SIGNAL_COLORS.ctrl
                : line.valid
                  ? SIGNAL_COLORS.cache
                  : '#64748b';

          return (
            <group key={`${line.setIndex}-${line.wayIndex}`} position={[x, line.justAccessed ? 0.3 : 0.16, z]}>
              <RoundedBox args={[colGap * 0.86, 0.28, rowGap * 0.76]} radius={0.04} smoothness={2} castShadow receiveShadow>
                <meshStandardMaterial
                  color={line.valid ? '#f8fafc' : '#334155'}
                  metalness={line.valid ? 0.18 : 0.4}
                  roughness={line.valid ? 0.3 : 0.55}
                />
              </RoundedBox>
              {/* Crisp top color strip */}
              <mesh position={[0, 0.145, rowGap * 0.28]}>
                <boxGeometry args={[colGap * 0.72, 0.02, 0.07]} />
                <meshStandardMaterial color={accentColor} emissive={line.justAccessed ? accentColor : '#000000'} emissiveIntensity={line.justAccessed ? 0.9 : 0} />
              </mesh>
              <Text position={[0, 0.22, 0.28]} rotation={[-0.28, 0, 0]} fontSize={Math.min(0.22, rowGap * 0.28)} color={line.valid ? '#0f172a' : '#64748b'} anchorX="center" anchorY="middle">
                {line.valid ? `B${line.blockId}` : 'EMPTY'}
              </Text>
              <LedIndicator position={[-colGap * 0.33, 0.18, -rowGap * 0.25]} active={line.valid} color="#059669" radius={0.05} />
              {m.writePolicy === 'wb' && (
                <LedIndicator position={[colGap * 0.33, 0.18, -rowGap * 0.25]} active={line.dirty} color="#e11d48" radius={0.05} />
              )}
            </group>
          );
        })}
      </group>

      {/* Right: Dynamic Main Memory DRAM Array */}
      <group position={[5.05, 0.14, 0]}>
        <RoundedBox args={[3.35, 0.14, 4.9]} position={[0, 0.02, 0]} radius={0.06} smoothness={2} receiveShadow>
          <meshStandardMaterial color="#173c2e" metalness={0.25} roughness={0.55} />
        </RoundedBox>
        <LabelBadge position={[0, 1.65, -2.75]} text="主存 DRAM 块" color={SIGNAL_COLORS.data} compact />
        {displayedMemBlocks.map((bid, i) => {
          const r = Math.floor(i / 2);
          const c = i % 2;
          const isCurrent = bid === current.blockId && !current.hit;
          return (
            <group key={`${bid}-${i}`} position={[-0.78 + c * 1.56, isCurrent ? 0.28 : 0.16, -1.65 + r * 1.1]}>
              <RoundedBox args={[1.3, 0.28, 0.86]} radius={0.04} smoothness={2} castShadow>
                <meshStandardMaterial color={isCurrent ? '#f8fafc' : '#252e3a'} metalness={0.3} roughness={0.42} />
              </RoundedBox>
              <mesh position={[0, 0.146, 0.3]}>
                <boxGeometry args={[1.05, 0.02, 0.07]} />
                <meshStandardMaterial color={isCurrent ? SIGNAL_COLORS.ctrl : SIGNAL_COLORS.data} />
              </mesh>
              <Text position={[0, 0.24, 0.28]} rotation={[-0.28, 0, 0]} fontSize={0.22} color={isCurrent ? '#0f172a' : '#0f172a'} anchorX="center" anchorY="middle">
                {`B${bid}`}
              </Text>
            </group>
          );
        })}
      </group>

      <SignalPulse points={[[-3.55, 0.32, 0], [-2.55, 0.32, 0]]} color={current.hit ? SIGNAL_COLORS.data : SIGNAL_COLORS.alert} speed={0.8} count={2} />
      <SignalPulse
        points={isNoWriteAlloc ? [[-3.55, 1.15, 0], [0.5, 2.2, -0.4], [3.5, 0.35, 0]] : [[3.45, 0.32, 0], [2.6, 0.32, 0]]}
        color={isNoWriteAlloc ? SIGNAL_COLORS.addr : current.writeBackOccurred ? SIGNAL_COLORS.alert : SIGNAL_COLORS.ctrl}
        active={!current.hit || current.writeBackOccurred}
        curved={isNoWriteAlloc}
        speed={0.78}
        count={2}
      />
    </group>
  );
};

const TlbPipelineView: React.FC = () => {
  const { tlbHit, pageHit, cacheHit, tlbStage } = useAppStore((s) => s.memoryState);

  const stages = [
    { x: -4.8, code: 'VA', label: '虚拟地址', sub: 'VPN|Offset', color: SIGNAL_COLORS.addr, active: tlbStage >= 0 },
    { x: -2.4, code: 'TLB', label: '快表 TLB', sub: tlbHit ? 'HIT' : 'MISS', color: tlbHit ? SIGNAL_COLORS.data : SIGNAL_COLORS.alert, active: tlbStage >= 1 },
    { x: 0, code: 'PT', label: '主存页表', sub: tlbHit ? '跳过' : pageHit ? 'PFN' : '缺页!', color: tlbHit ? '#64748b' : pageHit ? SIGNAL_COLORS.cache : SIGNAL_COLORS.alert, active: tlbStage >= 2 && !tlbHit },
    { x: 2.4, code: 'CACHE', label: 'Cache', sub: !tlbHit && !pageHit ? '阻塞' : cacheHit ? 'HIT' : 'MISS', color: !tlbHit && !pageHit ? '#64748b' : cacheHit ? SIGNAL_COLORS.data : SIGNAL_COLORS.alert, active: tlbStage >= 3 && (tlbHit || pageHit) },
    { x: 4.8, code: !tlbHit && !pageHit ? 'DISK' : 'DRAM', label: !tlbHit && !pageHit ? '磁盘调页' : '主存', sub: !tlbHit && !pageHit ? 'OS缺页' : cacheHit ? '无需访存' : '调块', color: !tlbHit && !pageHit ? SIGNAL_COLORS.alert : cacheHit ? '#64748b' : SIGNAL_COLORS.ctrl, active: tlbStage >= 4 },
  ];

  return (
    <group>
      <PCBBoard size={[13.6, 0.24, 6.4]} position={[0, -0.12, 0]} />
      {stages.map((st, idx) => (
        <group key={st.code}>
          <ICChip
            position={[st.x, st.active ? 0.34 : 0.2, 0]}
            size={[1.82, 0.38, 2.05]}
            code={st.code}
            accent={st.color}
            label={st.label}
            subLabel={st.sub}
            highlighted={st.active && tlbStage === idx}
            metallicCap={idx % 2 === 1}
          />
          {idx < stages.length - 1 && (
            <SignalPulse
              points={[[st.x + 0.92, 0.28, 0], [stages[idx + 1].x - 0.92, 0.28, 0]]}
              color={st.active ? st.color : '#64748b'}
              active={st.active}
              speed={0.85}
              count={2}
            />
          )}
        </group>
      ))}
      {tlbHit && (
        <SignalPulse points={[[-2.4, 0.65, -0.5], [0, 1.85, -0.8], [2.4, 0.65, -0.5]]} color={SIGNAL_COLORS.data} curved speed={0.8} count={2} tubeRadius={0.036} />
      )}
    </group>
  );
};

const InterleaveView: React.FC = () => {
  const { interleaveMode, interleaveStep } = useAppStore((s) => s.memoryState);
  const isPlaying = useAppStore((s) => s.isPlaying);
  const pulseRefs = useRef<(THREE.Mesh | null)[]>([]);

  useFrame((state) => {
    if (!isPlaying) return;
    const t = state.clock.elapsedTime;
    pulseRefs.current.forEach((m, i) => {
      if (!m) return;
      const wave = interleaveMode === 'low' ? Math.sin(t * 4 - i * 1.1) > 0.2 : Math.floor(t * 1.2) % 4 === i;
      m.position.y = THREE.MathUtils.lerp(m.position.y, wave ? 0.72 : 0.38, 0.2);
    });
  });

  return (
    <group>
      <PCBBoard size={[11.8, 0.24, 6.8]} position={[0, -0.12, 0]} />
      <LabelBadge
        position={[0, 2.25, -1.6]}
        text={interleaveMode === 'low' ? '低位交叉（多体并行流水）' : '高位交叉（顺序排队阻塞）'}
        subText={interleaveMode === 'low' ? 'T + (n-1)×r' : 'n × T'}
        color={interleaveMode === 'low' ? SIGNAL_COLORS.data : SIGNAL_COLORS.alert}
        alwaysShow
      />
      {[0, 1, 2, 3].map((bank) => {
        const x = -3.45 + bank * 2.3;
        const isCurrent = interleaveMode === 'low' ? bank <= interleaveStep % 4 : Math.floor(interleaveStep / 2) % 4 === bank;
        return (
          <group key={bank} position={[x, 0, -0.35]}>
            <mesh ref={(el) => (pulseRefs.current[bank] = el)} position={[0, 0.38, 0]} castShadow>
              <boxGeometry args={[1.6, 0.85, 2.45]} />
              <meshStandardMaterial color={isCurrent ? '#f8fafc' : '#26303d'} metalness={0.38} roughness={0.34} />
            </mesh>
            <LabelBadge
              position={[0, 1.4, 0]}
              text={`体 M${bank}`}
              subText={interleaveMode === 'low' ? `${bank}, ${bank + 4}, ${bank + 8}` : `${bank * 4}..${bank * 4 + 3}`}
              color={interleaveMode === 'low' ? SIGNAL_COLORS.data : SIGNAL_COLORS.ctrl}
              compact
              pinHeight={0.35}
            />
          </group>
        );
      })}
      <SignalPulse points={[[-4.4, 0.18, 2.05], [4.4, 0.18, 2.05]]} color={SIGNAL_COLORS.data} speed={interleaveMode === 'low' ? 1.1 : 0.3} count={interleaveMode === 'low' ? 4 : 1} tubeRadius={0.036} />
    </group>
  );
};

export const MemoryScene: React.FC = () => {
  const mode = useAppStore((s) => s.memoryState.mode);
  if (mode === 'tlb') return <TlbPipelineView />;
  if (mode === 'interleave') return <InterleaveView />;
  return <CacheView />;
};
