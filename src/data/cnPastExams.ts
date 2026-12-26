import { PastExamPreset } from './pastExams';
import { useAppStore } from '../store/useAppStore';
import { CnModuleId } from '../types/course';

function launchCnExam(examId: string, moduleId: CnModuleId, setupFn: () => void) {
  const s = useAppStore.getState();
  s.setActiveSubject('cn');
  setupFn();
  s.setActiveExamId(examId);
  s.setPastExamsModalOpen(false);
  s.setActiveModule(moduleId, 'lab');
}

export const CN_PAST_EXAMS: PastExamPreset[] = [
  {
    id: 'cn-exam-2025-47',
    year: 2025,
    qNum: '第 47 题',
    title: 'CIDR 子网划分 (/25, /26) + ICMP 超时 + TCP 三次握手',
    targetModule: 'cn_net',
    accent: '#2563eb',
    tags: ['CIDR /26', 'ICMP 超时', 'TCP 三次握手', '路由表'],
    setup:
      '综合考查子网划分与 CIDR 地址块分配（如 /25、/26 掩码）、TTL 减至 0 触发的 ICMP 时间超过报文，以及主机间建立连接时 TCP SYN 报文的目的端口与初始序列号分析。',
    subQuestions: [
      {
        q: '① 划分 /26 与 /25 子网块，各自最多容纳多少可用主机？',
        a: '/26 剩余 6 位主机号，可用 2⁶-2 = 62 台（掩码 255.255.255.192）；/25 剩余 7 位主机号，可用 2⁷-2 = 126 台（掩码 255.255.255.128）。',
      },
      {
        q: '② 当路由器将 IP 数据报 TTL 减为 0 时会做什么？',
        a: '丢弃该数据报，并向源主机发送一条「ICMP 时间超过（Time Exceeded）」差错报告报文。',
      },
      {
        q: '③ TCP 三次握手第一个 SYN 报文标志位与序号规则？',
        a: 'SYN=1, ACK=0，携带初始序号 seq=x；服务端回复 SYN=1, ACK=1, seq=y, ack=x+1。',
      },
    ],
    actions: [
      {
        label: '载入 3D CIDR 最长前缀匹配',
        accent: 'sky',
        run: () =>
          launchCnExam('cn-exam-2025-47', 'cn_net', () => {
            useAppStore.getState().updateCnNet({ mode: 'cidr', targetIp: '202.118.1.35' });
          }),
      },
      {
        label: '载入 3D TCP 三次握手塔',
        accent: 'rose',
        run: () =>
          launchCnExam('cn-exam-2025-47', 'cn_trans', () => {
            useAppStore.getState().updateCnTrans({ mode: 'handshake', handshakePhase: 'connect', handshakeStep: 1 });
          }),
      },
    ],
  },
  {
    id: 'cn-exam-2024-47',
    year: 2024,
    qNum: '第 47 题',
    title: 'OSPF vs RIP 选型、IP 首部 TTL 与 BGP (eBGP/iBGP) 路由通告',
    targetModule: 'cn_net',
    accent: '#7c3aed',
    tags: ['OSPF vs RIP', 'TTL 递减', 'eBGP/iBGP', 'UPDATE 报文'],
    setup:
      '考查大型自治系统(AS)内部网关协议为何选 OSPF 而非 RIP（最大 15 跳限制）、数据报跨跳后的 TTL 变化，以及 AS 之间通过 eBGP 与 AS 内部通过 iBGP 使用 UPDATE 报文通告可达前缀与下一跳选择。',
    subQuestions: [
      {
        q: '① 为什么大型 AS 内部应采用 OSPF 而不是 RIP？',
        a: 'RIP 仅允许最大路径长度为 15 跳（16 即不可达），且按固定周期交换整张路由表、收敛慢；OSPF 基于链路状态与 Dijkstra 算法，无 15 跳限制、收敛快且支持多区域划分。',
      },
      {
        q: '② BGP 使用什么传输层协议与报文通告新路由？',
        a: 'BGP 是应用层协议，基于 TCP（端口 179）建立会话；AS 间用 eBGP、AS 内用 iBGP，均通过 UPDATE 报文通告包含 AS-PATH 与 NEXT-HOP 的路由信息。',
      },
      {
        q: '③ 数据报每经过一台路由器转发，IP 首部哪些字段必定改变？',
        a: 'TTL 减 1、首部检验和重新计算（若触发分片则总长度/MF/片偏移也会改变；无 NAT 时源/目的 IP 不变）。',
      },
    ],
    actions: [
      {
        label: '载入 3D 路由转发与协议对比',
        accent: 'purple',
        run: () =>
          launchCnExam('cn-exam-2024-47', 'cn_net', () => {
            useAppStore.getState().updateCnNet({ mode: 'cidr', targetIp: '202.118.1.90', protoCompare: 'bgp' });
          }),
      },
    ],
  },
  {
    id: 'cn-exam-2023-47',
    year: 2023,
    qNum: '第 47 题',
    title: 'FTP 持久/非持久连接 + TCP 拥塞控制（慢开始/拥塞避免）与吞吐量',
    targetModule: 'cn_trans',
    accent: '#e11d48',
    tags: ['FTP 21/20', '慢开始', 'cwnd 演进', '吞吐量'],
    setup:
      '考查 FTP 控制连接(持久，端口 21)与数据连接(非持久，端口 20)的区别；并给定文件大小、MSS、初始 cwnd=1 MSS、ssthresh 与 RTT，要求推导各 RTT 轮次的 cwnd 大小、确认号、总传输时间与平均吞吐量。',
    subQuestions: [
      {
        q: '① FTP 的控制连接和数据连接分别属于持久还是非持久？',
        a: '控制连接（端口 21）在整个会话期间保持持久连接；数据连接（端口 20）每传输一个文件新建一次、传完即关，属于非持久连接！',
      },
      {
        q: '② 无丢包情况下，初始 cwnd=1、ssthresh=8 经过 4 个 RTT 后 cwnd 是多少？',
        a: 'RTT1: 1 → RTT2: 2 → RTT3: 4 → RTT4: 8（达到 ssthresh 转入拥塞避免）→ RTT5: 9 → RTT6: 10……',
      },
      {
        q: '③ 已知接收窗口 rwnd，实际每轮最多可发送多少字节？',
        a: '实际发送窗口 SendWin = min(cwnd, rwnd)，再乘以 MSS 换算字节数。',
      },
    ],
    actions: [
      {
        label: '载入 3D TCP 拥塞控制地形',
        accent: 'rose',
        run: () =>
          launchCnExam('cn-exam-2023-47', 'cn_trans', () => {
            useAppStore.getState().updateCnTrans({
              mode: 'congestion',
              initSsthresh: 8,
              rwnd: 14,
              lossEvents: [{ rtt: 7, type: 'tdack' }, { rtt: 12, type: 'timeout' }],
              activeRtt: 8,
            });
          }),
      },
    ],
  },
  {
    id: 'cn-exam-2022-47',
    year: 2022,
    qNum: '第 47 题',
    title: '交换机 vs 集线器、CSMA/CD 210m 距离计算、DHCP 与 802.11 帧地址',
    targetModule: 'cn_link',
    accent: '#d97706',
    tags: ['交换机/Hub', 'CSMA/CD 210m', 'DHCP 全F', '802.11 地址'],
    setup:
      '经典局域网大题：判断隔离冲突域应选以太网交换机、不隔离的是集线器(Hub)；依据 100Base-T 争用期 5.12μs 反推最大单段电缆长度 x=210m；分析 DHCP Discover 目的 MAC(FF-FF-FF-FF-FF-FF)与 802.11 MAC 帧 3 地址字段。',
    subQuestions: [
      {
        q: '① 交换机与集线器在冲突域和广播域上的区别？',
        a: '交换机每个端口是一个独立冲突域（隔离冲突域），但所有端口同属一个广播域；集线器既不隔离冲突域也不隔离广播域。',
      },
      {
        q: '② 100Mbps 以太网最短帧长 64B (512 bit)，争用期是多少？',
        a: '2τ = 512 bit / 100 Mbps = 5.12 μs；单程最大传播时延 τ = 2.56 μs（扣除转发延迟后得出题设 210m）。',
      },
      {
        q: '③ H4 发送 DHCP Discover 的目的 MAC 地址是什么？',
        a: '广播地址 FF-FF-FF-FF-FF-FF，同广播域的路由器接口能够收到该广播帧！',
      },
    ],
    actions: [
      {
        label: '载入 3D CSMA/CD 碰撞波 (210m)',
        accent: 'amber',
        run: () =>
          launchCnExam('cn-exam-2022-47', 'cn_link', () => {
            useAppStore.getState().updateCnLink({ mode: 'csmacd', csmaCableM: 210, csmaRateMbps: 100 });
          }),
      },
      {
        label: '载入 3D 冲突域/广播域拓扑',
        accent: 'sky',
        run: () =>
          launchCnExam('cn-exam-2022-47', 'cn_link', () => {
            useAppStore.getState().updateCnLink({ mode: 'switch', switchStep: 2 });
          }),
      },
    ],
  },
  {
    id: 'cn-exam-2021-47',
    year: 2021,
    qNum: '第 47 题',
    title: '企业网 CIDR 子网划分、路由聚合、最长前缀匹配与 NAT 端口映射',
    targetModule: 'cn_net',
    accent: '#059669',
    tags: ['子网划分', '路由聚合', 'NAT 映射', '企业组网'],
    setup:
      '围绕企业内部多部门子网组网，要求按主机数合理分配 CIDR 变长子网、将多条连续子网聚合为超网写入外部路由器，并分析内网主机经 NAT 路由器访问公网时的地址/端口转换表项。',
    subQuestions: [
      {
        q: '① 路由聚合的基本原则是什么？',
        a: '将各子网网络号展开为二进制，找到从左到右完全相同的最长公共前缀位数 k，聚合为「公共前缀/k」，大幅压缩路由表规模。',
      },
      {
        q: '② 当目的 IP 同时匹配聚合路由 /25 和精确路由 /26 时怎么选？',
        a: '严格遵循「最长前缀匹配原则」，选择前缀更长的 /26 对应接口转发！',
      },
    ],
    actions: [
      {
        label: '载入 3D NAT 地址转换演示',
        accent: 'emerald',
        run: () =>
          launchCnExam('cn-exam-2021-47', 'cn_net', () => {
            useAppStore.getState().updateCnNet({ mode: 'nat', natStep: 2 });
          }),
      },
      {
        label: '载入 3D 最长前缀匹配',
        accent: 'sky',
        run: () =>
          launchCnExam('cn-exam-2021-47', 'cn_net', () => {
            useAppStore.getState().updateCnNet({ mode: 'cidr', targetIp: '202.118.1.35' });
          }),
      },
    ],
  },
  {
    id: 'cn-exam-2020-47',
    year: 2020,
    qNum: '第 47 题',
    title: 'DNS + ARP + 交换机自学习 + NAT 转换全链路分组转发',
    targetModule: 'cn_story',
    accent: '#0891b2',
    tags: ['DNS+ARP', '交换机泛洪/转发', 'NAT 源/目的IP变化'],
    setup:
      '408 极具代表性的跨层串联题：给出主机发起 HTTP 访问的时间轴，要求追踪 ARP 请求/应答、交换机学习 MAC 后的单播转发或泛洪，以及经过 NAT 路由器后 IP 分组首部中源 IP 与目的 IP 的完整变化过程。',
    subQuestions: [
      {
        q: '① 交换机在转发帧时如何决定是“单播转发”还是“泛洪”？',
        a: '先将「帧的源 MAC → 入端口」写入转发表（自学习）；再查「帧的目的 MAC」：若命中且出端口≠入端口则单播转发；若未命中或是广播全 F，则向除入端口外的所有端口泛洪。',
      },
      {
        q: '② 内网主机发往外网服务器的 IP 分组经过 NAT 路由器后，源/目的 IP 如何变化？',
        a: '去程：源 IP(私网)改为 NAT 路由器公网 IP、源端口改映射端口，目的 IP 不变；回程：目的 IP(NAT公网)查表还原为内网主机私网 IP 与原端口，源 IP 不变！',
      },
    ],
    actions: [
      {
        label: '载入 3D 全网 9 步串联漫游',
        accent: 'sky',
        run: () =>
          launchCnExam('cn-exam-2020-47', 'cn_story', () => {
            useAppStore.getState().updateCnStory({ stepIndex: 5, autoPlay: false });
          }),
      },
      {
        label: '载入 3D NAT 转发详解',
        accent: 'emerald',
        run: () =>
          launchCnExam('cn-exam-2020-47', 'cn_net', () => {
            useAppStore.getState().updateCnNet({ mode: 'nat', natStep: 3 });
          }),
      },
    ],
  },
];
