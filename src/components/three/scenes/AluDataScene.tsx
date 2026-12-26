import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { RoundedBox, Text } from '@react-three/drei';
import * as THREE from 'three';
import { useAppStore } from '../../../store/useAppStore';
import {
  computeBoothMul,
  computeComplementOp,
  parseFloat32Input,
  toggleFloat32Bit,
} from '../../../utils/binaryMath';
import { SIGNAL_COLORS } from '../../../types/course';
import {
  HardwareBeacon,
  ICChip,
  LabelBadge,
  LedIndicator,
  PCBBoard,
  SignalPulse,
} from '../shared/HardwarePrimitives';

const ComplementView: React.FC = () => {
  const aluState = useAppStore((s) => s.aluState);
  const res = useMemo(
    () => computeComplementOp(aluState.opA, aluState.opB, aluState.operation),
    [aluState.opA, aluState.opB, aluState.operation],
  );

  return (
    <group>
      <PCBBoard size={[12.6, 0.24, 7.8]} position={[0, -0.12, 0]} />

      {/* Input Registers A & B */}
      <ICChip position={[-3.0, 0.22, -2.1]} size={[4.4, 0.36, 1.3]} accent={SIGNAL_COLORS.addr} label={`A = ${res.aDec}`} subLabel={res.aBin} metallicCap />
      <ICChip
        position={[3.0, 0.22, -2.1]}
        size={[4.4, 0.36, 1.3]}
        accent={SIGNAL_COLORS.data}
        label={res.operation === 'add' ? `B = ${res.bDec}` : `[-B]补 = ${-res.bDec}`}
        subLabel={res.bEffBin}
        metallicCap
      />

      {/* 8-Bit Precision Full Adder Bank */}
      <group position={[0, 0.26, 0.0]}>
        <LabelBadge position={[0, 1.35, -0.6]} text="8 位全加器进位链 (MSB ← LSB)" color={SIGNAL_COLORS.ctrl} compact />
        {Array.from({ length: 8 }).map((_, visualIdx) => {
          const bitIdx = 7 - visualIdx;
          const x = -3.85 + visualIdx * 1.1;
          const isSign = bitIdx === 7;
          const isNextSign = bitIdx === 6;
          const bitA = res.aBin[visualIdx];
          const bitB = res.bEffBin[visualIdx];
          const sumBit = res.sumBin[visualIdx];
          const carryOut = res.carryChain[bitIdx + 1];

          return (
            <group key={bitIdx} position={[x, 0, 0]}>
              <RoundedBox args={[0.9, 0.42, 1.12]} radius={0.05} smoothness={2} castShadow receiveShadow>
                <meshStandardMaterial
                  color={isSign ? '#272c38' : '#1e242e'}
                  metalness={0.35}
                  roughness={0.46}
                />
              </RoundedBox>
              {/* Front subtle indicator bar */}
              <mesh position={[0, 0.215, 0.46]}>
                <boxGeometry args={[0.7, 0.022, 0.08]} />
                <meshStandardMaterial
                  color={isSign && res.OF ? SIGNAL_COLORS.alert : sumBit === '1' ? SIGNAL_COLORS.data : '#475569'}
                  emissive={isSign && res.OF ? SIGNAL_COLORS.alert : sumBit === '1' ? SIGNAL_COLORS.data : '#000000'}
                  emissiveIntensity={isSign && res.OF ? 1.2 : sumBit === '1' ? 0.65 : 0}
                />
              </mesh>
              <Text position={[0, 0.32, 0.22]} rotation={[-0.32, 0, 0]} fontSize={0.15} color="#475569" anchorX="center" anchorY="middle">
                {`b${bitIdx}`}
              </Text>
              <Text position={[0, 0.24, 0.44]} rotation={[-0.24, 0, 0]} fontSize={0.18} color="#0f172a" anchorX="center" anchorY="middle">
                {`${bitA}+${bitB}`}
              </Text>
              <Text
                position={[0, 0.42, 0.02]}
                rotation={[-0.25, 0, 0]}
                fontSize={0.32}
                color={isSign && res.OF ? '#e11d48' : '#059669'}
                outlineWidth={0.024}
                outlineColor="#ffffff"
                anchorX="center"
                anchorY="middle"
              >
                {sumBit}
              </Text>
              {/* Satin Copper Carry Bridge Pipe */}
              {bitIdx < 7 && (
                <mesh position={[0.55, 0.06, 0]} rotation={[0, 0, Math.PI / 2]}>
                  <cylinderGeometry args={[0.036, 0.036, 0.28, 12]} />
                  <meshStandardMaterial
                    color={res.carryChain[bitIdx] ? '#d97706' : '#64748b'}
                    emissive={res.carryChain[bitIdx] ? '#d97706' : '#000000'}
                    emissiveIntensity={res.carryChain[bitIdx] ? 0.6 : 0}
                    metalness={0.85}
                    roughness={0.24}
                  />
                </mesh>
              )}
              <LedIndicator
                position={[-0.54, 0.14, 0]}
                active={carryOut === 1}
                color={(isSign || isNextSign) && res.OF ? SIGNAL_COLORS.alert : SIGNAL_COLORS.ctrl}
                radius={0.07}
              />
            </group>
          );
        })}

        <SignalPulse points={[[4.2, 0.16, 0.78], [-4.2, 0.16, 0.78]]} color={res.OF ? SIGNAL_COLORS.alert : SIGNAL_COLORS.ctrl} speed={0.55} count={2} tubeRadius={0.026} />
      </group>

      <SignalPulse points={[[-3.0, 0.2, -1.42], [-3.0, 0.22, -0.58]]} color={SIGNAL_COLORS.addr} speed={0.7} count={2} />
      <SignalPulse points={[[3.0, 0.2, -1.42], [3.0, 0.22, -0.58]]} color={SIGNAL_COLORS.data} speed={0.7} count={2} />

      {/* Result Plate */}
      <ICChip
        position={[-2.35, 0.22, 2.25]}
        size={[4.8, 0.38, 1.32]}
        accent={res.OF ? SIGNAL_COLORS.alert : SIGNAL_COLORS.data}
        highlighted={res.OF === 1}
        label={res.OF ? `溢出！真值 ${res.trueResult}` : `结果 = ${res.sumSigned}`}
        subLabel={`双符号 ${res.doubleSignSum.slice(0, 2)} · ${res.sumBin}`}
      />

      {/* Satin-Aluminum PSW Beacon Bar for OF / SF / ZF / CF */}
      <group position={[3.05, 0.1, 2.25]}>
        <RoundedBox args={[4.5, 0.24, 1.48]} position={[0, 0.08, 0]} radius={0.06} smoothness={3} castShadow receiveShadow>
          <meshStandardMaterial color="#d8dfe8" metalness={0.72} roughness={0.3} />
        </RoundedBox>
        <HardwareBeacon position={[-1.5, 0.2, -0.08]} active={res.OF === 1} color={SIGNAL_COLORS.alert} label="OF" subLabel="OVF" />
        <HardwareBeacon position={[-0.5, 0.2, -0.08]} active={res.SF === 1} color={SIGNAL_COLORS.ctrl} label="SF" subLabel="NEG" />
        <HardwareBeacon position={[0.5, 0.2, -0.08]} active={res.ZF === 1} color={SIGNAL_COLORS.data} label="ZF" subLabel="ZERO" />
        <HardwareBeacon position={[1.5, 0.2, -0.08]} active={res.CF === 1} color={SIGNAL_COLORS.addr} label="CF" subLabel="C/B" />
        <LabelBadge position={[0, 1.25, 0]} text="PSW 标志位" subText={`C7=${res.carryChain[7]} C8=${res.carryChain[8]}`} color={SIGNAL_COLORS.ctrl} compact pinHeight={0.32} />
      </group>

      <SignalPulse points={[[0, 0.26, 0.78], [-2.35, 0.22, 1.56]]} color={res.OF ? SIGNAL_COLORS.alert : SIGNAL_COLORS.data} speed={0.6} count={2} />
      <SignalPulse points={[[0, 0.26, 0.78], [3.05, 0.22, 1.56]]} color={SIGNAL_COLORS.ctrl} speed={0.6} count={2} />
    </group>
  );
};

interface BitKeycapProps {
  position: [number, number, number];
  bit: string;
  color: string;
  index: number;
  onToggle: (idx: number) => void;
}

/* Braun / Teenage Engineering inspired mechanical keycap pillar */
const BitKeycap: React.FC<BitKeycapProps> = ({ position, bit, color, index, onToggle }) => {
  const groupRef = useRef<THREE.Group>(null);
  const isOne = bit === '1';

  useFrame((_, delta) => {
    if (!groupRef.current) return;
    const targetY = isOne ? 0.48 : 0.14;
    groupRef.current.position.y = THREE.MathUtils.lerp(groupRef.current.position.y, targetY, Math.min(1, delta * 9));
  });

  return (
    <group position={position}>
      {/* Recessed dark anodized socket */}
      <mesh position={[0, 0.02, 0]}>
        <boxGeometry args={[0.33, 0.06, 0.84]} />
        <meshStandardMaterial color="#1e242d" metalness={0.5} roughness={0.45} />
      </mesh>
      <group
        ref={groupRef}
        onClick={(e) => {
          e.stopPropagation();
          onToggle(index);
        }}
        onPointerOver={() => (document.body.style.cursor = 'pointer')}
        onPointerOut={() => (document.body.style.cursor = 'auto')}
      >
        {/* Clean Off-White / Cool-Gray Mechanical Stem */}
        <RoundedBox args={[0.29, isOne ? 0.82 : 0.34, 0.74]} radius={0.04} smoothness={2} castShadow receiveShadow>
          <meshStandardMaterial
            color={isOne ? '#f8fafc' : '#cbd5e1'}
            metalness={0.12}
            roughness={0.34}
          />
        </RoundedBox>
        {/* Crisp Color-Coded Keycap Top Cap */}
        <RoundedBox args={[0.27, 0.1, 0.7]} position={[0, isOne ? 0.42 : 0.18, 0]} radius={0.025} smoothness={2}>
          <meshStandardMaterial
            color={isOne ? color : '#94a3b8'}
            metalness={0.18}
            roughness={0.3}
          />
        </RoundedBox>
        <Text
          position={[0, isOne ? 0.56 : 0.32, 0.16]}
          rotation={[-0.28, 0, 0]}
          fontSize={0.2}
          color={isOne ? color : '#0f172a'}
          outlineWidth={0.02}
          outlineColor="#ffffff"
          anchorX="center"
          anchorY="middle"
        >
          {bit}
        </Text>
      </group>
    </group>
  );
};

const Float754View: React.FC = () => {
  const aluState = useAppStore((s) => s.aluState);
  const updateAlu = useAppStore((s) => s.updateAlu);
  const parsed = useMemo(() => parseFloat32Input(aluState.floatInput), [aluState.floatInput]);

  const handleToggle = (idx: number) => {
    const nextBits = toggleFloat32Bit(parsed.bits, idx);
    updateAlu({ floatInput: nextBits });
  };

  const positions = useMemo(() => {
    const arr: [number, number, number][] = [];
    for (let i = 0; i < 32; i++) {
      const gap = i >= 9 ? 0.85 : i >= 1 ? 0.42 : 0;
      const x = -6.2 + i * 0.36 + gap;
      arr.push([x, 0.18, 0]);
    }
    return arr;
  }, []);

  return (
    <group>
      {/* Brushed Aluminum Instrument Console Chassis instead of green PCB */}
      <RoundedBox args={[15.0, 0.28, 6.8]} position={[0, -0.14, 0]} radius={0.1} smoothness={3} receiveShadow castShadow>
        <meshStandardMaterial color="#dde3ec" metalness={0.55} roughness={0.35} />
      </RoundedBox>

      {/* Recessed Section Rails */}
      <RoundedBox args={[0.56, 0.1, 1.32]} position={[-6.2, 0.04, 0]} radius={0.025} smoothness={2}>
        <meshStandardMaterial color={SIGNAL_COLORS.alert} roughness={0.38} />
      </RoundedBox>
      <RoundedBox args={[3.08, 0.1, 1.32]} position={[-4.16, 0.04, 0]} radius={0.025} smoothness={2}>
        <meshStandardMaterial color={SIGNAL_COLORS.addr} roughness={0.38} />
      </RoundedBox>
      <RoundedBox args={[8.56, 0.1, 1.32]} position={[2.22, 0.04, 0]} radius={0.025} smoothness={2}>
        <meshStandardMaterial color={SIGNAL_COLORS.data} roughness={0.38} />
      </RoundedBox>

      {parsed.bits.split('').map((b, i) => {
        const col = i === 0 ? SIGNAL_COLORS.alert : i <= 8 ? SIGNAL_COLORS.addr : SIGNAL_COLORS.data;
        return <BitKeycap key={i} position={positions[i]} bit={b} color={col} index={i} onToggle={handleToggle} />;
      })}

      <LabelBadge position={[-6.45, 2.28, 0]} text="S 符号" subText={parsed.signBit ? '负' : '正'} color={SIGNAL_COLORS.alert} compact pinHeight={0.85} />
      <LabelBadge
        position={[-4.16, 1.75, 0]}
        text="E 阶码 (8位)"
        subText={parsed.expTrue === null ? `raw=${parsed.expRaw}` : `${parsed.expRaw}-127=${parsed.expTrue}`}
        color={SIGNAL_COLORS.addr}
        compact
        pinHeight={0.42}
      />
      <LabelBadge position={[2.22, 1.75, 0]} text="M 尾数 (23位)" subText={`隐藏位 ${parsed.hiddenBit}.xxx`} color={SIGNAL_COLORS.data} compact pinHeight={0.42} />

      <ICChip
        position={[0, 0.18, 2.05]}
        size={[9.2, 0.32, 1.15]}
        accent={parsed.kind === 'normalized' ? SIGNAL_COLORS.cache : SIGNAL_COLORS.ctrl}
        label={`${parsed.kindLabel} · ${parsed.hex}`}
        subLabel={parsed.formulaText}
        showPins={false}
      />
      <Text position={[0, 0.22, 2.95]} rotation={[-0.3, 0, 0]} fontSize={0.24} color="#334155" anchorX="center" anchorY="middle">
        Click any 3D keycap to flip 0 / 1
      </Text>
    </group>
  );
};

const BoothView: React.FC = () => {
  const aluState = useAppStore((s) => s.aluState);
  const res = useMemo(() => computeBoothMul(aluState.boothA, aluState.boothB), [aluState.boothA, aluState.boothB]);
  const step = res.steps[Math.min(aluState.boothStep, res.steps.length - 1)];

  return (
    <group>
      <PCBBoard size={[11.8, 0.24, 6.8]} position={[0, -0.12, 0]} />
      <ICChip position={[-3.4, 0.24, -1.2]} size={[3.2, 0.4, 1.35]} accent={SIGNAL_COLORS.addr} code="ACC" label="部分积 ACC" subLabel={step.acc} metallicCap />
      <ICChip position={[0.5, 0.24, -1.2]} size={[2.6, 0.4, 1.35]} accent={SIGNAL_COLORS.data} code="MQ" label="乘数 MQ" subLabel={step.mq} metallicCap />
      <ICChip position={[3.4, 0.24, -1.2]} size={[1.45, 0.4, 1.35]} accent={SIGNAL_COLORS.ctrl} code="Q-1" label="附加位" subLabel={step.qMinus1} />

      <SignalPulse points={[[-4.4, 0.62, -1.2], [3.6, 0.62, -1.2]]} color={SIGNAL_COLORS.ctrl} speed={0.65} count={3} tubeRadius={0.03} />

      <ICChip position={[-2.6, 0.22, 1.45]} size={[3.8, 0.36, 1.3]} accent={SIGNAL_COLORS.cache} label={`[X]补 = ${res.aDec}`} subLabel={res.xBin} />
      <ICChip
        position={[2.4, 0.22, 1.45]}
        size={[4.5, 0.36, 1.3]}
        accent={SIGNAL_COLORS.data}
        label={`${step.label} · (${step.pair})`}
        subLabel={step.step === res.steps.length - 1 ? `积 = ${res.productDec}` : step.action.slice(0, 22)}
      />
    </group>
  );
};

export const AluDataScene: React.FC = () => {
  const mode = useAppStore((s) => s.aluState.mode);
  if (mode === 'float754') return <Float754View />;
  if (mode === 'booth') return <BoothView />;
  return <ComplementView />;
};
