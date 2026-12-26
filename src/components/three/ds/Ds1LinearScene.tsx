import React, { useMemo } from 'react';
import { RoundedBox, Text } from '@react-three/drei';
import { useAppStore } from '../../../store/useAppStore';
import { simulateLinkedList } from '../../../utils/dsSim';
import { SIGNAL_COLORS } from '../../../types/course';
import { LabelBadge } from '../shared/HardwarePrimitives';
import { StudioBasePlate } from '../shared/NetworkPrimitives';
import { ArraySlot3D, DataNode3D, EdgeLink3D, PointerBeacon3D } from '../shared/DsPrimitives';

const PTR_COLORS: Record<string, string> = {
  pre: '#7c3aed',
  p: '#2563eb',
  r: '#d97706',
  slow: '#059669',
  fast: '#e11d48',
  k: '#059669',
  j: '#d97706',
};

export const Ds1LinearScene: React.FC = () => {
  const lin = useAppStore((s) => s.dsLinearState);
  const sim = useMemo(
    () => simulateLinkedList(lin.mode, lin.values, lin.insertPos, lin.insertVal),
    [lin.mode, lin.values, lin.insertPos, lin.insertVal],
  );
  const cur = sim.steps[Math.min(lin.step, sim.steps.length - 1)];

  const n = cur.nodes.length;
  const gap = lin.mode === 'seq_insert' ? 1.55 : 2.15;
  const startX = -((n - 1) * gap) / 2;

  return (
    <group>
      <StudioBasePlate
        size={[14.6, 0.22, 6.8]}
        title={
          lin.mode === 'seq_insert'
            ? 'DS01  //  SEQUENTIAL ARRAY INSERTION SHIFT'
            : lin.mode === 'midpoint'
              ? 'DS01  //  FAST & SLOW POINTER MIDPOINT'
              : 'DS01  //  LINKED LIST IN-PLACE REVERSAL (CLICK ANY NODE)'
        }
      />

      {lin.mode === 'seq_insert' ? (
        <group>
          {/* Contiguous Array Rail Frame */}
          <RoundedBox args={[n * gap + 0.65, 0.14, 1.8]} position={[0, 0.07, 0]} radius={0.06} smoothness={2} receiveShadow>
            <meshStandardMaterial color="#cbd5e1" metalness={0.7} roughness={0.32} />
          </RoundedBox>
          {cur.nodes.map((node, idx) => {
            const x = startX + idx * gap;
            const isMoved = cur.movedIndices?.includes(idx);
            const isInserted = cur.insertedIndex === idx;
            const isEmpty = node.nextId === -1;
            const accent = isInserted ? SIGNAL_COLORS.data : isMoved ? SIGNAL_COLORS.ctrl : isEmpty ? '#94a3b8' : SIGNAL_COLORS.addr;

            return (
              <ArraySlot3D
                key={idx}
                position={[x, 0.14, 0]}
                width={1.18}
                height={isEmpty ? 0.16 : 0.72}
                depth={1.08}
                value={isEmpty ? '_' : `${node.val}`}
                indexLabel={`[${idx}]`}
                accent={accent}
                highlighted={Boolean(isMoved || isInserted)}
                inspect={{
                  id: `seq-${idx}`,
                  title: `顺序表槽位 L.data[${idx}]`,
                  badge: `位序 ${idx + 1} · O(1) 随机存取`,
                  accent,
                  summary: isInserted
                    ? `新元素 ${node.val} 已成功写入目标位序 k=${lin.insertPos}（下标 ${idx}）！`
                    : isMoved
                      ? `元素 ${node.val} 刚刚向右后移一格，避免覆盖原有数据。`
                      : isEmpty
                        ? '当前为空位槽，等待相邻元素移入或插入新元素。'
                        : `存放数据 ${node.val}，物理地址连续：Base + ${idx} × sizeof(ElemType)。`,
                  specs: [`逻辑位序：${idx + 1} / 下标：${idx}`, `本次插入总移动次数：${sim.shiftCount ?? 0} 次`],
                  examTip: '顺序表插入平均移动 n/2 次；删除平均移动 (n-1)/2 次！',
                }}
              />
            );
          })}
        </group>
      ) : (
        <group>
          {/* Head Node L */}
          <DataNode3D
            position={[startX - 2.05, 0.75, 0]}
            value="HEAD"
            subText="L"
            accent={SIGNAL_COLORS.cache}
            kind="box"
            inspect={{
              id: 'lin-head',
              title: '单链表头结点 (Head Node L)',
              badge: 'DS01 · 统一插删逻辑',
              accent: SIGNAL_COLORS.cache,
              summary: '头结点不存有效业务数据，仅用 next 指向首元结点，使空表与非空表、首元与其余结点操作完全统一！',
              specs: ['判空条件：L->next == NULL', '408 答题注意看清题干是「带头结点」还是「不带头结点」'],
            }}
          />
          <EdgeLink3D
            from={[startX - 1.52, 0.75, 0]}
            to={[startX - 0.52, 0.75, 0]}
            color={SIGNAL_COLORS.cache}
            directed
            highlighted={lin.step === 0}
          />

          {/* Linked List Nodes */}
          {cur.nodes.map((node, idx) => {
            const x = startX + idx * gap;
            const isMoved = cur.movedIndices?.includes(idx);
            const isFound = cur.insertedIndex === idx;
            const accent = isFound ? SIGNAL_COLORS.data : isMoved ? SIGNAL_COLORS.alert : SIGNAL_COLORS.addr;

            return (
              <group key={node.id}>
                <DataNode3D
                  position={[x, 0.75, 0]}
                  value={`${node.val}`}
                  subText={node.addr}
                  accent={accent}
                  kind="box"
                  highlighted={Boolean(isMoved || isFound)}
                  inspect={{
                    id: `ll-node-${node.id}`,
                    title: `链表结点 data = ${node.val}（${node.addr}）`,
                    badge: isFound ? '目标高亮结点' : isMoved ? '指针已翻转' : `第 ${idx + 1} 个结点`,
                    accent,
                    summary:
                      node.nextId === null
                        ? '该结点的 next 指针当前为 NULL（链尾或逆置后新链尾）。'
                        : `该结点的 next 指针当前指向结点 ${cur.nodes[node.nextId]?.val ?? 'NULL'}。`,
                    specs: [`模拟地址：${node.addr}`, `data 字段：${node.val}`, `next 目标：${node.nextId === null ? 'NULL' : cur.nodes[node.nextId]?.addr}`],
                    examTip: '原地修改 p->next 前必须先用 r = p->next 暂存后继，否则剩余整条链会彻底断链丢失！',
                  }}
                />
                {/* Dynamic next pointer arrow (flips live during reversal!) */}
                {node.nextId !== null && (
                  <EdgeLink3D
                    from={[x + (node.nextId > idx ? 0.5 : -0.5), 0.75, node.nextId > idx ? 0.08 : -0.14]}
                    to={[startX + node.nextId * gap + (node.nextId > idx ? -0.5 : 0.5), 0.75, node.nextId > idx ? 0.08 : -0.14]}
                    color={node.nextId < idx ? SIGNAL_COLORS.alert : SIGNAL_COLORS.addr}
                    directed
                    highlighted={node.nextId < idx || Boolean(isMoved)}
                    arcHeight={node.nextId < idx ? 0.55 : 0}
                  />
                )}
                {node.nextId === null && (
                  <Text position={[x, 0.28, -0.78]} rotation={[-Math.PI / 2, 0, 0]} fontSize={0.18} color="#94a3b8">
                    NULL
                  </Text>
                )}
              </group>
            );
          })}
        </group>
      )}

      {/* Active Pointer Beacons (pre / p / r / slow / fast / k / j) */}
      {Object.entries(cur.pointers).map(([name, idx], pOrder) => {
        if (idx < 0 || idx >= n) return null;
        const x = startX + idx * gap + (pOrder % 2 === 0 ? -0.18 : 0.18);
        return (
          <PointerBeacon3D
            key={name}
            position={[x, lin.mode === 'seq_insert' ? 0.92 : 1.05, 0]}
            label={name}
            color={PTR_COLORS[name] ?? SIGNAL_COLORS.addr}
          />
        );
      })}

      <LabelBadge
        position={[0, 3.05, -0.8]}
        text={
          lin.mode === 'reverse'
            ? `三指针原地逆置 · 步骤 ${lin.step + 1}/${sim.steps.length}`
            : lin.mode === 'midpoint'
              ? `快慢指针找中点 · 步骤 ${lin.step + 1}/${sim.steps.length}`
              : `顺序表位序 k=${lin.insertPos} 插入 ${lin.insertVal}`
        }
        subText={cur.note.slice(0, 26)}
        color={SIGNAL_COLORS.data}
        alwaysShow
      />
    </group>
  );
};
