"use client";

import React, {
  Component,
  Suspense,
  useEffect,
  useMemo,
  useRef,
} from "react";
import Image from "next/image";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { OrbitControls, useTexture } from "@react-three/drei";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import * as THREE from "three";

export type ViewerMode = "avatar" | "clay" | "hologram" | "wireframe";
export type CameraPreset = "front" | "back";

interface SceneProps {
  mode: ViewerMode;
  autoRotate: boolean;
  cameraPreset: { view: CameraPreset; seq: number };
  zoomDistance: number;
  reducedMotion: boolean;
}

const AVATAR_VERTEX_SHADER = `
  uniform sampler2D uTexture;
  uniform float uReliefDepth;
  varying vec2 vUv;
  varying float vLum;

  void main() {
    vUv = uv;
    vec4 tex = texture2D(uTexture, uv);
    float lum = dot(tex.rgb, vec3(0.299, 0.587, 0.114));
    vLum = lum;

    float mask = smoothstep(0.5, 0.99, tex.a);
    float centerCurve = cos((uv.x - 0.5) * 1.45) * 0.07 * mask;
    vec3 displaced = position;
    displaced.z += (lum * uReliefDepth + centerCurve) * mask;

    gl_Position = projectionMatrix * modelViewMatrix * vec4(displaced, 1.0);
  }
`;

const AVATAR_FRAGMENT_SHADER = `
  uniform sampler2D uTexture;
  uniform int uMode;
  uniform float uTime;
  varying vec2 vUv;
  varying float vLum;

  void main() {
    vec4 tex = texture2D(uTexture, vUv);
    if (tex.a < 0.06) discard;

    vec3 color = tex.rgb;
    float alpha = tex.a;

    if (uMode == 1) {
      // Studio clay sculpt mode
      float clay = pow(vLum, 0.85) * 0.88 + 0.12;
      color = mix(vec3(0.18, 0.20, 0.25), vec3(0.86, 0.88, 0.94), clay);
    } else if (uMode == 2) {
      // Electric-blue / cyan holographic scan mode
      float scan = 0.82 + 0.18 * sin(vUv.y * 120.0 - uTime * 4.0);
      vec3 holoBase = mix(vec3(0.06, 0.22, 0.52), vec3(0.42, 0.78, 1.0), vLum);
      color = holoBase * scan * 1.18;
    } else if (uMode == 3) {
      // Silhouette-masked topological wireframe mesh mode
      vec2 grid = abs(fract(vUv * vec2(44.0, 58.0) - 0.5) - 0.5);
      float lineX = 1.0 - smoothstep(0.0, 0.12, grid.x);
      float lineY = 1.0 - smoothstep(0.0, 0.12, grid.y);
      float contour = 1.0 - smoothstep(0.0, 0.12, abs(fract(vLum * 14.0) - 0.5));
      float wire = max(max(lineX, lineY), contour * 0.75);
      vec3 meshBg = vec3(0.03, 0.06, 0.14) * (0.4 + vLum * 0.6);
      vec3 meshLine = mix(vec3(0.23, 0.55, 0.98), vec3(0.65, 0.55, 0.98), vUv.y);
      color = mix(meshBg, meshLine * (0.7 + vLum * 0.7), wire);
      alpha *= mix(0.35, 1.0, wire);
    } else {
      color = tex.rgb * 1.04;
    }

    gl_FragColor = vec4(color, alpha);
  }
`;

function GlowingSpiralRibbons({ reducedMotion }: { reducedMotion: boolean }) {
  const spiralRef = useRef<THREE.Group>(null);

  const { tube1, tube2 } = useMemo(() => {
    const buildHelix = (phase: number, yStart: number, yEnd: number) => {
      const pts: THREE.Vector3[] = [];
      const steps = 90;
      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const angle = phase + t * Math.PI * 3.4;
        const radius = 1.38 + Math.sin(t * Math.PI) * 0.34;
        const y = THREE.MathUtils.lerp(yStart, yEnd, t);
        pts.push(
          new THREE.Vector3(
            Math.cos(angle) * radius,
            y,
            Math.sin(angle) * radius
          )
        );
      }
      const curve = new THREE.CatmullRomCurve3(pts);
      return new THREE.TubeGeometry(curve, 96, 0.011, 8, false);
    };

    return {
      tube1: buildHelix(0, -1.1, 0.95),
      tube2: buildHelix(Math.PI, -0.9, 0.7),
    };
  }, []);

  useFrame((_, delta) => {
    if (reducedMotion || !spiralRef.current) return;
    spiralRef.current.rotation.y += delta * 0.25;
  });

  return (
    <group ref={spiralRef}>
      <mesh geometry={tube1}>
        <meshBasicMaterial color="#60a5fa" transparent opacity={0.45} />
      </mesh>
      <mesh geometry={tube2}>
        <meshBasicMaterial color="#38bdf8" transparent opacity={0.28} />
      </mesh>
    </group>
  );
}

function AvatarModel({
  mode,
  autoRotate,
  cameraPreset,
  zoomDistance,
  reducedMotion,
}: SceneProps) {
  const frontMatRef = useRef<THREE.ShaderMaterial>(null);
  const backMatRef = useRef<THREE.ShaderMaterial>(null);
  const controlsRef = useRef<OrbitControlsImpl>(null);
  const { camera } = useThree();

  const [frontTex, backTex] = useTexture(
    ["/images/puvinkumar-avatar.png", "/images/puvinkumar-avatar-back.png"],
    (loaded) => {
      const list = Array.isArray(loaded) ? loaded : [loaded];
      for (const tex of list) {
        if (tex) {
          tex.colorSpace = THREE.SRGBColorSpace;
          tex.minFilter = THREE.LinearFilter;
          tex.magFilter = THREE.LinearFilter;
        }
      }
    }
  );

  const frontShaderArgs = useMemo(
    () => ({
      transparent: true,
      side: THREE.FrontSide,
      uniforms: {
        uTexture: { value: frontTex },
        uReliefDepth: { value: 0.08 },
        uMode: { value: 0 },
        uTime: { value: 0 },
      },
      vertexShader: AVATAR_VERTEX_SHADER,
      fragmentShader: AVATAR_FRAGMENT_SHADER,
    }),
    [frontTex]
  );

  const backShaderArgs = useMemo(
    () => ({
      transparent: true,
      side: THREE.FrontSide,
      uniforms: {
        uTexture: { value: backTex },
        uReliefDepth: { value: 0.08 },
        uMode: { value: 0 },
        uTime: { value: 0 },
      },
      vertexShader: AVATAR_VERTEX_SHADER,
      fragmentShader: AVATAR_FRAGMENT_SHADER,
    }),
    [backTex]
  );

  useEffect(() => {
    const modeIndex =
      mode === "clay" ? 1 : mode === "hologram" ? 2 : mode === "wireframe" ? 3 : 0;
    if (frontMatRef.current) {
      frontMatRef.current.uniforms.uMode.value = modeIndex;
    }
    if (backMatRef.current) {
      backMatRef.current.uniforms.uMode.value = modeIndex;
    }
  }, [mode]);

  // Snap explicitly to Front or Back full-body view when user clicks preset buttons
  useEffect(() => {
    if (cameraPreset.seq === 0) return;
    const zSign = cameraPreset.view === "back" ? -1 : 1;
    camera.position.set(0, 0.16, zSign * zoomDistance);
    if (controlsRef.current) {
      controlsRef.current.target.set(0, -0.08, 0);
      controlsRef.current.update();
    }
  }, [cameraPreset, zoomDistance, camera]);

  // Apply zoom adjustments along current camera direction
  useEffect(() => {
    const target = controlsRef.current?.target ?? new THREE.Vector3(0, -0.08, 0);
    const dir = camera.position.clone().sub(target).normalize();
    camera.position.copy(target).add(dir.multiplyScalar(zoomDistance));
    controlsRef.current?.update();
  }, [zoomDistance, camera]);

  useFrame((state) => {
    if (frontMatRef.current) {
      frontMatRef.current.uniforms.uTime.value = state.clock.elapsedTime;
    }
    if (backMatRef.current) {
      backMatRef.current.uniforms.uTime.value = state.clock.elapsedTime;
    }
  });

  const isWireframe = mode === "wireframe";

  return (
    <>
      <OrbitControls
        ref={controlsRef}
        target={[0, -0.08, 0]}
        autoRotate={autoRotate && !reducedMotion}
        autoRotateSpeed={1.55}
        enablePan={false}
        enableZoom
        minDistance={3.9}
        maxDistance={7.6}
        enableDamping
        dampingFactor={0.07}
        minPolarAngle={Math.PI / 2 - 0.52}
        maxPolarAngle={Math.PI / 2 + 0.25}
      />

      <group position={[0, 0.06, 0]}>
        {/* Front-facing full-body 3D avatar mesh */}
        <mesh position={[0, 0.12, 0.001]}>
          <planeGeometry args={[2.56, 3.42, 128, 128]} />
          <shaderMaterial ref={frontMatRef} args={[frontShaderArgs]} />
        </mesh>

        {/* Rear-facing 180° full-body 3D avatar mesh */}
        <mesh position={[0, 0.12, -0.001]} rotation={[0, Math.PI, 0]}>
          <planeGeometry args={[2.56, 3.42, 128, 128]} />
          <shaderMaterial ref={backMatRef} args={[backShaderArgs]} />
        </mesh>

        {/* Swirling electric-blue holographic energy ribbons */}
        <GlowingSpiralRibbons reducedMotion={reducedMotion} />

        {/* Contact shadow directly under sneakers */}
        <mesh position={[0, -1.42, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.92, 48]} />
          <meshBasicMaterial color="#02040a" transparent opacity={0.7} />
        </mesh>

        {/* Multi-tiered Glowing Neon-Blue Pedestal matching reference */}
        {/* Tier 1 (Top platform) */}
        <mesh position={[0, -1.49, 0]}>
          <cylinderGeometry args={[1.38, 1.44, 0.1, 64]} />
          <meshStandardMaterial
            color="#0a1124"
            metalness={0.9}
            roughness={0.2}
            wireframe={isWireframe}
          />
        </mesh>
        <mesh position={[0, -1.44, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[1.38, 0.02, 16, 96]} />
          <meshStandardMaterial
            color="#60a5fa"
            emissive="#3b82f6"
            emissiveIntensity={2.0}
          />
        </mesh>

        {/* Tier 2 (Middle step) */}
        <mesh position={[0, -1.61, 0]}>
          <cylinderGeometry args={[1.66, 1.72, 0.12, 64]} />
          <meshStandardMaterial
            color="#070d1c"
            metalness={0.9}
            roughness={0.22}
            wireframe={isWireframe}
          />
        </mesh>
        <mesh position={[0, -1.55, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[1.66, 0.022, 16, 96]} />
          <meshStandardMaterial
            color="#38bdf8"
            emissive="#2563eb"
            emissiveIntensity={2.2}
          />
        </mesh>

        {/* Tier 3 (Wide outer base) */}
        <mesh position={[0, -1.73, 0]}>
          <cylinderGeometry args={[1.96, 2.04, 0.12, 64]} />
          <meshStandardMaterial
            color="#050914"
            metalness={0.9}
            roughness={0.25}
            wireframe={isWireframe}
          />
        </mesh>
        <mesh position={[0, -1.67, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[1.96, 0.018, 16, 96]} />
          <meshStandardMaterial
            color="#60a5fa"
            emissive="#3b82f6"
            emissiveIntensity={1.6}
          />
        </mesh>
      </group>

      {/* Subtle architectural floor grid & ambient outer ring */}
      <group position={[0, -1.74, 0]}>
        <gridHelper args={[16, 28, "#2563eb", "#0f172a"]} />
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.005, 0]}>
          <ringGeometry args={[2.15, 2.65, 64]} />
          <meshBasicMaterial
            color="#3b82f6"
            transparent
            opacity={0.14}
            side={THREE.DoubleSide}
          />
        </mesh>
      </group>
    </>
  );
}

class CanvasErrorBoundary extends Component<
  { children: React.ReactNode; fallback: React.ReactNode },
  { hasError: boolean }
> {
  constructor(props: { children: React.ReactNode; fallback: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) return this.props.fallback;
    return this.props.children;
  }
}

function StaticFallbackAvatar() {
  return (
    <div className="relative flex h-full w-full items-center justify-center p-6">
      <div className="relative aspect-[3/4] w-full max-w-[300px] overflow-hidden rounded-2xl">
        <Image
          src="/images/puvinkumar-avatar.png"
          alt="Full-body 3D avatar of Puvinkumar S"
          fill
          className="object-contain"
          preload
        />
      </div>
    </div>
  );
}

export default function HeroScene(props: SceneProps) {
  return (
    <CanvasErrorBoundary fallback={<StaticFallbackAvatar />}>
      <div
        role="img"
        aria-label="Interactive 360-degree full-body 3D avatar of Puvinkumar S"
        className="h-full w-full cursor-grab active:cursor-grabbing"
      >
        <Suspense fallback={<StaticFallbackAvatar />}>
          <Canvas
            dpr={[1, 2]}
            camera={{ position: [0, 0.16, 5.65], fov: 40 }}
            gl={{
              antialias: true,
              alpha: true,
              powerPreference: "high-performance",
            }}
          >
            <ambientLight intensity={0.65} />
            <directionalLight
              position={[4, 6, 5]}
              intensity={2.2}
              color="#eef2ff"
            />
            <pointLight position={[-4, 2, 3]} intensity={2.2} color="#3b82f6" />
            <pointLight position={[4, -2, -3]} intensity={2.0} color="#60a5fa" />
            <AvatarModel {...props} />
          </Canvas>
        </Suspense>
      </div>
    </CanvasErrorBoundary>
  );
}
