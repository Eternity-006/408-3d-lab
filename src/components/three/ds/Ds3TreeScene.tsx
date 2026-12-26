import React, { useMemo } from 'react';
import { RoundedBox } from '@react-three/drei';
import { useAppStore } from '../../../store/useAppStore';
import {
  FIXED_BINARY_TREE,
  buildInorderThreads,
  simulateHuffman,
  simulateTreeTraversal,
} from '../../../utils/dsSim';
import { SIGNAL_COLORS } from '../../../types/course';
import { LabelBadge } from '../shared/HardwarePrimitives';
import { StudioBasePlate } from '../shared/NetworkPrimitives';
import { DataNode3D, EdgeLink3D } from '../shared/DsPrimitives';

const TraversalOrThreadView: React.FC<{ threaded: boolean }> = ({ threaded }) => {
  const { travOrder, travStep } = useAppStore((s) => s.dsTreeState);
  const sim = useMemo(() => simulateTreeTraversal(travOrder), [travOrder]);
  const threads = useMemo(() => buildInorderThreads(), []);
  const byId = useMemo(() => new Map(FIXED_BINARY_TREE.map((n) => [n.id, n])), []);
  const tMap = useMemo(() => new Map(threads.map((t) => [t.id, t])), [threads]);

  const cur = sim.steps[Math.min(travStep, sim.steps.length - 1)];

  return (
    <group>
      <StudioBasePlate
        size={[14.6, 0.22, 6.8]}
        title={threaded ? 'DS03  //  INORDER THREADED BINARY TREE (LTAG / RTAG)' : 'DS03  //  BINARY TREE TRAVERSAL & CALL STACK'}
      />

      {/* Tree Edges */}
      {FIXED_BINARY_TREE.map((n) => {
        const elems = [];
        if (n.left) {
          const ch = byId.get(n.left)!;
          elems.push(<EdgeLink3D key={`${n.id}-${ch.id}`} from={[n.x, n.y, -0.3]} to={[ch.x, ch.y, -0.3]} color="#64748b" />);
        }
        if (n.right) {
          const ch = byId.get(n.right)!;
          elems.push(<EdgeLink3D key={`${n.id}-${ch.id}`} from={[n.x, n.y, -0.3]} to={[ch.x, ch.y, -0.3]} color="#64748b" />);
        }
        return elems;
      })}

      {/* Inorder Predecessor / Successor Curved Thread Arcs */}
      {threaded &&
        threads.map((t) => {
          const fromNode = byId.get(t.id)!;
          const arcs = [];
          if (t.ltag === 1 && t.predId) {
            const toNode = byId.get(t.predId)!;
            arcs.push(
              <EdgeLink3D
                key={`pred-${t.id}`}
                from={[fromNode.x - 0.35, fromNode.y + 0.1, -0.2]}
                to={[toNode.x, toNode.y + 0.1, -0.2]}
                color={SIGNAL_COLORS.ctrl}
                directed
                dashed
                arcHeight={0.85}
              />,
            );
          }
          if (t.rtag === 1 && t.succId) {
            const toNode = byId.get(t.succId)!;
            arcs.push(
              <EdgeLink3D
                key={`succ-${t.id}`}
                from={[fromNode.x + 0.35, fromNode.y + 0.1, -0.4]}
                to={[toNode.x, toNode.y + 0.1, -0.4]}
                color={SIGNAL_COLORS.cache}
                directed
                dashed
                arcHeight={1.05}
              />,
            );
          }
          return arcs;
        })}

      {/* Tree Nodes (All Clickable!) */}
      {FIXED_BINARY_TREE.map((n) => {
        const isCur = !threaded && cur.currentId === n.id;
        const isVis = !threaded && cur.visitedIds.includes(n.id);
        const ti = tMap.get(n.id)!;
        const accent = isCur ? SIGNAL_COLORS.alert : isVis ? SIGNAL_COLORS.data : threaded && (ti.ltag === 1 || ti.rtag === 1) ? SIGNAL_COLORS.cache : SIGNAL_COLORS.addr;

        return (
          <DataNode3D
            key={n.id}
            position={[n.x, n.y, -0.3]}
            value={n.label}
            subText={threaded ? `${ti.ltag}|${ti.rtag}` : undefined}
            accent={accent}
            kind="puck"
            highlighted={isCur || isVis}
            inspect={{
              id: `tree-${n.id}`,
              title: `二叉树结点 ${n.label}${threaded ? `（ltag=${ti.ltag}, rtag=${ti.rtag}）` : ''}`,
              badge: threaded ? '中序线索二叉树' : `${travOrder.toUpperCase()} 遍历结点`,
              accent,
              summary: threaded
                ? `中序序列为 D-B-E-A-F-C-G。前驱线索：${ti.predId ?? '无(有左子或首结点)'}；后继线索：${ti.succId ?? '无(有右子或尾结点)'}。`
                : `结点 ${n.label} 在 ${travOrder.toUpperCase()} 遍历序列中${isVis ? `第 ${cur.visitedIds.indexOf(n.id) + 1} 个被访问` : '尚未被访问'}。`,
              specs: [
                `左孩子：${n.left ?? 'NULL（空链域可线索化）'}`,
                `右孩子：${n.right ?? 'NULL（空链域可线索化）'}`,
                '整棵含 n=7 结点的树共有 n+1 = 8 个空链域',
              ],
              examTip: '中序线索树 rtag=0 时，中序后继为右子树中最左下角结点！',
            }}
          />
        );
      })}

      {/* Right-Side Live Auxiliary Stack / Queue Tower during traversal */}
      {!threaded && (
        <group position={[5.6, 0, -0.2]}>
          <RoundedBox args={[1.35, 2.8, 1.1]} position={[0, 1.4, 0]} radius={0.07} smoothness={2}>
            <meshPhysicalMaterial color="#eef2f7" transparent opacity={0.38} roughness={0.14} depthWrite={false} />
          </RoundedBox>
          {cur.struct.map((id, i) => (
            <DataNode3D
              key={`st-${i}-${id}`}
              position={[0, 0.35 + i * 0.45, 0]}
              value={id}
              accent={travOrder === 'level' ? SIGNAL_COLORS.data : SIGNAL_COLORS.ctrl}
              kind="box"
              scale={0.78}
            />
          ))}
          <LabelBadge position={[0, 3.1, 0]} text={travOrder === 'level' ? '辅助队列 Q' : '递归调用栈'} color={travOrder === 'level' ? SIGNAL_COLORS.data : SIGNAL_COLORS.ctrl} compact alwaysShow />
        </group>
      )}

      <LabelBadge
        position={[0, 3.55, -0.3]}
        text={threaded ? '中序线索化（虚线：橙=前驱 / 紫=后继）' : `遍历已访问：[${cur.visitedIds.join(' → ')}]`}
        subText={threaded ? '标签 ltag | rtag · 0=孩子，1=线索' : `步骤 ${travStep + 1}/${sim.steps.length}`}
        color={threaded ? SIGNAL_COLORS.cache : SIGNAL_COLORS.data}
        alwaysShow
      />
    </group>
  );
};

const HuffmanView: React.FC = () => {
  const { huffWeights, huffStep } = useAppStore((s) => s.dsTreeState);
  const weights = useMemo(
    () => huffWeights.split(/[,，\s]+/).map(Number).filter((x) => Number.isFinite(x) && x > 0),
    [huffWeights],
  );
  const sim = useMemo(() => simulateHuffman(weights), [weights]);
  const byId = useMemo(() => new Map(sim.layoutNodes.map((n) => [n.id, n])), [sim.layoutNodes]);
  const cur = sim.steps[Math.min(huffStep, sim.steps.length - 1)];

  // Only show nodes created up to current step
  const createdInternals = new Set(
    sim.steps.slice(0, huffStep + 1).map((s) => s.newRootId).filter(Boolean) as string[],
  );

  return (
    <group>
      <StudioBasePlate size={[14.6, 0.22, 6.8]} title="DS03  //  HUFFMAN OPTIMAL PREFIX TREE (CLICK ANY LEAF)" />

      {/* Edges with 0 / 1 labels */}
      {sim.layoutNodes.map((n) => {
        if (n.isLeaf || !createdInternals.has(n.id)) return null;
        const elems = [];
        if (n.left) {
          const lc = byId.get(n.left)!;
          elems.push(<EdgeLink3D key={`${n.id}-l`} from={[n.x, n.y, -0.3]} to={[lc.x, lc.y, -0.3]} color={SIGNAL_COLORS.addr} weight="0" />);
        }
        if (n.right) {
          const rc = byId.get(n.right)!;
          elems.push(<EdgeLink3D key={`${n.id}-r`} from={[n.x, n.y, -0.3]} to={[rc.x, rc.y, -0.3]} color={SIGNAL_COLORS.ctrl} weight="1" />);
        }
        return elems;
      })}

      {/* Nodes */}
      {sim.layoutNodes.map((n) => {
        if (!n.isLeaf && !createdInternals.has(n.id)) return null;
        const isMerged = cur.mergedPair?.includes(n.id);
        const isNew = cur.newRootId === n.id;
        const accent = isNew ? SIGNAL_COLORS.data : isMerged ? SIGNAL_COLORS.ctrl : n.isLeaf ? SIGNAL_COLORS.addr : SIGNAL_COLORS.cache;

        return (
          <DataNode3D
            key={n.id}
            position={[n.x, n.y, -0.3]}
            value={n.label}
            subText={n.isLeaf ? n.code : undefined}
            accent={accent}
            kind={n.isLeaf ? 'box' : 'puck'}
            highlighted={Boolean(isMerged || isNew)}
            scale={0.86}
            inspect={{
              id: `huff-${n.id}`,
              title: n.isLeaf ? `叶子权值 ${n.weight}（编码：${n.code}）` : `合并内部结点 权值 = ${n.weight}`,
              badge: n.isLeaf ? `编码长度 ${n.code.length} bit` : '左右最小权值之和',
              accent,
              summary: n.isLeaf
                ? `该叶子对总 WPL 的贡献 = ${n.weight} × ${n.code.length} = ${n.weight * n.code.length}。所有叶子编码互不为前缀，可唯一解码！`
                : `由最小两棵子树合并而成，所有非叶子结点权值累加刚好等于整棵树的 WPL (${sim.wpl})！`,
              specs: [`最终哈夫曼树 WPL = ${sim.wpl}`, `总节点数 = 2×${sim.leafCount} - 1 = ${2 * sim.leafCount - 1}`],
              examTip: '哈夫曼树没有度为 1 的结点！WPL = ∑(叶权×深度) = ∑(非叶权值)！',
            }}
          />
        );
      })}

      <LabelBadge
        position={[0, 3.55, -0.3]}
        text={`哈夫曼最优前缀树 · 总 WPL = ${sim.wpl}`}
        subText={cur.note.slice(0, 26)}
        color={SIGNAL_COLORS.data}
        alwaysShow
      />
    </group>
  );
};

export const Ds3TreeScene: React.FC = () => {
  const mode = useAppStore((s) => s.dsTreeState.mode);
  if (mode === 'huffman') return <HuffmanView />;
  return <TraversalOrThreadView threaded={mode === 'threaded'} />;
};
