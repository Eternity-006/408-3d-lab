import { CourseModuleMeta } from '../types/course';

export const CN_MODULES: CourseModuleMeta[] = [
  {
    id: 'cn_arch',
    subjectId: 'cn',
    code: 'CN01',
    title: '体系结构与封装全景',
    shortTitle: '五层体系',
    weightLabel: '约 2-3 分',
    accent: '#2563eb',
    cameraPos: [0, 8.6, 19.8],
    cameraTarget: [0, 0.7, 0],
    tagline: '建立整网分层直觉：数据包如何在五层玻璃塔中逐层套壳与脱壳',
    summary:
      '计网最核心的思想是「分层与封装」。本场景构建左右两座五层协议玻璃塔、中间 L2 交换机（2层）与 L3 路由器（3层），亲眼看清数据报如何加上 TCP/IP/MAC 头尾、又如何在中间设备逐层拆解转发。',
    sections: [
      {
        title: 'OSI 七层 vs TCP/IP 五层体系结构',
        points: [
          '五层教学模型：应用层(报文) → 传输层(报文段) → 网络层(分组/IP数据报) → 数据链路层(帧) → 物理层(比特流)',
          '路由器工作至网络层（第3层），交换机/网桥工作至数据链路层（第2层），集线器/中继器在物理层（第1层）',
          '对等层通信（逻辑） vs 相邻层服务（接口 SAP），下层向上层提供服务，协议是水平的、服务是垂直的',
        ],
      },
      {
        title: '网络性能指标与四大时延（高频计算）',
        points: [
          '发送时延（传输时延）= 数据帧长度(bit) / 发送速率(b/s)（发生在发送端网卡，与距离无关！）',
          '传播时延 = 信道长度(m) / 电磁波传播速率(m/s)（光纤/铜线约 2×10⁸ m/s，与带宽无关！）',
          '时延带宽积 = 传播时延 × 带宽 = 链路上同时“在飞”的最大比特数',
          '分组交换 vs 电路交换：分组交换存储转发开销小、利用率高，多跳并行流水线传输耗时显著低于报文交换',
        ],
      },
    ],
    formulas: [
      { label: '发送时延', expr: 't_tx = L (bit) / R (bit/s)', note: '由包长与链路带宽决定' },
      { label: '传播时延', expr: 't_prop = d (m) / v (m/s)', note: '铜线/光纤 v ≈ 2×10⁸ m/s' },
      { label: '时延带宽积', expr: 'BDP = t_prop × R', note: '管道“容积”（bit）' },
    ],
    pitfalls: [
      {
        title: '混淆「发送时延」与「传播时延」的决定因素！',
        detail: '提高链路带宽（如 100Mbps → 1Gbps）只减小发送时延，完全不会减小信号在光纤里的传播时延！',
        level: 'high',
      },
      {
        title: '速率单位进制坑：1 Kb/s = 10³ b/s，存储容量 1 KB = 2¹⁰ B',
        detail: '计网带宽全部使用十进制（1Mb/s = 10⁶ b/s），文件大小若给 KB/MB 需看清题干换算。',
        level: 'high',
      },
      {
        title: '网络层以上设备才处理 IP，交换机不改 MAC 也不改 IP',
        detail: '数据包经过路由器时源/目的 MAC 必改、TTL 减 1、校验和重算；无 NAT 时源/目的 IP 不变！',
        level: 'medium',
      },
    ],
    bridges: [
      { target: 'cn_link', label: '进入数据链路层', reason: '看看帧如何可靠传输与在交换机转发' },
      { target: 'cn_net', label: '进入网络层路由', reason: '看懂路由器如何拆到第 3 层做最长前缀匹配' },
      { target: 'cn_story', label: '★ 输入网址回车全流程', reason: '用 9 步串起整本计网' },
    ],
    defaultLabHint: '拖动封装步骤看 3D 数据包逐层套壳/脱壳，或调节带宽/距离实时算时延带宽积！',
  },
  {
    id: 'cn_phy',
    subjectId: 'cn',
    code: 'CN02',
    title: '物理层与编码极限',
    shortTitle: '物理层编码',
    weightLabel: '约 2-3 分',
    accent: '#059669',
    cameraPos: [0, 8.2, 18.8],
    cameraTarget: [0, 0.3, 0],
    tagline: '看懂 0/1 波形的物理本质：曼彻斯特自同步与奈奎斯特/香农双极限',
    summary:
      '408 选择题必考送分板块！本场景用 3D 精密示波工作台实时把比特串变成可对比的立体电压波形（NRZ / 曼彻斯特 / 差分曼彻斯特），并内置奈奎斯特与香农双定理自动取最小值计算器。',
    sections: [
      {
        title: '三大基带编码特征对比（高频选择）',
        points: [
          '不归零码 NRZ：高 1 低 0，编码效率高但连续 0/1 无跳变，无法提取时钟同步信号',
          '曼彻斯特编码（以太网 10Base-T）：每个码元中间必有一次跳变（自带时钟同步！），代价是占用频带加倍（波特率 = 2 × 比特率）',
          '差分曼彻斯特（令牌环）：码元中间必跳变（作时钟），边界有跳变表 0、无跳变表 1，抗干扰更强',
        ],
      },
      {
        title: '奈奎斯特定理 vs 香农定理（双极限必考）',
        points: [
          '奈奎斯特定理（理想低通无噪声）：极限码元速率 = 2W 波特，极限数据率 = 2W log₂V (b/s)',
          '香农定理（高斯白噪声受限）：极限数据率 = W log₂(1 + S/N) (b/s)',
          '若题干同时给出带宽 W、电平数 V、信噪比(dB)：必须两者都算，取 min(奈奎斯特, 香农)！',
        ],
      },
    ],
    formulas: [
      { label: '奈奎斯特极限', expr: 'C_N = 2W · log₂V (b/s)', note: '无噪理想信道，V 为离散电平数' },
      { label: '香农极限', expr: 'C_S = W · log₂(1 + S/N) (b/s)', note: 'dB 换算：S/N = 10^(dB/10)' },
      { label: '波特率与比特率', expr: 'R_bit = R_baud × log₂V', note: '曼彻斯特 1 bit 占 2 码元' },
    ],
    pitfalls: [
      {
        title: '信噪比给的是 30 dB 不是 S/N = 30！',
        detail: 'dB = 10 log₁₀(S/N)，因此 30 dB ⇒ S/N = 10³ = 1000（20dB=100，10dB=10）！',
        level: 'high',
      },
      {
        title: '同时给 V 和 S/N 时忘记取两者最小值',
        detail: '调制电平数 V 受奈奎斯特限制，噪声上限受香农限制，信道真正极限是 min(C_N, C_S)。',
        level: 'high',
      },
      {
        title: '集线器(Hub)和中继器属于物理层，再生放大信号但不隔离冲突域',
        detail: '集线器所有端口共享同一总线带宽，N 台主机连 Hub 仍是一个冲突域、一个广播域。',
        level: 'medium',
      },
    ],
    bridges: [
      { target: 'cn_link', label: '进入数据链路层', reason: '看 100Base-T 以太网如何组帧并处理碰撞' },
      { target: 'cn_arch', label: '回到五层封装', reason: '查看比特流在最底层如何发射' },
    ],
    defaultLabHint: '修改 8 位比特串并切换 NRZ / 曼彻斯特 / 差分曼彻斯特，实时观察 3D 波形跳变！',
  },
  {
    id: 'cn_link',
    subjectId: 'cn',
    code: 'CN03',
    title: '数据链路层（滑窗与以太网）',
    shortTitle: '链路层滑窗',
    weightLabel: '约 5-7 分 · 核心',
    accent: '#d97706',
    cameraPos: [0, 8.6, 19.8],
    cameraTarget: [0, 0.3, 0],
    tagline: '亲手制造一次丢包与碰撞：秒懂 GBN/SR 滑动窗口、CSMA/CD 与交换机自学习',
    summary:
      '本模块覆盖 408 链路层三大高频计算与概念大坑：① 3D 滑动窗口轨道（点击飞行帧手动丢包，一眼对比 GBN 整串回退 vs SR 选择重传）；② CSMA/CD 双向碰撞波与 64B 最短帧长；③ Hub / Switch / Router 冲突域与广播域 3D 划分。',
    sections: [
      {
        title: '可靠传输三大协议与窗口合法条件（必背！）',
        points: [
          '通用边界铁律：W_T + W_R ≤ 2ⁿ（n 为帧序号比特数，防止新旧帧号混淆！）',
          '停等协议(SW)：W_T = 1, W_R = 1；信道利用率 = T_D / (T_D + RTT + T_A)',
          '后退 N 帧(GBN)：1 ≤ W_T ≤ 2ⁿ - 1, W_R = 1；累计确认，丢 1 帧须重传其后全部已发帧',
          '选择重传(SR)：W_T ≤ 2ⁿ⁻¹, W_R ≤ 2ⁿ⁻¹；逐帧确认，接收方缓存乱序帧，仅重传丢失帧',
        ],
      },
      {
        title: 'CSMA/CD 与最短帧长（2022 408 真题核心）',
        points: [
          '先听后发、边听边发、冲突停发、随机重发（二进制指数退避算法，最多重传 16 次）',
          '必须在帧发完前检测到最远端碰撞：L_min = 2τ × R（10Mbps/100Mbps 以太网标准均为 64B = 512 bit）',
          '无线局域网 802.11 无法边发边听，改用 CSMA/CA（RTS/CTS 预约 + ACK 确认 + NAV 虚拟载波监听）',
        ],
      },
      {
        title: '交换机自学习与冲突域/广播域划分',
        points: [
          '以太网交换机：按帧的「源 MAC + 入端口」自学习转发表，按「目的 MAC」单播转发或未知/广播泛洪',
          '隔离能力口诀：集线器(都不隔) → 交换机(隔冲突域、不隔广播域) → 路由器(冲突域和广播域全隔！)',
        ],
      },
    ],
    formulas: [
      { label: '窗口铁律', expr: 'W_T + W_R ≤ 2ⁿ (GBN: W_T≤2ⁿ-1; SR: W_T≤2ⁿ⁻¹)', note: 'n 为序号位数' },
      { label: 'CSMA/CD 最短帧长', expr: 'L_min = 2τ × R = (2d / v) × R', note: '以太网标准 64B (512b)' },
      { label: '流水线最大利用率', expr: 'U = min(1, W_T × T_D / (T_D + RTT))', note: '停等令 W_T=1' },
    ],
    pitfalls: [
      {
        title: 'GBN 与 SR 的最大发送窗口极易记混！',
        detail: '3 位序号 (2³=8)：GBN 最大发 7 帧 (2ⁿ-1)，SR 最大发 4 帧 (2ⁿ⁻¹)！千万别把 SR 写成 7！',
        level: 'high',
      },
      {
        title: '无线 802.11 MAC 帧 3 个地址含义（2022 408 真题！）',
        detail: '看 To DS / From DS：常见“站→AP→目的(To=1,From=0)”：地址1=RA(AP)，地址2=TA(源站)，地址3=DA(最终目的)！',
        level: 'high',
      },
      {
        title: '交换机收到目的 MAC 为广播地址或未知单播时，向「除入端口外」所有端口泛洪',
        detail: '记住永远不会从收到的那个原端口再发回去！',
        level: 'medium',
      },
    ],
    bridges: [
      { target: 'cn_net', label: '进入网络层 IP 与 ARP', reason: '看懂交换机域与路由器子网如何衔接' },
      { target: 'cn_trans', label: '对比 TCP 滑动窗口', reason: '理解链路层按帧编号 vs TCP 按字节编号的区别' },
    ],
    defaultLabHint: '在「滑动窗口」点击飞行帧手动制造丢包，对比 GBN 回退重传与 SR 选择重传！',
  },
  {
    id: 'cn_net',
    subjectId: 'cn',
    code: 'CN04',
    title: '网络层（CIDR / 分片 / NAT / 路由）',
    shortTitle: '网络层路由',
    weightLabel: '约 8-10 分 · 重中之重',
    accent: '#7c3aed',
    cameraPos: [0, 8.8, 20.4],
    cameraTarget: [0, 0.3, 0],
    tagline: '408 计网大题半壁江山：最长前缀匹配 + 8字节对齐 MTU 分片 + NAT/ARP + BGP/OSPF',
    summary:
      '近五年 408 第 47 题几乎年年考网络层！本模块把 3D 企业级路由器最长前缀匹配转发、IPv4 3D MTU 精准切分台（强制 8 字节对齐校验）以及 NAT+ARP 跨网段转发全搬上工作台。',
    sections: [
      {
        title: 'CIDR 子网划分、路由聚合与最长前缀匹配',
        points: [
          '可用主机数 = 2^(32 - 前缀长) - 2（扣除全 0 网络号与全 1 广播地址）',
          '路由聚合（超网）：取多个子网前缀的「最长公共二进制前缀」合并为一条表项',
          '最长前缀匹配：目标 IP 与所有表项掩码按位与，若同时匹配多条，优先选择掩码「1 最多（前缀最长）」的那一条！',
        ],
      },
      {
        title: 'IPv4 分片铁律（408 必考细节）',
        points: [
          '标识(16位)相同表示同属一个原数据报；MF=1 后面还有分片，MF=0 为最后一片；DF=1 禁止分片',
          '片偏移(13位)以「8 字节」为单位！因此除最后一片外，每片数据载荷长度必须是 8B 的最大整数倍：⌊(MTU - 20)/8⌋ × 8',
          'IP 首部长度字段以「4 字节」为单位（默认 20B 填 5），总长度以「1 字节」为单位（口诀：总1、首4、偏8！）',
        ],
      },
      {
        title: '三大路由协议对比（2024 408 真题！）',
        points: [
          'RIP（应用层 UDP 520）：距离向量算法，仅与相邻路由器交换整张路由表，最大跳数 15（16 不可达），慢收敛/坏消息传得慢',
          'OSPF（网络层 IP 封装）：链路状态算法（Dijkstra），全网洪泛链路状态，适合大型自治系统 AS，支持划分区域',
          'BGP（应用层 TCP 179）：路径向量协议，AS 间用 eBGP、AS 内用 iBGP，使用 UPDATE 报文通告可达路径防环路',
        ],
      },
      {
        title: 'ARP、DHCP、ICMP 与 NAT 转换',
        points: [
          'ARP：局域网内「ARP 请求广播 (FF-FF...)、ARP 响应单播」，仅解析同网段主机或默认网关的 MAC',
          'NAT：将私有 IP(10.x / 172.16~31.x / 192.168.x) + 源端口映射为公网 IP + 新端口（NAPT）',
          'ICMP：差错报文（终点不可达、时间超过 TTL=0、参数问题）与询问报文（ping/tracert 依赖）',
        ],
      },
    ],
    formulas: [
      { label: 'IPv4 单位口诀', expr: '总长度(1B) · 首部长度(4B) · 片偏移(8B)', note: '1 / 4 / 8 绝不能混！' },
      { label: '单分片最大载荷', expr: 'D_max = ⌊(MTU - 20) / 8⌋ × 8', note: '除尾片外必为 8 的倍数' },
      { label: 'CIDR 可用主机数', expr: 'Hosts = 2^(32 - prefix) - 2', note: '例：/26 有 62 个可用主机' },
    ],
    pitfalls: [
      {
        title: 'IP 分片忘了按 8 字节向下取整！',
        detail: '如 MTU=800B、首部 20B，剩下 780B 不是 8 的倍数！最大载荷只能取 ⌊780/8⌋×8 = 776B（总长 796B）！',
        level: 'high',
      },
      {
        title: 'RIP / OSPF / BGP 各自封装在什么层？（高频选择）',
        detail: 'RIP 封装在 UDP(520)，BGP 封装在 TCP(179)，OSPF 直接封装在 IP 数据报中（协议号 89）！',
        level: 'high',
      },
      {
        title: 'DHCP Discover 报文源 IP 是 0.0.0.0，目的 IP 是 255.255.255.255',
        detail: '基于 UDP（客户端 68，服务器 67），目的 MAC 为全 F 广播地址！',
        level: 'high',
      },
    ],
    bridges: [
      { target: 'cn_trans', label: '进入传输层 TCP', reason: '看 IP 之上如何靠 TCP 实现端到端可靠与拥塞控制' },
      { target: 'cn_story', label: '★ 全网漫游看 NAT/ARP', reason: '看数据包穿越交换机和 NAT 路由器的字段变化' },
    ],
    defaultLabHint: '切换「CIDR 路由」「IPv4 MTU 分片」「NAT+ARP」，尝试把 MTU 改成 800B 看 8 字节对齐奇观！',
  },
  {
    id: 'cn_trans',
    subjectId: 'cn',
    code: 'CN05',
    title: '传输层（TCP 握手与拥塞控制）',
    shortTitle: 'TCP 传输层',
    weightLabel: '约 6-8 分 · 核心',
    accent: '#e11d48',
    cameraPos: [0, 8.6, 20.6],
    cameraTarget: [0, 0.5, 0],
    tagline: '彻底拿捏 TCP 两大压轴考点：三次握手/四次挥手序号 + Reno 拥塞控制 3D 地形',
    summary:
      '本模块将 TCP 最常考的两道压轴题做成直观 3D 交互台：① 双状态塔实时演示三次握手与四次挥手的精确 seq/ack 序号和 TIME-WAIT(2MSL)；② 16 个 RTT 的 3D 拥塞窗口地形图，一键注入「3个冗余 ACK」或「超时 RTO」实时观察 Reno 曲线！',
    sections: [
      {
        title: 'TCP 三次握手与四次挥手（序号计算必考）',
        points: [
          '三次握手：SYN(seq=x) → SYN+ACK(seq=y, ack=x+1) → ACK(seq=x+1, ack=y+1)（第3次可携带应用数据！）',
          '为何三次而非两次？防止已失效的旧连接请求报文突然传到服务端造成资源空耗',
          '四次挥手：因 TCP 全双工，主动关闭方发 FIN 后仅关闭写方向，被动方还可继续发剩余数据，最后发 FIN 后主动方须等 TIME-WAIT = 2MSL',
          '消耗序号规则：SYN 和 FIN 虽不携数据但各占 1 个序号；纯 ACK 不消耗序号！',
        ],
      },
      {
        title: 'TCP 拥塞控制（Reno 四阶段，2023 408 真题！）',
        points: [
          '慢开始（cwnd < ssthresh）：每过 1 个 RTT，cwnd 指数翻倍（1 → 2 → 4 → 8，达 ssthresh 后转拥塞避免）',
          '拥塞避免（cwnd ≥ ssthresh）：每过 1 个 RTT，cwnd 线性加 1（加法增大）',
          '超时 RTO：ssthresh = ⌊cwnd / 2⌋（最小取 2），cwnd 骤降为 1，重新慢开始',
          '快重传 + 快恢复（收到 3 个冗余 ACK）：ssthresh = ⌊cwnd / 2⌋，Reno 算法直接将 cwnd 置为新 ssthresh 进入拥塞避免！',
        ],
      },
      {
        title: '流量控制 vs 拥塞控制',
        points: [
          '流量控制（点对点）：接收方通告 rwnd 防止发送方淹没接收缓存；拥塞控制（全局）：防止压垮网络路由器',
          '实际发送窗口上限 = min(rwnd, cwnd)！',
        ],
      },
    ],
    formulas: [
      { label: '实际发送窗口', expr: 'SendWin = min(rwnd, cwnd)', note: '流量控制与拥塞控制共同约束' },
      { label: '慢开始/拥塞避免', expr: 'cwnd<ssthresh: ×2 | cwnd≥ssthresh: +1', note: '按 RTT 演进（单位 MSS）' },
      { label: 'Reno 快恢复/超时', expr: '3-DupACK: cwnd=ssthresh=⌊c/2⌋ | RTO: cwnd=1', note: '408 必考区别！' },
    ],
    pitfalls: [
      {
        title: '第 3 次握手（纯 ACK）如果不携带数据，不消耗序号！',
        detail: '所以客户端发送第一段应用数据时，其 seq 依然是 x+1（而非 x+2）！',
        level: 'high',
      },
      {
        title: 'TCP 确认号 ack 表示「期望收到的下一个字节的序号」',
        detail: '收到 seq=201、长度 300B 的报文（覆盖 201~500），返回的确认号 ack = 501！',
        level: 'high',
      },
      {
        title: 'UDP 首部固定仅 8 字节，无连接、不重传、无拥塞控制，支持一对多/多播',
        detail: 'UDP 伪首部仅在计算校验和时临时参与，并不随数据报真正传输！',
        level: 'medium',
      },
    ],
    bridges: [
      { target: 'cn_app', label: '进入应用层 HTTP/DNS', reason: '看 HTTP 持久连接如何复用 TCP 省去多次握手' },
      { target: 'cn_link', label: '对比链路层 GBN/SR', reason: '理解 TCP 结合累计确认与 SACK 缓存的混合特性' },
    ],
    defaultLabHint: '在「拥塞控制」里点击任意 RTT 柱子注入 3 个冗余 ACK 或超时 RTO，观看 3D 窗口地形瞬变！',
  },
  {
    id: 'cn_app',
    subjectId: 'cn',
    code: 'CN06',
    title: '应用层（DNS / HTTP / 协议速查）',
    shortTitle: '应用层协议',
    weightLabel: '约 2-4 分',
    accent: '#0891b2',
    cameraPos: [0, 8.6, 19.4],
    cameraTarget: [0, 0.3, 0],
    tagline: '打通用户最后一公里：DNS 递归/迭代拓扑与 HTTP 流水线 RTT 计算',
    summary:
      '本模块用 3D 星型域名解析台清晰区分 DNS 递归与迭代查询路径，并用并行 3D 时间轴直观比较 HTTP/1.0 非持续连接、HTTP/1.1 持续非流水与流水线连接的 RTT 耗时差异。',
    sections: [
      {
        title: 'DNS 域名解析机制（408 高频选择）',
        points: [
          '域名服务器层次：本地域名服务器 → 根域名(.) → 顶级域名(.cn/.com) → 权威域名服务器',
          '递归查询：主机→本地 DNS 通常用递归（把锅甩给本地 DNS 帮查到底）',
          '迭代查询：本地 DNS→根/顶级/权威通常用迭代（每次上级返回下一级地址，减轻根服务器压力）',
          'DNS 查询优先用 UDP(53)（速度快开销小），区域传送或报文超 512B 时用 TCP(53)',
        ],
      },
      {
        title: 'HTTP 连接方式与 RTT 耗时对比',
        points: [
          'HTTP/1.0 非持续连接：每个对象需独立建 TCP（2 RTT/对象），1 个基页 + N 个对象串行需 (1+N)×2 RTT',
          'HTTP/1.1 持续非流水线：复用 1 条 TCP，收到前一个再发下一个，总需 2 RTT + N RTT',
          'HTTP/1.1 持续流水线：复用 1 条 TCP 且一次性并发请求 N 个对象，总仅需 3 RTT！',
        ],
      },
      {
        title: '常见应用层协议端口与底层传输协议速查',
        points: [
          'TCP 家族：HTTP(80)、HTTPS(443)、FTP(控制21 持久 / 数据20 非持久)、SMTP(25 发信)、POP3(110 收信)、BGP(179)',
          'UDP 家族：DNS(53 为主)、DHCP(67/68)、RIP(520)、SNMP(161)',
        ],
      },
    ],
    formulas: [
      { label: '非持续 HTTP', expr: 'T = 2(1 + N) × RTT', note: '串行，每对象重建 TCP' },
      { label: '持续非流水线', expr: 'T = (2 + N) × RTT', note: '复用 1 条 TCP 逐个请求' },
      { label: '持续流水线', expr: 'T = 3 × RTT', note: '1次握手 + 1次基页 + 1次并发批量' },
    ],
    pitfalls: [
      {
        title: 'FTP 控制连接(21)全程保持持久，数据连接(20)每个文件新建非持久（2023 真题！）',
        detail: '记住 FTP 是“带外传输”，控制信息与文件数据分走两条独立 TCP 连接！',
        level: 'high',
      },
      {
        title: '发邮件用 SMTP(TCP 25)，收邮件用 POP3(110) / IMAP(143)，均基于 TCP',
        detail: '浏览器拉取网页版邮箱则是用 HTTP 协议，不要和 SMTP/POP3 搞混！',
        level: 'medium',
      },
    ],
    bridges: [
      { target: 'cn_trans', label: '回到 TCP 三次握手', reason: '理解每个非持续连接为何多耗 1 个 RTT 握手' },
      { target: 'cn_story', label: '★ 输入网址全链路串联', reason: '串起从输入 URL 到页面渲染的全部 6 章' },
    ],
    defaultLabHint: '切换「DNS 解析」对比递归/迭代路线，或切到「HTTP 连接」调节对象数量看 RTT 骤降！',
  },
  {
    id: 'cn_story',
    subjectId: 'cn',
    code: 'LINK',
    title: '★ 输入 www.408lab.cn 回车的一生',
    shortTitle: '计网大串联',
    weightLabel: '融会贯通',
    accent: '#2563eb',
    cameraPos: [13.5, 10.2, 16.5],
    cameraTarget: [0, 0.4, 0],
    tagline: '用一次网页访问把 408 计网全部 6 章协议焊成一张完整立体拓扑',
    summary:
      '考研 408 第 47 题最爱出“全链路综合大题”（如 2020 年串考 DNS+ARP+交换机+NAT+IP 转发）。这 9 步全网 3D 漫游带你跟紧一个数据包，从 DHCP 拿 IP、DNS 查域名、ARP 找网关、TCP 握手到 NAT 转发与四次挥手，彻底贯通全书！',
    sections: [
      {
        title: '掌握这条全网主线，47 题稳拿高分',
        points: [
          '牢记逐跳核心规律：过交换机 MAC/IP 均不变；过普通路由器 MAC 必变、IP 不变、TTL 减 1；过 NAT 路由器源 IP 和源端口也跟着变！',
          '分清广播边界：DHCP Discover 与 ARP Request 都是广播，只能在局域网（交换机域）内泛洪，绝不会穿过路由器！',
        ],
      },
    ],
    formulas: [
      { label: '全网主线', expr: 'DHCP → DNS → ARP → TCP握手 → 封装 → 交换/路由 → NAT/分片 → 拥塞控制 → 挥手', note: '覆盖 95% 47题综合考点' },
    ],
    pitfalls: [
      {
        title: 'ARP 只查「下一跳（默认网关）」的 MAC，绝不是查远端 Web 服务器的 MAC！',
        detail: '跨网段通信时，帧的目的 MAC 永远填本局域网默认网关接口的 MAC，目的 IP 才填最终服务器 IP！',
        level: 'high',
      },
    ],
    bridges: [
      { target: 'cn_net', label: '专项复习网络层', reason: '重温 CIDR 最长前缀匹配、MTU 分片与 NAT' },
      { target: 'cn_trans', label: '专项复习传输层', reason: '重温 TCP 握手序号与 Reno 拥塞控制' },
    ],
    defaultLabHint: '点击「自动漫游全流程」或手动点击 1~9 步，追踪数据包跨越整张 3D 互联网！',
  },
];
