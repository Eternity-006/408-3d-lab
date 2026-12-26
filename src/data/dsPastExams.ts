import { PastExamPreset } from './pastExams';
import { useAppStore } from '../store/useAppStore';
import { DsModuleId } from '../types/course';

function launchDsExam(examId: string, moduleId: DsModuleId, setupFn: () => void) {
  const s = useAppStore.getState();
  s.setActiveSubject('ds');
  setupFn();
  s.setActiveExamId(examId);
  s.setPastExamsModalOpen(false);
  s.setActiveModule(moduleId, 'lab');
}

export const DS_PAST_EXAMS: PastExamPreset[] = [
  {
    id: 'ds-exam-2025-41',
    year: 2025,
    qNum: '第 41/42 题',
    title: '线性表/数组双指针 O(n) 最优解 + 平衡树/排序综合',
    targetModule: 'ds_linear',
    accent: '#059669',
    tags: ['双指针', 'O(n) 时间', 'O(1) 空间', '平衡树/堆'],
    setup:
      '408 算法设计压轴题高度聚焦「线性扫描双指针」「单/双链表原地指针操作」「图邻接矩阵遍历」与「大根堆/快速排序思想」，要求写出思想、完整 C 代码并分析时空复杂度。',
    codeSnippet: `// 41题万能检查清单：
// 1. 边界判断：空表 / 单结点 / 越界
// 2. 改指针前先存后继 r = p->next
// 3. 明确写出时间复杂度 O(...) 与空间复杂度 O(...)`,
    subQuestions: [
      {
        q: '① 链表原地操作拿满 15 分的关键是什么？',
        a: '优先用双指针/三指针实现时间 O(n)、空间 O(1) 原地操作，避免随意开辟辅助数组扣分。',
      },
      {
        q: '② 遇到“从海量数据找前 K 大/小”首选哪种结构？',
        a: '维护大小为 K 的小根堆（找前 K 大）或大根堆（找前 K 小），时间复杂度仅 O(n log K)！',
      },
    ],
    actions: [
      {
        label: '载入 3D 链表原地逆置沙盘',
        accent: 'emerald',
        run: () =>
          launchDsExam('ds-exam-2025-41', 'ds_linear', () => {
            useAppStore.getState().updateDsLinear({ mode: 'reverse', step: 2 });
          }),
      },
      {
        label: '载入 3D 大根堆 Top-K 双视图',
        accent: 'sky',
        run: () =>
          launchDsExam('ds-exam-2025-41', 'ds_sort', () => {
            useAppStore.getState().updateDsSort({ algo: 'heap', step: 3 });
          }),
      },
    ],
  },
  {
    id: 'ds-exam-2024-41',
    year: 2024,
    qNum: '第 41 题',
    title: '判定有向图是否存在「唯一」拓扑序列（uniquely）',
    targetModule: 'ds_graph',
    accent: '#7c3aed',
    tags: ['邻接矩阵', '拓扑排序', '唯一性判定', '15分满分模板'],
    setup:
      '已知有向图采用邻接矩阵存储，要求编写算法 `int uniquely(MGraph G)`：若图 G 存在唯一的拓扑序列则返回 1，否则返回 0。',
    codeSnippet: `int uniquely(MGraph G) {
  int indeg[MAXV] = {0};
  for (int i = 0; i < G.numVertices; i++)
    for (int j = 0; j < G.numVertices; j++)
      indeg[j] += G.Edge[i][j];
  for (int cnt = 0; cnt < G.numVertices; cnt++) {
    int zeroCnt = 0, u = -1;
    for (int i = 0; i < G.numVertices; i++)
      if (indeg[i] == 0) { zeroCnt++; u = i; }
    if (zeroCnt != 1) return 0; // 多于1个(不唯一)或0个(有环)！
    indeg[u] = -1;
    for (int j = 0; j < G.numVertices; j++)
      if (G.Edge[u][j]) indeg[j]--;
  }
  return 1;
}`,
    subQuestions: [
      {
        q: '① 判定拓扑序列“唯一”的充要条件是什么？',
        a: '拓扑排序的每一轮中，当前入度为 0 的未输出顶点数量必须「恰好等于 1」！（等于 0 说明有环，大于 1 说明可选顺序不唯一）。',
      },
      {
        q: '② 邻接矩阵下的时间与空间复杂度？',
        a: '统计入度 O(|V|²)，外循环 |V| 次内扫找唯一 0 入度与更新出边均为 O(|V|)，总时间 O(|V|²)，辅助空间 O(|V|)。',
      },
    ],
    actions: [
      {
        label: '载入 3D 拓扑排序沙盘',
        accent: 'purple',
        run: () =>
          launchDsExam('ds-exam-2024-41', 'ds_graph', () => {
            useAppStore.getState().updateDsGraph({ algo: 'topo', step: 1 });
          }),
      },
    ],
  },
  {
    id: 'ds-exam-2023-41',
    year: 2023,
    qNum: '第 41 题',
    title: '有向图 K 顶点计数（出度 > 入度的顶点）',
    targetModule: 'ds_graph',
    accent: '#2563eb',
    tags: ['邻接矩阵', '出度/入度', '图基础遍历'],
    setup:
      '将有向图中「出度大于入度」的顶点称为 K 顶点。给定邻接矩阵存储的 G，设计函数 `int printVertices(MGraph G)` 输出全部 K 顶点并返回其个数。',
    codeSnippet: `int printVertices(MGraph G) {
  int count = 0;
  for (int i = 0; i < G.numVertices; i++) {
    int outDeg = 0, inDeg = 0;
    for (int j = 0; j < G.numVertices; j++) {
      outDeg += G.Edge[i][j]; // 第 i 行之和 = 出度
      inDeg  += G.Edge[j][i]; // 第 i 列之和 = 入度
    }
    if (outDeg > inDeg) { printf("%c ", G.VerticesList[i]); count++; }
  }
  return count;
}`,
    subQuestions: [
      {
        q: '① 邻接矩阵中如何快速读取顶点 i 的出度和入度？',
        a: '出度 = 第 i 行非零元素个数；入度 = 第 i 列非零元素个数！时间 O(|V|²)，空间 O(1)。',
      },
    ],
    actions: [
      {
        label: '载入 3D 有向图 AOE / 拓扑视角',
        accent: 'sky',
        run: () =>
          launchDsExam('ds-exam-2023-41', 'ds_graph', () => {
            useAppStore.getState().updateDsGraph({ algo: 'aoe', step: 2 });
          }),
      },
    ],
  },
  {
    id: 'ds-exam-2022-41',
    year: 2022,
    qNum: '第 41/42 题',
    title: '顺序存储二叉树判 BST（41题）+ 10万数据找最小 10 个数（42题）',
    targetModule: 'ds_sort',
    accent: '#d97706',
    tags: ['BST 中序递增', '顺序存储', '大根堆 Top-K'],
    setup:
      '41题给出顺序数组 SqBiTree（-1 表空），判断其是否为二叉排序树(BST)；42题在 100000 个无序数中选出最小的 10 个数，比较插入/选择/归并/大根堆复杂度。',
    codeSnippet: `// 41题核心：中序遍历全局前驱 pre 严格递增！
bool isBST(SqBiTree T, int k, int &pre) {
  if (k >= T.ElemNum || T.SqBiTNode[k] == -1) return true;
  if (!isBST(T, 2 * k + 1, pre)) return false;
  if (T.SqBiTNode[k] <= pre) return false;
  pre = T.SqBiTNode[k];
  return isBST(T, 2 * k + 2, pre);
}`,
    subQuestions: [
      {
        q: '① 顺序存储判 BST 最易踩的坑是什么？',
        a: '不能只比较“左孩子 < 根 < 右孩子”！必须保证左子树所有结点 < 根 < 右子树所有结点（中序严格递增或传递区间 (min, max)）！',
      },
      {
        q: '② 从 10 万个数中选最小的 10 个数，用大根堆还是小根堆？',
        a: '用大小为 10 的「大根堆」！每次新元素 < 堆顶(当前第10小)时替换堆顶并下坠调整，总时间 O(n log 10) ≈ O(n)，额外空间仅 O(1)！',
      },
    ],
    actions: [
      {
        label: '载入 3D 堆排序（树+数组双视图）',
        accent: 'amber',
        run: () =>
          launchDsExam('ds-exam-2022-41', 'ds_sort', () => {
            useAppStore.getState().updateDsSort({ algo: 'heap', step: 2 });
          }),
      },
      {
        label: '载入 3D 二叉树中序遍历',
        accent: 'emerald',
        run: () =>
          launchDsExam('ds-exam-2022-41', 'ds_tree', () => {
            useAppStore.getState().updateDsTree({ mode: 'traversal', travOrder: 'in', travStep: 3 });
          }),
      },
    ],
  },
  {
    id: 'ds-exam-2021-41',
    year: 2021,
    qNum: '第 41 题',
    title: '判定连通无向图是否存在 EL 路径（欧拉路径）',
    targetModule: 'ds_graph',
    accent: '#e11d48',
    tags: ['欧拉路径 EL', '奇数度顶点', '无向图矩阵'],
    setup:
      '定义 EL 路径为不重复地经过图中每条边恰好一次的路径。判定连通无向图 G 是否存在 EL 路径，返回 1 或 0。',
    codeSnippet: `int IsExistEL(MGraph G) {
  int oddCnt = 0;
  for (int i = 0; i < G.numVertices; i++) {
    int deg = 0;
    for (int j = 0; j < G.numVertices; j++) deg += G.Edge[i][j];
    if (deg % 2 == 1) oddCnt++;
  }
  return (oddCnt == 0 || oddCnt == 2) ? 1 : 0;
}`,
    subQuestions: [
      {
        q: '① 连通无向图存在欧拉路径(EL)与欧拉回路的充要条件？',
        a: '存在 EL 路径：奇数度顶点个数为 0 或 2；存在欧拉回路（起点=终点）：奇数度顶点个数必须为 0（全部为偶数度）。',
      },
    ],
    actions: [
      {
        label: '载入 3D 无向带权图 Kruskal/MST',
        accent: 'rose',
        run: () =>
          launchDsExam('ds-exam-2021-41', 'ds_graph', () => {
            useAppStore.getState().updateDsGraph({ algo: 'kruskal', step: 3 });
          }),
      },
    ],
  },
  {
    id: 'ds-exam-2020-41',
    year: 2020,
    qNum: '第 41 题',
    title: '三元组的最小距离 D = |a-b| + |b-c| + |c-a|（三指针 O(n)）',
    targetModule: 'ds_linear',
    accent: '#0891b2',
    tags: ['升序数组', '三指针贪心', 'O(n1+n2+n3)'],
    setup:
      '给定三个升序排列的整数数组 S1, S2, S3，从各数组中选一元素组成三元组 (a, b, c)，求最小距离 D = |a-b| + |b-c| + |c-a|。',
    codeSnippet: `// 核心数学化简：D = 2 * (max(a,b,c) - min(a,b,c))！
// 贪心策略：每轮只让「当前最小元素」所在数组下标 +1！
while (i < n1 && j < n2 && k < n3) {
  int D = abs(S1[i]-S2[j]) + abs(S2[j]-S3[k]) + abs(S3[k]-S1[i]);
  if (D < D_min) D_min = D;
  if (S1[i] <= S2[j] && S1[i] <= S3[k]) i++;
  else if (S2[j] <= S1[i] && S2[j] <= S3[k]) j++;
  else k++;
}`,
    subQuestions: [
      {
        q: '① 为什么只移动最小值指针而不移动最大值指针？',
        a: '因为 D = 2×(max - min)，数组升序：增大 max 只会让区间更宽、距离变大；只有尝试增大 min 才可能缩短 max - min！',
      },
    ],
    actions: [
      {
        label: '载入 3D 双指针快慢追踪沙盘',
        accent: 'sky',
        run: () =>
          launchDsExam('ds-exam-2020-41', 'ds_linear', () => {
            useAppStore.getState().updateDsLinear({ mode: 'midpoint', step: 1 });
          }),
      },
    ],
  },
];
