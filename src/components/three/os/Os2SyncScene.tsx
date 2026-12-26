import React, { useMemo } from 'react';
import { RoundedBox, Text } from '@react-three/drei';
import { useAppStore } from '../../../store/useAppStore';
import { simulatePhilosophers, simulateProdCons, simulateReaderWriter } from '../../../utils/osSim';
import { SIGNAL_COLORS } from '../../../types/course';
import { LabelBadge, SignalPulse } from '../shared/HardwarePrimitives';
import { HostTower3D, StudioBasePlate } from '../shared/NetworkPrimitives';
import { DataNode3D } from '../shared/DsPrimitives';
import { SemaphoreGantry3D } from '../shared/ConceptModels3D';

const SemaphorePillar: React.FC<{ position: [number, number, number]; name: string; value: number; desc: string }> = ({
  position,
  name,
  value,
  desc,
}) => {
  const color = value < 0 ? SIGNAL_COLORS.alert : value === 0 ? SIGNAL_COLORS.ctrl : SIGNAL_COLORS.data;
  return (
    <SemaphoreGantry3D
      position={position}
      code={name.split(' ')[0]}
      value={value}
      blocked={value < 0}
      accent={color}
      scale={1.32}
      highlighted={value < 0 || value === 0}
      label={`${name}=${value}`}
      subLabel={value < 0 ? `阻塞 ${Math.abs(value)}` : desc}
    />
  );
};

const ProdConsView: React.FC = () => {
  const { badOrder, pcStep } = useAppStore((s) => s.osSyncState);
  const sim = useMemo(() => simulateProdCons(4, badOrder), [badOrder]);
  const cur = sim.steps[Math.min(pcStep, sim.steps.length - 1)];

  return (
    <group>
      <StudioBasePlate size={[14.6, 0.22, 7.2]} title={`OS02  //  PRODUCER-CONSUMER PV GATES${cur.deadlock ? '  [!! DEADLOCK !!]' : ''}`} />

      {/* 3 Illuminated Semaphore Gate Pillars */}
      <SemaphorePillar position={[-2.6, 0, -1.65]} name="empty" value={cur.empty} desc="空槽" />
      <SemaphorePillar position={[0, 0, -1.65]} name="mutex" value={cur.mutex} desc="互斥锁" />
      <SemaphorePillar position={[2.6, 0, -1.65]} name="full" value={cur.full} desc="满槽" />

      {/* Producer & Consumer Endpoints */}
      <HostTower3D
        position={[-5.1, 0, 1.0]}
        kind="workstation"
        code="PROD"
        label="生产者"
        subLabel={cur.blockedProducers > 0 ? '⛔ 阻塞中' : '运行正常'}
        accent={cur.blockedProducers > 0 ? SIGNAL_COLORS.alert : SIGNAL_COLORS.addr}
        highlighted
        inspect={{
          id: 'pv-prod',
          title: '生产者进程 (Producer)',
          badge: badOrder ? '错误顺序：先 P(mutex)' : '正确顺序：先 P(empty)',
          accent: cur.blockedProducers > 0 ? SIGNAL_COLORS.alert : SIGNAL_COLORS.addr,
          summary: badOrder
            ? '错误地先拿 mutex 再等 empty：当缓冲区满时死死抱着互斥锁进入阻塞，直接锁死整个系统！'
            : '先申请空槽资源 P(empty)，确认有空位后再加锁 P(mutex) 写入，绝不会引发死锁。',
          specs: [`empty=${cur.empty}, mutex=${cur.mutex}, full=${cur.full}`],
          examTip: '408 第 45 题铁律：先做同步 P 操作，再做互斥 P 操作！',
        }}
      />

      <HostTower3D
        position={[5.1, 0, 1.0]}
        kind="server"
        code="CONS"
        label="消费者"
        subLabel={cur.blockedConsumers > 0 ? '⛔ 阻塞中' : '运行正常'}
        accent={cur.blockedConsumers > 0 ? SIGNAL_COLORS.alert : SIGNAL_COLORS.data}
        highlighted
        inspect={{
          id: 'pv-cons',
          title: '消费者进程 (Consumer)',
          badge: cur.blockedConsumers > 0 ? '被 mutex 锁死阻塞' : '正常消费',
          accent: cur.blockedConsumers > 0 ? SIGNAL_COLORS.alert : SIGNAL_COLORS.data,
          summary: '消费者必须先 P(full) 确认有数据可取，再 P(mutex) 进入临界区取出数据。',
          specs: ['V(mutex) 与 V(empty) 不会阻塞，先后顺序一般不影响正确性'],
        }}
      />

      {/* 4-Slot Bounded Buffer Conveyor */}
      <group position={[0, 0.25, 1.2]}>
        <RoundedBox args={[5.8, 0.16, 1.4]} position={[0, -0.1, 0]} radius={0.05} smoothness={2}>
          <meshStandardMaterial color="#cbd5e1" metalness={0.68} roughness={0.3} />
        </RoundedBox>
        {cur.buffer.map((item, i) => (
          <DataNode3D
            key={i}
            position={[-2.1 + i * 1.4, 0.2, 0]}
            value={item ?? '_'}
            subText={`B[${i}]`}
            accent={item ? (cur.deadlock ? SIGNAL_COLORS.alert : SIGNAL_COLORS.data) : '#94a3b8'}
            kind="box"
            highlighted={Boolean(item)}
          />
        ))}
      </group>

      {!cur.deadlock && (
        <>
          <SignalPulse points={[[-4.1, 0.45, 1.2], [-2.9, 0.45, 1.2]]} color={SIGNAL_COLORS.addr} speed={0.85} count={2} />
          <SignalPulse points={[[2.9, 0.45, 1.2], [4.1, 0.45, 1.2]]} color={SIGNAL_COLORS.data} speed={0.85} count={2} />
        </>
      )}

      <LabelBadge
        position={[0, 3.25, -1.6]}
        text={cur.deadlock ? '💥 经典死锁爆发！双方互等 mutex 与 empty！' : badOrder ? '⚠ 错误 PV 顺序演示中' : '✓ 正确 PV 顺序（先同步 P、后互斥 P）'}
        subText={cur.note.slice(0, 26)}
        color={cur.deadlock ? SIGNAL_COLORS.alert : SIGNAL_COLORS.data}
        alwaysShow
      />
    </group>
  );
};

const ReaderWriterView: React.FC = () => {
  const { rwFair, rwStep } = useAppStore((s) => s.osSyncState);
  const sim = useMemo(() => simulateReaderWriter(rwFair), [rwFair]);
  const cur = sim.steps[Math.min(rwStep, sim.steps.length - 1)];

  return (
    <group>
      <StudioBasePlate size={[14.6, 0.22, 6.8]} title={`OS02  //  READER-WRITER (${rwFair ? 'FAIR QUEUE' : 'READER PRIORITY'})`} />
      <SemaphorePillar position={[-2.6, 0, -1.5]} name="w (公平)" value={cur.w} desc="防饿死闸" />
      <SemaphorePillar position={[0, 0, -1.5]} name="rw (文件)" value={cur.rw} desc="读写互斥" />
      <SemaphorePillar position={[2.6, 0, -1.5]} name="mutex" value={cur.mutex} desc="保护count" />

      <DataNode3D position={[-4.2, 0.5, 1.2]} value={`R:${cur.activeReaders}`} subText="ACTIVE" accent={SIGNAL_COLORS.data} kind="box" scale={1.35} highlighted={cur.activeReaders > 0} />
      <DataNode3D position={[0, 0.5, 1.2]} value="FILE" subText="SHARED" accent={SIGNAL_COLORS.cache} kind="box" scale={1.4} highlighted />
      <DataNode3D position={[4.2, 0.5, 1.2]} value="W" subText={cur.writerWaiting ? 'WAIT' : 'IDLE'} accent={cur.writerWaiting ? SIGNAL_COLORS.alert : SIGNAL_COLORS.addr} kind="box" scale={1.35} highlighted={cur.writerWaiting} />

      <LabelBadge
        position={[0, 3.25, -1.5]}
        text={rwFair ? '读写公平法（引入 w 防止写者饥饿）' : '读优先法（写者可能长期饿死）'}
        subText={cur.note.slice(0, 26)}
        color={rwFair ? SIGNAL_COLORS.data : SIGNAL_COLORS.ctrl}
        alwaysShow
      />
    </group>
  );
};

const PhilosophersView: React.FC = () => {
  const { philStrategy, philStep } = useAppStore((s) => s.osSyncState);
  const sim = useMemo(() => simulatePhilosophers(philStrategy), [philStrategy]);
  const cur = sim.steps[Math.min(philStep, sim.steps.length - 1)];
  const r = 2.45;

  return (
    <group>
      <StudioBasePlate size={[14.6, 0.22, 7.6]} title={`OS02  //  DINING PHILOSOPHERS (${philStrategy.toUpperCase()})`} />

      {/* Sculpted Circular Dining Table with center bowl & brass rim */}
      <mesh position={[0, 0.16, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[1.7, 1.76, 0.24, 40]} />
        <meshStandardMaterial color="#e2e8f0" metalness={0.38} roughness={0.3} />
      </mesh>
      <mesh position={[0, 0.285, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[1.52, 1.66, 40]} />
        <meshStandardMaterial color="#c8a24a" metalness={0.85} roughness={0.25} />
      </mesh>
      <mesh position={[0, 0.36, 0]} castShadow>
        <cylinderGeometry args={[0.42, 0.3, 0.18, 24]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.2} metalness={0.15} />
      </mesh>

      {Array.from({ length: 5 }).map((_, i) => {
        const ang = (i / 5) * Math.PI * 2 - Math.PI / 2;
        const px = Math.cos(ang) * r;
        const pz = Math.sin(ang) * r;
        const bx = Math.cos(ang) * 1.18;
        const bz = Math.sin(ang) * 1.18;
        const cAng = ang + Math.PI / 5;
        const cx = Math.cos(cAng) * 1.24;
        const cz = Math.sin(cAng) * 1.24;
        const eating = cur.eating[i];
        const waiting = cur.deadlock;

        return (
          <group key={i}>
            {/* Philosopher Porcelain Rice Bowl on table */}
            <mesh position={[bx, 0.34, bz]} castShadow>
              <cylinderGeometry args={[0.24, 0.17, 0.12, 20]} />
              <meshStandardMaterial color={eating ? '#d1fae5' : waiting ? '#ffe4e6' : '#f8fafc'} roughness={0.24} />
            </mesh>
            {/* Sculpted Chair Base & Philosopher Seat */}
            <DataNode3D
              position={[px, 0.5, pz]}
              value={`P${i}`}
              subText={eating ? 'EAT' : waiting ? 'DEADLOCK' : 'THINK'}
              accent={eating ? SIGNAL_COLORS.data : waiting ? SIGNAL_COLORS.alert : SIGNAL_COLORS.addr}
              kind="puck"
              scale={1.1}
              highlighted={eating || waiting}
            />
            {/* Realistic Metallic Chopstick Pair (glows red when locked in deadlock!) */}
            <group position={[cx, waiting ? 0.52 : 0.36, cz]} rotation={[waiting ? -0.35 : 0, -cAng, 0]}>
              <mesh castShadow rotation={[0, 0, Math.PI / 2]}>
                <cylinderGeometry args={[0.02, 0.032, 0.68, 10]} />
                <meshStandardMaterial
                  color={cur.heldLeft[i] ? SIGNAL_COLORS.alert : '#c8a24a'}
                  emissive={cur.heldLeft[i] ? SIGNAL_COLORS.alert : '#000000'}
                  emissiveIntensity={cur.heldLeft[i] ? 1.0 : 0.05}
                  metalness={0.82}
                  roughness={0.22}
                />
              </mesh>
            </group>
          </group>
        );
      })}

      <LabelBadge
        position={[0, 2.75, -2.2]}
        text={cur.deadlock ? '💥 5 人各持左筷 · 循环等待死锁！' : philStrategy === 'odd_even' ? '✓ 奇偶反序拿筷 · 无死锁' : '✓ 限流 count=4 · 无死锁'}
        subText={cur.note.slice(0, 24)}
        color={cur.deadlock ? SIGNAL_COLORS.alert : SIGNAL_COLORS.data}
        alwaysShow
      />
    </group>
  );
};

export const Os2SyncScene: React.FC = () => {
  const mode = useAppStore((s) => s.osSyncState.mode);
  if (mode === 'reader_writer') return <ReaderWriterView />;
  if (mode === 'philosophers') return <PhilosophersView />;
  return <ProdConsView />;
};
