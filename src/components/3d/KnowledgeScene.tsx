"use client";

import React, { useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";

function seededRandom(seed: number): number {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}

function SunKnowledgeOrbit() {
  const groupRef = useRef<THREE.Group>(null);
  const ring1Ref = useRef<THREE.Mesh>(null);
  const ring2Ref = useRef<THREE.Mesh>(null);
  const ring3Ref = useRef<THREE.Mesh>(null);
  const artifactsRef = useRef<THREE.Group>(null);
  const particlesRef = useRef<THREE.Points>(null);

  const particleGeo = useMemo(() => {
    const count = 75;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (seededRandom(i * 3 + 1) - 0.5) * 4.5;
      positions[i * 3 + 1] = (seededRandom(i * 3 + 2) - 0.5) * 5.2;
      positions[i * 3 + 2] = (seededRandom(i * 3 + 3) - 0.5) * 2.5;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    return geo;
  }, []);

  useFrame(({ clock, pointer }) => {
    const t = clock.getElapsedTime();

    if (groupRef.current) {
      groupRef.current.rotation.y = THREE.MathUtils.lerp(
        groupRef.current.rotation.y,
        pointer.x * 0.5 + t * 0.16,
        0.05
      );
      groupRef.current.rotation.x = THREE.MathUtils.lerp(
        groupRef.current.rotation.x,
        -pointer.y * 0.28,
        0.05
      );
    }

    if (ring1Ref.current) ring1Ref.current.rotation.z = t * 0.32;
    if (ring2Ref.current) ring2Ref.current.rotation.z = -t * 0.24;
    if (ring3Ref.current) ring3Ref.current.rotation.z = t * 0.18;

    if (artifactsRef.current) {
      artifactsRef.current.children.forEach((child, idx) => {
        child.position.y += Math.sin(t * 1.6 + idx * 1.7) * 0.0022;
        child.rotation.y = t * 0.45 + idx;
        child.rotation.z = Math.sin(t * 0.7 + idx) * 0.12;
      });
    }

    if (particlesRef.current) {
      particlesRef.current.rotation.y = t * 0.04;
    }
  });

  return (
    <>
      <ambientLight intensity={1.2} color="#FBF8F1" />
      <directionalLight position={[4, 6, 5]} intensity={1.6} color="#FEF3C7" />
      <pointLight position={[-3, 1, 4]} intensity={1.1} color="#D96038" />
      <pointLight position={[3, -2, 3]} intensity={0.9} color="#0F766E" />

      <group ref={groupRef} position={[0, 0.25, 0]}>
        {/* Central Antique Gold Sun */}
        <mesh>
          <sphereGeometry args={[0.82, 32, 32]} />
          <meshStandardMaterial
            color="#E2A53A"
            emissive="#E2A53A"
            emissiveIntensity={0.32}
            roughness={0.22}
            metalness={0.15}
          />
        </mesh>

        {/* Peacock Teal Meridian Wireframe */}
        <mesh>
          <icosahedronGeometry args={[1.08, 2]} />
          <meshStandardMaterial color="#0F766E" wireframe transparent opacity={0.28} />
        </mesh>

        {/* 3 Intersecting Orbital Rings (Terracotta, Forest, Antique Gold) */}
        <mesh ref={ring1Ref} rotation={[0.72, 0.25, 0]}>
          <torusGeometry args={[1.5, 0.032, 16, 72]} />
          <meshStandardMaterial color="#D96038" roughness={0.25} metalness={0.2} />
        </mesh>

        <mesh ref={ring2Ref} rotation={[-0.62, 0.75, 0.2]}>
          <torusGeometry args={[1.82, 0.025, 16, 72]} />
          <meshStandardMaterial color="#123829" roughness={0.3} />
        </mesh>

        <mesh ref={ring3Ref} rotation={[1.1, -0.4, 0.5]}>
          <torusGeometry args={[2.08, 0.02, 16, 72]} />
          <meshStandardMaterial color="#E2A53A" metalness={0.5} roughness={0.25} />
        </mesh>

        {/* Detailed 3D Study Artifacts */}
        <group ref={artifactsRef}>
          {/* 1. Open 3D Book (Forest Cover + Cream Pages + Gold Ribbon) */}
          <group position={[-1.5, 0.85, 0.45]} rotation={[0.2, 0.4, -0.15]}>
            <mesh position={[0, 0, -0.04]}>
              <boxGeometry args={[0.56, 0.44, 0.05]} />
              <meshStandardMaterial color="#123829" roughness={0.4} />
            </mesh>
            <mesh position={[-0.13, 0, 0.01]} rotation={[0, 0.18, 0]}>
              <boxGeometry args={[0.24, 0.38, 0.05]} />
              <meshStandardMaterial color="#FBF8F1" roughness={0.5} />
            </mesh>
            <mesh position={[0.13, 0, 0.01]} rotation={[0, -0.18, 0]}>
              <boxGeometry args={[0.24, 0.38, 0.05]} />
              <meshStandardMaterial color="#FBF8F1" roughness={0.5} />
            </mesh>
            <mesh position={[0, -0.12, 0.04]}>
              <boxGeometry args={[0.04, 0.26, 0.02]} />
              <meshStandardMaterial color="#E2A53A" />
            </mesh>
          </group>

          {/* 2. Golden Trophy (Certificates) */}
          <group position={[1.55, -0.55, 0.55]}>
            <mesh position={[0, -0.22, 0]}>
              <cylinderGeometry args={[0.16, 0.2, 0.1, 16]} />
              <meshStandardMaterial color="#123829" roughness={0.35} />
            </mesh>
            <mesh position={[0, -0.08, 0]}>
              <cylinderGeometry args={[0.05, 0.05, 0.2, 12]} />
              <meshStandardMaterial color="#E2A53A" metalness={0.6} roughness={0.2} />
            </mesh>
            <mesh position={[0, 0.12, 0]}>
              <cylinderGeometry args={[0.22, 0.1, 0.28, 16]} />
              <meshStandardMaterial color="#E2A53A" metalness={0.65} roughness={0.2} />
            </mesh>
          </group>

          {/* 3. Stacked Flashcard Deck (Terracotta & Cream) */}
          <group position={[1.35, 1.05, -0.25]} rotation={[0.25, -0.3, 0.15]}>
            <mesh position={[0, 0, 0]}>
              <boxGeometry args={[0.48, 0.3, 0.04]} />
              <meshStandardMaterial color="#D96038" roughness={0.3} />
            </mesh>
            <mesh position={[0.04, 0.04, 0.05]}>
              <boxGeometry args={[0.48, 0.3, 0.04]} />
              <meshStandardMaterial color="#FBF8F1" roughness={0.4} />
            </mesh>
          </group>

          {/* 4. Royal Plum Quiz Gem */}
          <mesh position={[-1.4, -0.9, -0.3]}>
            <octahedronGeometry args={[0.28, 0]} />
            <meshStandardMaterial color="#6D28D9" metalness={0.3} roughness={0.2} />
          </mesh>
        </group>
      </group>

      {/* Layered Sage & Peacock Rolling Hills */}
      <mesh position={[-0.6, -2.05, -0.5]} rotation={[0, 0, 0.1]}>
        <cylinderGeometry args={[2.2, 2.5, 1.2, 32]} />
        <meshStandardMaterial color="#A9C4A5" roughness={0.85} />
      </mesh>
      <mesh position={[0.9, -2.25, -0.2]} rotation={[0, 0, -0.08]}>
        <cylinderGeometry args={[2.0, 2.4, 1.2, 32]} />
        <meshStandardMaterial color="#0F766E" roughness={0.85} />
      </mesh>

      {/* Floating Golden Sparkle Dust */}
      <points ref={particlesRef} geometry={particleGeo}>
        <pointsMaterial size={0.045} color="#E2A53A" transparent opacity={0.65} />
      </points>
    </>
  );
}

export default function KnowledgeScene() {
  return (
    <Canvas
      dpr={[1, 1.5]}
      camera={{ position: [0, 0, 5.4], fov: 42 }}
      gl={{ antialias: true, powerPreference: "high-performance", alpha: true }}
      style={{ width: "100%", height: "100%" }}
    >
      <SunKnowledgeOrbit />
    </Canvas>
  );
}
