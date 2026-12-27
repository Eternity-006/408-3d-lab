import React, { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { ContactShadows, Environment, Lightformer } from '@react-three/drei';
import * as THREE from 'three';
import {
  ArrowRight,
  EyeOff,
  Layers,
  MousePointerClick,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  Tag,
  Waves,
  X,
} from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { SIGNAL_COLORS } from '../../types/course';
import { simulateCache } from '../../utils/cacheSim';
import { simulatePipeline } from '../../utils/pipelineSim';
import { calcChannelCapacity, matchLongestPrefix, simulateTcpReno } from '../../utils/cnSim';
import { CameraRig } from './shared/CameraRig';
import { FluidStudioFloor } from './shared/FluidStudioFloor';
import { ParticleField3D } from './shared/ParticleField3D';
import { OverviewScene } from './scenes/OverviewScene';
import { AluDataScene } from './scenes/AluDataScene';
import { MemoryScene } from './scenes/MemoryScene';
import { InstructionScene } from './scenes/InstructionScene';
import { CpuPipelineScene } from './scenes/CpuPipelineScene';
import { BusScene } from './scenes/BusScene';
import { IoScene } from './scenes/IoScene';
import { StoryJourneyScene } from './scenes/StoryJourneyScene';
import { CnArchScene } from './cn/CnArchScene';
import { CnPhyScene } from './cn/CnPhyScene';
import { CnLinkScene } from './cn/CnLinkScene';
import { CnNetScene } from './cn/CnNetScene';
import { CnTransScene } from './cn/CnTransScene';
import { CnAppScene } from './cn/CnAppScene';
import { CnStoryScene } from './cn/CnStoryScene';
import { Ds1LinearScene } from './ds/Ds1LinearScene';
import { Ds2StackKmpScene } from './ds/Ds2StackKmpScene';
import { Ds3TreeScene } from './ds/Ds3TreeScene';
import { Ds4BalancedScene } from './ds/Ds4BalancedScene';
import { Ds5GraphScene } from './ds/Ds5GraphScene';
import { Ds6SearchScene } from './ds/Ds6SearchScene';
import { Ds7SortScene } from './ds/Ds7SortScene';
import { DsStoryScene } from './ds/DsStoryScene';
import { Os1ProcScene } from './os/Os1ProcScene';
import { Os2SyncScene } from './os/Os2SyncScene';
import { Os3DeadlockScene } from './os/Os3DeadlockScene';
import { Os4MemScene } from './os/Os4MemScene';
import { Os5FileScene } from './os/Os5FileScene';
import { Os6IoBootScene } from './os/Os6IoBootScene';
import { OsStoryScene } from './os/OsStoryScene';
import { Grand408Scene } from './Grand408Scene';
import { GRAND_408_STEPS } from '../../data/grand408Steps';

const SceneSwitcher: React.FC = () => {
  const activeModule = useAppStore((s) => s.activeModule);
  switch (activeModule) {
    case 'overview':
      return <OverviewScene />;
    case 'alu':
      return <AluDataScene />;
    case 'memory':
      return <MemoryScene />;
    case 'instruction':
      return <InstructionScene />;
    case 'cpu':
      return <CpuPipelineScene />;
    case 'bus':
      return <BusScene />;
    case 'io':
      return <IoScene />;
    case 'story':
      return <StoryJourneyScene />;
    case 'cn_arch':
      return <CnArchScene />;
    case 'cn_phy':
      return <CnPhyScene />;
    case 'cn_link':
      return <CnLinkScene />;
    case 'cn_net':
      return <CnNetScene />;
    case 'cn_trans':
      return <CnTransScene />;
    case 'cn_app':
      return <CnAppScene />;
    case 'cn_story':
      return <CnStoryScene />;
    case 'ds_linear':
      return <Ds1LinearScene />;
    case 'ds_stack_kmp':
      return <Ds2StackKmpScene />;
    case 'ds_tree':
      return <Ds3TreeScene />;
    case 'ds_balanced':
      return <Ds4BalancedScene />;
    case 'ds_graph':
      return <Ds5GraphScene />;
    case 'ds_search':
      return <Ds6SearchScene />;
    case 'ds_sort':
      return <Ds7SortScene />;
    case 'ds_story':
      return <DsStoryScene />;
    case 'os_proc':
      return <Os1ProcScene />;
    case 'os_sync':
      return <Os2SyncScene />;
    case 'os_deadlock':
      return <Os3DeadlockScene />;
    case 'os_mem':
      return <Os4MemScene />;
    case 'os_file':
      return <Os5FileScene />;
    case 'os_io_boot':
      return <Os6IoBootScene />;
    case 'os_story':
      return <OsStoryScene />;
    case 'grand_408':
      return <Grand408Scene />;
    default:
      return <OverviewScene />;
  }
};

const LiveTelemetryPill: React.FC = () => {
  const activeModule = useAppStore((s) => s.activeModule);
  const perf = useAppStore((s) => s.perfState);
  const alu = useAppStore((s) => s.aluState);
  const mem = useAppStore((s) => s.memoryState);
  const inst = useAppStore((s) => s.instState);
  const cpu = useAppStore((s) => s.cpuState);
  const bus = useAppStore((s) => s.busState);
  const io = useAppStore((s) => s.ioState);
  const story = useAppStore((s) => s.storyState);
  const cnArch = useAppStore((s) => s.cnArchState);
  const cnPhy = useAppStore((s) => s.cnPhyState);
  const cnLink = useAppStore((s) => s.cnLinkState);
  const cnNet = useAppStore((s) => s.cnNetState);
  const cnTrans = useAppStore((s) => s.cnTransState);
  const cnApp = useAppStore((s) => s.cnAppState);
  const cnStory = useAppStore((s) => s.cnStoryState);
  const dsLinear = useAppStore((s) => s.dsLinearState);
  const dsStackKmp = useAppStore((s) => s.dsStackKmpState);
  const dsTree = useAppStore((s) => s.dsTreeState);
  const dsBal = useAppStore((s) => s.dsBalancedState);
  const dsGraph = useAppStore((s) => s.dsGraphState);
  const dsSearch = useAppStore((s) => s.dsSearchState);
  const dsSort = useAppStore((s) => s.dsSortState);
  const dsStory = useAppStore((s) => s.dsStoryState);
  const osProc = useAppStore((s) => s.osProcState);
  const osSync = useAppStore((s) => s.osSyncState);
  const osDead = useAppStore((s) => s.osDeadlockState);
  const osMem = useAppStore((s) => s.osMemState);
  const osFile = useAppStore((s) => s.osFileState);
  const osIo = useAppStore((s) => s.osIoBootState);
  const osStory = useAppStore((s) => s.osStoryState);
  const grand = useAppStore((s) => s.grandState);

  const cacheSim = useMemo(
    () =>
      activeModule === 'memory' && mem.mode === 'cache'
        ? simulateCache(
            {
              mapping: mem.mapping,
              replacePolicy: mem.replacePolicy,
              writePolicy: mem.writePolicy,
              totalLines: mem.totalLines,
              blockBytes: mem.blockBytes,
              memAddrBits: mem.memAddrBits,
            },
            mem.traceInput,
          )
        : null,
    [activeModule, mem],
  );

  const pipeSim = useMemo(
    () =>
      activeModule === 'cpu' && cpu.mode === 'pipeline'
        ? simulatePipeline(cpu.pipelinePreset, cpu.forwarding, cpu.branchPredict)
        : null,
    [activeModule, cpu.mode, cpu.pipelinePreset, cpu.forwarding, cpu.branchPredict],
  );

  const text = (() => {
    switch (activeModule) {
      case 'overview': {
        const mips = ((perf.clockGHz * 1000) / perf.cpi).toFixed(0);
        return `CH01 · ${perf.clockGHz.toFixed(1)}GHz · CPI ${perf.cpi.toFixed(2)} · ${mips} MIPS`;
      }
      case 'alu':
        return `CH02 · ${alu.mode === 'complement' ? `ALU ${alu.opA}${alu.operation === 'add' ? '+' : '-'}${alu.opB}` : alu.mode === 'float754' ? `IEEE754 · ${alu.floatInput}` : `BOOTH ${alu.boothA}×${alu.boothB}`}`;
      case 'memory':
        if (mem.mode === 'cache' && cacheSim) {
          return `CH03 · ${mem.mapping.toUpperCase()} ${mem.writePolicy.toUpperCase()}+${mem.replacePolicy.toUpperCase()} · HIT ${(cacheSim.hitRate * 100).toFixed(0)}%`;
        }
        return `CH03 · ${mem.mode === 'tlb' ? `TLB+PT+CACHE` : `${mem.interleaveMode === 'low' ? '低位交叉并行' : '高位交叉顺序'}`}`;
      case 'instruction':
        return `CH04 · ${inst.subMode === 'endian' ? `${inst.endian.toUpperCase()}-ENDIAN · ${inst.aligned ? 'ALIGNED' : 'UNALIGNED'}` : `ADDR: ${inst.addressingMode.toUpperCase()}`}`;
      case 'cpu':
        if (cpu.mode === 'pipeline' && pipeSim) {
          return `CH05 · CYCLE C${Math.min(cpu.cycle, pipeSim.totalCycles)}/${pipeSim.totalCycles} · STALL ${pipeSim.stallCount} · FWD ${cpu.forwarding ? 'ON' : 'OFF'}`;
        }
        return `CH05 · DATAPATH · ${cpu.instruction} · STEP ${cpu.microStep + 1}/5`;
      case 'bus': {
        const bw = (bus.busWidthBits / 8) * (bus.busClockMHz / bus.cyclesPerTransfer);
        return `CH06 · ${bus.arbMode.toUpperCase()} · ${bus.busWidthBits}b · ${bw.toFixed(0)} MB/s`;
      }
      case 'io':
        return `CH07 · ${io.mode.toUpperCase()}${io.mode === 'dma' ? ` (${io.dmaMode.toUpperCase()})` : io.mode === 'interrupt' ? ` · T=${io.simTick}` : ''}`;
      case 'story':
        return `LINK · STEP ${story.stepIndex + 1}/9 · a[i] = b[i] + c`;
      case 'cn_arch':
        return `CN01 · L${5 - Math.min(4, cnArch.encapStep)} · ${cnArch.rateMbps}Mb/s · ${cnArch.distanceKm}km`;
      case 'cn_phy': {
        const cap = calcChannelCapacity(cnPhy.bandwidthHz, cnPhy.levelsV, cnPhy.snrDb);
        return `CN02 · ${cnPhy.encoding.toUpperCase()} · ${(cap.effectiveLimitBps / 1000).toFixed(1)} kb/s`;
      }
      case 'cn_link':
        return `CN03 · ${cnLink.mode === 'sliding' ? `${cnLink.protocol.toUpperCase()} WT=${cnLink.winTx}` : cnLink.mode === 'csmacd' ? `CSMA/CD ${cnLink.csmaCableM}m` : 'HUB / SWITCH / ROUTER'}`;
      case 'cn_net': {
        if (cnNet.mode === 'cidr') {
          const matched = matchLongestPrefix(cnNet.targetIp);
          return `CN04 · CIDR · ${cnNet.targetIp} → /${matched.winner?.prefix ?? 0}`;
        }
        return `CN04 · ${cnNet.mode === 'fragment' ? `IPv4 ${cnNet.totalBytes}B / MTU ${cnNet.mtuBytes}B` : `NAT+ARP STEP ${cnNet.natStep + 1}/5`}`;
      }
      case 'cn_trans': {
        if (cnTrans.mode === 'congestion') {
          const pts = simulateTcpReno(cnTrans.initSsthresh, cnTrans.rwnd, cnTrans.lossEvents, 16);
          const cur = pts[Math.min(Math.max(0, cnTrans.activeRtt - 1), pts.length - 1)];
          return `CN05 · RTT ${cur.rtt} · cwnd=${cur.cwnd} · swnd=${cur.effectiveWin}`;
        }
        return `CN05 · TCP ${cnTrans.handshakePhase === 'connect' ? '3-WAY HANDSHAKE' : '4-WAY CLOSE'}`;
      }
      case 'cn_app':
        return `CN06 · ${cnApp.mode === 'dns' ? `DNS ${cnApp.dnsMode.toUpperCase()}` : `HTTP · ${cnApp.objects} OBJ · RTT ${cnApp.rttMs}ms`}`;
      case 'cn_story':
        return `LINK · STEP ${cnStory.stepIndex + 1}/9 · www.408lab.cn`;
      case 'ds_linear':
        return `DS01 · ${dsLinear.mode.toUpperCase()} · STEP ${dsLinear.step + 1}`;
      case 'ds_stack_kmp':
        return `DS02 · ${dsStackKmp.mode === 'kmp' ? `KMP (${dsStackKmp.useNextVal ? 'nextval' : 'next'})` : dsStackKmp.mode === 'queue' ? `QUEUE M=8` : 'INFIX→POSTFIX'}`;
      case 'ds_tree':
        return `DS03 · ${dsTree.mode === 'traversal' ? dsTree.travOrder.toUpperCase() : dsTree.mode.toUpperCase()}`;
      case 'ds_balanced':
        return `DS04 · ${dsBal.mode === 'avl' ? `AVL (${dsBal.avlPreset.toUpperCase()})` : dsBal.mode === 'rb' ? 'RED-BLACK TREE' : `B-TREE ORDER ${dsBal.btreeOrder}`}`;
      case 'ds_graph':
        return `DS05 · ${dsGraph.algo.toUpperCase()} · STEP ${dsGraph.step + 1}`;
      case 'ds_search':
        return `DS06 · ${dsSearch.mode === 'hash' ? `HASH m=${dsSearch.tableSize} p=${dsSearch.modP}` : `BST (${dsSearch.midMode.toUpperCase()})`}`;
      case 'ds_sort':
        return `DS07 · ${dsSort.algo.toUpperCase()} · STEP ${dsSort.step + 1}`;
      case 'ds_story':
        return `LINK · STEP ${dsStory.stepIndex + 1}/9 · 百万级搜索`;
      case 'os_proc':
        return `OS01 · ${osProc.mode === 'states' ? `PCB ${osProc.procState.toUpperCase()}` : `${osProc.schedAlgo.toUpperCase()} SCHED`}`;
      case 'os_sync':
        return `OS02 · ${osSync.mode.toUpperCase()}${osSync.badOrder && osSync.mode === 'prod_cons' ? ' · DEADLOCK!' : ''}`;
      case 'os_deadlock':
        return `OS03 · BANKER · STEP ${osDead.step + 1}`;
      case 'os_mem':
        return `OS04 · ${osMem.mode === 'paging' ? `${osMem.pageAlgo.toUpperCase()} ${osMem.frameCount}F` : `${osMem.allocAlgo.toUpperCase()} FIT`}`;
      case 'os_file':
        return `OS05 · ${osFile.mode === 'inode' ? `i-node ${osFile.blockBytes / 1024}KB` : `${osFile.diskAlgo.toUpperCase()} DISK`}`;
      case 'os_io_boot':
        return `OS06 · ${osIo.mode === 'buffer' ? `BUF T=${osIo.bufT} M=${osIo.bufM} C=${osIo.bufC}` : 'SPOOLING'}`;
      case 'os_story':
        return `LINK · STEP ${osStory.stepIndex + 1}/9 · ./408lab`;
      case 'grand_408':
        return `408 全景 · STEP ${grand.stepIndex + 1}/12 · ${GRAND_408_STEPS[grand.stepIndex]?.timeLabel ?? '0.01 ms'}`;
      default:
        return '408 3D LAB READY';
    }
  })();

  return (
    <div className="hidden md:flex glass-panel border rounded-full px-3 h-8 items-center gap-2 text-[10.5px] font-mono text-slate-700 dark:text-slate-200 pointer-events-none shrink-0">
      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-breathe shrink-0" />
      <span className="truncate max-w-[260px] tabular-nums">{text}</span>
    </div>
  );
};

const Grand408FloatingBanner: React.FC = () => {
  const { stepIndex } = useAppStore((s) => s.grandState);
  const step = GRAND_408_STEPS[Math.min(stepIndex, GRAND_408_STEPS.length - 1)];
  const accent =
    step.subjects.length > 1
      ? '#4f46e5'
      : step.subjects[0] === 'coa'
        ? '#2563eb'
        : step.subjects[0] === 'os'
          ? '#7c3aed'
          : step.subjects[0] === 'cn'
            ? '#d97706'
            : '#059669';

  return (
    <div
      key={step.index}
      className="self-center max-w-full glass-panel border rounded-2xl px-4 py-2 text-center shadow-soft pointer-events-none animate-fade-up"
      style={{ borderColor: `${accent}35` }}
    >
      <div className="flex flex-wrap items-center justify-center gap-2 text-[12px] font-semibold text-slate-900 dark:text-white leading-tight">
        <span
          className="px-2 py-0.5 rounded-full font-mono text-[10px] text-white shrink-0"
          style={{ backgroundColor: accent }}
        >
          t = {step.timeLabel}
        </span>
        <span>{step.title}</span>
      </div>
      <div className="text-[10.5px] font-mono text-slate-500 dark:text-slate-300 mt-0.5 truncate max-w-full">
        {step.subtitle}
      </div>
    </div>
  );
};

const ComponentInspectCard: React.FC = () => {
  const info = useAppStore((s) => s.inspectedComponent);
  const setInspected = useAppStore((s) => s.setInspectedComponent);
  const setActiveModule = useAppStore((s) => s.setActiveModule);

  if (!info) return null;

  return (
    <div
      key={info.id}
      className="absolute bottom-[74px] lg:bottom-14 left-3 right-3 sm:right-auto sm:w-[352px] glass-panel border rounded-2xl p-4 shadow-float z-30 text-xs space-y-2.5 animate-scale-in"
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0 space-y-1">
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: info.accent }} />
            <span
              className="text-[10px] font-mono font-semibold px-2 py-0.5 rounded-full"
              style={{
                color: info.accent,
                backgroundColor: `${info.accent}14`,
              }}
            >
              {info.badge}
            </span>
          </div>
          <h4 className="text-[14px] font-semibold text-slate-900 dark:text-white leading-snug tracking-tight">{info.title}</h4>
        </div>
        <button
          onClick={() => setInspected(null)}
          className="p-1 rounded-lg hover:bg-slate-900/[0.06] dark:hover:bg-white/10 text-slate-400 hover:text-slate-800 dark:hover:text-white shrink-0"
          title="关闭说明卡"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>

      <p className="text-[11px] text-slate-700 dark:text-slate-200 leading-relaxed">{info.summary}</p>

      {info.specs.length > 0 && (
        <ul className="space-y-1 text-[11px] text-slate-600 dark:text-slate-300 bg-slate-50/90 dark:bg-slate-900/60 border border-slate-200/80 dark:border-slate-800 rounded-xl px-2.5 py-2">
          {info.specs.map((sp, i) => (
            <li key={i} className="flex items-start gap-1.5 leading-snug">
              <span className="mt-1.5 w-1 h-1 rounded-full shrink-0" style={{ backgroundColor: info.accent }} />
              <span>{sp}</span>
            </li>
          ))}
        </ul>
      )}

      {info.examTip && (
        <div className="rounded-lg bg-amber-50/90 dark:bg-amber-950/35 border border-amber-200 dark:border-amber-500/35 px-2.5 py-1.5 text-[10.5px] text-amber-900 dark:text-amber-200 leading-snug">
          ★ 408 考点：{info.examTip}
        </div>
      )}

      {info.jumpToModule && (
        <button
          onClick={() => setActiveModule(info.jumpToModule!, 'lab')}
          className="w-full py-1.5 px-3 rounded-lg text-[11px] font-semibold text-white flex items-center justify-center gap-1.5 transition shadow-sm hover:opacity-95"
          style={{ backgroundColor: info.accent }}
        >
          <span>{info.jumpLabel ?? '进入对应章节 3D 实验'}</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      )}
    </div>
  );
};

export const SceneCanvas: React.FC = () => {
  const activeSubject = useAppStore((s) => s.activeSubject);
  const activeModule = useAppStore((s) => s.activeModule);
  const theme = useAppStore((s) => s.theme);
  const showLabels = useAppStore((s) => s.showLabels);
  const fluidBg = useAppStore((s) => s.fluidBg);
  const particleBg = useAppStore((s) => s.particleBg);
  const explodedView = useAppStore((s) => s.explodedView);
  const isPlaying = useAppStore((s) => s.isPlaying);
  const inspectedComponent = useAppStore((s) => s.inspectedComponent);
  const setShowLabels = useAppStore((s) => s.setShowLabels);
  const setFluidBg = useAppStore((s) => s.setFluidBg);
  const setParticleBg = useAppStore((s) => s.setParticleBg);
  const setExplodedView = useAppStore((s) => s.setExplodedView);
  const setIsPlaying = useAppStore((s) => s.setIsPlaying);
  const setInspectedComponent = useAppStore((s) => s.setInspectedComponent);
  const resetCamera = useAppStore((s) => s.resetCamera);

  const [isMobile, setIsMobile] = useState(
    () => typeof window !== 'undefined' && window.innerWidth < 768,
  );
  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const wrapRef = useRef<HTMLDivElement>(null);
  const rafRef = useRef<number | null>(null);
  const handleBackdropPointer = (e: React.PointerEvent<HTMLDivElement>) => {
    if (rafRef.current !== null || !wrapRef.current) return;
    const rect = wrapRef.current.getBoundingClientRect();
    const px = ((e.clientX - rect.left) / Math.max(1, rect.width)) * 100;
    const py = ((e.clientY - rect.top) / Math.max(1, rect.height)) * 100;
    rafRef.current = window.requestAnimationFrame(() => {
      wrapRef.current?.style.setProperty('--mx', `${px.toFixed(1)}%`);
      wrapRef.current?.style.setProperty('--my', `${py.toFixed(1)}%`);
      rafRef.current = null;
    });
  };

  const isDark = theme === 'dark';
  const fogHex = isDark ? '#080a0e' : '#ecefe9';
  const accentHex =
    activeModule === 'grand_408'
      ? isDark ? '#e2e8f0' : '#111418'
      : activeSubject === 'ds'
        ? isDark ? '#34d399' : '#047857'
        : activeSubject === 'os'
          ? isDark ? '#a78bfa' : '#6d28d9'
          : activeSubject === 'cn'
            ? isDark ? '#fbbf24' : '#b45309'
            : isDark ? '#60a5fa' : '#1d4ed8';
  const isGrand = activeModule === 'grand_408';

  return (
    <div
      ref={wrapRef}
      onPointerMove={handleBackdropPointer}
      className="relative w-full h-full studio-backdrop overflow-hidden touch-none"
    >
      {/* Ultra-fine matte film grain overlay eliminating gradient banding */}
      <div className="pointer-events-none absolute inset-0 studio-grain z-0" />

      <Canvas
        shadows
        dpr={isMobile ? [1, 1.5] : [1, 2]}
        camera={{ position: [13.5, 10.5, 16.5], fov: 40, near: 0.1, far: 260 }}
        gl={{
          antialias: true,
          alpha: true,
          powerPreference: 'high-performance',
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: isDark ? 1.08 : 1.02,
        }}
        onPointerMissed={() => setInspectedComponent(null)}
      >
        <fog attach="fog" args={[fogHex, 72, 185]} />

        {/* Architectural Studio Three-Point Softbox Lighting */}
        <ambientLight intensity={isDark ? 0.52 : 0.78} />
        <hemisphereLight args={[isDark ? '#cfe2ff' : '#ffffff', isDark ? '#0f172a' : '#cfd7e3', isDark ? 0.55 : 0.85]} />
        <directionalLight
          position={[12, 20, 12]}
          intensity={isDark ? 1.5 : 1.65}
          castShadow
          shadow-mapSize={isMobile ? [1024, 1024] : [2048, 2048]}
          shadow-radius={4}
          shadow-camera-left={-18}
          shadow-camera-right={18}
          shadow-camera-top={18}
          shadow-camera-bottom={-18}
          shadow-bias={-0.00035}
          color="#fffdf8"
        />
        {/* Cool rim fill */}
        <directionalLight position={[-14, 11, -11]} intensity={isDark ? 0.58 : 0.62} color={isDark ? '#7dd3fc' : '#dbeafe'} />
        {/* Warm subtle bounce */}
        <directionalLight position={[10, 4, -12]} intensity={isDark ? 0.25 : 0.32} color="#fef3c7" />

        <Suspense fallback={null}>
          <Environment resolution={256} frames={1} environmentIntensity={isDark ? 0.48 : 0.76}>
            <Lightformer form="rect" intensity={2.4} position={[0, 10, 2]} scale={[22, 12, 1]} rotation={[Math.PI / 2, 0, 0]} color="#ffffff" />
            <Lightformer form="rect" intensity={1.35} position={[-12, 5, -4]} scale={[12, 6, 1]} rotation={[0, Math.PI / 3, 0]} color="#e0f2fe" />
            <Lightformer form="rect" intensity={1.15} position={[12, 5, 4]} scale={[12, 6, 1]} rotation={[0, -Math.PI / 2.5, 0]} color="#fef3c7" />
            <Lightformer form="ring" intensity={0.7} position={[0, 1, -14]} scale={[14, 14, 1]} color={isDark ? '#818cf8' : '#e2e8f0'} />
          </Environment>
          <SceneSwitcher />
        </Suspense>

        {/* Grounded Soft Studio Contact Shadows */}
        <ContactShadows
          position={[0, -0.32, 0]}
          opacity={isDark ? 0.6 : 0.34}
          scale={34}
          blur={2.4}
          far={6.5}
          color={isDark ? '#000000' : '#0f172a'}
        />

        {/* Interactive GLSL Fluid Displacement Floor & Warped Studio Grid */}
        <FluidStudioFloor
          isDark={isDark}
          accentHex={accentHex}
          enabled={fluidBg}
          isMobile={isMobile}
          maskRadiusX={isGrand ? 11.1 : 7.4}
          maskRadiusZ={isGrand ? 6.4 : 5.0}
        />

        {/* Interactive GPU Particle Flow Field & Micro-Filament Constellation */}
        <ParticleField3D
          isDark={isDark}
          accentHex={accentHex}
          enabled={particleBg}
          isGrand={isGrand}
          isMobile={isMobile}
          maskRadiusX={isGrand ? 11.4 : 7.6}
          maskRadiusZ={isGrand ? 6.7 : 5.2}
        />

        <CameraRig />
      </Canvas>

      {/* Subtle veil crossfade on module transitions */}
      <div
        key={activeModule}
        className="pointer-events-none absolute inset-0 bg-[var(--veil)] opacity-0 animate-veil z-10"
      />

      {/* Top floating bar: unified capsule toolbar + live telemetry */}
      <div className="absolute top-3 left-3 right-3 flex flex-col gap-2 z-20 pointer-events-none">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="glass-panel border rounded-full p-1 inline-flex flex-wrap items-center gap-0.5 pointer-events-auto shadow-soft">
            <button
              onClick={resetCamera}
              className="h-7 px-2.5 rounded-full text-[11.5px] font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-900/[0.06] dark:hover:bg-white/[0.08] flex items-center gap-1.5"
              title="复位 3D 视角"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              复位视角
            </button>

            <span className="w-px h-3.5 bg-slate-900/10 dark:bg-white/10" />

            <button
              onClick={() => setIsPlaying(!isPlaying)}
              className={`h-7 px-2.5 rounded-full text-[11.5px] font-medium flex items-center gap-1.5 ${
                isPlaying
                  ? 'text-emerald-700 bg-emerald-500/10 dark:text-emerald-300 dark:bg-emerald-500/15'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-900/[0.06] dark:hover:bg-white/[0.08]'
              }`}
              title={isPlaying ? '暂停信号动画' : '播放信号动画'}
            >
              {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              {isPlaying ? '运行中' : '已暂停'}
            </button>

            <span className="w-px h-3.5 bg-slate-900/10 dark:bg-white/10" />

            <button
              onClick={() => setShowLabels(!showLabels)}
              className={`h-7 px-2.5 rounded-full text-[11.5px] font-medium flex items-center gap-1.5 ${
                showLabels
                  ? 'text-accent bg-accent/10'
                  : 'text-slate-500 dark:text-slate-400 hover:bg-slate-900/[0.06] dark:hover:bg-white/[0.08]'
              }`}
              title="显示/隐藏 3D 标注"
            >
              {showLabels ? <Tag className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
              <span className="hidden sm:inline">{showLabels ? '标注开' : '标注关'}</span>
            </button>

            <span className="w-px h-3.5 bg-slate-900/10 dark:bg-white/10" />

            <button
              onClick={() => setFluidBg(!fluidBg)}
              className={`h-7 px-2.5 rounded-full text-[11.5px] font-medium flex items-center gap-1.5 ${
                fluidBg
                  ? 'text-accent bg-accent/10'
                  : 'text-slate-500 dark:text-slate-400 hover:bg-slate-900/[0.06] dark:hover:bg-white/[0.08]'
              }`}
              title={fluidBg ? '关闭背景流体波纹' : '开启背景流体波纹'}
            >
              <Waves className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{fluidBg ? '流体开' : '流体关'}</span>
            </button>

            <span className="w-px h-3.5 bg-slate-900/10 dark:bg-white/10" />

            <button
              onClick={() => setParticleBg(!particleBg)}
              className={`h-7 px-2.5 rounded-full text-[11.5px] font-medium flex items-center gap-1.5 ${
                particleBg
                  ? 'text-accent bg-accent/10'
                  : 'text-slate-500 dark:text-slate-400 hover:bg-slate-900/[0.06] dark:hover:bg-white/[0.08]'
              }`}
              title={particleBg ? '关闭 3D 粒子流场' : '开启 3D 粒子流场'}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{particleBg ? '粒子开' : '粒子关'}</span>
            </button>

            {activeModule === 'overview' && (
              <>
                <span className="w-px h-3.5 bg-slate-900/10 dark:bg-white/10" />
                <button
                  onClick={() => setExplodedView(!explodedView)}
                  className={`h-7 px-2.5 rounded-full text-[11.5px] font-medium flex items-center gap-1.5 ${
                    explodedView
                      ? 'text-amber-700 bg-amber-500/15 dark:text-amber-300'
                      : 'text-slate-700 dark:text-slate-200 hover:bg-slate-900/[0.06] dark:hover:bg-white/[0.08]'
                  }`}
                  title="爆炸拆解整机与散热器"
                >
                  <Layers className="w-3.5 h-3.5" />
                  {explodedView ? '还原整机' : '爆炸拆解'}
                </button>
              </>
            )}
          </div>

          <LiveTelemetryPill />
        </div>

        {/* Crisp Fixed-Scale Top Step Banner for Grand 408 Panorama */}
        {activeModule === 'grand_408' && <Grand408FloatingBanner />}
      </div>

      {/* Floating Click-to-Inspect Component Card */}
      <ComponentInspectCard />

      {/* Subtle discovery prompt when no component is selected */}
      {!inspectedComponent && (
        <div className="hidden lg:flex absolute bottom-14 left-3 glass-panel border rounded-full px-2.5 py-1 items-center gap-1.5 text-[10px] text-slate-600 dark:text-slate-300 z-20 pointer-events-none">
          <MousePointerClick className="w-3 h-3 text-blue-600 dark:text-sky-400" />
          <span>点击任意 3D 模块检视考点 · 移动鼠标搅动粒子流场与流体波纹</span>
        </div>
      )}

      {/* Bottom-left unified signal color legend (desktop/tablet; mobile uses BottomDock) */}
      <div className="hidden lg:flex absolute bottom-3 left-3 max-w-[calc(100%-1.5rem)] glass-panel border rounded-full px-3.5 py-1.5 flex-wrap items-center gap-x-3.5 gap-y-1 text-[11px] text-slate-700 dark:text-slate-300 z-20 pointer-events-none">
        {activeModule === 'grand_408' ? (
          <>
            <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-[#2563eb]" />计组 COA</span>
            <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-[#059669]" />数据结构 DS</span>
            <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-[#7c3aed]" />操作系统 OS</span>
            <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-[#d97706]" />计网 CN</span>
            <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-[#e11d48]" />TCP 回传闭环</span>
          </>
        ) : activeModule.startsWith('os_') ? (
          <>
            <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full" style={{ background: SIGNAL_COLORS.addr }} />进程/态</span>
            <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full" style={{ background: SIGNAL_COLORS.data }} />安全/命中</span>
            <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full" style={{ background: SIGNAL_COLORS.ctrl }} />同步/缓冲</span>
            <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full" style={{ background: SIGNAL_COLORS.cache }} />索引/页框</span>
            <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full" style={{ background: SIGNAL_COLORS.alert }} />阻塞/缺页/死锁</span>
          </>
        ) : activeModule.startsWith('ds_') ? (
          <>
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full" style={{ background: SIGNAL_COLORS.addr }} />
              指针/访问
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full" style={{ background: SIGNAL_COLORS.data }} />
              已排序/命中
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full" style={{ background: SIGNAL_COLORS.ctrl }} />
              比较/窗口
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full" style={{ background: SIGNAL_COLORS.cache }} />
              索引/基准
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full" style={{ background: SIGNAL_COLORS.alert }} />
              失衡/冲突/交换
            </span>
          </>
        ) : activeModule.startsWith('cn_') ? (
          <>
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full" style={{ background: SIGNAL_COLORS.addr }} />
              IP/路由
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full" style={{ background: SIGNAL_COLORS.data }} />
              比特/负载
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full" style={{ background: SIGNAL_COLORS.ctrl }} />
              帧/ACK/控制
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full" style={{ background: SIGNAL_COLORS.cache }} />
              DNS/NAT/封装
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full" style={{ background: SIGNAL_COLORS.alert }} />
              丢包/碰撞/拥塞
            </span>
          </>
        ) : (
          <>
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full" style={{ background: SIGNAL_COLORS.addr }} />
              地址
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full" style={{ background: SIGNAL_COLORS.data }} />
              数据
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full" style={{ background: SIGNAL_COLORS.ctrl }} />
              控制/时钟
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full" style={{ background: SIGNAL_COLORS.cache }} />
              Cache/TLB
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full" style={{ background: SIGNAL_COLORS.alert }} />
              冒险/溢出/中断
            </span>
          </>
        )}
      </div>

      <div className="hidden 2xl:block absolute bottom-3 right-3 text-[10px] text-slate-500 dark:text-slate-400 glass-panel border rounded-full px-3 py-1 z-20 pointer-events-none">
        {activeModule.startsWith('cn_')
          ? '左键旋转 · 滚轮缩放 · 右键平移 · 点击 3D 帧/柱体触发交互'
          : '左键旋转 · 滚轮缩放 · 右键平移 · 点击芯片进入章节'}
      </div>
    </div>
  );
};
