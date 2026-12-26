import React, { useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Billboard, RoundedBox, Text } from '@react-three/drei';
import * as THREE from 'three';
import { useAppStore } from '../../../store/useAppStore';
import { InspectedComponent } from '../../../types/course';
import { LabelBadge, LedIndicator } from './HardwarePrimitives';
import { SelectionHalo } from './NetworkPrimitives';

export interface ConceptModelProps {
  position: [number, number, number];
  scale?: number;
  accent?: string;
  highlighted?: boolean;
  label?: string;
  subLabel?: string;
  code?: string;
  inspect?: InspectedComponent;
  onClick?: () => void;
  /** Optional numeric readout (used by SemaphoreGantry3D) */
  value?: number;
  /** Optional blocked/deadlock visual state (used by SemaphoreGantry3D) */
  blocked?: boolean;
}

/** Shared hover/select/lift controller for every bespoke concept model */
function useConceptInteract(inspect?: InspectedComponent, onClick?: () => void, highlighted = false) {
  const [hovered, setHovered] = useState(false);
  const liftRef = useRef<THREE.Group>(null);
  const inspectedId = useAppStore((s) => s.inspectedComponent?.id);
  const setInspected = useAppStore((s) => s.setInspectedComponent);
  const isSel = Boolean(inspect && inspectedId === inspect.id);
  const active = highlighted || hovered || isSel;
  const clickable = Boolean(inspect || onClick);

  useFrame((_, delta) => {
    if (!liftRef.current) return;
    const ty = hovered || isSel ? 0.055 : highlighted ? 0.025 : 0;
    liftRef.current.position.y = THREE.MathUtils.lerp(liftRef.current.position.y, ty, Math.min(1, delta * 9));
  });

  const bind = clickable
    ? {
        onClick: (e: { stopPropagation: () => void }) => {
          e.stopPropagation();
          if (inspect) setInspected(inspect);
          if (onClick) onClick();
        },
        onPointerOver: (e: { stopPropagation: () => void }) => {
          e.stopPropagation();
          setHovered(true);
          document.body.style.cursor = 'pointer';
        },
        onPointerOut: () => {
          setHovered(false);
          document.body.style.cursor = 'auto';
        },
      }
    : {};

  return { liftRef, active, hovered, isSel, bind };
}

const UprightTag: React.FC<{ position: [number, number, number]; text: string; color: string; size?: number }> = ({
  position,
  text,
  color,
  size = 0.16,
}) => (
  <Billboard position={position}>
    <Text
      fontSize={size}
      color={color}
      outlineWidth={0.022}
      outlineColor="#ffffff"
      anchorX="center"
      anchorY="middle"
    >
      {text}
    </Text>
  </Billboard>
);

/* -------------------------------------------------------------------------- */
/* 1. KMP String Pattern Optical Scanner                                       */
/* -------------------------------------------------------------------------- */
export const KmpScanner3D: React.FC<ConceptModelProps> = ({
  position,
  scale = 1,
  accent = '#059669',
  highlighted = false,
  label,
  subLabel,
  code = 'KMP',
  inspect,
  onClick,
}) => {
  const { liftRef, active, hovered, isSel, bind } = useConceptInteract(inspect, onClick, highlighted);
  const headRef = useRef<THREE.Group>(null);
  const isPlaying = useAppStore((s) => s.isPlaying);

  useFrame((state) => {
    if (!headRef.current || !isPlaying) return;
    headRef.current.position.x = Math.sin(state.clock.elapsedTime * 1.45) * 0.56;
  });

  const chars = ['A', 'B', 'A', 'A', 'B', 'C'];

  return (
    <group position={position} scale={scale} {...bind}>
      <SelectionHalo radius={1.08} color={accent} active={hovered || isSel} y={0.02} />
      <group ref={liftRef}>
        {/* Brushed aluminum optical rail bed */}
        <RoundedBox args={[1.72, 0.14, 0.88]} position={[0, 0.07, 0]} radius={0.04} smoothness={2} castShadow receiveShadow>
          <meshStandardMaterial color="#dce3ec" metalness={0.62} roughness={0.3} />
        </RoundedBox>
        {/* Dual chrome guide rails */}
        {[-0.36, 0.36].map((rz, i) => (
          <mesh key={i} position={[0, 0.18, rz]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.026, 0.026, 1.56, 10]} />
            <meshStandardMaterial color="#e2e8f0" metalness={0.92} roughness={0.18} />
          </mesh>
        ))}
        {/* 6 Character Tiles along Tape */}
        {chars.map((ch, i) => (
          <group key={i} position={[-0.6 + i * 0.24, 0.18, 0]}>
            <RoundedBox args={[0.2, 0.12, 0.42]} radius={0.02} smoothness={1} castShadow>
              <meshStandardMaterial color={i === 2 || i === 3 ? '#d1fae5' : '#f8fafc'} roughness={0.35} />
            </RoundedBox>
            <Text position={[0, 0.04, 0.22]} fontSize={0.095} color="#0f172a" anchorX="center" anchorY="middle">
              {ch}
            </Text>
          </group>
        ))}
        {/* Moving Optical Laser Read Head */}
        <group ref={headRef} position={[0, 0.36, 0]}>
          <RoundedBox args={[0.36, 0.16, 0.72]} radius={0.03} smoothness={2} castShadow>
            <meshPhysicalMaterial color={accent} transparent opacity={active ? 0.65 : 0.45} roughness={0.12} metalness={0.1} />
          </RoundedBox>
          <mesh position={[0, -0.1, 0]}>
            <boxGeometry args={[0.03, 0.18, 0.56]} />
            <meshStandardMaterial color={accent} emissive={accent} emissiveIntensity={active ? 1.8 : 0.8} />
          </mesh>
        </group>
        {code && <UprightTag position={[0, 0.72, 0]} text={code} color={active ? accent : '#0f172a'} size={0.17} />}
        {label && <LabelBadge position={[0, 1.32, 0]} text={label} subText={subLabel} color={accent} pinHeight={0.38} />}
      </group>
    </group>
  );
};

/* -------------------------------------------------------------------------- */
/* 2. Hash Table Vault (Staggered Drawers & Bucket Probe)                      */
/* -------------------------------------------------------------------------- */
export const HashVault3D: React.FC<ConceptModelProps> = ({
  position,
  scale = 1,
  accent = '#059669',
  highlighted = false,
  label,
  subLabel,
  code = 'HASH',
  inspect,
  onClick,
}) => {
  const { liftRef, active, hovered, isSel, bind } = useConceptInteract(inspect, onClick, highlighted);
  const drawerRef = useRef<THREE.Group>(null);
  const isPlaying = useAppStore((s) => s.isPlaying);

  useFrame((state) => {
    if (!drawerRef.current || !isPlaying) return;
    drawerRef.current.position.z = 0.08 + Math.max(0, Math.sin(state.clock.elapsedTime * 1.9)) * 0.18;
  });

  return (
    <group position={position} scale={scale} {...bind}>
      <SelectionHalo radius={0.98} color={accent} active={hovered || isSel} y={0.02} />
      <group ref={liftRef}>
        {/* Anodized aluminum cabinet chassis */}
        <RoundedBox args={[1.22, 0.92, 0.88]} position={[0, 0.46, 0]} radius={0.06} smoothness={2} castShadow receiveShadow>
          <meshStandardMaterial color="#1f2937" metalness={0.58} roughness={0.34} />
        </RoundedBox>
        {/* Top brushed plate + key-drop slot */}
        <mesh position={[0, 0.926, 0]}>
          <boxGeometry args={[1.08, 0.02, 0.74]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.82} roughness={0.25} />
        </mesh>
        <mesh position={[0, 0.94, 0]}>
          <boxGeometry args={[0.56, 0.016, 0.09]} />
          <meshStandardMaterial color={accent} emissive={active ? accent : '#000000'} emissiveIntensity={active ? 1.1 : 0.25} />
        </mesh>
        {/* 3 Bucket Drawers (middle drawer smoothly probes out!) */}
        {[0.2, 0.48, 0.76].map((dy, i) => {
          const isMid = i === 1;
          const content = (
            <group>
              <RoundedBox args={[0.98, 0.2, 0.08]} position={[0, dy, 0.44]} radius={0.025} smoothness={2} castShadow>
                <meshStandardMaterial color={isMid && active ? '#ecfdf5' : '#e2e8f0'} metalness={0.55} roughness={0.28} />
              </RoundedBox>
              <mesh position={[0, dy, 0.495]}>
                <boxGeometry args={[0.28, 0.04, 0.03]} />
                <meshStandardMaterial color={isMid ? accent : '#64748b'} emissive={isMid && active ? accent : '#000000'} emissiveIntensity={0.8} />
              </mesh>
              <LedIndicator position={[0.38, dy, 0.49]} active={isMid || active} color={isMid ? accent : '#10b981'} radius={0.025} />
            </group>
          );
          return isMid ? (
            <group key={i} ref={drawerRef}>
              {content}
            </group>
          ) : (
            <group key={i}>{content}</group>
          );
        })}
        {code && <UprightTag position={[0, 1.18, 0]} text={code} color={active ? accent : '#0f172a'} size={0.17} />}
        {label && <LabelBadge position={[0, 1.72, 0]} text={label} subText={subLabel} color={accent} pinHeight={0.36} />}
      </group>
    </group>
  );
};

/* -------------------------------------------------------------------------- */
/* 3. B+ Tree High-Fanout Tower with Signature Gold Leaf Linked-List Rail      */
/* -------------------------------------------------------------------------- */
export const BPlusTreeTower3D: React.FC<ConceptModelProps> = ({
  position,
  scale = 1,
  accent = '#059669',
  highlighted = false,
  label,
  subLabel,
  code = 'B+TREE',
  inspect,
  onClick,
}) => {
  const { liftRef, active, hovered, isSel, bind } = useConceptInteract(inspect, onClick, highlighted);

  return (
    <group position={position} scale={scale} {...bind}>
      <SelectionHalo radius={1.15} color={accent} active={hovered || isSel} y={0.02} />
      <group ref={liftRef}>
        {/* Ground plinth */}
        <RoundedBox args={[1.68, 0.1, 0.92]} position={[0, 0.05, 0]} radius={0.03} smoothness={2} receiveShadow castShadow>
          <meshStandardMaterial color="#d5dde6" metalness={0.65} roughness={0.3} />
        </RoundedBox>

        {/* Bottom 4 Leaf Data Blocks */}
        {[-0.6, -0.2, 0.2, 0.6].map((lx, i) => (
          <RoundedBox key={`lf-${i}`} args={[0.3, 0.26, 0.42]} position={[lx, 0.24, 0]} radius={0.03} smoothness={2} castShadow>
            <meshStandardMaterial color={active ? '#d1fae5' : '#f8fafc'} metalness={0.35} roughness={0.3} />
          </RoundedBox>
        ))}

        {/* Signature Champagne-Gold Leaf Linked-List Bar */}
        <mesh position={[0, 0.24, 0.24]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.026, 0.026, 1.32, 10]} />
          <meshStandardMaterial color="#d4af37" metalness={0.92} roughness={0.2} emissive={active ? '#d97706' : '#000000'} emissiveIntensity={active ? 0.55 : 0.12} />
        </mesh>

        {/* Mid-tier 2 Internal Index Blocks */}
        {[-0.38, 0.38].map((mx, i) => (
          <RoundedBox key={`mid-${i}`} args={[0.52, 0.22, 0.36]} position={[mx, 0.66, 0]} radius={0.03} smoothness={2} castShadow>
            <meshStandardMaterial color={active ? '#a7f3d0' : '#cbd5e1'} metalness={0.5} roughness={0.28} />
          </RoundedBox>
        ))}

        {/* Chrome Fanout Branch Struts */}
        {[
          [-0.38, 0.6, -0.6, 0.32],
          [-0.38, 0.6, -0.2, 0.32],
          [0.38, 0.6, 0.2, 0.32],
          [0.38, 0.6, 0.6, 0.32],
          [0, 1.0, -0.38, 0.72],
          [0, 1.0, 0.38, 0.72],
        ].map(([x1, y1, x2, y2], i) => {
          const mx = (x1 + x2) / 2;
          const my = (y1 + y2) / 2;
          const len = Math.hypot(x2 - x1, y2 - y1);
          const ang = Math.atan2(x2 - x1, y2 - y1);
          return (
            <mesh key={`st-${i}`} position={[mx, my, 0]} rotation={[0, 0, -ang]}>
              <cylinderGeometry args={[0.02, 0.02, len, 8]} />
              <meshStandardMaterial color="#64748b" metalness={0.85} roughness={0.25} />
            </mesh>
          );
        })}

        {/* Top Root Index Node */}
        <RoundedBox args={[0.68, 0.24, 0.42]} position={[0, 1.06, 0]} radius={0.04} smoothness={2} castShadow>
          <meshStandardMaterial color={accent} emissive={active ? accent : '#000000'} emissiveIntensity={active ? 0.65 : 0.12} roughness={0.25} />
        </RoundedBox>

        {code && <UprightTag position={[0, 1.4, 0]} text={code} color={active ? accent : '#0f172a'} size={0.17} />}
        {label && <LabelBadge position={[0, 1.9, 0]} text={label} subText={subLabel} color={accent} pinHeight={0.34} />}
      </group>
    </group>
  );
};

/* -------------------------------------------------------------------------- */
/* 4. Graph Constellation (Astrolabe Disc + Floating Vertex Spheres)           */
/* -------------------------------------------------------------------------- */
export const GraphConstellation3D: React.FC<ConceptModelProps> = ({
  position,
  scale = 1,
  accent = '#0891b2',
  highlighted = false,
  label,
  subLabel,
  code = 'GRAPH',
  inspect,
  onClick,
}) => {
  const { liftRef, active, hovered, isSel, bind } = useConceptInteract(inspect, onClick, highlighted);
  const orbRef = useRef<THREE.Group>(null);
  const isPlaying = useAppStore((s) => s.isPlaying);

  useFrame((_, delta) => {
    if (!orbRef.current || !isPlaying) return;
    orbRef.current.rotation.y += delta * 0.42;
  });

  const nodes: [number, number, number][] = [
    [-0.46, 0.56, 0.26],
    [0.02, 0.94, -0.14],
    [0.48, 0.66, 0.22],
    [-0.24, 0.42, -0.42],
    [0.36, 0.46, -0.34],
  ];
  const edges: [number, number][] = [[0, 1], [1, 2], [0, 3], [3, 4], [1, 4], [2, 4]];

  return (
    <group position={position} scale={scale} {...bind}>
      <SelectionHalo radius={1.0} color={accent} active={hovered || isSel} y={0.02} />
      <group ref={liftRef}>
        {/* Circular anodized astrolabe disc */}
        <mesh position={[0, 0.08, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.72, 0.78, 0.16, 32]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.78} roughness={0.26} />
        </mesh>
        <mesh position={[0, 0.165, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.52, 0.62, 32]} />
          <meshStandardMaterial color={accent} emissive={active ? accent : '#000000'} emissiveIntensity={active ? 0.9 : 0.2} />
        </mesh>

        {/* Slowly rotating suspended graph network */}
        <group ref={orbRef}>
          {edges.map(([a, b], i) => {
            const va = new THREE.Vector3(...nodes[a]);
            const vb = new THREE.Vector3(...nodes[b]);
            const mid = va.clone().lerp(vb, 0.5);
            const len = va.distanceTo(vb);
            const dir = vb.clone().sub(va).normalize();
            const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
            const hi = active && i < 2;
            return (
              <mesh key={`ge-${i}`} position={mid} quaternion={q}>
                <cylinderGeometry args={[hi ? 0.024 : 0.015, hi ? 0.024 : 0.015, len, 8]} />
                <meshStandardMaterial color={hi ? accent : '#64748b'} emissive={hi ? accent : '#000000'} emissiveIntensity={hi ? 1.1 : 0} />
              </mesh>
            );
          })}
          {nodes.map((np, i) => (
            <mesh key={`gn-${i}`} position={np} castShadow>
              <sphereGeometry args={[i === 1 ? 0.15 : 0.11, 18, 18]} />
              <meshStandardMaterial
                color={i === 1 ? accent : '#f8fafc'}
                metalness={0.55}
                roughness={0.2}
                emissive={i === 1 && active ? accent : '#000000'}
                emissiveIntensity={0.85}
              />
            </mesh>
          ))}
        </group>

        {code && <UprightTag position={[0, 1.3, 0]} text={code} color={active ? accent : '#0f172a'} size={0.17} />}
        {label && <LabelBadge position={[0, 1.82, 0]} text={label} subText={subLabel} color={accent} pinHeight={0.34} />}
      </group>
    </group>
  );
};

/* -------------------------------------------------------------------------- */
/* 5. Heap Top-K Pyramid & Sorting Pillars                                     */
/* -------------------------------------------------------------------------- */
export const HeapPyramid3D: React.FC<ConceptModelProps> = ({
  position,
  scale = 1,
  accent = '#10b981',
  highlighted = false,
  label,
  subLabel,
  code = 'HEAP',
  inspect,
  onClick,
}) => {
  const { liftRef, active, hovered, isSel, bind } = useConceptInteract(inspect, onClick, highlighted);
  const crownRef = useRef<THREE.Mesh>(null);
  const isPlaying = useAppStore((s) => s.isPlaying);

  useFrame((state) => {
    if (!crownRef.current || !isPlaying) return;
    crownRef.current.position.y = 1.05 + Math.sin(state.clock.elapsedTime * 2.6) * 0.05;
    crownRef.current.rotation.y += 0.015;
  });

  const bars = [
    { x: -0.52, h: 0.38 },
    { x: -0.26, h: 0.62 },
    { x: 0, h: 0.84 },
    { x: 0.26, h: 0.56 },
    { x: 0.52, h: 0.42 },
  ];

  return (
    <group position={position} scale={scale} {...bind}>
      <SelectionHalo radius={0.98} color={accent} active={hovered || isSel} y={0.02} />
      <group ref={liftRef}>
        <RoundedBox args={[1.48, 0.12, 0.86]} position={[0, 0.06, 0]} radius={0.04} smoothness={2} receiveShadow castShadow>
          <meshStandardMaterial color="#d5dde6" metalness={0.68} roughness={0.3} />
        </RoundedBox>
        {bars.map((b, i) => (
          <group key={i} position={[b.x, 0.12 + b.h / 2, 0]}>
            <RoundedBox args={[0.2, b.h, 0.46]} radius={0.03} smoothness={2} castShadow>
              <meshStandardMaterial color={i === 2 ? '#ecfdf5' : '#e2e8f0'} metalness={0.45} roughness={0.28} />
            </RoundedBox>
            <mesh position={[0, b.h / 2 + 0.015, 0]}>
              <boxGeometry args={[0.19, 0.035, 0.44]} />
              <meshStandardMaterial color={i === 2 ? accent : '#64748b'} emissive={i === 2 && active ? accent : '#000000'} emissiveIntensity={0.85} />
            </mesh>
          </group>
        ))}
        {/* Floating emerald Top-K octahedron crown */}
        <mesh ref={crownRef} position={[0, 1.05, 0]} castShadow>
          <octahedronGeometry args={[0.17, 0]} />
          <meshStandardMaterial color={accent} emissive={accent} emissiveIntensity={active ? 1.0 : 0.35} metalness={0.35} roughness={0.18} />
        </mesh>

        {code && <UprightTag position={[0, 1.42, 0]} text={code} color={active ? accent : '#0f172a'} size={0.17} />}
        {label && <LabelBadge position={[0, 1.92, 0]} text={label} subText={subLabel} color={accent} pinHeight={0.34} />}
      </group>
    </group>
  );
};

/* -------------------------------------------------------------------------- */
/* 6. PCB Scheduler Tower (Process Cards + Spinning CPU Scheduling Wheel)      */
/* -------------------------------------------------------------------------- */
export const PcbSchedulerTower3D: React.FC<ConceptModelProps> = ({
  position,
  scale = 1,
  accent = '#7c3aed',
  highlighted = false,
  label,
  subLabel,
  code = 'PCB',
  inspect,
  onClick,
}) => {
  const { liftRef, active, hovered, isSel, bind } = useConceptInteract(inspect, onClick, highlighted);
  const wheelRef = useRef<THREE.Group>(null);
  const isPlaying = useAppStore((s) => s.isPlaying);

  useFrame((_, delta) => {
    if (!wheelRef.current || !isPlaying) return;
    wheelRef.current.rotation.z -= delta * (active ? 1.5 : 0.7);
  });

  const cardColors = ['#2563eb', '#059669', '#d97706'];

  return (
    <group position={position} scale={scale} {...bind}>
      <SelectionHalo radius={1.0} color={accent} active={hovered || isSel} y={0.02} />
      <group ref={liftRef}>
        {/* Frosted glass card rack base */}
        <RoundedBox args={[1.28, 0.14, 0.92]} position={[0, 0.07, 0]} radius={0.04} smoothness={2} receiveShadow castShadow>
          <meshStandardMaterial color="#cbd5e1" metalness={0.76} roughness={0.28} />
        </RoundedBox>
        {/* 3 Vertical PCB Process Control Block Cards */}
        {[-0.24, 0, 0.24].map((cz, i) => (
          <group key={i} position={[0, 0.48 + (i === 2 ? 0.08 : 0), cz]}>
            <RoundedBox args={[0.92, 0.68, 0.08]} radius={0.025} smoothness={2} castShadow>
              <meshStandardMaterial color="#ffffff" roughness={0.28} metalness={0.18} />
            </RoundedBox>
            <mesh position={[0, 0.3, 0.005]}>
              <boxGeometry args={[0.84, 0.11, 0.086]} />
              <meshStandardMaterial color={cardColors[i]} emissive={i === 2 && active ? cardColors[i] : '#000000'} emissiveIntensity={0.65} />
            </mesh>
          </group>
        ))}
        {/* Top Spinning Scheduler Rotor Wheel */}
        <group ref={wheelRef} position={[0, 1.04, 0.26]}>
          <mesh>
            <torusGeometry args={[0.24, 0.045, 10, 24]} />
            <meshStandardMaterial color={accent} metalness={0.68} roughness={0.24} emissive={active ? accent : '#000000'} emissiveIntensity={0.65} />
          </mesh>
          {[0, 1, 2].map((s) => (
            <mesh key={s} rotation={[0, 0, (s * Math.PI) / 3]}>
              <boxGeometry args={[0.46, 0.045, 0.05]} />
              <meshStandardMaterial color="#e2e8f0" metalness={0.85} roughness={0.22} />
            </mesh>
          ))}
        </group>

        {code && <UprightTag position={[0, 1.44, 0]} text={code} color={active ? accent : '#0f172a'} size={0.17} />}
        {label && <LabelBadge position={[0, 1.92, 0]} text={label} subText={subLabel} color={accent} pinHeight={0.34} />}
      </group>
    </group>
  );
};

/* -------------------------------------------------------------------------- */
/* 7. Virtual Memory Page Mapping Matrix (VA <-> PA + Clock Hand)              */
/* -------------------------------------------------------------------------- */
export const VirtualMemMatrix3D: React.FC<ConceptModelProps> = ({
  position,
  scale = 1,
  accent = '#7c3aed',
  highlighted = false,
  label,
  subLabel,
  code = 'VMEM',
  inspect,
  onClick,
}) => {
  const { liftRef, active, hovered, isSel, bind } = useConceptInteract(inspect, onClick, highlighted);
  const handRef = useRef<THREE.Mesh>(null);
  const isPlaying = useAppStore((s) => s.isPlaying);

  useFrame((_, delta) => {
    if (!handRef.current || !isPlaying) return;
    handRef.current.rotation.y -= delta * 1.1;
  });

  return (
    <group position={position} scale={scale} {...bind}>
      <SelectionHalo radius={1.04} color={accent} active={hovered || isSel} y={0.02} />
      <group ref={liftRef}>
        <RoundedBox args={[1.48, 0.12, 0.88]} position={[0, 0.06, 0]} radius={0.04} smoothness={2} receiveShadow castShadow>
          <meshStandardMaterial color="#cbd5e1" metalness={0.72} roughness={0.3} />
        </RoundedBox>
        {/* Left Virtual Page Stack (translucent violet glass) */}
        {[0.24, 0.46, 0.68].map((y, i) => (
          <RoundedBox key={`vp-${i}`} args={[0.42, 0.14, 0.56]} position={[-0.42, y, 0]} radius={0.025} smoothness={2} castShadow>
            <meshPhysicalMaterial color={accent} transparent opacity={0.72 - i * 0.08} roughness={0.18} />
          </RoundedBox>
        ))}
        {/* Right Physical Frame Stack (brushed silver aluminum) */}
        {[0.24, 0.46, 0.68].map((y, i) => (
          <RoundedBox key={`pf-${i}`} args={[0.42, 0.14, 0.56]} position={[0.42, y, 0]} radius={0.025} smoothness={2} castShadow>
            <meshStandardMaterial color={i === 1 && active ? '#eef2ff' : '#dce3ec'} metalness={0.72} roughness={0.26} />
          </RoundedBox>
        ))}
        {/* Gold Translation Beams */}
        <mesh position={[0, 0.46, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.022, 0.022, 0.52, 8]} />
          <meshStandardMaterial color="#d4af37" metalness={0.9} roughness={0.2} emissive={active ? '#f59e0b' : '#000000'} emissiveIntensity={0.65} />
        </mesh>
        {/* Rotating Clock Replacement Hand above center */}
        <mesh position={[0, 0.96, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.24, 0.3, 28]} />
          <meshStandardMaterial color="#d97706" side={THREE.DoubleSide} />
        </mesh>
        <mesh ref={handRef} position={[0, 0.98, 0]}>
          <boxGeometry args={[0.04, 0.04, 0.28]} />
          <meshStandardMaterial color="#d97706" emissive="#f59e0b" emissiveIntensity={0.85} />
        </mesh>

        {code && <UprightTag position={[0, 1.32, 0]} text={code} color={active ? accent : '#0f172a'} size={0.17} />}
        {label && <LabelBadge position={[0, 1.82, 0]} text={label} subText={subLabel} color={accent} pinHeight={0.34} />}
      </group>
    </group>
  );
};

/* -------------------------------------------------------------------------- */
/* 8. Semaphore Traffic Light & Mechanical Boom Barrier Gate                   */
/* -------------------------------------------------------------------------- */
export const SemaphoreGantry3D: React.FC<ConceptModelProps> = ({
  position,
  scale = 1,
  accent = '#d97706',
  highlighted = false,
  label,
  subLabel,
  code = 'PV',
  value,
  blocked = false,
  inspect,
  onClick,
}) => {
  const { liftRef, active, hovered, isSel, bind } = useConceptInteract(inspect, onClick, highlighted);
  const armRef = useRef<THREE.Group>(null);
  const isClosed = blocked || (value !== undefined && value < 0);
  const sigColor = isClosed ? '#e11d48' : value === 0 ? '#d97706' : '#10b981';

  useFrame((_, delta) => {
    if (!armRef.current) return;
    const targetRot = isClosed ? 0 : Math.PI * 0.42;
    armRef.current.rotation.z = THREE.MathUtils.lerp(armRef.current.rotation.z, targetRot, Math.min(1, delta * 7));
  });

  return (
    <group position={position} scale={scale} {...bind}>
      <SelectionHalo radius={0.96} color={sigColor} active={hovered || isSel} y={0.02} />
      <group ref={liftRef}>
        {/* Heavy base footing */}
        <RoundedBox args={[0.92, 0.14, 0.78]} position={[-0.1, 0.07, 0]} radius={0.04} smoothness={2} castShadow receiveShadow>
          <meshStandardMaterial color="#cbd5e1" metalness={0.75} roughness={0.3} />
        </RoundedBox>
        {/* Signal light pylon */}
        <RoundedBox args={[0.34, 1.06, 0.34]} position={[-0.28, 0.64, 0]} radius={0.05} smoothness={2} castShadow>
          <meshStandardMaterial color="#1f2937" metalness={0.55} roughness={0.36} />
        </RoundedBox>
        {/* Red / Amber / Green optical signal lamps */}
        {[
          { y: 0.96, c: '#e11d48', on: isClosed },
          { y: 0.72, c: '#f59e0b', on: !isClosed && value === 0 },
          { y: 0.48, c: '#10b981', on: !isClosed && (value === undefined || value > 0) },
        ].map((lamp, i) => (
          <mesh key={i} position={[-0.28, lamp.y, 0.18]}>
            <sphereGeometry args={[0.085, 16, 16]} />
            <meshStandardMaterial
              color={lamp.on ? lamp.c : '#334155'}
              emissive={lamp.on ? lamp.c : '#000000'}
              emissiveIntensity={lamp.on ? 1.55 : 0}
              roughness={0.2}
            />
          </mesh>
        ))}
        {/* Mechanical Boom Barrier Arm */}
        <group ref={armRef} position={[-0.08, 0.56, 0]}>
          <mesh position={[0.46, 0, 0]} castShadow>
            <boxGeometry args={[0.92, 0.09, 0.09]} />
            <meshStandardMaterial color={isClosed ? '#e11d48' : '#f8fafc'} roughness={0.32} />
          </mesh>
          <mesh position={[0.72, 0, 0.048]}>
            <boxGeometry args={[0.24, 0.092, 0.015]} />
            <meshStandardMaterial color={sigColor} emissive={sigColor} emissiveIntensity={active ? 0.9 : 0.25} />
          </mesh>
        </group>

        <UprightTag
          position={[0.05, 1.38, 0]}
          text={value !== undefined ? `${code}=${value}` : code}
          color={sigColor}
          size={0.18}
        />
        {label && <LabelBadge position={[0, 1.88, 0]} text={label} subText={subLabel} color={sigColor} pinHeight={0.34} />}
      </group>
    </group>
  );
};

/* -------------------------------------------------------------------------- */
/* 9. UNIX i-node Octagonal Index Vault                                        */
/* -------------------------------------------------------------------------- */
export const InodeVault3D: React.FC<ConceptModelProps> = ({
  position,
  scale = 1,
  accent = '#059669',
  highlighted = false,
  label,
  subLabel,
  code = 'i-node',
  inspect,
  onClick,
}) => {
  const { liftRef, active, hovered, isSel, bind } = useConceptInteract(inspect, onClick, highlighted);

  return (
    <group position={position} scale={scale} {...bind}>
      <SelectionHalo radius={0.96} color={accent} active={hovered || isSel} y={0.02} />
      <group ref={liftRef}>
        {/* Octagonal stepped steel housing */}
        <mesh position={[0, 0.14, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.64, 0.72, 0.28, 8]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.78} roughness={0.26} />
        </mesh>
        <mesh position={[0, 0.56, 0]} castShadow>
          <cylinderGeometry args={[0.42, 0.48, 0.58, 8]} />
          <meshStandardMaterial color="#1f2937" metalness={0.62} roughness={0.32} />
        </mesh>
        {/* Glowing sapphire index core */}
        <mesh position={[0, 0.94, 0]}>
          <cylinderGeometry args={[0.24, 0.28, 0.24, 8]} />
          <meshStandardMaterial color={accent} emissive={accent} emissiveIntensity={active ? 1.15 : 0.4} roughness={0.18} />
        </mesh>
        {/* 4 Brass radial indirect pointer pins */}
        {[0, 1, 2, 3].map((k) => {
          const ang = (k * Math.PI) / 2 + Math.PI / 4;
          return (
            <mesh key={k} position={[Math.cos(ang) * 0.54, 0.52, Math.sin(ang) * 0.54]} rotation={[0, -ang, Math.PI / 2]}>
              <cylinderGeometry args={[0.045, 0.045, 0.34, 10]} />
              <meshStandardMaterial color="#c8a24a" metalness={0.92} roughness={0.22} />
            </mesh>
          );
        })}

        {code && <UprightTag position={[0, 1.32, 0]} text={code} color={active ? accent : '#0f172a'} size={0.17} />}
        {label && <LabelBadge position={[0, 1.82, 0]} text={label} subText={subLabel} color={accent} pinHeight={0.34} />}
      </group>
    </group>
  );
};

/* -------------------------------------------------------------------------- */
/* 10. Banker's Safety Algorithm Safe Vault Door                               */
/* -------------------------------------------------------------------------- */
export const BankerSafeVault3D: React.FC<ConceptModelProps> = ({
  position,
  scale = 1,
  accent = '#d97706',
  highlighted = false,
  label,
  subLabel,
  code = 'BANKER',
  inspect,
  onClick,
}) => {
  const { liftRef, active, hovered, isSel, bind } = useConceptInteract(inspect, onClick, highlighted);
  const wheelRef = useRef<THREE.Group>(null);
  const isPlaying = useAppStore((s) => s.isPlaying);

  useFrame((_, delta) => {
    if (!wheelRef.current || !isPlaying) return;
    wheelRef.current.rotation.z += delta * 0.55;
  });

  return (
    <group position={position} scale={scale} {...bind}>
      <SelectionHalo radius={0.98} color={accent} active={hovered || isSel} y={0.02} />
      <group ref={liftRef}>
        <RoundedBox args={[1.18, 1.04, 0.86]} position={[0, 0.52, 0]} radius={0.08} smoothness={3} castShadow receiveShadow>
          <meshStandardMaterial color="#334155" metalness={0.78} roughness={0.26} />
        </RoundedBox>
        {/* Brushed steel vault bezel ring */}
        <mesh position={[0, 0.54, 0.44]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.38, 0.4, 0.08, 28]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.9} roughness={0.2} />
        </mesh>
        {/* Spinning 4-spoke safe wheel */}
        <group ref={wheelRef} position={[0, 0.54, 0.51]}>
          <mesh>
            <torusGeometry args={[0.24, 0.032, 10, 24]} />
            <meshStandardMaterial color={accent} metalness={0.88} roughness={0.22} />
          </mesh>
          {[0, 1].map((s) => (
            <mesh key={s} rotation={[0, 0, (s * Math.PI) / 2]}>
              <boxGeometry args={[0.46, 0.04, 0.04]} />
              <meshStandardMaterial color="#f8fafc" metalness={0.9} roughness={0.2} />
            </mesh>
          ))}
        </group>
        {/* Top A/B/C Resource Vector LEDs */}
        {['#2563eb', '#059669', '#d97706'].map((c, i) => (
          <LedIndicator key={i} position={[-0.24 + i * 0.24, 1.08, 0.2]} active color={c} radius={0.055} />
        ))}

        {code && <UprightTag position={[0, 1.36, 0]} text={code} color={active ? accent : '#0f172a'} size={0.17} />}
        {label && <LabelBadge position={[0, 1.86, 0]} text={label} subText={subLabel} color={accent} pinHeight={0.34} />}
      </group>
    </group>
  );
};

/* -------------------------------------------------------------------------- */
/* 11. Double-Buffer Dual-Track Conveyor                                       */
/* -------------------------------------------------------------------------- */
export const BufferConveyor3D: React.FC<ConceptModelProps> = ({
  position,
  scale = 1,
  accent = '#d97706',
  highlighted = false,
  label,
  subLabel,
  code = 'BUF',
  inspect,
  onClick,
}) => {
  const { liftRef, active, hovered, isSel, bind } = useConceptInteract(inspect, onClick, highlighted);
  const b1 = useRef<THREE.Mesh>(null);
  const b2 = useRef<THREE.Mesh>(null);
  const isPlaying = useAppStore((s) => s.isPlaying);

  useFrame((state) => {
    if (!isPlaying) return;
    const t = state.clock.elapsedTime * 1.8;
    if (b1.current) b1.current.position.x = Math.sin(t) * 0.5;
    if (b2.current) b2.current.position.x = -Math.sin(t) * 0.5;
  });

  return (
    <group position={position} scale={scale} {...bind}>
      <SelectionHalo radius={1.06} color={accent} active={hovered || isSel} y={0.02} />
      <group ref={liftRef}>
        <RoundedBox args={[1.64, 0.14, 0.96]} position={[0, 0.07, 0]} radius={0.04} smoothness={2} castShadow receiveShadow>
          <meshStandardMaterial color="#cbd5e1" metalness={0.72} roughness={0.3} />
        </RoundedBox>
        {/* Dual conveyor rails */}
        {[-0.24, 0.24].map((z, i) => (
          <mesh key={i} position={[0, 0.17, z]}>
            <boxGeometry args={[1.42, 0.06, 0.24]} />
            <meshStandardMaterial color="#1e293b" metalness={0.5} roughness={0.45} />
          </mesh>
        ))}
        {/* Counter-phase shuttling data buffer blocks */}
        <mesh ref={b1} position={[0, 0.3, -0.24]} castShadow>
          <boxGeometry args={[0.32, 0.2, 0.22]} />
          <meshStandardMaterial color="#2563eb" emissive="#2563eb" emissiveIntensity={active ? 0.65 : 0.2} />
        </mesh>
        <mesh ref={b2} position={[0, 0.3, 0.24]} castShadow>
          <boxGeometry args={[0.32, 0.2, 0.22]} />
          <meshStandardMaterial color={accent} emissive={accent} emissiveIntensity={active ? 0.65 : 0.2} />
        </mesh>
        {/* Center arch gantry */}
        <mesh position={[0, 0.58, 0]}>
          <boxGeometry args={[0.2, 0.08, 0.88]} />
          <meshStandardMaterial color="#f8fafc" metalness={0.6} roughness={0.28} />
        </mesh>
        {[-0.4, 0.4].map((z, i) => (
          <mesh key={i} position={[0, 0.36, z]}>
            <boxGeometry args={[0.16, 0.48, 0.08]} />
            <meshStandardMaterial color="#94a3b8" metalness={0.82} roughness={0.26} />
          </mesh>
        ))}

        {code && <UprightTag position={[0, 0.9, 0]} text={code} color={active ? accent : '#0f172a'} size={0.17} />}
        {label && <LabelBadge position={[0, 1.44, 0]} text={label} subText={subLabel} color={accent} pinHeight={0.34} />}
      </group>
    </group>
  );
};
