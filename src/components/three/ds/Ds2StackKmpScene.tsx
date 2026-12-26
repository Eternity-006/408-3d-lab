import React, { useMemo } from 'react';
import { RoundedBox, Text } from '@react-three/drei';
import { useAppStore } from '../../../store/useAppStore';
import { calcCircularQueue, simulateInfixToPostfix, simulateKmp } from '../../../utils/dsSim';
import { SIGNAL_COLORS } from '../../../types/course';
import { LabelBadge } from '../shared/HardwarePrimitives';
import { StudioBasePlate } from '../shared/NetworkPrimitives';
import { DataNode3D, EdgeLink3D, PointerBeacon3D } from '../shared/DsPrimitives';

const KmpView: React.FC = () => {
  const { kmpText, kmpPattern, useNextVal, kmpStep } = useAppStore((s) => s.dsStackKmpState);
  const setInspected = useAppStore((s) => s.setInspectedComponent);

  const sim = useMemo(() => simulateKmp(kmpText, kmpPattern, useNextVal), [kmpText, kmpPattern, useNextVal]);
  const cur = sim.steps[Math.min(kmpStep, sim.steps.length - 1)];
  const tbl = useNextVal ? sim.nextval : sim.next;
  const tblName = useNextVal ? 'nextval' : 'next';

  const gap = 0.96;
  const startX = -((sim.text.length - 1) * gap) / 2;
  // Align pattern index j with main text index i
  const alignShift = Math.max(0, cur.i - Math.max(1, cur.j));
  const patStartX = startX + alignShift * gap;

  return (
    <group>
      <StudioBasePlate size={[14.8, 0.22, 6.8]} title="DS02  //  KMP 1-BASED DUAL-TRACK MATCHING (CLICK PATTERN CHAR)" />

      {/* Main String Track S[1..n] */}
      <LabelBadge position={[startX - 0.85, 1.35, -1.35]} text="主串 S" color={SIGNAL_COLORS.addr} compact alwaysShow />
      {sim.text.split('').map((ch, idx) => {
        const x = startX + idx * gap;
        const isCur = idx + 1 === cur.i;
        const accent = isCur ? (cur.matched ? SIGNAL_COLORS.data : SIGNAL_COLORS.alert) : SIGNAL_COLORS.addr;
        return (
          <DataNode3D
            key={`s-${idx}`}
            position={[x, 0.32, -1.35]}
            value={ch}
            subText={`${idx + 1}`}
            accent={accent}
            kind="box"
            highlighted={isCur}
            scale={0.86}
            inspect={{
              id: `kmp-s-${idx}`,
              title: `主串字符 S[${idx + 1}] = '${ch}'`,
              badge: '408 1-based 主串指针 i',
              accent,
              summary: 'KMP 算法最大的优势在于主串指针 i 永远单调向右推进，绝对不会发生回溯！',
              specs: [`当前 1-based 下标：${idx + 1}`, `主串长度：${sim.text.length}`],
              examTip: '主串指针 i 不回溯，使得 KMP 整体时间复杂度降为 O(n + m)。',
            }}
          />
        );
      })}

      {/* Pattern Track T[1..m] (Sliding!) */}
      <LabelBadge position={[startX - 0.85, 1.15, 0.72]} text="模式串 T" color={SIGNAL_COLORS.cache} compact alwaysShow />
      {sim.pattern.split('').map((ch, idx) => {
        const x = patStartX + idx * gap;
        const isCur = idx + 1 === cur.j;
        const accent = isCur ? (cur.matched ? SIGNAL_COLORS.data : SIGNAL_COLORS.alert) : SIGNAL_COLORS.cache;
        return (
          <group key={`t-${idx}`}>
            <DataNode3D
              position={[x, 0.32, 0.72]}
              value={ch}
              subText={`${idx + 1}|${tbl[idx]}`}
              accent={accent}
              kind="box"
              highlighted={isCur}
              scale={0.86}
              onClick={() =>
                setInspected({
                  id: `kmp-t-${idx}`,
                  title: `模式串 T[${idx + 1}] = '${ch}'`,
                  badge: `next=${sim.next[idx]} · nextval=${sim.nextval[idx]}`,
                  accent,
                  summary: `当 S[i] 与 T[${idx + 1}] 失配时，查 ${tblName}[${idx + 1}] = ${tbl[idx]}，直接将模式串指针回跳到 ${tbl[idx]}（0 表示整体右移一位）。`,
                  specs: [
                    `1-based next[${idx + 1}] = ${sim.next[idx]}`,
                    `1-based nextval[${idx + 1}] = ${sim.nextval[idx]}`,
                    idx + 1 === 1
                      ? '规定：next[1] = 0，nextval[1] = 0'
                      : sim.pattern[idx] === sim.pattern[sim.next[idx] - 1]
                        ? `因 T[${idx + 1}] == T[next[${idx + 1}]]，nextval 递推取 nextval[${sim.next[idx]}] = ${sim.nextval[idx]}`
                        : `因 T[${idx + 1}] ≠ T[next[${idx + 1}]]，nextval = next = ${sim.next[idx]}`,
                  ],
                  examTip: '手算 nextval 必查递推：遇到相同字符必须抄 nextval[next[j]] 而不是 next[next[j]]！',
                })
              }
            />
          </group>
        );
      })}

      {/* Jump Arc when Mismatch triggers j = next[j] */}
      {cur.isJump && cur.jumpFromJ && cur.jumpToJ !== undefined && (
        <EdgeLink3D
          from={[patStartX + (cur.jumpFromJ - 1) * gap, 0.6, 0.72]}
          to={[patStartX + Math.max(0, cur.jumpToJ - 1) * gap, 0.6, 0.72]}
          color={SIGNAL_COLORS.alert}
          directed
          dashed
          highlighted
          arcHeight={1.15}
        />
      )}

      {/* Live i and j Pointer Beacons */}
      <PointerBeacon3D position={[startX + (cur.i - 1) * gap, 0.62, -1.35]} label={`i=${cur.i}`} color={SIGNAL_COLORS.addr} />
      {cur.j >= 1 && (
        <PointerBeacon3D position={[patStartX + (cur.j - 1) * gap, 0.62, 0.72]} label={`j=${cur.j}`} color={cur.matched ? SIGNAL_COLORS.data : SIGNAL_COLORS.alert} />
      )}

      <LabelBadge
        position={[0, 2.9, -0.3]}
        text={`KMP (${tblName}) · 步骤 ${kmpStep + 1}/${sim.steps.length}${sim.foundAt > 0 && cur.foundAt ? ` · ✓ 命中位置 ${sim.foundAt}` : ''}`}
        subText={cur.isJump ? `失配瞬移：j=${cur.jumpFromJ} → ${tblName}[${cur.jumpFromJ}]=${cur.jumpToJ}` : cur.matched ? '字符相等，同步右移' : '对比字符中'}
        color={cur.isJump ? SIGNAL_COLORS.alert : SIGNAL_COLORS.data}
        alwaysShow
      />
    </group>
  );
};

const StackRpnView: React.FC = () => {
  const { rpnExpr, rpnStep } = useAppStore((s) => s.dsStackKmpState);
  const sim = useMemo(() => simulateInfixToPostfix(rpnExpr), [rpnExpr]);
  const cur = sim.steps[Math.min(rpnStep, sim.steps.length - 1)];

  return (
    <group>
      <StudioBasePlate size={[14.4, 0.22, 6.8]} title="DS02  //  INFIX TO POSTFIX (OPERATOR STACK MAGAZINE)" />

      {/* Vertical Translucent Glass Operator Stack Magazine */}
      <group position={[-3.4, 0, 0]}>
        <RoundedBox args={[1.6, 3.2, 1.4]} position={[0, 1.6, 0]} radius={0.08} smoothness={2}>
          <meshPhysicalMaterial color="#eef2f7" transparent opacity={0.35} roughness={0.12} depthWrite={false} />
        </RoundedBox>
        <RoundedBox args={[1.8, 0.16, 1.6]} position={[0, 0.08, 0]} radius={0.04} smoothness={2} castShadow>
          <meshStandardMaterial color="#cbd5e1" metalness={0.8} roughness={0.28} />
        </RoundedBox>
        {cur.opStack.map((op, i) => (
          <DataNode3D
            key={`${i}-${op}`}
            position={[0, 0.4 + i * 0.48, 0]}
            value={op}
            accent={SIGNAL_COLORS.ctrl}
            kind="box"
            highlighted={i === cur.opStack.length - 1}
            inspect={{
              id: `stk-${i}`,
              title: `栈内运算符 '${op}'（第 ${i + 1} 层）`,
              badge: i === cur.opStack.length - 1 ? '当前栈顶 TOP' : '等待弹出',
              accent: SIGNAL_COLORS.ctrl,
              summary: '运算符栈遵循先进后出(LIFO)：遇到新运算符时，先弹出优先级 ≥ 新运算符的栈顶元素输出，再将新运算符压栈。',
              specs: [`栈深度：${cur.opStack.length}`, '括号 "(" 在栈内优先级最低，遇 ")" 才弹出'],
            }}
          />
        ))}
        <LabelBadge position={[0, 3.55, 0]} text="运算符栈 S" subText={`栈高 ${cur.opStack.length}`} color={SIGNAL_COLORS.ctrl} alwaysShow />
      </group>

      {/* Output Postfix Expression Conveyor */}
      <group position={[1.8, 0.35, 0]}>
        <RoundedBox args={[7.8, 0.16, 1.5]} position={[0, -0.18, 0]} radius={0.05} smoothness={2} receiveShadow>
          <meshStandardMaterial color="#dce3ec" metalness={0.55} roughness={0.35} />
        </RoundedBox>
        {cur.output.split('').map((ch, i) => (
          <DataNode3D
            key={`out-${i}`}
            position={[-3.3 + i * 0.66, 0.1, 0]}
            value={ch}
            accent={/[+\-*/]/.test(ch) ? SIGNAL_COLORS.alert : SIGNAL_COLORS.data}
            kind="puck"
            scale={0.62}
          />
        ))}
        <LabelBadge position={[0, 1.3, 0]} text={`后缀输出：${cur.output || '(空)'}`} subText={`最终答案：${sim.result}`} color={SIGNAL_COLORS.data} alwaysShow />
      </group>

      <LabelBadge position={[0, 3.15, -1.6]} text={`扫描 token：「${cur.token}」`} subText={`表达式：${rpnExpr}`} color={SIGNAL_COLORS.addr} alwaysShow />
    </group>
  );
};

const CircularQueueView: React.FC = () => {
  const { queueItems, qFront, qRear } = useAppStore((s) => s.dsStackKmpState);
  const q = calcCircularQueue(qFront, qRear, 8);
  const radius = 2.65;

  return (
    <group>
      <StudioBasePlate size={[14.4, 0.22, 7.6]} title="DS02  //  CIRCULAR QUEUE TURNTABLE (M = 8, RESERVE 1 SLOT)" />

      {/* Center Circular Aluminum Ring Track */}
      <mesh position={[0, 0.08, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[radius - 0.55, radius + 0.55, 48]} />
        <meshStandardMaterial color="#cbd5e1" metalness={0.65} roughness={0.32} />
      </mesh>

      {Array.from({ length: 8 }).map((_, i) => {
        const angle = (i / 8) * Math.PI * 2 - Math.PI / 2;
        const x = Math.cos(angle) * radius;
        const z = Math.sin(angle) * radius;
        const val = queueItems[i];
        const isFront = i === q.front;
        const isRear = i === q.rear;
        const accent = isFront ? SIGNAL_COLORS.addr : isRear ? SIGNAL_COLORS.ctrl : val ? SIGNAL_COLORS.data : '#94a3b8';

        return (
          <group key={i}>
            <DataNode3D
              position={[x, 0.3, z]}
              value={val ?? '_'}
              subText={`[${i}]`}
              accent={accent}
              kind="puck"
              highlighted={Boolean(val || isFront || isRear)}
              inspect={{
                id: `cq-${i}`,
                title: `循环队列槽位 Q[${i}]${val ? ` = '${val}'` : '（空槽）'}`,
                badge: isFront && isRear ? 'front == rear (队空)' : isFront ? '队头 front' : isRear ? '队尾下一空位 rear' : val ? '有效元素' : '空闲槽位',
                accent,
                summary: '采用“牺牲一个存储单元”区分队空与队满：队空条件 front==rear，队满条件 (rear+1)%8==front。',
                specs: [
                  `元素个数：(rear-front+8)%8 = (${q.rear}-${q.front}+8)%8 = ${q.count}`,
                  `当前状态：${q.isEmpty ? '队空' : q.isFull ? '队满！' : `还可入队 ${7 - q.count} 个`}`,
                ],
                examTip: '容量 M 的循环队列牺牲一格后，最多只能存放 M - 1 个元素！',
              }}
            />
            {isFront && <PointerBeacon3D position={[x, 0.55, z]} label="front" color={SIGNAL_COLORS.addr} />}
            {isRear && <PointerBeacon3D position={[x + (isFront ? 0.48 : 0), 0.55, z]} label="rear" color={SIGNAL_COLORS.ctrl} />}
          </group>
        );
      })}

      <LabelBadge
        position={[0, 1.35, 0]}
        text={`元素个数 = ${q.count} / 7 · ${q.isFull ? '⚠ 队满！' : q.isEmpty ? '队空' : '可继续入/出队'}`}
        subText={`(rear ${q.rear} - front ${q.front} + 8) % 8 = ${q.count}`}
        color={q.isFull ? SIGNAL_COLORS.alert : SIGNAL_COLORS.data}
        alwaysShow
      />
    </group>
  );
};

export const Ds2StackKmpScene: React.FC = () => {
  const mode = useAppStore((s) => s.dsStackKmpState.mode);
  if (mode === 'stack_rpn') return <StackRpnView />;
  if (mode === 'queue') return <CircularQueueView />;
  return <KmpView />;
};
