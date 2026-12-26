import React, { useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Billboard, Html, RoundedBox, Text } from '@react-three/drei';
import * as THREE from 'three';
import { useAppStore } from '../../../store/useAppStore';

interface LabelBadgeProps {
  position: [number, number, number];
  text: string;
  subText?: string;
  color?: string;
  compact?: boolean;
  alwaysShow?: boolean;
  pinHeight?: number;
}

export const LabelBadge: React.FC<LabelBadgeProps> = ({
  position,
  text,
  subText,
  color = '#2563eb',
  compact = false,
  alwaysShow = false,
  pinHeight = 0,
}) => {
  const showLabels = useAppStore((s) => s.showLabels);
  if (!alwaysShow && !showLabels) return null;

  const isWideBanner = alwaysShow && (text.length + (subText?.length ?? 0) > 22);

  return (
    <group position={position}>
      {pinHeight > 0 && (
        <mesh position={[0, -pinHeight / 2, 0]}>
          <cylinderGeometry args={[0.012, 0.012, pinHeight, 8]} />
          <meshStandardMaterial color="#94a3b8" metalness={0.5} roughness={0.4} transparent opacity={0.65} />
        </mesh>
      )}
      <Html
        position={[0, 0, 0]}
        center
        distanceFactor={20}
        zIndexRange={[10, 0]}
        style={{ pointerEvents: 'none', userSelect: 'none' }}
      >
        {isWideBanner ? (
          <div
            className="glass-badge rounded-xl px-3.5 py-1.5 w-max max-w-[340px] flex flex-col items-center text-center gap-0.5 leading-snug text-[10px]"
          >
            <div className="flex items-center justify-center gap-1.5">
              <span
                className="w-1.5 h-1.5 rounded-full shrink-0"
                style={{ backgroundColor: color, boxShadow: `0 0 0 2.5px ${color}24` }}
              />
              <span className="font-semibold text-slate-800 dark:text-slate-100 tracking-tight">
                {text}
              </span>
            </div>
            {subText && (
              <span className="text-[9px] text-slate-500 dark:text-slate-400 font-mono">
                {subText}
              </span>
            )}
          </div>
        ) : (
          <div
            className={`glass-badge rounded-full px-2.5 py-[3px] whitespace-nowrap flex items-center gap-1.5 leading-tight ${
              compact ? 'text-[10px]' : 'text-[10.5px]'
            }`}
          >
            <span
              className="w-1.5 h-1.5 rounded-full shrink-0"
              style={{ backgroundColor: color, boxShadow: `0 0 0 2.5px ${color}24` }}
            />
            <span className="font-semibold text-slate-800 dark:text-slate-100 tracking-tight">
              {text}
            </span>
            {subText && (
              <span className="text-[9px] text-slate-500 dark:text-slate-400 font-mono border-l border-slate-900/10 dark:border-white/15 pl-1.5">
                {subText}
              </span>
            )}
          </div>
        )}
      </Html>
    </group>
  );
};

interface PCBBoardProps {
  size?: [number, number, number];
  position?: [number, number, number];
  color?: string;
  traceColor?: string;
  showVrm?: boolean;
}

export const PCBBoard: React.FC<PCBBoardProps> = ({
  size = [13.6, 0.24, 9.2],
  position = [0, -0.12, 0],
  color = '#173c2e',
  traceColor = '#b99c58',
  showVrm = true,
}) => {
  const [w, h, d] = size;

  const traces = useMemo(() => {
    const arr: { pos: [number, number, number]; sz: [number, number, number] }[] = [];
    for (let i = -3; i <= 3; i++) {
      const z = i * (d / 8.4);
      arr.push({ pos: [0, h / 2 + 0.004, z], sz: [w * 0.9, 0.005, 0.022] });
      arr.push({ pos: [0, h / 2 + 0.004, z + 0.06], sz: [w * 0.86, 0.005, 0.012] });
    }
    for (let i = -5; i <= 5; i++) {
      const x = i * (w / 12.2);
      arr.push({ pos: [x, h / 2 + 0.004, 0], sz: [0.016, 0.005, d * 0.86] });
    }
    return arr;
  }, [w, h, d]);

  const cornerPosts: [number, number, number][] = [
    [-w / 2 + 0.38, h / 2 + 0.02, -d / 2 + 0.38],
    [w / 2 - 0.38, h / 2 + 0.02, -d / 2 + 0.38],
    [-w / 2 + 0.38, h / 2 + 0.02, d / 2 - 0.38],
    [w / 2 - 0.38, h / 2 + 0.02, d / 2 - 0.38],
  ];

  const smdCount = Math.max(10, Math.floor(w * 1.15));

  return (
    <group position={position}>
      {/* Matte FR-4 fiberglass solder-mask board */}
      <RoundedBox args={size} radius={0.07} smoothness={3} receiveShadow castShadow>
        <meshStandardMaterial color={color} metalness={0.18} roughness={0.6} />
      </RoundedBox>
      {/* Subtle thin silkscreen boundary line */}
      <mesh position={[0, h / 2 + 0.002, 0]} receiveShadow>
        <boxGeometry args={[w - 0.28, 0.004, d - 0.28]} />
        <meshStandardMaterial color="#1b4636" metalness={0.14} roughness={0.66} />
      </mesh>

      {/* Hairline champagne-gold copper micro-traces */}
      {traces.map((t, idx) => (
        <mesh key={idx} position={t.pos} receiveShadow>
          <boxGeometry args={t.sz} />
          <meshStandardMaterial
            color={traceColor}
            metalness={0.82}
            roughness={0.32}
            transparent
            opacity={0.45}
          />
        </mesh>
      ))}

      {/* Realistic Brass Standoffs + Stainless Hex Screws */}
      {cornerPosts.map((p, idx) => (
        <group key={idx} position={p}>
          <mesh>
            <cylinderGeometry args={[0.16, 0.17, 0.04, 18]} />
            <meshStandardMaterial color="#c8a962" metalness={0.9} roughness={0.28} />
          </mesh>
          <mesh position={[0, 0.032, 0]}>
            <cylinderGeometry args={[0.085, 0.085, 0.035, 6]} />
            <meshStandardMaterial color="#e2e8f0" metalness={0.92} roughness={0.22} />
          </mesh>
        </group>
      ))}

      {/* Subtle SMD Ceramic Capacitor & Resistor Line */}
      {Array.from({ length: smdCount }).map((_, i) => {
        const x = -w * 0.42 + (i / (smdCount - 1)) * w * 0.84;
        return (
          <group key={`smd-${i}`} position={[x, h / 2 + 0.025, -d / 2 + 0.34]}>
            <mesh>
              <boxGeometry args={[0.12, 0.04, 0.07]} />
              <meshStandardMaterial color={i % 3 === 0 ? '#a16207' : '#334155'} metalness={0.45} roughness={0.45} />
            </mesh>
            <mesh position={[-0.06, 0, 0]}>
              <boxGeometry args={[0.025, 0.044, 0.072]} />
              <meshStandardMaterial color="#cbd5e1" metalness={0.9} roughness={0.22} />
            </mesh>
            <mesh position={[0.06, 0, 0]}>
              <boxGeometry args={[0.025, 0.044, 0.072]} />
              <meshStandardMaterial color="#cbd5e1" metalness={0.9} roughness={0.22} />
            </mesh>
          </group>
        );
      })}

      {/* Compact Realistic VRM Inductors & Silver Solid Caps */}
      {showVrm && (
        <group position={[-w / 2 + 0.62, h / 2, -d / 2 + 1.35]}>
          {[0, 0.66, 1.32, 1.98].map((z, i) => (
            <group key={`vrm-${i}`} position={[0, 0, z]}>
              <RoundedBox args={[0.38, 0.2, 0.38]} position={[0, 0.1, 0]} radius={0.03} smoothness={2} castShadow>
                <meshStandardMaterial color="#272c35" metalness={0.55} roughness={0.42} />
              </RoundedBox>
              <mesh position={[0.42, 0.14, 0]} castShadow>
                <cylinderGeometry args={[0.11, 0.11, 0.28, 16]} />
                <meshStandardMaterial color="#d4dbe4" metalness={0.88} roughness={0.22} />
              </mesh>
              <mesh position={[0.42, 0.284, 0]}>
                <cylinderGeometry args={[0.095, 0.095, 0.01, 16]} />
                <meshStandardMaterial color="#2563eb" roughness={0.35} />
              </mesh>
            </group>
          ))}
        </group>
      )}

      {/* Gold Edge Fingers along Front Edge */}
      {Array.from({ length: 18 }).map((_, i) => (
        <mesh key={`gf-${i}`} position={[-w * 0.36 + i * 0.22, 0.01, d / 2 - 0.01]}>
          <boxGeometry args={[0.1, 0.13, 0.035]} />
          <meshStandardMaterial color="#d4af37" metalness={0.92} roughness={0.24} />
        </mesh>
      ))}
    </group>
  );
};

interface ICChipProps {
  position: [number, number, number];
  size: [number, number, number];
  color?: string;
  accent?: string;
  code?: string;
  label?: string;
  subLabel?: string;
  highlighted?: boolean;
  onClick?: () => void;
  showPins?: boolean;
  metallicCap?: boolean;
}

export const ICChip: React.FC<ICChipProps> = ({
  position,
  size,
  color = '#1f252e',
  accent = '#2563eb',
  code,
  label,
  subLabel,
  highlighted = false,
  onClick,
  showPins = true,
  metallicCap = false,
}) => {
  const [hovered, setHovered] = useState(false);
  const liftRef = useRef<THREE.Group>(null);
  const [w, h, d] = size;
  const active = hovered || highlighted;

  useFrame((_, delta) => {
    if (!liftRef.current) return;
    const targetY = hovered ? 0.05 : highlighted ? 0.028 : 0;
    liftRef.current.position.y = THREE.MathUtils.lerp(liftRef.current.position.y, targetY, Math.min(1, delta * 9));
  });

  const pinCountX = Math.max(4, Math.floor(w / 0.3));
  const pinCountZ = Math.max(4, Math.floor(d / 0.3));

  return (
    <group
      position={position}
      onClick={(e) => {
        if (onClick) {
          e.stopPropagation();
          onClick();
        }
      }}
      onPointerOver={(e) => {
        if (onClick) {
          e.stopPropagation();
          setHovered(true);
          document.body.style.cursor = 'pointer';
        }
      }}
      onPointerOut={() => {
        setHovered(false);
        document.body.style.cursor = 'auto';
      }}
    >
      <group ref={liftRef}>
      {/* Thin fiberglass interposer base */}
      <RoundedBox args={[w, h * 0.3, d]} position={[0, -h * 0.32, 0]} radius={0.025} smoothness={2} castShadow receiveShadow>
        <meshStandardMaterial color="#183d30" metalness={0.2} roughness={0.58} />
      </RoundedBox>
      {/* Matte ceramic / brushed metallic IC package — restrained, realistic PBR */}
      <RoundedBox args={[w * 0.94, h * 0.68, d * 0.94]} position={[0, h * 0.14, 0]} radius={0.045} smoothness={3} castShadow receiveShadow>
        <meshStandardMaterial
          color={metallicCap ? '#cbd5e1' : active ? '#283242' : color}
          metalness={metallicCap ? 0.85 : 0.35}
          roughness={metallicCap ? 0.26 : 0.48}
        />
      </RoundedBox>
      {/* Crisp subtle bevel inlay on top */}
      <mesh position={[0, h * 0.485, 0]}>
        <boxGeometry args={[w * 0.84, 0.012, d * 0.84]} />
        <meshStandardMaterial
          color={metallicCap ? '#dce3ec' : '#252c37'}
          metalness={metallicCap ? 0.8 : 0.4}
          roughness={metallicCap ? 0.22 : 0.45}
        />
      </mesh>
      {/* Restrained thin recessed front accent strip (lights cleanly when active) */}
      <mesh position={[0, h * 0.492, d * 0.4]}>
        <boxGeometry args={[w * 0.72, 0.018, 0.055]} />
        <meshStandardMaterial
          color={active ? accent : '#475569'}
          emissive={active ? accent : '#000000'}
          emissiveIntensity={active ? 1.15 : 0}
          roughness={0.3}
        />
      </mesh>
      {/* Gold Pin-1 Orientation Dot */}
      <mesh position={[-w * 0.34, h * 0.495, -d * 0.34]}>
        <cylinderGeometry args={[Math.min(w, d) * 0.036, Math.min(w, d) * 0.036, 0.015, 12]} />
        <meshStandardMaterial color="#d4af37" metalness={0.92} roughness={0.22} />
      </mesh>

      {/* Slim tin-plated gull-wing pins */}
      {showPins &&
        Array.from({ length: pinCountX }).map((_, i) => {
          const x = -w * 0.42 + (pinCountX > 1 ? (i / (pinCountX - 1)) * w * 0.84 : 0);
          return (
            <React.Fragment key={`px-${i}`}>
              <mesh position={[x, -h * 0.38, d / 2 + 0.045]}>
                <boxGeometry args={[0.048, 0.036, 0.12]} />
                <meshStandardMaterial color="#cbd5e1" metalness={0.92} roughness={0.22} />
              </mesh>
              <mesh position={[x, -h * 0.38, -d / 2 - 0.045]}>
                <boxGeometry args={[0.048, 0.036, 0.12]} />
                <meshStandardMaterial color="#cbd5e1" metalness={0.92} roughness={0.22} />
              </mesh>
            </React.Fragment>
          );
        })}
      {showPins &&
        Array.from({ length: pinCountZ }).map((_, i) => {
          const z = -d * 0.42 + (pinCountZ > 1 ? (i / (pinCountZ - 1)) * d * 0.84 : 0);
          return (
            <React.Fragment key={`pz-${i}`}>
              <mesh position={[w / 2 + 0.045, -h * 0.38, z]}>
                <boxGeometry args={[0.12, 0.036, 0.048]} />
                <meshStandardMaterial color="#cbd5e1" metalness={0.92} roughness={0.22} />
              </mesh>
              <mesh position={[-w / 2 - 0.045, -h * 0.38, z]}>
                <boxGeometry args={[0.12, 0.036, 0.048]} />
                <meshStandardMaterial color="#cbd5e1" metalness={0.92} roughness={0.22} />
              </mesh>
            </React.Fragment>
          );
        })}

      {/* Micro thermal cooling grooves on top lid */}
      {[-0.22, -0.07, 0.08].map((gz, gi) => (
        <mesh key={`g-${gi}`} position={[0, h * 0.493, d * gz]}>
          <boxGeometry args={[w * 0.68, 0.008, 0.022]} />
          <meshStandardMaterial color={metallicCap ? '#94a3b8' : '#11161d'} metalness={0.6} roughness={0.4} />
        </mesh>
      ))}
      {/* Subtle corner status micro-LED */}
      <mesh position={[w * 0.34, h * 0.5, -d * 0.34]}>
        <sphereGeometry args={[Math.min(w, d) * 0.032, 10, 10]} />
        <meshStandardMaterial color={active ? accent : '#475569'} emissive={active ? accent : '#000000'} emissiveIntensity={active ? 1.4 : 0} />
      </mesh>
      {/* Tilted Front Faceplate Nameplate (crystal-clear in 3/4 view without top-down!) */}
      {code && (
        <Text
          position={[0, h * 0.14, d * 0.482]}
          rotation={[-0.2, 0, 0]}
          fontSize={Math.min(w * 0.2, Math.max(0.11, h * 0.56))}
          color={metallicCap ? '#1e293b' : '#f8fafc'}
          anchorX="center"
          anchorY="middle"
        >
          {code}
        </Text>
      )}
      {code && (
        <Text
          position={[0, h * 0.5, -d * 0.04]}
          rotation={[-Math.PI / 2, 0, 0]}
          fontSize={Math.min(w, d) * 0.21}
          color={metallicCap ? '#334155' : active ? '#e2e8f0' : '#94a3b8'}
          anchorX="center"
          anchorY="middle"
        >
          {code}
        </Text>
      )}
      {label && (
        <LabelBadge
          position={[0, h / 2 + 0.62, 0]}
          text={label}
          subText={subLabel}
          color={accent}
          pinHeight={0.35}
        />
      )}
      </group>
    </group>
  );
};

interface CPUSocketAssemblyProps {
  position: [number, number, number];
  exploded: boolean;
  clockSpeed?: number;
  highlighted?: boolean;
  onSelectModule?: (id: 'cpu' | 'alu' | 'instruction') => void;
  label?: string;
  subLabel?: string;
  isPlaying?: boolean;
  showInternalCore?: boolean;
}

export const CPUSocketAssembly: React.FC<CPUSocketAssemblyProps> = ({
  position,
  exploded,
  clockSpeed = 1,
  highlighted = false,
  onSelectModule,
  label = 'CPU 处理器',
  subLabel,
  isPlaying = true,
  showInternalCore = true,
}) => {
  const heatsinkRef = useRef<THREE.Group>(null);
  const coreGroupRef = useRef<THREE.Group>(null);
  const oscRef = useRef<THREE.Mesh>(null);

  useFrame((state, delta) => {
    const k = Math.min(1, delta * 5);
    if (heatsinkRef.current) {
      const targetY = exploded ? 2.65 : 1.05;
      heatsinkRef.current.position.y = THREE.MathUtils.lerp(heatsinkRef.current.position.y, targetY, k);
      heatsinkRef.current.visible = exploded;
    }
    if (coreGroupRef.current) {
      coreGroupRef.current.position.y = THREE.MathUtils.lerp(
        coreGroupRef.current.position.y,
        exploded ? 0.55 : 0.08,
        k,
      );
    }
    if (oscRef.current) {
      const pulse = Math.sin(state.clock.elapsedTime * clockSpeed * 8) > 0.2 ? 1.8 : 0.2;
      const mat = oscRef.current.material as THREE.MeshStandardMaterial;
      mat.emissiveIntensity = isPlaying ? pulse : 0.3;
    }
  });

  return (
    <group position={position}>
      {/* Precision Brushed-Steel LGA Retention Socket */}
      <RoundedBox args={[4.2, 0.18, 4.2]} position={[0, 0.09, 0]} radius={0.05} smoothness={2} castShadow receiveShadow>
        <meshStandardMaterial color="#94a3b8" metalness={0.86} roughness={0.28} />
      </RoundedBox>
      {/* Inner recessed dark socket cavity */}
      <mesh position={[0, 0.182, 0]}>
        <boxGeometry args={[3.86, 0.02, 3.86]} />
        <meshStandardMaterial color="#1e293b" metalness={0.4} roughness={0.6} />
      </mesh>
      {/* Chrome LGA Locking Lever */}
      <mesh position={[2.2, 0.18, 0]}>
        <cylinderGeometry args={[0.036, 0.036, 3.55, 12]} />
        <meshStandardMaterial color="#e2e8f0" metalness={0.94} roughness={0.18} />
      </mesh>
      <mesh position={[2.2, 0.18, 1.78]} rotation={[Math.PI / 2, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.036, 0.036, 0.45, 12]} />
        <meshStandardMaterial color="#e2e8f0" metalness={0.94} roughness={0.18} />
      </mesh>

      {/* Slim CPU Interposer Substrate + Flush Polished Silicon Core Tiles */}
      <group ref={coreGroupRef} position={[0, 0.08, 0]}>
        <RoundedBox
          args={[3.72, 0.14, 3.72]}
          position={[0, 0.18, 0]}
          radius={0.03}
          smoothness={2}
          castShadow
          onClick={(e) => {
            if (onSelectModule) {
              e.stopPropagation();
              onSelectModule('cpu');
            }
          }}
          onPointerOver={() => onSelectModule && (document.body.style.cursor = 'pointer')}
          onPointerOut={() => (document.body.style.cursor = 'auto')}
        >
          <meshStandardMaterial
            color="#114d44"
            metalness={0.25}
            roughness={0.48}
          />
        </RoundedBox>

        {/* Gold perimeter decoupling SMD array */}
        {[-1.2, -0.4, 0.4, 1.2].map((x, i) => (
          <mesh key={`cc-${i}`} position={[x, 0.27, 1.62]}>
            <boxGeometry args={[0.26, 0.04, 0.09]} />
            <meshStandardMaterial color="#d4af37" metalness={0.9} roughness={0.24} />
          </mesh>
        ))}

        {showInternalCore && (
          <>
            {/* Flush low-profile silicon dies instead of thick blocks */}
            <ICChip position={[-0.86, 0.34, 0.58]} size={[1.42, 0.18, 1.42]} code="ALU" accent="#059669" highlighted={highlighted} onClick={onSelectModule ? () => onSelectModule('alu') : undefined} showPins={false} />
            <ICChip position={[0.86, 0.34, -0.62]} size={[1.44, 0.18, 1.44]} code="CU" accent="#d97706" highlighted={highlighted} onClick={onSelectModule ? () => onSelectModule('cpu') : undefined} showPins={false} />
            <ICChip position={[0.86, 0.34, 0.86]} size={[1.38, 0.16, 1.04]} code="GPR" accent="#2563eb" onClick={onSelectModule ? () => onSelectModule('instruction') : undefined} showPins={false} />
            <ICChip position={[-0.86, 0.34, -0.84]} size={[1.38, 0.16, 1.04]} code="PC/IR" accent="#7c3aed" onClick={onSelectModule ? () => onSelectModule('cpu') : undefined} showPins={false} />
          </>
        )}

        {/* Tiny Quartz Clock Oscillator */}
        <mesh ref={oscRef} position={[1.5, 0.32, 1.56]}>
          <cylinderGeometry args={[0.1, 0.1, 0.14, 16]} />
          <meshStandardMaterial color="#d97706" emissive="#f59e0b" emissiveIntensity={1.0} metalness={0.6} roughness={0.25} />
        </mesh>

        {/* Ultra-clean thin glass inspection hood */}
        <GlassEnclosure position={[0, 0.44, 0]} size={[3.68, 0.42, 3.68]} color="#ffffff" opacity={0.14} />
      </group>

      {/* Precision High-Density Finned Aluminum + Copper Heatsink (lifts in Exploded View) */}
      <group ref={heatsinkRef} position={[0, 2.65, 0]} visible={exploded}>
        {/* Copper Coldplate */}
        <RoundedBox args={[3.55, 0.1, 3.55]} radius={0.025} smoothness={2} castShadow>
          <meshStandardMaterial color="#b87333" metalness={0.9} roughness={0.24} />
        </RoundedBox>
        {/* 17 thin satin-aluminum cooling fins */}
        {Array.from({ length: 17 }).map((_, i) => (
          <mesh key={`fin-${i}`} position={[-1.6 + i * 0.2, 0.34, 0]} castShadow>
            <boxGeometry args={[0.036, 0.58, 3.45]} />
            <meshStandardMaterial color="#d8e0e8" metalness={0.86} roughness={0.24} />
          </mesh>
        ))}
        {/* 3 Satin Copper Heatpipes */}
        {[-0.85, 0, 0.85].map((z, i) => (
          <mesh key={`hp-${i}`} position={[0, 0.56, z]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.06, 0.06, 3.62, 14]} />
            <meshStandardMaterial color="#c07a3e" metalness={0.92} roughness={0.2} />
          </mesh>
        ))}
        {/* Vertical alignment hairlines down to CPU socket */}
        {[[-1.6, -1.6], [1.6, -1.6], [-1.6, 1.6], [1.6, 1.6]].map(([x, z], i) => (
          <mesh key={`guide-${i}`} position={[x, -1.0, z]}>
            <cylinderGeometry args={[0.01, 0.01, 1.9, 6]} />
            <meshBasicMaterial color="#94a3b8" transparent opacity={0.45} />
          </mesh>
        ))}
      </group>

      <LabelBadge
        position={[0, exploded ? 1.85 : 1.38, 0]}
        text={label}
        subText={subLabel}
        color="#d97706"
        pinHeight={0.45}
      />
    </group>
  );
};

interface DIMMModuleProps {
  position: [number, number, number];
  highlighted?: boolean;
  isPlaying?: boolean;
  phaseOffset?: number;
}

export const DIMMModule: React.FC<DIMMModuleProps> = ({
  position,
  highlighted = false,
  isPlaying = true,
  phaseOffset = 0,
}) => {
  const barRef = useRef<THREE.Mesh>(null);
  useFrame((state) => {
    if (!barRef.current) return;
    const mat = barRef.current.material as THREE.MeshStandardMaterial;
    const wave = isPlaying ? 0.35 + 0.45 * Math.sin(state.clock.elapsedTime * 3.2 + phaseOffset) : 0.2;
    mat.emissiveIntensity = highlighted ? 1.2 : wave;
  });

  return (
    <group position={position}>
      {/* Realistic Slim DIMM Slot + Off-White Ejector Clips */}
      <mesh position={[0, 0.06, 0]}>
        <boxGeometry args={[2.86, 0.12, 0.18]} />
        <meshStandardMaterial color="#1e242d" metalness={0.35} roughness={0.55} />
      </mesh>
      <mesh position={[-1.48, 0.19, 0]}>
        <boxGeometry args={[0.1, 0.28, 0.15]} />
        <meshStandardMaterial color="#e2e8f0" roughness={0.4} metalness={0.1} />
      </mesh>
      <mesh position={[1.48, 0.19, 0]}>
        <boxGeometry args={[0.1, 0.28, 0.15]} />
        <meshStandardMaterial color="#e2e8f0" roughness={0.4} metalness={0.1} />
      </mesh>

      {/* True-to-life Slim Matte-Dark PCB Stick */}
      <RoundedBox args={[2.72, 1.05, 0.068]} position={[0, 0.62, 0]} radius={0.015} smoothness={2} castShadow>
        <meshStandardMaterial color="#1c232d" metalness={0.35} roughness={0.48} />
      </RoundedBox>
      {/* Brushed Satin-Silver Top Heatspreader Trim */}
      <mesh position={[0, 0.94, 0]} castShadow>
        <boxGeometry args={[2.7, 0.36, 0.095]} />
        <meshStandardMaterial color="#cbd5e1" metalness={0.82} roughness={0.26} />
      </mesh>
      {/* 8 Crisp Matte-Black BGA Memory ICs */}
      {[-1.08, -0.77, -0.46, -0.15, 0.15, 0.46, 0.77, 1.08].map((x, i) => (
        <mesh key={`bga-${i}`} position={[x, 0.46, 0.045]}>
          <boxGeometry args={[0.22, 0.38, 0.028]} />
          <meshStandardMaterial color="#11161d" metalness={0.45} roughness={0.38} />
        </mesh>
      ))}
      {/* Razor-thin top activity LED line */}
      <mesh ref={barRef} position={[0, 1.135, 0]}>
        <boxGeometry args={[2.62, 0.032, 0.06]} />
        <meshStandardMaterial color="#059669" emissive="#10b981" emissiveIntensity={0.6} />
      </mesh>
    </group>
  );
};

interface HDDAssemblyProps {
  position: [number, number, number];
  scale?: number;
  spinSpeed?: number;
  active?: boolean;
  onClick?: () => void;
  label?: string;
  subLabel?: string;
}

export const HDDAssembly: React.FC<HDDAssemblyProps> = ({
  position,
  scale = 1,
  spinSpeed = 2.4,
  active = true,
  onClick,
  label = '磁盘外设 I/O',
  subLabel = '7200 RPM',
}) => {
  const platterRef = useRef<THREE.Group>(null);
  const armRef = useRef<THREE.Group>(null);
  const isPlaying = useAppStore((s) => s.isPlaying);

  useFrame((state, delta) => {
    if (!isPlaying || !active) return;
    if (platterRef.current) platterRef.current.rotation.y += delta * spinSpeed;
    if (armRef.current) {
      armRef.current.rotation.y = -0.35 + Math.sin(state.clock.elapsedTime * 3.0) * 0.26;
    }
  });

  return (
    <group
      position={position}
      scale={scale}
      onClick={(e) => {
        if (onClick) {
          e.stopPropagation();
          onClick();
        }
      }}
      onPointerOver={() => onClick && (document.body.style.cursor = 'pointer')}
      onPointerOut={() => (document.body.style.cursor = 'auto')}
    >
      {/* Bead-blasted Satin-Silver Aluminum Drive Chassis */}
      <RoundedBox args={[2.35, 0.34, 2.3]} position={[0, 0.17, 0]} radius={0.07} smoothness={3} castShadow receiveShadow>
        <meshStandardMaterial color="#d5dde6" metalness={0.78} roughness={0.28} />
      </RoundedBox>
      {/* Recessed Dark Platter Cavity */}
      <mesh position={[0, 0.344, 0]}>
        <boxGeometry args={[2.02, 0.016, 1.98]} />
        <meshStandardMaterial color="#1e2530" metalness={0.45} roughness={0.5} />
      </mesh>
      {/* Stainless Torx Corner Screws */}
      {[[-0.98, -0.95], [0.98, -0.95], [-0.98, 0.95], [0.98, 0.95]].map(([x, z], i) => (
        <mesh key={`sc-${i}`} position={[x, 0.355, z]}>
          <cylinderGeometry args={[0.06, 0.06, 0.02, 12]} />
          <meshStandardMaterial color="#64748b" metalness={0.9} roughness={0.22} />
        </mesh>
      ))}
      {/* Molded Black SATA Port Header */}
      <mesh position={[-1.22, 0.14, 0]}>
        <boxGeometry args={[0.16, 0.14, 0.56]} />
        <meshStandardMaterial color="#181c22" roughness={0.55} />
      </mesh>

      {/* Dual Mirror Chrome Platters */}
      <group ref={platterRef} position={[0.1, 0.375, -0.06]}>
        <mesh castShadow>
          <cylinderGeometry args={[0.78, 0.78, 0.055, 42]} />
          <meshStandardMaterial color="#e2e8f0" metalness={0.96} roughness={0.08} />
        </mesh>
        {[0.4, 0.56, 0.7].map((r, i) => (
          <mesh key={`tr-${i}`} position={[0, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[r - 0.01, r, 42]} />
            <meshBasicMaterial color="#2563eb" transparent opacity={0.32} />
          </mesh>
        ))}
        {/* Precision Spindle Hub */}
        <mesh position={[0, 0.048, 0]}>
          <cylinderGeometry args={[0.18, 0.2, 0.08, 20]} />
          <meshStandardMaterial color="#64748b" metalness={0.9} roughness={0.22} />
        </mesh>
      </group>

      {/* Actively Seeking Brushed-Steel Actuator Arm */}
      <group ref={armRef} position={[-0.68, 0.44, 0.68]}>
        <mesh>
          <cylinderGeometry args={[0.14, 0.14, 0.11, 18]} />
          <meshStandardMaterial color="#475569" metalness={0.85} roughness={0.26} />
        </mesh>
        <mesh position={[0.38, 0.03, -0.32]} rotation={[0, -0.68, 0]}>
          <boxGeometry args={[0.92, 0.036, 0.09]} />
          <meshStandardMaterial color="#f1f5f9" metalness={0.92} roughness={0.18} />
        </mesh>
        <mesh position={[0.72, 0.02, -0.58]}>
          <boxGeometry args={[0.1, 0.04, 0.08]} />
          <meshStandardMaterial color="#e11d48" emissive="#e11d48" emissiveIntensity={1.1} />
        </mesh>
      </group>

      <LedIndicator position={[-0.82, 0.38, -0.82]} active={isPlaying && active} color="#059669" radius={0.06} />
      <LabelBadge position={[0, 1.15, 0]} text={label} subText={subLabel} color="#2563eb" pinHeight={0.38} />
    </group>
  );
};

interface HardwareBeaconProps {
  position: [number, number, number];
  active: boolean;
  color: string;
  label?: string;
  subLabel?: string;
  scale?: number;
}

export const HardwareBeacon: React.FC<HardwareBeaconProps> = ({
  position,
  active,
  color,
  label,
  subLabel,
  scale = 1,
}) => {
  return (
    <group position={position} scale={scale}>
      {/* Brushed Aluminum Collar */}
      <mesh position={[0, 0.07, 0]}>
        <cylinderGeometry args={[0.25, 0.28, 0.14, 22]} />
        <meshStandardMaterial color="#cbd5e1" metalness={0.85} roughness={0.26} />
      </mesh>
      {/* Inner LED Core */}
      <mesh position={[0, 0.24, 0]}>
        <cylinderGeometry args={[0.1, 0.1, 0.24, 16]} />
        <meshStandardMaterial
          color={active ? color : '#64748b'}
          emissive={active ? color : '#000000'}
          emissiveIntensity={active ? 1.8 : 0}
        />
      </mesh>
      {/* Frosted Instrument Glass Dome */}
      <mesh position={[0, 0.26, 0]}>
        <sphereGeometry args={[0.21, 20, 16]} />
        <meshPhysicalMaterial
          color={active ? color : '#94a3b8'}
          transparent
          opacity={active ? 0.36 : 0.24}
          roughness={0.12}
          metalness={0.05}
          depthWrite={false}
        />
      </mesh>
      {label && (
        <Billboard position={[0, 0.58, 0]}>
          <Text
            fontSize={0.2}
            color={active ? color : '#334155'}
            outlineWidth={0.022}
            outlineColor="#ffffff"
            anchorX="center"
            anchorY="middle"
          >
            {label}
          </Text>
        </Billboard>
      )}
      {subLabel && active && (
        <Text position={[0, 0.64, 0]} fontSize={0.16} color={color} anchorX="center">
          {subLabel}
        </Text>
      )}
    </group>
  );
};

interface GlassEnclosureProps {
  position: [number, number, number];
  size: [number, number, number];
  color?: string;
  opacity?: number;
}

export const GlassEnclosure: React.FC<GlassEnclosureProps> = ({
  position,
  size,
  color = '#ffffff',
  opacity = 0.14,
}) => {
  return (
    <mesh position={position}>
      <boxGeometry args={size} />
      <meshPhysicalMaterial
        color={color}
        transparent
        opacity={opacity}
        roughness={0.08}
        metalness={0.05}
        depthWrite={false}
      />
    </mesh>
  );
};

interface LedIndicatorProps {
  position: [number, number, number];
  active: boolean;
  color: string;
  offColor?: string;
  radius?: number;
  label?: string;
}

export const LedIndicator: React.FC<LedIndicatorProps> = ({
  position,
  active,
  color,
  offColor = '#64748b',
  radius = 0.11,
  label,
}) => {
  return (
    <group position={position}>
      <mesh>
        <sphereGeometry args={[radius, 16, 16]} />
        <meshStandardMaterial
          color={active ? color : offColor}
          emissive={active ? color : '#000000'}
          emissiveIntensity={active ? 1.6 : 0}
          roughness={0.22}
        />
      </mesh>
      {label && (
        <Text position={[0, -radius * 1.9, radius * 0.2]} fontSize={radius * 1.25} color={active ? color : '#64748b'} anchorX="center" anchorY="middle">
          {label}
        </Text>
      )}
    </group>
  );
};

interface SignalPulseProps {
  points: [number, number, number][];
  color: string;
  active?: boolean;
  speed?: number;
  count?: number;
  radius?: number;
  tubeRadius?: number;
  showRail?: boolean;
  reverse?: boolean;
  curved?: boolean;
}

export const SignalPulse: React.FC<SignalPulseProps> = ({
  points,
  color,
  active = true,
  speed = 0.55,
  count = 2,
  radius = 0.085,
  tubeRadius = 0.026,
  showRail = true,
  reverse = false,
  curved = false,
}) => {
  const isPlaying = useAppStore((s) => s.isPlaying);
  const pulseRefs = useRef<(THREE.Group | null)[]>([]);
  const progressRef = useRef(0);

  const curve = useMemo(() => {
    const vectors = points.map((p) => new THREE.Vector3(...p));
    if (curved || points.length === 2) {
      return new THREE.CatmullRomCurve3(vectors, false, 'catmullrom', 0.25);
    }
    const path = new THREE.CurvePath<THREE.Vector3>();
    for (let i = 0; i < vectors.length - 1; i++) {
      path.add(new THREE.LineCurve3(vectors[i], vectors[i + 1]));
    }
    return path;
  }, [points, curved]);

  const tubeGeom = useMemo(() => {
    return new THREE.TubeGeometry(curve, Math.max(24, points.length * 16), tubeRadius, 8, false);
  }, [curve, points.length, tubeRadius]);

  useFrame((_, delta) => {
    if (!active) return;
    if (isPlaying) {
      progressRef.current = (progressRef.current + delta * speed) % 1;
    }
    for (let i = 0; i < count; i++) {
      const g = pulseRefs.current[i];
      if (!g) continue;
      let t = (progressRef.current + i / count) % 1;
      if (reverse) t = 1 - t;
      const pt = curve.getPointAt(t);
      g.position.copy(pt);
    }
  });

  return (
    <group>
      {showRail && (
        <mesh geometry={tubeGeom}>
          <meshStandardMaterial
            color={active ? color : '#94a3b8'}
            emissive={active ? color : '#000000'}
            emissiveIntensity={active ? 0.28 : 0}
            transparent
            opacity={active ? 0.72 : 0.3}
            roughness={0.32}
            metalness={0.35}
          />
        </mesh>
      )}
      {active &&
        Array.from({ length: count }).map((_, i) => (
          <group
            key={i}
            ref={(el) => {
              pulseRefs.current[i] = el;
            }}
          >
            {/* Crisp solid precision data bead + soft optical halo */}
            <mesh>
              <sphereGeometry args={[radius, 16, 16]} />
              <meshStandardMaterial color={color} emissive={color} emissiveIntensity={1.05} roughness={0.14} />
            </mesh>
            <mesh>
              <sphereGeometry args={[radius * 1.75, 14, 14]} />
              <meshBasicMaterial color={color} transparent opacity={0.3} depthWrite={false} />
            </mesh>
          </group>
        ))}
    </group>
  );
};
