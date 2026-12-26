import React, { useEffect } from 'react';
import { useAppStore } from '../../../store/useAppStore';
import { OS_STORY_STEPS } from '../../../data/osStorySteps';
import { SIGNAL_COLORS } from '../../../types/course';
import { LabelBadge, SignalPulse } from '../shared/HardwarePrimitives';
import { StudioBasePlate } from '../shared/NetworkPrimitives';
import {
  BankerSafeVault3D,
  BufferConveyor3D,
  InodeVault3D,
  PcbSchedulerTower3D,
  SemaphoreGantry3D,
  VirtualMemMatrix3D,
} from '../shared/ConceptModels3D';

const KernelUnit: React.FC<{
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
  jumpTo: 'os_proc' | 'os_sync' | 'os_deadlock' | 'os_mem' | 'os_file' | 'os_io_boot';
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
  const common = { position, code, label, subLabel, accent, highlighted, inspect, scale: 1.15 };

  switch (code) {
    case 'SCHED':
      return <PcbSchedulerTower3D {...common} />;
    case 'VMEM':
      return <VirtualMemMatrix3D {...common} />;
    case 'INODE':
      return <InodeVault3D {...common} />;
    case 'BUF':
      return <BufferConveyor3D {...common} />;
    case 'PV':
      return <SemaphoreGantry3D {...common} />;
    default:
      return <BankerSafeVault3D {...common} />;
  }
};

export const OsStoryScene: React.FC = () => {
  const { stepIndex, autoPlay } = useAppStore((s) => s.osStoryState);
  const updateOsStory = useAppStore((s) => s.updateOsStory);
  const setCamera = useAppStore((s) => s.setCamera);

  const step = OS_STORY_STEPS[Math.min(stepIndex, OS_STORY_STEPS.length - 1)];

  useEffect(() => {
    setCamera(step.cameraPos, step.cameraTarget);
  }, [stepIndex, step.cameraPos, step.cameraTarget, setCamera]);

  useEffect(() => {
    if (!autoPlay) return;
    const id = window.setInterval(() => {
      updateOsStory({ stepIndex: (useAppStore.getState().osStoryState.stepIndex + 1) % OS_STORY_STEPS.length });
    }, 4800);
    return () => window.clearInterval(id);
  }, [autoPlay, updateOsStory]);

  const hl = (n: string) => step.highlightNodes.includes(n);
  const pOn = (p: string) => step.activePaths.includes(p);

  return (
    <group>
      <StudioBasePlate size={[15.0, 0.24, 9.2]} title="408-OS  //  LIFECYCLE OF ./408lab (CLICK ANY KERNEL UNIT)" />

      <KernelUnit id="os-u-sched" position={[-5.1, 0, 1.2]} code="SCHED" label="进程调度器" subLabel="PCB 五状态/RR/SJF" accent={SIGNAL_COLORS.cache} highlighted={hl('sched')} summary="管理 PCB 五状态跃迁并执行 FCFS/SJF/SRTF/RR/HRRN 调度。" specs={['阻塞态不可直接转运行态', '系统调用 TRAP 进内核态']} examTip="SJF 平均周转最优但可能饥饿！" jumpTo="os_proc" />
      <KernelUnit id="os-u-mem" position={[-2.2, 0, -1.0]} code="VMEM" label="虚存置换槽" subLabel="LRU/Clock/Belady" accent={SIGNAL_COLORS.addr} highlighted={hl('mem')} summary="响应缺页中断，用 OPT/FIFO/LRU/Clock 置换物理页框。" specs={['FIFO 唯一发生 Belady 异常', '分页内部碎片/分段外部碎片']} examTip="缺页返回后重执行引发缺页的原指令！" jumpTo="os_mem" />
      <KernelUnit id="os-u-file" position={[1.4, 0, -1.2]} code="INODE" label="i-node & 磁盘" subLabel="混合索引 + SCAN" accent={SIGNAL_COLORS.data} highlighted={hl('file')} summary="UNIX 混合索引计算盘块地址，再用 SCAN/LOOK 规划磁头寻道。" specs={['4KB/4B → 单级 4MB / 二级 4GB', 'SCAN 摸边界，LOOK 不摸']} examTip="读盘次数留意 i-node 是否已在内存！" jumpTo="os_file" />
      <KernelUnit id="os-u-io" position={[4.8, 0, 0.6]} code="BUF" label="双缓冲/SPOOLing" subLabel="max(T, C+M)" accent={SIGNAL_COLORS.ctrl} highlighted={hl('io')} summary="DMA 双缓冲提升吞吐，SPOOLing 将独占打印机虚拟成共享设备。" specs={['单缓冲 max(C,T)+M', '双缓冲 max(T,C+M)']} examTip="输入/输出井均建立在磁盘上！" jumpTo="os_io_boot" />
      <KernelUnit id="os-u-sync" position={[1.2, 0, 1.8]} code="PV" label="PV 同步闸" subLabel="empty/full/mutex" accent={SIGNAL_COLORS.alert} highlighted={hl('sync')} summary="保护临界区并发安全，严守「先同步 P、后互斥 P」防死锁。" specs={['S<0 时 |S| = 阻塞进程数', '读者写者公平闸 w=1']} examTip="颠倒 P(mutex) 顺序满缓冲必死锁！" jumpTo="os_sync" />
      <KernelUnit id="os-u-dead" position={[-2.4, 0, 1.8]} code="BANK" label="银行家校验台" subLabel="安全序列防死锁" accent={SIGNAL_COLORS.ctrl} highlighted={hl('dead')} summary="试分配后运行安全性算法，确保存在安全序列方才放行资源。" specs={['Need = Max - Allocation', '死锁 ⊂ 不安全状态']} examTip="安全状态绝无死锁！" jumpTo="os_deadlock" />

      <SignalPulse points={[[-4.2, 0.45, 0.8], [-3.0, 0.45, -0.6]]} color={SIGNAL_COLORS.addr} active={pOn('sched_mem')} speed={1.0} count={2} />
      <SignalPulse points={[[-1.3, 0.45, -1.0], [0.5, 0.45, -1.2]]} color={SIGNAL_COLORS.data} active={pOn('mem_file')} speed={1.0} count={2} />
      <SignalPulse points={[[2.3, 0.45, -0.9], [4.0, 0.45, 0.3]]} color={SIGNAL_COLORS.ctrl} active={pOn('file_io')} speed={1.0} count={2} />
      <SignalPulse points={[[4.0, 0.45, 0.9], [2.1, 0.45, 1.7]]} color={SIGNAL_COLORS.alert} active={pOn('io_sync')} speed={1.0} count={2} />
      <SignalPulse points={[[0.3, 0.45, 1.8], [-1.5, 0.45, 1.8]]} color={SIGNAL_COLORS.ctrl} active={pOn('sync_dead')} speed={1.0} count={2} />
      <SignalPulse points={[[-3.2, 0.45, 1.6], [-4.3, 0.45, 1.3]]} color={SIGNAL_COLORS.cache} active={pOn('dead_sched')} speed={1.0} count={2} />

      <LabelBadge position={[0.2, 4.25, -2.9]} text={`STEP ${step.index + 1}/9 · ${step.title}`} subText={step.subtitle} color={SIGNAL_COLORS.cache} alwaysShow />
    </group>
  );
};
