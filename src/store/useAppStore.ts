import { create } from 'zustand';
import {
  CnModuleId,
  CoaModuleId,
  DsModuleId,
  InspectedComponent,
  InspectorTab,
  MasteryStatus,
  ModuleId,
  OsModuleId,
  SubjectId,
} from '../types/course';
import { COA_MODULES } from '../data/coaModules';
import { CN_MODULES } from '../data/cnModules';
import { DS_MODULES } from '../data/dsModules';
import { OS_MODULES } from '../data/osModules';
import { GRAND_408_MODULE } from '../data/grand408Steps';
import { LineEncoding, SlidingProtocol, TcpLossType } from '../utils/cnSim';
import { GraphAlgoId, HashMethod, LinearMode, SortAlgoId } from '../utils/dsSim';
import { CpuSchedAlgo, DiskAlgoId, PageAlgoId } from '../utils/osSim';

const STORAGE_KEY = 'coa-408-3d-lab-progress-v1';

export type AluMode = 'complement' | 'float754' | 'booth';
export type MemoryMode = 'cache' | 'tlb' | 'interleave';
export type CacheMapping = 'direct' | 'set2' | 'set4' | 'full';
export type CacheReplace = 'lru' | 'fifo';
export type CacheWritePolicy = 'wb' | 'wt';
export type AddressingMode =
  | 'immediate'
  | 'direct'
  | 'indirect'
  | 'register'
  | 'reg_indirect'
  | 'base'
  | 'index'
  | 'relative';
export type CpuMode = 'datapath' | 'pipeline';
export type DatapathInstruction = 'LOAD' | 'ADD' | 'BEQ';
export type ControlType = 'hardwired' | 'microprogram';
export type PipelinePreset = 'alu_raw' | 'load_use' | 'branch' | 'exam2024';
export type BusArbMode = 'chain' | 'counter' | 'independent';
export type IoMode = 'polling' | 'interrupt' | 'dma';
export type DmaMode = 'cycle_steal' | 'halt' | 'interleave';
export type ThemeMode = 'light' | 'dark';

interface PersistedData {
  masteryMap: Partial<Record<ModuleId, MasteryStatus>>;
  quizResults: Record<string, { selected: number; correct: boolean }>;
  theme?: ThemeMode;
}

function loadPersisted(): PersistedData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { masteryMap: {}, quizResults: {}, theme: 'light' };
    const parsed = JSON.parse(raw) as Partial<PersistedData>;
    return {
      masteryMap: parsed.masteryMap ?? {},
      quizResults: parsed.quizResults ?? {},
      theme: parsed.theme === 'dark' ? 'dark' : 'light',
    };
  } catch {
    return { masteryMap: {}, quizResults: {}, theme: 'light' };
  }
}

function savePersisted(data: PersistedData) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // ignore storage errors
  }
}

export interface CameraTargetState {
  pos: [number, number, number];
  target: [number, number, number];
  version: number;
}

export interface PerfState {
  clockGHz: number;
  cpi: number;
  instructionCountM: number;
  highlightedPart: string | null;
}

export interface AluState {
  mode: AluMode;
  opA: number;
  opB: number;
  operation: 'add' | 'sub';
  floatInput: string;
  boothA: number;
  boothB: number;
  boothStep: number;
}

export interface MemoryState {
  mode: MemoryMode;
  mapping: CacheMapping;
  replacePolicy: CacheReplace;
  writePolicy: CacheWritePolicy;
  totalLines: number;
  blockBytes: number;
  memAddrBits: number;
  traceInput: string;
  stepIndex: number;
  tlbHit: boolean;
  pageHit: boolean;
  cacheHit: boolean;
  tlbStage: number;
  interleaveMode: 'low' | 'high';
  interleaveStep: number;
}

export interface InstState {
  subMode: 'addressing' | 'endian';
  addressingMode: AddressingMode;
  animStep: number;
  endian: 'little' | 'big';
  aligned: boolean;
}

export interface CpuState {
  mode: CpuMode;
  instruction: DatapathInstruction;
  microStep: number;
  controlType: ControlType;
  pipelinePreset: PipelinePreset;
  forwarding: boolean;
  branchPredict: boolean;
  cycle: number;
}

export interface BusState {
  arbMode: BusArbMode;
  requests: [boolean, boolean, boolean, boolean];
  timingMode: 'sync' | 'async';
  burst: boolean;
  busClockMHz: number;
  busWidthBits: number;
  cyclesPerTransfer: number;
  step: number;
}

export interface IoState {
  mode: IoMode;
  dmaMode: DmaMode;
  step: number;
  maskMatrix: boolean[][];
  interruptEvents: { source: number; arriveAt: number; duration: number }[];
  simTick: number;
}

export interface StoryState {
  stepIndex: number;
  autoPlay: boolean;
}

// --- Computer Networks (CN) State Slices ---
export interface CnArchState {
  encapStep: number; // 0..8
  packetBytes: number;
  rateMbps: number;
  distanceKm: number;
  switchMode: 'packet' | 'circuit';
}

export interface CnPhyState {
  bits: string;
  encoding: LineEncoding;
  bandwidthHz: number;
  levelsV: number;
  snrDb: number;
}

export interface CnLinkState {
  mode: 'sliding' | 'csmacd' | 'switch';
  protocol: SlidingProtocol;
  seqBits: number;
  winTx: number;
  winRx: number;
  droppedFrame: number | null;
  csmaCableM: number;
  csmaRateMbps: number;
  csmaCollide: boolean;
  switchStep: number;
}

export interface CnNetState {
  mode: 'cidr' | 'fragment' | 'nat';
  targetIp: string;
  totalBytes: number;
  mtuBytes: number;
  natStep: number; // 0..4
  protoCompare: 'rip' | 'ospf' | 'bgp';
}

export interface CnTransState {
  mode: 'handshake' | 'congestion';
  handshakePhase: 'connect' | 'close';
  handshakeStep: number; // 0..4
  initSeq: number;
  initSsthresh: number;
  rwnd: number;
  lossEvents: { rtt: number; type: TcpLossType }[];
  activeRtt: number;
}

export interface CnAppState {
  mode: 'dns' | 'http';
  dnsMode: 'iterative' | 'recursive';
  dnsStep: number;
  httpMode: 'non_persist' | 'persist_non_pipe' | 'persist_pipe';
  objects: number;
  rttMs: number;
}

// --- Data Structures (DS) State Slices ---
export interface DsLinearState {
  mode: LinearMode;
  values: number[];
  step: number;
  insertPos: number;
  insertVal: number;
}

export interface DsStackKmpState {
  mode: 'kmp' | 'stack_rpn' | 'queue';
  kmpText: string;
  kmpPattern: string;
  useNextVal: boolean;
  kmpStep: number;
  rpnExpr: string;
  rpnStep: number;
  queueItems: (string | null)[];
  qFront: number;
  qRear: number;
}

export interface DsTreeState {
  mode: 'traversal' | 'threaded' | 'huffman';
  travOrder: 'pre' | 'in' | 'post' | 'level';
  travStep: number;
  huffWeights: string;
  huffStep: number;
}

export interface DsBalancedState {
  mode: 'avl' | 'rb' | 'btree';
  avlPreset: 'll' | 'rr' | 'lr' | 'rl' | 'classic';
  avlStep: number;
  rbStep: number;
  btreeOrder: 3 | 4;
  btreeStep: number;
}

export interface DsGraphState {
  algo: GraphAlgoId;
  step: number;
  showMatrix: boolean;
}

export interface DsSearchState {
  mode: 'hash' | 'bst_decision';
  hashMethod: HashMethod;
  hashKeys: string;
  tableSize: number;
  modP: number;
  midMode: 'floor' | 'ceil';
  searchTarget: number;
}

export interface DsSortState {
  algo: SortAlgoId;
  arrayInput: string;
  step: number;
  autoPlay: boolean;
  extRuns: string;
  extK: number;
}

// --- Operating Systems (OS) State Slices ---
export interface OsProcState {
  mode: 'states' | 'schedule';
  procState: 'new' | 'ready' | 'running' | 'blocked' | 'terminated';
  lastActionNote: string;
  schedAlgo: CpuSchedAlgo;
  rrQuantum: number;
}

export interface OsSyncState {
  mode: 'prod_cons' | 'reader_writer' | 'philosophers';
  badOrder: boolean;
  pcStep: number;
  rwFair: boolean;
  rwStep: number;
  philStrategy: 'naive_deadlock' | 'odd_even' | 'limit_4';
  philStep: number;
}

export interface OsDeadlockState {
  reqPid: number;
  reqA: number;
  reqB: number;
  reqC: number;
  step: number;
  testResultMsg: string | null;
}

export interface OsMemState {
  mode: 'paging' | 'alloc';
  pageAlgo: PageAlgoId;
  frameCount: number;
  refInput: string;
  pageStep: number;
  allocAlgo: 'first' | 'best' | 'worst' | 'next';
  allocReqKB: number;
}

export interface OsFileState {
  mode: 'inode' | 'disk';
  blockBytes: number;
  addrBytes: number;
  targetOffsetKB: number;
  diskAlgo: DiskAlgoId;
  startCyl: number;
  diskDir: 'up' | 'down';
  diskStep: number;
}

export interface OsIoBootState {
  mode: 'buffer' | 'spooling';
  bufT: number;
  bufM: number;
  bufC: number;
  bufBlocks: number;
  spoolStep: number;
}

export interface GrandState {
  stepIndex: number;
  autoPlay: boolean;
  birdEye: boolean;
}

interface AppStoreState {
  activeSubject: SubjectId;
  activeModule: ModuleId;
  lastCoaModule: CoaModuleId;
  lastCnModule: CnModuleId;
  lastDsModule: DsModuleId;
  lastOsModule: OsModuleId;
  inspectorTab: InspectorTab;
  theme: ThemeMode;
  showLabels: boolean;
  fluidBg: boolean;
  particleBg: boolean;
  explodedView: boolean;
  isPlaying: boolean;
  leftCollapsed: boolean;
  rightCollapsed: boolean;
  progressModalOpen: boolean;
  pastExamsModalOpen: boolean;
  searchModalOpen: boolean;
  wrongbookModalOpen: boolean;
  activeExamId: string | null;
  inspectedComponent: InspectedComponent | null;
  comingSoonSubject: SubjectId | null;
  camera: CameraTargetState;
  masteryMap: Partial<Record<ModuleId, MasteryStatus>>;
  quizResults: Record<string, { selected: number; correct: boolean }>;

  // COA state
  perfState: PerfState;
  aluState: AluState;
  memoryState: MemoryState;
  instState: InstState;
  cpuState: CpuState;
  busState: BusState;
  ioState: IoState;
  storyState: StoryState;

  // CN state
  cnArchState: CnArchState;
  cnPhyState: CnPhyState;
  cnLinkState: CnLinkState;
  cnNetState: CnNetState;
  cnTransState: CnTransState;
  cnAppState: CnAppState;
  cnStoryState: StoryState;

  // DS state
  dsLinearState: DsLinearState;
  dsStackKmpState: DsStackKmpState;
  dsTreeState: DsTreeState;
  dsBalancedState: DsBalancedState;
  dsGraphState: DsGraphState;
  dsSearchState: DsSearchState;
  dsSortState: DsSortState;
  dsStoryState: StoryState;

  // OS state
  osProcState: OsProcState;
  osSyncState: OsSyncState;
  osDeadlockState: OsDeadlockState;
  osMemState: OsMemState;
  osFileState: OsFileState;
  osIoBootState: OsIoBootState;
  osStoryState: StoryState;

  // Cross-subject Grand 408 state
  grandState: GrandState;

  setActiveSubject: (id: SubjectId) => void;
  setActiveModule: (id: ModuleId, tab?: InspectorTab) => void;
  setInspectorTab: (tab: InspectorTab) => void;
  setTheme: (t: ThemeMode) => void;
  toggleTheme: () => void;
  setShowLabels: (v: boolean) => void;
  setFluidBg: (v: boolean) => void;
  setParticleBg: (v: boolean) => void;
  setExplodedView: (v: boolean) => void;
  setIsPlaying: (v: boolean) => void;
  setLeftCollapsed: (v: boolean) => void;
  setRightCollapsed: (v: boolean) => void;
  setProgressModalOpen: (v: boolean) => void;
  setPastExamsModalOpen: (v: boolean) => void;
  setSearchModalOpen: (v: boolean) => void;
  setWrongbookModalOpen: (v: boolean) => void;
  setActiveExamId: (id: string | null) => void;
  setInspectedComponent: (info: InspectedComponent | null) => void;
  setComingSoonSubject: (id: SubjectId | null) => void;
  setCamera: (pos: [number, number, number], target: [number, number, number]) => void;
  resetCamera: () => void;

  setMastery: (moduleId: ModuleId, status: MasteryStatus) => void;
  recordQuizResult: (questionId: string, selected: number, correct: boolean) => void;
  resetProgress: () => void;

  // COA updaters
  updatePerf: (patch: Partial<PerfState>) => void;
  updateAlu: (patch: Partial<AluState>) => void;
  updateMemory: (patch: Partial<MemoryState>) => void;
  updateInst: (patch: Partial<InstState>) => void;
  updateCpu: (patch: Partial<CpuState>) => void;
  updateBus: (patch: Partial<BusState>) => void;
  updateIo: (patch: Partial<IoState>) => void;
  toggleMaskBit: (row: number, col: number) => void;
  updateStory: (patch: Partial<StoryState>) => void;

  // CN updaters
  updateCnArch: (patch: Partial<CnArchState>) => void;
  updateCnPhy: (patch: Partial<CnPhyState>) => void;
  updateCnLink: (patch: Partial<CnLinkState>) => void;
  updateCnNet: (patch: Partial<CnNetState>) => void;
  updateCnTrans: (patch: Partial<CnTransState>) => void;
  toggleCnTcpLoss: (rtt: number) => void;
  updateCnApp: (patch: Partial<CnAppState>) => void;
  updateCnStory: (patch: Partial<StoryState>) => void;

  // DS updaters
  updateDsLinear: (patch: Partial<DsLinearState>) => void;
  updateDsStackKmp: (patch: Partial<DsStackKmpState>) => void;
  updateDsTree: (patch: Partial<DsTreeState>) => void;
  updateDsBalanced: (patch: Partial<DsBalancedState>) => void;
  updateDsGraph: (patch: Partial<DsGraphState>) => void;
  updateDsSearch: (patch: Partial<DsSearchState>) => void;
  updateDsSort: (patch: Partial<DsSortState>) => void;
  updateDsStory: (patch: Partial<StoryState>) => void;

  // OS updaters
  updateOsProc: (patch: Partial<OsProcState>) => void;
  updateOsSync: (patch: Partial<OsSyncState>) => void;
  updateOsDeadlock: (patch: Partial<OsDeadlockState>) => void;
  updateOsMem: (patch: Partial<OsMemState>) => void;
  updateOsFile: (patch: Partial<OsFileState>) => void;
  updateOsIoBoot: (patch: Partial<OsIoBootState>) => void;
  updateOsStory: (patch: Partial<StoryState>) => void;

  // Grand 408 updater
  updateGrand: (patch: Partial<GrandState>) => void;
}

const persisted = loadPersisted();

const ALL_MODULES = [...COA_MODULES, ...CN_MODULES, ...DS_MODULES, ...OS_MODULES, GRAND_408_MODULE];

function getModuleCamera(moduleId: ModuleId): {
  pos: [number, number, number];
  target: [number, number, number];
} {
  const found = ALL_MODULES.find((m) => m.id === moduleId);
  if (found) return { pos: found.cameraPos, target: found.cameraTarget };
  return { pos: [13.5, 10.5, 16.5], target: [0, 0.2, 0] };
}

const DEFAULT_MASK_MATRIX: boolean[][] = [
  [true, true, true, true],
  [false, true, true, true],
  [false, false, true, true],
  [false, false, false, true],
];

const isCompactViewportInit =
  typeof window !== 'undefined' && window.innerWidth < 1024;

export const useAppStore = create<AppStoreState>((set, get) => ({
  activeSubject: 'coa',
  activeModule: 'overview',
  lastCoaModule: 'overview',
  lastCnModule: 'cn_arch',
  lastDsModule: 'ds_linear',
  lastOsModule: 'os_proc',
  inspectorTab: 'guide',
  theme: persisted.theme ?? 'light',
  showLabels: true,
  fluidBg: true,
  particleBg: true,
  explodedView: false,
  isPlaying: true,
  leftCollapsed: isCompactViewportInit,
  rightCollapsed: isCompactViewportInit,
  progressModalOpen: false,
  pastExamsModalOpen: false,
  searchModalOpen: false,
  wrongbookModalOpen: false,
  activeExamId: null,
  inspectedComponent: null,
  comingSoonSubject: null,
  camera: {
    pos: [13.5, 10.5, 16.5],
    target: [0, 0.2, 0],
    version: 1,
  },
  masteryMap: persisted.masteryMap,
  quizResults: persisted.quizResults,

  perfState: { clockGHz: 3.2, cpi: 1.4, instructionCountM: 500, highlightedPart: null },
  aluState: { mode: 'complement', opA: 98, opB: 45, operation: 'add', floatInput: '-13.625', boothA: -6, boothB: 5, boothStep: 0 },
  memoryState: {
    mode: 'cache',
    mapping: 'set2',
    replacePolicy: 'lru',
    writePolicy: 'wb',
    totalLines: 8,
    blockBytes: 32,
    memAddrBits: 16,
    traceInput: '0, 1, 4, 8, 0, 12, 4, 16, 0, 8, 2, 1',
    stepIndex: 0,
    tlbHit: false,
    pageHit: true,
    cacheHit: false,
    tlbStage: 0,
    interleaveMode: 'low',
    interleaveStep: 0,
  },
  instState: { subMode: 'addressing', addressingMode: 'index', animStep: 2, endian: 'little', aligned: true },
  cpuState: { mode: 'pipeline', instruction: 'LOAD', microStep: 0, controlType: 'hardwired', pipelinePreset: 'load_use', forwarding: true, branchPredict: false, cycle: 4 },
  busState: { arbMode: 'chain', requests: [false, true, false, true], timingMode: 'sync', burst: true, busClockMHz: 100, busWidthBits: 64, cyclesPerTransfer: 1, step: 0 },
  ioState: {
    mode: 'interrupt',
    dmaMode: 'cycle_steal',
    step: 0,
    maskMatrix: DEFAULT_MASK_MATRIX,
    interruptEvents: [
      { source: 2, arriveAt: 1, duration: 4 },
      { source: 0, arriveAt: 2, duration: 2 },
      { source: 1, arriveAt: 3, duration: 3 },
      { source: 3, arriveAt: 4, duration: 2 },
    ],
    simTick: 0,
  },
  storyState: { stepIndex: 0, autoPlay: false },

  cnArchState: { encapStep: 3, packetBytes: 1000, rateMbps: 100, distanceKm: 200, switchMode: 'packet' },
  cnPhyState: { bits: '10110010', encoding: 'manchester', bandwidthHz: 4000, levelsV: 4, snrDb: 30 },
  cnLinkState: { mode: 'sliding', protocol: 'gbn', seqBits: 3, winTx: 4, winRx: 4, droppedFrame: 1, csmaCableM: 210, csmaRateMbps: 100, csmaCollide: true, switchStep: 1 },
  cnNetState: { mode: 'cidr', targetIp: '202.118.1.35', totalBytes: 3000, mtuBytes: 800, natStep: 2, protoCompare: 'ospf' },
  cnTransState: {
    mode: 'congestion',
    handshakePhase: 'connect',
    handshakeStep: 2,
    initSeq: 100,
    initSsthresh: 8,
    rwnd: 12,
    lossEvents: [
      { rtt: 7, type: 'tdack' },
      { rtt: 12, type: 'timeout' },
    ],
    activeRtt: 8,
  },
  cnAppState: { mode: 'dns', dnsMode: 'iterative', dnsStep: 3, httpMode: 'persist_pipe', objects: 5, rttMs: 20 },
  cnStoryState: { stepIndex: 0, autoPlay: false },

  dsLinearState: { mode: 'reverse', values: [10, 20, 30, 40, 50], step: 2, insertPos: 3, insertVal: 99 },
  dsStackKmpState: {
    mode: 'kmp',
    kmpText: 'ababaabcac',
    kmpPattern: 'abaabcac',
    useNextVal: true,
    kmpStep: 3,
    rpnExpr: 'A+B*(C-D)-E/F',
    rpnStep: 4,
    queueItems: ['A', 'B', 'C', null, null, null, null, null],
    qFront: 0,
    qRear: 3,
  },
  dsTreeState: { mode: 'traversal', travOrder: 'in', travStep: 3, huffWeights: '2, 3, 5, 7, 11', huffStep: 4 },
  dsBalancedState: { mode: 'avl', avlPreset: 'lr', avlStep: 2, rbStep: 4, btreeOrder: 3, btreeStep: 4 },
  dsGraphState: { algo: 'dijkstra', step: 3, showMatrix: false },
  dsSearchState: {
    mode: 'hash',
    hashMethod: 'linear',
    hashKeys: '19, 14, 23, 1, 68, 20, 84, 27',
    tableSize: 11,
    modP: 7,
    midMode: 'floor',
    searchTarget: 29,
  },
  dsSortState: {
    algo: 'heap',
    arrayInput: '49, 38, 65, 97, 76, 13, 27, 49',
    step: 4,
    autoPlay: false,
    extRuns: '12, 18, 24, 30, 35, 42',
    extK: 4,
  },
  dsStoryState: { stepIndex: 0, autoPlay: false },

  osProcState: {
    mode: 'states',
    procState: 'running',
    lastActionNote: '当前进程正在 CPU 上执行用户态指令。点击下方状态转换按钮体验迁移规则！',
    schedAlgo: 'srtf',
    rrQuantum: 2,
  },
  osSyncState: {
    mode: 'prod_cons',
    badOrder: false,
    pcStep: 2,
    rwFair: true,
    rwStep: 2,
    philStrategy: 'naive_deadlock',
    philStep: 1,
  },
  osDeadlockState: { reqPid: 1, reqA: 1, reqB: 0, reqC: 2, step: 5, testResultMsg: null },
  osMemState: {
    mode: 'paging',
    pageAlgo: 'fifo',
    frameCount: 3,
    refInput: '1, 2, 3, 4, 1, 2, 5, 1, 2, 3, 4, 5',
    pageStep: 6,
    allocAlgo: 'best',
    allocReqKB: 60,
  },
  osFileState: {
    mode: 'inode',
    blockBytes: 4096,
    addrBytes: 4,
    targetOffsetKB: 4200,
    diskAlgo: 'scan',
    startCyl: 53,
    diskDir: 'up',
    diskStep: 7,
  },
  osIoBootState: { mode: 'buffer', bufT: 10, bufM: 5, bufC: 5, bufBlocks: 10, spoolStep: 2 },
  osStoryState: { stepIndex: 0, autoPlay: false },
  grandState: { stepIndex: 0, autoPlay: false, birdEye: true },

  setActiveSubject: (id) => {
    const s = get();
    const targetMod: ModuleId =
      id === 'coa'
        ? s.lastCoaModule
        : id === 'cn'
          ? s.lastCnModule
          : id === 'ds'
            ? s.lastDsModule
            : s.lastOsModule;
    const cam = getModuleCamera(targetMod);
    set({
      activeSubject: id,
      activeModule: targetMod,
      comingSoonSubject: null,
      activeExamId: null,
      inspectedComponent: null,
      explodedView: false,
      camera: { pos: cam.pos, target: cam.target, version: s.camera.version + 1 },
    });
  },
  setActiveModule: (id, tab) => {
    const cam = getModuleCamera(id);
    if (id === 'grand_408') {
      set((s) => ({
        activeModule: 'grand_408',
        inspectorTab: tab ?? 'lab',
        inspectedComponent: null,
        explodedView: false,
        grandState: { ...s.grandState, birdEye: true },
        camera: { pos: cam.pos, target: cam.target, version: s.camera.version + 1 },
      }));
      return;
    }
    const nextSubject: SubjectId = id.startsWith('os_')
      ? 'os'
      : id.startsWith('ds_')
        ? 'ds'
        : id.startsWith('cn_')
          ? 'cn'
          : 'coa';
    set((s) => ({
      activeSubject: nextSubject,
      activeModule: id,
      lastCoaModule: nextSubject === 'coa' ? (id as CoaModuleId) : s.lastCoaModule,
      lastCnModule: nextSubject === 'cn' ? (id as CnModuleId) : s.lastCnModule,
      lastDsModule: nextSubject === 'ds' ? (id as DsModuleId) : s.lastDsModule,
      lastOsModule: nextSubject === 'os' ? (id as OsModuleId) : s.lastOsModule,
      inspectorTab: tab ?? s.inspectorTab,
      inspectedComponent: null,
      explodedView: id === 'overview' ? s.explodedView : false,
      camera: { pos: cam.pos, target: cam.target, version: s.camera.version + 1 },
    }));
  },
  setInspectorTab: (tab) => set({ inspectorTab: tab }),
  setTheme: (theme) =>
    set((s) => {
      savePersisted({ masteryMap: s.masteryMap, quizResults: s.quizResults, theme });
      return { theme };
    }),
  toggleTheme: () =>
    set((s) => {
      const theme: ThemeMode = s.theme === 'light' ? 'dark' : 'light';
      savePersisted({ masteryMap: s.masteryMap, quizResults: s.quizResults, theme });
      return { theme };
    }),
  setShowLabels: (v) => set({ showLabels: v }),
  setFluidBg: (v) => set({ fluidBg: v }),
  setParticleBg: (v) => set({ particleBg: v }),
  setExplodedView: (v) => set({ explodedView: v }),
  setIsPlaying: (v) => set({ isPlaying: v }),
  setLeftCollapsed: (v) => set({ leftCollapsed: v }),
  setRightCollapsed: (v) => set({ rightCollapsed: v }),
  setProgressModalOpen: (v) => set({ progressModalOpen: v }),
  setPastExamsModalOpen: (v) => set({ pastExamsModalOpen: v }),
  setSearchModalOpen: (v) => set({ searchModalOpen: v }),
  setWrongbookModalOpen: (v) => set({ wrongbookModalOpen: v }),
  setActiveExamId: (id) => set({ activeExamId: id }),
  setInspectedComponent: (info) => set({ inspectedComponent: info }),
  setComingSoonSubject: (id) => set({ comingSoonSubject: id }),
  setCamera: (pos, target) => set((s) => ({ camera: { pos, target, version: s.camera.version + 1 } })),
  resetCamera: () => {
    const state = get();
    const cam = getModuleCamera(state.activeModule);
    set((s) => ({
      grandState: state.activeModule === 'grand_408' ? { ...s.grandState, birdEye: true } : s.grandState,
      camera: { pos: cam.pos, target: cam.target, version: s.camera.version + 1 },
    }));
  },

  setMastery: (moduleId, status) =>
    set((s) => {
      const masteryMap = { ...s.masteryMap, [moduleId]: status };
      savePersisted({ masteryMap, quizResults: s.quizResults, theme: s.theme });
      return { masteryMap };
    }),
  recordQuizResult: (questionId, selected, correct) =>
    set((s) => {
      const quizResults = { ...s.quizResults, [questionId]: { selected, correct } };
      savePersisted({ masteryMap: s.masteryMap, quizResults, theme: s.theme });
      return { quizResults };
    }),
  resetProgress: () =>
    set((s) => {
      savePersisted({ masteryMap: {}, quizResults: {}, theme: s.theme });
      return { masteryMap: {}, quizResults: {} };
    }),

  updatePerf: (patch) => set((s) => ({ perfState: { ...s.perfState, ...patch } })),
  updateAlu: (patch) => set((s) => ({ aluState: { ...s.aluState, ...patch } })),
  updateMemory: (patch) => set((s) => ({ memoryState: { ...s.memoryState, ...patch } })),
  updateInst: (patch) => set((s) => ({ instState: { ...s.instState, ...patch } })),
  updateCpu: (patch) => set((s) => ({ cpuState: { ...s.cpuState, ...patch } })),
  updateBus: (patch) => set((s) => ({ busState: { ...s.busState, ...patch } })),
  updateIo: (patch) => set((s) => ({ ioState: { ...s.ioState, ...patch } })),
  toggleMaskBit: (row, col) =>
    set((s) => {
      const next = s.ioState.maskMatrix.map((r, ri) =>
        r.map((val, ci) => (ri === row && ci === col ? (ri === ci ? true : !val) : val)),
      );
      return { ioState: { ...s.ioState, maskMatrix: next } };
    }),
  updateStory: (patch) => set((s) => ({ storyState: { ...s.storyState, ...patch } })),

  updateCnArch: (patch) => set((s) => ({ cnArchState: { ...s.cnArchState, ...patch } })),
  updateCnPhy: (patch) => set((s) => ({ cnPhyState: { ...s.cnPhyState, ...patch } })),
  updateCnLink: (patch) => set((s) => ({ cnLinkState: { ...s.cnLinkState, ...patch } })),
  updateCnNet: (patch) => set((s) => ({ cnNetState: { ...s.cnNetState, ...patch } })),
  updateCnTrans: (patch) => set((s) => ({ cnTransState: { ...s.cnTransState, ...patch } })),
  toggleCnTcpLoss: (rtt) =>
    set((s) => {
      const list = [...s.cnTransState.lossEvents];
      const idx = list.findIndex((e) => e.rtt === rtt);
      if (idx === -1) {
        list.push({ rtt, type: 'tdack' });
      } else if (list[idx].type === 'tdack') {
        list[idx] = { rtt, type: 'timeout' };
      } else {
        list.splice(idx, 1);
      }
      return { cnTransState: { ...s.cnTransState, lossEvents: list, activeRtt: rtt } };
    }),
  updateCnApp: (patch) => set((s) => ({ cnAppState: { ...s.cnAppState, ...patch } })),
  updateCnStory: (patch) => set((s) => ({ cnStoryState: { ...s.cnStoryState, ...patch } })),

  updateDsLinear: (patch) =>
    set((s) => ({
      dsLinearState: { ...s.dsLinearState, ...patch },
      inspectedComponent: patch.mode !== undefined ? null : s.inspectedComponent,
    })),
  updateDsStackKmp: (patch) =>
    set((s) => ({
      dsStackKmpState: { ...s.dsStackKmpState, ...patch },
      inspectedComponent: patch.mode !== undefined ? null : s.inspectedComponent,
    })),
  updateDsTree: (patch) =>
    set((s) => ({
      dsTreeState: { ...s.dsTreeState, ...patch },
      inspectedComponent: patch.mode !== undefined ? null : s.inspectedComponent,
    })),
  updateDsBalanced: (patch) =>
    set((s) => ({
      dsBalancedState: { ...s.dsBalancedState, ...patch },
      inspectedComponent: patch.mode !== undefined ? null : s.inspectedComponent,
    })),
  updateDsGraph: (patch) =>
    set((s) => ({
      dsGraphState: { ...s.dsGraphState, ...patch },
      inspectedComponent: patch.algo !== undefined ? null : s.inspectedComponent,
    })),
  updateDsSearch: (patch) =>
    set((s) => ({
      dsSearchState: { ...s.dsSearchState, ...patch },
      inspectedComponent: patch.mode !== undefined ? null : s.inspectedComponent,
    })),
  updateDsSort: (patch) =>
    set((s) => ({
      dsSortState: { ...s.dsSortState, ...patch },
      inspectedComponent: patch.algo !== undefined ? null : s.inspectedComponent,
    })),
  updateDsStory: (patch) => set((s) => ({ dsStoryState: { ...s.dsStoryState, ...patch } })),

  updateOsProc: (patch) =>
    set((s) => ({
      osProcState: { ...s.osProcState, ...patch },
      inspectedComponent: patch.mode !== undefined ? null : s.inspectedComponent,
    })),
  updateOsSync: (patch) =>
    set((s) => ({
      osSyncState: { ...s.osSyncState, ...patch },
      inspectedComponent: patch.mode !== undefined ? null : s.inspectedComponent,
    })),
  updateOsDeadlock: (patch) => set((s) => ({ osDeadlockState: { ...s.osDeadlockState, ...patch } })),
  updateOsMem: (patch) =>
    set((s) => ({
      osMemState: { ...s.osMemState, ...patch },
      inspectedComponent: patch.mode !== undefined ? null : s.inspectedComponent,
    })),
  updateOsFile: (patch) =>
    set((s) => ({
      osFileState: { ...s.osFileState, ...patch },
      inspectedComponent: patch.mode !== undefined ? null : s.inspectedComponent,
    })),
  updateOsIoBoot: (patch) =>
    set((s) => ({
      osIoBootState: { ...s.osIoBootState, ...patch },
      inspectedComponent: patch.mode !== undefined ? null : s.inspectedComponent,
    })),
  updateOsStory: (patch) => set((s) => ({ osStoryState: { ...s.osStoryState, ...patch } })),
  updateGrand: (patch) => set((s) => ({ grandState: { ...s.grandState, ...patch } })),
}));
