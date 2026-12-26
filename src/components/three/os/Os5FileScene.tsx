import React, { useMemo } from 'react';
import { RoundedBox, Text } from '@react-three/drei';
import { useAppStore } from '../../../store/useAppStore';
import { DEFAULT_DISK_REQUESTS, calcUnixInode, simulateDiskSchedule } from '../../../utils/osSim';
import { SIGNAL_COLORS } from '../../../types/course';
import { LabelBadge, SignalPulse } from '../shared/HardwarePrimitives';
import { StudioBasePlate } from '../shared/NetworkPrimitives';
import { DataNode3D, EdgeLink3D, PointerBeacon3D } from '../shared/DsPrimitives';
import { InodeVault3D } from '../shared/ConceptModels3D';

const formatCap = (bytes: number) => {
  if (bytes >= 1024 ** 3) return `${(bytes / 1024 ** 3).toFixed(1)} GB`;
  if (bytes >= 1024 ** 2) return `${(bytes / 1024 ** 2).toFixed(1)} MB`;
  return `${Math.round(bytes / 1024)} KB`;
};

const InodeView: React.FC = () => {
  const { blockBytes, addrBytes, targetOffsetKB } = useAppStore((s) => s.osFileState);
  const info = useMemo(
    () => calcUnixInode(blockBytes, addrBytes, 10, 1, 1, 1, targetOffsetKB),
    [blockBytes, addrBytes, targetOffsetKB],
  );

  const tiers = [
    { id: 'direct', z: -2.0, label: '直接索引 (10×)', cap: formatCap(info.directBytes), reads: 1, color: SIGNAL_COLORS.data },
    { id: 'single', z: -0.68, label: '一级间接 (k×)', cap: formatCap(info.singleBytes), reads: 2, color: SIGNAL_COLORS.addr },
    { id: 'double', z: 0.68, label: '二级间接 (k²×)', cap: formatCap(info.doubleBytes), reads: 3, color: SIGNAL_COLORS.ctrl },
    { id: 'triple', z: 2.0, label: '三级间接 (k³×)', cap: formatCap(info.tripleBytes), reads: 4, color: SIGNAL_COLORS.cache },
  ];

  return (
    <group>
      <StudioBasePlate size={[14.6, 0.22, 7.2]} title="OS05  //  UNIX HYBRID i-node INDEX TOWER" />

      {/* Left i-node Master Vault */}
      <InodeVault3D
        position={[-4.6, 0.08, 0]}
        code={`i-node k=${info.entriesPerBlock}`}
        accent={SIGNAL_COLORS.addr}
        scale={1.38}
        highlighted
        inspect={{
          id: 'inode-hub',
          title: `UNIX 索引节点 i-node（盘块 ${blockBytes}B / 地址 ${addrBytes}B）`,
          badge: `每块存 k = ${info.entriesPerBlock} 项`,
          accent: SIGNAL_COLORS.addr,
          summary: `单文件最大逻辑块数 = 10 + k + k² + k³，可寻址文件上限高达 ${formatCap(info.totalBytes)}！`,
          specs: [
            `直接(10)：${formatCap(info.directBytes)} · 访盘 1 次`,
            `一级(k)：${formatCap(info.singleBytes)} · 访盘 2 次`,
            `二级(k²)：${formatCap(info.doubleBytes)} · 访盘 3 次`,
          ],
          examTip: '硬链接共享同一 i-node；软链接是独立新文件，删原文件后失效！',
        }}
      />

      {tiers.map((t, idx) => {
        const hit = info.hitTier === t.id;
        return (
          <group key={t.id}>
            <EdgeLink3D from={[-3.7, 0.72, 0]} to={[0.0, 0.52, t.z]} color={hit ? t.color : '#94a3b8'} directed highlighted={hit} />
            {/* Index Indirection Chain Cubes */}
            {Array.from({ length: idx + 1 }).map((_, step) => (
              <DataNode3D
                key={step}
                position={[0.5 + step * 1.45, 0.52, t.z]}
                value={step === idx ? 'DATA' : `L${step + 1}`}
                accent={hit ? t.color : '#94a3b8'}
                kind={step === idx ? 'box' : 'puck'}
                highlighted={hit}
                scale={0.86}
              />
            ))}
            <LabelBadge
              position={[4.6, 0.9, t.z]}
              text={`${t.label} ${t.cap}`}
              subText={hit ? `✓ 命中！读盘 ${t.reads} 次` : `读盘 ${t.reads} 次`}
              color={hit ? t.color : '#64748b'}
              compact
              alwaysShow
            />
          </group>
        );
      })}

      <LabelBadge
        position={[0, 2.75, -2.2]}
        text={`偏移 ${targetOffsetKB} KB → 逻辑块 #${info.targetBlockIdx}（命中 ${info.hitTier.toUpperCase()}）`}
        subText={`假设 i-node 已在内存，本次需读盘 ${info.diskReads} 次`}
        color={SIGNAL_COLORS.data}
        alwaysShow
      />
    </group>
  );
};

const DiskView: React.FC = () => {
  const { diskAlgo, startCyl, diskDir, diskStep } = useAppStore((s) => s.osFileState);
  const sim = useMemo(() => simulateDiskSchedule(diskAlgo, startCyl, DEFAULT_DISK_REQUESTS, diskDir, 199), [diskAlgo, startCyl, diskDir]);
  const toX = (cyl: number) => -5.8 + (cyl / 199) * 11.6;
  const shown = sim.sequence.slice(0, Math.min(diskStep + 1, sim.sequence.length));
  const curCyl = shown.length > 0 ? shown[shown.length - 1].cyl : startCyl;

  const pts: [number, number, number][] = [
    [toX(startCyl), 0.35, -2.35],
    ...shown.map((s, i) => [toX(s.cyl), 0.35, -2.35 + ((i + 1) / sim.sequence.length) * 4.5] as [number, number, number]),
  ];

  return (
    <group>
      <StudioBasePlate size={[14.6, 0.22, 7.2]} title={`OS05  //  ${diskAlgo.toUpperCase()} DISK SEEK TRAJECTORY (0..199)`} />

      {/* Horizontal Brushed-Aluminum Cylinder Ruler */}
      <RoundedBox args={[12.2, 0.16, 0.52]} position={[0, 0.08, -2.65]} radius={0.04} smoothness={2}>
        <meshStandardMaterial color="#cbd5e1" metalness={0.78} roughness={0.28} />
      </RoundedBox>
      {[0, 50, 100, 150, 199].map((c) => (
        <Text key={c} position={[toX(c), 0.24, -2.32]} rotation={[-0.32, 0, 0]} fontSize={0.21} color="#1e293b">
          {`${c}`}
        </Text>
      ))}

      {/* Seek Trajectory Ribbon */}
      {pts.length >= 2 && <SignalPulse points={pts} color={SIGNAL_COLORS.data} speed={0.5} count={2} tubeRadius={0.04} radius={0.09} />}

      {/* Clickable Track Waypoints */}
      {shown.map((s, i) => {
        const z = -2.35 + ((i + 1) / sim.sequence.length) * 4.5;
        return (
          <DataNode3D
            key={i}
            position={[toX(s.cyl), 0.34, z]}
            value={`${s.cyl}`}
            subText={s.isBoundary ? 'BOUND' : `+${s.delta}`}
            accent={s.isBoundary ? SIGNAL_COLORS.alert : i === shown.length - 1 ? SIGNAL_COLORS.ctrl : SIGNAL_COLORS.data}
            kind="puck"
            scale={0.72}
            highlighted={i === shown.length - 1 || Boolean(s.isBoundary)}
          />
        );
      })}

      {/* Animated Magnetic Read/Write Head Beacon on Ruler */}
      <PointerBeacon3D position={[toX(curCyl), 0.3, -2.65]} label={`HEAD:${curCyl}`} color={SIGNAL_COLORS.alert} />

      <LabelBadge
        position={[0, 2.55, -2.2]}
        text={`${diskAlgo.toUpperCase()} · 总寻道 ${sim.totalSeek} 道 · 平均 ${sim.avgSeek.toFixed(1)} 道`}
        subText={diskAlgo === 'scan' ? '需触碰边界 0/199 后折返' : diskAlgo === 'look' ? '到达最远请求即折返' : '按算法规划访问顺序'}
        color={SIGNAL_COLORS.data}
        alwaysShow
      />
    </group>
  );
};

export const Os5FileScene: React.FC = () => {
  const mode = useAppStore((s) => s.osFileState.mode);
  return mode === 'disk' ? <DiskView /> : <InodeView />;
};
