import React, { useEffect } from 'react';
import { useAppStore } from '../../../store/useAppStore';
import { CN_STORY_STEPS } from '../../../data/cnStorySteps';
import { SIGNAL_COLORS } from '../../../types/course';
import { LabelBadge, SignalPulse } from '../shared/HardwarePrimitives';
import { HostTower3D, Router3D, StudioBasePlate, Switch3D } from '../shared/NetworkPrimitives';

export const CnStoryScene: React.FC = () => {
  const { stepIndex, autoPlay } = useAppStore((s) => s.cnStoryState);
  const updateCnStory = useAppStore((s) => s.updateCnStory);
  const setCamera = useAppStore((s) => s.setCamera);

  const step = CN_STORY_STEPS[Math.min(stepIndex, CN_STORY_STEPS.length - 1)];

  useEffect(() => {
    setCamera(step.cameraPos, step.cameraTarget);
  }, [stepIndex, step.cameraPos, step.cameraTarget, setCamera]);

  useEffect(() => {
    if (!autoPlay) return;
    const id = window.setInterval(() => {
      updateCnStory({ stepIndex: (useAppStore.getState().cnStoryState.stepIndex + 1) % CN_STORY_STEPS.length });
    }, 4800);
    return () => window.clearInterval(id);
  }, [autoPlay, updateCnStory]);

  const hl = (n: string) => step.highlightNodes.includes(n);
  const pOn = (p: string) => step.activePaths.includes(p);

  return (
    <group>
      <StudioBasePlate size={[15.0, 0.24, 9.2]} title="www.408lab.cn  //  FULL 408 COMPUTER NETWORKS JOURNEY (CLICK ANY NODE)" />

      {/* Panoramic Internet Topology with Distinct Industrial Hardware Form Factors — All Clickable! */}
      <HostTower3D
        position={[-5.4, 0, 1.4]}
        kind="workstation"
        code="CLIENT"
        label="用户主机"
        subLabel="192.168.1.10"
        accent={SIGNAL_COLORS.addr}
        highlighted={hl('client')}
        inspect={{
          id: 'story-client',
          title: '用户客户端主机（192.168.1.10）',
          badge: '五层协议端系统',
          accent: SIGNAL_COLORS.addr,
          summary: '发起整次网页访问的起点：依次完成 DHCP 拿 IP、DNS 查域名、ARP 找网关 MAC、TCP 三次握手与五层协议封装！',
          specs: ['私有 IP：192.168.1.10/24（通过 DHCP 获取）', '发出 HTTP GET 时，源端口为临时端口(如 5012)，目的端口 80', '帧的目的 MAC 填默认网关接口 MAC，而非远端服务器 MAC'],
          examTip: '跨网段通信时，ARP 广播只询问默认网关 MAC！',
          jumpToModule: 'cn_arch',
          jumpLabel: '查看 CN01 五层协议封装塔',
        }}
      />

      <Switch3D
        position={[-3.0, 0, 1.4]}
        label="局域网交换机"
        subLabel="L2 MAC自学习"
        accent={SIGNAL_COLORS.ctrl}
        highlighted={hl('switch')}
        scale={0.86}
        inspect={{
          id: 'story-sw',
          title: 'L2 局域网以太网交换机',
          badge: '第 2 层 · 链路层设备',
          accent: SIGNAL_COLORS.ctrl,
          summary: '连接用户主机与 NAT 网关：收到帧后先按「源 MAC → 入端口」自学习，再按「目的 MAC」查转发表单播转发（广播全 F 则泛洪）。',
          specs: ['经过交换机：源/目的 MAC 不变，源/目的 IP 也不变', '隔离冲突域，但不隔离广播域（DHCP/ARP 广播会被泛洪）'],
          examTip: '2020 408 第 47 题核心：交换机收到广播帧向除入端口外的所有端口泛洪！',
          jumpToModule: 'cn_link',
          jumpLabel: '进入 CN03 链路层与交换机实验',
        }}
      />

      <Router3D
        position={[-0.4, 0, 0.4]}
        label="NAT 网关路由器"
        subLabel="202.118.1.1"
        accent={SIGNAL_COLORS.cache}
        highlighted={hl('nat')}
        inspect={{
          id: 'story-nat',
          title: '企业/家庭 NAT 边界网关路由器',
          badge: '第 3 层 + 端口转换 NAPT',
          accent: SIGNAL_COLORS.cache,
          summary: '阻隔局域网广播域；将内网私有地址 192.168.1.10:5012 转换为公网 202.118.1.1:40001 并写入 NAT 映射表，同时改写 MAC 并令 TTL-1。',
          specs: ['去程改写：源 IP、源端口、源/目的 MAC、TTL-1', '回程查表：还原目的 IP 与目的端口回内网主机'],
          examTip: '经过普通路由器 IP 不变，经过 NAT 路由器源 IP 与源端口也会变！',
          jumpToModule: 'cn_net',
          jumpLabel: '进入 CN04 NAT 与 CIDR 路由实验',
        }}
      />

      <Router3D
        position={[2.8, 0, 0.4]}
        label="ISP 骨干路由器"
        subLabel="OSPF/BGP"
        accent={SIGNAL_COLORS.addr}
        highlighted={hl('isp')}
        inspect={{
          id: 'story-isp',
          title: 'ISP 自治系统骨干路由器',
          badge: 'CIDR 最长前缀匹配 + MTU 分片',
          accent: SIGNAL_COLORS.addr,
          summary: '自治系统内部跑 OSPF、自治系统之间跑 BGP(TCP 179) 维护全网路由表，对每个 IP 分组执行最长前缀匹配，必要时按 8B 对齐分片。',
          specs: ['转发动作：查路由表 → TTL 减 1 → 重算检验和 → 重封下一跳 MAC', '路由器只分片、不重组（重组推迟到最终目的主机）'],
          examTip: '2024 408 第 47 题：大型 AS 内部用 OSPF（无 RIP 15 跳限制），AS 间用 eBGP！',
          jumpToModule: 'cn_net',
          jumpLabel: '进入 CN04 CIDR 与 IPv4 分片台',
        }}
      />

      <HostTower3D
        position={[0.6, 0, -2.5]}
        kind="dns"
        code="DNS"
        label="DNS 域名塔"
        subLabel="UDP 53"
        accent={SIGNAL_COLORS.cache}
        highlighted={hl('dns')}
        scale={0.88}
        inspect={{
          id: 'story-dns',
          title: 'DNS 层次域名解析系统',
          badge: 'CN06 · 应用层 UDP 53',
          accent: SIGNAL_COLORS.cache,
          summary: '将人类易记的域名 `www.408lab.cn` 逐级解析为服务器公网 IP `120.24.8.1`。',
          specs: ['主机→本地 DNS：递归查询', '本地 DNS→根(.)→顶级(.cn)→权威 DNS：迭代查询'],
          examTip: 'DNS 优先用 UDP 53 端口，快速完成单次问答。',
          jumpToModule: 'cn_app',
          jumpLabel: '进入 CN06 DNS 与 HTTP 实验',
        }}
      />

      <HostTower3D
        position={[5.6, 0, 0.4]}
        kind="server"
        code="WEB"
        label="408lab 服务器"
        subLabel="120.24.8.1:80"
        accent={SIGNAL_COLORS.data}
        highlighted={hl('server')}
        inspect={{
          id: 'story-web',
          title: '目标 Web 机架服务器（120.24.8.1:80）',
          badge: 'TCP/HTTP 终点端系统',
          accent: SIGNAL_COLORS.data,
          summary: '完成 TCP 三次握手与 IP 分片重组后，沿 HTTP/1.1 持续流水线连接高速传回 HTML 与静态资源，全程受 TCP Reno 拥塞控制与 rwnd 流量控制约束。',
          specs: ['传输端口：TCP 80 (HTTP) / TCP 443 (HTTPS)', '数据发完后配合客户端完成四次挥手优雅断开连接'],
          examTip: 'HTTP/1.1 持续流水线复用单条 TCP，多个页面对象总耗时可降至 3 RTT！',
          jumpToModule: 'cn_trans',
          jumpLabel: '进入 CN05 TCP 握手与 Reno 拥塞实验',
        }}
      />

      {/* Active Journey Paths */}
      <SignalPulse points={[[-4.6, 0.35, 1.4], [-3.9, 0.35, 1.4]]} color={SIGNAL_COLORS.addr} active={pOn('client_sw')} speed={1.0} count={2} tubeRadius={0.036} />
      <SignalPulse points={[[-2.0, 0.35, 1.4], [-1.3, 0.35, 0.7]]} color={SIGNAL_COLORS.ctrl} active={pOn('sw_nat')} speed={1.0} count={2} tubeRadius={0.036} />
      <SignalPulse points={[[-0.2, 0.45, -0.35], [0.5, 0.45, -1.8]]} color={SIGNAL_COLORS.cache} active={pOn('nat_dns')} speed={1.0} count={2} tubeRadius={0.036} />
      <SignalPulse points={[[0.65, 0.38, 0.4], [1.75, 0.38, 0.4]]} color={SIGNAL_COLORS.cache} active={pOn('nat_isp')} speed={1.0} count={3} tubeRadius={0.038} />
      <SignalPulse points={[[3.85, 0.38, 0.4], [4.85, 0.38, 0.4]]} color={SIGNAL_COLORS.alert} active={pOn('isp_server')} speed={1.0} count={3} tubeRadius={0.038} />

      {/* Return data stream (step 7) */}
      <SignalPulse points={[[4.85, 0.65, 0.7], [3.85, 0.65, 0.7]]} color={SIGNAL_COLORS.data} active={pOn('server_isp_ret')} speed={1.1} count={3} tubeRadius={0.04} />
      <SignalPulse points={[[1.75, 0.65, 0.7], [0.65, 0.65, 0.7]]} color={SIGNAL_COLORS.data} active={pOn('isp_nat_ret')} speed={1.1} count={3} tubeRadius={0.04} />
      <SignalPulse points={[[-1.3, 0.65, 0.85], [-4.6, 0.65, 1.65]]} color={SIGNAL_COLORS.data} active={pOn('nat_client_ret')} speed={1.1} count={4} tubeRadius={0.04} />

      <LabelBadge
        position={[0.2, 3.35, -0.6]}
        text={`STEP ${step.index + 1}/9 · ${step.title}`}
        subText={step.subtitle}
        color={SIGNAL_COLORS.addr}
        alwaysShow
      />
    </group>
  );
};
