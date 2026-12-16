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
import {
  Environment,
  Lightformer,
  OrbitControls,
  useTexture,
} from "@react-three/drei";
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
import {
  createHumanAvatarTextures,
  createLoftGeometry,
  createOpenJacketGeometry,
  createSculptedHairGeometry,
  createSculptedHeadGeometry,
  createSculptedLimbGeometry,
  createSneakerPartGeometry,
} from "./buildHumanAvatar3D";

export type ViewerMode = "avatar" | "clay" | "hologram" | "wireframe";

interface SceneProps {
  reducedMotion: boolean;
}

const HOLO_VERTEX_SHADER = `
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

const HOLO_FRAGMENT_SHADER = `
  uniform float uTime;
  varying vec3 vNormal;
  varying vec3 vViewPos;
  varying vec2 vUv;

  void main() {
    vec3 N = normalize(vNormal);
    vec3 V = normalize(vViewPos);
    float fresnel = pow(1.0 - clamp(abs(dot(N, V)), 0.0, 1.0), 2.0);
    float scan = 0.78 + 0.22 * sin(vUv.y * 85.0 - uTime * 4.0);
    vec3 holoCol = mix(vec3(0.05, 0.32, 0.92), vec3(0.28, 0.84, 1.0), fresnel);
    float alpha = clamp(0.38 + fresnel * 0.62, 0.38, 0.98) * scan;
    gl_FragColor = vec4(holoCol * (1.05 + fresnel * 0.85), alpha);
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
  const bodyGroupRef = useRef<THREE.Group>(null);
  const auraGroupRef = useRef<THREE.Group>(null);
  const controlsRef = useRef<OrbitControlsImpl>(null);
  const { camera } = useThree();

  const frontTex = useTexture("/images/puvinkumar-avatar.png");

  // Procedural + face-portrait PBR textures
  const textures = useMemo(
    () => createHumanAvatarTextures(frontTex.image as HTMLImageElement),
    [frontTex]
  );

  // Sculpted anatomical geometries (~7.3-head real adult human proportions)
  const geos = useMemo(() => {
    const head = createSculptedHeadGeometry();
    const hair = createSculptedHairGeometry();

    const neck = createLoftGeometry(
      [
        { y: 0.96, cz: -0.008, rx: 0.115, rz: 0.095 },
        { y: 1.05, cz: 0.0, rx: 0.072, rz: 0.068 },
        { y: 1.16, cz: 0.006, rx: 0.068, rz: 0.068 },
        { y: 1.24, cz: 0.012, rx: 0.070, rz: 0.072 },
      ],
      24
    );

    // Inner crew-neck tee torso (solid natural chest/ribcage depth)
    const tee = createLoftGeometry(
      [
        { y: 0.03, cz: 0.0, rx: 0.200, rz: 0.148 },
        { y: 0.22, cz: 0.004, rx: 0.196, rz: 0.146 },
        { y: 0.46, cz: 0.008, rx: 0.218, rz: 0.162 },
        { y: 0.70, cz: 0.012, rx: 0.246, rz: 0.174, flattenFront: 0.08 },
        { y: 0.89, cz: 0.004, rx: 0.252, rz: 0.162 },
        { y: 0.99, cz: -0.004, rx: 0.192, rz: 0.118 },
        { y: 1.06, cz: -0.006, rx: 0.102, rz: 0.092 },
      ],
      32
    );

    // Outer open-front casual overshirt jacket (drapes cleanly outside waistband & hips)
    const jacket = createOpenJacketGeometry(
      [
        { y: 0.00, cz: 0.0, rx: 0.224, rz: 0.164 },
        { y: 0.22, cz: 0.004, rx: 0.218, rz: 0.162 },
        { y: 0.46, cz: 0.008, rx: 0.238, rz: 0.178 },
        { y: 0.70, cz: 0.012, rx: 0.266, rz: 0.190 },
        { y: 0.90, cz: 0.004, rx: 0.274, rz: 0.176 },
        { y: 0.99, cz: -0.004, rx: 0.216, rz: 0.132 },
        { y: 1.06, cz: -0.006, rx: 0.116, rz: 0.102 },
      ],
      0.34,
      32
    );

    const collar = createOpenJacketGeometry(
      [
        { y: 1.01, cz: -0.006, rx: 0.106, rz: 0.098 },
        { y: 1.09, cz: -0.010, rx: 0.098, rz: 0.092 },
      ],
      0.46,
      24
    );

    // Denim pelvis/waist bridge tucked smoothly inside jacket hem
    const pelvis = createLoftGeometry(
      [
        { y: -0.16, cz: 0.0, rx: 0.196, rz: 0.142 },
        { y: -0.04, cz: 0.0, rx: 0.210, rz: 0.150 },
        { y: 0.08, cz: 0.0, rx: 0.204, rz: 0.146 },
        { y: 0.15, cz: 0.0, rx: 0.194, rz: 0.140 },
      ],
      32
    );

    const legLeft = createSculptedLimbGeometry(
      [
        new THREE.Vector3(-0.145, -1.33, -0.015),
        new THREE.Vector3(-0.138, -1.04, -0.018),
        new THREE.Vector3(-0.128, -0.70, 0.016),
        new THREE.Vector3(-0.116, -0.34, 0.004),
        new THREE.Vector3(-0.104, -0.02, 0.0),
      ],
      [0.064, 0.080, 0.086, 0.110, 0.124],
      28,
      22
    );

    const legRight = createSculptedLimbGeometry(
      [
        new THREE.Vector3(0.145, -1.33, -0.015),
        new THREE.Vector3(0.138, -1.04, -0.018),
        new THREE.Vector3(0.128, -0.70, 0.016),
        new THREE.Vector3(0.116, -0.34, 0.004),
        new THREE.Vector3(0.104, -0.02, 0.0),
      ],
      [0.064, 0.080, 0.086, 0.110, 0.124],
      28,
      22
    );

    // Viewer's left arm: bent smoothly with forearm angled cleanly into front jeans pocket
    const sleeveLeft = createSculptedLimbGeometry(
      [
        new THREE.Vector3(-0.220, 0.92, -0.006),
        new THREE.Vector3(-0.295, 0.72, -0.016),
        new THREE.Vector3(-0.312, 0.49, -0.020),
        new THREE.Vector3(-0.260, 0.30, 0.034),
        new THREE.Vector3(-0.212, 0.21, 0.068),
      ],
      [0.080, 0.070, 0.064, 0.058, 0.053],
      26,
      20
    );

    const forearmLeftSkin = createSculptedLimbGeometry(
      [
        new THREE.Vector3(-0.218, 0.22, 0.064),
        new THREE.Vector3(-0.188, 0.145, 0.088),
        new THREE.Vector3(-0.165, 0.085, 0.092),
      ],
      [0.042, 0.036, 0.032],
      14,
      16
    );

    // Viewer's right arm: hangs naturally with clear air gap from hip + wristwatch + sculpted hand
    const sleeveRight = createSculptedLimbGeometry(
      [
        new THREE.Vector3(0.220, 0.92, -0.006),
        new THREE.Vector3(0.298, 0.72, -0.010),
        new THREE.Vector3(0.322, 0.48, -0.004),
        new THREE.Vector3(0.325, 0.31, 0.025),
      ],
      [0.080, 0.070, 0.063, 0.055],
      24,
      20
    );

    const forearmRightSkin = createSculptedLimbGeometry(
      [
        new THREE.Vector3(0.324, 0.31, 0.025),
        new THREE.Vector3(0.324, 0.20, 0.044),
        new THREE.Vector3(0.318, 0.10, 0.058),
      ],
      [0.043, 0.038, 0.032],
      16,
      16
    );

    const sneakerSole = createSneakerPartGeometry(true);
    const sneakerUpper = createSneakerPartGeometry(false);

    return {
      head,
      hair,
      neck,
      tee,
      jacket,
      collar,
      pelvis,
      legLeft,
      legRight,
      sleeveLeft,
      forearmLeftSkin,
      sleeveRight,
      forearmRightSkin,
      sneakerSole,
      sneakerUpper,
    };
  }, []);

  // Materials for all 4 viewing modes
  const materials = useMemo(() => {
    const skin = new THREE.MeshStandardMaterial({
      color: textures.skinToneHex,
      roughness: 0.72,
      metalness: 0.01,
    });
    const headSkin = new THREE.MeshStandardMaterial({
      map: textures.faceMap,
      roughness: 0.68,
      metalness: 0.01,
    });
    const hair = new THREE.MeshStandardMaterial({
      map: textures.hairMap,
      color: "#1b1a20",
      roughness: 0.86,
      metalness: 0.05,
    });
    const jacket = new THREE.MeshStandardMaterial({
      map: textures.jacketMap,
      bumpMap: textures.jacketBump,
      bumpScale: 0.008,
      roughness: 0.76,
      metalness: 0.08,
    });
    const tee = new THREE.MeshStandardMaterial({
      color: "#1c202a",
      roughness: 0.86,
      metalness: 0.03,
    });
    const jeans = new THREE.MeshStandardMaterial({
      map: textures.denimMap,
      bumpMap: textures.denimBump,
      bumpScale: 0.010,
      roughness: 0.78,
      metalness: 0.06,
    });
    const leather = new THREE.MeshStandardMaterial({
      color: "#161a24",
      roughness: 0.42,
      metalness: 0.16,
    });
    const sole = new THREE.MeshStandardMaterial({
      color: "#e8edf5",
      roughness: 0.48,
      metalness: 0.04,
    });
    const watch = new THREE.MeshStandardMaterial({
      color: "#131926",
      roughness: 0.25,
      metalness: 0.82,
      emissive: "#2563eb",
      emissiveIntensity: 0.4,
    });
    const clay = new THREE.MeshStandardMaterial({
      color: "#cfd6e4",
      roughness: 0.76,
      metalness: 0.05,
    });
    const wire = new THREE.MeshBasicMaterial({
      color: "#38bdf8",
      wireframe: true,
      transparent: true,
      opacity: 0.72,
    });
    const holo = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: {
        uTime: { value: 0 },
      },
      vertexShader: HOLO_VERTEX_SHADER,
      fragmentShader: HOLO_FRAGMENT_SHADER,
    });

    return {
      skin,
      headSkin,
      hair,
      jacket,
      tee,
      jeans,
      leather,
      sole,
      watch,
      clay,
      wire,
      holo,
    };
  }, [textures]);

  useEffect(() => {
    return () => {
      textures.dispose();
      Object.values(geos).forEach((g) => g.dispose());
      Object.values(materials).forEach((m) => m.dispose());
    };
  }, [textures, geos, materials]);

  const activeMat = (avatarMat: THREE.Material) => {
    if (mode === "clay") return materials.clay;
    if (mode === "hologram") return materials.holo;
    if (mode === "wireframe") return materials.wire;
    return avatarMat;
  };

  // Reset camera to front full-body showcase angle
  useEffect(() => {
    if (resetSignal === 0) return;
    camera.position.set(0, 0.12, 5.45);
    if (controlsRef.current) {
      controlsRef.current.target.set(0, 0.04, 0);
      controlsRef.current.update();
    }
  }, [resetSignal, camera]);

  // Flip camera 180 degrees around Y to inspect Front <-> Back full-body avatar directly
  useEffect(() => {
    if (flipSignal === 0) return;
    const target = controlsRef.current?.target ?? new THREE.Vector3(0, 0.04, 0);
    const offset = camera.position.clone().sub(target);
    offset.x = -offset.x;
    offset.z = -offset.z;
    camera.position.copy(target).add(offset);
    controlsRef.current?.update();
  }, [flipSignal, camera]);

  // Apply zoom button changes cleanly along current camera look direction
  useEffect(() => {
    const target = controlsRef.current?.target ?? new THREE.Vector3(0, 0.04, 0);
    const dir = camera.position.clone().sub(target).normalize();
    camera.position.copy(target).add(dir.multiplyScalar(zoomDistance));
    controlsRef.current?.update();
  }, [zoomDistance, camera]);

  useFrame((state) => {
    materials.holo.uniforms.uTime.value = state.clock.elapsedTime;
    if (!reducedMotion) {
      if (bodyGroupRef.current) {
        bodyGroupRef.current.position.y =
          Math.sin(state.clock.elapsedTime * 1.7) * 0.008;
      }
      if (auraGroupRef.current) {
        auraGroupRef.current.rotation.y = state.clock.elapsedTime * 0.35;
      }
    }
  });

  const isWireframe = mode === "wireframe";

  return (
    <>
      <OrbitControls
        ref={controlsRef}
        target={[0, 0.04, 0]}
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

      {/* Offline procedural HDRI softboxes so fabrics, skin & sneakers show realistic speculars */}
      <Environment resolution={256}>
        <Lightformer
          form="rect"
          intensity={1.45}
          color="#fff6ec"
          scale={[6, 6, 1]}
          position={[3, 4, 4]}
          target={[0, 0.4, 0]}
        />
        <Lightformer
          form="rect"
          intensity={2.2}
          color="#38bdf8"
          scale={[5, 8, 1]}
          position={[-4, 2, -2]}
          target={[0, 0.4, 0]}
        />
        <Lightformer
          form="rect"
          intensity={1.6}
          color="#7c3aed"
          scale={[5, 8, 1]}
          position={[4, 1, -3]}
          target={[0, 0.4, 0]}
        />
        <Lightformer
          form="ring"
          intensity={1.1}
          color="#60a5fa"
          scale={[5, 5, 1]}
          position={[0, -2, 0]}
          rotation={[-Math.PI / 2, 0, 0]}
        />
      </Environment>

      <group position={[0, 0.04, 0]}>
        {/* Sculpted full-body 3D human character */}
        <group ref={bodyGroupRef}>
          {/* Head + 3D Face + Ears + Curly Hair (natural proportional neck height) */}
          <mesh
            position={[0, 1.335, 0.015]}
            geometry={geos.head}
            material={activeMat(materials.headSkin)}
            castShadow
          />
          <mesh
            position={[0, 1.335, 0.015]}
            geometry={geos.hair}
            material={activeMat(materials.hair)}
            castShadow
          />
          {/* Left & Right Sculpted Ears */}
          <mesh
            position={[-0.138, 1.318, -0.004]}
            scale={[0.38, 0.86, 0.56]}
            rotation={[0, -0.2, 0.08]}
            material={activeMat(materials.skin)}
          >
            <sphereGeometry args={[0.042, 16, 16]} />
          </mesh>
          <mesh
            position={[0.138, 1.318, -0.004]}
            scale={[0.38, 0.86, 0.56]}
            rotation={[0, 0.2, -0.08]}
            material={activeMat(materials.skin)}
          >
            <sphereGeometry args={[0.042, 16, 16]} />
          </mesh>

          {/* Seamless Rounded Deltoid Shoulder Caps */}
          {([-1, 1] as const).map((side) => (
            <mesh
              key={side}
              position={[side * 0.228, 0.92, -0.005]}
              scale={[1.05, 0.96, 0.92]}
              material={activeMat(materials.jacket)}
              castShadow
            >
              <sphereGeometry args={[0.086, 20, 18]} />
            </mesh>
          ))}

          {/* Neck */}
          <mesh
            geometry={geos.neck}
            material={activeMat(materials.skin)}
            castShadow
          />

          {/* Inner Tee + Open Charcoal Jacket + Collar */}
          <mesh
            geometry={geos.tee}
            material={activeMat(materials.tee)}
            castShadow
          />
          <mesh
            geometry={geos.jacket}
            material={activeMat(materials.jacket)}
            castShadow
            receiveShadow
          />
          <mesh
            geometry={geos.collar}
            material={activeMat(materials.jacket)}
            castShadow
          />

          {/* Jacket Chest Flap Pockets + Front Buttons positioned flush with fuller chest */}
          {([-1, 1] as const).map((side) => (
            <group
              key={side}
              position={[side * 0.125, 0.72, 0.156]}
              rotation={[0.04, side * 0.24, 0]}
            >
              <mesh material={activeMat(materials.jacket)}>
                <boxGeometry args={[0.090, 0.105, 0.016]} />
              </mesh>
              <mesh position={[0, 0.036, 0.004]} material={activeMat(materials.jacket)}>
                <boxGeometry args={[0.094, 0.034, 0.018]} />
              </mesh>
            </group>
          ))}
          {[0.24, 0.42, 0.60, 0.78].map((yPos) => (
            <mesh
              key={yPos}
              position={[-0.075, yPos, 0.170]}
              rotation={[Math.PI / 2, 0, 0]}
              material={activeMat(materials.leather)}
            >
              <cylinderGeometry args={[0.01, 0.01, 0.008, 12]} />
            </mesh>
          ))}

          {/* Left Arm (Hand casually in front pocket) */}
          <mesh
            geometry={geos.sleeveLeft}
            material={activeMat(materials.jacket)}
            castShadow
          />
          <mesh
            position={[-0.214, 0.215, 0.066]}
            rotation={[0.55, 0.35, -0.45]}
            material={activeMat(materials.jacket)}
          >
            <cylinderGeometry args={[0.055, 0.054, 0.042, 18]} />
          </mesh>
          <mesh
            geometry={geos.forearmLeftSkin}
            material={activeMat(materials.skin)}
          />

          {/* Right Arm (Relaxed at side + Smartwatch + Hand) */}
          <mesh
            geometry={geos.sleeveRight}
            material={activeMat(materials.jacket)}
            castShadow
          />
          <mesh
            position={[0.325, 0.312, 0.025]}
            rotation={[0.14, 0, 0.04]}
            material={activeMat(materials.jacket)}
          >
            <cylinderGeometry args={[0.056, 0.055, 0.042, 18]} />
          </mesh>
          <mesh
            geometry={geos.forearmRightSkin}
            material={activeMat(materials.skin)}
          />
          {/* Smartwatch */}
          <mesh
            position={[0.320, 0.148, 0.051]}
            rotation={[0.14, 0, 0.04]}
            material={activeMat(materials.watch)}
          >
            <cylinderGeometry args={[0.039, 0.039, 0.024, 20]} />
          </mesh>
          {/* Sculpted Relaxed Hand + Fingers */}
          <group position={[0.314, 0.068, 0.062]} rotation={[0.12, -0.15, 0.08]}>
            <mesh scale={[0.72, 1.05, 0.48]} material={activeMat(materials.skin)}>
              <sphereGeometry args={[0.036, 16, 16]} />
            </mesh>
            {[-0.016, -0.004, 0.008, 0.019].map((fz, idx) => (
              <mesh
                key={idx}
                position={[-0.006, -0.042 - (idx === 1 || idx === 2 ? 0.004 : 0), fz]}
                rotation={[0, 0, -0.16]}
                material={activeMat(materials.skin)}
              >
                <capsuleGeometry args={[0.007, 0.034, 6, 8]} />
              </mesh>
            ))}
            <mesh
              position={[0.014, -0.018, 0.022]}
              rotation={[0.45, 0, -0.25]}
              material={activeMat(materials.skin)}
            >
              <capsuleGeometry args={[0.008, 0.026, 6, 8]} />
            </mesh>
          </group>

          {/* Denim Jeans Pelvis + Legs + Back Pockets */}
          <mesh
            geometry={geos.pelvis}
            material={activeMat(materials.jeans)}
            castShadow
            receiveShadow
          />
          {([-1, 1] as const).map((side) => (
            <mesh
              key={side}
              position={[side * 0.088, 0.01, -0.143]}
              rotation={[0.05, side * -0.18, 0]}
              material={activeMat(materials.jeans)}
            >
              <boxGeometry args={[0.095, 0.11, 0.012]} />
            </mesh>
          ))}
          <mesh
            geometry={geos.legLeft}
            material={activeMat(materials.jeans)}
            castShadow
            receiveShadow
          />
          <mesh
            geometry={geos.legRight}
            material={activeMat(materials.jeans)}
            castShadow
            receiveShadow
          />

          {/* Left & Right Sculpted Sneakers + Crisp White Soles */}
          <group position={[-0.145, -1.415, 0.020]} rotation={[0, 0.20, 0]}>
            <mesh
              geometry={geos.sneakerSole}
              material={activeMat(materials.sole)}
              castShadow
              receiveShadow
            />
            <mesh
              geometry={geos.sneakerUpper}
              material={activeMat(materials.leather)}
              castShadow
            />
          </group>
          <group position={[0.145, -1.415, 0.010]} rotation={[0, -0.10, 0]}>
            <mesh
              geometry={geos.sneakerSole}
              material={activeMat(materials.sole)}
              castShadow
              receiveShadow
            />
            <mesh
              geometry={geos.sneakerUpper}
              material={activeMat(materials.leather)}
              castShadow
            />
          </group>
        </group>

        {/* Subtle orbiting energy halo ring around turntable */}
        <group ref={auraGroupRef}>
          <mesh position={[0, -1.32, 0]} rotation={[Math.PI / 2, 0.08, 0]}>
            <torusGeometry args={[1.18, 0.006, 12, 96]} />
            <meshStandardMaterial
              color="#38bdf8"
              emissive="#0ea5e9"
              emissiveIntensity={1.1}
              transparent
              opacity={0.42}
            />
          </mesh>
        </group>

        {/* Subtle contact shadows right beneath sneakers on turntable */}
        <mesh position={[-0.145, -1.442, 0.055]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.24, 32]} />
          <meshBasicMaterial color="#020305" transparent opacity={0.68} />
        </mesh>
        <mesh position={[0.145, -1.442, 0.045]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.24, 32]} />
          <meshBasicMaterial color="#020305" transparent opacity={0.68} />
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
          <torusGeometry args={[1.49, 0.016, 16, 96]} />
          <meshStandardMaterial
            color={mode === "hologram" || isWireframe ? "#38bdf8" : "#60a5fa"}
            emissive={mode === "hologram" || isWireframe ? "#0ea5e9" : "#2563eb"}
            emissiveIntensity={1.4}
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
            opacity={0.16}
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
                shadows
                dpr={[1, 2]}
                camera={{ position: [0, 0.12, 5.45], fov: 40 }}
                gl={{
                  antialias: true,
                  alpha: true,
                  powerPreference: "high-performance",
                }}
              >
                <ambientLight intensity={0.65} />
                <directionalLight
                  position={[3.5, 5.5, 4.5]}
                  intensity={1.65}
                  color="#fff8f0"
                  castShadow
                />
                <pointLight
                  position={[-3.5, 2.2, -2.5]}
                  intensity={4.5}
                  color="#38bdf8"
                />
                <pointLight
                  position={[3.5, 1.5, -2.8]}
                  intensity={3.5}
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
