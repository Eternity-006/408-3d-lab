import { PipelinePreset } from '../store/useAppStore';

export type StageName = 'IF' | 'ID' | 'EX' | 'MEM' | 'WB';

export const STAGES: StageName[] = ['IF', 'ID', 'EX', 'MEM', 'WB'];

export interface PipelineInstruction {
  id: number;
  text: string;
  color: string;
  op: 'ADD' | 'SUB' | 'AND' | 'OR' | 'LOAD' | 'BEQ' | 'SW' | 'SLLI';
  rd?: string;
  rs1?: string;
  rs2?: string;
  isBranch?: boolean;
}

export interface ForwardingArc {
  fromStage: StageName;
  toStage: StageName;
  reg: string;
  label: string;
}

export interface StageSlot {
  instId: number | null;
  instText: string;
  color: string;
  status: 'normal' | 'bubble' | 'flush' | 'hazard';
  note?: string;
}

export interface PipelineCycleSnapshot {
  cycle: number; // 1-based
  stages: Record<StageName, StageSlot>;
  forwardArcs: ForwardingArc[];
  eventNote: string;
  hasHazard: boolean;
}

export interface PipelineSimResult {
  preset: PipelinePreset;
  title: string;
  instructions: PipelineInstruction[];
  totalCycles: number;
  stallCount: number;
  flushCount: number;
  cpi: number;
  speedupVsSingle: number;
  cycles: PipelineCycleSnapshot[];
  // matrix[instIdx][cycleIdx] = StageName | 'STALL' | 'FLUSH' | ''
  matrix: string[][];
}

export const PIPELINE_PRESETS: Record<
  PipelinePreset,
  { title: string; desc: string; instructions: PipelineInstruction[] }
> = {
  alu_raw: {
    title: 'ALU-ALU 数据冒险',
    desc: 'I2、I3 立即依赖 I1 写入的 R1，开启旁路转发可实现 0 停顿！',
    instructions: [
      { id: 0, text: 'ADD R1, R2, R3', color: '#38bdf8', op: 'ADD', rd: 'R1', rs1: 'R2', rs2: 'R3' },
      { id: 1, text: 'SUB R4, R1, R5', color: '#34d399', op: 'SUB', rd: 'R4', rs1: 'R1', rs2: 'R5' },
      { id: 2, text: 'AND R6, R1, R7', color: '#a78bfa', op: 'AND', rd: 'R6', rs1: 'R1', rs2: 'R7' },
      { id: 3, text: 'OR  R8, R4, R6', color: '#fbbf24', op: 'OR', rd: 'R8', rs1: 'R4', rs2: 'R6' },
    ],
  },
  load_use: {
    title: 'LOAD-USE 经典冒险',
    desc: 'LW 在 MEM 阶段才读出数据，紧跟的 ADD 即使开启转发也必须插入 1 拍气泡！',
    instructions: [
      { id: 0, text: 'LW  R1, 0(R2)', color: '#38bdf8', op: 'LOAD', rd: 'R1', rs1: 'R2' },
      { id: 1, text: 'ADD R3, R1, R4', color: '#fb7185', op: 'ADD', rd: 'R3', rs1: 'R1', rs2: 'R4' },
      { id: 2, text: 'SUB R5, R3, R6', color: '#34d399', op: 'SUB', rd: 'R5', rs1: 'R3', rs2: 'R6' },
      { id: 3, text: 'SW  R5, 4(R2)', color: '#fbbf24', op: 'SW', rs1: 'R5', rs2: 'R2' },
    ],
  },
  branch: {
    title: 'BEQ 分支控制冒险',
    desc: '默认假设分支不发生继续预取后 2 条指令，EX 阶段判定跳转后冲刷误取指令并跳转至 L1（或开启预测 0 冲刷）。',
    instructions: [
      { id: 0, text: 'ADD R1, R2, R3', color: '#38bdf8', op: 'ADD', rd: 'R1', rs1: 'R2', rs2: 'R3' },
      { id: 1, text: 'BEQ R1, R0, L1', color: '#fb7185', op: 'BEQ', rs1: 'R1', rs2: 'R0', isBranch: true },
      { id: 2, text: 'SUB R4, R5, R6', color: '#94a3b8', op: 'SUB', rd: 'R4', rs1: 'R5', rs2: 'R6' },
      { id: 3, text: 'AND R8, R5, R7', color: '#64748b', op: 'AND', rd: 'R8', rs1: 'R5', rs2: 'R7' },
      { id: 4, text: 'L1: OR R7, R1, R2', color: '#34d399', op: 'OR', rd: 'R7', rs1: 'R1', rs2: 'R2' },
    ],
  },
  exam2024: {
    title: '2024真题 · sum+=a[i]',
    desc: '2024 年 408 第 44 题原汇编！连续触发 R4 的 EX→EX 转发（0 停顿）与 LW→ADD 的 R5 Load-Use（必插 1 拍气泡）！',
    instructions: [
      { id: 0, text: 'SLLI R4, R2, 2', color: '#38bdf8', op: 'SLLI', rd: 'R4', rs1: 'R2' },
      { id: 1, text: 'ADD R4, R3, R4', color: '#a78bfa', op: 'ADD', rd: 'R4', rs1: 'R3', rs2: 'R4' },
      { id: 2, text: 'LW  R5, 0(R4)', color: '#fbbf24', op: 'LOAD', rd: 'R5', rs1: 'R4' },
      { id: 3, text: 'ADD R1, R1, R5', color: '#fb7185', op: 'ADD', rd: 'R1', rs1: 'R1', rs2: 'R5' },
    ],
  },
};

const EMPTY_SLOT: StageSlot = {
  instId: null,
  instText: '',
  color: '#334155',
  status: 'normal',
};

export function simulatePipeline(
  preset: PipelinePreset,
  forwarding: boolean,
  branchPredict: boolean,
): PipelineSimResult {
  const { title, instructions } = PIPELINE_PRESETS[preset];
  const n = instructions.length;

  // Deterministic stage entry times computed according to 408 classic 5-stage pipeline rules
  const startIf: number[] = [];
  const exCycle: number[] = [];
  const stallsBefore: Record<number, number> = {};
  const flushedIds = new Set<number>();
  let stallCount = 0;
  let flushCount = 0;

  // Build schedule step by step (cycle 1-based)
  const instState: { stageIdx: number; id: number; status: 'normal' | 'hazard' | 'flush' }[] = [];
  let nextInst = 0;
  let cycle = 0;
  const cycles: PipelineCycleSnapshot[] = [];
  const matrix: string[][] = Array.from({ length: n }, () => []);

  // Track active instructions in stages
  let stageMap: Partial<Record<StageName, { id: number; status: 'normal' | 'bubble' | 'flush' | 'hazard' }>> = {};
  let branchResolved = false;

  const MAX_CYCLES = 20;

  while (cycle < MAX_CYCLES) {
    cycle++;
    const nextStageMap: typeof stageMap = {};
    const forwardArcs: ForwardingArc[] = [];
    const notes: string[] = [];
    let hasHazard = false;

    // Advance existing stages from WB backwards
    const prevWB = stageMap.MEM;
    const prevMEM = stageMap.EX;
    const prevEX = stageMap.ID;
    const prevID = stageMap.IF;

    if (prevWB && prevWB.id >= 0 && prevWB.status !== 'bubble' && prevWB.status !== 'flush') {
      nextStageMap.WB = { ...prevWB, status: 'normal' };
    }
    if (prevMEM && prevMEM.id >= 0 && prevMEM.status !== 'bubble' && prevMEM.status !== 'flush') {
      nextStageMap.MEM = { ...prevMEM, status: 'normal' };
    }

    // Check data hazards for instruction currently in ID wanting to enter EX
    let insertBubble = false;
    const forwardedRegs = new Set<string>();
    if (prevEX && prevEX.id >= 0 && prevEX.status !== 'bubble' && prevEX.status !== 'flush') {
      const idInst = instructions[prevEX.id];
      const sources = [idInst.rs1, idInst.rs2].filter(Boolean) as string[];

      // Producer currently in EX (moving to MEM) — newer producer takes priority!
      if (prevMEM && prevMEM.id >= 0 && prevMEM.status !== 'bubble' && prevMEM.status !== 'flush') {
        const exInst = instructions[prevMEM.id];
        if (exInst.rd && sources.includes(exInst.rd)) {
          if (exInst.op === 'LOAD') {
            // LOAD-USE always needs 1 stall even with forwarding
            insertBubble = true;
            hasHazard = true;
            notes.push(
              forwarding
                ? `Load-Use 冒险：${idInst.text} 需要 ${exInst.rd}，虽开旁路仍须插入 1 拍气泡等待 MEM 读出`
                : `Load-Use 冒险（无旁路）：暂停流水等待 ${exInst.rd} 写回寄存器`,
            );
          } else if (!forwarding) {
            insertBubble = true;
            hasHazard = true;
            notes.push(`RAW 数据冒险（无旁路）：等待 ${exInst.text} 完成 ${exInst.rd} 写回`);
          } else {
            forwardedRegs.add(exInst.rd);
            forwardArcs.push({
              fromStage: 'MEM',
              toStage: 'EX',
              reg: exInst.rd,
              label: `EX→EX 转发 ${exInst.rd}`,
            });
            notes.push(`旁路化解：将 ${exInst.rd} 从 EX/MEM 段间寄存器直接前递至 EX`);
          }
        }
      }

      // Producer currently in MEM (moving to WB) — only forward if not already overridden by newer EX/MEM producer!
      if (!insertBubble && prevWB && prevWB.id >= 0 && prevWB.status !== 'bubble' && prevWB.status !== 'flush') {
        const memInst = instructions[prevWB.id];
        if (memInst.rd && sources.includes(memInst.rd) && !forwardedRegs.has(memInst.rd)) {
          if (!forwarding) {
            insertBubble = true;
            hasHazard = true;
            notes.push(`RAW 数据冒险（无旁路）：等待 ${memInst.text} 写入 ${memInst.rd}`);
          } else {
            forwardArcs.push({
              fromStage: 'WB',
              toStage: 'EX',
              reg: memInst.rd,
              label: `MEM→EX 转发 ${memInst.rd}`,
            });
            notes.push(`旁路化解：将 ${memInst.rd} 从 MEM/WB 段间寄存器前递至 EX`);
          }
        }
      }
    }

    // Handle branch resolution in EX for branch preset
    let doFlush = false;
    if (
      preset === 'branch' &&
      !branchResolved &&
      prevMEM &&
      prevMEM.id >= 0 &&
      instructions[prevMEM.id]?.isBranch
    ) {
      branchResolved = true;
      if (!branchPredict) {
        doFlush = true;
        hasHazard = true;
        flushCount++;
        flushedIds.add(2);
        flushedIds.add(3);
        notes.push('控制冒险：BEQ 判定跳转成立，冲刷误取的 SUB / AND，跳转取入 L1: OR！');
      } else {
        notes.push('分支预测命中：提前预测跳转至 L1，避免流水线冲刷气泡！');
      }
    }

    if (insertBubble) {
      stallCount++;
      nextStageMap.EX = { id: -1, status: 'bubble' };
      // Hold ID and IF
      nextStageMap.ID = { id: prevEX!.id, status: 'hazard' };
      if (prevID && prevID.id >= 0) nextStageMap.IF = { ...prevID };
    } else if (doFlush) {
      // Flush wrong-path instructions I2 (EX) and I3 (ID), fetch target L1 (I4)
      nextStageMap.EX = { id: -2, status: 'flush' };
      nextStageMap.ID = { id: -2, status: 'flush' };
      const targetIdx = 4;
      nextStageMap.IF = { id: targetIdx, status: 'normal' };
      nextInst = targetIdx + 1;
    } else {
      if (prevEX && prevEX.id >= 0 && prevEX.status !== 'bubble' && prevEX.status !== 'flush') {
        nextStageMap.EX = { ...prevEX, status: 'normal' };
      }
      if (prevID && prevID.id >= 0 && prevID.status !== 'bubble' && prevID.status !== 'flush') {
        nextStageMap.ID = { ...prevID, status: 'normal' };
      }

      if (nextInst < n) {
        // When branchPredict is true in branch preset, jump straight to target L1 (I4)
        if (preset === 'branch' && branchPredict && nextInst === 2) {
          nextInst = 4;
        }
        nextStageMap.IF = { id: nextInst, status: 'normal' };
        nextInst++;
      }
    }

    stageMap = nextStageMap;

    const slots: Record<StageName, StageSlot> = {
      IF: EMPTY_SLOT,
      ID: EMPTY_SLOT,
      EX: EMPTY_SLOT,
      MEM: EMPTY_SLOT,
      WB: EMPTY_SLOT,
    };

    for (const s of STAGES) {
      const entry = stageMap[s];
      if (!entry) continue;
      if (entry.status === 'bubble') {
        slots[s] = {
          instId: null,
          instText: 'BUBBLE',
          color: '#fb7185',
          status: 'bubble',
          note: '停顿气泡',
        };
      } else if (entry.status === 'flush') {
        slots[s] = {
          instId: null,
          instText: 'FLUSH',
          color: '#f43f5e',
          status: 'flush',
          note: '已冲刷',
        };
      } else {
        const ins = instructions[entry.id];
        slots[s] = {
          instId: ins.id,
          instText: ins.text,
          color: ins.color,
          status: entry.status,
        };
      }
    }

    // Populate matrix
    for (let i = 0; i < n; i++) {
      let cell = '';
      for (const s of STAGES) {
        if (stageMap[s]?.id === i) {
          cell = stageMap[s]?.status === 'hazard' ? `${s}*` : s;
        }
      }
      matrix[i].push(cell);
    }

    cycles.push({
      cycle,
      stages: slots,
      forwardArcs,
      eventNote:
        notes.length > 0
          ? notes.join('；')
          : '流水线平稳推进：各工位并行处理不同指令阶段',
      hasHazard,
    });

    // Check termination
    const anyActive = STAGES.some((s) => stageMap[s] && stageMap[s]!.id >= 0);
    if (nextInst >= n && !anyActive) break;
    if (cycle >= 6 && nextInst >= n && !STAGES.some((s) => stageMap[s] && s !== 'WB')) {
      // One more cycle if WB still needed
      if (!stageMap.MEM && !stageMap.EX && !stageMap.ID && !stageMap.IF) {
        break;
      }
    }
  }

  // Silence unused lint vars
  void startIf;
  void exCycle;
  void stallsBefore;
  void flushedIds;
  void instState;

  const totalCycles = cycles.length;
  const executedInsts = preset === 'branch' ? 3 : n;
  const cpi = totalCycles / executedInsts;
  const speedupVsSingle = (executedInsts * 5) / totalCycles;

  return {
    preset,
    title,
    instructions,
    totalCycles,
    stallCount,
    flushCount,
    cpi,
    speedupVsSingle,
    cycles,
    matrix,
  };
}
