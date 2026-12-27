import React, { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';

const MAX_RIPPLES = 12;

const VERTEX_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uEnabled;
  uniform vec2 uCursor;
  uniform float uCursorStrength;
  uniform vec4 uRipples[${MAX_RIPPLES}]; // (x, z, birthTime, strength)
  uniform float uMaskRx;
  uniform float uMaskRz;

  varying vec3 vWorldPos;
  varying vec3 vNormalDir;
  varying float vHeight;
  varying float vGlow;

  float sampleHeight(vec2 xz) {
    // Smooth elliptical mask keeps the 3D hardware baseplate & contact shadows 100% clip-free
    float ellip = length(vec2(xz.x / uMaskRx, xz.y / uMaskRz));
    float mask = smoothstep(0.92, 1.38, ellip);

    if (uEnabled < 0.01) return 0.0;

    // Gentle living studio silk breeze (very subtle when idle)
    float breeze =
      sin(xz.x * 0.24 + uTime * 0.55) * cos(xz.y * 0.22 - uTime * 0.42) * 0.032 +
      sin((xz.x + xz.y) * 0.16 - uTime * 0.35) * 0.018;

    // Pointer-following soft liquid dome + subtle outer ring
    float dCur = length(xz - uCursor);
    float dome = exp(-dCur * dCur * 0.11) * uCursorStrength * 0.44;
    float halo = sin(dCur * 1.45 - uTime * 3.8) * exp(-dCur * 0.26) * uCursorStrength * 0.11;

    // Traveling concentric interference ripples
    float ripSum = 0.0;
    for (int i = 0; i < ${MAX_RIPPLES}; i++) {
      vec4 r = uRipples[i];
      if (r.w > 0.001) {
        float age = uTime - r.z;
        if (age > 0.0 && age < 4.5) {
          float dist = length(xz - r.xy);
          float waveFront = age * 4.4;
          float envelope = exp(-abs(dist - waveFront) * 0.58) * exp(-age * 0.92);
          ripSum += sin((dist - waveFront) * 2.55) * envelope * r.w * 0.24;
        }
      }
    }

    return (breeze + dome + halo + ripSum) * mask * uEnabled;
  }

  void main() {
    vec3 pos = position;
    vec4 wp = modelMatrix * vec4(pos, 1.0);
    vec2 xz = wp.xz;

    float h = sampleHeight(xz);

    // Analytic central-difference normal for silky-smooth liquid highlights
    float eps = 0.16;
    float hx = sampleHeight(xz + vec2(eps, 0.0));
    float hxm = sampleHeight(xz - vec2(eps, 0.0));
    float hz = sampleHeight(xz + vec2(0.0, eps));
    float hzm = sampleHeight(xz - vec2(0.0, eps));
    float dhdx = (hx - hxm) / (2.0 * eps);
    float dhdz = (hz - hzm) / (2.0 * eps);

    vec3 n = normalize(vec3(-dhdx, 1.0, -dhdz));

    pos.z += h; // PlaneGeometry is rotated -PI/2 around X, so local +Z is world +Y
    vec4 worldPos = modelMatrix * vec4(pos, 1.0);

    vWorldPos = worldPos.xyz;
    vNormalDir = n;
    vHeight = h;

    // Accent shimmer localized to displaced crests & cursor
    float dCur = length(xz - uCursor);
    float curProx = exp(-dCur * dCur * 0.08) * uCursorStrength;
    vGlow = clamp(abs(h) * 2.6 + curProx * 0.55, 0.0, 1.0);

    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`;

const FRAGMENT_SHADER = /* glsl */ `
  uniform vec3 uBaseColor;
  uniform vec3 uAccentColor;
  uniform vec3 uLightDir;
  uniform float uIsDark;

  varying vec3 vWorldPos;
  varying vec3 vNormalDir;
  varying float vHeight;
  varying float vGlow;

  float gridLine(vec2 coord, float spacing, float width) {
    vec2 g = abs(fract(coord / spacing - 0.5) - 0.5) / max(fwidth(coord / spacing), 0.0001);
    float line = min(g.x, g.y);
    return 1.0 - smoothstep(0.0, width, line);
  }

  void main() {
    vec3 N = normalize(vNormalDir);
    vec3 V = normalize(cameraPosition - vWorldPos);
    vec3 L = normalize(uLightDir);
    vec3 H = normalize(L + V);

    // Soft studio diffuse + silky liquid specular sheen + Fresnel rim
    float diff = clamp(dot(N, L), 0.0, 1.0);
    float spec = pow(max(dot(N, H), 0.0), uIsDark > 0.5 ? 58.0 : 42.0);
    float fresnel = pow(1.0 - max(dot(N, V), 0.0), 3.2);

    // Base porcelain / obsidian fluid surface
    vec3 col = uBaseColor * (0.94 + 0.08 * diff);

    // Subtle subject-tinted caustic reflection on crests & slopes
    float heightTint = smoothstep(-0.08, 0.28, vHeight);
    vec3 causticTint = mix(uBaseColor, uAccentColor, uIsDark > 0.5 ? 0.55 : 0.34);
    col = mix(col, causticTint, vGlow * (uIsDark > 0.5 ? 0.36 : 0.2));

    // Silky pearl / obsidian highlight glints along fluid ridges
    float slope = clamp(length(N.xz) * 2.2, 0.0, 1.0);
    vec3 glintColor = uIsDark > 0.5 ? mix(vec3(0.62, 0.78, 1.0), uAccentColor, 0.4) : vec3(1.0);
    col += glintColor * (spec * (uIsDark > 0.5 ? 0.52 : 0.42) + slope * fresnel * (uIsDark > 0.5 ? 0.28 : 0.22));
    col += vec3(heightTint * (uIsDark > 0.5 ? 0.04 : 0.035));

    // Warped architectural drafting grid riding smoothly over fluid curvature
    float minor = gridLine(vWorldPos.xz, 1.0, 1.1);
    float major = gridLine(vWorldPos.xz, 5.0, 1.35);

    vec3 minorCol = uIsDark > 0.5 ? vec3(0.28, 0.36, 0.52) : vec3(0.64, 0.70, 0.79);
    vec3 majorCol = uIsDark > 0.5 ? mix(vec3(0.38, 0.48, 0.68), uAccentColor, 0.35) : mix(vec3(0.50, 0.57, 0.68), uAccentColor, 0.25);

    col = mix(col, minorCol, minor * (uIsDark > 0.5 ? 0.16 : 0.18));
    col = mix(col, majorCol, major * (uIsDark > 0.5 ? 0.3 : 0.28));

    // Extra crisp caustic sheen directly on grid lines when a wave passes underneath
    col += uAccentColor * (minor * 0.15 + major * 0.32) * vGlow * (uIsDark > 0.5 ? 0.9 : 0.42);

    // Smooth radial fade into the CSS studio cyclorama backdrop
    float radial = length(vWorldPos.xz);
    float alpha = (1.0 - smoothstep(14.5, 34.0, radial)) * (uIsDark > 0.5 ? 0.92 : 0.88);
    // Boost visibility slightly at crests so outer ripples read clearly
    alpha = clamp(alpha + vGlow * 0.12 * (1.0 - smoothstep(20.0, 35.5, radial)), 0.0, 1.0);

    if (alpha < 0.01) discard;
    gl_FragColor = vec4(col, alpha);
  }
`;

interface FluidStudioFloorProps {
  isDark: boolean;
  accentHex: string;
  enabled: boolean;
  isMobile: boolean;
  maskRadiusX?: number;
  maskRadiusZ?: number;
}

export const FluidStudioFloor: React.FC<FluidStudioFloorProps> = ({
  isDark,
  accentHex,
  enabled,
  isMobile,
  maskRadiusX = 6.9,
  maskRadiusZ = 4.6,
}) => {
  const { camera } = useThree();

  const segments = isMobile ? 64 : 104;

  const geometry = useMemo(() => {
    const g = new THREE.PlaneGeometry(76, 76, segments, segments);
    return g;
  }, [segments]);

  const material = useMemo(() => {
    const ripples = Array.from({ length: MAX_RIPPLES }, () => new THREE.Vector4(999, 999, -10, 0));
    return new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uEnabled: { value: 1 },
        uCursor: { value: new THREE.Vector2(999, 999) },
        uCursorStrength: { value: 0 },
        uRipples: { value: ripples },
        uMaskRx: { value: maskRadiusX },
        uMaskRz: { value: maskRadiusZ },
        uBaseColor: { value: new THREE.Color('#eaeef4') },
        uAccentColor: { value: new THREE.Color('#2563eb') },
        uLightDir: { value: new THREE.Vector3(0.42, 0.84, 0.36).normalize() },
        uIsDark: { value: 0 },
      },
      vertexShader: VERTEX_SHADER,
      fragmentShader: FRAGMENT_SHADER,
      transparent: true,
      depthWrite: false,
    });
  }, []);

  useEffect(() => {
    return () => {
      geometry.dispose();
      material.dispose();
    };
  }, [geometry, material]);

  // Smooth theme & subject color targets updated without re-creating shader
  const targetBase = useRef(new THREE.Color(isDark ? '#0a0c10' : '#ecefe9'));
  const targetAccent = useRef(new THREE.Color(accentHex));

  useEffect(() => {
    targetBase.current.set(isDark ? '#0a0c10' : '#ecefe9');
    targetAccent.current.set(accentHex);
    material.uniforms.uIsDark.value = isDark ? 1 : 0;
  }, [isDark, accentHex, material]);

  useEffect(() => {
    material.uniforms.uMaskRx.value = maskRadiusX;
    material.uniforms.uMaskRz.value = maskRadiusZ;
  }, [maskRadiusX, maskRadiusZ, material]);

  // Zero-intrusion pointer raycast state
  const raycaster = useMemo(() => new THREE.Raycaster(), []);
  const floorPlane = useMemo(() => new THREE.Plane(new THREE.Vector3(0, 1, 0), 0.36), []);
  const hitPoint = useMemo(() => new THREE.Vector3(), []);
  const lastSpawn = useRef(new THREE.Vector2(999, 999));
  const lastPointer = useRef(new THREE.Vector2(999, 999));
  const rippleIdx = useRef(0);
  const strengthRef = useRef(0);
  const reducedMotionRef = useRef(false);

  useEffect(() => {
    if (typeof window !== 'undefined' && window.matchMedia) {
      reducedMotionRef.current = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    }
  }, []);

  useFrame((state, delta) => {
    const dt = Math.min(0.05, delta);
    const u = material.uniforms;
    u.uTime.value += dt;

    // Smoothly blend enabled / reduced-motion toggle
    const targetEnabled = enabled && !reducedMotionRef.current ? 1 : 0;
    u.uEnabled.value = THREE.MathUtils.lerp(u.uEnabled.value, targetEnabled, Math.min(1, dt * 6));

    // Smoothly lerp base & accent colors
    u.uBaseColor.value.lerp(targetBase.current, Math.min(1, dt * 5));
    u.uAccentColor.value.lerp(targetAccent.current, Math.min(1, dt * 5));

    if (targetEnabled < 0.01) {
      strengthRef.current = 0;
      u.uCursorStrength.value = 0;
      return;
    }

    // Raycast against mathematical ground plane without stealing any pointer events
    raycaster.setFromCamera(state.pointer, camera);
    const hit = raycaster.ray.intersectPlane(floorPlane, hitPoint);
    if (hit && Math.abs(hitPoint.x) < 34 && Math.abs(hitPoint.z) < 34) {
      const moved = lastPointer.current.distanceTo(state.pointer);
      const cur = u.uCursor.value as THREE.Vector2;
      if (cur.x > 100) {
        cur.set(hitPoint.x, hitPoint.z);
      } else {
        cur.x = THREE.MathUtils.lerp(cur.x, hitPoint.x, Math.min(1, dt * 11));
        cur.y = THREE.MathUtils.lerp(cur.y, hitPoint.z, Math.min(1, dt * 11));
      }

      if (moved > 0.002) {
        strengthRef.current = Math.min(1.0, strengthRef.current + moved * 9.5);
        lastPointer.current.copy(state.pointer);
      } else {
        strengthRef.current = THREE.MathUtils.lerp(strengthRef.current, 0.28, Math.min(1, dt * 2.2));
      }

      // Emit a concentric ripple ring every time pointer glides across > 0.68 units
      const distSpawn = Math.hypot(hitPoint.x - lastSpawn.current.x, hitPoint.z - lastSpawn.current.y);
      if (distSpawn > 0.68) {
        const arr = u.uRipples.value as THREE.Vector4[];
        arr[rippleIdx.current].set(
          hitPoint.x,
          hitPoint.z,
          u.uTime.value,
          Math.min(1.0, 0.55 + distSpawn * 0.22),
        );
        rippleIdx.current = (rippleIdx.current + 1) % MAX_RIPPLES;
        lastSpawn.current.set(hitPoint.x, hitPoint.z);
      }
    } else {
      strengthRef.current = THREE.MathUtils.lerp(strengthRef.current, 0, Math.min(1, dt * 2.5));
    }

    u.uCursorStrength.value = THREE.MathUtils.lerp(u.uCursorStrength.value, strengthRef.current, Math.min(1, dt * 8));
  });

  return (
    <mesh
      geometry={geometry}
      material={material}
      position={[0, -0.36, 0]}
      rotation={[-Math.PI / 2, 0, 0]}
      renderOrder={-2}
    />
  );
};
