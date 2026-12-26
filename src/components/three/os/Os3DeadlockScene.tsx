import React, { useMemo } from 'react';
import { RoundedBox, Text } from '@react-three/drei';
import { useAppStore } from '../../../store/useAppStore';
import { DEFAULT_BANKER, computeNeedMatrix, runBankerSafety } from '../../../utils/osSim';
import { SIGNAL_COLORS } from '../../../types/course';
import { LabelBadge } from '../shared/HardwarePrimitives';
import { StudioBasePlate } from '../shared/NetworkPrimitives';
import { ArraySlot3D } from '../shared/DsPrimitives';

export const Os3DeadlockScene: React.FC = () => {
  const { step } = useAppStore((s) => s.osDeadlockState);
  const need = useMemo(() => computeNeedMatrix(DEFAULT_BANKER.max, DEFAULT_BANKER.allocation), []);
  const sim = useMemo(() => runBankerSafety(DEFAULT_BANKER.available, DEFAULT_BANKER.allocation, need), [need]);
  const cur = sim.steps[Math.min(step, sim.steps.length - 1)];

  const resNames = ['A', 'B', 'C'];
  const resColors = [SIGNAL_COLORS.addr, SIGNAL_COLORS.data, SIGNAL_COLORS.ctrl];

  return (
    <group>
      <StudioBasePlate size={[14.6, 0.22, 7.6]} title="OS03  //  BANKER'S SAFETY ALGORITHM (CLICK ANY PROCESS TOWER)" />

      {/* Top Row: 3 Work / Available Resource Silos */}
      {cur.workAfter.map((val, j) => (
        <ArraySlot3D
          key={`res-${j}`}
          position={[-2.8 + j * 2.8, 0.08, -1.85]}
          width={1.65}
          height={Math.max(0.55, val * 0.22)}
          depth={1.1}
          value={`${resNames[j]}=${val}`}
          indexLabel={`Work[${resNames[j]}]`}
          accent={resColors[j]}
          highlighted={cur.pickedP !== null}
          inspect={{
            id: `bank-res-${j}`,
            title: `系统可用资源池 Work[${resNames[j]}] = ${val}`,
            badge: '银行家安全性检查',
            accent: resColors[j],
            summary: `初始 Available[${resNames[j]}]=${DEFAULT_BANKER.available[j]}。每当选中一个满足 Need ≤ Work 的进程完成并退出，其 Allocation[${resNames[j]}] 会自动归还此池！`,
            specs: [`当前安全序列：[${cur.safeSeqSoFar.map((p) => `P${p}`).join(' → ') || '空'}]`],
          }}
        />
      ))}

      {/* Bottom Row: 5 Process Towers (Alloc / Need) */}
      {DEFAULT_BANKER.allocation.map((alloc, i) => {
        const x = -5.0 + i * 2.5;
        const finished = cur.finishMask[i];
        const isPicked = cur.pickedP === i;
        const seqPos = cur.safeSeqSoFar.indexOf(i);
        const accent = isPicked ? SIGNAL_COLORS.ctrl : finished ? SIGNAL_COLORS.data : SIGNAL_COLORS.addr;
        const canRun = need[i].every((rq, j) => rq <= cur.workBefore[j]);

        return (
          <group key={i} position={[x, 0.1, 1.45]}>
            <RoundedBox args={[1.85, 1.55, 1.25]} position={[0, 0.78, 0]} radius={0.07} smoothness={2} castShadow receiveShadow>
              <meshStandardMaterial color={finished ? '#ecfdf5' : isPicked ? '#fffbeb' : '#f8fafc'} roughness={0.32} />
            </RoundedBox>
            <mesh position={[0, 1.57, 0.45]}>
              <boxGeometry args={[1.55, 0.06, 0.16]} />
              <meshStandardMaterial color={accent} emissive={finished || isPicked ? accent : '#000000'} emissiveIntensity={finished || isPicked ? 0.65 : 0} />
            </mesh>
            <Text position={[0, 1.59, -0.1]} rotation={[-Math.PI / 2, 0, 0]} fontSize={0.28} color="#0f172a">
              {`P${i}`}
            </Text>
            <Text position={[0, 1.05, 0.64]} fontSize={0.17} color="#2563eb">
              {`A:[${alloc.join(',')}]`}
            </Text>
            <Text position={[0, 0.62, 0.64]} fontSize={0.17} color="#e11d48">
              {`N:[${need[i].join(',')}]`}
            </Text>
            <LabelBadge
              position={[0, 2.08, 0]}
              text={finished ? `SAFE #${seqPos + 1}` : canRun ? '可运行 Need≤Work' : '等待资源'}
              color={accent}
              compact
              alwaysShow
            />
            {/* Clickable invisible hit helper via tiny transparent button overlay */}
            <mesh
              position={[0, 0.78, 0]}
              visible={false}
              onClick={(e) => {
                e.stopPropagation();
                useAppStore.getState().setInspectedComponent({
                  id: `bank-p-${i}`,
                  title: `进程 P${i}（${finished ? `安全序列第 ${seqPos + 1} 位` : '待检查'}）`,
                  badge: `Need = [${need[i].join(', ')}]`,
                  accent,
                  summary: `最大需求 Max=[${DEFAULT_BANKER.max[i].join(',')}]，已分配 Alloc=[${alloc.join(',')}]，尚需 Need = Max - Alloc = [${need[i].join(',')}]。`,
                  specs: [
                    `当前系统可用 Work = [${cur.workAfter.join(', ')}]`,
                    finished ? '模拟完成并归还全部 Alloc 资源！' : '满足 Need ≤ Work 时可被选中执行',
                  ],
                  examTip: '408 必考：安全状态一定无死锁；不安全状态不一定立刻死锁，但有死锁风险！',
                });
              }}
            >
              <boxGeometry args={[1.9, 1.6, 1.3]} />
            </mesh>
          </group>
        );
      })}

      <LabelBadge
        position={[0, 3.05, -1.8]}
        text={sim.isSafe ? `安全序列：${sim.safeSequence.map((p) => `P${p}`).join(' → ')}` : '系统不安全'}
        subText={cur.note.slice(0, 28)}
        color={sim.isSafe ? SIGNAL_COLORS.data : SIGNAL_COLORS.alert}
        alwaysShow
      />
    </group>
  );
};
