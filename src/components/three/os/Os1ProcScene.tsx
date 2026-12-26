import React, { useMemo } from 'react';
import { RoundedBox, Text } from '@react-three/drei';
import { useAppStore } from '../../../store/useAppStore';
import { DEFAULT_PROCESSES, simulateCpuSchedule } from '../../../utils/osSim';
import { SIGNAL_COLORS } from '../../../types/course';
import { LabelBadge, SignalPulse } from '../shared/HardwarePrimitives';
import { StudioBasePlate } from '../shared/NetworkPrimitives';
import { DataNode3D, EdgeLink3D } from '../shared/DsPrimitives';

const STATE_NODES = [
  { id: 'new', code: 'NEW', label: '创建态', pos: [-5.1, 0.55, 0.0] as [number, number, number], accent: '#64748b', desc: '操作系统刚为其分配 PCB 与地址空间，尚未获准进入就绪队列。' },
  { id: 'ready', code: 'READY', label: '就绪态', pos: [-2.0, 0.55, -1.6] as [number, number, number], accent: SIGNAL_COLORS.addr, desc: '已获得除 CPU 外的所有必要资源，排队等待调度程序分派时间片！' },
  { id: 'running', code: 'RUN', label: '运行态', pos: [1.8, 0.55, -1.6] as [number, number, number], accent: SIGNAL_COLORS.data, desc: '正在 CPU 上执行指令（单核机器任意时刻最多只有 1 个进程处于运行态）。' },
  { id: 'blocked', code: 'WAIT', label: '阻塞态', pos: [0.0, 0.55, 1.85] as [number, number, number], accent: SIGNAL_COLORS.alert, desc: '因等待 I/O 完成或信号量 P(S) 主动让出 CPU；绝不能直接跳回运行态！' },
  { id: 'terminated', code: 'EXIT', label: '终止态', pos: [5.1, 0.55, 0.0] as [number, number, number], accent: SIGNAL_COLORS.cache, desc: '进程执行完毕或异常终止，内核回收页框、文件与 PCB 资源。' },
];

const PROC_COLORS: Record<string, string> = {
  P1: SIGNAL_COLORS.addr,
  P2: SIGNAL_COLORS.data,
  P3: SIGNAL_COLORS.ctrl,
  P4: SIGNAL_COLORS.cache,
};

const StatesView: React.FC = () => {
  const { procState, lastActionNote } = useAppStore((s) => s.osProcState);
  const update = useAppStore((s) => s.updateOsProc);

  return (
    <group>
      <StudioBasePlate size={[14.6, 0.22, 7.2]} title="OS01  //  5-STATE PROCESS TRANSITION MACHINE (BLOCKED -> RUN FORBIDDEN!)" />

      {/* Legal State Transition Arcs */}
      <EdgeLink3D from={[-4.5, 0.55, -0.3]} to={[-2.5, 0.55, -1.3]} color={SIGNAL_COLORS.addr} directed />
      <EdgeLink3D from={[-1.2, 0.55, -1.8]} to={[1.0, 0.55, -1.8]} color={SIGNAL_COLORS.data} directed highlighted />
      <EdgeLink3D from={[1.0, 0.55, -1.3]} to={[-1.2, 0.55, -1.3]} color={SIGNAL_COLORS.ctrl} directed />
      <EdgeLink3D from={[1.6, 0.55, -0.9]} to={[0.45, 0.55, 1.2]} color={SIGNAL_COLORS.alert} directed />
      <EdgeLink3D from={[-0.45, 0.55, 1.2]} to={[-1.6, 0.55, -0.9]} color={SIGNAL_COLORS.addr} directed />
      <EdgeLink3D from={[2.45, 0.55, -1.3]} to={[4.5, 0.55, -0.3]} color={SIGNAL_COLORS.cache} directed />

      {/* Red Forbidden Barrier: BLOCKED -> RUNNING directly is IMPOSSIBLE! */}
      <group position={[1.35, 0.62, 0.35]}>
        <mesh rotation={[0, Math.PI / 4, 0]}>
          <boxGeometry args={[0.7, 0.14, 0.1]} />
          <meshStandardMaterial color={SIGNAL_COLORS.alert} emissive={SIGNAL_COLORS.alert} emissiveIntensity={0.65} />
        </mesh>
        <mesh rotation={[0, -Math.PI / 4, 0]}>
          <boxGeometry args={[0.7, 0.14, 0.1]} />
          <meshStandardMaterial color={SIGNAL_COLORS.alert} emissive={SIGNAL_COLORS.alert} emissiveIntensity={0.65} />
        </mesh>
        <LabelBadge position={[0, 0.55, 0]} text="禁直接 阻塞→运行" color={SIGNAL_COLORS.alert} compact alwaysShow />
      </group>

      {STATE_NODES.map((st) => {
        const isAct = procState === st.id;
        return (
          <group key={st.id}>
            <DataNode3D
              position={st.pos}
              value={st.code}
              subText={isAct ? 'ACTIVE PCB' : undefined}
              accent={st.accent}
              kind="puck"
              scale={isAct ? 1.38 : 1.15}
              highlighted={isAct}
              inspect={{
                id: `os-st-${st.id}`,
                title: `进程状态：${st.label} (${st.code})`,
                badge: isAct ? '★ 当前 PCB 所在状态' : '点击切换观察',
                accent: st.accent,
                summary: st.desc,
                specs: [
                  '就绪 ↔ 运行：双向（调度选中 / 时间片用完或被抢占）',
                  '运行 → 阻塞：主动请求 I/O 或 P(S) 资源不足',
                  '阻塞 → 就绪：被动事件唤醒（如 I/O 完成或 V(S)）',
                ],
                examTip: '408 高频送分坑：阻塞态绝不可能直接进入运行态！',
              }}
              onClick={() => update({ procState: st.id as typeof procState })}
            />
            <LabelBadge position={[st.pos[0], 1.55, st.pos[2]]} text={st.label} color={st.accent} compact alwaysShow />
          </group>
        );
      })}

      {/* Ambient Scheduling Flow Pulse */}
      <SignalPulse points={[[-1.2, 0.55, -1.8], [1.0, 0.55, -1.8]]} color={SIGNAL_COLORS.data} speed={0.85} count={2} tubeRadius={0.03} />

      <LabelBadge
        position={[0, 2.95, -1.4]}
        text={`当前 PCB 状态：${STATE_NODES.find((x) => x.id === procState)?.label}`}
        subText={lastActionNote.slice(0, 28)}
        color={SIGNAL_COLORS.data}
        alwaysShow
      />
    </group>
  );
};

const ScheduleView: React.FC = () => {
  const { schedAlgo, rrQuantum } = useAppStore((s) => s.osProcState);
  const sim = useMemo(() => simulateCpuSchedule(schedAlgo, DEFAULT_PROCESSES, rrQuantum), [schedAlgo, rrQuantum]);
  const totalW = 10.6;
  const scaleX = totalW / Math.max(1, sim.totalTime);
  const startX = -totalW / 2;

  return (
    <group>
      <StudioBasePlate size={[14.6, 0.22, 6.8]} title={`OS01  //  ${schedAlgo.toUpperCase()} 3D CPU SCHEDULING GANTT CHART`} />

      {/* Horizontal Time Scale Ruler (tilted upright for 3/4 view clarity) */}
      {Array.from({ length: sim.totalTime + 1 }).map((_, t) => (
        <Text key={t} position={[startX + t * scaleX, 0.18, 2.25]} rotation={[-0.3, 0, 0]} fontSize={0.2} color="#334155">
          {`${t}`}
        </Text>
      ))}

      {/* Process Lanes */}
      {DEFAULT_PROCESSES.map((p, row) => {
        const z = -1.6 + row * 1.05;
        return (
          <group key={p.id}>
            <LabelBadge position={[startX - 0.85, 0.45, z]} text={p.id} subText={`到${p.arrive}/长${p.burst}`} color={PROC_COLORS[p.id]} compact alwaysShow />
            <mesh position={[0, 0.05, z]}>
              <boxGeometry args={[totalW, 0.06, 0.72]} />
              <meshStandardMaterial color="#e2e8f0" />
            </mesh>
          </group>
        );
      })}

      {/* 3D Extruded Gantt Execution Blocks (Clickable!) */}
      {sim.segments.map((seg, i) => {
        const row = DEFAULT_PROCESSES.findIndex((p) => p.id === seg.pid);
        const z = -1.6 + row * 1.05;
        const w = Math.max(0.2, (seg.end - seg.start) * scaleX - 0.06);
        const cx = startX + ((seg.start + seg.end) / 2) * scaleX;
        const met = sim.metrics.find((m) => m.pid === seg.pid)!;
        const color = PROC_COLORS[seg.pid];

        return (
          <group key={i} position={[cx, 0.34, z]}>
            <RoundedBox args={[w, 0.48, 0.68]} radius={0.05} smoothness={2} castShadow receiveShadow>
              <meshStandardMaterial color="#ffffff" roughness={0.28} />
            </RoundedBox>
            <mesh position={[0, 0.25, 0.24]}>
              <boxGeometry args={[w * 0.9, 0.04, 0.14]} />
              <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.45} />
            </mesh>
            <Text position={[0, 0.08, 0.36]} fontSize={0.17} color="#0f172a" anchorX="center" anchorY="middle">
              {`${seg.start}-${seg.end}`}
            </Text>
            <DataNode3D
              position={[0, -0.25, 0]}
              value=""
              accent={color}
              scale={0.001}
              inspect={{
                id: `gantt-${i}`,
                title: `${seg.pid} 执行片 [${seg.start} → ${seg.end}]`,
                badge: `${schedAlgo.toUpperCase()} 调度`,
                accent: color,
                summary: `进程 ${seg.pid}（到达 ${met.arrive}，服务 ${met.burst}）最终于时刻 ${met.finish} 完成！`,
                specs: [
                  `周转时间 T = ${met.finish} - ${met.arrive} = ${met.turnaround}`,
                  `带权周转 W = ${met.turnaround}/${met.burst} = ${met.weightedTurnaround.toFixed(2)}`,
                  `等待时间 = ${met.wait}`,
                ],
                examTip: '带权周转时间恒 ≥ 1；SJF/SRTF 平均周转时间理论最优，HRRN 防饥饿！',
              }}
            />
          </group>
        );
      })}

      <LabelBadge
        position={[0, 2.35, -2.2]}
        text={`${schedAlgo.toUpperCase()} · 平均周转 ${sim.avgTurnaround.toFixed(2)} · 平均带权 ${sim.avgWeightedTurnaround.toFixed(2)}`}
        subText={`平均等待 ${sim.avgWait.toFixed(2)} · 总完工时刻 ${sim.totalTime}`}
        color={SIGNAL_COLORS.data}
        alwaysShow
      />
    </group>
  );
};

export const Os1ProcScene: React.FC = () => {
  const mode = useAppStore((s) => s.osProcState.mode);
  return mode === 'schedule' ? <ScheduleView /> : <StatesView />;
};
