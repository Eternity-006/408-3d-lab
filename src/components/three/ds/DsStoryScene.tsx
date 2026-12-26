import React, { useEffect } from 'react';
import { useAppStore } from '../../../store/useAppStore';
import { DS_STORY_STEPS } from '../../../data/dsStorySteps';
import { SIGNAL_COLORS } from '../../../types/course';
import { LabelBadge, SignalPulse } from '../shared/HardwarePrimitives';
import { StudioBasePlate } from '../shared/NetworkPrimitives';
import {
  BPlusTreeTower3D,
  BufferConveyor3D,
  GraphConstellation3D,
  HashVault3D,
  HeapPyramid3D,
  KmpScanner3D,
} from '../shared/ConceptModels3D';

const StationTower: React.FC<{
  id: string;
  position: [number, number, number];
  code: string;
  label: string;
  subLabel: string;
  accent: string;
  highlighted: boolean;
  summary: string;
  specs: string[];
  examTip: string;
  jumpTo: 'ds_stack_kmp' | 'ds_search' | 'ds_balanced' | 'ds_graph' | 'ds_sort' | 'ds_linear';
}> = ({ id, position, code, label, subLabel, accent, highlighted, summary, specs, examTip, jumpTo }) => {
  const inspect = {
    id,
    title: label,
    badge: subLabel,
    accent,
    summary,
    specs,
    examTip,
    jumpToModule: jumpTo,
    jumpLabel: `进入 ${label} 专项实验`,
  };
  const common = { position, code, label, subLabel, accent, highlighted, inspect, scale: 1.16 };

  switch (code) {
    case 'KMP':
      return <KmpScanner3D {...common} />;
    case 'HASH':
      return <HashVault3D {...common} />;
    case 'B+TREE':
      return <BPlusTreeTower3D {...common} />;
    case 'GRAPH':
      return <GraphConstellation3D {...common} />;
    case 'HEAP':
      return <HeapPyramid3D {...common} />;
    default:
      return <BufferConveyor3D {...common} />;
  }
};

export const DsStoryScene: React.FC = () => {
  const { stepIndex, autoPlay } = useAppStore((s) => s.dsStoryState);
  const updateDsStory = useAppStore((s) => s.updateDsStory);
  const setCamera = useAppStore((s) => s.setCamera);

  const step = DS_STORY_STEPS[Math.min(stepIndex, DS_STORY_STEPS.length - 1)];

  useEffect(() => {
    setCamera(step.cameraPos, step.cameraTarget);
  }, [stepIndex, step.cameraPos, step.cameraTarget, setCamera]);

  useEffect(() => {
    if (!autoPlay) return;
    const id = window.setInterval(() => {
      updateDsStory({ stepIndex: (useAppStore.getState().dsStoryState.stepIndex + 1) % DS_STORY_STEPS.length });
    }, 4800);
    return () => window.clearInterval(id);
  }, [autoPlay, updateDsStory]);

  const hl = (n: string) => step.highlightNodes.includes(n);
  const pOn = (p: string) => step.activePaths.includes(p);

  return (
    <group>
      <StudioBasePlate size={[15.0, 0.24, 9.2]} title="408-DS  //  MILLION-SCALE SEARCH & SORT PIPELINE (CLICK ANY STATION)" />

      <StationTower
        id="ds-st-kmp"
        position={[-5.2, 0, 1.3]}
        code="KMP"
        label="KMP 串匹配"
        subLabel="O(n+m) nextval"
        accent={SIGNAL_COLORS.addr}
        highlighted={hl('kmp')}
        summary="用户输入关键词后，先用 KMP 线性时间过滤敏感词并匹配热搜前缀，主串指针 i 永不回溯。"
        specs={['1-based next[1]=0', 'nextval 消除冗余重复比较']}
        examTip="KMP 匹配阶段时间 O(n+m)，远优于暴力 O(nm)！"
        jumpTo="ds_stack_kmp"
      />

      <StationTower
        id="ds-st-hash"
        position={[-2.2, 0, -0.8]}
        code="HASH"
        label="散列缓存阵"
        subLabel="O(1) 探测"
        accent={SIGNAL_COLORS.ctrl}
        highlighted={hl('hash')}
        summary="优先查热点散列表缓存，通过线性探测/平方探测/拉链法解决冲突，命中即秒回。"
        specs={['装填因子 α = n/m', 'ASL_失败 分母取模数 p']}
        examTip="开放定址法删除须打逻辑删除标记，绝不能直接置空！"
        jumpTo="ds_search"
      />

      <StationTower
        id="ds-st-btree"
        position={[0.3, 0, 1.2]}
        code="B+TREE"
        label="B+ 树 / 红黑树"
        subLabel="平衡索引"
        accent={SIGNAL_COLORS.cache}
        highlighted={hl('btree')}
        summary="磁盘索引靠高扇出矮树高 B+ 树减少 I/O，内存实时库存靠红黑树维持「不红红、黑路同」稳定 O(log n)。"
        specs={['B 树键范围 [⌈m/2⌉-1, m-1]', '红黑树高 h ≤ 2log₂(n+1)']}
        examTip="B+ 树所有关键字均在叶层且串成有序链表，适合范围查询！"
        jumpTo="ds_balanced"
      />

      <StationTower
        id="ds-st-graph"
        position={[2.4, 0, -1.6]}
        code="GRAPH"
        label="商品图谱网络"
        subLabel="Dijkstra / 拓扑"
        accent={SIGNAL_COLORS.alert}
        highlighted={hl('graph')}
        summary="把用户-商品-类目建模为带权图，通过 Dijkstra 最短路或 BFS 找出关联推荐候选集。"
        specs={['稀疏图 Kruskal / 稠密图 Prim', 'AOE 关键活动 e == l']}
        examTip="Dijkstra 不支持负权边！"
        jumpTo="ds_graph"
      />

      <StationTower
        id="ds-st-heap"
        position={[4.2, 0, 1.2]}
        code="HEAP"
        label="Top-K 大根堆"
        subLabel="O(nlogK) + 快排"
        accent={SIGNAL_COLORS.data}
        highlighted={hl('heap')}
        summary="无需全排序！先用大小为 K 的堆筛出前 K 名，再用快速排序精排结果。"
        specs={['建堆时间 O(n)', '快排平均 O(nlogn)']}
        examTip="408 经典 42 题：海量数据选最小 K 个数用大小为 K 的大根堆！"
        jumpTo="ds_sort"
      />

      <StationTower
        id="ds-st-list"
        position={[5.6, 0, -1.2]}
        code="LIST"
        label="双指针链表"
        subLabel="O(1) 逆置分页"
        accent={SIGNAL_COLORS.addr}
        highlighted={hl('list')}
        summary="将最终结果封装为双向链表支持 O(1) 置顶、逆序翻转与流畅分页渲染。"
        specs={['三指针原地逆置空间 O(1)', '快慢指针找中点 O(n)']}
        examTip="修改 p->next 前必存 r = p->next！"
        jumpTo="ds_linear"
      />

      {/* Animated Pipeline Beams */}
      <SignalPulse points={[[-4.3, 0.45, 1.0], [-2.9, 0.45, -0.3]]} color={SIGNAL_COLORS.addr} active={pOn('kmp_hash')} speed={1.0} count={2} tubeRadius={0.036} />
      <SignalPulse points={[[-1.4, 0.45, -0.3], [-0.4, 0.45, 0.9]]} color={SIGNAL_COLORS.ctrl} active={pOn('hash_btree')} speed={1.0} count={2} tubeRadius={0.036} />
      <SignalPulse points={[[0.9, 0.45, 0.6], [1.8, 0.45, -1.0]]} color={SIGNAL_COLORS.cache} active={pOn('btree_graph')} speed={1.0} count={2} tubeRadius={0.036} />
      <SignalPulse points={[[3.0, 0.45, -1.0], [3.8, 0.45, 0.6]]} color={SIGNAL_COLORS.alert} active={pOn('graph_heap')} speed={1.0} count={2} tubeRadius={0.036} />
      <SignalPulse points={[[4.7, 0.45, 0.6], [5.3, 0.45, -0.6]]} color={SIGNAL_COLORS.data} active={pOn('heap_list')} speed={1.0} count={2} tubeRadius={0.036} />

      <LabelBadge
        position={[0.2, 4.25, -2.9]}
        text={`STEP ${step.index + 1}/9 · ${step.title}`}
        subText={step.subtitle}
        color={SIGNAL_COLORS.data}
        alwaysShow
      />
    </group>
  );
};
