"use client";

import React, { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

/**
 * Floating low-poly 3D product icons (Book, Flip Card, Question Block, Clock, Globe, Trophy, Pencil)
 * appearing in Scene 2 along the train's journey.
 */
export function FloatingObjects({ scrollProgress }: { scrollProgress: React.MutableRefObject<number> }) {
  const groupRef = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    if (!groupRef.current) return;
    const t = clock.getElapsedTime();
    const p = scrollProgress.current;

    // Fade/scale into view during Scene 2 (0.2 -> 0.7)
    const visibility = THREE.MathUtils.clamp(
      p < 0.2 ? p / 0.2 : p > 0.72 ? 1 - (p - 0.72) / 0.15 : 1,
      0.05,
      1
    );
    groupRef.current.scale.setScalar(THREE.MathUtils.lerp(groupRef.current.scale.x, visibility, 0.08));

    groupRef.current.children.forEach((child, idx) => {
      child.position.y = Math.sin(t * 1.4 + idx * 1.1) * 0.25 + (idx % 2 === 0 ? 2.4 : 1.9);
      child.rotation.y = t * 0.5 + idx;
    });
  });

  return (
    <group ref={groupRef}>
      {/* 1. Book (PDF Notes) */}
      <mesh position={[-3.5, 2.4, -2.5]}>
        <boxGeometry args={[0.7, 0.9, 0.18]} />
        <meshStandardMaterial color="#6366F1" roughness={0.3} />
      </mesh>

      {/* 2. Flip Card (Flashcards) */}
      <mesh position={[-1.2, 1.9, 2.4]} rotation={[0.2, 0.4, 0.1]}>
        <boxGeometry args={[0.95, 0.62, 0.08]} />
        <meshStandardMaterial color="#14B8A6" roughness={0.3} />
      </mesh>

      {/* 3. Question Block (Quizzes) */}
      <mesh position={[1.2, 2.5, -2.8]}>
        <octahedronGeometry args={[0.52, 0]} />
        <meshStandardMaterial color="#F59E0B" emissive="#F59E0B" emissiveIntensity={0.35} />
      </mesh>

      {/* 4. Clock (Mock Tests) */}
      <mesh position={[3.2, 2.0, 2.2]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.5, 0.5, 0.16, 18]} />
        <meshStandardMaterial color="#38BDF8" roughness={0.25} />
      </mesh>

      {/* 5. Globe (Current Affairs) */}
      <mesh position={[5.2, 2.6, -2.2]}>
        <icosahedronGeometry args={[0.55, 1]} />
        <meshStandardMaterial color="#2DD4BF" wireframe />
      </mesh>

      {/* 6. Trophy (Certificates) */}
      <mesh position={[7.0, 2.2, 1.8]}>
        <coneGeometry args={[0.45, 0.9, 8]} />
        <meshStandardMaterial color="#FBBF24" metalness={0.7} roughness={0.2} />
      </mesh>

      {/* 7. Pencil (Practice) */}
      <mesh position={[0, 2.8, -3.5]} rotation={[0, 0, 0.7]}>
        <cylinderGeometry args={[0.1, 0.1, 1.1, 6]} />
        <meshStandardMaterial color="#A855F7" roughness={0.3} />
      </mesh>
    </group>
  );
}
