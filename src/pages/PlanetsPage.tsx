import { useRef, useEffect, useState, Suspense } from 'react';
import { motion } from 'framer-motion';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Stars, Float, Html } from '@react-three/drei';
import { Link } from 'react-router-dom';
import { ArrowLeft, Volume2, VolumeX, Info } from 'lucide-react';
import StarField from '@/components/universe/StarField';
import Planet from '@/components/universe/Planet';
import { useSpaceSound } from '@/hooks/useSound';
import * as THREE from 'three';

interface PlanetData {
  name: string;
  size: number;
  color: string;
  emissiveColor: string;
  orbitRadius: number;
  orbitSpeed: number;
  hasRing: boolean;
  ringColor?: string;
  description: string;
  facts: string[];
}

const planetsData: PlanetData[] = [
  {
    name: 'Mercury',
    size: 0.8,
    color: '#9ca3af',
    emissiveColor: '#6b7280',
    orbitRadius: 12,
    orbitSpeed: 0.8,
    hasRing: false,
    description: 'The smallest planet and closest to the Sun.',
    facts: ['Day: 59 Earth days', 'Year: 88 Earth days', 'No moons'],
  },
  {
    name: 'Venus',
    size: 1.2,
    color: '#fbbf24',
    emissiveColor: '#d97706',
    orbitRadius: 18,
    orbitSpeed: 0.6,
    hasRing: false,
    description: 'The hottest planet with thick toxic atmosphere.',
    facts: ['Day: 243 Earth days', 'Year: 225 Earth days', 'Rotates backwards'],
  },
  {
    name: 'Earth',
    size: 1.3,
    color: '#3b82f6',
    emissiveColor: '#2563eb',
    orbitRadius: 24,
    orbitSpeed: 0.5,
    hasRing: false,
    description: 'Our home - the only known planet with life.',
    facts: ['Day: 24 hours', 'Year: 365 days', '1 Moon'],
  },
  {
    name: 'Mars',
    size: 1,
    color: '#ef4444',
    emissiveColor: '#dc2626',
    orbitRadius: 30,
    orbitSpeed: 0.4,
    hasRing: false,
    description: 'The Red Planet - future home for humanity?',
    facts: ['Day: 24.6 hours', 'Year: 687 Earth days', '2 Moons'],
  },
  {
    name: 'Jupiter',
    size: 3.5,
    color: '#f97316',
    emissiveColor: '#ea580c',
    orbitRadius: 42,
    orbitSpeed: 0.25,
    hasRing: false,
    description: 'The largest planet with the Great Red Spot.',
    facts: ['Day: 10 hours', 'Year: 12 Earth years', '95 Moons'],
  },
  {
    name: 'Saturn',
    size: 3,
    color: '#eab308',
    emissiveColor: '#ca8a04',
    orbitRadius: 55,
    orbitSpeed: 0.18,
    hasRing: true,
    ringColor: '#fde047',
    description: 'Famous for its spectacular ring system.',
    facts: ['Day: 10.7 hours', 'Year: 29 Earth years', '146 Moons'],
  },
  {
    name: 'Uranus',
    size: 2,
    color: '#06b6d4',
    emissiveColor: '#0891b2',
    orbitRadius: 68,
    orbitSpeed: 0.12,
    hasRing: true,
    ringColor: '#22d3ee',
    description: 'The ice giant that rotates on its side.',
    facts: ['Day: 17 hours', 'Year: 84 Earth years', '28 Moons'],
  },
  {
    name: 'Neptune',
    size: 1.9,
    color: '#3b82f6',
    emissiveColor: '#1d4ed8',
    orbitRadius: 80,
    orbitSpeed: 0.08,
    hasRing: false,
    description: 'The windiest planet with supersonic storms.',
    facts: ['Day: 16 hours', 'Year: 165 Earth years', '16 Moons'],
  },
];

// Interactive planet with tooltip
const InteractivePlanet = ({ planet, onClick }: { planet: PlanetData; onClick: () => void }) => {
  const [hovered, setHovered] = useState(false);
  const meshRef = useRef<THREE.Mesh>(null);
  const groupRef = useRef<THREE.Group>(null);
  const initialAngle = useRef(Math.random() * Math.PI * 2);

  useFrame((state) => {
    if (groupRef.current) {
      const angle = initialAngle.current + state.clock.elapsedTime * planet.orbitSpeed;
      groupRef.current.position.x = Math.cos(angle) * planet.orbitRadius;
      groupRef.current.position.z = Math.sin(angle) * planet.orbitRadius - 40;
    }
    if (meshRef.current) {
      meshRef.current.rotation.y += 0.01;
    }
  });

  return (
    <group ref={groupRef}>
      <Float speed={2} rotationIntensity={0.1} floatIntensity={0.3}>
        <mesh
          ref={meshRef}
          onPointerOver={() => setHovered(true)}
          onPointerOut={() => setHovered(false)}
          onClick={onClick}
        >
          <sphereGeometry args={[planet.size, 64, 64]} />
          <meshStandardMaterial
            color={planet.color}
            emissive={planet.emissiveColor}
            emissiveIntensity={hovered ? 1 : 0.5}
            roughness={0.7}
            metalness={0.3}
          />
        </mesh>

        {/* Glow */}
        <mesh>
          <sphereGeometry args={[planet.size * 1.15, 32, 32]} />
          <meshBasicMaterial
            color={planet.emissiveColor}
            transparent
            opacity={hovered ? 0.4 : 0.2}
            side={THREE.BackSide}
          />
        </mesh>

        {/* Ring */}
        {planet.hasRing && (
          <mesh rotation={[Math.PI / 2.5, 0, 0]}>
            <ringGeometry args={[planet.size * 1.4, planet.size * 2, 64]} />
            <meshBasicMaterial
              color={planet.ringColor}
              transparent
              opacity={0.6}
              side={THREE.DoubleSide}
            />
          </mesh>
        )}

        {/* Label */}
        {hovered && (
          <Html center distanceFactor={15}>
            <div className="glass-panel px-4 py-2 whitespace-nowrap">
              <span className="font-orbitron text-sm text-nebula-cyan">{planet.name}</span>
            </div>
          </Html>
        )}
      </Float>
    </group>
  );
};

// Sun
const Sun = () => {
  const meshRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.rotation.y = state.clock.elapsedTime * 0.05;
    }
  });

  return (
    <Float speed={1} rotationIntensity={0.1}>
      <mesh ref={meshRef} position={[0, 0, -40]}>
        <sphereGeometry args={[6, 64, 64]} />
        <meshBasicMaterial color="#ffd700" />
      </mesh>
      <mesh position={[0, 0, -40]}>
        <sphereGeometry args={[7, 32, 32]} />
        <meshBasicMaterial color="#ffd700" transparent opacity={0.4} />
      </mesh>
      <mesh position={[0, 0, -40]}>
        <sphereGeometry args={[8, 32, 32]} />
        <meshBasicMaterial color="#ff8c00" transparent opacity={0.2} />
      </mesh>
      <pointLight position={[0, 0, -40]} intensity={3} color="#ffd700" distance={200} />
    </Float>
  );
};

const PlanetsPage = () => {
  const [isMuted, setIsMuted] = useState(true);
  const [selectedPlanet, setSelectedPlanet] = useState<PlanetData | null>(null);
  const { play, playAmbience, stopAmbience, setMuted } = useSpaceSound();

  useEffect(() => {
    if (!isMuted) playAmbience();
    return () => stopAmbience();
  }, [isMuted, playAmbience, stopAmbience]);

  const toggleMute = () => {
    const newMuted = !isMuted;
    setIsMuted(newMuted);
    setMuted(newMuted);
    if (!newMuted) play('click', 0.3);
  };

  return (
    <div className="relative min-h-screen w-full overflow-hidden bg-background">
      {/* 3D Scene */}
      <div className="fixed inset-0 z-0">
        <Canvas camera={{ position: [0, 20, 60], fov: 60 }}>
          <Suspense fallback={null}>
            <ambientLight intensity={0.1} />
            <StarField count={3000} radius={120} />
            <Stars radius={150} depth={80} count={2000} factor={4} fade speed={0.3} />

            <Sun />

            {planetsData.map((planet) => (
              <InteractivePlanet
                key={planet.name}
                planet={planet}
                onClick={() => {
                  setSelectedPlanet(planet);
                  play('click', 0.4);
                }}
              />
            ))}

            <OrbitControls
              enableZoom
              enablePan
              autoRotate
              autoRotateSpeed={0.1}
              minDistance={30}
              maxDistance={120}
            />
          </Suspense>
        </Canvas>
      </div>

      {/* Navigation */}
      <nav className="fixed top-6 left-6 right-6 z-50 flex justify-between items-center">
        <motion.div
          initial={{ x: -50, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          whileHover={{ scale: 1.05 }}
        >
          <Link
            to="/dashboard"
            className="flex items-center gap-2 px-4 py-2 glass-panel font-exo text-foreground hover:text-nebula-cyan transition-colors"
            onClick={() => play('click', 0.3)}
          >
            <ArrowLeft className="w-5 h-5" />
            Back
          </Link>
        </motion.div>

        <motion.button
          initial={{ x: 50, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          whileHover={{ scale: 1.1 }}
          onClick={toggleMute}
          className="p-3 glass-panel"
        >
          {isMuted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5 text-nebula-cyan" />}
        </motion.button>
      </nav>

      {/* Title */}
      <motion.div
        initial={{ opacity: 0, y: -30 }}
        animate={{ opacity: 1, y: 0 }}
        className="fixed top-24 left-0 right-0 z-20 text-center"
      >
        <h1 className="font-orbitron text-4xl md:text-5xl font-black">
          <span className="nebula-gradient glow-text">Solar System</span>
        </h1>
        <p className="font-exo text-muted-foreground mt-2">
          Click on planets to learn more • Drag to rotate • Scroll to zoom
        </p>
      </motion.div>

      {/* Planet Info Panel */}
      {selectedPlanet && (
        <motion.div
          initial={{ opacity: 0, x: 100 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: 100 }}
          className="fixed bottom-6 right-6 z-50 w-80 glass-panel p-6"
        >
          <div className="flex items-start justify-between mb-4">
            <h2 className="font-orbitron text-2xl font-bold text-foreground">
              {selectedPlanet.name}
            </h2>
            <button
              onClick={() => setSelectedPlanet(null)}
              className="text-muted-foreground hover:text-foreground"
            >
              ✕
            </button>
          </div>
          <p className="font-exo text-muted-foreground mb-4">
            {selectedPlanet.description}
          </p>
          <div className="space-y-2">
            {selectedPlanet.facts.map((fact, i) => (
              <div key={i} className="flex items-center gap-2">
                <Info className="w-4 h-4 text-nebula-cyan" />
                <span className="font-exo text-sm text-foreground">{fact}</span>
              </div>
            ))}
          </div>
        </motion.div>
      )}

      {/* Planet list */}
      <motion.div
        initial={{ opacity: 0, y: 50 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        className="fixed bottom-6 left-6 z-20 flex gap-2 flex-wrap max-w-md"
      >
        {planetsData.map((planet) => (
          <motion.button
            key={planet.name}
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => {
              setSelectedPlanet(planet);
              play('click', 0.3);
            }}
            className={`px-3 py-1.5 rounded-full font-exo text-sm transition-all ${
              selectedPlanet?.name === planet.name
                ? 'bg-nebula-cyan text-primary-foreground'
                : 'glass-panel text-foreground hover:text-nebula-cyan'
            }`}
            onMouseEnter={() => !isMuted && play('hover', 0.1)}
          >
            {planet.name}
          </motion.button>
        ))}
      </motion.div>
    </div>
  );
};

export default PlanetsPage;
