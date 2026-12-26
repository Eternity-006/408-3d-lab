import React, { useMemo } from 'react';
import { RoundedBox, Text } from '@react-three/drei';
import { DatapathInstruction, useAppStore } from '../../../store/useAppStore';
import { STAGES, simulatePipeline } from '../../../utils/pipelineSim';
import { SIGNAL_COLORS } from '../../../types/course';
import {
  ICChip,
  LabelBadge,
  PCBBoard,
  SignalPulse,
} from '../shared/HardwarePrimitives';

export interface MicroOpStep {
  phase: 'FE 取指' | 'EX 执行';
  title: string;
  signals: string[];
  activeNodes: string[];
  busFlow?: { from: string; to: string; color: string };
}

export const DATAPATH_PROGRAMS: Record<DatapathInstruction, MicroOpStep[]> = {
  LOAD: [
    { phase: 'FE 取指', title: 'PC 送地址至 MAR', signals: ['PCout', 'MARin', 'Read'], activeNodes: ['PC', 'MAR', 'CU'], busFlow: { from: 'PC', to: 'MAR', color: SIGNAL_COLORS.addr } },
    { phase: 'FE 取指', title: '主存读指令入 MDR，PC+1', signals: ['MemRead', 'MDRinE', 'PC+1'], activeNodes: ['MDR', 'PC', 'CU'], busFlow: { from: 'MAR', to: 'MDR', color: SIGNAL_COLORS.data } },
    { phase: 'FE 取指', title: 'MDR 送指令至 IR 译码', signals: ['MDRout', 'IRin'], activeNodes: ['MDR', 'IR', 'CU'], busFlow: { from: 'MDR', to: 'IR', color: SIGNAL_COLORS.ctrl } },
    { phase: 'EX 执行', title: '地址字段送 MAR 访问操作数', signals: ['Ad(IR)out', 'MARin', 'Read'], activeNodes: ['IR', 'MAR', 'CU'], busFlow: { from: 'IR', to: 'MAR', color: SIGNAL_COLORS.addr } },
    { phase: 'EX 执行', title: '数据经 MDR 写入通用寄存器 R1', signals: ['MDRout', 'R1in'], activeNodes: ['MDR', 'GPR', 'CU'], busFlow: { from: 'MDR', to: 'GPR', color: SIGNAL_COLORS.data } },
  ],
  ADD: [
    { phase: 'FE 取指', title: '取指：PC → MAR', signals: ['PCout', 'MARin', 'Read'], activeNodes: ['PC', 'MAR', 'CU'], busFlow: { from: 'PC', to: 'MAR', color: SIGNAL_COLORS.addr } },
    { phase: 'FE 取指', title: '取指：MDR → IR 译码', signals: ['MDRout', 'IRin', 'PC+1'], activeNodes: ['MDR', 'IR', 'CU'], busFlow: { from: 'MDR', to: 'IR', color: SIGNAL_COLORS.ctrl } },
    { phase: 'EX 执行', title: 'R2 送暂存寄存器 Y（单总线限制）', signals: ['R2out', 'Yin'], activeNodes: ['GPR', 'Y', 'CU'], busFlow: { from: 'GPR', to: 'Y', color: SIGNAL_COLORS.data } },
    { phase: 'EX 执行', title: 'R3 上总线，ALU 执行 Y+R3 → Z', signals: ['R3out', 'ADD', 'Zin'], activeNodes: ['GPR', 'Y', 'ALU', 'Z', 'CU'], busFlow: { from: 'GPR', to: 'ALU', color: SIGNAL_COLORS.data } },
    { phase: 'EX 执行', title: '结果 Z 写回目的寄存器 R1', signals: ['Zout', 'R1in'], activeNodes: ['Z', 'GPR', 'CU'], busFlow: { from: 'Z', to: 'GPR', color: SIGNAL_COLORS.data } },
  ],
  BEQ: [
    { phase: 'FE 取指', title: '取指：PC → MAR', signals: ['PCout', 'MARin', 'Read'], activeNodes: ['PC', 'MAR', 'CU'], busFlow: { from: 'PC', to: 'MAR', color: SIGNAL_COLORS.addr } },
    { phase: 'FE 取指', title: '取指：MDR → IR，PC+L', signals: ['MDRout', 'IRin', 'PC+L'], activeNodes: ['MDR', 'IR', 'PC', 'CU'], busFlow: { from: 'MDR', to: 'IR', color: SIGNAL_COLORS.ctrl } },
    { phase: 'EX 执行', title: '比较 R1-R0 置零标志 ZF=1', signals: ['R1out', 'SUB', 'PSW_ZF=1'], activeNodes: ['GPR', 'ALU', 'Z', 'CU'], busFlow: { from: 'GPR', to: 'ALU', color: SIGNAL_COLORS.alert } },
    { phase: 'EX 执行', title: 'PC+L 与偏移量 A 相加 → Z', signals: ['PCout', 'Yin', 'Offset+ADD', 'Zin'], activeNodes: ['PC', 'Y', 'ALU', 'Z', 'CU'], busFlow: { from: 'PC', to: 'ALU', color: SIGNAL_COLORS.addr } },
    { phase: 'EX 执行', title: '跳转目标地址 Z 写回 PC', signals: ['Zout', 'PCin (Branch Taken)'], activeNodes: ['Z', 'PC', 'CU'], busFlow: { from: 'Z', to: 'PC', color: SIGNAL_COLORS.alert } },
  ],
};

const NODE_POS: Record<string, [number, number, number]> = {
  PC: [-4.2, 0.22, -1.65],
  MAR: [-4.2, 0.22, 1.65],
  MDR: [-1.4, 0.22, 1.65],
  IR: [-1.4, 0.22, -1.65],
  GPR: [1.4, 0.22, -1.65],
  Y: [3.95, 0.22, -1.65],
  ALU: [3.95, 0.24, 0.0],
  Z: [3.95, 0.22, 1.65],
  CU: [1.4, 0.24, 1.65],
};

const DatapathView: React.FC = () => {
  const { instruction, microStep, controlType } = useAppStore((s) => s.cpuState);
  const steps = DATAPATH_PROGRAMS[instruction];
  const cur = steps[Math.min(microStep, steps.length - 1)];
  const has = (name: string) => cur.activeNodes.includes(name);

  return (
    <group>
      <PCBBoard size={[13.2, 0.24, 7.8]} position={[0, -0.12, 0]} />

      <SignalPulse points={[[-5.2, 0.14, 0], [3.0, 0.14, 0]]} color={cur.busFlow?.color ?? SIGNAL_COLORS.addr} speed={0.8} count={3} tubeRadius={0.048} />
      <LabelBadge position={[-5.2, 0.62, 0]} text="CPU 内部单总线" color={SIGNAL_COLORS.addr} compact pinHeight={0.28} />

      <ICChip position={NODE_POS.PC} size={[1.75, 0.36, 1.2]} code="PC" accent={SIGNAL_COLORS.addr} label="PC" highlighted={has('PC')} />
      <ICChip position={NODE_POS.IR} size={[1.75, 0.36, 1.2]} code="IR" accent={SIGNAL_COLORS.ctrl} label="IR" highlighted={has('IR')} />
      <ICChip position={NODE_POS.GPR} size={[1.95, 0.38, 1.3]} code="GPR" accent={SIGNAL_COLORS.data} label="通用寄存器" highlighted={has('GPR')} metallicCap />
      <ICChip position={NODE_POS.MAR} size={[1.75, 0.36, 1.2]} code="MAR" accent={SIGNAL_COLORS.addr} label="MAR" highlighted={has('MAR')} />
      <ICChip position={NODE_POS.MDR} size={[1.75, 0.36, 1.2]} code="MDR" accent={SIGNAL_COLORS.data} label="MDR" highlighted={has('MDR')} />
      <ICChip
        position={NODE_POS.CU}
        size={[2.2, 0.42, 1.32]}
        code={controlType === 'hardwired' ? 'CU-HW' : 'CM-uP'}
        accent={SIGNAL_COLORS.ctrl}
        label={controlType === 'hardwired' ? '硬布线 CU' : '微程序 CM'}
        highlighted={has('CU')}
        metallicCap
      />
      <ICChip position={NODE_POS.Y} size={[1.45, 0.32, 0.9]} code="Y" accent={SIGNAL_COLORS.cache} label="Y" highlighted={has('Y')} showPins={false} />
      <ICChip position={NODE_POS.ALU} size={[1.65, 0.42, 1.05]} code="ALU" accent={SIGNAL_COLORS.data} label="ALU" highlighted={has('ALU')} metallicCap showPins={false} />
      <ICChip position={NODE_POS.Z} size={[1.45, 0.32, 0.9]} code="Z" accent={SIGNAL_COLORS.cache} label="Z" highlighted={has('Z')} showPins={false} />

      {cur.activeNodes
        .filter((n) => n !== 'CU')
        .map((n) => (
          <SignalPulse
            key={n}
            points={[NODE_POS.CU, [NODE_POS[n][0], 1.15, NODE_POS[n][2]], NODE_POS[n]]}
            color={SIGNAL_COLORS.ctrl}
            curved
            speed={0.95}
            count={1}
            tubeRadius={0.018}
            radius={0.055}
          />
        ))}

      {cur.busFlow && (
        <SignalPulse
          points={[
            [NODE_POS[cur.busFlow.from][0], 0.72, NODE_POS[cur.busFlow.from][2]],
            [NODE_POS[cur.busFlow.to][0], 0.72, NODE_POS[cur.busFlow.to][2]],
          ]}
          color={cur.busFlow.color}
          curved
          speed={1.0}
          count={2}
          tubeRadius={0.04}
        />
      )}

      <LabelBadge position={[0, 2.55, -0.8]} text={`${instruction} · ${cur.phase}：${cur.title}`} subText={cur.signals.join(', ')} color={SIGNAL_COLORS.ctrl} alwaysShow />
    </group>
  );
};

/* Architectural Daylight 5-Stage Pipeline — Brushed Aluminum Gantries + Sleek Hardware Cartridges */
const PipelineView: React.FC = () => {
  const { pipelinePreset, forwarding, branchPredict, cycle } = useAppStore((s) => s.cpuState);
  const sim = useMemo(
    () => simulatePipeline(pipelinePreset, forwarding, branchPredict),
    [pipelinePreset, forwarding, branchPredict],
  );
  const curIdx = Math.min(Math.max(0, cycle - 1), sim.cycles.length - 1);
  const snap = sim.cycles[curIdx];

  const stageMeta: Record<string, { x: number; label: string; color: string }> = {
    IF: { x: -4.8, label: 'IF 取指', color: '#2563eb' },
    ID: { x: -2.4, label: 'ID 译码', color: '#7c3aed' },
    EX: { x: 0.0, label: 'EX 执行', color: '#059669' },
    MEM: { x: 2.4, label: 'MEM 访存', color: '#d97706' },
    WB: { x: 4.8, label: 'WB 写回', color: '#0891b2' },
  };

  return (
    <group>
      {/* Brushed Satin-Aluminum Laboratory Bench Plate */}
      <RoundedBox args={[14.2, 0.24, 6.8]} position={[0, -0.12, 0]} radius={0.1} smoothness={3} receiveShadow castShadow>
        <meshStandardMaterial color="#dce3ec" metalness={0.55} roughness={0.35} />
      </RoundedBox>

      {/* Recessed Machined Slate Conveyor Track */}
      <RoundedBox args={[12.8, 0.14, 2.75]} position={[0, 0.06, 0]} radius={0.04} smoothness={2} receiveShadow>
        <meshStandardMaterial color="#1f2733" metalness={0.45} roughness={0.45} />
      </RoundedBox>
      <SignalPulse points={[[-6.1, 0.15, 1.24], [6.1, 0.15, 1.24]]} color={SIGNAL_COLORS.addr} speed={0.55} count={4} tubeRadius={0.022} radius={0.055} />
      <SignalPulse points={[[-6.1, 0.15, -1.24], [6.1, 0.15, -1.24]]} color={SIGNAL_COLORS.addr} speed={0.55} count={4} tubeRadius={0.022} radius={0.055} />

      {/* 5 Precision Gantry Stations */}
      {STAGES.map((st, idx) => {
        const meta = stageMeta[st];
        const slot = snap.stages[st];
        const isEmpty = !slot.instText;
        const isBubble = slot.status === 'bubble' || slot.status === 'flush';

        return (
          <group key={st} position={[meta.x, 0, 0]}>
            {/* Matte dark docking pad + thin front accent strip */}
            <RoundedBox args={[1.9, 0.16, 2.48]} position={[0, 0.18, 0]} radius={0.04} smoothness={2} receiveShadow>
              <meshStandardMaterial color="#2a3342" metalness={0.4} roughness={0.45} />
            </RoundedBox>
            <mesh position={[0, 0.265, 1.12]}>
              <boxGeometry args={[1.65, 0.028, 0.12]} />
              <meshStandardMaterial color={meta.color} roughness={0.35} />
            </mesh>
            <Text position={[0, 0.34, 0.94]} rotation={[-0.25, 0, 0]} fontSize={0.25} color="#0f172a" anchorX="center" anchorY="middle">
              {st}
            </Text>

            {/* Sleek Brushed-Aluminum Gantry Frame */}
            <group>
              <mesh position={[-0.86, 1.05, -1.22]} castShadow>
                <boxGeometry args={[0.08, 1.65, 0.09]} />
                <meshStandardMaterial color="#94a3b8" metalness={0.85} roughness={0.26} />
              </mesh>
              <mesh position={[0.86, 1.05, -1.22]} castShadow>
                <boxGeometry args={[0.08, 1.65, 0.09]} />
                <meshStandardMaterial color="#94a3b8" metalness={0.85} roughness={0.26} />
              </mesh>
              <mesh position={[0, 1.88, -1.22]} castShadow>
                <boxGeometry args={[1.8, 0.09, 0.12]} />
                <meshStandardMaterial color="#cbd5e1" metalness={0.82} roughness={0.26} />
              </mesh>
              {/* Subtle color-coded overhead indicator strip */}
              <mesh position={[0, 1.825, -1.22]}>
                <boxGeometry args={[1.2, 0.025, 0.06]} />
                <meshStandardMaterial color={meta.color} emissive={meta.color} emissiveIntensity={0.65} />
              </mesh>
            </group>

            {/* Sleek White/Silver Hardware Instruction Cartridge Pod */}
            {!isEmpty && (
              <group position={[0, 0.66, 0]}>
                <RoundedBox args={[1.56, 0.54, 1.32]} radius={0.09} smoothness={3} castShadow receiveShadow>
                  <meshStandardMaterial
                    color={isBubble ? '#ffe4e6' : '#f8fafc'}
                    transparent={isBubble}
                    opacity={isBubble ? 0.62 : 1}
                    metalness={isBubble ? 0.1 : 0.2}
                    roughness={isBubble ? 0.18 : 0.28}
                  />
                </RoundedBox>
                {isBubble && (
                  <mesh>
                    <boxGeometry args={[1.64, 0.6, 1.4]} />
                    <meshBasicMaterial color={SIGNAL_COLORS.alert} wireframe transparent opacity={0.6} />
                  </mesh>
                )}
                {/* Crisp Color-Coded Spine Bar on Cartridge */}
                <RoundedBox args={[1.48, 0.08, 0.24]} position={[0, 0.265, 0.44]} radius={0.02} smoothness={2}>
                  <meshStandardMaterial color={isBubble ? SIGNAL_COLORS.alert : slot.color} roughness={0.3} />
                </RoundedBox>
                <Text position={[0, 0.34, 0.22]} rotation={[-0.28, 0, 0]} fontSize={0.22} color={isBubble ? '#be123c' : '#0f172a'} maxWidth={1.45} anchorX="center" anchorY="middle">
                  {isBubble ? slot.instText : slot.instText.split(' ')[0]}
                </Text>
                <LabelBadge
                  position={[0, 0.78, 0]}
                  text={isBubble ? slot.note ?? slot.instText : slot.instText}
                  color={isBubble ? SIGNAL_COLORS.alert : slot.color}
                  compact
                  pinHeight={0.24}
                />
              </group>
            )}

            <LabelBadge position={[0, 0.1, 2.02]} text={meta.label} color={meta.color} compact />

            {/* Clean Frosted Glass Pipeline Inter-Stage Latch */}
            {idx < 4 && (
              <group position={[1.2, 0.68, 0]}>
                <mesh>
                  <boxGeometry args={[0.06, 1.12, 2.38]} />
                  <meshPhysicalMaterial color="#ffffff" transparent opacity={0.34} roughness={0.12} metalness={0.05} />
                </mesh>
                <mesh position={[0, 0.58, 0]}>
                  <boxGeometry args={[0.1, 0.05, 2.42]} />
                  <meshStandardMaterial color="#64748b" metalness={0.8} roughness={0.28} />
                </mesh>
              </group>
            )}
          </group>
        );
      })}

      {/* Precision Elevated Forwarding Bypass Conduit */}
      {snap.forwardArcs.map((arc, i) => {
        const fromX = stageMeta[arc.fromStage].x;
        const toX = stageMeta[arc.toStage].x;
        const midX = (fromX + toX) / 2;
        const archY = arc.fromStage === 'WB' ? 3.0 : 2.45;
        return (
          <group key={i}>
            <SignalPulse
              points={[[fromX, 1.0, -0.45], [midX, archY, -0.75], [toX, 1.0, -0.45]]}
              color={SIGNAL_COLORS.data}
              curved
              speed={1.05}
              count={3}
              tubeRadius={0.044}
              radius={0.095}
            />
            <LabelBadge position={[midX, archY + 0.38, -0.75]} text={`⚡ ${arc.label}`} color={SIGNAL_COLORS.data} compact />
          </group>
        );
      })}

      <LabelBadge
        position={[0, 4.15, 0.5]}
        text={`时钟周期 C${snap.cycle} / ${sim.totalCycles} · 停顿 ${sim.stallCount} 拍`}
        subText={snap.eventNote}
        color={snap.hasHazard ? SIGNAL_COLORS.alert : SIGNAL_COLORS.ctrl}
        alwaysShow
      />
    </group>
  );
};

export const CpuPipelineScene: React.FC = () => {
  const mode = useAppStore((s) => s.cpuState.mode);
  return mode === 'datapath' ? <DatapathView /> : <PipelineView />;
};
