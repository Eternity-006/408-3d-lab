import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Text } from '@react-three/drei';
import * as THREE from 'three';
import { useAppStore } from '../../../store/useAppStore';
import { SIGNAL_COLORS } from '../../../types/course';
import {
  CPUSocketAssembly,
  DIMMModule,
  HDDAssembly,
  ICChip,
  LabelBadge,
  PCBBoard,
  SignalPulse,
} from '../shared/HardwarePrimitives';

export const OverviewScene: React.FC = () => {
  const exploded = useAppStore((s) => s.explodedView);
  const perf = useAppStore((s) => s.perfState);
  const isPlaying = useAppStore((s) => s.isPlaying);
  const setInspected = useAppStore((s) => s.setInspectedComponent);

  const cacheGroup = useRef<THREE.Group>(null);
  const ramGroup = useRef<THREE.Group>(null);
  const ioGroup = useRef<THREE.Group>(null);

  const clockSpeed = Math.max(0.25, Math.min(2.2, (perf.clockGHz / 3.0) * (1.2 / Math.max(0.6, perf.cpi))));

  useFrame((_, delta) => {
    const k = Math.min(1, delta * 5);
    const ex = exploded ? 1 : 0;
    if (cacheGroup.current) cacheGroup.current.position.y = THREE.MathUtils.lerp(cacheGroup.current.position.y, ex * 0.72, k);
    if (ramGroup.current) ramGroup.current.position.y = THREE.MathUtils.lerp(ramGroup.current.position.y, ex * 0.45, k);
    if (ioGroup.current) ioGroup.current.position.y = THREE.MathUtils.lerp(ioGroup.current.position.y, ex * 0.35, k);
  });

  const hl = perf.highlightedPart;

  const inspectCpuPart = (part: 'cpu' | 'alu' | 'instruction') => {
    if (part === 'alu') {
      setInspected({
        id: 'coa-alu',
        title: '算术逻辑单元 (ALU)',
        badge: 'CH02 · CPU 运算核心',
        accent: SIGNAL_COLORS.data,
        summary: '负责执行所有定点补码加减、乘除（Booth/阵列）与按位逻辑运算，并输出 OF / CF / ZF / SF 四大标志位！',
        specs: ['有符号溢出判 OF（双符号位 01/10），无符号进借位判 CF', '减法通过加负补码实现：A - B = A + [-B]补'],
        examTip: '408 必考：CF 对有符号数无意义，OF 对无符号数无意义！',
        jumpToModule: 'alu',
        jumpLabel: '进入 CH02 ALU 与 IEEE 754 实验',
      });
    } else if (part === 'instruction') {
      setInspected({
        id: 'coa-gpr',
        title: '通用寄存器组 (GPR) 与寻址引擎',
        badge: 'CH04 · 零延迟高速暂存',
        accent: SIGNAL_COLORS.addr,
        summary: '位于 CPU 芯片内部的高速触发器阵列，存放当前操作数与基址/变址指针，支撑多种指令寻址方式。',
        specs: ['典型寻址：立即、直接、间接、寄存器、基址、变址、相对(PC+A)', '小端存放：低位字节存在低地址（x86 / RISC-V 默认）'],
        examTip: '相对寻址偏移基准是「已自增指向下条指令的 PC」而非当前指令地址！',
        jumpToModule: 'instruction',
        jumpLabel: '进入 CH04 指令寻址与大小端实验',
      });
    } else {
      setInspected({
        id: 'coa-cpu',
        title: '中央处理器 (CPU：CU 控制器 + PC/IR + 5 级流水线)',
        badge: `CH05 · ${perf.clockGHz.toFixed(1)}GHz · CPI ${perf.cpi.toFixed(2)}`,
        accent: SIGNAL_COLORS.ctrl,
        summary: '按「取指 IF → 译码 ID → 执行 EX → 访存 MEM → 写回 WB」五级流水线指挥全机运行，通过旁路转发缓解数据冒险。',
        specs: ['PC 保存下条指令地址，IR 保存当前正在执行的指令', '硬布线控制器速度快，微程序控制器规整易扩展'],
        examTip: 'Load-Use 冒险即使开启全转发仍至少阻塞 1 个时钟周期！',
        jumpToModule: 'cpu',
        jumpLabel: '进入 CH05 CPU 与 5 级流水线实验',
      });
    }
  };

  return (
    <group>
      {/* Classic Matte Deep-Emerald PCB Motherboard with Gold Micro-Traces */}
      <PCBBoard size={[14.4, 0.24, 9.6]} position={[0, -0.12, 0]} showVrm />

      {/* LGA CPU Socket + Low-Profile Silicon Dies + Exploding Finned Heatsink */}
      <CPUSocketAssembly
        position={[-3.35, 0, -1.25]}
        exploded={exploded}
        clockSpeed={clockSpeed}
        highlighted={hl === 'cpu' || hl === 'alu'}
        isPlaying={isPlaying}
        onSelectModule={inspectCpuPart}
        label="CPU"
        subLabel={`${perf.clockGHz.toFixed(1)}GHz · CPI ${perf.cpi.toFixed(2)}`}
      />

      {/* Slim SRAM Cache & TLB Chips with Brushed Metallic Caps */}
      <group ref={cacheGroup} position={[0.95, 0, -1.6]}>
        <ICChip
          position={[0, 0.2, 0]}
          size={[2.1, 0.38, 2.55]}
          code="CACHE"
          accent={SIGNAL_COLORS.cache}
          label="Cache"
          subLabel="SRAM"
          highlighted={hl === 'cache'}
          metallicCap
          onClick={() =>
            setInspected({
              id: 'coa-cache',
              title: '高速缓冲存储器 (Cache · SRAM)',
              badge: 'CH03 · 缓解 CPU 与主存速度差',
              accent: SIGNAL_COLORS.cache,
              summary: '基于局部性原理，采用高速静态 RAM(SRAM) 暂存最常访问的主存块，支持直接映射、组相联与全相联。',
              specs: ['地址拆分为：标记 Tag | 组号 Index | 块内偏移 Offset', '写回法(WB)需脏位，写直达法(WT)通常配非写分配'],
              examTip: '算 Cache 总容量千万别忘加：有效位(1) + 脏位(WB有) + 替换位(组相联有) + Tag 位！',
              jumpToModule: 'memory',
              jumpLabel: '进入 CH03 Cache 与存储系统实验',
            })
          }
        />
        <ICChip
          position={[0, 0.16, 1.95]}
          size={[1.55, 0.3, 0.78]}
          code="TLB"
          accent={SIGNAL_COLORS.cache}
          onClick={() =>
            setInspected({
              id: 'coa-tlb',
              title: '快表 (TLB · 页表高速缓存)',
              badge: 'CH03 · 虚实地址转换加速',
              accent: SIGNAL_COLORS.cache,
              summary: '全相联或高组相联 SRAM 缓存，存放近期常用的「虚拟页号 → 物理页框号」映射，避免每次访存都多查一次主存页表。',
              specs: ['TLB 命中必意味着页表命中（Page Hit），但 Cache 仍可能缺失', 'TLB 缺失时再查主存慢表（页表），若再缺页则触发缺页中断'],
              examTip: '408 高频逻辑链：TLB 命中 ⇒ 页表必命中；Cache 命中 ⇒ 页表也必命中！',
              jumpToModule: 'memory',
              jumpLabel: '进入 CH03 TLB + 虚存联调实验',
            })
          }
          showPins={false}
        />
      </group>

      {/* 4 Slim Realistic Vertical DIMM Sticks */}
      <group
        ref={ramGroup}
        position={[4.45, 0, -1.45]}
        onClick={(e) => {
          e.stopPropagation();
          setInspected({
            id: 'coa-dram',
            title: '主存储器 (Main Memory · DRAM 内存条)',
            badge: 'CH03 · 电容充放电易失存储',
            accent: SIGNAL_COLORS.data,
            summary: '存放正在运行的程序与数据，采用低位多体交叉编址让 4 根存储体流水线并行供数，大幅提升主存带宽。',
            specs: ['DRAM 需周期性按行刷新（集中/分散/异步）且读出后需再生', '低位交叉编址：连续地址分布在不同体，支持流水线并行读取'],
            examTip: '4 体低位交叉连续读 n 个字耗时 = T + (n - 1) × τ！',
            jumpToModule: 'memory',
            jumpLabel: '进入 CH03 多体交叉与主存实验',
          });
        }}
        onPointerOver={() => (document.body.style.cursor = 'pointer')}
        onPointerOut={() => (document.body.style.cursor = 'auto')}
      >
        {[-1.05, -0.35, 0.35, 1.05].map((z, idx) => (
          <DIMMModule
            key={idx}
            position={[0, 0, z]}
            highlighted={hl === 'ram'}
            isPlaying={isPlaying}
            phaseOffset={idx * 0.7}
          />
        ))}
        <LabelBadge
          position={[0, 1.82, 0]}
          text="主存 DRAM"
          subText="DDR 多体交叉"
          color={SIGNAL_COLORS.data}
          pinHeight={0.42}
        />
      </group>

      {/* Restrained Low-Profile I/O Controller Chips + Satin-Silver HDD */}
      <group ref={ioGroup} position={[1.45, 0, 2.75]}>
        <ICChip
          position={[-3.45, 0.17, 0]}
          size={[1.95, 0.32, 1.35]}
          code="PIC"
          accent={SIGNAL_COLORS.alert}
          label="中断 PIC"
          highlighted={hl === 'io'}
          onClick={() =>
            setInspected({
              id: 'coa-pic',
              title: '可编程中断控制器 (PIC)',
              badge: 'CH07 · 硬件判优与屏蔽字',
              accent: SIGNAL_COLORS.alert,
              summary: '接收多路外设中断请求，通过「硬件排队器」决定响应优先级，通过「中断屏蔽字」灵活改变多重中断的实际处理顺序！',
              specs: ['中断隐指令（硬件完成）：关中断 → 保存断点 PC → 引出中断服务程序', '开中断后才允许高优先级中断嵌套抢占'],
              examTip: '屏蔽字某位为 1 表示屏蔽该级中断（含自身），0 表示允许抢占！',
              jumpToModule: 'io',
              jumpLabel: '进入 CH07 多重中断与屏蔽字实验',
            })
          }
        />
        <ICChip
          position={[-0.35, 0.17, 0]}
          size={[2.05, 0.32, 1.35]}
          code="DMA"
          accent={SIGNAL_COLORS.cache}
          label="DMA 控制器"
          highlighted={hl === 'io'}
          metallicCap
          onClick={() =>
            setInspected({
              id: 'coa-dma',
              title: '直接存储器存取控制器 (DMA)',
              badge: 'CH07 · 绕过 CPU 高速成块搬运',
              accent: SIGNAL_COLORS.cache,
              summary: '直接在高速外设（磁盘/网卡）与主存之间开辟成块数据通路，传送期间无需 CPU 逐字干预，仅在块传输完毕后发 1 次中断！',
              specs: ['三大方式：周期挪用（最常用）、停止 CPU 访问、交替访存', 'DMA 请求响应在「每个存取周期结束」，无需保存 CPU 现场！'],
              examTip: '408 必考对比：中断响应在指令周期末且须保存现场；DMA 请求在存取周期末不需保存现场！',
              jumpToModule: 'io',
              jumpLabel: '进入 CH07 DMA 与 I/O 方式实验',
            })
          }
        />
        {/* Molded Black Flat SATA Data Cable linking DMA <-> HDD */}
        <mesh position={[1.45, 0.08, 0]}>
          <boxGeometry args={[1.55, 0.04, 0.38]} />
          <meshStandardMaterial color="#1f252e" roughness={0.6} />
        </mesh>
        <HDDAssembly
          position={[3.45, 0, 0]}
          scale={0.94}
          onClick={() =>
            setInspected({
              id: 'coa-hdd',
              title: '机械磁盘外设 (HDD · 7200 RPM)',
              badge: 'CH07 · 外存块设备',
              accent: SIGNAL_COLORS.addr,
              summary: '通过磁头臂寻道 + 盘片旋转定位扇区完成读写，属于高速块设备，通常配合 DMA 控制器与主存成块交换数据。',
              specs: ['磁盘存取时间 = 寻道时间 + 平均旋转延迟(半圈) + 传输时间', '7200 RPM ⇒ 旋转一圈 8.33 ms，平均旋转延迟约 4.17 ms'],
              examTip: '读盘时若数据已在操作系统页缓存命中，则无需实际机械寻道！',
              jumpToModule: 'io',
              jumpLabel: '进入 CH07 I/O 系统实验',
            })
          }
          label="磁盘 I/O"
          subLabel="7200 RPM"
        />
      </group>

      {/* Flush PCB Bus Header Channels + Crisp Signal Beads (Clickable!) */}
      <group>
        <mesh
          position={[-5.95, 0.08, 1.48]}
          onClick={(e) => {
            e.stopPropagation();
            setInspected({
              id: 'coa-bus',
              title: '系统总线（地址 AB / 数据 DB / 控制 CB）',
              badge: 'CH06 · 共享互连通信干线',
              accent: SIGNAL_COLORS.addr,
              summary: '连接 CPU、主存与 I/O 接口的公共信息通路。同一时刻只允许一个主设备占用总线，靠集中仲裁（链式/计数器/独立请求）分配总线使用权。',
              specs: ['地址总线 AB：单向，位数决定最大寻址空间', '数据总线 DB：双向，位数决定一次传输数据宽度', '突发(Burst)传输：传 1 次首地址，连续传多个相邻数据字！'],
              examTip: '总线带宽 = (总线宽度 / 8) × (总线时钟频率 / 每周期传送拍数)！',
              jumpToModule: 'bus',
              jumpLabel: '进入 CH06 总线仲裁与带宽实验',
            });
          }}
          onPointerOver={() => (document.body.style.cursor = 'pointer')}
          onPointerOut={() => (document.body.style.cursor = 'auto')}
        >
          <boxGeometry args={[0.28, 0.16, 0.96]} />
          <meshStandardMaterial color="#181c22" roughness={0.55} />
        </mesh>
        <SignalPulse points={[[-5.8, 0.1, 1.22], [6.0, 0.1, 1.22]]} color={SIGNAL_COLORS.addr} speed={0.45 * clockSpeed} count={3} tubeRadius={0.028} />
        <SignalPulse points={[[-5.8, 0.1, 1.48], [6.0, 0.1, 1.48]]} color={SIGNAL_COLORS.data} speed={0.55 * clockSpeed} count={3} reverse tubeRadius={0.028} />
        <SignalPulse points={[[-5.8, 0.1, 1.74], [6.0, 0.1, 1.74]]} color={SIGNAL_COLORS.ctrl} speed={0.38 * clockSpeed} count={2} tubeRadius={0.024} />
        <LabelBadge position={[-5.65, 0.56, 2.38]} text="系统总线" subText="AB/DB/CB" color={SIGNAL_COLORS.addr} compact pinHeight={0.32} />

        {/* Short Inter-Chip High-Speed Links */}
        <SignalPulse points={[[-1.25, 0.18, -1.6], [-0.12, 0.18, -1.6]]} color={SIGNAL_COLORS.cache} speed={0.95 * clockSpeed} count={2} tubeRadius={0.026} />
        <SignalPulse points={[[2.0, 0.18, -1.6], [2.95, 0.18, -1.6]]} color={SIGNAL_COLORS.data} speed={0.62 * clockSpeed} count={2} tubeRadius={0.026} />
        <SignalPulse points={[[1.1, 0.14, 2.05], [4.45, 0.14, 2.05], [4.45, 0.14, 0.25]]} color={SIGNAL_COLORS.cache} speed={0.5 * clockSpeed} count={2} tubeRadius={0.024} />
        <SignalPulse points={[[3.65, 0.16, 2.75], [2.15, 0.16, 2.75]]} color={SIGNAL_COLORS.data} speed={0.6 * clockSpeed} count={2} tubeRadius={0.026} />
      </group>

      {/* Clean White PCB Silkscreen Legend */}
      <Text position={[-6.2, 0.01, 4.18]} rotation={[-Math.PI / 2, 0, 0]} fontSize={0.28} color="#9ec7b6" anchorX="left">
        408-COA-MAINBOARD  //  REV 3.0  (CLICK ANY CHIP TO INSPECT)
      </Text>
    </group>
  );
};
