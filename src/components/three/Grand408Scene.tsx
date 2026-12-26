import React, { useEffect } from 'react';
import { RoundedBox, Text } from '@react-three/drei';
import { useAppStore } from '../../store/useAppStore';
import { GRAND_408_OVERVIEW_CAM, GRAND_408_STEPS } from '../../data/grand408Steps';
import {
  DIMMModule,
  HDDAssembly,
  ICChip,
  LabelBadge,
  PCBBoard,
  SignalPulse,
} from './shared/HardwarePrimitives';
import {
  HostTower3D,
  Router3D,
  StudioBasePlate,
  Switch3D,
} from './shared/NetworkPrimitives';
import {
  BPlusTreeTower3D,
  GraphConstellation3D,
  HashVault3D,
  HeapPyramid3D,
  KmpScanner3D,
  PcbSchedulerTower3D,
  SemaphoreGantry3D,
  VirtualMemMatrix3D,
} from './shared/ConceptModels3D';

interface IslandPlinthProps {
  position: [number, number, number];
  size: [number, number];
  accent: string;
  active: boolean;
  code: string;
  title: string;
  subTitle: string;
  badgePos: [number, number, number];
}

const IslandPlinth: React.FC<IslandPlinthProps> = ({
  position,
  size,
  accent,
  active,
  code,
  title,
  subTitle,
  badgePos,
}) => {
  const [w, d] = size;
  return (
    <group position={position}>
      {/* Elevated brushed architectural deck */}
      <RoundedBox args={[w, 0.14, d]} position={[0, 0.07, 0]} radius={0.08} smoothness={3} receiveShadow castShadow>
        <meshStandardMaterial color={active ? '#f8fafc' : '#e2e8f0'} metalness={0.32} roughness={0.42} />
      </RoundedBox>
      {/* Subtle inner inlay */}
      <mesh position={[0, 0.143, 0]} receiveShadow>
        <boxGeometry args={[w - 0.34, 0.008, d - 0.34]} />
        <meshStandardMaterial color={active ? '#eef4ff' : '#edf2f7'} metalness={0.14} roughness={0.55} />
      </mesh>
      {/* Front & Back accent edge rails */}
      <mesh position={[0, 0.148, d / 2 - 0.08]}>
        <boxGeometry args={[w - 0.28, 0.022, 0.07]} />
        <meshStandardMaterial
          color={accent}
          emissive={active ? accent : '#000000'}
          emissiveIntensity={active ? 1.15 : 0}
          roughness={0.28}
        />
      </mesh>
      <mesh position={[0, 0.148, -d / 2 + 0.08]}>
        <boxGeometry args={[w - 0.28, 0.022, 0.07]} />
        <meshStandardMaterial
          color={accent}
          emissive={active ? accent : '#000000'}
          emissiveIntensity={active ? 0.9 : 0}
          roughness={0.28}
        />
      </mesh>
      {/* Side hairline rails */}
      <mesh position={[-w / 2 + 0.08, 0.148, 0]}>
        <boxGeometry args={[0.055, 0.02, d - 0.28]} />
        <meshStandardMaterial
          color={active ? accent : '#cbd5e1'}
          emissive={active ? accent : '#000000'}
          emissiveIntensity={active ? 0.75 : 0}
        />
      </mesh>
      <mesh position={[w / 2 - 0.08, 0.148, 0]}>
        <boxGeometry args={[0.055, 0.02, d - 0.28]} />
        <meshStandardMaterial
          color={active ? accent : '#cbd5e1'}
          emissive={active ? accent : '#000000'}
          emissiveIntensity={active ? 0.75 : 0}
        />
      </mesh>
      {/* Laser-etched ASCII island code */}
      <Text
        position={[-w / 2 + 0.34, 0.155, d / 2 - 0.3]}
        rotation={[-Math.PI / 2, 0, 0]}
        fontSize={0.24}
        color={active ? accent : '#64748b'}
        anchorX="left"
      >
        {code}
      </Text>
      <LabelBadge
        position={badgePos}
        text={title}
        subText={subTitle}
        color={accent}
        alwaysShow
      />
    </group>
  );
};

export const Grand408Scene: React.FC = () => {
  const { stepIndex, autoPlay, birdEye } = useAppStore((s) => s.grandState);
  const updateGrand = useAppStore((s) => s.updateGrand);
  const setCamera = useAppStore((s) => s.setCamera);
  const setInspected = useAppStore((s) => s.setInspectedComponent);
  const isPlaying = useAppStore((s) => s.isPlaying);

  const step = GRAND_408_STEPS[Math.min(stepIndex, GRAND_408_STEPS.length - 1)];

  // Smooth camera transition: bird's-eye panorama vs focused step close-up
  useEffect(() => {
    if (birdEye) {
      setCamera(GRAND_408_OVERVIEW_CAM.pos, GRAND_408_OVERVIEW_CAM.target);
    } else {
      setCamera(step.cameraPos, step.cameraTarget);
    }
  }, [stepIndex, birdEye, setCamera, step.cameraPos, step.cameraTarget]);

  // Auto-play progression
  useEffect(() => {
    if (!autoPlay) return;
    const timer = window.setInterval(() => {
      const cur = useAppStore.getState().grandState.stepIndex;
      updateGrand({ stepIndex: (cur + 1) % GRAND_408_STEPS.length });
    }, 5200);
    return () => window.clearInterval(timer);
  }, [autoPlay, updateGrand]);

  const hasSub = (sub: 'coa' | 'os' | 'cn' | 'ds') => step.subjects.includes(sub);
  const isNode = (id: string) => step.highlightNodes.includes(id);
  const isPath = (id: string) => step.activePaths.includes(id);

  return (
    <group>
      {/* Monumental CNC Architectural Studio Baseplate */}
      <StudioBasePlate
        size={[21.6, 0.24, 12.2]}
        position={[0, -0.12, 0]}
        title="408 GRAND SYNTHESIS  //  COA x OS x CN x DS  -  150ms FULL-STACK JOURNEY"
      />

      {/* ==================== ISLAND 1: COA (Left-Front · Blue) ==================== */}
      <IslandPlinth
        position={[-6.8, 0, 2.7]}
        size={[6.2, 4.6]}
        accent="#2563eb"
        active={hasSub('coa')}
        code="COA // 45 PTS"
        title="计组 COA 硬件岛"
        subTitle="中断 · 流水线 · TLB/DRAM · DMA"
        badgePos={[0, 0.55, 2.55]}
      />
      <PCBBoard size={[5.6, 0.12, 3.9]} position={[-6.8, 0.19, 2.7]} showVrm={false} />

      <HostTower3D
        kind="workstation"
        position={[-8.6, 0.25, 3.35]}
        scale={0.72}
        code="408.CN"
        label="浏览器终端"
        subLabel="IRQ + 显示"
        accent="#2563eb"
        highlighted={isNode('workstation')}
        inspect={{
          id: 'grand-workstation',
          title: '浏览器终端 & 键盘 IRQ',
          badge: 'COA × OS · 起点/终点',
          accent: '#2563eb',
          summary: '用户在终端敲下回车触发键盘硬件中断（IRQ），最后结果通过 OS 双缓冲与 DMA 渲染回到这块屏幕上。',
          specs: [
            '起点：键盘控制器拉高 INTR 触发异步外中断',
            '终点：TCP 回传 HTML/JSON 后双缓冲上屏渲染',
            '用户态运行浏览器，网络 I/O 必须经由 TRAP 进内核',
          ],
          examTip: '外设中断是异步外中断，硬件自动执行“中断隐指令”（关中断、保 PC、引出 ISR）。',
          jumpToModule: 'io',
          jumpLabel: '进入 COA I/O 中断与 DMA 实验',
        }}
      />

      <ICChip
        position={[-6.7, 0.44, 2.65]}
        size={[1.72, 0.34, 1.72]}
        code="CPU/TLB"
        label="CPU · 流水线/TLB"
        subLabel="5级流水+ALU"
        accent="#2563eb"
        metallicCap
        highlighted={isNode('cpu')}
        onClick={() =>
          setInspected({
            id: 'grand-cpu',
            title: 'CPU · 5 级流水线 / TLB / ALU',
            badge: 'COA 核心 · 45分',
            accent: '#2563eb',
            summary: '整机算力中枢：执行中断隐指令、TLB 虚实地址快表翻译、EX/MEM 旁路转发，以及 IEEE 754 浮点相关性评分。',
            specs: [
              '流水线 5 段：IF / ID / EX / MEM / WB',
              'Load-Use 数据相关需停顿 1 拍（气泡）',
              'IEEE 754 单精度阶码偏置 127，双精度 1023',
            ],
            examTip: 'VIPT 设计下若“组索引+块内偏移 ≤ 页内偏移”，查 TLB 与查 Cache 可并行！',
            jumpToModule: 'cpu',
            jumpLabel: '进入 COA CPU 流水线实验',
          })
        }
      />

      <group
        position={[-4.85, 0.25, 2.02]}
        scale={[0.56, 0.56, 0.56]}
        onClick={(e) => {
          e.stopPropagation();
          setInspected({
            id: 'grand-dram',
            title: '主存 DRAM & 多级 Cache',
            badge: 'COA Ch03 · 存储系统',
            accent: '#2563eb',
            summary: '存放内核页表、进程代码段与 Socket 收发缓冲区；配合 L1/L2 Cache 与低位交叉编址加速流水线与 DMA 零拷贝。',
            specs: [
              'Cache 映射：直接映射 / k 路组相联 / 全相联',
              '写策略：写回（WB + 脏位）vs 全写（WT）',
              'DMA 周期挪用直接读写 DRAM，绕开 CPU 逐字搬运',
            ],
            examTip: '408 大题常考：Cache 未命中 ≠ 缺页异常；前者硬件纳秒解决，后者 OS 毫秒调盘。',
            jumpToModule: 'memory',
            jumpLabel: '进入 COA 存储系统实验',
          });
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          document.body.style.cursor = 'auto';
        }}
      >
        <DIMMModule position={[0, 0, -0.32]} highlighted={isNode('dram')} isPlaying={isPlaying} phaseOffset={0} />
        <DIMMModule position={[0, 0, 0.32]} highlighted={isNode('dram')} isPlaying={isPlaying} phaseOffset={1.2} />
        <LabelBadge position={[0, 2.2, 0]} text="主存 DRAM" subText="页表/缓冲" color="#2563eb" compact />
      </group>

      <ICChip
        position={[-4.95, 0.39, 3.85]}
        size={[1.42, 0.24, 0.92]}
        code="DMA/NIC"
        label="DMA 网卡"
        subLabel="周期挪用"
        accent="#0891b2"
        highlighted={isNode('nic')}
        onClick={() =>
          setInspected({
            id: 'grand-nic',
            title: 'DMA 控制器 & 千兆网卡 NIC',
            badge: 'COA × CN · 零拷贝桥梁',
            accent: '#0891b2',
            summary: '连接本机主板总线与外部以太网的关键硬件：使用 DMA 周期挪用直接把内存中的帧数据送入物理层编码发射。',
            specs: [
              'DMA 传送 3 阶段：预处理 → 数据传送（周期挪用）→ 后处理中断',
              '以太网帧最小 64B，最大 1518B（含 18B 头尾）',
              '高带宽网络依赖 DMA 解放 CPU 流水线算力',
            ],
            examTip: 'DMA 只在“一整块数据搬完”后发一次中断，而非每字节发一次中断！',
            jumpToModule: 'io',
            jumpLabel: '进入 COA DMA 仿真实验',
          })
        }
      />

      {/* ==================== ISLAND 2: OS (Left-Back · Purple) ==================== */}
      <IslandPlinth
        position={[-6.8, 0, -2.7]}
        size={[6.2, 4.6]}
        accent="#7c3aed"
        active={hasSub('os')}
        code="OS // 35 PTS"
        title="操作系统 OS 内核岛"
        subTitle="TRAP · PCB · 分页 · PV · i-node"
        badgePos={[0, 0.72, -3.1]}
      />

      {/* Sculpted Ring 3 -> Ring 0 TRAP Gate Arch */}
      <group
        position={[-8.35, 0.14, -1.6]}
        onClick={(e) => {
          e.stopPropagation();
          setInspected({
            id: 'grand-trap',
            title: 'TRAP 系统调用门拱（Ring 3 → Ring 0）',
            badge: 'OS Ch01 · 特权级屏障',
            accent: '#7c3aed',
            summary: '浏览器没有直接操作网卡和磁盘的特权。调用 send() / read() 触发自愿内中断 TRAP，CPU 切到内核态完成安全安检与调度。',
            specs: [
              '用户态（Ring 3）无法执行 I/O、关中断等特权指令',
              '系统调用属同步内中断（陷阱 Trap）',
              '切换内核栈并保存现场寄存器后执行内核例程',
            ],
            examTip: '区分访管指令（用户态执行以陷入内核）vs 特权指令（仅内核态可执行）。',
            jumpToModule: 'os_proc',
            jumpLabel: '进入 OS 进程与状态转换实验',
          });
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          document.body.style.cursor = 'auto';
        }}
      >
        <RoundedBox args={[0.24, 1.38, 0.3]} position={[-0.64, 0.69, 0]} radius={0.04} castShadow>
          <meshStandardMaterial color="#cbd5e1" metalness={0.82} roughness={0.24} />
        </RoundedBox>
        <RoundedBox args={[0.24, 1.38, 0.3]} position={[0.64, 0.69, 0]} radius={0.04} castShadow>
          <meshStandardMaterial color="#cbd5e1" metalness={0.82} roughness={0.24} />
        </RoundedBox>
        <RoundedBox args={[1.56, 0.28, 0.36]} position={[0, 1.44, 0]} radius={0.05} castShadow>
          <meshStandardMaterial
            color="#7c3aed"
            emissive={isNode('trap') ? '#7c3aed' : '#000000'}
            emissiveIntensity={isNode('trap') ? 1.15 : 0.2}
          />
        </RoundedBox>
        <Text position={[0, 1.44, 0.195]} fontSize={0.14} color="#f8fafc" anchorX="center" anchorY="middle">
          TRAP R3-&gt;0
        </Text>
        <LabelBadge position={[0, 1.98, 0]} text="TRAP 陷入门" subText="Ring 3→0" color="#7c3aed" compact />
      </group>

      <PcbSchedulerTower3D
        position={[-6.45, 0.14, -1.6]}
        scale={0.86}
        code="PCB"
        accent="#7c3aed"
        highlighted={isNode('pcb')}
        inspect={{
          id: 'grand-pcb',
          title: 'PCB 进程控制块 & CPU 调度',
          badge: 'OS Ch01 · 进程管理',
          accent: '#7c3aed',
          summary: '操作系统感知进程的唯一标志。记录状态、寄存器现场、页表基址寄存器（PTBR）与打开文件表，决定下一步由谁运行。',
          specs: [
            '核心调度算法：FCFS / SJF / SRTF / RR 时间片轮转',
            '阻塞态只能先回就绪态，不能直接变运行态',
            '同进程线程共享地址空间，切换不刷 TLB',
          ],
          examTip: '周转时间 = 完成时间 − 到达时间；带权周转时间 = 周转时间 / 服务时间 ≥ 1。',
          jumpToModule: 'os_proc',
          jumpLabel: '进入 OS 进程与调度实验',
        }}
      />

      <VirtualMemMatrix3D
        position={[-4.9, 0.14, -1.6]}
        scale={0.82}
        code="VMEM"
        accent="#7c3aed"
        highlighted={isNode('vmem')}
        inspect={{
          id: 'grand-vmem',
          title: '虚拟内存分页 & Clock/LRU 置换',
          badge: 'OS Ch04 · 内存管理',
          accent: '#7c3aed',
          summary: '按需调页让 16GB 物理内存能运行上百个大型进程；冷页缺页时由 LRU / Clock 算法挑选淘汰页框。',
          specs: [
            'FIFO 会出现 Belady 异常（页框增多缺页反增）',
            'LRU 与 OPT 属堆栈类算法，绝不会出现 Belady',
            '改进型 Clock 优先淘汰 (访问位=0, 修改位=0) 页',
          ],
          examTip: '缺页率高到系统大部分时间在换页换出而非计算，称为“抖动/颠簸（Thrashing）”。',
          jumpToModule: 'os_mem',
          jumpLabel: '进入 OS 虚拟内存实验',
        }}
      />

      <SemaphoreGantry3D
        position={[-8.25, 0.14, -3.55]}
        scale={0.84}
        code="PV"
        accent="#d97706"
        highlighted={isNode('pv')}
        inspect={{
          id: 'grand-pv',
          title: 'PV 信号量并发互斥 & 银行家防死锁',
          badge: 'OS Ch02–03 · 同步与死锁',
          accent: '#d97706',
          summary: '多线程同时查询索引与修改缓存时，靠 P/V 原语实现同步互斥，并严格规范加锁顺序防止循环等待死锁。',
          specs: [
            '生产者-消费者：必须先 P(资源信号量) 再 P(mutex)',
            '死锁四必要条件：互斥 / 不可剥夺 / 请求保持 / 循环等待',
            '安全状态一定不死锁；不安全状态不一定立即死锁',
          ],
          examTip: '408 第 45 题必写 PV 大题模板：先定义信号量初值与物理含义，再写同步/互斥对。',
          jumpToModule: 'os_sync',
          jumpLabel: '进入 OS 同步互斥实验',
        }}
      />

      <HDDAssembly
        position={[-5.45, 0.14, -3.55]}
        scale={0.56}
        label="UNIX i-node 磁盘"
        subLabel="SCAN 电梯"
        active={isNode('hdd') || isPath('cloud_os_disk')}
        onClick={() =>
          setInspected({
            id: 'grand-hdd',
            title: 'UNIX i-node 多级索引 & SCAN 磁盘调度',
            badge: 'OS Ch05 · 文件与外存',
            accent: '#7c3aed',
            summary: '通过直接指针与一/二/三级间接索引算出倒排索引所在盘块号，再用 SCAN 电梯调度减少磁头往复寻道。',
            specs: [
              '单块可存索引项数 = 磁盘块大小 ÷ 盘块地址字节数',
              '常见 SCAN vs LOOK：SCAN 必须触及柱面边界端点',
              'CSCAN 循环扫描消除磁头往返两端的等待不均',
            ],
            examTip: '混合索引最大文件容量计算常把块大小(KB)和地址大小(4B)混在一起，务必先换算单位！',
            jumpToModule: 'os_file',
            jumpLabel: '进入 OS i-node 与磁盘实验',
          })
        }
      />

      {/* ==================== ISLAND 3: CN (Center Bridge · Amber/Cyan) ==================== */}
      <IslandPlinth
        position={[0, 0, 0]}
        size={[5.0, 10.0]}
        accent="#d97706"
        active={hasSub('cn')}
        code="CN // 25 PTS"
        title="计网 CN 跨机网络桥"
        subTitle="DNS · L2 · NAT · CIDR · TCP"
        badgePos={[0, 0.55, 5.2]}
      />

      <Switch3D
        position={[-1.05, 0.14, 3.25]}
        scale={0.68}
        label="L2 交换机"
        subLabel="MAC 自学习"
        accent="#d97706"
        highlighted={isNode('switch')}
        inspect={{
          id: 'grand-switch',
          title: 'L2 以太网交换机（MAC 自学习）',
          badge: 'CN Ch03 · 链路层',
          accent: '#d97706',
          summary: '隔离冲突域但不隔离广播域。收到帧后登记“源 MAC→入端口”，再查目的 MAC 实现精准单播转发（未知则泛洪）。',
          specs: [
            '每个端口独立一个冲突域，全双工无碰撞',
            'ARP 广播帧会泛洪到同一 VLAN 所有端口',
            '存储转发模式下会先检 FCS 校验和再转发',
          ],
          examTip: '对比记忆：Hub 共享冲突域+广播域；Switch 隔冲突域；Router 隔广播域。',
          jumpToModule: 'cn_link',
          jumpLabel: '进入 CN 链路层与交换机实验',
        }}
      />

      <Router3D
        position={[1.05, 0.14, 1.05]}
        scale={0.68}
        label="NAT 网关"
        subLabel="ARP+NAPT"
        accent="#0891b2"
        highlighted={isNode('nat')}
        inspect={{
          id: 'grand-nat',
          title: '默认网关 & NAPT 地址端口转换',
          badge: 'CN Ch04 · 局域网出口',
          accent: '#0891b2',
          summary: '内网私有 IP 无法直接上公网！NAT 路由器维护 `(内网IP:端口 ↔ 公网IP:新端口)` 映射表，在回包时精准还原给本机。',
          specs: [
            '逐跳修改以太网帧源/目的 MAC 地址',
            '出站改写源 IP 与源端口，并重算 IP/TCP 校验和',
            '回包时查 NAT 表改回目的内网 IP 与端口',
          ],
          examTip: '普通路由器不改 IP 只减 TTL 改 MAC；NAT 路由器会额外改写源/目的 IP 与端口号！',
          jumpToModule: 'cn_net',
          jumpLabel: '进入 CN NAT 与 CIDR 实验',
        }}
      />

      <Router3D
        position={[1.05, 0.14, -1.95]}
        scale={0.68}
        label="ISP 骨干路由"
        subLabel="CIDR+分片"
        accent="#d97706"
        highlighted={isNode('isp')}
        inspect={{
          id: 'grand-isp',
          title: 'ISP 骨干路由器（CIDR 最长前缀 + 分片）',
          badge: 'CN Ch04 · 网络层核心',
          accent: '#d97706',
          summary: '按 CIDR 转发表执行“最长前缀匹配”；若下一跳链路 MTU 小于当前 IP 数据报总长，则按 8B 偏移单位拆分多个分片。',
          specs: [
            '多条路由同时命中时，掩码最长（前缀最多）者胜出',
            '每过一跳路由器，IP 首部 TTL 减 1（到 0 丢弃发 ICMP）',
            '除最后一片外，每片载荷必须是 8 字节整数倍',
          ],
          examTip: '408 高频坑：DF=1 禁止分片时，超长包将被丢弃并回送 ICMP 差错报文！',
          jumpToModule: 'cn_net',
          jumpLabel: '进入 CN CIDR 与分片实验',
        }}
      />

      <HostTower3D
        kind="dns"
        position={[-1.15, 0.14, -3.1]}
        scale={0.72}
        code="DNS 53"
        label="DNS 域名塔"
        subLabel="UDP 迭代"
        accent="#7c3aed"
        highlighted={isNode('dns')}
        inspect={{
          id: 'grand-dns',
          title: 'DNS 层次域名解析塔',
          badge: 'CN Ch06 · 应用层',
          accent: '#7c3aed',
          summary: '把人类可读的 `www.408lab.cn` 映射成机器可路由的 IPv4/IPv6 地址。默认使用轻快的 UDP 53 端口。',
          specs: [
            '本机→本地 DNS 通常为递归查询',
            '本地 DNS→根→顶级域(.cn)→权威 DNS 通常为迭代查询',
            '本地缓存命中可跳过外部往返 RTT',
          ],
          examTip: 'HTTP 持久流水线 vs 非持久连接总时延计算别忘了先加 DNS 查询与 TCP 建连 RTT！',
          jumpToModule: 'cn_app',
          jumpLabel: '进入 CN DNS 与 HTTP 实验',
        }}
      />

      {/* ==================== ISLAND 4: DS (Right · Emerald) ==================== */}
      <IslandPlinth
        position={[6.8, 0, 0]}
        size={[6.2, 10.0]}
        accent="#059669"
        active={hasSub('ds')}
        code="DS // 45 PTS"
        title="数据结构 DS 云端算法岛"
        subTitle="KMP · 散列 · B+树 · 图 · 堆排"
        badgePos={[0, 0.55, 5.2]}
      />

      <HostTower3D
        kind="server"
        position={[8.35, 0.14, -2.65]}
        scale={0.76}
        code="408-SRV"
        label="云端检索节点"
        subLabel="多线程池"
        accent="#059669"
        highlighted={isNode('server')}
        inspect={{
          id: 'grand-server',
          title: '云端检索集群节点（408-SRV）',
          badge: 'CN × OS × DS · 汇合中心',
          accent: '#059669',
          summary: '接收来自客户端的 HTTP GET 请求，通过多线程池协同调用 OS 虚拟内存/磁盘、DS 索引排序与 COA 浮点打分。',
          specs: [
            '监听 TCP 80/443，维持拥塞窗口 cwnd 控流回传',
            '工作线程池借助 PV 信号量保护共享索引与缓存',
            '计算完响应经哈夫曼编码压缩后回送客户机',
          ],
          examTip: '全栈视角：服务器端发送窗口受 `min(cwnd, rwnd)` 制约，绝不能盲目灌满管道。',
          jumpToModule: 'cn_trans',
          jumpLabel: '进入 CN TCP 拥塞控制实验',
        }}
      />

      <KmpScanner3D
        position={[5.35, 0.14, 3.35]}
        scale={0.94}
        code="KMP"
        accent="#059669"
        highlighted={isNode('kmp')}
        inspect={{
          id: 'grand-kmp',
          title: 'KMP 字符串匹配（nextval 优化）',
          badge: 'DS Ch02 · 串匹配',
          accent: '#059669',
          summary: '搜索联想输入时，依靠预处理模式串得到的 `nextval` 数组消除主串指针回溯，最坏时间复杂度稳定在 O(n + m)。',
          specs: [
            '主串指针 i 永不回退，只移动模式串指针 j',
            '若 P[j] == P[next[j]]，则 nextval[j] = nextval[next[j]]',
            '408 常考手工求解 1-based next 与 nextval 数组',
          ],
          examTip: '别把 0-based（首个 -1）和 1-based（首个 0）的两套 next 教材定义弄混！',
          jumpToModule: 'ds_stack_kmp',
          jumpLabel: '进入 DS KMP 动画实验',
        }}
      />

      <HashVault3D
        position={[8.15, 0.14, 3.35]}
        scale={0.92}
        code="HASH"
        accent="#059669"
        highlighted={isNode('hash')}
        inspect={{
          id: 'grand-hash',
          title: '散列表 O(1) 缓存探测',
          badge: 'DS Ch06 · 查找',
          accent: '#059669',
          summary: '探测查询词 `"avl"` 是否已有热缓存结果，结合装填因子 α 与线性探测/拉链法控制冲突次数。',
          specs: [
            '除留余数法 H(key) = key % p（p 常取 ≤ 表长的最大质数）',
            'ASL_成功 与 ASL_失败 必须分开核算分母（n vs p）',
            '开放定址法删除元素需做“逻辑删除标记”以免断链',
          ],
          examTip: '计算散列查找失败 ASL 时，分母是模数 p（而非表长 m）——408 选择题高频杀手！',
          jumpToModule: 'ds_search',
          jumpLabel: '进入 DS 散列表查找实验',
        }}
      />

      <BPlusTreeTower3D
        position={[5.35, 0.14, 0.35]}
        scale={0.96}
        code="B+TREE"
        accent="#059669"
        highlighted={isNode('btree')}
        inspect={{
          id: 'grand-btree',
          title: 'B+ 树高扇出磁盘索引',
          badge: 'DS × OS · 索引王者',
          accent: '#059669',
          summary: '单节点对齐操作系统 4KB 磁盘块，非叶节点仅存索引键和子指针，叶子节点串成顺序链表支持高速范围查询。',
          specs: [
            'm 阶 B+ 树所有关键字都出现在叶子节点中',
            '非叶节点子树数 = 关键字数（区别于 B 树的 k+1）',
            '通常 3~4 层即可索引上亿级词条',
          ],
          examTip: '记住 B 树与 B+ 树核心差异：B 树可中途命中返回，B+ 树每次查找必走到叶节点。',
          jumpToModule: 'ds_balanced',
          jumpLabel: '进入 DS 平衡树与 B 树实验',
        }}
      />

      <GraphConstellation3D
        position={[8.15, 0.14, 0.35]}
        scale={0.96}
        code="GRAPH"
        accent="#0891b2"
        highlighted={isNode('graph')}
        inspect={{
          id: 'grand-graph',
          title: '知识图谱 & Dijkstra 最短路径推荐',
          badge: 'DS Ch05 · 图论',
          accent: '#0891b2',
          summary: '在考点关联网络中，按边权（共现距离）用 Dijkstra 贪心计算相关考点推荐链路（如 AVL → 红黑树 → B+ 树）。',
          specs: [
            'Dijkstra 不适用于含负权边的图',
            '邻接矩阵实现时间 O(V²)，堆优化邻接表 O((V+E)log V)',
            '关键路径 AOE 网重点计算 ve/vl 与 e/l 差值为 0 的活动',
          ],
          examTip: '判断有向无环图 DAG 唯一拓扑序列：任意时刻队列/入度为 0 的候选顶点是否只有 1 个！',
          jumpToModule: 'ds_graph',
          jumpLabel: '进入 DS 图算法动画实验',
        }}
      />

      <HeapPyramid3D
        position={[5.35, 0.14, -2.65]}
        scale={0.95}
        code="HEAP"
        accent="#10b981"
        highlighted={isNode('heap')}
        inspect={{
          id: 'grand-heap',
          title: '大根堆/小根堆 Top-K + 快排 + 哈夫曼',
          badge: 'DS Ch07 · 排序与压缩',
          accent: '#10b981',
          summary: '无需全量排完所有命中文档！用堆筛选 Top-K、快排精排前 10 条，最后用哈夫曼最优前缀编码压缩响应体。',
          specs: [
            '建堆时间复杂度仅 O(n)（并非 O(n log n)！）',
            '快排最坏 O(n²)，最好/平均 O(n log n)，不稳定',
            '哈夫曼树带权路径长度 WPL 最小，无度为 1 节点',
          ],
          examTip: '408 最爱考“前 K 大用小根堆还是大根堆”：维护容量 K 的小根堆（堆顶是门槛最小者）！',
          jumpToModule: 'ds_sort',
          jumpLabel: '进入 DS 排序算法实验',
        }}
      />

      {/* ==================== CROSS-ISLAND ANIMATED SIGNAL HIGHWAYS ==================== */}
      {/* 1. Workstation -> CPU (IRQ) */}
      <SignalPulse
        points={[[-8.6, 0.9, 3.35], [-7.6, 0.95, 2.95], [-6.7, 0.72, 2.65]]}
        color="#2563eb"
        active={isPath('coa_irq')}
        showRail
        curved
        count={2}
        speed={0.68}
      />

      {/* 2. COA CPU <-> OS TRAP/PCB/VMEM */}
      <SignalPulse
        points={[[-6.7, 0.72, 2.1], [-7.5, 1.35, 0.3], [-8.35, 1.25, -1.55], [-6.45, 0.65, -1.6]]}
        color="#7c3aed"
        active={isPath('coa_os')}
        showRail
        curved
        count={2}
        speed={0.6}
      />

      {/* 3. CPU <-> DRAM <-> DMA/NIC */}
      <SignalPulse
        points={[[-6.1, 0.66, 2.4], [-4.85, 0.85, 2.02], [-4.95, 0.62, 3.85]]}
        color="#0891b2"
        active={isPath('coa_mem')}
        showRail
        curved
        count={2}
        speed={0.72}
      />

      {/* 4. Local fast-path probe across to KMP & Hash */}
      <SignalPulse
        points={[[-6.1, 0.9, 3.1], [0, 2.2, 4.3], [5.35, 0.8, 3.35], [8.15, 0.65, 3.35]]}
        color="#059669"
        active={isPath('local_ds')}
        showRail
        curved
        count={2}
        speed={0.5}
      />

      {/* 5. DMA NIC -> L2 Switch -> NAT */}
      <SignalPulse
        points={[[-4.3, 0.56, 3.85], [-2.55, 0.88, 3.7], [-1.05, 0.55, 3.25], [1.05, 0.62, 1.05]]}
        color="#d97706"
        active={isPath('coa_cn')}
        showRail
        curved
        count={2}
        speed={0.62}
      />

      {/* 6. DNS UDP 53 Lookup arc */}
      <SignalPulse
        points={[[1.05, 0.72, 0.75], [-0.25, 1.45, -1.1], [-1.15, 1.25, -3.1]]}
        color="#7c3aed"
        active={isPath('cn_dns')}
        showRail
        curved
        count={2}
        speed={0.66}
      />

      {/* 7. CN Backbone: NAT -> ISP -> Cloud Server */}
      <SignalPulse
        points={[[1.05, 0.65, 0.85], [1.05, 0.88, -1.95], [4.5, 1.55, -2.5], [8.35, 1.15, -2.65]]}
        color="#d97706"
        active={isPath('cn_backbone')}
        showRail
        curved
        count={2}
        speed={0.62}
      />

      {/* 8. Cloud -> OS VMEM & HDD (Page Fault / i-node SCAN) */}
      <SignalPulse
        points={[[7.8, 1.45, -3.1], [1.2, 2.75, -4.4], [-5.45, 0.85, -3.55], [-4.95, 0.68, -1.6]]}
        color="#7c3aed"
        active={isPath('cloud_os_disk')}
        showRail
        curved
        count={2}
        speed={0.48}
      />

      {/* 9. Cloud Server -> B+Tree -> Graph */}
      <SignalPulse
        points={[[8.15, 1.05, -2.0], [5.35, 0.8, 0.35], [8.15, 0.68, 0.35]]}
        color="#059669"
        active={isPath('cloud_ds_index')}
        showRail
        curved
        count={2}
        speed={0.66}
      />

      {/* 10. B+Tree -> Heap Top-K -> Server */}
      <SignalPulse
        points={[[5.35, 0.72, 0.1], [5.35, 0.78, -2.65], [7.9, 1.05, -2.65]]}
        color="#10b981"
        active={isPath('cloud_ds_rank')}
        showRail
        curved
        count={2}
        speed={0.68}
      />

      {/* 11. TCP Reno Return Highway (Cloud -> ISP -> NAT -> Switch -> NIC -> Workstation) */}
      <SignalPulse
        points={[
          [8.0, 1.35, -2.2],
          [1.05, 1.1, -1.95],
          [1.05, 0.95, 1.05],
          [-1.05, 0.82, 3.25],
          [-4.95, 0.82, 3.85],
          [-8.6, 1.08, 3.35],
        ]}
        color="#e11d48"
        active={isPath('cloud_return')}
        showRail
        curved
        count={3}
        speed={0.45}
      />
    </group>
  );
};
