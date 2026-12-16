"use client";

import React, {
  Component,
  Suspense,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import Image from "next/image";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { OrbitControls, useTexture } from "@react-three/drei";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import * as THREE from "three";
import {
  Box,
  Pause,
  Play,
  RefreshCw,
  RotateCcw,
  ZoomIn,
  ZoomOut,
} from "lucide-react";

export type ViewerMode = "avatar" | "clay" | "hologram" | "wireframe";

interface SceneProps {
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

    // Mask using true PNG alpha channel; feather subtly near alpha edge so front & back seams meet cleanly
    float mask = smoothstep(0.15, 0.85, tex.a);

    // Subtle convex body curvature in +Z for natural 3D volume from front and back
    float centerCurve = cos((uv.x - 0.5) * 1.45) * 0.12 * mask;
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
      color = mix(vec3(0.18, 0.19, 0.23), vec3(0.86, 0.87, 0.92), clay);
    } else if (uMode == 2) {
      // Electric-blue / cyan holographic scan mode
      float scan = 0.82 + 0.18 * sin(vUv.y * 120.0 - uTime * 4.0);
      vec3 holoBase = mix(vec3(0.06, 0.20, 0.48), vec3(0.42, 0.76, 1.0), vLum);
      color = holoBase * scan * 1.15;
    } else if (uMode == 3) {
      // Silhouette-masked topological wireframe mesh mode
      vec2 grid = abs(fract(vUv * vec2(44.0, 58.0) - 0.5) - 0.5);
      float lineX = 1.0 - smoothstep(0.0, 0.12, grid.x);
      float lineY = 1.0 - smoothstep(0.0, 0.12, grid.y);
      float contour = 1.0 - smoothstep(0.0, 0.12, abs(fract(vLum * 14.0) - 0.5));
      float wire = max(max(lineX, lineY), contour * 0.75);
      vec3 meshBg = vec3(0.03, 0.06, 0.13) * (0.4 + vLum * 0.6);
      vec3 meshLine = mix(vec3(0.23, 0.51, 0.96), vec3(0.65, 0.55, 0.98), vUv.y);
      color = mix(meshBg, meshLine * (0.7 + vLum * 0.7), wire);
      alpha *= mix(0.35, 1.0, wire);
    } else {
      // Natural stylized 3D avatar with subtle studio clarity
      color = tex.rgb * 1.03;
    }

    gl_FragColor = vec4(color, alpha);
  }
`;

interface AvatarStageProps {
  mode: ViewerMode;
  autoRotate: boolean;
  zoomDistance: number;
  resetSignal: number;
  flipSignal: number;
  reducedMotion: boolean;
}

function AvatarModel({
  mode,
  autoRotate,
  zoomDistance,
  resetSignal,
  flipSignal,
  reducedMotion,
}: AvatarStageProps) {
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
        uReliefDepth: { value: 0.2 },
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
        uReliefDepth: { value: 0.2 },
        uMode: { value: 0 },
        uTime: { value: 0 },
      },
      vertexShader: AVATAR_VERTEX_SHADER,
      fragmentShader: AVATAR_FRAGMENT_SHADER,
    }),
    [backTex]
  );

  // Sync shader mode uniform across front and back meshes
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

  // Reset camera to front full-body showcase angle
  useEffect(() => {
    if (resetSignal === 0) return;
    camera.position.set(0, 0.12, 5.45);
    if (controlsRef.current) {
      controlsRef.current.target.set(0, -0.04, 0);
      controlsRef.current.update();
    }
  }, [resetSignal, camera]);

  // Flip camera 180 degrees around Y to inspect Front <-> Back full-body avatar directly
  useEffect(() => {
    if (flipSignal === 0) return;
    const target = controlsRef.current?.target ?? new THREE.Vector3(0, -0.04, 0);
    const offset = camera.position.clone().sub(target);
    offset.x = -offset.x;
    offset.z = -offset.z;
    camera.position.copy(target).add(offset);
    controlsRef.current?.update();
  }, [flipSignal, camera]);

  // Apply zoom button changes cleanly along current camera look direction
  useEffect(() => {
    const target = controlsRef.current?.target ?? new THREE.Vector3(0, -0.04, 0);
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
        target={[0, -0.04, 0]}
        autoRotate={autoRotate && !reducedMotion}
        autoRotateSpeed={1.65}
        enablePan={false}
        enableZoom
        minDistance={3.6}
        maxDistance={7.6}
        enableDamping
        dampingFactor={0.07}
        minPolarAngle={Math.PI / 2 - 0.55}
        maxPolarAngle={Math.PI / 2 + 0.3}
      />

      <group position={[0, 0.04, 0]}>
        {/* Front-facing full-body 3D avatar mesh */}
        <mesh position={[0, 0.1, 0.008]}>
          <planeGeometry args={[2.56, 3.42, 128, 128]} />
          <shaderMaterial ref={frontMatRef} args={[frontShaderArgs]} />
        </mesh>

        {/* Rear-facing 180° full-body 3D avatar mesh (shows real back avatar instead of mirrored front) */}
        <mesh position={[0, 0.1, -0.008]} rotation={[0, Math.PI, 0]}>
          <planeGeometry args={[2.56, 3.42, 128, 128]} />
          <shaderMaterial ref={backMatRef} args={[backShaderArgs]} />
        </mesh>

        {/* Subtle contact shadow right beneath sneakers on turntable */}
        <mesh position={[0, -1.44, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.88, 48]} />
          <meshBasicMaterial color="#020305" transparent opacity={0.62} />
        </mesh>

        {/* 3D Turntable Plinth Disc directly beneath sneakers */}
        <mesh position={[0, -1.51, 0]} receiveShadow>
          <cylinderGeometry args={[1.48, 1.64, 0.12, 48]} />
          <meshStandardMaterial
            color="#0d111a"
            metalness={0.85}
            roughness={0.25}
            wireframe={isWireframe}
          />
        </mesh>

        {/* Glowing turntable accent ring */}
        <mesh position={[0, -1.45, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[1.49, 0.015, 16, 96]} />
          <meshStandardMaterial
            color={mode === "hologram" || isWireframe ? "#38bdf8" : "#60a5fa"}
            emissive={mode === "hologram" || isWireframe ? "#3b82f6" : "#2563eb"}
            emissiveIntensity={1.2}
          />
        </mesh>
      </group>

      {/* 3D Model Viewer Perspective Grid Floor */}
      <group position={[0, -1.59, 0]}>
        <gridHelper args={[14, 24, "#3b82f6", "#1e293b"]} />
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]}>
          <ringGeometry args={[1.68, 2.45, 64]} />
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

const VIEW_MODES: { id: ViewerMode; label: string }[] = [
  { id: "avatar", label: "Avatar" },
  { id: "clay", label: "Clay" },
  { id: "hologram", label: "Holo" },
  { id: "wireframe", label: "Mesh" },
];

export default function HeroScene({ reducedMotion }: SceneProps) {
  const [mode, setMode] = useState<ViewerMode>("avatar");
  const [autoRotate, setAutoRotate] = useState(!reducedMotion);
  const [zoomDistance, setZoomDistance] = useState(5.45);
  const [resetSignal, setResetSignal] = useState(0);
  const [flipSignal, setFlipSignal] = useState(0);

  const handleZoomIn = () =>
    setZoomDistance((prev) => Math.max(3.8, Number((prev - 0.45).toFixed(2))));
  const handleZoomOut = () =>
    setZoomDistance((prev) => Math.min(7.2, Number((prev + 0.45).toFixed(2))));
  const handleReset = () => {
    setZoomDistance(5.45);
    setMode("avatar");
    setResetSignal((n) => n + 1);
  };

  return (
    <div className="relative flex h-full w-full flex-col">
      {/* Top 3D Viewer Toolbar */}
      <div className="z-10 flex flex-wrap items-center justify-between gap-2 px-4 pt-3.5 sm:px-5">
        <div className="flex items-center gap-2 font-mono text-[10px] tracking-widest text-zinc-300 uppercase">
          <Box className="h-3.5 w-3.5 text-blue-400" aria-hidden="true" />
          <span>360° Avatar Showcase</span>
        </div>

        {/* Viewing Mode Switcher */}
        <div
          role="group"
          aria-label="3D model shader view modes"
          className="flex items-center gap-1 rounded-xl border border-white/10 bg-[#050507]/85 p-1 backdrop-blur-sm"
        >
          {VIEW_MODES.map((m) => {
            const active = mode === m.id;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => setMode(m.id)}
                aria-pressed={active}
                className={`rounded-lg px-2.5 py-1 font-mono text-[10px] tracking-wide uppercase transition-colors ${
                  active
                    ? "bg-blue-600 text-white"
                    : "text-zinc-400 hover:text-white"
                }`}
              >
                {m.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main 3D Canvas */}
      <div className="relative min-h-0 flex-1">
        <CanvasErrorBoundary fallback={<StaticFallbackAvatar />}>
          <div
            role="img"
            aria-label="Interactive 360-degree full-body 3D avatar of Puvinkumar S"
            className="h-full w-full cursor-grab active:cursor-grabbing"
          >
            <Suspense fallback={<StaticFallbackAvatar />}>
              <Canvas
                dpr={[1, 2]}
                camera={{ position: [0, 0.12, 5.45], fov: 40 }}
                gl={{
                  antialias: true,
                  alpha: true,
                  powerPreference: "high-performance",
                }}
              >
                <ambientLight intensity={0.62} />
                <directionalLight
                  position={[4, 6, 5]}
                  intensity={2.2}
                  color="#eef2ff"
                />
                <pointLight
                  position={[-4, 2, 3]}
                  intensity={2.0}
                  color="#3b82f6"
                />
                <pointLight
                  position={[4, -2, -3]}
                  intensity={1.8}
                  color="#8b5cf6"
                />
                <AvatarModel
                  mode={mode}
                  autoRotate={autoRotate}
                  zoomDistance={zoomDistance}
                  resetSignal={resetSignal}
                  flipSignal={flipSignal}
                  reducedMotion={reducedMotion}
                />
              </Canvas>
            </Suspense>
          </div>
        </CanvasErrorBoundary>

        {/* Curved 360° Orbit Graphic Overlay */}
        <svg
          viewBox="0 0 320 44"
          fill="none"
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-1 mx-auto h-7 w-64 opacity-70"
        >
          <path
            d="M36 16 C12 24, 52 34, 160 34 C268 34, 308 24, 284 16"
            stroke="rgba(255,255,255,0.45)"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeDasharray="4 4"
          />
          <path
            d="M276 11 L286 16 L278 22"
            stroke="#60A5FA"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>

      {/* Bottom Interactive 3D Viewing Controls */}
      <div className="z-10 flex flex-wrap items-center justify-between gap-2 border-t border-white/8 bg-[#050507]/75 px-4 py-2.5 backdrop-blur-sm sm:px-5">
        <span className="font-mono text-[10px] tracking-wider text-zinc-400 uppercase">
          360° Drag · Front &amp; Back View
        </span>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setFlipSignal((n) => n + 1)}
            aria-label="Flip 180 degrees to inspect front or back"
            title="Flip 180° (Front / Back)"
            className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-white/12 bg-white/4 px-2.5 font-mono text-[10px] text-zinc-200 uppercase transition-colors hover:border-blue-400/50 hover:text-white"
          >
            <RefreshCw className="h-3 w-3 text-blue-400" aria-hidden="true" />
            <span>180°</span>
          </button>

          <button
            type="button"
            onClick={() => setAutoRotate((prev) => !prev)}
            aria-label={autoRotate ? "Pause 360° orbit" : "Start 360° orbit"}
            title={autoRotate ? "Pause 360° orbit" : "Start 360° orbit"}
            className={`inline-flex h-8 items-center gap-1.5 rounded-lg border px-2.5 font-mono text-[10px] uppercase transition-colors ${
              autoRotate
                ? "border-blue-400/45 bg-blue-500/15 text-blue-200"
                : "border-white/12 bg-white/4 text-zinc-300 hover:text-white"
            }`}
          >
            {autoRotate ? (
              <Pause className="h-3 w-3" aria-hidden="true" />
            ) : (
              <Play className="h-3 w-3" aria-hidden="true" />
            )}
            <span>360°</span>
          </button>

          <button
            type="button"
            onClick={handleZoomIn}
            aria-label="Zoom in 3D model"
            title="Zoom in"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/12 bg-white/4 text-zinc-300 transition-colors hover:border-blue-400/50 hover:text-white"
          >
            <ZoomIn className="h-3.5 w-3.5" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={handleZoomOut}
            aria-label="Zoom out 3D model"
            title="Zoom out"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/12 bg-white/4 text-zinc-300 transition-colors hover:border-blue-400/50 hover:text-white"
          >
            <ZoomOut className="h-3.5 w-3.5" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={handleReset}
            aria-label="Reset 3D camera view"
            title="Reset view"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/12 bg-white/4 text-zinc-300 transition-colors hover:border-blue-400/50 hover:text-white"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}
