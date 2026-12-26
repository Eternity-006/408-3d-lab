import { CourseModuleMeta } from '../types/course';

export const DS_MODULES: CourseModuleMeta[] = [
  {
    id: 'ds_linear',
    subjectId: 'ds',
    code: 'DS01',
    title: '线性表与双指针（链表/顺序表）',
    shortTitle: '线性表',
    weightLabel: '约 6-8 分 · 41题常客',
    accent: '#059669',
    cameraPos: [0, 8.2, 18.8],
    cameraTarget: [0, 0.4, 0],
    tagline: '彻底搞定 41 题指针不迷路：原地逆置、快慢指针找中点与顺序表移位',
    summary:
      '408 第 41 题算法设计一半以上考线性表与数组双指针！本场景用 3D 悬空链表结点、真实翻转的立体指针箭头与同步高亮 C 代码，手把手带你追踪 pre/p/r 与 slow/fast 的每一步。',
    sections: [
      {
        title: '顺序表 vs 单链表核心对比',
        points: [
          '顺序表支持 O(1) 随机存取，但中间插入/删除需整体移动，平均移动 n/2（插入表长 n+1 种位置）',
          '链表插入/删除只需修改指针 O(1)（前提已找到前驱），但查找需 O(n) 顺序扫描',
          '带头结点单链表优势：统一首元结点与其余结点的插删操作，判空只需 L->next == NULL',
        ],
      },
      {
        title: '41 题满分三大黄金套路',
        points: [
          '原地逆置（头插法 / 三指针 pre, p, r）：修改 p->next 前必须先用 r = p->next 保存后继防断链！',
          '快慢指针（slow 走 1 步, fast 走 2 步）：找中点（2019 Q41）、找倒数第 k 个、Floyd 判环',
          '双/三指针合并与区间统计（2020 Q41 三元组最小距离：每次只移动三者中最小值的指针）',
        ],
      },
    ],
    formulas: [
      { label: '顺序表平均插入移动', expr: 'n / 2', note: '共 n+1 个合法插入位' },
      { label: '顺序表平均删除移动', expr: '(n - 1) / 2', note: '共 n 个合法删除位' },
      { label: '逆置时空复杂度', expr: '时间 O(n) · 空间 O(1)', note: '41 题最优解评分标准' },
    ],
    pitfalls: [
      {
        title: '改写 p->next 前忘了暂存后继 r = p->next！',
        detail: '一旦先执行 p->next = pre，整条剩余链表将彻底断链丢失（内存泄漏 + 段错误）。',
        level: 'high',
      },
      {
        title: '双链表插入新结点 s 时先改哪两条指针？',
        detail: '铁律：先连后继再断前驱（先写 s->next=p->next; p->next->prior=s; s->prior=p; p->next=s;）！',
        level: 'high',
      },
    ],
    bridges: [
      { target: 'ds_stack_kmp', label: '进入栈、队列与 KMP', reason: '看受限线性表如何玩转括号匹配与高效串匹配' },
      { target: 'ds_story', label: '★ 百万级搜索串联', reason: '看链表如何在最终分页输出阶段收尾' },
    ],
    defaultLabHint: '切换「原地逆置 / 快慢指针 / 顺序表插入」，逐步观察 3D 箭头翻转与 C 代码高亮！',
  },
  {
    id: 'ds_stack_kmp',
    subjectId: 'ds',
    code: 'DS02',
    title: '栈、循环队列与 KMP 串匹配',
    shortTitle: '栈队与KMP',
    weightLabel: '约 6-8 分 · 高频选择',
    accent: '#2563eb',
    cameraPos: [0, 8.8, 19.6],
    cameraTarget: [0, 0.5, 0],
    tagline: '一键治好手算 next / nextval 错位顽疾 + 3D 循环队列转盘与后缀栈',
    summary:
      '本模块三合一攻克数据结构选择题三大失分点：① KMP 1-based 双轨滑动匹配机（失配自动画出红色回跳弧线，对比 next 与 nextval）；② 立体弹匣栈中缀转后缀；③ 8 格循环队列转盘实时算判满/元素个数。',
    sections: [
      {
        title: '栈与合法出栈序列（卡特兰数）',
        points: [
          'n 个元素依次入栈，合法出栈序列总数 = 卡特兰数 Cₙ = C(2n, n) / (n + 1)',
          '中缀转后缀：操作数直出；遇 "(" 入栈；遇 ")" 弹出至 "("；运算符弹出优先级 ≥ 自身的栈顶后再入栈',
          '共享栈判满：top0 + 1 == top1（节省空间，两栈相向增长）',
        ],
      },
      {
        title: '循环队列判空/判满三大公式（牺牲一格法）',
        points: [
          '队空条件：front == rear',
          '队满条件：(rear + 1) % MaxSize == front',
          '当前元素个数：(rear - front + MaxSize) % MaxSize',
        ],
      },
      {
        title: 'KMP 1-based next 与 nextval（408 必考！）',
        points: [
          '408 统一采用 1-based 编号：next[1] = 0，next[2] = 1；next[j] = 「前 j-1 个字符的最长相等前后缀长度 + 1」',
          'nextval 修正规则：若 T[j] == T[next[j]]，则令 nextval[j] = nextval[next[j]]（跳过注定再失配的字符！）；否则 nextval[j] = next[j]',
          'KMP 时间复杂度 O(n + m)，主串指针 i 永不回溯！',
        ],
      },
    ],
    formulas: [
      { label: '卡特兰数', expr: 'Cₙ = C(2n, n) / (n + 1)', note: 'n=3→5, n=4→14, n=5→42' },
      { label: '循环队列长度', expr: '(rear - front + M) % M', note: '加 M 防负数取模！' },
      { label: 'KMP 复杂度', expr: 'O(n + m)', note: '朴素暴力为 O(n × m)' },
    ],
    pitfalls: [
      {
        title: '手算 nextval 忘了「递推传递」！',
        detail: '求 nextval[j] 当 T[j] == T[next[j]] 时，必须填 nextval[next[j]] 而不是 next[next[j]]！例："aaaab" 的 nextval 是 [0,0,0,0,4]！',
        level: 'high',
      },
      {
        title: '循环队列题目问 rear 指向「队尾元素」还是「队尾下一空位」',
        detail: '408 题干有时故意设 rear 指向队尾元素自身，判空/判满公式必须先代入小样例验证！',
        level: 'high',
      },
    ],
    bridges: [
      { target: 'ds_tree', label: '进入二叉树遍历', reason: '看栈与队列如何分别支撑递归遍历与层序 BFS' },
    ],
    defaultLabHint: '在「KMP 串匹配」里输入 "aaaab" 或 "abaabcac"，切换 next / nextval 看跳跃次数差异！',
  },
  {
    id: 'ds_tree',
    subjectId: 'ds',
    code: 'DS03',
    title: '二叉树、线索化与哈夫曼树',
    shortTitle: '树与哈夫曼',
    weightLabel: '约 8-10 分 · 核心',
    accent: '#0891b2',
    cameraPos: [0, 8.8, 19.6],
    cameraTarget: [0, 1.1, 0],
    tagline: '立体树架实时展示遍历调用栈、中序线索弧线与哈夫曼 WPL 构造',
    summary:
      '本模块覆盖二叉树全部核心结构：① 先/中/后/层序 4 种遍历 + 右侧同步栈/队塔；② 中序线索二叉树（虚线弧线标清 ltag/rtag 前驱后继）；③ 哈夫曼树自底向上合并过程与最优前缀编码表。',
    sections: [
      {
        title: '二叉树性质与遍历还原铁律',
        points: [
          '度关系铁律：n₀ = n₂ + 1（叶子数比度为 2 的结点多 1）',
          '含 n 个结点的二叉链表共有 n + 1 个空链域（刚好被线索二叉树用来存放前驱/后继线索！）',
          '遍历序列确定唯一二叉树：必须有「中序」搭配（先+中、后+中、层+中均可；仅先+后不唯一！）',
        ],
      },
      {
        title: '线索二叉树与森林转换',
        points: [
          'ltag=0 表左孩子，ltag=1 表前驱线索；rtag=0 表右孩子，rtag=1 表后继线索',
          '树/森林 → 二叉树口诀：「左孩子右兄弟」；森林先序 = 对应二叉树先序；森林后序 = 对应二叉树中序！',
        ],
      },
      {
        title: '哈夫曼树与前缀编码',
        points: [
          '每次选权值最小两棵树合并，不含度为 1 的结点；若初始 n 个叶子，总结点数 = 2n - 1',
          'WPL = ∑(叶权 × 深度) = 所有非叶子结点权值之和！',
          '哈夫曼编码是无二义性的「前缀编码」（任一编码不是另一编码的前缀）',
        ],
      },
    ],
    formulas: [
      { label: '叶子与度2关系', expr: 'n₀ = n₂ + 1', note: '空链域数 = n + 1' },
      { label: '哈夫曼总结点数', expr: '2n₀ - 1', note: 'n₀ 个叶，n₁ = 0' },
      { label: '带权路径长度', expr: 'WPL = ∑ wᵢ·lᵢ = ∑ 非叶权值', note: '两种算法互相验算！' },
    ],
    pitfalls: [
      {
        title: '后序线索二叉树找后继最难！',
        detail: '若无右子树可直接顺 rtag=1 找；若有右子树且本身是父的左孩子，则需回到父结点（三叉链表才能 O(1) 找）。',
        level: 'high',
      },
      {
        title: '混淆「树转二叉树后没有右孩子」的结点数',
        detail: '树中某结点只要有孩子就对应左孩子，没有右兄弟就无右孩子（整棵树根结点永远无右孩子！）。',
        level: 'medium',
      },
    ],
    bridges: [
      { target: 'ds_balanced', label: '进入 AVL / 红黑 / B 树', reason: '看查找树如何在动态插入下维持 O(log n) 高度' },
      { target: 'ds_sort', label: '对比堆排序双视图', reason: '理解完全二叉树如何用数组顺序存储' },
    ],
    defaultLabHint: '切换「哈夫曼树」输入自定义权值，一步步观看子树合并与 WPL 累加！',
  },
  {
    id: 'ds_balanced',
    subjectId: 'ds',
    code: 'DS04',
    title: '平衡树与 B 树 (AVL / 红黑 / B)',
    shortTitle: '平衡树/B树',
    weightLabel: '约 6-8 分 · 硬核王牌',
    accent: '#e11d48',
    cameraPos: [0, 8.8, 20.2],
    cameraTarget: [0, 1.0, 0],
    tagline: '攻克 408 最难三大树：AVL 四大旋转、红黑树 4 性质灯与 B 树满溢分裂',
    summary:
      '很多同学靠死背 rotations 和 B 树分裂公式，换组数据就错。本模块在 3D 空间真实演示 AVL LL/RR/LR/RL 旋转、红黑树变色/旋转修复（顶置四大性质实时 LED 灯）以及 3/4 阶 B 树槽盒满溢分裂上移！',
    sections: [
      {
        title: 'AVL 平衡二叉树（|BF| ≤ 1）',
        points: [
          '平衡因子 BF = 左子树高度 - 右子树高度，每个结点只能取 -1 / 0 / +1',
          'LL 右单旋、RR 左单旋；LR 先左旋左孩子再右旋根；RL 先右旋右孩子再左旋根',
          '高度为 h 的 AVL 树最少结点数：N₀=0, N₁=1, N₂=2, Nₕ = Nₕ₋₁ + Nₕ₋₂ + 1（类斐波那契！）',
        ],
      },
      {
        title: '红黑树（408 新大纲高频！）',
        points: [
          '口诀：「左根右、根叶黑、不红红、黑路同」——任意路径黑高相等，树高 h ≤ 2 log₂(n + 1)',
          '插入新结点默认涂「红」（不破坏黑路同！）；若父为红则冲突：叔红→父叔变黑爷变红上移；叔黑/空→旋转+变色',
          '工程取舍：AVL 严格平衡查找稍快但插删旋转多；红黑树插删旋转 ≤ 2~3 次，C++ map/Linux 广泛采用',
        ],
      },
      {
        title: 'm 阶 B 树（多路平衡查找树）',
        points: [
          '除根外，每个结点关键字数 ∈ [⌈m/2⌉ - 1, m - 1]，子树数 = 关键字数 + 1',
          '插入满溢（达到 m 个键）：取第 ⌈m/2⌉ 个键上移给父结点，左右裂成两个结点',
          'B 树所有叶子(失败结点)必在同一层；B+ 树所有关键字均出现在叶层并串成有序链表（更适合磁盘范围查询！）',
        ],
      },
    ],
    formulas: [
      { label: 'AVL 最少结点', expr: 'Nₕ = Nₕ₋₁ + Nₕ₋₂ + 1', note: 'N₃=4, N₄=7, N₅=12, N₆=20' },
      { label: '红黑树高上限', expr: 'h ≤ 2 · log₂(n + 1)', note: '最长路径 ≤ 2×最短路径' },
      { label: 'm 阶 B 树键范围', expr: '⌈m/2⌉ - 1 ≤ k ≤ m - 1', note: '根结点最少 1 个关键字' },
    ],
    pitfalls: [
      {
        title: 'LR/RL 旋转后谁当新根？',
        detail: '总是“孙子结点”被提拔当新根，原爷爷与爸爸分居左右！（如 30-10-20 旋转后 20 当根，左 10 右 30）。',
        level: 'high',
      },
      {
        title: 'B 树「叶子结点」与「外部失败结点」的定义歧义',
        detail: '408 教材中常把最底层非空终端结点称作叶子，其下 NULL 指针称失败结点；注意 n 个关键字对应 n+1 个失败结点！',
        level: 'high',
      },
    ],
    bridges: [
      { target: 'ds_search', label: '对比折半判定树与哈希', reason: '理解树形 O(log n) vs 散列 O(1) 的查表取舍' },
    ],
    defaultLabHint: '一键切换 LL/RR/LR/RL 预设看 AVL 失衡标红与提拔旋转，再切「红黑树」「B 树」体验完整修复！',
  },
  {
    id: 'ds_graph',
    subjectId: 'ds',
    code: 'DS05',
    title: '图算法全景（MST / 最短路 / AOE）',
    shortTitle: '图算法全景',
    weightLabel: '约 8-10 分 · 重中之重',
    accent: '#7c3aed',
    cameraPos: [0, 10.6, 17.8],
    cameraTarget: [0, 0.2, 0],
    tagline: '8 大必考图算法一站通：BFS/DFS、Prim/Kruskal、Dijkstra/Floyd、拓扑与关键路径',
    summary:
      '图是 408 压轴大题（41/42 题）的超级常客（2021 欧拉路径、2023 K顶点、2024 唯一拓扑序列！）。本场景用悬浮立体带权图同步演练全部 8 大图算法，点击任意顶点可直查 dist[]、path[] 或 ve/vl！',
    sections: [
      {
        title: '最小生成树与最短路径对比（高频选择）',
        points: [
          'Prim（加点法，O(|V|²)）：适合稠密图，边权不重复时 MST 唯一；无负权边限制',
          'Kruskal（加边法 + 并查集，O(|E|log|E|)）：适合稀疏图',
          'Dijkstra（单源最短路，O(|V|²)）：不允许负权边！每次锁定未定集合中 dist 最小的顶点',
          'Floyd（全源最短路，O(|V|³)）：允许负权边但不能有负权回路！',
        ],
      },
      {
        title: 'AOV 拓扑排序与 AOE 关键路径',
        points: [
          '拓扑排序可判断有向图是否有环（输出顶点数 < |V| 则有环）；若每轮队列里恰好只有 1 个顶点则拓扑序列唯一（2024 Q41！）',
          '关键路径：ve 正推取 max，vl 逆推取 min；e(a)=ve[u]，l(a)=vl[v]-w，e==l 的边为关键活动',
          '若有多条并行关键路径，只缩短其中一条不能缩短总工期！',
        ],
      },
    ],
    formulas: [
      { label: 'Prim / Kruskal', expr: 'O(|V|²) / O(|E|log|E|)', note: '稠密选 P，稀疏选 K' },
      { label: 'AOE 关键活动', expr: 'e = ve[u], l = vl[v]-w, 余量 d = l-e = 0', note: '正推 max / 逆推 min' },
      { label: '连通图最少边', expr: '无向 n-1 · 有向强连通 n', note: '确保连通最少 n(n-1)/2+1(无向)' },
    ],
    pitfalls: [
      {
        title: 'Dijkstra 不能处理负权边！',
        detail: '因为 Dijkstra 一旦把顶点标记为 final 就不再更新其最短路，若后续出现负权边会出错！',
        level: 'high',
      },
      {
        title: '缩短某条关键活动的工期，不一定能缩短整个工程总工期！',
        detail: '可能存在多条并行的关键路径，或者缩短过头导致原非关键路径变成新的瓶颈关键路径。',
        level: 'high',
      },
    ],
    bridges: [
      { target: 'ds_story', label: '★ 全书串联推荐引擎', reason: '看最短路径算法如何在真实推荐系统中运行' },
    ],
    defaultLabHint: '一键切换 8 大算法，重点在「AOE 关键路径」与「Dijkstra」中点击顶点看 dist/ve/vl！',
  },
  {
    id: 'ds_search',
    subjectId: 'ds',
    code: 'DS06',
    title: '折半判定树与散列表 ASL',
    shortTitle: '查找与哈希',
    weightLabel: '约 4-6 分 · 计算高频',
    accent: '#d97706',
    cameraPos: [0, 8.6, 19.8],
    cameraTarget: [0, 0.5, 0],
    tagline: '彻底分清 ASL_失败 的分母陷阱（模数 p vs 表长 m）与折半判定树形态',
    summary:
      '本模块专注解决查找板块两大经典计算坑：① 散列表冲突解决（线性探测 / 平方探测 / 拉链法），自动画探测跳跃弧线并严格按 408 规则以模数 p 作分母核算 ASL_失败；② 有序数组一键升维成 3D 折半判定树。',
    sections: [
      {
        title: '折半查找判定树',
        points: [
          '统一向下取整时：任意结点「右子树结点数 - 左子树结点数 = 0 或 1」；统一向上取整则相反',
          '折半判定树是一棵平衡二叉树，ASL_成功 ≈ log₂(n + 1) - 1',
          '有序链表无法做折半查找（不支持 O(1) 随机访问！）',
        ],
      },
      {
        title: '散列表与 ASL 计算铁律（世纪大坑！）',
        points: [
          '装填因子 α = 表中记录数 n / 散列表长度 m（α 越大冲突越多）',
          '开放定址法：ASL_失败 的分母是散列函数 H(key)=key%p 的模数 p（0..p-1），而不是表长 m！',
          '线性探测易产生“堆积/聚集”现象；平方探测可缓解但要求表长 m = 4k + 3 质数',
          '删除坑点：开放定址法不能直接物理清空元素，必须做逻辑删除标记（否则截断后续探测链！）',
        ],
      },
    ],
    formulas: [
      { label: '装填因子', expr: 'α = n / m', note: '表长 m，记录数 n' },
      { label: 'ASL_成功', expr: '(∑ 成功比较次数) / n', note: '分母为关键字总数 n' },
      { label: 'ASL_失败 (开放定址)', expr: '(∑ 从 0..p-1 到空槽次数) / p', note: '分母是模数 p！绝不是 m！' },
    ],
    pitfalls: [
      {
        title: '算 ASL_失败 时把分母误写成表长 m！',
        detail: '如 H(k) = k % 7 放在长度 11 的表里，初始散列地址只可能落在 0~6，因此 ASL_失败 必须对 0~6 求和并除以 7！',
        level: 'high',
      },
      {
        title: '查找失败时，遇「空槽」的那最后一次比较也要算入！',
        detail: '开放定址法下探测直到遇到空位置才确认不在表中，这个空位置的判断算 1 次比较。',
        level: 'high',
      },
    ],
    bridges: [
      { target: 'ds_balanced', label: '对比 AVL / B 树查找', reason: '理解静态 O(1) 散列与动态有序树索引的分工' },
    ],
    defaultLabHint: '把表长 m 设为 11、模数 p 设为 7，一眼看清哪些探测弧线跨越到了 7~10 号槽且分母仍取 7！',
  },
  {
    id: 'ds_sort',
    subjectId: 'ds',
    code: 'DS07',
    title: '八大排序与外部归并竞技场',
    shortTitle: '排序与归并',
    weightLabel: '约 6-8 分 · 核心',
    accent: '#059669',
    cameraPos: [0, 9.2, 20.4],
    cameraTarget: [0, 0.8, 0],
    tagline: '全 9 种排序算法 3D 柱阵 + 堆排序「树+数组双视图」+ 外部最佳归并树虚段计算',
    summary:
      '考研排序必考稳定性、每趟特征与复杂性！本场景覆盖全部 408 考纲算法（直接/折半插入、希尔、冒泡、严版快排、简单选择、堆排序双视图、二路归并、基数排序），并附带外部排序最佳 k 路归并虚段计算器。',
    sections: [
      {
        title: '稳定性口诀：「快些选一堆朋友聊天吧」不稳定！',
        points: [
          '不稳定（4个）：快速排序、希尔排序、简单选择排序、堆排序',
          '稳定（5个）：直接插入、折半插入、冒泡、二路归并、基数排序',
          '与初始序列无关的比较次数：简单选择排序、折半插入、二路归并',
        ],
      },
      {
        title: '每趟必能确定最终位置的元素（408 选择必考！）',
        points: [
          '交换类（冒泡、快排）与选择类（简单选择、堆排序）每一趟至少确定 1 个元素到达全局最终位置！',
          '直接插入、折半插入、希尔、归并在排序完成前，一般不能保证任意元素已处于最终位置',
          'Top-K 找最大/最小 K 个数：建大小为 K 的小根堆/大根堆，时间 O(n log K) 完胜全排序！',
        ],
      },
      {
        title: '外部排序与最佳 k 路归并树',
        points: [
          'k 路归并补虚段公式：若 (n - 1) % (k - 1) ≠ 0，则需补充虚段数 u = (k - 1) - (n - 1) % (k - 1)',
          '置换-选择排序生成长度不等的初始归并段，再结合败者树（k 路仅 ⌈log₂k⌉ 次比较）高效归并',
        ],
      },
    ],
    formulas: [
      { label: '快排最优/最坏', expr: 'O(nlogn) / O(n²)', note: '基本有序时最坏！' },
      { label: '建堆时间复杂度', expr: 'O(n)（不是 O(nlogn)！）', note: '堆排序总时间 O(nlogn)' },
      { label: '虚段补齐公式', expr: 'u = (k-1) - (n-1)%(k-1)', note: '当余数不为 0 时补充' },
    ],
    pitfalls: [
      {
        title: '初始序列已经基本有序时，快速排序反而是最慢的 O(n²)！',
        detail: '若固定选 A[low] 作枢轴，有序数组每次划分极度失衡，递归深度退化为 O(n)！',
        level: 'high',
      },
      {
        title: '把「建堆」时间误记为 O(n log n)',
        detail: '自底向上建堆（从 ⌊n/2⌋ 到 1 逐个下坠）总比较次数 ≤ 4n，严格为线性时间 O(n)！',
        level: 'high',
      },
    ],
    bridges: [
      { target: 'ds_tree', label: '对比哈夫曼树与最佳归并树', reason: '最佳 k 路归并树本质就是 k 叉哈夫曼树！' },
    ],
    defaultLabHint: '必看「堆排序」体验上方 3D 大根堆树 + 下方数组柱阵同步下坠交换，或切换「快排」看 low/high/pivot 标尺！',
  },
  {
    id: 'ds_story',
    subjectId: 'ds',
    code: 'LINK',
    title: '★ 一次百万级搜索与排序的一生',
    shortTitle: '数据结构串联',
    weightLabel: '融会贯通',
    accent: '#059669',
    cameraPos: [13.5, 10.2, 16.5],
    cameraTarget: [0, 0.4, 0],
    tagline: '用一次真实的电商搜索请求，把 408 数据结构全部 7 章算法焊成一条立体流水线',
    summary:
      '从用户输入搜索词那一刻起，后端依次调动 KMP 匹配、散列表缓存、B+ 树索引、折半查找、商品关系图最短路、AVL/红黑树库存更新、哈夫曼压缩、大根堆 Top-K 与快排精排、链表分页逆置！9 步全景漫游让你真正看懂“学数据结构到底有什么用”。',
    sections: [
      {
        title: '数据结构时空权衡三大总纲',
        points: [
          '数组/连续存储赢在缓存友好与 O(1) 随机存取；链表/指针赢在动态插删与 O(1) 改链',
          '平衡树(AVL/RB/B+)赢在有序区间检索与稳定 O(log n)；散列表赢在等值查找逼近 O(1)',
          'Top-K 优先用堆，大数据外存用归并，图关系推荐用 Dijkstra/BFS',
        ],
      },
    ],
    formulas: [
      { label: '全书流水线', expr: 'KMP → 散列 → B+树 → 折半 → 图最短路 → 红黑树 → 哈夫曼 → 堆/快排 → 链表', note: '覆盖 45 分全部核心考点' },
    ],
    pitfalls: [
      {
        title: '做 41 题设计算法时不要漏写时空复杂度分析！',
        detail: '408 第 41 题评分细则固定分三档：思想说明 + 完整代码（C/C++） + 时间与空间复杂度（通常各占 2 分）！',
        level: 'high',
      },
    ],
    bridges: [
      { target: 'ds_graph', label: '专项冲刺图算法', reason: '重温 Dijkstra / Kruskal / AOE 关键路径' },
      { target: 'ds_balanced', label: '专项冲刺平衡树', reason: '重温 AVL 四旋、红黑树与 B 树分裂' },
    ],
    defaultLabHint: '点击「自动漫游全流程」或逐步跳转 1~9 步，串起整本 408 数据结构！',
  },
];
