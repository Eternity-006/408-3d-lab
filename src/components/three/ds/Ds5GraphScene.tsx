import React, { useMemo } from 'react';
import { useAppStore } from '../../../store/useAppStore';
import { simulateGraphAlgo } from '../../../utils/dsSim';
import { SIGNAL_COLORS } from '../../../types/course';
import { LabelBadge, SignalPulse } from '../shared/HardwarePrimitives';
import { StudioBasePlate } from '../shared/NetworkPrimitives';
import { DataNode3D, EdgeLink3D } from '../shared/DsPrimitives';

export const Ds5GraphScene: React.FC = () => {
  const { algo, step } = useAppStore((s) => s.dsGraphState);
  const sim = useMemo(() => simulateGraphAlgo(algo, 0), [algo]);
  const cur = sim.steps[Math.min(step, sim.steps.length - 1)];

  const vMap = useMemo(() => new Map(sim.vertices.map((v) => [v.id, v])), [sim.vertices]);

  return (
    <group>
      <StudioBasePlate
        size={[14.6, 0.22, 7.8]}
        title={`DS05  //  ${algo.toUpperCase()} GRAPH ALGORITHM PLAYGROUND (CLICK ANY VERTEX)`}
      />

      {/* Graph Edges */}
      {sim.edges.map((e) => {
        const u = vMap.get(e.u)!;
        const v = vMap.get(e.v)!;
        const isAct = cur.activeEdges.includes(e.id);
        const isTree = cur.treeOrPathEdges.includes(e.id);
        const isCrit = algo === 'aoe' && sim.aoeSummary?.criticalEdgeIds.includes(e.id) && step >= sim.steps.length - 1;
        const color = isCrit
          ? SIGNAL_COLORS.alert
          : isAct
            ? SIGNAL_COLORS.ctrl
            : isTree
              ? SIGNAL_COLORS.data
              : '#94a3b8';

        return (
          <group key={e.id}>
            <EdgeLink3D
              from={[u.x, 0.55, u.z]}
              to={[v.x, 0.55, v.z]}
              color={color}
              directed={sim.directed}
              weight={`${e.w}`}
              highlighted={Boolean(isAct || isTree || isCrit)}
            />
            {(isAct || isCrit) && (
              <SignalPulse
                points={[
                  [u.x, 0.62, u.z],
                  [v.x, 0.62, v.z],
                ]}
                color={isCrit ? SIGNAL_COLORS.alert : SIGNAL_COLORS.ctrl}
                speed={1.0}
                count={2}
                tubeRadius={0.03}
              />
            )}
          </group>
        );
      })}

      {/* Graph Vertices (All Clickable!) */}
      {sim.vertices.map((v) => {
        const isCur = cur.activeVertex === v.id;
        const isVis = cur.visitedVertices.includes(v.id);
        const accent = isCur ? SIGNAL_COLORS.alert : isVis ? SIGNAL_COLORS.data : SIGNAL_COLORS.addr;

        const aoe = sim.aoeSummary;
        const distVal = cur.dist?.[v.id];
        const sub =
          algo === 'aoe' && aoe
            ? `${aoe.ve[v.id]}/${aoe.vl[v.id]}`
            : algo === 'dijkstra' && distVal !== undefined
              ? distVal >= 999
                ? 'd=INF'
                : `d=${distVal}`
              : undefined;

        const degreeIn = sim.edges.filter((e) => e.v === v.id).length;
        const degreeOut = sim.edges.filter((e) => e.u === v.id).length;

        return (
          <DataNode3D
            key={v.id}
            position={[v.x, 0.55, v.z]}
            value={v.label}
            subText={sub}
            accent={accent}
            kind="puck"
            highlighted={isCur || isVis}
            scale={1.15}
            inspect={{
              id: `g-v-${v.id}`,
              title: `图顶点 ${v.label}${sim.directed ? `（入度 ${degreeIn} / 出度 ${degreeOut}）` : `（度 ${degreeIn + degreeOut}）`}`,
              badge: `${algo.toUpperCase()} · ${isVis ? '已访问/确定' : '未确定'}`,
              accent,
              summary:
                algo === 'aoe' && aoe
                  ? `AOE 事件 ${v.label}：最早发生时间 ve=${aoe.ve[v.id]}，最迟发生时间 vl=${aoe.vl[v.id]}。${aoe.ve[v.id] === aoe.vl[v.id] ? '余量为 0，位于关键路径上！' : `时间余量 = ${aoe.vl[v.id] - aoe.ve[v.id]}。`}`
                  : algo === 'dijkstra' && cur.dist
                    ? `当前从 V0 到 ${v.label} 的最短距离估计 dist=${cur.dist[v.id] >= 999 ? '∞' : cur.dist[v.id]}，前驱顶点 path=${cur.path?.[v.id] === -1 ? '无' : `V${cur.path?.[v.id]}`}。`
                    : `点击左侧/右侧算法切换按钮对比 BFS/DFS/Prim/Kruskal/Dijkstra/Floyd/拓扑/AOE 行为差异。`,
              specs: [
                sim.directed ? `有向图 DAG（邻接矩阵第 ${v.id} 行和=出度，第 ${v.id} 列和=入度）` : `无向带权连通图（6 顶点 9 条边）`,
                cur.mstWeight !== undefined ? `当前 MST 累计权值：${cur.mstWeight}` : algo === 'aoe' && aoe ? `工程总工期：${aoe.projectDuration}` : `已遍历顶点数：${cur.visitedVertices.length}/6`,
              ],
              examTip:
                algo === 'aoe'
                  ? '关键活动满足 e(a) == l(a)，但只有同时缩短所有并行关键路径才可缩短总工期！'
                  : algo === 'dijkstra'
                    ? 'Dijkstra 不能处理负权边！'
                    : algo === 'topo'
                      ? '2024 Q41：若每轮队列里恰好只有 1 个入度 0 顶点，则拓扑序列唯一！'
                      : '边稀疏选 Kruskal，边稠密选 Prim！',
            }}
          />
        );
      })}

      <LabelBadge
        position={[0, 2.75, -2.5]}
        text={`${algo.toUpperCase()} · 步骤 ${step + 1}/${sim.steps.length}${cur.mstWeight !== undefined ? ` · MST 权=${cur.mstWeight}` : algo === 'aoe' && sim.aoeSummary ? ` · 总工期=${sim.aoeSummary.projectDuration}` : ''}`}
        subText={cur.note.slice(0, 28)}
        color={algo === 'aoe' ? SIGNAL_COLORS.alert : SIGNAL_COLORS.cache}
        alwaysShow
      />
    </group>
  );
};
