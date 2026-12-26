import React, { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import { useAppStore } from '../../../store/useAppStore';

export const CameraRig: React.FC = () => {
  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const { camera, size } = useThree();
  const cameraState = useAppStore((s) => s.camera);
  const leftCollapsed = useAppStore((s) => s.leftCollapsed);
  const rightCollapsed = useAppStore((s) => s.rightCollapsed);
  const anyModalOpen = useAppStore(
    (s) => s.searchModalOpen || s.wrongbookModalOpen || s.pastExamsModalOpen || s.progressModalOpen,
  );
  const isCompact = size.width < 1024 || (typeof window !== 'undefined' && window.innerWidth < 1024);
  const controlsEnabled = !anyModalOpen && !(isCompact && (!leftCollapsed || !rightCollapsed));

  const desiredPos = useRef(new THREE.Vector3(...cameraState.pos));
  const desiredTarget = useRef(new THREE.Vector3(...cameraState.target));
  const animating = useRef(true);

  useEffect(() => {
    const basePos = new THREE.Vector3(...cameraState.pos);
    const baseTarget = new THREE.Vector3(...cameraState.target);
    // Pull back automatically on narrow center viewports AND portrait mobile screens
    const aspect = size.width / Math.max(1, size.height);
    const aspectScale = aspect < 1.32 ? Math.min(2.65, 1.32 / Math.max(0.44, aspect)) : 1.0;
    const offset = basePos.clone().sub(baseTarget).multiplyScalar(aspectScale);

    desiredPos.current.copy(baseTarget).add(offset);
    desiredTarget.current.copy(baseTarget);
    animating.current = true;
  }, [cameraState.version, cameraState.pos, cameraState.target, size.width, size.height]);

  useFrame((_, delta) => {
    if (!animating.current || !controlsRef.current) return;
    const step = Math.min(1, delta * 4.5);
    camera.position.lerp(desiredPos.current, step);
    controlsRef.current.target.lerp(desiredTarget.current, step);
    controlsRef.current.update();

    if (
      camera.position.distanceTo(desiredPos.current) < 0.04 &&
      controlsRef.current.target.distanceTo(desiredTarget.current) < 0.04
    ) {
      animating.current = false;
    }
  });

  return (
    <OrbitControls
      ref={controlsRef}
      enabled={controlsEnabled}
      enableDamping
      dampingFactor={0.07}
      rotateSpeed={0.85}
      minDistance={3.2}
      maxDistance={92}
      maxPolarAngle={Math.PI * 0.485}
      touches={{ ONE: THREE.TOUCH.ROTATE, TWO: THREE.TOUCH.DOLLY_PAN }}
      onStart={() => {
        // User always gets immediate camera ownership when dragging/zooming
        animating.current = false;
      }}
    />
  );
};
