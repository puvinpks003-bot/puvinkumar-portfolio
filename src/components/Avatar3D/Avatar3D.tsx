"use client";

import React, { Component, Suspense, useEffect, useMemo, useRef } from "react";
import Image from "next/image";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import {
  Environment,
  Lightformer,
  MeshReflectorMaterial,
  OrbitControls,
} from "@react-three/drei";
import { Bloom, EffectComposer } from "@react-three/postprocessing";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import * as THREE from "three";
import type { AvatarRenderMode } from "@/hooks/useAvatarControls";
import type { CameraViewTarget } from "@/hooks/useAvatarRotation";

interface Avatar3DProps {
  mode: AvatarRenderMode;
  autoRotate: boolean;
  cameraPreset: { view: CameraViewTarget; seq: number };
  zoomDistance: number;
  reducedMotion: boolean;
  onUserInteract: () => void;
}

const HOLO_VERTEX = `
  varying vec3 vNormal;
  varying vec3 vViewPos;
  varying vec2 vUv;
  void main() {
    vUv = uv;
    vNormal = normalize(normalMatrix * normal);
    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    vViewPos = -mvPosition.xyz;
    gl_Position = projectionMatrix * mvPosition;
  }
`;

const HOLO_FRAGMENT = `
  uniform float uTime;
  varying vec3 vNormal;
  varying vec3 vViewPos;
  varying vec2 vUv;
  void main() {
    vec3 normal = normalize(vNormal);
    vec3 viewDir = normalize(vViewPos);
    float fresnel = pow(1.0 - abs(dot(normal, viewDir)), 2.1);
    float scanline = 0.72 + 0.28 * sin(vUv.y * 85.0 - uTime * 4.2);
    vec3 holoColor = mix(vec3(0.0, 0.42, 1.0), vec3(0.0, 0.85, 1.0), fresnel);
    float alpha = clamp(0.28 + fresnel * 0.72, 0.28, 0.96) * scanline;
    gl_FragColor = vec4(holoColor * (1.05 + fresnel * 0.8), alpha);
  }
`;

function GlowingOrbitTrails({ reducedMotion }: { reducedMotion: boolean }) {
  const spiralRef = useRef<THREE.Group>(null);

  const { tube1, tube2 } = useMemo(() => {
    const buildHelix = (phase: number, yStart: number, yEnd: number) => {
      const pts: THREE.Vector3[] = [];
      const steps = 80;
      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const angle = phase + t * Math.PI * 3.2;
        const radius = 1.28 + Math.sin(t * Math.PI) * 0.28;
        const y = THREE.MathUtils.lerp(yStart, yEnd, t);
        pts.push(
          new THREE.Vector3(Math.cos(angle) * radius, y, Math.sin(angle) * radius)
        );
      }
      return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 88, 0.011, 8, false);
    };

    return {
      tube1: buildHelix(0, -1.05, 0.95),
      tube2: buildHelix(Math.PI, -0.85, 0.72),
    };
  }, []);

  useFrame((_, delta) => {
    if (reducedMotion || !spiralRef.current) return;
    spiralRef.current.rotation.y += delta * 0.3;
  });

  return (
    <group ref={spiralRef}>
      <mesh geometry={tube1}>
        <meshBasicMaterial color="#00CFFF" transparent opacity={0.58} />
      </mesh>
      <mesh geometry={tube2}>
        <meshBasicMaterial color="#006BFF" transparent opacity={0.42} />
      </mesh>
    </group>
  );
}

function AmbientParticles({ reducedMotion }: { reducedMotion: boolean }) {
  const pointsRef = useRef<THREE.Points>(null);

  const positions = useMemo(() => {
    const count = 120;
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const angle = i * 2.39996;
      const radius = 1.3 + (i % 7) * 0.26;
      arr[i * 3] = Math.cos(angle) * radius;
      arr[i * 3 + 1] = -1.2 + ((i * 19) % 100) * 0.028;
      arr[i * 3 + 2] = Math.sin(angle) * radius;
    }
    return arr;
  }, []);

  useFrame((_, delta) => {
    if (reducedMotion || !pointsRef.current) return;
    pointsRef.current.rotation.y -= delta * 0.08;
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial
        color="#00CFFF"
        size={0.035}
        sizeAttenuation
        transparent
        opacity={0.72}
      />
    </points>
  );
}

function FullBodySculptedAvatar({
  mode,
  reducedMotion,
}: {
  mode: AvatarRenderMode;
  reducedMotion: boolean;
}) {
  const rootRef = useRef<THREE.Group>(null);
  const holoMatRef = useRef<THREE.ShaderMaterial>(null);

  const holoArgs = useMemo(
    () => ({
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      uniforms: {
        uTime: { value: 0 },
      },
      vertexShader: HOLO_VERTEX,
      fragmentShader: HOLO_FRAGMENT,
    }),
    []
  );

  // Sculpted PBR materials for AVATAR / CLAY / MESH modes
  const materials = useMemo(() => {
    const skin = new THREE.MeshPhysicalMaterial({
      color: "#9a6847",
      roughness: 0.46,
      metalness: 0.04,
      clearcoat: 0.12,
      clearcoatRoughness: 0.55,
    });
    const hair = new THREE.MeshStandardMaterial({
      color: "#121318",
      roughness: 0.85,
      metalness: 0.05,
    });
    const beard = new THREE.MeshStandardMaterial({
      color: "#16171d",
      roughness: 0.88,
    });
    const eyeWhite = new THREE.MeshStandardMaterial({
      color: "#f8fafc",
      roughness: 0.2,
    });
    const pupil = new THREE.MeshStandardMaterial({
      color: "#15110e",
      roughness: 0.1,
      metalness: 0.2,
    });
    const jacket = new THREE.MeshStandardMaterial({
      color: "#161b26",
      roughness: 0.68,
      metalness: 0.08,
    });
    const innerTee = new THREE.MeshStandardMaterial({
      color: "#0e121b",
      roughness: 0.78,
      metalness: 0.04,
    });
    const jeans = new THREE.MeshStandardMaterial({
      color: "#1c3c72",
      roughness: 0.74,
      metalness: 0.05,
    });
    const sneakerUpper = new THREE.MeshStandardMaterial({
      color: "#111621",
      roughness: 0.52,
      metalness: 0.1,
    });
    const sneakerSole = new THREE.MeshStandardMaterial({
      color: "#e2e8f0",
      roughness: 0.45,
      metalness: 0.05,
    });
    const watch = new THREE.MeshStandardMaterial({
      color: "#0f172a",
      roughness: 0.25,
      metalness: 0.8,
      emissive: "#006BFF",
      emissiveIntensity: 0.35,
    });
    const clay = new THREE.MeshStandardMaterial({
      color: "#cfd5e1",
      roughness: 0.78,
      metalness: 0.06,
    });
    const meshWire = new THREE.MeshBasicMaterial({
      color: "#00CFFF",
      wireframe: true,
    });

    return {
      skin,
      hair,
      beard,
      eyeWhite,
      pupil,
      jacket,
      innerTee,
      jeans,
      sneakerUpper,
      sneakerSole,
      watch,
      clay,
      meshWire,
    };
  }, []);

  // Curly black hair clusters arranged naturally on crown, sides, and back of head
  const hairCurls = useMemo(
    () => [
      [0, 0.21, 0.01, 0.19],
      [-0.1, 0.2, 0.06, 0.13],
      [0.1, 0.2, 0.06, 0.13],
      [-0.17, 0.14, -0.01, 0.12],
      [0.17, 0.14, -0.01, 0.12],
      [0, 0.18, -0.11, 0.17],
      [-0.12, 0.12, -0.14, 0.14],
      [0.12, 0.12, -0.14, 0.14],
      [0, 0.04, -0.17, 0.15],
      [-0.11, 0.02, -0.16, 0.12],
      [0.11, 0.02, -0.16, 0.12],
      [-0.04, 0.24, 0.11, 0.09],
      [0.06, 0.23, 0.12, 0.09],
    ] as [number, number, number, number][],
    []
  );

  useFrame((state) => {
    if (holoMatRef.current) {
      holoMatRef.current.uniforms.uTime.value = state.clock.elapsedTime;
    }
    if (!reducedMotion && rootRef.current) {
      // Subtle natural breathing motion
      rootRef.current.position.y =
        0.04 + Math.sin(state.clock.elapsedTime * 1.8) * 0.012;
    }
  });

  const pickMat = (base: THREE.Material) => {
    if (mode === "clay") return materials.clay;
    if (mode === "mesh") return materials.meshWire;
    if (mode === "holo") return undefined;
    return base;
  };

  const renderHoloMat = () =>
    mode === "holo" ? (
      <shaderMaterial ref={holoMatRef} args={[holoArgs]} />
    ) : null;

  return (
    <group ref={rootRef} position={[0, 0.04, 0]} scale={1.06}>
      {/* ================= HEAD & FACE ================= */}
      <group position={[0, 1.16, 0]}>
        {/* Cranium / Face base */}
        <mesh
          castShadow
          receiveShadow
          scale={[0.92, 1.08, 0.96]}
          material={pickMat(materials.skin)}
        >
          <sphereGeometry args={[0.23, 36, 36]} />
          {renderHoloMat()}
        </mesh>

        {/* Left & Right Ears */}
        <mesh
          position={[-0.205, -0.01, -0.01]}
          scale={[0.45, 0.85, 0.55]}
          castShadow
          material={pickMat(materials.skin)}
        >
          <sphereGeometry args={[0.055, 16, 16]} />
          {renderHoloMat()}
        </mesh>
        <mesh
          position={[0.205, -0.01, -0.01]}
          scale={[0.45, 0.85, 0.55]}
          castShadow
          material={pickMat(materials.skin)}
        >
          <sphereGeometry args={[0.055, 16, 16]} />
          {renderHoloMat()}
        </mesh>

        {/* Sculpted Curly Hair */}
        {hairCurls.map(([x, y, z, r], i) => (
          <mesh
            key={i}
            position={[x, y, z]}
            castShadow
            material={pickMat(materials.hair)}
          >
            <sphereGeometry args={[r, 18, 18]} />
            {renderHoloMat()}
          </mesh>
        ))}

        {/* Eyes & Irises */}
        {[-0.072, 0.072].map((ex, idx) => (
          <group key={idx} position={[ex, 0.025, 0.195]}>
            <mesh scale={[1.1, 0.82, 0.6]} material={pickMat(materials.eyeWhite)}>
              <sphereGeometry args={[0.024, 16, 16]} />
              {renderHoloMat()}
            </mesh>
            <mesh position={[0, 0, 0.011]} material={pickMat(materials.pupil)}>
              <sphereGeometry args={[0.014, 14, 14]} />
              {renderHoloMat()}
            </mesh>
          </group>
        ))}

        {/* Eyebrows */}
        {[-0.075, 0.075].map((bx, idx) => (
          <mesh
            key={idx}
            position={[bx, 0.068, 0.198]}
            rotation={[0, 0, idx === 0 ? 0.08 : -0.08]}
            material={pickMat(materials.beard)}
          >
            <capsuleGeometry args={[0.01, 0.045, 6, 12]} />
            {renderHoloMat()}
          </mesh>
        ))}

        {/* Nose */}
        <mesh
          position={[0, -0.015, 0.222]}
          rotation={[0.25, 0, 0]}
          material={pickMat(materials.skin)}
        >
          <capsuleGeometry args={[0.02, 0.042, 8, 14]} />
          {renderHoloMat()}
        </mesh>

        {/* Mustache */}
        <mesh
          position={[0, -0.068, 0.212]}
          rotation={[0, 0, Math.PI / 2]}
          scale={[0.75, 1, 0.7]}
          material={pickMat(materials.beard)}
        >
          <capsuleGeometry args={[0.014, 0.075, 8, 14]} />
          {renderHoloMat()}
        </mesh>

        {/* Neatly Trimmed Beard Jawline Wrap */}
        <mesh
          position={[0, -0.105, 0.07]}
          scale={[0.96, 0.92, 1.02]}
          castShadow
          material={pickMat(materials.beard)}
        >
          <sphereGeometry args={[0.175, 24, 24, 0, Math.PI * 2, Math.PI * 0.48, Math.PI * 0.52]} />
          {renderHoloMat()}
        </mesh>

        {/* Neck */}
        <mesh
          position={[0, -0.24, -0.01]}
          castShadow
          material={pickMat(materials.skin)}
        >
          <cylinderGeometry args={[0.082, 0.095, 0.16, 20]} />
          {renderHoloMat()}
        </mesh>
      </group>

      {/* ================= TORSO: BLACK JACKET + BLACK INNER TEE ================= */}
      <group position={[0, 0.56, 0]}>
        {/* Inner black crew-neck T-shirt core */}
        <mesh
          position={[0, 0, 0.01]}
          scale={[1.05, 1.0, 0.68]}
          castShadow
          receiveShadow
          material={pickMat(materials.innerTee)}
        >
          <cylinderGeometry args={[0.255, 0.235, 0.68, 28]} />
          {renderHoloMat()}
        </mesh>

        {/* Back & Side Casual Black Jacket Shell */}
        <mesh
          position={[0, 0, -0.025]}
          scale={[1.18, 1.02, 0.74]}
          castShadow
          receiveShadow
          material={pickMat(materials.jacket)}
        >
          <cylinderGeometry
            args={[0.268, 0.255, 0.69, 28, 1, false, Math.PI * 0.22, Math.PI * 1.56]}
          />
          {renderHoloMat()}
        </mesh>

        {/* Left & Right Front Open Jacket Panels */}
        <mesh
          position={[-0.17, 0.005, 0.095]}
          rotation={[0, 0.16, 0]}
          castShadow
          receiveShadow
          material={pickMat(materials.jacket)}
        >
          <boxGeometry args={[0.21, 0.68, 0.14]} />
          {renderHoloMat()}
        </mesh>
        <mesh
          position={[0.17, 0.005, 0.095]}
          rotation={[0, -0.16, 0]}
          castShadow
          receiveShadow
          material={pickMat(materials.jacket)}
        >
          <boxGeometry args={[0.21, 0.68, 0.14]} />
          {renderHoloMat()}
        </mesh>

        {/* Jacket Collar */}
        <mesh
          position={[0, 0.345, -0.01]}
          rotation={[Math.PI / 2, 0, 0]}
          scale={[1.15, 0.9, 1]}
          castShadow
          material={pickMat(materials.jacket)}
        >
          <torusGeometry args={[0.14, 0.036, 14, 32, Math.PI * 1.35]} />
          {renderHoloMat()}
        </mesh>

        {/* Pelvis / Jeans Waistband */}
        <mesh
          position={[0, -0.36, 0]}
          scale={[1.08, 1, 0.7]}
          castShadow
          receiveShadow
          material={pickMat(materials.jeans)}
        >
          <cylinderGeometry args={[0.238, 0.235, 0.16, 26]} />
          {renderHoloMat()}
        </mesh>
      </group>

      {/* ================= ARMS: RIGHT HAND IN POCKET, LEFT RELAXED ================= */}
      {/* Right Arm (Viewer's left: -X, hand tucked casually in jeans pocket) */}
      <group position={[-0.31, 0.84, 0]}>
        <mesh castShadow material={pickMat(materials.jacket)}>
          <sphereGeometry args={[0.095, 18, 18]} />
          {renderHoloMat()}
        </mesh>
        {/* Upper arm angled slightly outward */}
        <mesh
          position={[-0.045, -0.17, -0.01]}
          rotation={[0.06, 0, -0.18]}
          castShadow
          material={pickMat(materials.jacket)}
        >
          <capsuleGeometry args={[0.075, 0.28, 10, 18]} />
          {renderHoloMat()}
        </mesh>
        {/* Forearm angled inward toward front pocket */}
        <mesh
          position={[-0.01, -0.44, 0.065]}
          rotation={[-0.32, 0, 0.28]}
          castShadow
          material={pickMat(materials.jacket)}
        >
          <capsuleGeometry args={[0.068, 0.26, 10, 18]} />
          {renderHoloMat()}
        </mesh>
        {/* Wrist / Hand entering pocket */}
        <mesh
          position={[0.065, -0.58, 0.115]}
          scale={[0.85, 1.0, 0.7]}
          material={pickMat(materials.skin)}
        >
          <sphereGeometry args={[0.052, 14, 14]} />
          {renderHoloMat()}
        </mesh>
      </group>

      {/* Left Arm (Viewer's right: +X, natural relaxed stance with smartwatch) */}
      <group position={[0.31, 0.84, 0]}>
        <mesh castShadow material={pickMat(materials.jacket)}>
          <sphereGeometry args={[0.095, 18, 18]} />
          {renderHoloMat()}
        </mesh>
        <mesh
          position={[0.042, -0.18, 0]}
          rotation={[0.04, 0, 0.14]}
          castShadow
          material={pickMat(materials.jacket)}
        >
          <capsuleGeometry args={[0.075, 0.29, 10, 18]} />
          {renderHoloMat()}
        </mesh>
        <mesh
          position={[0.075, -0.46, 0.028]}
          rotation={[-0.1, 0, 0.04]}
          castShadow
          material={pickMat(materials.jacket)}
        >
          <capsuleGeometry args={[0.068, 0.27, 10, 18]} />
          {renderHoloMat()}
        </mesh>
        {/* Smartwatch */}
        <mesh
          position={[0.08, -0.61, 0.04]}
          rotation={[0.1, 0, 0]}
          material={pickMat(materials.watch)}
        >
          <cylinderGeometry args={[0.064, 0.064, 0.032, 18]} />
          {renderHoloMat()}
        </mesh>
        {/* Relaxed Hand */}
        <mesh
          position={[0.082, -0.69, 0.045]}
          scale={[0.78, 1.15, 0.65]}
          castShadow
          material={pickMat(materials.skin)}
        >
          <sphereGeometry args={[0.058, 16, 16]} />
          {renderHoloMat()}
        </mesh>
      </group>

      {/* ================= LEGS: DARK BLUE SLIM JEANS ================= */}
      {/* Right Leg (-X) */}
      <group position={[-0.125, 0.14, 0]}>
        {/* Thigh */}
        <mesh
          position={[-0.01, -0.26, 0.01]}
          rotation={[0.02, 0, -0.04]}
          castShadow
          receiveShadow
          material={pickMat(materials.jeans)}
        >
          <capsuleGeometry args={[0.102, 0.42, 12, 20]} />
          {renderHoloMat()}
        </mesh>
        {/* Calf / Lower leg */}
        <mesh
          position={[-0.028, -0.74, 0]}
          rotation={[0, 0, -0.02]}
          castShadow
          receiveShadow
          material={pickMat(materials.jeans)}
        >
          <capsuleGeometry args={[0.084, 0.44, 12, 20]} />
          {renderHoloMat()}
        </mesh>
      </group>

      {/* Left Leg (+X) */}
      <group position={[0.125, 0.14, 0]}>
        <mesh
          position={[0.01, -0.26, 0.01]}
          rotation={[0.02, 0, 0.04]}
          castShadow
          receiveShadow
          material={pickMat(materials.jeans)}
        >
          <capsuleGeometry args={[0.102, 0.42, 12, 20]} />
          {renderHoloMat()}
        </mesh>
        <mesh
          position={[0.028, -0.74, 0]}
          rotation={[0, 0, 0.02]}
          castShadow
          receiveShadow
          material={pickMat(materials.jeans)}
        >
          <capsuleGeometry args={[0.084, 0.44, 12, 20]} />
          {renderHoloMat()}
        </mesh>
      </group>

      {/* ================= BLACK SNEAKERS WITH WHITE SOLES ================= */}
      {[
        { x: -0.155, rotY: 0.14 },
        { x: 0.155, rotY: -0.14 },
      ].map((foot, idx) => (
        <group
          key={idx}
          position={[foot.x, -0.96, 0.045]}
          rotation={[0, foot.rotY, 0]}
        >
          {/* Sneaker upper */}
          <mesh
            position={[0, 0.035, 0.03]}
            scale={[0.92, 0.72, 1.65]}
            castShadow
            receiveShadow
            material={pickMat(materials.sneakerUpper)}
          >
            <capsuleGeometry args={[0.088, 0.09, 10, 18]} />
            {renderHoloMat()}
          </mesh>
          {/* Crisp white sole */}
          <mesh
            position={[0, -0.022, 0.03]}
            scale={[0.98, 0.42, 1.72]}
            castShadow
            receiveShadow
            material={pickMat(materials.sneakerSole)}
          >
            <cylinderGeometry args={[0.092, 0.095, 0.085, 22]} />
            {renderHoloMat()}
          </mesh>
        </group>
      ))}
    </group>
  );
}

function AvatarStage({
  mode,
  autoRotate,
  cameraPreset,
  zoomDistance,
  reducedMotion,
  onUserInteract,
}: Avatar3DProps) {
  const controlsRef = useRef<OrbitControlsImpl>(null);
  const { camera } = useThree();

  // Smooth camera target interpolation for Front / Back snaps
  const desiredCamPos = useRef<THREE.Vector3 | null>(null);

  useEffect(() => {
    if (cameraPreset.seq === 0) return;
    const zSign = cameraPreset.view === "back" ? -1 : 1;
    desiredCamPos.current = new THREE.Vector3(0, 0.2, zSign * zoomDistance);
  }, [cameraPreset, zoomDistance]);

  useEffect(() => {
    if (desiredCamPos.current) return;
    const target = controlsRef.current?.target ?? new THREE.Vector3(0, 0.02, 0);
    const dir = camera.position.clone().sub(target).normalize();
    camera.position.copy(target).add(dir.multiplyScalar(zoomDistance));
    controlsRef.current?.update();
  }, [zoomDistance, camera]);

  useFrame(() => {
    if (desiredCamPos.current) {
      camera.position.lerp(desiredCamPos.current, 0.14);
      controlsRef.current?.update();
      if (camera.position.distanceTo(desiredCamPos.current) < 0.03) {
        camera.position.copy(desiredCamPos.current);
        desiredCamPos.current = null;
        controlsRef.current?.update();
      }
    }
  });

  const isMesh = mode === "mesh";

  return (
    <>
      <OrbitControls
        ref={controlsRef}
        target={[0, 0.02, 0]}
        autoRotate={autoRotate && !reducedMotion}
        autoRotateSpeed={1.6}
        enablePan={false}
        enableZoom
        minDistance={3.9}
        maxDistance={7.6}
        enableDamping
        dampingFactor={0.07}
        minPolarAngle={Math.PI / 2 - 0.52}
        maxPolarAngle={Math.PI / 2 + 0.22}
        onStart={() => {
          desiredCamPos.current = null;
          onUserInteract();
        }}
      />

      {/* Procedural HDR Studio Environment Lighting */}
      <Environment resolution={256} frames={1}>
        <Lightformer
          form="rect"
          intensity={2.4}
          color="#e0f2fe"
          position={[3, 4, 4]}
          scale={[6, 4, 1]}
          target={[0, 0, 0]}
        />
        <Lightformer
          form="rect"
          intensity={1.8}
          color="#006BFF"
          position={[-4, 2, -2]}
          scale={[5, 5, 1]}
          target={[0, 0, 0]}
        />
        <Lightformer
          form="rect"
          intensity={1.4}
          color="#7548FF"
          position={[4, 1, -3]}
          scale={[5, 4, 1]}
          target={[0, 0, 0]}
        />
      </Environment>

      {/* Studio Key, Fill & Rim Lights with Realistic Shadows */}
      <ambientLight intensity={0.45} />
      <directionalLight
        position={[3.5, 5.5, 4.5]}
        intensity={2.4}
        color="#f8fafc"
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-bias={-0.0005}
      />
      <pointLight position={[-3.5, 2.2, 2.5]} intensity={3.2} color="#006BFF" />
      <pointLight position={[3.5, 1.5, -2.5]} intensity={2.8} color="#00CFFF" />
      <pointLight position={[0, 2.8, -3.5]} intensity={2.4} color="#7548FF" />

      {/* True Articulated Full-Body 3D Character */}
      <FullBodySculptedAvatar mode={mode} reducedMotion={reducedMotion} />

      {/* Orbiting Neon Light Trails & Floating Particles */}
      <GlowingOrbitTrails reducedMotion={reducedMotion} />
      <AmbientParticles reducedMotion={reducedMotion} />

      {/* Multi-Tiered Glowing Circular Platform */}
      <group position={[0, -1.04, 0]}>
        {/* Tier 1 */}
        <mesh position={[0, -0.05, 0]} receiveShadow>
          <cylinderGeometry args={[1.28, 1.35, 0.1, 64]} />
          <meshStandardMaterial
            color="#07122a"
            metalness={0.88}
            roughness={0.22}
            wireframe={isMesh}
          />
        </mesh>
        <mesh position={[0, 0, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[1.28, 0.022, 16, 96]} />
          <meshStandardMaterial
            color="#00CFFF"
            emissive="#00CFFF"
            emissiveIntensity={2.2}
          />
        </mesh>

        {/* Tier 2 */}
        <mesh position={[0, -0.17, 0]} receiveShadow>
          <cylinderGeometry args={[1.58, 1.65, 0.12, 64]} />
          <meshStandardMaterial
            color="#050e22"
            metalness={0.9}
            roughness={0.24}
            wireframe={isMesh}
          />
        </mesh>
        <mesh position={[0, -0.11, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[1.58, 0.024, 16, 96]} />
          <meshStandardMaterial
            color="#006BFF"
            emissive="#006BFF"
            emissiveIntensity={2.4}
          />
        </mesh>

        {/* Tier 3 */}
        <mesh position={[0, -0.29, 0]} receiveShadow>
          <cylinderGeometry args={[1.88, 1.96, 0.12, 64]} />
          <meshStandardMaterial
            color="#030918"
            metalness={0.92}
            roughness={0.28}
            wireframe={isMesh}
          />
        </mesh>
        <mesh position={[0, -0.23, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[1.88, 0.018, 16, 96]} />
          <meshStandardMaterial
            color="#00CFFF"
            emissive="#006BFF"
            emissiveIntensity={1.8}
          />
        </mesh>

        {/* Reflective Dark Floor */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.355, 0]}>
          <circleGeometry args={[7.5, 64]} />
          <MeshReflectorMaterial
            blur={[280, 90]}
            resolution={512}
            mixBlur={0.9}
            mixStrength={22}
            roughness={0.78}
            depthScale={1.1}
            minDepthThreshold={0.4}
            maxDepthThreshold={1.4}
            color="#030a1c"
            metalness={0.55}
            mirror={0.35}
          />
        </mesh>
      </group>

      {/* Post-processing Bloom for Neon Pedestal & Holo Highlights */}
      {!reducedMotion && (
        <EffectComposer multisampling={0}>
          <Bloom
            mipmapBlur
            luminanceThreshold={0.9}
            luminanceSmoothing={0.25}
            intensity={0.55}
          />
        </EffectComposer>
      )}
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
          alt="Full-body 3D avatar of Puvin Kumar"
          fill
          className="object-contain"
          preload
        />
      </div>
    </div>
  );
}

export default function Avatar3D(props: Avatar3DProps) {
  return (
    <CanvasErrorBoundary fallback={<StaticFallbackAvatar />}>
      <div
        role="img"
        aria-label="Interactive 360-degree full-body 3D avatar of Puvin Kumar"
        className="h-full w-full cursor-grab active:cursor-grabbing"
      >
        <Suspense fallback={<StaticFallbackAvatar />}>
          <Canvas
            shadows
            dpr={[1, 2]}
            camera={{ position: [0, 0.2, 5.65], fov: 38 }}
            gl={{
              antialias: true,
              alpha: true,
              powerPreference: "high-performance",
            }}
          >
            <AvatarStage {...props} />
          </Canvas>
        </Suspense>
      </div>
    </CanvasErrorBoundary>
  );
}
