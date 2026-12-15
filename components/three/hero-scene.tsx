"use client";

import { useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Edges, Environment, Float, Lightformer } from "@react-three/drei";
import type { MotionValue } from "motion/react";
import {
  ACESFilmicToneMapping,
  ExtrudeGeometry,
  MathUtils,
  Shape,
  type ExtrudeGeometryOptions,
  type Group,
} from "three";

type Point = readonly [number, number];

const leftBlade: readonly Point[] = [
  [-2.18, 1.8],
  [-0.98, 1.8],
  [0.02, -0.74],
  [-0.62, -2.08],
];

const rightBlade: readonly Point[] = [
  [0.92, 1.8],
  [2.18, 1.8],
  [0.42, -2.08],
  [-0.62, -2.08],
  [0.02, -0.74],
];

const energySpine: readonly Point[] = [
  [-0.46, 1.8],
  [0.74, 1.8],
  [0.05, 0.05],
  [-0.43, 1.08],
];

function makeShape(points: readonly Point[]) {
  const shape = new Shape();
  const [first, ...rest] = points;
  shape.moveTo(first[0], first[1]);
  for (const point of rest) shape.lineTo(point[0], point[1]);
  shape.closePath();
  return shape;
}

function useMonogramGeometry() {
  return useMemo(() => {
    const options: ExtrudeGeometryOptions = {
      depth: 0.42,
      bevelEnabled: true,
      bevelSegments: 5,
      steps: 1,
      bevelSize: 0.055,
      bevelThickness: 0.08,
      curveSegments: 8,
    };
    return {
      left: new ExtrudeGeometry(makeShape(leftBlade), options),
      right: new ExtrudeGeometry(makeShape(rightBlade), options),
      spine: new ExtrudeGeometry(makeShape(energySpine), {
        ...options,
        depth: 0.5,
        bevelSize: 0.045,
      }),
    };
  }, []);
}

function CinematicMonogram() {
  const group = useRef<Group>(null);
  const halo = useRef<Group>(null);
  const geometry = useMonogramGeometry();

  useFrame((state, delta) => {
    if (!group.current) return;
    const elapsed = state.clock.getElapsedTime();
    const targetX = 0.1 - state.pointer.y * 0.16;
    const targetY = elapsed * 0.16 + state.pointer.x * 0.34;
    const targetZ = -0.08 - state.pointer.x * 0.035;
    group.current.rotation.x = MathUtils.lerp(
      group.current.rotation.x,
      targetX,
      0.045,
    );
    group.current.rotation.y = MathUtils.lerp(
      group.current.rotation.y,
      targetY,
      0.035,
    );
    group.current.rotation.z = MathUtils.lerp(
      group.current.rotation.z,
      targetZ,
      0.04,
    );
    if (halo.current) {
      halo.current.rotation.z += delta * 0.065;
      halo.current.rotation.x += delta * 0.018;
    }
  });

  return (
    <Float speed={1.05} rotationIntensity={0.08} floatIntensity={0.38}>
      <group ref={group} scale={0.92} position={[0, 0.06, 0]}>
        <mesh geometry={geometry.left} position={[0, 0, -0.08]}>
          <meshPhysicalMaterial
            color="#d7fa82"
            metalness={0.76}
            roughness={0.14}
            clearcoat={1}
            clearcoatRoughness={0.1}
            envMapIntensity={2.8}
          />
          <Edges threshold={20} color="#efffc5" />
        </mesh>

        <mesh geometry={geometry.right} position={[0, 0, 0.04]}>
          <meshPhysicalMaterial
            color="#c7cfcb"
            metalness={1}
            roughness={0.08}
            clearcoat={1}
            clearcoatRoughness={0.06}
            envMapIntensity={3.4}
            iridescence={0.12}
            iridescenceIOR={1.28}
            iridescenceThicknessRange={[120, 340]}
          />
          <Edges threshold={20} color="#f4f3eb" />
        </mesh>

        <mesh geometry={geometry.spine} position={[0, 0, 0.18]}>
          <meshPhysicalMaterial
            color="#18201c"
            metalness={0.94}
            roughness={0.11}
            clearcoat={1}
            envMapIntensity={2.8}
            emissive="#d7fa82"
            emissiveIntensity={0.055}
          />
          <Edges threshold={18} color="#d7fa82" />
        </mesh>

        <group ref={halo} position={[0, 0, -0.45]}>
          <mesh rotation={[1.2, 0.16, 0.2]}>
            <torusGeometry args={[2.62, 0.009, 10, 180]} />
            <meshBasicMaterial color="#d7fa82" transparent opacity={0.34} />
          </mesh>
          <mesh rotation={[1.43, -0.28, -0.42]}>
            <torusGeometry args={[2.95, 0.005, 10, 180]} />
            <meshBasicMaterial color="#f4f3eb" transparent opacity={0.18} />
          </mesh>
        </group>

        <mesh position={[2.08, 1.28, 0.72]}>
          <octahedronGeometry args={[0.09, 0]} />
          <meshStandardMaterial
            color="#d7fa82"
            metalness={0.65}
            roughness={0.18}
            emissive="#d7fa82"
            emissiveIntensity={0.6}
          />
        </mesh>
        <mesh position={[-2.05, -1.12, 0.3]}>
          <icosahedronGeometry args={[0.065, 0]} />
          <meshPhysicalMaterial
            color="#f4f3eb"
            metalness={1}
            roughness={0.08}
            envMapIntensity={2.4}
          />
        </mesh>
      </group>
    </Float>
  );
}

function CameraRig({
  scrollProgress,
}: {
  scrollProgress?: MotionValue<number>;
}) {
  useFrame(({ camera }) => {
    const progress = scrollProgress?.get() ?? 0;
    const targetZ = 7.5 - progress * 0.78;
    const targetY = progress * 0.34;
    const targetX = progress * 0.16;
    camera.position.z = MathUtils.lerp(camera.position.z, targetZ, 0.04);
    camera.position.y = MathUtils.lerp(camera.position.y, targetY, 0.04);
    camera.position.x = MathUtils.lerp(camera.position.x, targetX, 0.04);
    camera.lookAt(0, 0, 0);
  });
  return null;
}

export default function HeroScene({
  paused = false,
  scrollProgress,
}: {
  paused?: boolean;
  scrollProgress?: MotionValue<number>;
}) {
  return (
    <Canvas
      camera={{ position: [0, 0, 7.5], fov: 38 }}
      dpr={[1, 1.55]}
      frameloop={paused ? "never" : "always"}
      gl={{
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
        toneMapping: ACESFilmicToneMapping,
      }}
      style={{ touchAction: "pan-y" }}
      aria-hidden="true"
    >
      <ambientLight intensity={0.32} />
      <directionalLight position={[4, 6, 5]} intensity={1.2} color="#f4f3eb" />
      <pointLight position={[-4, -1, 3]} intensity={20} color="#405c45" distance={14} />
      <pointLight position={[4.5, -2, 3]} intensity={25} color="#d7fa82" distance={15} />
      <pointLight position={[0, 4, -1]} intensity={11} color="#f4f3eb" distance={12} />
      <CinematicMonogram />
      <CameraRig scrollProgress={scrollProgress} />
      <Environment resolution={192}>
        <Lightformer intensity={3} color="#f4f3eb" position={[0, 5, -9]} scale={[12, 9, 1]} />
        <Lightformer intensity={2.8} color="#d7fa82" position={[-6, 1, 4]} rotation-y={Math.PI / 2} scale={[4, 10, 1]} />
        <Lightformer intensity={2} color="#56645d" position={[6, -2, 2]} rotation-y={-Math.PI / 2} scale={[8, 6, 1]} />
        <Lightformer intensity={1.6} color="#9ba89f" position={[0, -5, 3]} rotation-x={Math.PI / 2} scale={[10, 10, 1]} />
        <Lightformer intensity={1.2} color="#ffffff" position={[2, 0, 8]} scale={[6, 4, 1]} />
      </Environment>
    </Canvas>
  );
}
