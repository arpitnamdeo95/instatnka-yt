"use client";

import React, { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

/**
 * Low-poly procedural modern Indian Express train (aerodynamic nose + 2 coaches).
 * Uses zero external textures or .glb files to keep bundle size minimal.
 */
export function TrainModel({ scrollProgress }: { scrollProgress: React.MutableRefObject<number> }) {
  const trainGroup = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    if (!trainGroup.current) return;
    const p = scrollProgress.current;
    const t = clock.getElapsedTime();

    // Subtle suspension bounce
    trainGroup.current.position.y = Math.sin(t * 7) * 0.018;

    // Position along track based on scroll:
    // Scene 1 (0 - 0.25): glides in from far left (-14 -> 0)
    // Scene 2 (0.25 - 0.65): cruises smoothly along z/x
    // Scene 3 (0.65 - 0.85): slows at station
    // Scene 4 (0.85 - 1.0): accelerates into horizon (+24)
    let xPos = 0;
    let zPos = 0;
    let rotY = 0;

    if (p < 0.25) {
      const local = p / 0.25;
      xPos = THREE.MathUtils.lerp(-6, 0, local);
      zPos = THREE.MathUtils.lerp(-4, 0, local);
      rotY = THREE.MathUtils.lerp(0.25, 0.05, local);
    } else if (p < 0.65) {
      const local = (p - 0.25) / 0.4;
      xPos = THREE.MathUtils.lerp(0, 4, local);
      zPos = THREE.MathUtils.lerp(0, -2, local);
      rotY = THREE.MathUtils.lerp(0.05, -0.1, local);
    } else if (p < 0.85) {
      const local = (p - 0.65) / 0.2;
      xPos = THREE.MathUtils.lerp(4, 5.5, local);
      zPos = THREE.MathUtils.lerp(-2, -2.5, local);
      rotY = -0.05;
    } else {
      const local = (p - 0.85) / 0.15;
      xPos = THREE.MathUtils.lerp(5.5, 26, local * local);
      zPos = THREE.MathUtils.lerp(-2.5, -10, local);
      rotY = -0.25;
    }

    trainGroup.current.position.x = THREE.MathUtils.lerp(trainGroup.current.position.x, xPos, 0.08);
    trainGroup.current.position.z = THREE.MathUtils.lerp(trainGroup.current.position.z, zPos, 0.08);
    trainGroup.current.rotation.y = THREE.MathUtils.lerp(trainGroup.current.rotation.y, rotY, 0.08);
  });

  const windowPositions = useMemo(() => [-1.2, -0.4, 0.4, 1.2], []);

  return (
    <group ref={trainGroup} position={[-6, 0, -4]}>
      {/* Locomotive Main Body */}
      <mesh position={[0, 0.75, 0]}>
        <boxGeometry args={[3.6, 1.15, 1.3]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.3} metalness={0.2} />
      </mesh>

      {/* Aerodynamic Nose */}
      <mesh position={[2.1, 0.6, 0]} rotation={[0, 0, -0.38]}>
        <boxGeometry args={[1.1, 0.9, 1.26]} />
        <meshStandardMaterial color="#6366F1" roughness={0.25} metalness={0.3} />
      </mesh>

      {/* Brand Teal & Violet Stripe */}
      <mesh position={[0, 0.52, 0]}>
        <boxGeometry args={[3.65, 0.2, 1.32]} />
        <meshStandardMaterial color="#14B8A6" emissive="#14B8A6" emissiveIntensity={0.35} />
      </mesh>

      {/* Windshield */}
      <mesh position={[1.95, 0.95, 0]} rotation={[0, 0, -0.35]}>
        <boxGeometry args={[0.5, 0.42, 1.1]} />
        <meshStandardMaterial color="#0A1128" roughness={0.1} metalness={0.8} />
      </mesh>

      {/* Glowing Headlight */}
      <mesh position={[2.58, 0.45, 0]}>
        <boxGeometry args={[0.12, 0.2, 0.55]} />
        <meshStandardMaterial color="#FEF08A" emissive="#FACC15" emissiveIntensity={2.2} />
      </mesh>

      {/* Locomotive Windows */}
      {windowPositions.map((x, idx) => (
        <mesh key={idx} position={[x, 0.9, 0]}>
          <boxGeometry args={[0.5, 0.35, 1.33]} />
          <meshStandardMaterial color="#0F172A" roughness={0.1} metalness={0.7} />
        </mesh>
      ))}

      {/* Bogies / Wheels */}
      {[-1.2, 1.2].map((x, i) => (
        <mesh key={i} position={[x, 0.16, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.2, 0.2, 1.36, 12]} />
          <meshStandardMaterial color="#334155" metalness={0.7} roughness={0.4} />
        </mesh>
      ))}

      {/* Coach 1 */}
      <group position={[-4.2, 0, 0]}>
        <mesh position={[0, 0.75, 0]}>
          <boxGeometry args={[4.2, 1.15, 1.3]} />
          <meshStandardMaterial color="#e2e8f0" roughness={0.35} metalness={0.15} />
        </mesh>
        <mesh position={[0, 0.52, 0]}>
          <boxGeometry args={[4.22, 0.2, 1.32]} />
          <meshStandardMaterial color="#6366F1" emissive="#6366F1" emissiveIntensity={0.25} />
        </mesh>
        {[-1.5, -0.5, 0.5, 1.5].map((x, idx) => (
          <mesh key={idx} position={[x, 0.88, 0]}>
            <boxGeometry args={[0.65, 0.35, 1.33]} />
            <meshStandardMaterial color="#1E293B" emissive="#38BDF8" emissiveIntensity={0.18} />
          </mesh>
        ))}
        {[-1.4, 1.4].map((x, i) => (
          <mesh key={i} position={[x, 0.16, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.2, 0.2, 1.36, 12]} />
            <meshStandardMaterial color="#334155" metalness={0.7} roughness={0.4} />
          </mesh>
        ))}
      </group>

      {/* Coach 2 */}
      <group position={[-8.8, 0, 0]}>
        <mesh position={[0, 0.75, 0]}>
          <boxGeometry args={[4.2, 1.15, 1.3]} />
          <meshStandardMaterial color="#e2e8f0" roughness={0.35} metalness={0.15} />
        </mesh>
        <mesh position={[0, 0.52, 0]}>
          <boxGeometry args={[4.22, 0.2, 1.32]} />
          <meshStandardMaterial color="#14B8A6" emissive="#14B8A6" emissiveIntensity={0.25} />
        </mesh>
        {[-1.5, -0.5, 0.5, 1.5].map((x, idx) => (
          <mesh key={idx} position={[x, 0.88, 0]}>
            <boxGeometry args={[0.65, 0.35, 1.33]} />
            <meshStandardMaterial color="#1E293B" emissive="#38BDF8" emissiveIntensity={0.18} />
          </mesh>
        ))}
      </group>
    </group>
  );
}
