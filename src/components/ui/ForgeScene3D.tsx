import { useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { ContactShadows, Environment, Float } from "@react-three/drei";
import * as THREE from "three";

function ForgeSculpture() {
  const groupRef = useRef<THREE.Group>(null);
  const coreRef = useRef<THREE.Mesh>(null);
  const outerRingRef = useRef<THREE.Mesh>(null);
  const innerRingRef = useRef<THREE.Mesh>(null);

  useFrame((state, delta) => {
    const { pointer } = state;

    if (groupRef.current) {
      groupRef.current.rotation.y = THREE.MathUtils.lerp(
        groupRef.current.rotation.y,
        pointer.x * 0.45,
        0.05
      );
      groupRef.current.rotation.x = THREE.MathUtils.lerp(
        groupRef.current.rotation.x,
        -pointer.y * 0.3,
        0.05
      );
    }

    if (coreRef.current) {
      coreRef.current.rotation.y += delta * 0.18;
      coreRef.current.rotation.x += delta * 0.08;
    }

    if (outerRingRef.current) {
      outerRingRef.current.rotation.z -= delta * 0.22;
      outerRingRef.current.rotation.x = Math.PI / 3;
    }

    if (innerRingRef.current) {
      innerRingRef.current.rotation.y += delta * 0.3;
      innerRingRef.current.rotation.z = -Math.PI / 5;
    }
  });

  return (
    <group ref={groupRef}>
      <Float speed={1.6} rotationIntensity={0.25} floatIntensity={0.55}>
        {/* Matte ceramic/basalt core */}
        <mesh ref={coreRef} castShadow receiveShadow>
          <icosahedronGeometry args={[1.15, 0]} />
          <meshPhysicalMaterial
            color="#201d1a"
            roughness={0.42}
            metalness={0.25}
            clearcoat={0.35}
            clearcoatRoughness={0.3}
            flatShading
          />
        </mesh>

        {/* Brushed brass outer ring */}
        <mesh ref={outerRingRef}>
          <torusGeometry args={[1.85, 0.025, 24, 120]} />
          <meshStandardMaterial
            color="#c8a86b"
            metalness={0.92}
            roughness={0.22}
          />
        </mesh>

        {/* Terracotta inner orbital ring */}
        <mesh ref={innerRingRef}>
          <torusGeometry args={[1.52, 0.016, 16, 100]} />
          <meshStandardMaterial
            color="#d4623a"
            metalness={0.65}
            roughness={0.35}
          />
        </mesh>
      </Float>
    </group>
  );
}

export function ForgeScene3D({ className = "h-full w-full" }: { className?: string }) {
  return (
    <div className={className}>
      <Canvas
        dpr={[1, 2]}
        camera={{ position: [0, 0, 5.2], fov: 38 }}
        gl={{ antialias: true, alpha: true }}
      >
        <ambientLight intensity={0.45} color="#f3efe8" />
        <directionalLight position={[5, 5, 5]} intensity={1.8} color="#f5e6d3" />
        <pointLight position={[-4, -2, 3]} intensity={3.2} color="#d4623a" />
        <pointLight position={[3, 4, -3]} intensity={1.5} color="#6d8c73" />

        <ForgeSculpture />

        <ContactShadows
          position={[0, -2.1, 0]}
          opacity={0.45}
          scale={8}
          blur={2.4}
          color="#000000"
        />
        <Environment preset="studio" />
      </Canvas>
    </div>
  );
}