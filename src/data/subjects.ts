import { SubjectInfo } from '../types/course';

export const SUBJECTS: SubjectInfo[] = [
  {
    id: 'coa',
    shortName: '计组',
    name: '计算机组成原理',
    status: 'ready',
    accent: '#38bdf8',
    summary: '45分 · 完整 3D 硬件沙盘 + 7 大章节 + 全书串联已就绪',
    plannedHighlights: [
      '冯·诺依曼 3D 主板与爆炸拆解',
      'IEEE 754 与补码溢出标志位实验室',
      'Cache / TLB / 多体交叉全链路模拟',
      '5 级流水线旁路转发与时空图',
    ],
  },
  {
    id: 'ds',
    shortName: '数据结构',
    name: '数据结构',
    status: 'ready',
    accent: '#059669',
    summary: '45分 · 完整 3D 树旋转 / 图算法 / KMP / 八大排序 + C 代码同步高亮已就绪',
    plannedHighlights: [
      'AVL / 红黑树 3D 自动旋转与 B 树分裂',
      'Dijkstra / Kruskal / 拓扑排序 / AOE 关键路径',
      'KMP next / nextval 双轨滑动匹配与循环队列',
      '快速排序与堆排序双视图三维柱阵 + C 代码高亮',
    ],
  },
  {
    id: 'os',
    shortName: '操作系统',
    name: '操作系统',
    status: 'ready',
    accent: '#7c3aed',
    summary: '35分 · 完整 3D 进程调度 / PV 同步 / 银行家 / 页面置换 / i-node 与磁盘调度已就绪',
    plannedHighlights: [
      '进程五状态 3D 迁移机与 CPU 调度甘特图',
      'PV 信号量同步互斥闸门与死锁反例演示',
      '银行家算法安全性序列三维校验台',
      'OPT / FIFO(Belady) / LRU / Clock 与 i-node 混合索引',
    ],
  },
  {
    id: 'cn',
    shortName: '计网',
    name: '计算机网络',
    status: 'ready',
    accent: '#2563eb',
    summary: '25分 · 完整 3D 协议与网络拓扑沙盘 + 6 大章节 + 全网串联已就绪',
    plannedHighlights: [
      '五层协议玻璃塔 3D 封装与解封装',
      '滑动窗口 GBN/SR 丢包 + CSMA/CD 碰撞波',
      'CIDR 最长前缀匹配 + IPv4 3D MTU 分片',
      'TCP 三次握手状态塔 + Reno 拥塞控制 3D 地形',
    ],
  },
];
