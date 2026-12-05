"use client";

import React, { useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Float, OrbitControls } from "@react-three/drei";
import * as THREE from "three";

function seededRandom(seed: number): number {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}

function CrestCore() {
  const ring1Ref = useRef<THREE.Mesh>(null);
  const ring2Ref = useRef<THREE.Mesh>(null);
  const gemRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    if (ring1Ref.current) {
      ring1Ref.current.rotation.z = t * 0.35;
      ring1Ref.current.rotation.x = Math.sin(t * 0.4) * 0.25 + 0.6;
    }
    if (ring2Ref.current) {
      ring2Ref.current.rotation.z = -t * 0.28;
      ring2Ref.current.rotation.y = Math.cos(t * 0.35) * 0.35;
    }
    if (gemRef.current) {
      gemRef.current.rotation.y = t * 0.5;
    }
  });

  return (
    <group>
      {/* Central Luminous Gold Crest Sun */}
      <Float speed={2} rotationIntensity={0.2} floatIntensity={0.4}>
        <mesh ref={gemRef}>
          <octahedronGeometry args={[0.92, 0]} />
          <meshStandardMaterial
            color="#F5B041"
            emissive="#E85D3F"
            emissiveIntensity={0.35}
            metalness={0.65}
            roughness={0.2}
          />
        </mesh>
      </Float>

      {/* Inner Royal Teal Orbital Ring */}
      <mesh ref={ring1Ref}>
        <torusGeometry args={[1.65, 0.045, 16, 64]} />
        <meshStandardMaterial color="#0D9488" emissive="#0D9488" emissiveIntensity={0.4} metalness={0.5} roughness={0.25} />
      </mesh>

      {/* Outer Crest Gold Orbital Ring */}
      <mesh ref={ring2Ref} rotation={[1.1, 0.4, 0]}>
        <torusGeometry args={[2.15, 0.035, 16, 64]} />
        <meshStandardMaterial color="#F5B041" emissive="#F5B041" emissiveIntensity={0.3} metalness={0.7} roughness={0.2} />
      </mesh>

      {/* Floating 3D Flashcard Deck */}
      <Float speed={2.4} rotationIntensity={0.4} floatIntensity={0.6}>
        <group position={[-1.95, 0.55, 0.3]} rotation={[0.15, 0.4, -0.15]}>
          <mesh>
            <boxGeometry args={[0.95, 0.62, 0.08]} />
            <meshStandardMaterial color="#FFFEF7" roughness={0.3} />
          </mesh>
          <mesh position={[0.06, -0.06, -0.09]}>
            <boxGeometry args={[0.95, 0.62, 0.06]} />
            <meshStandardMaterial color="#E85D3F" roughness={0.4} />
          </mesh>
        </group>
      </Float>

      {/* Floating 3D Open Knowledge Book */}
      <Float speed={1.9} rotationIntensity={0.3} floatIntensity={0.55}>
        <group position={[1.95, -0.45, 0.35]} rotation={[0.25, -0.45, 0.1]}>
          <mesh position={[-0.28, 0, 0]} rotation={[0, 0, 0.18]}>
            <boxGeometry args={[0.56, 0.72, 0.07]} />
            <meshStandardMaterial color="#FFFEF7" roughness={0.35} />
          </mesh>
          <mesh position={[0.28, 0, 0]} rotation={[0, 0, -0.18]}>
            <boxGeometry args={[0.56, 0.72, 0.07]} />
            <meshStandardMaterial color="#FFFEF7" roughness={0.35} />
          </mesh>
          <mesh position={[0, 0, -0.05]}>
            <boxGeometry args={[1.18, 0.76, 0.04]} />
            <meshStandardMaterial color="#F5B041" metalness={0.4} roughness={0.3} />
          </mesh>
        </group>
      </Float>
    </group>
  );
}

function SparkleDust() {
  const pointsRef = useRef<THREE.Points>(null);

  const positions = useMemo(() => {
    const count = 90;
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      arr[i * 3] = (seededRandom(i + 1) - 0.5) * 7;
      arr[i * 3 + 1] = (seededRandom(i + 101) - 0.5) * 5;
      arr[i * 3 + 2] = (seededRandom(i + 201) - 0.5) * 4;
    }
    return arr;
  }, []);

  useFrame((state) => {
    if (pointsRef.current) {
      pointsRef.current.rotation.y = state.clock.getElapsedTime() * 0.05;
    }
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial size={0.055} color="#F5B041" transparent opacity={0.8} sizeAttenuation />
    </points>
  );
}

export default function Crest3DScene() {
  return (
    <Canvas
      dpr={[1, 1.5]}
      camera={{ position: [0, 0.3, 5.6], fov: 42 }}
      gl={{ antialias: true, alpha: true }}
    >
      <ambientLight intensity={0.8} />
      <directionalLight position={[4, 6, 4]} intensity={1.4} color="#FFF8E7" />
      <pointLight position={[-4, -3, 2]} intensity={0.9} color="#0D9488" />
      <CrestCore />
      <SparkleDust />
      <OrbitControls enableZoom={false} enablePan={false} autoRotate autoRotateSpeed={0.8} />
    </Canvas>
  );
}
