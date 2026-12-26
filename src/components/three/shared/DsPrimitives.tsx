import React, { useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Billboard, Line, RoundedBox, Text } from '@react-three/drei';
import * as THREE from 'three';
import { useAppStore } from '../../../store/useAppStore';
import { InspectedComponent } from '../../../types/course';
import { LabelBadge } from './HardwarePrimitives';
import { SelectionHalo } from './NetworkPrimitives';

interface DataNode3DProps {
  position: [number, number, number];
  value: string;
  subText?: string;
  accent?: string;
  kind?: 'box' | 'puck' | 'rb_red' | 'rb_black';
  highlighted?: boolean;
  scale?: number;
  inspect?: InspectedComponent;
  onClick?: () => void;
}

/** Precision CNC Machined Data Node with Satin Aluminum Housing, Laser-Etched ASCII Value & Click-to-Inspect */
export const DataNode3D: React.FC<DataNode3DProps> = ({
  position,
  value,
  subText,
  accent = '#2563eb',
  kind = 'puck',
  highlighted = false,
  scale = 1,
  inspect,
  onClick,
}) => {
  const [hovered, setHovered] = useState(false);
  const liftRef = useRef<THREE.Group>(null);
  const inspectedId = useAppStore((s) => s.inspectedComponent?.id);
  const setInspected = useAppStore((s) => s.setInspectedComponent);
  const isSel = Boolean(inspect && inspectedId === inspect.id);
  const active = highlighted || hovered || isSel;
  const clickable = Boolean(inspect || onClick);

  useFrame((_, delta) => {
    if (!liftRef.current) return;
    const targetY = hovered || isSel ? 0.055 : highlighted ? 0.026 : 0;
    liftRef.current.position.y = THREE.MathUtils.lerp(liftRef.current.position.y, targetY, Math.min(1, delta * 9));
  });

  const isRed = kind === 'rb_red';
  const isBlack = kind === 'rb_black';
  const bodyColor = isRed ? '#e11d48' : isBlack ? '#1e2530' : active ? '#ffffff' : '#e2e8f0';

  return (
    <group
      position={position}
      scale={scale}
      onClick={
        clickable
          ? (e) => {
              e.stopPropagation();
              if (inspect) setInspected(inspect);
              if (onClick) onClick();
            }
          : undefined
      }
      onPointerOver={
        clickable
          ? (e) => {
              e.stopPropagation();
              setHovered(true);
              document.body.style.cursor = 'pointer';
            }
          : undefined
      }
      onPointerOut={
        clickable
          ? () => {
              setHovered(false);
              document.body.style.cursor = 'auto';
            }
          : undefined
      }
    >
      <SelectionHalo radius={0.72} color={accent} active={hovered || isSel} y={-0.18} />

      <group ref={liftRef}>
      {kind === 'box' ? (
        <group>
          {/* Stepped dark anodized base collar */}
          <RoundedBox args={[1.0, 0.08, 0.9]} position={[0, -0.2, 0]} radius={0.03} smoothness={2} receiveShadow>
            <meshStandardMaterial color="#334155" metalness={0.6} roughness={0.42} />
          </RoundedBox>
          {/* Main CNC chamfered housing */}
          <RoundedBox args={[0.96, 0.42, 0.86]} radius={0.07} smoothness={3} castShadow receiveShadow>
            <meshStandardMaterial color={bodyColor} metalness={0.38} roughness={0.28} />
          </RoundedBox>
          {/* Recessed top lid plate */}
          <mesh position={[0, 0.214, -0.04]}>
            <boxGeometry args={[0.8, 0.014, 0.68]} />
            <meshStandardMaterial color={active ? '#f1f5f9' : '#cbd5e1'} metalness={0.5} roughness={0.3} />
          </mesh>
          {/* Front glowing accent status bar */}
          <mesh position={[0, 0.14, 0.432]}>
            <boxGeometry args={[0.72, 0.06, 0.02]} />
            <meshStandardMaterial color={accent} emissive={active ? accent : '#000000'} emissiveIntensity={active ? 1.0 : 0.25} />
          </mesh>
          {/* 4 corner micro hex pins */}
          {[[-0.36, -0.32], [0.36, -0.32], [-0.36, 0.26], [0.36, 0.26]].map(([px, pz], i) => (
            <mesh key={i} position={[px, 0.222, pz]}>
              <cylinderGeometry args={[0.024, 0.024, 0.012, 6]} />
              <meshStandardMaterial color="#94a3b8" metalness={0.9} roughness={0.2} />
            </mesh>
          ))}
        </group>
      ) : (
        <group>
          {/* Stepped machined aluminum foot ring */}
          <mesh position={[0, -0.145, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[0.51, 0.54, 0.07, 32]} />
            <meshStandardMaterial color="#64748b" metalness={0.78} roughness={0.3} />
          </mesh>
          {/* Main jewel/anodized puck body */}
          <mesh castShadow receiveShadow>
            <cylinderGeometry args={[0.46, 0.48, 0.28, 32]} />
            <meshStandardMaterial color={bodyColor} metalness={isRed ? 0.32 : isBlack ? 0.52 : 0.58} roughness={isRed ? 0.2 : 0.24} />
          </mesh>
          {/* Equatorial glowing accent ring */}
          <mesh position={[0, 0.02, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.472, 0.018, 8, 32]} />
            <meshStandardMaterial color={isRed ? '#fda4af' : isBlack ? '#cbd5e1' : accent} emissive={active ? accent : '#000000'} emissiveIntensity={active ? 1.1 : 0.25} />
          </mesh>
          {/* Subtle domed cap highlight */}
          <mesh position={[0, 0.148, 0]} scale={[1, 0.18, 1]}>
            <sphereGeometry args={[0.42, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
            <meshStandardMaterial color={isRed ? '#f43f5e' : isBlack ? '#334155' : '#f8fafc'} metalness={0.42} roughness={0.2} />
          </mesh>
        </group>
      )}

      {/* Upright Billboard value & optional subText (readable from EVERY 3/4 view!) */}
      {value && (
        <Billboard position={[0, kind === 'box' ? 0.46 : 0.44, 0]} follow lockX={false} lockY={false} lockZ={false}>
          <Text
            fontSize={value.length > 4 ? 0.19 : value.length > 2 ? 0.24 : 0.28}
            color={isRed ? '#9f1239' : isBlack ? '#0f172a' : active ? accent : '#0f172a'}
            outlineWidth={0.028}
            outlineColor="#ffffff"
            anchorX="center"
            anchorY="middle"
          >
            {value}
          </Text>
          {subText && (
            <Text
              position={[0, -0.22, 0]}
              fontSize={0.125}
              color={active ? accent : '#475569'}
              outlineWidth={0.018}
              outlineColor="#ffffff"
              anchorX="center"
              anchorY="middle"
            >
              {subText}
            </Text>
          )}
        </Billboard>
      )}
      {!value && subText && (
        <Billboard position={[0, 0.36, 0]}>
          <Text
            fontSize={0.135}
            color={active ? accent : '#475569'}
            outlineWidth={0.018}
            outlineColor="#ffffff"
            anchorX="center"
            anchorY="middle"
          >
            {subText}
          </Text>
        </Billboard>
      )}
      </group>
    </group>
  );
};

interface EdgeLink3DProps {
  from: [number, number, number];
  to: [number, number, number];
  color?: string;
  directed?: boolean;
  dashed?: boolean;
  weight?: string;
  highlighted?: boolean;
  radius?: number;
  arcHeight?: number;
}

/** Crisp 3D Connector (straight cylinder or quadratic arc with optional arrowhead and ASCII weight tag) */
export const EdgeLink3D: React.FC<EdgeLink3DProps> = ({
  from,
  to,
  color = '#64748b',
  directed = false,
  dashed = false,
  weight,
  highlighted = false,
  radius = 0.032,
  arcHeight = 0,
}) => {
  const { pts, mid, arrowPos, arrowQuat } = useMemo(() => {
    const start = new THREE.Vector3(...from);
    const end = new THREE.Vector3(...to);
    const midPt = start.clone().lerp(end, 0.5);
    if (arcHeight !== 0) midPt.y += arcHeight;
    const curve = new THREE.QuadraticBezierCurve3(start, midPt, end);
    const sampled = curve.getPoints(arcHeight !== 0 ? 20 : 2);
    const arrP = curve.getPoint(0.76);
    const dir = curve.getTangent(0.76).normalize();
    const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
    return {
      pts: sampled.map((p) => [p.x, p.y, p.z] as [number, number, number]),
      mid: curve.getPoint(0.5),
      arrowPos: arrP,
      arrowQuat: q,
    };
  }, [from, to, arcHeight]);

  return (
    <group>
      <Line
        points={pts}
        color={color}
        lineWidth={highlighted ? 3.2 : radius * 62}
        dashed={dashed}
        dashSize={0.18}
        gapSize={0.12}
      />
      {directed && (
        <mesh position={arrowPos} quaternion={arrowQuat}>
          <coneGeometry args={[highlighted ? 0.11 : 0.085, highlighted ? 0.28 : 0.22, 12]} />
          <meshStandardMaterial color={color} emissive={highlighted ? color : '#000000'} emissiveIntensity={highlighted ? 0.7 : 0} />
        </mesh>
      )}
      {weight && (
        <Billboard position={[mid.x, mid.y + 0.24, mid.z]}>
          <RoundedBox args={[0.46, 0.26, 0.05]} radius={0.05} smoothness={2}>
            <meshStandardMaterial color={highlighted ? '#fff1f2' : '#ffffff'} roughness={0.35} />
          </RoundedBox>
          <Text
            position={[0, 0, 0.032]}
            fontSize={0.17}
            color={highlighted ? color : '#1e293b'}
            anchorX="center"
            anchorY="middle"
          >
            {weight}
          </Text>
        </Billboard>
      )}
    </group>
  );
};

interface PointerBeacon3DProps {
  position: [number, number, number];
  label: string;
  color?: string;
}

/** Vertical Metallic Pointer Needle + Compact Frosted Pill (`low`, `high`, `pivot`, `slow`, `fast`, `i`, `j`) */
export const PointerBeacon3D: React.FC<PointerBeacon3DProps> = ({ position, label, color = '#2563eb' }) => {
  return (
    <group position={position}>
      <mesh position={[0, 0.42, 0]}>
        <cylinderGeometry args={[0.02, 0.02, 0.72, 8]} />
        <meshStandardMaterial color={color} metalness={0.5} roughness={0.28} />
      </mesh>
      <mesh position={[0, 0.06, 0]} rotation={[Math.PI, 0, 0]}>
        <coneGeometry args={[0.09, 0.16, 12]} />
        <meshStandardMaterial color={color} />
      </mesh>
      <LabelBadge position={[0, 0.92, 0]} text={label} color={color} compact alwaysShow />
    </group>
  );
};

interface ArraySlot3DProps {
  position: [number, number, number];
  width?: number;
  height: number;
  depth?: number;
  value: string;
  indexLabel?: string;
  accent?: string;
  highlighted?: boolean;
  inspect?: InspectedComponent;
  onClick?: () => void;
}

/** Precision Extruded Aluminum Bar/Slot for Arrays, Hash Buckets, and Sorting Pillars */
export const ArraySlot3D: React.FC<ArraySlot3DProps> = ({
  position,
  width = 0.85,
  height,
  depth = 0.85,
  value,
  indexLabel,
  accent = '#2563eb',
  highlighted = false,
  inspect,
  onClick,
}) => {
  const [hovered, setHovered] = useState(false);
  const liftRef = useRef<THREE.Group>(null);
  const inspectedId = useAppStore((s) => s.inspectedComponent?.id);
  const setInspected = useAppStore((s) => s.setInspectedComponent);
  const isSel = Boolean(inspect && inspectedId === inspect.id);
  const active = highlighted || hovered || isSel;
  const clickable = Boolean(inspect || onClick);

  useFrame((_, delta) => {
    if (!liftRef.current) return;
    const targetY = hovered || isSel ? 0.055 : highlighted ? 0.026 : 0;
    liftRef.current.position.y = THREE.MathUtils.lerp(liftRef.current.position.y, targetY, Math.min(1, delta * 9));
  });

  return (
    <group
      position={position}
      onClick={
        clickable
          ? (e) => {
              e.stopPropagation();
              if (inspect) setInspected(inspect);
              if (onClick) onClick();
            }
          : undefined
      }
      onPointerOver={
        clickable
          ? (e) => {
              e.stopPropagation();
              setHovered(true);
              document.body.style.cursor = 'pointer';
            }
          : undefined
      }
      onPointerOut={
        clickable
          ? () => {
              setHovered(false);
              document.body.style.cursor = 'auto';
            }
          : undefined
      }
    >
      <RoundedBox args={[width, height, depth]} position={[0, height / 2, 0]} radius={0.05} smoothness={2} castShadow receiveShadow>
        <meshStandardMaterial color={active ? '#ffffff' : '#dce3ec'} metalness={0.42} roughness={0.28} />
      </RoundedBox>
      <mesh position={[0, height + 0.032, 0]}>
        <boxGeometry args={[width * 0.94, 0.068, depth * 0.94]} />
        <meshStandardMaterial color={accent} emissive={active ? accent : '#000000'} emissiveIntensity={active ? 0.78 : 0.1} />
      </mesh>
      <Billboard position={[0, height + 0.28, 0]}>
        <Text
          fontSize={Math.min(0.25, width * 0.36)}
          color={active ? accent : '#0f172a'}
          outlineWidth={0.024}
          outlineColor="#ffffff"
          anchorX="center"
          anchorY="middle"
        >
          {value}
        </Text>
      </Billboard>
      {indexLabel !== undefined && (
        <Text
          position={[0, 0.12, depth / 2 + 0.18]}
          rotation={[-0.28, 0, 0]}
          fontSize={0.165}
          color="#475569"
          anchorX="center"
          anchorY="middle"
        >
          {indexLabel}
        </Text>
      )}
    </group>
  );
};
