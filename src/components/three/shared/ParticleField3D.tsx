import React, { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { useAppStore } from '../../../store/useAppStore';

const MAX_LINES = 140;

const POINTS_VERTEX_SHADER = /* glsl */ `
  attribute float aSeed;
  attribute float aSize;
  attribute float aPhase;
  attribute vec3 aQuadColor;

  uniform float uTime;
  uniform float uPixelRatio;
  uniform float uOpacity;
  uniform float uIsGrand;
  uniform float uIsDark;
  uniform float uPulseTime;
  uniform vec3 uCursor;
  uniform float uCursorActive;
  uniform vec3 uAccentColor;
  uniform float uMaskRx;
  uniform float uMaskRz;

  varying float vAlpha;
  varying vec3 vColor;
  varying float vCore;

  void main() {
    vec3 p = position;

    // Gentle layered trigonometric harmonic flow field (divergence-free feel)
    float speed = 0.28 + aSeed * 0.22;
    float t = uTime * speed + aPhase;
    vec3 flow = vec3(
      sin(p.z * 0.22 + t) * 0.55 + cos(p.y * 0.65 - t * 0.7) * 0.24,
      sin(p.x * 0.19 - t * 0.85) * 0.34 + cos(p.z * 0.28 + t * 0.6) * 0.18,
      cos(p.x * 0.21 + t * 0.92) * 0.55 + sin(p.y * 0.52 + t * 0.55) * 0.22
    );
    p += flow * (0.45 + aSeed * 0.65);

    // Subtle pointer magnetic vortex + gentle radial breathing repulsion
    vec2 toCursor = p.xz - uCursor.xz;
    float distCur = length(toCursor);
    float infl = exp(-distCur * distCur * 0.045) * uCursorActive;
    if (distCur > 0.001) {
      vec2 dir = toCursor / distCur;
      vec2 tang = vec2(-dir.y, dir.x);
      p.xz += (dir * 0.85 + tang * 1.15) * infl;
      p.y += sin(distCur * 0.8 - uTime * 2.2) * infl * 0.55 + infl * 0.35;
    }

    // Radial transition pulse wave triggered on subject / panorama switch
    float pulseAge = uTime - uPulseTime;
    float pulseBoost = 0.0;
    if (pulseAge > 0.0 && pulseAge < 2.8) {
      float rad = length(p.xz);
      float front = pulseAge * 13.5;
      float ring = exp(-pow((rad - front) * 0.42, 2.0)) * exp(-pulseAge * 0.85);
      p.y += ring * 0.85;
      pulseBoost = ring;
    }

    // Keep the center hardware baseplate & Chinese labels crisp and unobstructed
    float ellip = length(vec2(p.x / uMaskRx, p.z / uMaskRz));
    float maskAlpha = smoothstep(0.92, 1.32, ellip);

    // Outer vignette fade toward studio horizon
    float radial = length(p.xz);
    float outerFade = 1.0 - smoothstep(16.5, 27.5, radial);

    // Twinkle modulation (calm instrument feel, never strobing)
    float twinkle = 0.78 + 0.22 * sin(uTime * (0.9 + aSeed * 0.9) + aPhase * 3.0);

    vec4 mvPos = modelViewMatrix * vec4(p, 1.0);
    float distCam = max(2.0, -mvPos.z);

    float baseSize = aSize * (1.0 + infl * 0.65 + pulseBoost * 1.05);
    gl_PointSize = clamp(baseSize * uPixelRatio * (26.0 / distCam), 3.0, 18.0);
    gl_Position = projectionMatrix * mvPos;

    // Color selection: calibrated subject accent vs 4-island quadrant tint in Grand 408
    vec3 subjCol = mix(
      uIsDark > 0.5 ? vec3(0.72, 0.80, 0.92) : vec3(0.20, 0.25, 0.34),
      uAccentColor,
      0.58 + aSeed * 0.38
    );
    vec3 targetCol = mix(subjCol, aQuadColor, uIsGrand);
    // Subtle brightness lift when caught in cursor vortex or pulse wave
    vColor = mix(
      targetCol,
      uIsDark > 0.5 ? vec3(1.0) : targetCol * 0.72,
      clamp(pulseBoost * 0.55 + infl * 0.28, 0.0, 0.7)
    );

    vCore = clamp(0.55 + infl * 0.35 + pulseBoost * 0.4, 0.0, 1.0);
    vAlpha = clamp(
      uOpacity * maskAlpha * outerFade * twinkle * (0.68 + aSeed * 0.32 + infl * 0.45 + pulseBoost * 0.55),
      0.0,
      1.0
    );
  }
`;

const POINTS_FRAGMENT_SHADER = /* glsl */ `
  uniform float uIsDark;

  varying float vAlpha;
  varying vec3 vColor;
  varying float vCore;

  void main() {
    vec2 uv = gl_PointCoord - 0.5;
    float d = length(uv);
    if (d > 0.5) discard;

    // Crisp anti-aliased core + soft halo (reads cleanly on bright mineral paper & dark oscilloscope)
    float core = 1.0 - smoothstep(0.08, 0.28, d);
    float halo = pow(1.0 - smoothstep(0.0, 0.5, d), 1.9);
    float shape = uIsDark > 0.5
      ? mix(halo * 0.95, core * 0.8 + halo * 0.65, vCore)
      : clamp(core * 0.92 + halo * 0.36, 0.0, 1.0);

    float alpha = shape * vAlpha;
    if (alpha < 0.01) discard;
    gl_FragColor = vec4(vColor, alpha);
  }
`;

const LINES_VERTEX_SHADER = /* glsl */ `
  attribute float aAlpha;
  varying float vAlpha;

  void main() {
    vAlpha = aAlpha;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const LINES_FRAGMENT_SHADER = /* glsl */ `
  uniform vec3 uColor;
  uniform float uOpacity;
  varying float vAlpha;

  void main() {
    float a = vAlpha * uOpacity;
    if (a < 0.005) discard;
    gl_FragColor = vec4(uColor, a);
  }
`;

/** Deterministic mulberry32 PRNG for balanced spatial distribution */
function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function getQuadrantHex(x: number, z: number, isDark: boolean): string {
  // Aligns spatially with Grand408Scene islands:
  // COA left-front (x < -3.2, z >= 0), OS left-back (x < -3.2, z < 0),
  // CN center bridge (-3.2 <= x <= 3.2), DS right (x > 3.2)
  if (x < -3.2) {
    if (z >= 0) return isDark ? '#60a5fa' : '#1d4ed8'; // COA
    return isDark ? '#a78bfa' : '#6d28d9'; // OS
  }
  if (x > 3.2) return isDark ? '#34d399' : '#047857'; // DS
  return isDark ? '#fbbf24' : '#b45309'; // CN
}

interface ParticleField3DProps {
  isDark: boolean;
  accentHex: string;
  enabled: boolean;
  isGrand: boolean;
  isMobile: boolean;
  maskRadiusX?: number;
  maskRadiusZ?: number;
}

export const ParticleField3D: React.FC<ParticleField3DProps> = ({
  isDark,
  accentHex,
  enabled,
  isGrand,
  isMobile,
  maskRadiusX = 7.4,
  maskRadiusZ = 5.0,
}) => {
  const { camera, gl } = useThree();
  const count = isMobile ? 280 : 680;
  const nodeCount = isMobile ? 36 : 68;

  // --- Layer 1: GPU Points Flow Field ---
  const { pointsGeo, quadPositions } = useMemo(() => {
    const rng = mulberry32(4082026);
    const positions = new Float32Array(count * 3);
    const seeds = new Float32Array(count);
    const sizes = new Float32Array(count);
    const phases = new Float32Array(count);
    const quadColors = new Float32Array(count * 3);
    const baseXZ = new Float32Array(count * 2);

    const tmpCol = new THREE.Color();
    for (let i = 0; i < count; i++) {
      // Stratified elliptical ring band so center stays open and horizon fades cleanly
      const angle = (i / count) * Math.PI * 2 + (rng() - 0.5) * 0.42;
      const radialT = Math.pow(rng(), 0.72);
      const rx = 6.6 + radialT * 14.5;
      const rz = 4.8 + radialT * 11.5;
      const x = Math.cos(angle) * rx;
      const z = Math.sin(angle) * rz;
      // Height band y in [0.15, 5.8], denser near low atmospheric studio zone
      const y = 0.2 + Math.pow(rng(), 1.3) * 5.4;

      positions[i * 3] = x;
      positions[i * 3 + 1] = y;
      positions[i * 3 + 2] = z;

      baseXZ[i * 2] = x;
      baseXZ[i * 2 + 1] = z;

      seeds[i] = rng();
      sizes[i] = 4.2 + Math.pow(rng(), 1.6) * 6.8;
      phases[i] = rng() * Math.PI * 2;

      tmpCol.set(getQuadrantHex(x, z, false));
      quadColors[i * 3] = tmpCol.r;
      quadColors[i * 3 + 1] = tmpCol.g;
      quadColors[i * 3 + 2] = tmpCol.b;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 1));
    geo.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
    geo.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));
    geo.setAttribute('aQuadColor', new THREE.BufferAttribute(quadColors, 3));
    return { pointsGeo: geo, quadPositions: baseXZ };
  }, [count]);

  const pointsMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: {
          uTime: { value: 0 },
          uPixelRatio: { value: Math.min(gl.getPixelRatio(), 2) },
          uOpacity: { value: 0 },
          uIsGrand: { value: 0 },
          uIsDark: { value: 0 },
          uPulseTime: { value: -10 },
          uCursor: { value: new THREE.Vector3(999, 0.6, 999) },
          uCursorActive: { value: 0 },
          uAccentColor: { value: new THREE.Color('#1d4ed8') },
          uMaskRx: { value: maskRadiusX },
          uMaskRz: { value: maskRadiusZ },
        },
        vertexShader: POINTS_VERTEX_SHADER,
        fragmentShader: POINTS_FRAGMENT_SHADER,
        transparent: true,
        depthWrite: false,
        blending: THREE.NormalBlending,
      }),
    [gl],
  );

  // --- Layer 2: Pre-allocated Dynamic Micro-Filament Constellation ---
  const heroData = useMemo(() => {
    const rng = mulberry32(4080991);
    const bx = new Float32Array(nodeCount);
    const by = new Float32Array(nodeCount);
    const bz = new Float32Array(nodeCount);
    const bPhase = new Float32Array(nodeCount);
    const cx = new Float32Array(nodeCount);
    const cy = new Float32Array(nodeCount);
    const cz = new Float32Array(nodeCount);

    for (let i = 0; i < nodeCount; i++) {
      const angle = (i / nodeCount) * Math.PI * 2 + (rng() - 0.5) * 0.35;
      const distT = rng();
      const rx = 7.2 + distT * 9.2;
      const rz = 5.4 + distT * 7.6;
      bx[i] = Math.cos(angle) * rx;
      bz[i] = Math.sin(angle) * rz;
      by[i] = 0.55 + rng() * 3.6;
      bPhase[i] = rng() * Math.PI * 2;
      cx[i] = bx[i];
      cy[i] = by[i];
      cz[i] = bz[i];
    }

    const linePositions = new Float32Array(MAX_LINES * 2 * 3);
    const lineAlphas = new Float32Array(MAX_LINES * 2);
    const lineGeo = new THREE.BufferGeometry();
    const posAttr = new THREE.BufferAttribute(linePositions, 3);
    posAttr.setUsage(THREE.DynamicDrawUsage);
    const alphaAttr = new THREE.BufferAttribute(lineAlphas, 1);
    alphaAttr.setUsage(THREE.DynamicDrawUsage);
    lineGeo.setAttribute('position', posAttr);
    lineGeo.setAttribute('aAlpha', alphaAttr);
    lineGeo.setDrawRange(0, 0);

    return { bx, by, bz, bPhase, cx, cy, cz, linePositions, lineAlphas, lineGeo, posAttr, alphaAttr };
  }, [nodeCount]);

  const linesMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: {
          uColor: { value: new THREE.Color('#1d4ed8') },
          uOpacity: { value: 0 },
        },
        vertexShader: LINES_VERTEX_SHADER,
        fragmentShader: LINES_FRAGMENT_SHADER,
        transparent: true,
        depthWrite: false,
        blending: THREE.NormalBlending,
      }),
    [],
  );

  // Dispose geometries & materials cleanly on unmount
  useEffect(() => {
    return () => {
      pointsGeo.dispose();
      pointsMat.dispose();
      heroData.lineGeo.dispose();
      linesMat.dispose();
    };
  }, [pointsGeo, pointsMat, heroData.lineGeo, linesMat]);

  // Switch blending mode & quadrant pigments cleanly on theme change
  useEffect(() => {
    pointsMat.uniforms.uIsDark.value = isDark ? 1 : 0;
    pointsMat.blending = isDark ? THREE.AdditiveBlending : THREE.NormalBlending;
    pointsMat.needsUpdate = true;

    linesMat.blending = isDark ? THREE.AdditiveBlending : THREE.NormalBlending;
    linesMat.needsUpdate = true;

    const attr = pointsGeo.getAttribute('aQuadColor') as THREE.BufferAttribute;
    const arr = attr.array as Float32Array;
    const tmpCol = new THREE.Color();
    for (let i = 0; i < count; i++) {
      tmpCol.set(getQuadrantHex(quadPositions[i * 2], quadPositions[i * 2 + 1], isDark));
      arr[i * 3] = tmpCol.r;
      arr[i * 3 + 1] = tmpCol.g;
      arr[i * 3 + 2] = tmpCol.b;
    }
    attr.needsUpdate = true;
  }, [isDark, pointsGeo, pointsMat, linesMat, count, quadPositions]);

  // Trigger radial pulse wave when accentHex or isGrand changes
  const targetAccentRef = useRef(new THREE.Color(accentHex));
  const lineTargetColRef = useRef(new THREE.Color(accentHex));
  const simTimeRef = useRef(0);
  const pulseInitRef = useRef(false);

  useEffect(() => {
    targetAccentRef.current.set(accentHex);
    if (isGrand) {
      lineTargetColRef.current.set(isDark ? '#94a3b8' : '#334155');
    } else {
      lineTargetColRef.current.set(accentHex);
    }
    if (pulseInitRef.current) {
      pointsMat.uniforms.uPulseTime.value = simTimeRef.current;
    } else {
      pulseInitRef.current = true;
    }
  }, [accentHex, isGrand, isDark, pointsMat]);

  useEffect(() => {
    pointsMat.uniforms.uMaskRx.value = maskRadiusX;
    pointsMat.uniforms.uMaskRz.value = maskRadiusZ;
  }, [maskRadiusX, maskRadiusZ, pointsMat]);

  // Zero-intrusion pointer raycast onto mathematical y = 0.6 plane
  const raycaster = useMemo(() => new THREE.Raycaster(), []);
  const targetPlane = useMemo(() => new THREE.Plane(new THREE.Vector3(0, 1, 0), -0.6), []);
  const hitPoint = useMemo(() => new THREE.Vector3(), []);
  const lastPointer = useRef(new THREE.Vector2(999, 999));
  const cursorActiveRef = useRef(0);
  const reducedMotionRef = useRef(false);
  const lineThrottleRef = useRef(0);

  useEffect(() => {
    if (typeof window !== 'undefined' && window.matchMedia) {
      reducedMotionRef.current = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    }
  }, []);

  useFrame((state, delta) => {
    const dt = Math.min(0.05, delta);
    const isPlaying = useAppStore.getState().isPlaying;
    const active = enabled && !reducedMotionRef.current;

    const u = pointsMat.uniforms;
    u.uPixelRatio.value = Math.min(gl.getPixelRatio(), 2);

    // Smooth opacity fade in/out for particle toggle
    const targetPointsOpacity = active ? (isDark ? 0.95 : 0.88) : 0;
    const targetLinesOpacity = active ? (isDark ? 0.48 : 0.34) : 0;
    u.uOpacity.value = THREE.MathUtils.lerp(u.uOpacity.value, targetPointsOpacity, Math.min(1, dt * 6));
    linesMat.uniforms.uOpacity.value = THREE.MathUtils.lerp(
      linesMat.uniforms.uOpacity.value,
      targetLinesOpacity,
      Math.min(1, dt * 6),
    );

    // Smooth accent color & Grand 408 quadrant blend (zero per-frame allocations)
    u.uAccentColor.value.lerp(targetAccentRef.current, Math.min(1, dt * 5));
    u.uIsGrand.value = THREE.MathUtils.lerp(u.uIsGrand.value, isGrand ? 1 : 0, Math.min(1, dt * 5));
    linesMat.uniforms.uColor.value.lerp(lineTargetColRef.current, Math.min(1, dt * 5));

    if (u.uOpacity.value < 0.005) return;

    // Advance simulation clock only when playing & enabled
    if (active && isPlaying) {
      simTimeRef.current += dt;
      u.uTime.value = simTimeRef.current;
    }

    // Raycast pointer onto horizontal plane y = 0.6 without intercepting scene clicks
    if (active) {
      raycaster.setFromCamera(state.pointer, camera);
      const hit = raycaster.ray.intersectPlane(targetPlane, hitPoint);
      if (hit && Math.abs(hitPoint.x) < 34 && Math.abs(hitPoint.z) < 34) {
        const cur = u.uCursor.value as THREE.Vector3;
        if (cur.x > 100) {
          cur.copy(hitPoint);
        } else {
          cur.x = THREE.MathUtils.lerp(cur.x, hitPoint.x, Math.min(1, dt * 9));
          cur.z = THREE.MathUtils.lerp(cur.z, hitPoint.z, Math.min(1, dt * 9));
        }
        const moved = lastPointer.current.distanceTo(state.pointer);
        if (moved > 0.0015) {
          cursorActiveRef.current = Math.min(1, cursorActiveRef.current + moved * 8);
          lastPointer.current.copy(state.pointer);
        } else {
          cursorActiveRef.current = THREE.MathUtils.lerp(cursorActiveRef.current, 0.35, Math.min(1, dt * 2.2));
        }
      } else {
        cursorActiveRef.current = THREE.MathUtils.lerp(cursorActiveRef.current, 0, Math.min(1, dt * 2.5));
      }
      u.uCursorActive.value = THREE.MathUtils.lerp(u.uCursorActive.value, cursorActiveRef.current, Math.min(1, dt * 7));
    }

    // Update hero filament constellation (zero allocations, fixed-length buffer)
    lineThrottleRef.current += 1;
    if (isMobile && lineThrottleRef.current % 2 !== 0) return;

    const t = simTimeRef.current;
    const { bx, by, bz, bPhase, cx, cy, cz, linePositions, lineAlphas, lineGeo, posAttr, alphaAttr } = heroData;
    const curX = (u.uCursor.value as THREE.Vector3).x;
    const curZ = (u.uCursor.value as THREE.Vector3).z;
    const curAct = u.uCursorActive.value;

    for (let i = 0; i < nodeCount; i++) {
      const ph = bPhase[i];
      cx[i] = bx[i] + Math.sin(bz[i] * 0.2 + t * 0.32 + ph) * 0.55;
      cy[i] = by[i] + Math.cos(bx[i] * 0.22 + t * 0.28 + ph) * 0.32;
      cz[i] = bz[i] + Math.cos(bx[i] * 0.18 + t * 0.3 + ph) * 0.55;
    }

    const maxDistSq = isMobile ? 6.4 * 6.4 : 6.2 * 6.2;
    let lineCount = 0;

    for (let i = 0; i < nodeCount && lineCount < MAX_LINES; i++) {
      const xi = cx[i];
      const yi = cy[i];
      const zi = cz[i];
      const dCurI = Math.hypot(xi - curX, zi - curZ);
      const curBoostI = Math.max(0, 1 - dCurI / 10.5) * curAct;

      for (let j = i + 1; j < nodeCount && lineCount < MAX_LINES; j++) {
        const dx = cx[j] - xi;
        const dy = cy[j] - yi;
        const dz = cz[j] - zi;
        const dSq = dx * dx + dy * dy + dz * dz;
        if (dSq > maxDistSq) continue;

        const d = Math.sqrt(dSq);
        const proximityAlpha = 1 - d / Math.sqrt(maxDistSq);
        const edgeAlpha = proximityAlpha * (0.68 + curBoostI * 0.9);
        if (edgeAlpha < 0.06) continue;

        const base = lineCount * 6;
        linePositions[base] = xi;
        linePositions[base + 1] = yi;
        linePositions[base + 2] = zi;
        linePositions[base + 3] = cx[j];
        linePositions[base + 4] = cy[j];
        linePositions[base + 5] = cz[j];

        const aBase = lineCount * 2;
        lineAlphas[aBase] = edgeAlpha;
        lineAlphas[aBase + 1] = edgeAlpha * 0.92;
        lineCount++;
      }
    }

    lineGeo.setDrawRange(0, lineCount * 2);
    posAttr.needsUpdate = true;
    alphaAttr.needsUpdate = true;
  });

  return (
    <group renderOrder={-1}>
      <points geometry={pointsGeo} material={pointsMat} frustumCulled={false} />
      <lineSegments geometry={heroData.lineGeo} material={linesMat} frustumCulled={false} />
    </group>
  );
};
