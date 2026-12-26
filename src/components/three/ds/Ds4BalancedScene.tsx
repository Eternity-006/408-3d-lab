import React, { useMemo } from 'react';
import { RoundedBox, Text } from '@react-three/drei';
import { useAppStore } from '../../../store/useAppStore';
import { simulateAvl, simulateBTree, simulateRedBlack } from '../../../utils/dsSim';
import { SIGNAL_COLORS } from '../../../types/course';
import { LabelBadge, LedIndicator } from '../shared/HardwarePrimitives';
import { StudioBasePlate } from '../shared/NetworkPrimitives';
import { DataNode3D, EdgeLink3D } from '../shared/DsPrimitives';

const AVL_PRESETS: Record<string, number[]> = {
  ll: [30, 20, 10],
  rr: [10, 20, 30],
  lr: [30, 10, 20],
  rl: [10, 30, 20],
  classic: [40, 20, 60, 10, 30, 25, 5],
};

const RB_KEYS = [10, 20, 30, 15, 25, 5, 1];
const BTREE_KEYS = [10, 20, 30, 40, 50, 25, 35];

const AvlView: React.FC = () => {
  const { avlPreset, avlStep } = useAppStore((s) => s.dsBalancedState);
  const sim = useMemo(() => simulateAvl(AVL_PRESETS[avlPreset] ?? AVL_PRESETS.lr), [avlPreset]);
  const cur = sim.steps[Math.min(avlStep, sim.steps.length - 1)];
  const byKey = useMemo(() => new Map(cur.nodes.map((n) => [n.key, n])), [cur.nodes]);

  return (
    <group>
      <StudioBasePlate size={[14.6, 0.22, 6.8]} title="DS04  //  AVL SELF-BALANCING TREE (CLICK NODE FOR BF / HEIGHT)" />

      {cur.nodes.map((n) => {
        if (n.parentKey === null) return null;
        const p = byKey.get(n.parentKey);
        if (!p) return null;
        return <EdgeLink3D key={`e-${n.key}`} from={[p.x, p.y, -0.3]} to={[n.x, n.y, -0.3]} color="#64748b" />;
      })}

      {cur.nodes.map((n) => {
        const isBad = cur.imbalancedKey === n.key;
        const isIns = cur.insertedKey === n.key;
        const accent = isBad ? SIGNAL_COLORS.alert : isIns ? SIGNAL_COLORS.data : SIGNAL_COLORS.addr;
        return (
          <DataNode3D
            key={n.key}
            position={[n.x, n.y, -0.3]}
            value={`${n.key}`}
            subText={`BF=${(n.bf ?? 0) > 0 ? `+${n.bf}` : n.bf}`}
            accent={accent}
            kind="puck"
            highlighted={isBad || isIns}
            inspect={{
              id: `avl-${n.key}`,
              title: `AVL 结点 key = ${n.key}${isBad ? '（⚠ 失衡！）' : ''}`,
              badge: `BF = ${n.bf} · 树高 h = ${n.height}`,
              accent,
              summary: isBad
                ? `该结点平衡因子 |BF| = 2，成为「最小不平衡子树」根！需执行 ${cur.rotationType} 旋转恢复平衡。`
                : `平衡因子 = 左子树高度 - 右子树高度 = ${n.bf}，满足 AVL 严格约束 |BF| ≤ 1。`,
              specs: [`当前高度 h = ${n.height}`, `AVL 最少结点递推：Nₕ = Nₕ₋₁ + Nₕ₋₂ + 1`],
              examTip: 'LR/RL 双旋后永远是“孙子结点”被提拔当新根，原爷和爸分居左右！',
            }}
          />
        );
      })}

      <LabelBadge
        position={[0, 4.45, -1.2]}
        text={cur.imbalancedKey !== null ? `⚠ 结点 ${cur.imbalancedKey} 失衡 · ${cur.rotationType} 型待旋转！` : `AVL 平衡状态（预设：${avlPreset.toUpperCase()}）`}
        subText={cur.note.slice(0, 26)}
        color={cur.imbalancedKey !== null ? SIGNAL_COLORS.alert : SIGNAL_COLORS.data}
        alwaysShow
      />
    </group>
  );
};

const RedBlackView: React.FC = () => {
  const { rbStep } = useAppStore((s) => s.dsBalancedState);
  const sim = useMemo(() => simulateRedBlack(RB_KEYS), []);
  const cur = sim.steps[Math.min(rbStep, sim.steps.length - 1)];
  const byKey = useMemo(() => new Map(cur.nodes.map((n) => [n.key, n])), [cur.nodes]);

  const rules = [
    { label: '左根右', ok: cur.rulesOk.bst },
    { label: '根叶黑', ok: cur.rulesOk.rootBlack },
    { label: '不红红', ok: cur.rulesOk.noRedRed },
    { label: '黑路同', ok: cur.rulesOk.blackPathSame },
  ];

  return (
    <group>
      <StudioBasePlate size={[14.6, 0.22, 6.8]} title="DS04  //  RED-BLACK TREE (4 INVARIANT LEDS)" />

      {/* 4 Live Invariant Hardware Status LEDs on Front Bezel */}
      <group position={[0, 0.2, 2.35]}>
        {rules.map((r, i) => (
          <group key={r.label} position={[-3.0 + i * 2.0, 0, 0]}>
            <LedIndicator position={[-0.45, 0.05, 0]} active={r.ok} color="#10b981" radius={0.09} />
            <LabelBadge position={[0.18, 0.16, 0]} text={r.label} color={r.ok ? SIGNAL_COLORS.data : SIGNAL_COLORS.alert} compact alwaysShow />
          </group>
        ))}
      </group>

      {cur.nodes.map((n) => {
        if (n.parentKey === null) return null;
        const p = byKey.get(n.parentKey);
        if (!p) return null;
        return <EdgeLink3D key={`rbe-${n.key}`} from={[p.x, p.y, -0.35]} to={[n.x, n.y, -0.35]} color="#475569" />;
      })}

      {cur.nodes.map((n) => (
        <DataNode3D
          key={n.key}
          position={[n.x, n.y, -0.35]}
          value={`${n.key}`}
          subText={n.color === 'R' ? 'RED' : 'BLK'}
          accent={n.color === 'R' ? SIGNAL_COLORS.alert : '#64748b'}
          kind={n.color === 'R' ? 'rb_red' : 'rb_black'}
          highlighted={cur.insertedKey === n.key}
          inspect={{
            id: `rb-${n.key}`,
            title: `红黑树结点 ${n.key}（${n.color === 'R' ? '红 RED' : '黑 BLACK'}）`,
            badge: `当前黑高 bh = ${cur.blackHeight}`,
            accent: n.color === 'R' ? SIGNAL_COLORS.alert : '#334155',
            summary: `红黑树新插入结点默认涂红（保「黑路同」），遇红父冲突则看叔：叔红变色上移，叔黑旋转变色！`,
            specs: ['性质口诀：左根右、根叶黑、不红红、黑路同', `树高上限：h ≤ 2 log₂(n + 1)`],
            examTip: '红黑树最长路径长度绝不超过最短路径的 2 倍！',
          }}
        />
      ))}

      <LabelBadge
        position={[0, 3.55, -0.3]}
        text={`红黑树 · ${cur.caseLabel} · 黑高 ${cur.blackHeight}`}
        subText={cur.note.slice(0, 26)}
        color={SIGNAL_COLORS.alert}
        alwaysShow
      />
    </group>
  );
};

const BTreeView: React.FC = () => {
  const { btreeOrder, btreeStep } = useAppStore((s) => s.dsBalancedState);
  const sim = useMemo(() => simulateBTree(BTREE_KEYS, btreeOrder), [btreeOrder]);
  const cur = sim.steps[Math.min(btreeStep, sim.steps.length - 1)];
  const byId = useMemo(() => new Map(cur.nodes.map((n) => [n.id, n])), [cur.nodes]);

  return (
    <group>
      <StudioBasePlate size={[14.6, 0.22, 6.8]} title={`DS04  //  ORDER-${btreeOrder} B-TREE MULTI-KEY SPLIT`} />

      {cur.nodes.map((n) => {
        if (!n.parentId) return null;
        const p = byId.get(n.parentId);
        if (!p) return null;
        return <EdgeLink3D key={`be-${n.id}`} from={[p.x, p.y - 0.18, -0.25]} to={[n.x, n.y + 0.24, -0.25]} color="#64748b" />;
      })}

      {/* Multi-Key Horizontal Slotted Aluminum Trays */}
      {cur.nodes.map((n) => {
        const w = Math.max(1.2, n.keys.length * 0.86 + 0.28);
        const accent = n.isOverflow ? SIGNAL_COLORS.alert : SIGNAL_COLORS.cache;
        return (
          <group key={n.id} position={[n.x, n.y, -0.25]}>
            <RoundedBox args={[w, 0.56, 0.96]} radius={0.08} smoothness={2} castShadow receiveShadow>
              <meshStandardMaterial color={n.isOverflow ? '#ffe4e6' : '#f8fafc'} metalness={0.3} roughness={0.3} />
            </RoundedBox>
            <mesh position={[0, 0.29, 0.4]}>
              <boxGeometry args={[w - 0.2, 0.036, 0.1]} />
              <meshStandardMaterial color={accent} emissive={n.isOverflow ? accent : '#000000'} emissiveIntensity={n.isOverflow ? 0.9 : 0} />
            </mesh>
            {n.keys.map((k, idx) => {
              const kx = -((n.keys.length - 1) * 0.78) / 2 + idx * 0.78;
              return (
                <Text key={idx} position={[kx, 0.3, -0.04]} rotation={[-Math.PI / 2, 0, 0]} fontSize={0.25} color={n.isOverflow ? '#be123c' : '#0f172a'}>
                  {`${k}`}
                </Text>
              );
            })}
            <LabelBadge position={[0, 0.65, 0]} text={n.isOverflow ? '满溢！待分裂' : `[${n.keys.join(' | ')}]`} color={accent} compact />
          </group>
        );
      })}

      <LabelBadge
        position={[0, 3.55, -0.3]}
        text={`${btreeOrder} 阶 B 树（单结点上限 ${btreeOrder - 1} 个键）`}
        subText={cur.note.slice(0, 26)}
        color={SIGNAL_COLORS.cache}
        alwaysShow
      />
    </group>
  );
};

export const Ds4BalancedScene: React.FC = () => {
  const mode = useAppStore((s) => s.dsBalancedState.mode);
  if (mode === 'rb') return <RedBlackView />;
  if (mode === 'btree') return <BTreeView />;
  return <AvlView />;
};
