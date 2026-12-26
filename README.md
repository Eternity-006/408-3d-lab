<div align="center">

# 408 考研全科 3D 交互式实验室

**把《计组 · 数据结构 · 操作系统 · 计算机网络》四本书，变成一座可旋转、可点击、可仿真的 3D 架构沙盘。**

![React](https://img.shields.io/badge/React-18.3-61dafb?style=flat-square&logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5.6-3178c6?style=flat-square&logo=typescript&logoColor=white)
![Three.js](https://img.shields.io/badge/Three.js-0.169-000000?style=flat-square&logo=three.js&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-6.4-646cff?style=flat-square&logo=vite&logoColor=white)
![Coverage](https://img.shields.io/badge/408%20全四科-150%2F150%20分-10b981?style=flat-square)
![License](https://img.shields.io/badge/License-MIT-blue?style=flat-square)

[**🚀 在线体验（GitHub Pages）**](https://eternity-006.github.io/408-3d-lab/) · [核心亮点](#-核心亮点) · [四科 31 模块一览](#-四科-31-个-3d-交互模块一览) · [截图预览](#-界面预览) · [本地运行](#-本地开发与构建) · [部署上线](#-部署指南)

</div>

---

## 为什么做这个项目？

很多备考 **408 计算机学科专业基础综合** 的同学都有同样的痛点：四本书过了一遍，但知识是**割裂且静态**的——背了 Cache 组相联却想象不出 TLB 与页表怎么联查；记了 TCP 三次握手却看不见 `cwnd` 与 `rwnd` 的动态博弈；刷了 AVL 和 B+ 树却感受不到为什么数据库索引要对齐操作系统的 4KB 磁盘块。

本项目用 **React + TypeScript + Three.js（React Three Fiber）** 在浏览器里从零构建了 **31 个 3D 交互实验场景**、**7 套纯前端真实仿真引擎**、**24 套 2020–2025 历年真题联动演练** 和 **134 道高频闪卡**，并设计了一座把四科彻底打通的 **「150ms 搜索的一生」四岛 3D 全景沙盘**。

> **零后端 · 零外链 CDN · 离线可跑 · PC 与手机浏览器双端适配**。

---

## 界面预览

<table>
  <tr>
    <td width="74%" align="center">
      <img src="docs/screenshots/desktop-grand-408.png" alt="桌面端 408 四科融汇 3D 全景沙盘" />
      <br /><sub><b>桌面端（1440×900）</b> · 四科融汇 3D 全景沙盘 + GLSL 流体凹凸背景 + 跨科联动指示灯条</sub>
    </td>
    <td width="26%" align="center">
      <img src="docs/screenshots/mobile-grand-408.png" alt="手机端 390x844 竖屏适配" />
      <br /><sub><b>手机端（390×844）</b> · 底部 Dock + 抽屉目录 + Bottom Sheet</sub>
    </td>
  </tr>
</table>

---

## 核心亮点

- **★ 408 四科融汇 3D 全景沙盘（`grand_408`）**
  - 以「浏览器按下回车搜索 `avl` 的 **150ms** 完整一生」为主线，串联左下 **计组硬件岛**、左上 **OS 内核岛**、中央 **计网跨机桥** 与右侧 **DS 云端算法岛**。
  - 12 步时间轴（含 `COA×OS`、`COA×CN`、`OS×DS`、`DS×COA`、`CN×OS×COA` 跨科协同高亮）、**全景鸟瞰 / 镜头跟随** 双模式、每步附「为什么 408 要考这门课？」洞察卡片与 6 道综合压轴闪卡。
- **11 套概念专属 3D 雕塑模型 + 立体直立文字**
  - 告别“千物一方块”：为 `KMP` 光学扫描轨、`HASH` 三层抽屉桶柜、`B+TREE` 金链高扇出塔、`GRAPH` 旋转星座盘、`HEAP` Top-K 棱锥、`PCB` 调度转轮塔、`VMEM` 虚存页表架+Clock 指针、`PV` 红绿灯机械闸机、`i-node` 八角金库塔、`BANKER` 银行金库门、`BUF` 双轨输送带分别独立建模。
  - 关键数值、边权、帧号与芯片代号统一采用 **`<Billboard>` 直立描边文字或斜面铭牌**，无需切换俯视角也能在 3/4 视角一眼看清。
- **点击即查（Global Click-to-Inspect）**
  - 点击任意 3D 硬件、路由器、结点或芯片即可弹出毛玻璃说明卡，展示核心机制、408 高频坑点与一键跳章按钮。
- **备考提效全家桶**
  - **全局速查（`Ctrl+K` / `Cmd+K`）**：实时模糊检索全站 **214 条**内容（31 章节、全部必背公式、高频易错点与 24 套真题），回车直达或一键载入真题 3D 沙盘。
  - **错题本 & 薄弱章节专刷**：基于 `LocalStorage` 持久化做题记录与掌握度（`已掌握 / 模糊 / 遗忘`），错题弹窗内重做答对即实时移出（“已攻克”），无错题时自动推荐四科压轴精选。
  - **近五年真题 3D 联动（2020–2025）**：每科 6 套、共 24 套真题，支持一键将题目参数注入 3D 仿真器现场演示。
- **极简审美 & 跨端体验**
  - **浅色极简（默认）/ 深色实验室**双主题无缝切换，随学科动态变换主题色（蓝 / 绿 / 紫 / 琥珀 / 靛紫）。
  - **GLSL 交互式流体凹凸地面**：鼠标/手指轻扫背景触发弹簧阻尼隆起与 12 槽同心涟漪波纹（带底座防穿模椭圆掩码与开关按钮）。
  - **手机 & 平板完整适配**：`100dvh` 动态视口、安全区适配、左滑抽屉目录（内嵌四科切换）、底部弹性 Bottom Sheet、触控防手势冲突锁定及移动端 DPR/阴影自适应降载。

---

## 四科 31 个 3D 交互模块一览

| 科目 | 分值 | 模块数 | 闪卡 | 真题 | 核心 3D 实验与仿真亮点 |
| --- | :---: | :---: | :---: | :---: | --- |
| **★ 四科融汇全景** | 总融汇 | 1 | 6 | — | 150ms 搜索 `avl` 的一生 · 四岛 3D 沙盘 · 12 步跨科联动 |
| **计算机组成原理 (COA)** | 45 分 | 8 | 32 | 6 套 | 主板爆炸拆解、补码/IEEE 754/Booth、Cache 映射与写策略/TLB/低位交叉、寻址与大小端、5 级流水线旁路转发、总线仲裁、中断嵌套与 DMA 周期挪用、全书串联 |
| **数据结构 (DS)** | 45 分 | 8 | 36 | 6 套 | 顺序表/链表指针动画、KMP `next`/`nextval` 与循环队列、树遍历与哈夫曼、AVL/红黑树/B 树旋转分裂、Dijkstra/Kruskal/拓扑/AOE、散列表 ASL 与折半判定树、八大排序三维柱阵 + **C 代码同步高亮**、全书串联 |
| **操作系统 (OS)** | 35 分 | 7 | 32 | 6 套 | 进程五状态跃迁与 CPU 调度甘特图、PV 信号量（含死锁反例）与哲学家餐桌、银行家安全序列、OPT/FIFO(Belady)/LRU/Clock 页置换与动态分区、UNIX i-node 多级索引与 SCAN/LOOK 磁盘调度、双缓冲/SPOOLing、全书串联 |
| **计算机网络 (CN)** | 25 分 | 7 | 28 | 6 套 | 五层协议玻璃塔封装解封装、曼彻斯特编码与奈奎斯特/香农极限、GBN/SR 滑动窗口丢包与 CSMA/CD 碰撞、CIDR 最长前缀/IPv4 8B 分片/NAT、TCP 三次握手/四次挥手与 Reno 拥塞曲线、DNS 迭代与 HTTP 流水线、全网串联 |
| **合计** | **150 分** | **31** | **134** | **24 套** | 涵盖 `109` 个源码文件（约 `27.4k` 行 TypeScript/TSX） |

---

## 技术栈与项目结构

- **核心框架**：React 18.3 · TypeScript 5.6 · Vite 6.4 · Tailwind CSS 3.4 · Zustand 5
- **3D 与渲染**：Three.js 0.169 · `@react-three/fiber` 8.17 · `@react-three/drei` 9.114 · 自定义 GLSL 着色器 · `ACESFilmicToneMapping` · 程序化 `<Environment>` 柔光箱（无外部 HDR/纹理依赖）
- **图表与图标**：`lucide-react` · 定制 SVG 进度环与甘特/波形可视化

```text
├── deploy/
│   ├── DEPLOY_ALIYUN.md        # 阿里云 ECS 静态部署指南
│   └── nginx.conf              # 含 Gzip 与强缓存策略的 Nginx 配置
├── docs/screenshots/           # README 桌面端与手机端实拍图
├── src/
│   ├── components/
│   │   ├── layout/             # TopNavbar、LeftSidebar、RightInspector、MobileBottomDock、四大弹窗
│   │   ├── labs/               # 四科 31 个交互实验控制面板 + CodeStepperBox（C 代码高亮）
│   │   └── three/
│   │       ├── shared/         # HardwarePrimitives、NetworkPrimitives、DsPrimitives、ConceptModels3D、FluidStudioFloor、CameraRig
│   │       ├── scenes/         # COA 计组 8 场景
│   │       ├── ds/             # DS 数据结构 8 场景
│   │       ├── os/             # OS 操作系统 7 场景
│   │       ├── cn/             # CN 计算机网络 7 场景
│   │       ├── Grand408Scene.tsx
│   │       └── SceneCanvas.tsx
│   ├── data/                   # 考纲串讲、公式、易错点、134 道闪卡、24 套真题预设
│   ├── store/useAppStore.ts    # Zustand 全局状态 + LocalStorage 持久化
│   ├── types/course.ts         # 全站类型定义
│   └── utils/                  # 7 大纯前端 408 仿真引擎（binaryMath/cacheSim/pipelineSim/interruptSim/cnSim/dsSim/osSim）
├── index.html
├── tailwind.config.js
└── vite.config.ts              # 已配置 vendor 分包（three / react / icons）
```

---

## 本地开发与构建

环境要求：Node.js `>= 18`

```bash
# 1. 安装依赖
npm install

# 2. 启动本地开发服务器（默认 http://localhost:5173/）
npm run dev

# 3. 类型检查 + 生产打包（输出至 dist/）
npm run build

# 4. 本地预览生产包
npm run preview
```

---

## 部署指南

本项目为**纯前端静态站点**，打包后可直接托管到任意静态服务器或平台：

- **GitHub Pages（已配置自动部署）**：已内置 [`.github/workflows/pages.yml`](.github/workflows/pages.yml)，每次推送 `main` 分支后自动以 `VITE_BASE_PATH=/408-3d-lab/` 构建并发布至 <https://eternity-006.github.io/408-3d-lab/>（首次使用请在仓库 `Settings → Pages → Source` 选择 **GitHub Actions**）。
- **阿里云 ECS + Nginx（推荐国内访问）**：详见 [deploy/DEPLOY_ALIYUN.md](deploy/DEPLOY_ALIYUN.md)，已内置开启 Gzip 与静态资源 1 年强缓存的 [deploy/nginx.conf](deploy/nginx.conf)。
- **Vercel / Cloudflare Pages / Netlify**：直接关联 GitHub 仓库，构建命令填 `npm run build`，输出目录填 `dist` 即可零配置上线。

### 首次推送至 GitHub 参考命令

仓库已配备 `.gitignore`（自动排除 `node_modules/` 与 `dist/`）：

```bash
git init
git add .
git commit -m "feat: initial release of 408 3D interactive lab"
git branch -M main
git remote add origin https://github.com/<你的用户名>/<仓库名>.git
git push -u origin main
```

---

## 开源说明与致谢

- **License**：[MIT](LICENSE)
- 本项目所有考点解析、模拟数据与历年真题联动参数均面向**学习复习与直观理解**编写，不替代官方考试大纲与权威教材（王道 / 教材原版）。
- 如果这个项目帮到了正在备考 408 的你，欢迎点一颗 **Star ⭐**，也欢迎提交 Issue / PR 一起勘误考点、完善 3D 建模细节！
