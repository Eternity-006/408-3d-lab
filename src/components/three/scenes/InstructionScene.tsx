import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { RoundedBox, Text } from '@react-three/drei';
import * as THREE from 'three';
import { AddressingMode, useAppStore } from '../../../store/useAppStore';
import { SIGNAL_COLORS } from '../../../types/course';
import {
  ICChip,
  LabelBadge,
  PCBBoard,
  SignalPulse,
} from '../shared/HardwarePrimitives';

const ADDR_HOPS: Record<
  AddressingMode,
  { name: string; memAccess: number; path: [number, number, number][]; desc: string }
> = {
  immediate: { name: '立即寻址', memAccess: 0, path: [[-3.6, 0.45, -1.0], [-1.0, 1.25, -1.0], [-0.4, 0.45, 1.5]], desc: '操作数直接写在指令 A 字段，0 次访存！' },
  register: { name: '寄存器寻址', memAccess: 0, path: [[-3.6, 0.45, -1.0], [0.2, 0.65, -1.3], [-0.4, 0.45, 1.5]], desc: '按寄存器编号从 GPR 直接取值，0 次访存' },
  direct: { name: '直接寻址', memAccess: 1, path: [[-3.6, 0.45, -1.0], [3.6, 0.65, -1.0], [-0.4, 0.45, 1.5]], desc: '形式地址 A 即有效地址 EA，1 次访存' },
  indirect: { name: '一次间接寻址', memAccess: 2, path: [[-3.6, 0.45, -1.0], [3.6, 0.65, -1.0], [3.6, 0.95, 1.2], [-0.4, 0.45, 1.5]], desc: '第1次访存读指针 EA，第2次访存读操作数！' },
  reg_indirect: { name: '寄存器间接寻址', memAccess: 1, path: [[-3.6, 0.45, -1.0], [0.2, 0.65, -1.3], [3.6, 0.65, -1.0], [-0.4, 0.45, 1.5]], desc: '寄存器存放主存地址，1 次访存' },
  base: { name: '基址寻址', memAccess: 1, path: [[-3.6, 0.45, -1.0], [0.2, 0.65, -1.3], [3.6, 0.65, 0.1], [-0.4, 0.45, 1.5]], desc: 'EA = (BR) + A，面向 OS 重定位，1 次访存' },
  index: { name: '变址寻址', memAccess: 1, path: [[-3.6, 0.45, -1.0], [0.2, 0.65, -1.3], [3.6, 0.65, 1.2], [-0.4, 0.45, 1.5]], desc: 'EA = (IX) + A，面向数组循环，1 次访存' },
  relative: { name: '相对寻址', memAccess: 1, path: [[-3.6, 0.45, -1.0], [-3.6, 0.65, 1.2], [3.6, 0.65, 0.1], [-0.4, 0.45, 1.5]], desc: 'EA = (PC + L) + A，PC 已指向下一条指令！' },
};

const AddressingView: React.FC = () => {
  const mode = useAppStore((s) => s.instState.addressingMode);
  const info = ADDR_HOPS[mode];

  return (
    <group>
      <PCBBoard size={[12.4, 0.24, 7.2]} position={[0, -0.12, 0]} />
      <ICChip position={[-3.6, 0.22, -1.0]} size={[2.5, 0.36, 1.4]} code="IR" accent={SIGNAL_COLORS.ctrl} label="指令寄存器 IR" metallicCap />
      <ICChip position={[-3.6, 0.22, 1.2]} size={[2.1, 0.34, 1.15]} code="PC+L" accent={SIGNAL_COLORS.addr} label="PC (已加字长)" highlighted={mode === 'relative'} />
      <ICChip position={[0.2, 0.22, -1.3]} size={[2.5, 0.38, 1.5]} code="BR/IX/R" accent={SIGNAL_COLORS.cache} label="通用/基址/变址" highlighted={['register', 'reg_indirect', 'base', 'index'].includes(mode)} metallicCap />
      <ICChip position={[-0.4, 0.22, 1.5]} size={[2.5, 0.36, 1.2]} code="ALU/OP" accent={SIGNAL_COLORS.data} label="获得操作数" subLabel={`${info.memAccess} 次访存`} />

      <group position={[3.6, 0.22, 0]}>
        <ICChip position={[0, 0, -1.0]} size={[2.5, 0.34, 0.9]} code="M[A]" accent={SIGNAL_COLORS.data} highlighted={mode === 'direct' || mode === 'indirect' || mode === 'reg_indirect'} showPins={false} />
        <ICChip position={[0, 0, 0.1]} size={[2.5, 0.34, 0.9]} code="M[EA]" accent={SIGNAL_COLORS.data} highlighted={mode === 'base' || mode === 'relative'} showPins={false} />
        <ICChip position={[0, 0, 1.2]} size={[2.5, 0.34, 0.9]} code="M[PTR]" accent={SIGNAL_COLORS.alert} highlighted={mode === 'indirect' || mode === 'index'} showPins={false} />
        <LabelBadge position={[0, 1.1, -1.55]} text="主存单元阵列" color={SIGNAL_COLORS.data} compact />
      </group>

      <SignalPulse
        points={info.path}
        color={info.memAccess === 2 ? SIGNAL_COLORS.alert : info.memAccess === 0 ? SIGNAL_COLORS.data : SIGNAL_COLORS.addr}
        curved
        speed={0.55}
        count={2}
        tubeRadius={0.042}
      />
      <LabelBadge position={[0, 2.35, 0]} text={`${info.name}（${info.memAccess} 次访存）`} subText={info.desc} color={SIGNAL_COLORS.ctrl} alwaysShow />
    </group>
  );
};

interface ByteTileProps {
  hex: string;
  color: string;
  targetX: number;
  label: string;
}

const ByteTile: React.FC<ByteTileProps> = ({ hex, color, targetX, label }) => {
  const ref = useRef<THREE.Group>(null);
  useFrame((_, delta) => {
    if (!ref.current) return;
    ref.current.position.x = THREE.MathUtils.lerp(ref.current.position.x, targetX, Math.min(1, delta * 6));
  });
  return (
    <group ref={ref} position={[targetX, 0.42, 0]}>
      <RoundedBox args={[1.28, 0.56, 1.32]} radius={0.07} smoothness={3} castShadow receiveShadow>
        <meshStandardMaterial color="#f8fafc" metalness={0.18} roughness={0.3} />
      </RoundedBox>
      <RoundedBox args={[1.18, 0.08, 0.24]} position={[0, 0.285, 0.42]} radius={0.02} smoothness={2}>
        <meshStandardMaterial color={color} roughness={0.32} />
      </RoundedBox>
      <Text position={[0, 0.295, -0.06]} rotation={[-Math.PI / 2, 0, 0]} fontSize={0.32} color="#0f172a">
        {hex}
      </Text>
      <LabelBadge position={[0, 0.88, 0]} text={label} color={color} compact pinHeight={0.32} />
    </group>
  );
};

const EndianView: React.FC = () => {
  const { endian, aligned } = useAppStore((s) => s.instState);
  const bytes = useMemo(
    () => [
      { hex: '0x12', color: '#e11d48', label: 'MSB 高字节' },
      { hex: '0x34', color: '#d97706', label: '次高字节' },
      { hex: '0x56', color: '#2563eb', label: '次低字节' },
      { hex: '0x78', color: '#059669', label: 'LSB 低字节' },
    ],
    [],
  );

  const slotShift = aligned ? 0 : 1.7;

  return (
    <group>
      <RoundedBox args={[12.8, 0.24, 6.4]} position={[0, -0.12, 0]} radius={0.1} smoothness={3} receiveShadow castShadow>
        <meshStandardMaterial color="#dce3ec" metalness={0.5} roughness={0.36} />
      </RoundedBox>
      <LabelBadge
        position={[0, 2.3, -0.8]}
        text={`0x12345678 · ${endian === 'little' ? '小端 Little-Endian' : '大端 Big-Endian'}`}
        subText={aligned ? '边界对齐：1 次访存' : '未对齐！跨字边界需 2 次访存'}
        color={aligned ? SIGNAL_COLORS.data : SIGNAL_COLORS.alert}
        alwaysShow
      />

      {Array.from({ length: 6 }).map((_, i) => {
        const x = -4.25 + i * 1.7;
        const isBoundary = i === 4;
        return (
          <group key={i} position={[x, 0.06, 0]}>
            <RoundedBox args={[1.5, 0.14, 1.85]} radius={0.04} smoothness={2} receiveShadow>
              <meshStandardMaterial color={i < 4 ? '#1f2733' : '#334155'} metalness={0.35} roughness={0.48} />
            </RoundedBox>
            <Text position={[0, 0.08, 1.18]} rotation={[-Math.PI / 2, 0, 0]} fontSize={0.22} color="#334155">
              {`0x100${i}`}
            </Text>
            {isBoundary && (
              <mesh position={[-0.85, 0.45, 0]}>
                <boxGeometry args={[0.05, 0.9, 2.2]} />
                <meshStandardMaterial color={SIGNAL_COLORS.alert} emissive={SIGNAL_COLORS.alert} emissiveIntensity={0.4} />
              </mesh>
            )}
          </group>
        );
      })}
      <LabelBadge position={[1.7, 0.85, -1.4]} text="4B 字边界" color={SIGNAL_COLORS.alert} compact />

      {bytes.map((b, idx) => {
        const slotIdx = endian === 'little' ? 3 - idx : idx;
        const targetX = -4.25 + slotIdx * 1.7 + slotShift;
        return <ByteTile key={b.hex} hex={b.hex} color={b.color} targetX={targetX} label={b.label} />;
      })}
    </group>
  );
};

export const InstructionScene: React.FC = () => {
  const subMode = useAppStore((s) => s.instState.subMode);
  return subMode === 'endian' ? <EndianView /> : <AddressingView />;
};
