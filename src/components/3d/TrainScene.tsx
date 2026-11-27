"use client";

import React, { useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { TrainModel } from "./TrainModel";
import { FloatingObjects } from "./FloatingObjects";

function seededRandom(seed: number): number {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}

function TrackAndParticles({ scrollProgress }: { scrollProgress: React.MutableRefObject<number> }) {
  const sleepersRef = useRef<THREE.InstancedMesh>(null);
  const particlesRef = useRef<THREE.Points>(null);

  // Build 40 track sleepers using a single InstancedMesh (1 draw call)
  const sleeperCount = 40;

  React.useEffect(() => {
    if (!sleepersRef.current) return;
    const dummy = new THREE.Object3D();
    for (let i = 0; i < sleeperCount; i++) {
      dummy.position.set(-16 + i * 1.1, -0.04, 0);
      dummy.updateMatrix();
      sleepersRef.current.setMatrixAt(i, dummy.matrix);
    }
    sleepersRef.current.instanceMatrix.needsUpdate = true;
  }, []);

  // Deterministic star & dust particle positions (pure render)
  const particleGeo = useMemo(() => {
    const count = 180;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (seededRandom(i * 3 + 1) - 0.5) * 40;
      positions[i * 3 + 1] = seededRandom(i * 3 + 2) * 12 + 0.5;
      positions[i * 3 + 2] = (seededRandom(i * 3 + 3) - 0.5) * 24 - 4;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    return geo;
  }, []);

  useFrame((state) => {
    const { clock, pointer, camera } = state;
    const p = scrollProgress.current;
    const t = clock.getElapsedTime();

    // Camera choreography driven by scroll + subtle mouse/touch parallax
    const targetX = THREE.MathUtils.lerp(0, 6.5, p) + pointer.x * 0.6;
    const targetY = THREE.MathUtils.lerp(2.4, 3.2, Math.sin(p * Math.PI)) + pointer.y * 0.35;
    const targetZ = THREE.MathUtils.lerp(7.5, 9.2, p);

    camera.position.x = THREE.MathUtils.lerp(camera.position.x, targetX, 0.06);
    camera.position.y = THREE.MathUtils.lerp(camera.position.y, targetY, 0.06);
    camera.position.z = THREE.MathUtils.lerp(camera.position.z, targetZ, 0.06);
    camera.lookAt(THREE.MathUtils.lerp(0, 5, p), 0.9, -1);

    if (particlesRef.current) {
      particlesRef.current.rotation.y = t * 0.02;
    }
  });

  return (
    <>
      {/* Dusk ambient + directional moonlight + track glow */}
      <ambientLight intensity={0.75} color="#a5b4fc" />
      <directionalLight position={[10, 12, 8]} intensity={1.3} color="#e0e7ff" />
      <pointLight position={[2, 2, 3]} intensity={1.5} color="#14b8a6" distance={14} />

      {/* Ground Plane */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.1, 0]}>
        <planeGeometry args={[80, 40]} />
        <meshStandardMaterial color="#070C1E" roughness={0.95} />
      </mesh>

      {/* Glowing Rails */}
      <mesh position={[4, 0, -0.5]}>
        <boxGeometry args={[52, 0.08, 0.08]} />
        <meshStandardMaterial color="#14B8A6" emissive="#14B8A6" emissiveIntensity={0.7} />
      </mesh>
      <mesh position={[4, 0, 0.5]}>
        <boxGeometry args={[52, 0.08, 0.08]} />
        <meshStandardMaterial color="#14B8A6" emissive="#14B8A6" emissiveIntensity={0.7} />
      </mesh>

      {/* Instanced Sleepers */}
      <instancedMesh ref={sleepersRef} args={[undefined, undefined, sleeperCount]}>
        <boxGeometry args={[0.25, 0.08, 1.5]} />
        <meshStandardMaterial color="#334155" />
      </instancedMesh>

      {/* Glowing Station Arch (Scene 3) */}
      <group position={[6.5, 0, -2.5]}>
        <mesh position={[-2.2, 1.8, 0]}>
          <boxGeometry args={[0.25, 3.6, 0.25]} />
          <meshStandardMaterial color="#6366F1" emissive="#6366F1" emissiveIntensity={0.5} />
        </mesh>
        <mesh position={[2.2, 1.8, 0]}>
          <boxGeometry args={[0.25, 3.6, 0.25]} />
          <meshStandardMaterial color="#6366F1" emissive="#6366F1" emissiveIntensity={0.5} />
        </mesh>
        <mesh position={[0, 3.6, 0]}>
          <boxGeometry args={[5.2, 0.22, 1.6]} />
          <meshStandardMaterial color="#14B8A6" emissive="#14B8A6" emissiveIntensity={0.45} />
        </mesh>
      </group>

      {/* Drifting Dusk Particles / Stars */}
      <points ref={particlesRef} geometry={particleGeo}>
        <pointsMaterial size={0.09} color="#99F6E4" transparent opacity={0.75} />
      </points>

      <TrainModel scrollProgress={scrollProgress} />
      <FloatingObjects scrollProgress={scrollProgress} />
    </>
  );
}

export default function TrainScene({
  scrollProgress,
}: {
  scrollProgress: React.MutableRefObject<number>;
}) {
  return (
    <Canvas
      dpr={[1, 1.5]}
      camera={{ position: [0, 2.4, 7.5], fov: 45, near: 0.1, far: 100 }}
      gl={{ antialias: true, powerPreference: "high-performance", alpha: true }}
      style={{ width: "100%", height: "100%" }}
    >
      <fog attach="fog" args={["#0A1128", 10, 34]} />
      <TrackAndParticles scrollProgress={scrollProgress} />
    </Canvas>
  );
}
