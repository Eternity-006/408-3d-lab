import React, { useMemo } from 'react';
import { RoundedBox, Text } from '@react-three/drei';
import { useAppStore } from '../../../store/useAppStore';
import { buildBinarySearchTree, simulateHashTable } from '../../../utils/dsSim';
import { SIGNAL_COLORS } from '../../../types/course';
import { LabelBadge } from '../shared/HardwarePrimitives';
import { StudioBasePlate } from '../shared/NetworkPrimitives';
import { ArraySlot3D, DataNode3D, EdgeLink3D } from '../shared/DsPrimitives';

const HashView: React.FC = () => {
  const { hashMethod, hashKeys, tableSize, modP } = useAppStore((s) => s.dsSearchState);
  const keys = useMemo(
    () => hashKeys.split(/[,，\s]+/).map(Number).filter((x) => Number.isFinite(x)),
    [hashKeys],
  );
  const sim = useMemo(() => simulateHashTable(keys, tableSize, modP, hashMethod), [keys, tableSize, modP, hashMethod]);

  const gap = Math.min(1.18, 12.2 / Math.max(1, sim.m));
  const startX = -((sim.m - 1) * gap) / 2;

  return (
    <group>
      <StudioBasePlate size={[14.8, 0.22, 7.6]} title={`DS06  //  HASH TABLE (${hashMethod.toUpperCase()})  ·  H(k) = k % ${sim.p}`} />

      {/* Highlight Mod-P Range vs Extra Overflow Slots */}
      <mesh position={[startX + ((sim.p - 1) * gap) / 2, 0.03, 0]} receiveShadow>
        <boxGeometry args={[sim.p * gap + 0.16, 0.05, 1.5]} />
        <meshStandardMaterial color="#dbeafe" transparent opacity={0.65} />
      </mesh>
      <LabelBadge
        position={[startX + ((sim.p - 1) * gap) / 2, 0.2, 1.38]}
        text={`散列值域 0 ~ ${sim.p - 1}（ASL_失败 分母 = ${sim.p}！）`}
        color={SIGNAL_COLORS.addr}
        compact
        alwaysShow
      />

      {/* Open Addressing Probe Jump Arcs for colliding keys */}
      {hashMethod !== 'chaining' &&
        sim.probesPerKey
          .filter((info) => info.path.length > 1)
          .slice(0, 5)
          .map((info, idx) => (
            <EdgeLink3D
              key={`arc-${info.key}-${idx}`}
              from={[startX + info.initAddr * gap, 0.95, -0.25]}
              to={[startX + info.finalAddr * gap, 0.95, -0.25]}
              color={SIGNAL_COLORS.alert}
              directed
              dashed
              arcHeight={0.9 + idx * 0.28}
            />
          ))}

      {/* Hash Buckets */}
      {Array.from({ length: sim.m }).map((_, addr) => {
        const x = startX + addr * gap;
        const val = sim.slots[addr];
        const inModRange = addr < sim.p;
        const failProbe = inModRange ? sim.failProbesByAddr[addr] : null;
        const chain = sim.chains[addr];

        if (hashMethod === 'chaining') {
          return (
            <group key={addr}>
              <ArraySlot3D
                position={[x, 0.08, -1.6]}
                width={gap * 0.8}
                height={0.34}
                depth={0.82}
                value={inModRange ? `[${addr}]` : `(${addr})`}
                accent={inModRange ? SIGNAL_COLORS.addr : '#94a3b8'}
                highlighted={chain.length > 0}
                inspect={{
                  id: `hash-ch-${addr}`,
                  title: `拉链法桶头地址 ${addr}（链长 ${chain.length}）`,
                  badge: inModRange ? `失败比较次数 ${failProbe}` : '超出模数范围',
                  accent: chain.length > 1 ? SIGNAL_COLORS.ctrl : SIGNAL_COLORS.addr,
                  summary: `所有 H(k) = ${addr} 的关键字串联在该桶下方：[${chain.join(' → ') || '空'}]。`,
                  specs: [`装填因子 α = ${sim.loadFactor.toFixed(2)}`, `ASL_成功 = ${sim.aslSuccess.toFixed(2)}`, `ASL_失败 = ${sim.aslFail.toFixed(2)}（分母 p=${sim.p}）`],
                }}
              />
              {chain.map((k, ci) => (
                <group key={`${addr}-${ci}`}>
                  <DataNode3D
                    position={[x, 0.32, -0.35 + ci * 1.15]}
                    value={`${k}`}
                    subText={`#${ci + 1}`}
                    accent={ci > 0 ? SIGNAL_COLORS.ctrl : SIGNAL_COLORS.data}
                    kind="box"
                    scale={0.76}
                    highlighted={ci > 0}
                  />
                  <EdgeLink3D
                    from={[x, 0.32, ci === 0 ? -1.15 : -0.35 + (ci - 1) * 1.15 + 0.38]}
                    to={[x, 0.32, -0.35 + ci * 1.15 - 0.38]}
                    color={SIGNAL_COLORS.ctrl}
                    directed
                  />
                </group>
              ))}
            </group>
          );
        }

        // Open Addressing slot
        const probeInfo = sim.probesPerKey.find((p) => p.finalAddr === addr);
        const collided = probeInfo && probeInfo.probes > 1;
        const accent = val === null ? '#94a3b8' : collided ? SIGNAL_COLORS.alert : SIGNAL_COLORS.data;

        return (
          <ArraySlot3D
            key={addr}
            position={[x, 0.08, -0.25]}
            width={gap * 0.82}
            height={val === null ? 0.22 : 0.78}
            depth={0.92}
            value={val === null ? '_' : `${val}`}
            indexLabel={inModRange ? `${addr}` : `(${addr})`}
            accent={accent}
            highlighted={Boolean(collided)}
            inspect={{
              id: `hash-oa-${addr}`,
              title: `散列表槽位 [${addr}]${val === null ? '（空槽）' : ` = ${val}`}`,
              badge: inModRange ? `从此处查失败需 ${failProbe} 次` : '探测溢出扩展槽',
              accent,
              summary:
                val === null
                  ? `空槽位！${inModRange ? `若某待查键散列到 ${addr}，直接判空失败（计 1 次比较）。` : '仅在冲突后溢出 probing 时才会被占用。'}`
                  : `关键字 ${val} 初始散列 H(${val})=${val % sim.p}，经 ${probeInfo?.probes ?? 1} 次探测落入槽位 ${addr}。`,
              specs: [
                `探测路径：[${probeInfo?.path.join(' → ') ?? addr}]`,
                `ASL_成功 = ${sim.aslSuccess.toFixed(2)}（分母 n=${sim.probesPerKey.length}）`,
                `ASL_失败 = ${sim.aslFail.toFixed(2)}（分母 p=${sim.p}，绝不是 m=${sim.m}！）`,
              ],
              examTip: '开放定址法删除元素不能物理清空，必须打逻辑删除标记以免截断后续探测链！',
            }}
          />
        );
      })}

      <LabelBadge
        position={[0, 2.75, -1.5]}
        text={`ASL_成功 = ${sim.aslSuccess.toFixed(2)} · ASL_失败 = ${sim.aslFail.toFixed(2)}（分母 p=${sim.p}）`}
        subText={`α = ${sim.loadFactor.toFixed(2)} · 冲突 ${sim.collisions} 次`}
        color={SIGNAL_COLORS.ctrl}
        alwaysShow
      />
    </group>
  );
};

const BstDecisionView: React.FC = () => {
  const { midMode, searchTarget } = useAppStore((s) => s.dsSearchState);
  const baseArr = useMemo(() => [7, 10, 13, 16, 19, 29, 32, 33, 37, 41, 43], []);
  const tree = useMemo(() => buildBinarySearchTree(baseArr, midMode), [baseArr, midMode]);
  const byIdx = useMemo(() => new Map(tree.nodes.map((n) => [n.idx, n])), [tree.nodes]);

  // Compute search path for target
  const pathSet = new Set<number>();
  let lo = 0;
  let hi = baseArr.length - 1;
  while (lo <= hi) {
    const mid = midMode === 'floor' ? Math.floor((lo + hi) / 2) : Math.ceil((lo + hi) / 2);
    pathSet.add(mid);
    if (baseArr[mid] === searchTarget) break;
    if (searchTarget < baseArr[mid]) hi = mid - 1;
    else lo = mid + 1;
  }

  return (
    <group>
      <StudioBasePlate size={[14.6, 0.22, 6.8]} title={`DS06  //  BINARY SEARCH DECISION TREE (MID = ${midMode.toUpperCase()})`} />

      {tree.nodes.map((n) => {
        if (n.parentIdx === null) return null;
        const p = byIdx.get(n.parentIdx);
        if (!p) return null;
        const onPath = pathSet.has(n.idx) && pathSet.has(n.parentIdx);
        return (
          <EdgeLink3D
            key={`bs-${n.idx}`}
            from={[p.x, p.y, -0.3]}
            to={[n.x, n.y, -0.3]}
            color={onPath ? SIGNAL_COLORS.data : '#64748b'}
            highlighted={onPath}
          />
        );
      })}

      {tree.nodes.map((n) => {
        const isHit = n.val === searchTarget;
        const onPath = pathSet.has(n.idx);
        const accent = isHit ? SIGNAL_COLORS.data : onPath ? SIGNAL_COLORS.ctrl : SIGNAL_COLORS.addr;
        return (
          <DataNode3D
            key={n.idx}
            position={[n.x, n.y, -0.3]}
            value={`${n.val}`}
            subText={`d=${n.depth}`}
            accent={accent}
            kind="puck"
            highlighted={isHit || onPath}
            scale={0.86}
            inspect={{
              id: `bst-d-${n.idx}`,
              title: `判定树结点 ${n.val}（下标 ${n.idx}）`,
              badge: `查找需比较 ${n.depth} 次`,
              accent,
              summary: `在 ${midMode === 'floor' ? '向下取整' : '向上取整'} 折半策略下，定位 ${n.val} 位于判定树第 ${n.depth} 层，共需 ${n.depth} 次关键字比较！`,
              specs: [
                `ASL_成功 = ${tree.sumSuccess}/${tree.arr.length} = ${tree.aslSuccess.toFixed(2)}`,
                `ASL_失败 = ${tree.sumFail}/${tree.failCount} = ${tree.aslFail.toFixed(2)}（外部失败叶数 = n+1 = ${tree.failCount}）`,
              ],
              examTip: '向下取整判定树任意结点必满足：右子树结点数 - 左子树结点数 ∈ {0, 1}！',
            }}
          />
        );
      })}

      <LabelBadge
        position={[0, 3.55, -0.3]}
        text={`折半判定树（${midMode === 'floor' ? '向下' : '向上'}取整）· 目标 ${searchTarget}`}
        subText={`ASL成功=${tree.aslSuccess.toFixed(2)} · ASL失败=${tree.aslFail.toFixed(2)}`}
        color={SIGNAL_COLORS.data}
        alwaysShow
      />

      {/* Base sorted array strip for reference */}
      <group position={[0, 0.08, 1.9]}>
        <RoundedBox args={[11.4, 0.14, 0.85]} radius={0.04} smoothness={2}>
          <meshStandardMaterial color="#e2e8f0" />
        </RoundedBox>
        {baseArr.map((v, i) => (
          <Text key={i} position={[-5.0 + i * 1.0, 0.08, 0]} rotation={[-Math.PI / 2, 0, 0]} fontSize={0.22} color={v === searchTarget ? '#059669' : '#334155'}>
            {`${v}`}
          </Text>
        ))}
      </group>
    </group>
  );
};

export const Ds6SearchScene: React.FC = () => {
  const mode = useAppStore((s) => s.dsSearchState.mode);
  return mode === 'bst_decision' ? <BstDecisionView /> : <HashView />;
};
