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
import { buildMergedAvatarAssets } from "./buildMergedAvatar";

export type ViewerMode = "avatar" | "clay" | "hologram" | "wireframe";

interface SceneProps {
  reducedMotion: boolean;
}

const AVATAR_VERTEX_SHADER = `
  attribute float aSide;
  varying vec2 vUv;
  varying float vSide;
  varying vec3 vNormalDir;
  varying vec3 vObjNormal;
  varying vec3 vViewPos;

  void main() {
    vUv = uv;
    vSide = aSide;
    vObjNormal = normalize(normal);
    vNormalDir = normalize(normalMatrix * normal);

    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    vViewPos = -mvPosition.xyz;
    gl_Position = projectionMatrix * mvPosition;
  }
`;

const AVATAR_FRAGMENT_SHADER = `
  uniform sampler2D uFrontTex;
  uniform sampler2D uBackTex;
  uniform int uMode;
  uniform float uTime;
  varying vec2 vUv;
  varying float vSide;
  varying vec3 vNormalDir;
  varying vec3 vObjNormal;
  varying vec3 vViewPos;

  void main() {
    // Near the side seam (vSide -> 0), sample slightly inward along X normal so cutout rim halos never appear
    float seamFactor = 1.0 - smoothstep(0.0, 0.45, abs(vSide));
    vec2 sampleUv = vUv;
    sampleUv.x = clamp(vUv.x - vObjNormal.x * 0.007 * seamFactor, 0.002, 0.998);

    vec4 frontSample = texture2D(uFrontTex, sampleUv);
    vec4 backSample = texture2D(uBackTex, sampleUv);

    // Weight by original opaque alpha coverage so edge contours pick real pixels before dilated fallback
    float wF = smoothstep(0.22, 0.85, frontSample.a);
    float wB = smoothstep(0.22, 0.85, backSample.a);

    // Smooth cross-fade between front (+Z) and back (-Z) across merged side profile
    float sideCoord = clamp(vSide * 0.68 + vObjNormal.z * 0.32, -1.0, 1.0);
    float sideMix = smoothstep(-0.55, 0.55, sideCoord);

    float totalF = sideMix * (0.20 + 0.80 * wF);
    float totalB = (1.0 - sideMix) * (0.20 + 0.80 * wB);
    float weightSum = max(totalF + totalB, 0.0001);

    vec3 texRgb = (frontSample.rgb * totalF + backSample.rgb * totalB) / weightSum;
    float lum = dot(texRgb, vec3(0.299, 0.587, 0.114));

    vec3 N = normalize(vNormalDir);
    vec3 V = normalize(vViewPos);
    float fresnel = pow(1.0 - clamp(abs(dot(N, V)), 0.0, 1.0), 2.2);

    vec3 keyDir = normalize(vec3(0.45, 0.72, 0.65));
    vec3 fillDir = normalize(vec3(-0.65, 0.18, 0.42));
    float keyDiff = max(dot(N, keyDir), 0.0);
    float wrapKey = dot(N, keyDir) * 0.5 + 0.5;
    float fillDiff = max(dot(N, fillDir), 0.0);

    vec3 color = texRgb;
    float alpha = 1.0;

    if (uMode == 1) {
      // Sculpted 3D studio clay mode using closed-manifold vertex normals + subtle garment relief
      float shade = 0.28 + keyDiff * 0.62 + fillDiff * 0.20 + lum * 0.12;
      vec3 clayBase = mix(vec3(0.18, 0.20, 0.25), vec3(0.87, 0.89, 0.94), clamp(shade, 0.0, 1.0));
      color = clayBase + vec3(0.14, 0.20, 0.32) * fresnel;
    } else if (uMode == 2) {
      // Electric-blue / cyan 3D holographic scan shader
      float scan = 0.80 + 0.20 * sin(vUv.y * 125.0 - uTime * 4.0);
      vec3 holoCore = mix(vec3(0.05, 0.18, 0.45), vec3(0.32, 0.74, 1.0), clamp(lum * 0.65 + keyDiff * 0.45, 0.0, 1.0));
      color = (holoCore * scan + vec3(0.36, 0.82, 1.0) * fresnel * 0.95) * 1.12;
      alpha = clamp(0.68 + fresnel * 0.32, 0.68, 1.0);
    } else if (uMode == 3) {
      // 3D topological wireframe mesh across full closed volume
      vec2 grid = abs(fract(vUv * vec2(38.0, 56.0) - 0.5) - 0.5);
      float lineX = 1.0 - smoothstep(0.0, 0.11, grid.x);
      float lineY = 1.0 - smoothstep(0.0, 0.11, grid.y);
      float ringZ = 1.0 - smoothstep(0.0, 0.12, abs(fract(vObjNormal.z * 5.0) - 0.5));
      float wire = max(max(lineX, lineY), ringZ * 0.6);
      vec3 meshBg = vec3(0.03, 0.06, 0.13) * (0.45 + keyDiff * 0.55);
      vec3 meshLine = mix(vec3(0.24, 0.54, 0.98), vec3(0.62, 0.55, 0.98), vUv.y);
      color = mix(meshBg, meshLine * (0.75 + lum * 0.55), wire) + vec3(0.22, 0.50, 0.96) * fresnel * 0.45;
      alpha = mix(0.55, 1.0, max(wire, fresnel * 0.75));
    } else {
      // Realistic merged 3D avatar with balanced studio wrap lighting + cool electric rim lighting
      float studioShade = 0.92 + wrapKey * 0.16 + fillDiff * 0.06;
      vec3 rimLight = vec3(0.24, 0.48, 0.90) * fresnel * 0.16;
      color = texRgb * studioShade + rimLight;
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
  const matRef = useRef<THREE.ShaderMaterial>(null);
  const controlsRef = useRef<OrbitControlsImpl>(null);
  const { camera } = useThree();

  const [frontTex, backTex] = useTexture([
    "/images/puvinkumar-avatar.png",
    "/images/puvinkumar-avatar-back.png",
  ]);

  const assets = useMemo(
    () =>
      buildMergedAvatarAssets(
        frontTex.image as HTMLImageElement,
        backTex.image as HTMLImageElement
      ),
    [frontTex, backTex]
  );

  useEffect(() => {
    return () => {
      assets.geometry.dispose();
      assets.frontTexture.dispose();
      assets.backTexture.dispose();
    };
  }, [assets]);

  const shaderArgs = useMemo(
    () => ({
      transparent: true,
      depthWrite: true,
      depthTest: true,
      side: THREE.FrontSide,
      uniforms: {
        uFrontTex: { value: assets.frontTexture },
        uBackTex: { value: assets.backTexture },
        uMode: { value: 0 },
        uTime: { value: 0 },
      },
      vertexShader: AVATAR_VERTEX_SHADER,
      fragmentShader: AVATAR_FRAGMENT_SHADER,
    }),
    [assets]
  );

  // Sync shader mode uniform on merged avatar mesh
  useEffect(() => {
    const modeIndex =
      mode === "clay" ? 1 : mode === "hologram" ? 2 : mode === "wireframe" ? 3 : 0;
    if (matRef.current) {
      matRef.current.uniforms.uMode.value = modeIndex;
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
    if (matRef.current) {
      matRef.current.uniforms.uTime.value = state.clock.elapsedTime;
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
        {/* Unified watertight full-body 3D avatar mesh (merged front + back body) */}
        <mesh position={[0, 0.14, 0]} geometry={assets.geometry}>
          <shaderMaterial ref={matRef} args={[shaderArgs]} />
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
