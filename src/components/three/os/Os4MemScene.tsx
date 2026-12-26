import React, { useMemo } from 'react';
import { RoundedBox, Text } from '@react-three/drei';
import { useAppStore } from '../../../store/useAppStore';
import { DEFAULT_PARTITIONS, simulatePageReplace, simulatePartitionAlloc } from '../../../utils/osSim';
import { SIGNAL_COLORS } from '../../../types/course';
import { LabelBadge, LedIndicator } from '../shared/HardwarePrimitives';
import { StudioBasePlate } from '../shared/NetworkPrimitives';
import { DataNode3D, PointerBeacon3D } from '../shared/DsPrimitives';

const PagingView: React.FC = () => {
  const { pageAlgo, frameCount, refInput, pageStep } = useAppStore((s) => s.osMemState);
  const refs = useMemo(
    () => refInput.split(/[,，\s]+/).map(Number).filter((x) => Number.isFinite(x)).slice(0, 16),
    [refInput],
  );
  const sim = useMemo(() => simulatePageReplace(pageAlgo, refs, frameCount), [pageAlgo, refs, frameCount]);
  const cur = sim.steps[Math.min(pageStep, sim.steps.length - 1)];

  const gap = Math.min(0.95, 11.4 / Math.max(1, sim.refs.length));
  const startX = -((sim.refs.length - 1) * gap) / 2;

  return (
    <group>
      <StudioBasePlate size={[14.6, 0.22, 7.2]} title={`OS04  //  ${pageAlgo.toUpperCase()} PAGE REPLACEMENT (${frameCount} FRAMES)`} />

      {/* Top Reference String Tape */}
      {sim.refs.map((pg, i) => {
        const isCur = i === cur.idx;
        const x = startX + i * gap;
        return (
          <group key={i}>
            <DataNode3D
              position={[x, 0.34, -2.0]}
              value={`${pg}`}
              subText={`${i + 1}`}
              accent={isCur ? (cur.hit ? SIGNAL_COLORS.data : SIGNAL_COLORS.alert) : SIGNAL_COLORS.addr}
              kind="box"
              scale={0.78}
              highlighted={isCur}
            />
            {isCur && <PointerBeacon3D position={[x, 0.65, -2.0]} label={cur.hit ? 'HIT' : 'FAULT'} color={cur.hit ? SIGNAL_COLORS.data : SIGNAL_COLORS.alert} />}
          </group>
        );
      })}

      {/* Center Physical Memory Frame Bank */}
      <group position={[pageAlgo === 'clock' ? -2.2 : 0, 0, 0.9]}>
        <RoundedBox args={[frameCount * 1.9 + 0.6, 0.16, 1.9]} position={[0, 0.08, 0]} radius={0.05} smoothness={2}>
          <meshStandardMaterial color="#cbd5e1" metalness={0.72} roughness={0.3} />
        </RoundedBox>
        {cur.frames.map((pg, fIdx) => {
          const fx = -((frameCount - 1) * 1.9) / 2 + fIdx * 1.9;
          const isHand = pageAlgo === 'clock' && cur.clockHand === fIdx;
          const isNew = pg === cur.page && !cur.hit;
          return (
            <group key={fIdx} position={[fx, 0.52, 0]}>
              <DataNode3D
                position={[0, 0, 0]}
                value={pg === null ? '_' : `P${pg}`}
                subText={pageAlgo === 'clock' ? `u=${cur.useBits[fIdx]}` : `F#${fIdx}`}
                accent={isNew ? SIGNAL_COLORS.alert : isHand ? SIGNAL_COLORS.ctrl : pg === cur.page ? SIGNAL_COLORS.data : SIGNAL_COLORS.addr}
                kind="box"
                scale={1.32}
                highlighted={isNew || isHand || pg === cur.page}
                inspect={{
                  id: `frame-${fIdx}`,
                  title: `物理页框 #${fIdx}（当前装入：${pg === null ? '空' : `页面 ${pg}`}）`,
                  badge: pageAlgo === 'clock' ? `访问位 useBit = ${cur.useBits[fIdx]}` : `算法 ${pageAlgo.toUpperCase()}`,
                  accent: isNew ? SIGNAL_COLORS.alert : SIGNAL_COLORS.addr,
                  summary: isNew
                    ? `本次缺页换入页面 ${pg}${cur.evicted !== null ? `，淘汰了原页 ${cur.evicted}` : '（装入空页框）'}！`
                    : `当前驻留内存页框 #${fIdx} 中，避免再次访盘。`,
                  specs: [
                    `累计缺页：${sim.faults} / ${sim.refs.length}（缺页率 ${(sim.faultRate * 100).toFixed(1)}%）`,
                    '只有 FIFO 会发生 Belady 异常（3框9次 → 4框10次）！',
                  ],
                }}
              />
              {pageAlgo === 'clock' && (
                <LedIndicator position={[0, 0.48, 0.55]} active={cur.useBits[fIdx] === 1} color="#10b981" radius={0.07} />
              )}
            </group>
          );
        })}
        <LabelBadge position={[0, 1.55, 0]} text={`物理页框 Bank（共 ${frameCount} 框）`} color={SIGNAL_COLORS.addr} compact alwaysShow />
      </group>

      {/* Right 3D Circular Clock Dial when algo === 'clock' */}
      {pageAlgo === 'clock' && (
        <group position={[4.1, 0.4, 0.85]}>
          <mesh rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[1.35, 1.52, 36]} />
            <meshStandardMaterial color="#cbd5e1" metalness={0.75} roughness={0.28} />
          </mesh>
          {/* Rotating Clock Hand */}
          <mesh
            position={[0, 0.14, 0]}
            rotation={[0, -((cur.clockHand / frameCount) * Math.PI * 2), 0]}
          >
            <boxGeometry args={[0.08, 0.08, 1.25]} />
            <meshStandardMaterial color={SIGNAL_COLORS.ctrl} emissive={SIGNAL_COLORS.ctrl} emissiveIntensity={0.65} />
          </mesh>
          <LabelBadge position={[0, 0.9, 0]} text={`CLOCK 指针 → #${cur.clockHand}`} color={SIGNAL_COLORS.ctrl} compact alwaysShow />
        </group>
      )}

      <LabelBadge
        position={[0, 2.75, -1.6]}
        text={`${pageAlgo.toUpperCase()} · 缺页 ${sim.faults}/${sim.refs.length}（${(sim.faultRate * 100).toFixed(0)}%）`}
        subText={cur.note.slice(0, 26)}
        color={cur.hit ? SIGNAL_COLORS.data : SIGNAL_COLORS.alert}
        alwaysShow
      />
    </group>
  );
};

const PartitionAllocView: React.FC = () => {
  const { allocAlgo, allocReqKB } = useAppStore((s) => s.osMemState);
  const res = simulatePartitionAlloc(allocAlgo, allocReqKB);
  const totalKB = DEFAULT_PARTITIONS.reduce((s, p) => s + p.sizeKB, 0);
  const scaleX = 12.0 / totalKB;
  let cursorX = -6.0;

  return (
    <group>
      <StudioBasePlate size={[14.6, 0.22, 6.8]} title={`OS04  //  DYNAMIC PARTITION ALLOCATION (${allocAlgo.toUpperCase()} FIT)`} />

      {DEFAULT_PARTITIONS.map((p) => {
        const w = p.sizeKB * scaleX;
        const cx = cursorX + w / 2;
        cursorX += w;
        const isChosen = res.chosenId === p.id;
        return (
          <group key={p.id} position={[cx, 0.45, 0]}>
            <RoundedBox args={[w - 0.06, p.free ? 0.56 : 0.72, 1.75]} radius={0.05} smoothness={2} castShadow>
              <meshStandardMaterial color={isChosen ? '#d1fae5' : p.free ? '#dbeafe' : '#334155'} roughness={0.34} />
            </RoundedBox>
            <Text position={[0, p.free ? 0.3 : 0.38, 0]} rotation={[-Math.PI / 2, 0, 0]} fontSize={0.22} color={p.free ? '#0f172a' : '#f8fafc'}>
              {`${p.sizeKB}K`}
            </Text>
            {isChosen && (
              <LabelBadge position={[0, 1.0, 0]} text={`✓ 选中分配 ${allocReqKB}KB`} subText={`剩 ${res.remainKB}KB`} color={SIGNAL_COLORS.data} compact alwaysShow />
            )}
          </group>
        );
      })}

      <LabelBadge
        position={[0, 2.35, -1.5]}
        text={`${allocAlgo.toUpperCase()} Fit · 申请 ${allocReqKB} KB`}
        subText={res.note.slice(0, 28)}
        color={res.chosenId >= 0 ? SIGNAL_COLORS.data : SIGNAL_COLORS.alert}
        alwaysShow
      />
    </group>
  );
};

export const Os4MemScene: React.FC = () => {
  const mode = useAppStore((s) => s.osMemState.mode);
  return mode === 'alloc' ? <PartitionAllocView /> : <PagingView />;
};
