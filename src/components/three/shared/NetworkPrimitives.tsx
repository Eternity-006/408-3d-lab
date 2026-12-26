import React, { useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Billboard, RoundedBox, Text } from '@react-three/drei';
import * as THREE from 'three';
import { useAppStore } from '../../../store/useAppStore';
import { InspectedComponent } from '../../../types/course';
import { LabelBadge, LedIndicator } from './HardwarePrimitives';

interface StudioBasePlateProps {
  size?: [number, number, number];
  position?: [number, number, number];
  title?: string;
}

export const StudioBasePlate: React.FC<StudioBasePlateProps> = ({
  size = [14.4, 0.22, 8.6],
  position = [0, -0.11, 0],
  title,
}) => {
  const [w, h, d] = size;
  const bolts: [number, number][] = [
    [-w / 2 + 0.34, -d / 2 + 0.34],
    [w / 2 - 0.34, -d / 2 + 0.34],
    [-w / 2 + 0.34, d / 2 - 0.34],
    [w / 2 - 0.34, d / 2 - 0.34],
  ];
  return (
    <group position={position}>
      {/* Recessed dark anodized plinth foot (Mac Studio floating-ground silhouette) */}
      <RoundedBox args={[w - 0.55, 0.08, d - 0.55]} position={[0, -h / 2 - 0.035, 0]} radius={0.04} smoothness={2} receiveShadow castShadow>
        <meshStandardMaterial color="#1f2631" metalness={0.45} roughness={0.55} />
      </RoundedBox>
      {/* Brushed CNC anodized aluminum chassis baseplate */}
      <RoundedBox args={size} radius={0.11} smoothness={3} receiveShadow castShadow>
        <meshStandardMaterial color="#dce2eb" metalness={0.62} roughness={0.3} />
      </RoundedBox>
      {/* Recessed satin drafting deck inlay */}
      <mesh position={[0, h / 2 + 0.002, 0]} receiveShadow>
        <boxGeometry args={[w - 0.42, 0.004, d - 0.42]} />
        <meshStandardMaterial color="#edf1f7" metalness={0.18} roughness={0.48} />
      </mesh>
      {/* Hairline perimeter CNC chamfer groove */}
      <mesh position={[0, h / 2 + 0.005, -d / 2 + 0.22]}>
        <boxGeometry args={[w - 0.85, 0.004, 0.018]} />
        <meshStandardMaterial color="#94a3b8" metalness={0.7} roughness={0.3} />
      </mesh>
      <mesh position={[0, h / 2 + 0.005, d / 2 - 0.22]}>
        <boxGeometry args={[w - 0.85, 0.004, 0.018]} />
        <meshStandardMaterial color="#94a3b8" metalness={0.7} roughness={0.3} />
      </mesh>
      {/* 4 Machined stainless hex corner screws */}
      {bolts.map(([bx, bz], i) => (
        <group key={i} position={[bx, h / 2 + 0.012, bz]}>
          <mesh>
            <cylinderGeometry args={[0.1, 0.11, 0.024, 16]} />
            <meshStandardMaterial color="#94a3b8" metalness={0.9} roughness={0.22} />
          </mesh>
          <mesh position={[0, 0.016, 0]}>
            <cylinderGeometry args={[0.055, 0.055, 0.016, 6]} />
            <meshStandardMaterial color="#e2e8f0" metalness={0.95} roughness={0.18} />
          </mesh>
        </group>
      ))}
      {title && (
        <Text position={[-w / 2 + 0.62, h / 2 + 0.012, d / 2 - 0.36]} rotation={[-Math.PI / 2, 0, 0]} fontSize={0.24} color="#64748b" anchorX="left">
          {title}
        </Text>
      )}
    </group>
  );
};

export const SelectionHalo: React.FC<{ radius?: number; color: string; active: boolean; y?: number }> = ({
  radius = 1.15,
  color,
  active,
  y = 0.025,
}) => {
  const ringRef = useRef<THREE.Mesh>(null);
  useFrame((state) => {
    if (!ringRef.current || !active) return;
    const s = 1 + 0.045 * Math.sin(state.clock.elapsedTime * 4.2);
    ringRef.current.scale.set(s, s, 1);
  });
  if (!active) return null;
  return (
    <mesh ref={ringRef} position={[0, y, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <ringGeometry args={[radius * 0.87, radius, 48]} />
      <meshBasicMaterial color={color} transparent opacity={0.78} side={THREE.DoubleSide} />
    </mesh>
  );
};

interface InteractiveHardwareProps {
  position: [number, number, number];
  label?: string;
  subLabel?: string;
  accent?: string;
  highlighted?: boolean;
  scale?: number;
  inspect?: InspectedComponent;
  onClick?: () => void;
}

function useInspectHandler(inspect?: InspectedComponent, onClick?: () => void) {
  const [hovered, setHovered] = useState(false);
  const inspectedId = useAppStore((s) => s.inspectedComponent?.id);
  const setInspected = useAppStore((s) => s.setInspectedComponent);
  const isSelected = Boolean(inspect && inspectedId === inspect.id);
  const clickable = Boolean(inspect || onClick);

  return {
    hovered,
    isSelected,
    clickable,
    bind: clickable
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
      : {},
  };
}

/** Enterprise 1U Cisco/UniFi-Inspired L3 Router with RJ45 port cages, OLED display, top cooling louvers & brass SMA antennas */
export const Router3D: React.FC<InteractiveHardwareProps> = ({
  position,
  label = '路由器 R',
  subLabel,
  accent = '#7c3aed',
  highlighted = false,
  scale = 1,
  inspect,
  onClick,
}) => {
  const { hovered, isSelected, bind } = useInspectHandler(inspect, onClick);
  const lit = highlighted || hovered || isSelected;

  return (
    <group position={position} scale={scale} {...bind}>
      <SelectionHalo radius={1.42} color={accent} active={hovered || isSelected} />

      {/* Rubber anti-slip feet */}
      {[[-0.82, -0.58], [0.82, -0.58], [-0.82, 0.58], [0.82, 0.58]].map(([fx, fz], i) => (
        <mesh key={i} position={[fx, 0.03, fz]}>
          <cylinderGeometry args={[0.1, 0.1, 0.06, 12]} />
          <meshStandardMaterial color="#1e242d" roughness={0.8} />
        </mesh>
      ))}

      {/* Main satin-aluminum 1U enterprise body */}
      <RoundedBox args={[2.16, 0.46, 1.58]} position={[0, 0.28, 0]} radius={0.07} smoothness={3} castShadow receiveShadow>
        <meshStandardMaterial color={lit ? '#f8fafc' : '#d5dde6'} metalness={0.76} roughness={0.25} />
      </RoundedBox>

      {/* Recessed top brushed steel center inlay + 6 ventilation louvers */}
      <mesh position={[0, 0.512, -0.05]}>
        <boxGeometry args={[1.88, 0.012, 1.24]} />
        <meshStandardMaterial color="#c4cfdc" metalness={0.65} roughness={0.34} />
      </mesh>
      {[-0.68, -0.54, -0.4, 0.4, 0.54, 0.68].map((vx, i) => (
        <mesh key={`v-${i}`} position={[vx, 0.52, -0.08]}>
          <boxGeometry args={[0.055, 0.012, 0.88]} />
          <meshStandardMaterial color="#334155" roughness={0.6} />
        </mesh>
      ))}

      {/* Recessed matte-charcoal front I/O faceplate */}
      <RoundedBox args={[1.94, 0.3, 0.06]} position={[0, 0.28, 0.77]} radius={0.02} smoothness={2}>
        <meshStandardMaterial color="#181f29" metalness={0.3} roughness={0.48} />
      </RoundedBox>

      {/* Left Mini OLED Display Screen */}
      <mesh position={[-0.68, 0.28, 0.805]}>
        <boxGeometry args={[0.42, 0.16, 0.015]} />
        <meshStandardMaterial color="#0b1528" emissive={lit ? accent : '#0f294a'} emissiveIntensity={lit ? 0.55 : 0.22} roughness={0.15} />
      </mesh>
      <Text position={[-0.68, 0.28, 0.816]} fontSize={0.068} color="#e0f2fe" anchorX="center" anchorY="middle">
        OSPF/IP
      </Text>

      {/* 4 Recessed RJ-45 Gigabit Port Cages + Gold Pins + Micro Link LEDs */}
      {[-0.24, 0.02, 0.28, 0.54].map((x, i) => (
        <group key={`p-${i}`} position={[x, 0.25, 0.8]}>
          <mesh>
            <boxGeometry args={[0.18, 0.15, 0.03]} />
            <meshStandardMaterial color="#090d14" roughness={0.7} />
          </mesh>
          <mesh position={[0, -0.04, 0.012]}>
            <boxGeometry args={[0.12, 0.022, 0.015]} />
            <meshStandardMaterial color="#d4af37" metalness={0.92} roughness={0.22} />
          </mesh>
          <LedIndicator position={[-0.055, 0.105, 0.01]} active={lit || i < 3} color="#10b981" radius={0.022} />
          <LedIndicator position={[0.055, 0.105, 0.01]} active={lit && i % 2 === 0} color="#f59e0b" radius={0.02} />
        </group>
      ))}
      {/* Console RJ-45 Port (Cisco Sky Blue) */}
      <mesh position={[0.8, 0.25, 0.8]}>
        <boxGeometry args={[0.16, 0.14, 0.028]} />
        <meshStandardMaterial color="#0284c7" roughness={0.4} />
      </mesh>

      {/* Front Top Status Accent Strip */}
      <mesh position={[0, 0.518, 0.66]}>
        <boxGeometry args={[1.64, 0.024, 0.065]} />
        <meshStandardMaterial color={accent} emissive={lit ? accent : '#000000'} emissiveIntensity={lit ? 1.0 : 0} />
      </mesh>

      {/* Dual Articulated High-Gain Antennas with Knurled Brass SMA Connectors */}
      {[-0.78, 0.78].map((ax, i) => (
        <group key={`ant-${i}`} position={[ax, 0.42, -0.78]}>
          {/* Brass SMA Base Nut */}
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.065, 0.065, 0.12, 6]} />
            <meshStandardMaterial color="#c9a24b" metalness={0.92} roughness={0.24} />
          </mesh>
          {/* Pivot Hinge Joint */}
          <mesh position={[0, 0.02, -0.09]}>
            <sphereGeometry args={[0.055, 12, 12]} />
            <meshStandardMaterial color="#1f252e" roughness={0.45} />
          </mesh>
          {/* Tapered Matte Radome Mast */}
          <mesh position={[0, 0.56, -0.14]} rotation={[-0.1, 0, i === 0 ? 0.06 : -0.06]} castShadow>
            <cylinderGeometry args={[0.026, 0.048, 1.05, 14]} />
            <meshStandardMaterial color="#222831" roughness={0.42} metalness={0.25} />
          </mesh>
        </group>
      ))}

      {/* Active RF signal halo rings around dual antennas when highlighted */}
      {lit && [-0.78, 0.78].map((ax, i) => (
        <mesh key={`rf-${i}`} position={[ax, 1.06, -0.92]} rotation={[Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.14, 0.18, 24]} />
          <meshBasicMaterial color={accent} transparent opacity={0.55} side={THREE.DoubleSide} />
        </mesh>
      ))}
      {/* Tilted Upright Front Chassis Badge (readable from 3/4 view!) */}
      <group position={[0, 0.58, 0.62]} rotation={[-0.28, 0, 0]}>
        <RoundedBox args={[0.78, 0.2, 0.04]} radius={0.02} smoothness={2}>
          <meshStandardMaterial color="#1e293b" metalness={0.5} roughness={0.35} />
        </RoundedBox>
        <Text position={[0, 0, 0.028]} fontSize={0.115} color="#f8fafc" anchorX="center" anchorY="middle">
          L3-RTR
        </Text>
      </group>
      {label && <LabelBadge position={[0, 1.54, 0]} text={label} subText={subLabel} color={accent} pinHeight={0.44} />}
    </group>
  );
};

/** Enterprise 8-Port Gigabit Managed L2 Switch with Rack Ears, Dual 4-Port Banks & 2 SFP+ Fiber Uplinks */
export const Switch3D: React.FC<InteractiveHardwareProps> = ({
  position,
  label = '交换机 SW',
  subLabel,
  accent = '#d97706',
  highlighted = false,
  scale = 1,
  inspect,
  onClick,
}) => {
  const { hovered, isSelected, bind } = useInspectHandler(inspect, onClick);
  const lit = highlighted || hovered || isSelected;

  return (
    <group position={position} scale={scale} {...bind}>
      <SelectionHalo radius={1.45} color={accent} active={hovered || isSelected} />

      {/* Satin-silver 19" rackmount ear brackets */}
      {[-1.22, 1.22].map((ex, i) => (
        <mesh key={`ear-${i}`} position={[ex, 0.19, 0.58]} castShadow>
          <boxGeometry args={[0.14, 0.28, 0.16]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.85} roughness={0.25} />
        </mesh>
      ))}

      {/* Matte anodized dark-graphite steel body */}
      <RoundedBox args={[2.32, 0.34, 1.38]} position={[0, 0.19, 0]} radius={0.05} smoothness={2} castShadow receiveShadow>
        <meshStandardMaterial color={lit ? '#334155' : '#252e3c'} metalness={0.62} roughness={0.34} />
      </RoundedBox>

      {/* Brushed silver top trim plate */}
      <mesh position={[0, 0.364, -0.06]}>
        <boxGeometry args={[2.06, 0.01, 1.06]} />
        <meshStandardMaterial color="#384457" metalness={0.55} roughness={0.38} />
      </mesh>

      {/* Front Accent Status Line */}
      <mesh position={[0, 0.365, 0.6]}>
        <boxGeometry args={[1.95, 0.02, 0.05]} />
        <meshStandardMaterial color={accent} emissive={lit ? accent : '#000000'} emissiveIntensity={lit ? 1.0 : 0.15} />
      </mesh>

      {/* 8 RJ-45 Gigabit Ports (2 banks of 4) */}
      {[-0.92, -0.72, -0.52, -0.32, -0.04, 0.16, 0.36, 0.56].map((x, i) => (
        <group key={`swp-${i}`} position={[x, 0.17, 0.69]}>
          <mesh>
            <boxGeometry args={[0.14, 0.12, 0.03]} />
            <meshStandardMaterial color="#0b0f17" />
          </mesh>
          <mesh position={[0, -0.035, 0.01]}>
            <boxGeometry args={[0.09, 0.018, 0.012]} />
            <meshStandardMaterial color="#d4af37" metalness={0.9} roughness={0.25} />
          </mesh>
          <LedIndicator position={[0, 0.095, 0.01]} active={lit || i % 2 === 0} color="#10b981" radius={0.022} />
        </group>
      ))}

      {/* 2 Metallic SFP+ Optical Fiber Uplink Cages with glowing LC transceivers */}
      {[0.82, 1.01].map((sx, i) => (
        <group key={`sfp-${i}`} position={[sx, 0.17, 0.69]}>
          <mesh>
            <boxGeometry args={[0.15, 0.14, 0.04]} />
            <meshStandardMaterial color="#94a3b8" metalness={0.9} roughness={0.22} />
          </mesh>
          <mesh position={[0, 0, 0.032]}>
            <boxGeometry args={[0.09, 0.08, 0.04]} />
            <meshStandardMaterial color="#0284c7" emissive={lit ? '#38bdf8' : '#000000'} emissiveIntensity={lit ? 0.9 : 0.15} />
          </mesh>
          <LedIndicator position={[0, 0.1, 0.01]} active={lit} color="#38bdf8" radius={0.022} />
        </group>
      ))}

      {/* Tilted Upright Front Switch Badge */}
      <group position={[0, 0.44, 0.56]} rotation={[-0.28, 0, 0]}>
        <RoundedBox args={[0.88, 0.19, 0.04]} radius={0.02} smoothness={2}>
          <meshStandardMaterial color="#0f172a" metalness={0.5} roughness={0.35} />
        </RoundedBox>
        <Text position={[0, 0, 0.028]} fontSize={0.11} color="#fde68a" anchorX="center" anchorY="middle">
          L2-SW
        </Text>
      </group>
      {label && <LabelBadge position={[0, 1.28, 0]} text={label} subText={subLabel} color={accent} pinHeight={0.42} />}
    </group>
  );
};

/** Dedicated L1 Shared-Bus Repeater / Hub (Visually unmistakable from L2 Switch!) */
export const Hub3D: React.FC<InteractiveHardwareProps> = ({
  position,
  label = '集线器 Hub',
  subLabel,
  accent = '#e11d48',
  highlighted = false,
  scale = 1,
  inspect,
  onClick,
}) => {
  const { hovered, isSelected, bind } = useInspectHandler(inspect, onClick);
  const lit = highlighted || hovered || isSelected;

  return (
    <group position={position} scale={scale} {...bind}>
      <SelectionHalo radius={1.25} color={accent} active={hovered || isSelected} />

      {/* Classic matte warm-stone desktop repeater housing */}
      <RoundedBox args={[1.95, 0.32, 1.18]} position={[0, 0.16, 0]} radius={0.06} smoothness={2} castShadow receiveShadow>
        <meshStandardMaterial color={lit ? '#fef2f2' : '#cbd5e1'} metalness={0.25} roughness={0.55} />
      </RoundedBox>
      {/* Shared Copper Bus Bar inlaid visibly across top */}
      <mesh position={[0, 0.325, -0.05]}>
        <boxGeometry args={[1.55, 0.024, 0.12]} />
        <meshStandardMaterial color="#b45309" metalness={0.82} roughness={0.28} />
      </mesh>
      {/* 4 Shared Bus Tap Lines */}
      {[-0.54, -0.18, 0.18, 0.54].map((x, i) => (
        <group key={`hp-${i}`}>
          <mesh position={[x, 0.324, 0.24]}>
            <boxGeometry args={[0.05, 0.02, 0.52]} />
            <meshStandardMaterial color="#b45309" metalness={0.8} roughness={0.3} />
          </mesh>
          <mesh position={[x, 0.15, 0.59]}>
            <boxGeometry args={[0.18, 0.13, 0.03]} />
            <meshStandardMaterial color="#1e293b" />
          </mesh>
        </group>
      ))}
      {/* Prominent Shared Collision Warning Beacon Dome */}
      <mesh position={[0.76, 0.36, -0.36]}>
        <cylinderGeometry args={[0.11, 0.13, 0.08, 16]} />
        <meshStandardMaterial color="#94a3b8" metalness={0.8} roughness={0.28} />
      </mesh>
      <mesh position={[0.76, 0.43, -0.36]}>
        <sphereGeometry args={[0.1, 16, 12]} />
        <meshStandardMaterial color="#e11d48" emissive="#e11d48" emissiveIntensity={lit ? 1.5 : 0.65} roughness={0.2} />
      </mesh>

      <group position={[-0.12, 0.4, 0.5]} rotation={[-0.28, 0, 0]}>
        <RoundedBox args={[0.84, 0.18, 0.04]} radius={0.02} smoothness={2}>
          <meshStandardMaterial color="#881337" metalness={0.3} roughness={0.4} />
        </RoundedBox>
        <Text position={[0, 0, 0.028]} fontSize={0.11} color="#ffe4e6" anchorX="center" anchorY="middle">
          L1-HUB
        </Text>
      </group>
      {label && <LabelBadge position={[0, 1.28, 0]} text={label} subText={subLabel} color={accent} pinHeight={0.42} />}
    </group>
  );
};

interface HostTower3DProps extends InteractiveHardwareProps {
  code?: string;
  kind?: 'workstation' | 'server' | 'dns';
}

/** Upgraded 3-Form-Factor Endpoint Hardware: Workstation Display PC / 4U Enterprise Rack Server / Architectural DNS Pillar */
export const HostTower3D: React.FC<HostTower3DProps> = ({
  position,
  code = 'HOST',
  label,
  subLabel,
  accent = '#2563eb',
  highlighted = false,
  scale = 1,
  kind = 'workstation',
  inspect,
  onClick,
}) => {
  const { hovered, isSelected, bind } = useInspectHandler(inspect, onClick);
  const lit = highlighted || hovered || isSelected;

  return (
    <group position={position} scale={scale} {...bind}>
      <SelectionHalo radius={kind === 'dns' ? 0.98 : 1.16} color={accent} active={hovered || isSelected} />

      {kind === 'workstation' && (
        <group>
          {/* Compact Aluminum Mac-Studio Base Desk Unit */}
          <RoundedBox args={[1.22, 0.24, 0.96]} position={[0, 0.12, 0.12]} radius={0.05} smoothness={2} castShadow receiveShadow>
            <meshStandardMaterial color={lit ? '#ffffff' : '#dce3ec'} metalness={0.72} roughness={0.24} />
          </RoundedBox>
          {/* Slim Aluminum Monitor Stand Neck */}
          <mesh position={[0, 0.44, -0.14]} rotation={[-0.12, 0, 0]} castShadow>
            <boxGeometry args={[0.26, 0.48, 0.06]} />
            <meshStandardMaterial color="#cbd5e1" metalness={0.85} roughness={0.22} />
          </mesh>
          {/* Ultra-Thin Aluminum Display Bezel */}
          <RoundedBox args={[1.48, 0.94, 0.08]} position={[0, 0.92, -0.06]} radius={0.04} smoothness={2} castShadow>
            <meshStandardMaterial color={lit ? '#f8fafc' : '#cbd5e1'} metalness={0.78} roughness={0.24} />
          </RoundedBox>
          {/* Dark Glass Active Screen Panel */}
          <mesh position={[0, 0.93, -0.012]}>
            <boxGeometry args={[1.36, 0.8, 0.015]} />
            <meshStandardMaterial color="#0f172a" emissive={lit ? accent : '#0f172a'} emissiveIntensity={lit ? 0.28 : 0.08} roughness={0.14} metalness={0.2} />
          </mesh>
          {/* Crisp Minimalist On-Screen Window Bar */}
          <mesh position={[0, 1.21, -0.002]}>
            <boxGeometry args={[1.18, 0.06, 0.008]} />
            <meshStandardMaterial color={accent} emissive={accent} emissiveIntensity={lit ? 0.95 : 0.4} />
          </mesh>
          <Text position={[0, 0.88, 0.002]} fontSize={0.2} color="#f8fafc" anchorX="center" anchorY="middle">
            {code}
          </Text>
          {/* Slim Desktop Keyboard Bar in Front */}
          <RoundedBox args={[1.06, 0.045, 0.34]} position={[0, 0.03, 0.72]} radius={0.015} smoothness={2} castShadow>
            <meshStandardMaterial color="#e2e8f0" metalness={0.65} roughness={0.3} />
          </RoundedBox>
          <mesh position={[0, 0.056, 0.72]}>
            <boxGeometry args={[0.96, 0.01, 0.24]} />
            <meshStandardMaterial color="#334155" roughness={0.5} />
          </mesh>
        </group>
      )}

      {kind === 'server' && (
        <group>
          {/* 4U Vertical Matte-Charcoal Rack Server Blade Chassis */}
          <RoundedBox args={[1.32, 1.56, 1.38]} position={[0, 0.78, 0]} radius={0.07} smoothness={3} castShadow receiveShadow>
            <meshStandardMaterial color={lit ? '#283344' : '#1e2633'} metalness={0.58} roughness={0.36} />
          </RoundedBox>
          {/* Satin Aluminum Side Vertical Rails */}
          {[-0.64, 0.64].map((sx, i) => (
            <mesh key={`rail-${i}`} position={[sx, 0.78, 0.66]}>
              <boxGeometry args={[0.07, 1.44, 0.09]} />
              <meshStandardMaterial color="#cbd5e1" metalness={0.86} roughness={0.22} />
            </mesh>
          ))}
          {/* 4 Hot-Swap Drive Caddies with Latches & Micro-LEDs */}
          {[0.32, 0.62, 0.92, 1.22].map((y, i) => (
            <group key={`bay-${i}`} position={[0, y, 0.69]}>
              <RoundedBox args={[1.06, 0.22, 0.05]} radius={0.02} smoothness={2}>
                <meshStandardMaterial color="#334155" metalness={0.5} roughness={0.4} />
              </RoundedBox>
              {/* Silver Release Latch */}
              <mesh position={[-0.4, 0, 0.03]}>
                <boxGeometry args={[0.14, 0.14, 0.02]} />
                <meshStandardMaterial color="#cbd5e1" metalness={0.85} roughness={0.25} />
              </mesh>
              {/* Vent Slots */}
              <mesh position={[0.05, 0, 0.028]}>
                <boxGeometry args={[0.56, 0.08, 0.015]} />
                <meshStandardMaterial color="#0f172a" />
              </mesh>
              <LedIndicator position={[0.44, 0, 0.032]} active={lit || i < 3} color={i === 0 ? accent : '#10b981'} radius={0.026} />
            </group>
          ))}
          {/* Top Front Glowing LCD Nameplate */}
          <mesh position={[0, 1.48, 0.695]}>
            <boxGeometry args={[1.04, 0.18, 0.02]} />
            <meshStandardMaterial color="#0b1528" emissive={lit ? accent : '#0f172a'} emissiveIntensity={lit ? 0.55 : 0.15} />
          </mesh>
          <Text position={[0, 1.48, 0.712]} fontSize={0.11} color="#f8fafc" anchorX="center" anchorY="middle">
            {code}
          </Text>
          {/* Top Accent Crown Bar */}
          <mesh position={[0, 1.568, 0.52]}>
            <boxGeometry args={[1.02, 0.024, 0.09]} />
            <meshStandardMaterial color={accent} emissive={lit ? accent : '#000000'} emissiveIntensity={lit ? 1.0 : 0.2} />
          </mesh>
        </group>
      )}

      {kind === 'dns' && (
        <group>
          {/* Stepped Architectural Aluminum Pedestal */}
          <mesh position={[0, 0.1, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[0.74, 0.82, 0.2, 24]} />
            <meshStandardMaterial color="#cbd5e1" metalness={0.78} roughness={0.26} />
          </mesh>
          {/* Core Dark Index Cylinder */}
          <mesh position={[0, 0.72, 0]} castShadow>
            <cylinderGeometry args={[0.46, 0.5, 1.08, 24]} />
            <meshStandardMaterial color={lit ? '#263348' : '#1e293b'} metalness={0.55} roughness={0.35} />
          </mesh>
          {/* 3 Translucent Frosted Glass Index Disc Rings */}
          {[0.44, 0.76, 1.08].map((ry, i) => (
            <mesh key={`ring-${i}`} position={[0, ry, 0]} castShadow>
              <cylinderGeometry args={[0.66 - i * 0.06, 0.66 - i * 0.06, 0.075, 28]} />
              <meshPhysicalMaterial
                color={lit ? '#ffffff' : '#e2e8f0'}
                transparent
                opacity={0.76}
                roughness={0.14}
                metalness={0.15}
              />
            </mesh>
          ))}
          {/* Floating Orbiting DNS Lookup Ring */}
          <mesh position={[0, 1.22, 0]} rotation={[Math.PI / 2 + 0.18, 0.1, 0]}>
            <torusGeometry args={[0.74, 0.018, 8, 40]} />
            <meshStandardMaterial color={accent} emissive={lit ? accent : '#000000'} emissiveIntensity={lit ? 0.9 : 0.25} transparent opacity={0.72} />
          </mesh>
          {/* Top Accent Beacon Cap */}
          <mesh position={[0, 1.32, 0]}>
            <cylinderGeometry args={[0.48, 0.48, 0.09, 24]} />
            <meshStandardMaterial color={accent} emissive={lit ? accent : '#000000'} emissiveIntensity={lit ? 0.95 : 0.25} roughness={0.22} />
          </mesh>
          <Billboard position={[0, 1.56, 0]}>
            <Text
              fontSize={0.18}
              color={accent}
              outlineWidth={0.024}
              outlineColor="#ffffff"
              anchorX="center"
              anchorY="middle"
            >
              {code}
            </Text>
          </Billboard>
        </group>
      )}

      {label && (
        <LabelBadge
          position={[0, kind === 'server' ? 2.08 : kind === 'dns' ? 1.88 : 1.86, 0]}
          text={label}
          subText={subLabel}
          color={accent}
          pinHeight={0.36}
        />
      )}
    </group>
  );
};
