import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface AsteroidFieldProps {
  count?: number;
  radius?: number;
  thickness?: number;
  position?: [number, number, number];
  rotationSpeed?: number;
}

const AsteroidField = ({ 
  count = 200, 
  radius = 30, 
  thickness = 8,
  position = [0, 0, 0],
  rotationSpeed = 0.1
}: AsteroidFieldProps) => {
  const instancedMeshRef = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  // Generate asteroid data
  const asteroidData = useMemo(() => {
    return Array.from({ length: count }, () => ({
      angle: Math.random() * Math.PI * 2,
      distance: radius + (Math.random() - 0.5) * thickness,
      height: (Math.random() - 0.5) * thickness * 0.3,
      scale: 0.1 + Math.random() * 0.4,
      rotationSpeed: (Math.random() - 0.5) * 2,
      orbitSpeed: 0.02 + Math.random() * 0.03,
    }));
  }, [count, radius, thickness]);

  useFrame((state) => {
    if (!instancedMeshRef.current) return;

    asteroidData.forEach((asteroid, i) => {
      // Update orbit position
      const angle = asteroid.angle + state.clock.elapsedTime * asteroid.orbitSpeed * rotationSpeed;
      
      dummy.position.set(
        Math.cos(angle) * asteroid.distance + position[0],
        asteroid.height + Math.sin(state.clock.elapsedTime * asteroid.rotationSpeed) * 0.2 + position[1],
        Math.sin(angle) * asteroid.distance + position[2]
      );
      
      // Tumbling rotation
      dummy.rotation.x = state.clock.elapsedTime * asteroid.rotationSpeed;
      dummy.rotation.y = state.clock.elapsedTime * asteroid.rotationSpeed * 0.7;
      dummy.rotation.z = state.clock.elapsedTime * asteroid.rotationSpeed * 0.5;
      
      dummy.scale.setScalar(asteroid.scale);
      dummy.updateMatrix();
      
      instancedMeshRef.current!.setMatrixAt(i, dummy.matrix);
    });
    
    instancedMeshRef.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh 
      ref={instancedMeshRef} 
      args={[undefined, undefined, count]}
      castShadow
      receiveShadow
    >
      <dodecahedronGeometry args={[1, 0]} />
      <meshStandardMaterial 
        color="#6b7280"
        roughness={0.9}
        metalness={0.2}
        emissive="#374151"
        emissiveIntensity={0.1}
      />
    </instancedMesh>
  );
};

export default AsteroidField;
