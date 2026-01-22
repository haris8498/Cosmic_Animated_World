import { useRef, useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls, Stars, Float } from '@react-three/drei';
import { Link } from 'react-router-dom';
import { ArrowLeft, Volume2, VolumeX, Sparkles, X } from 'lucide-react';
import StarField from '@/components/universe/StarField';
import Planet from '@/components/universe/Planet';
import Constellation, { CONSTELLATIONS } from '@/components/universe/Constellation';
import AsteroidField from '@/components/universe/AsteroidField';
import BlackHole from '@/components/universe/BlackHole';
import { useSpaceSound } from '@/hooks/useSound';
import * as THREE from 'three';

// Parallax camera that responds to mouse
const ParallaxCamera = () => {
  const { camera } = useThree();
  const mouse = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      mouse.current.x = (e.clientX / window.innerWidth - 0.5) * 2;
      mouse.current.y = (e.clientY / window.innerHeight - 0.5) * 2;
    };
    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  useFrame(() => {
    camera.position.x += (mouse.current.x * 8 - camera.position.x) * 0.03;
    camera.position.y += (-mouse.current.y * 5 - camera.position.y) * 0.03;
    camera.lookAt(0, 0, -30);
  });

  return null;
};

// Nebula effect
const Nebula = () => {
  const meshRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.rotation.z = state.clock.elapsedTime * 0.02;
    }
  });

  return (
    <mesh ref={meshRef} position={[0, 0, -80]}>
      <planeGeometry args={[150, 150]} />
      <meshBasicMaterial
        color="#8b5cf6"
        transparent
        opacity={0.1}
        side={THREE.DoubleSide}
      />
    </mesh>
  );
};

interface ConstellationInfo {
  name: string;
  description: string;
  facts: string[];
}

const constellationInfo: Record<string, ConstellationInfo> = {
  Orion: {
    name: 'Orion - The Hunter',
    description: 'One of the most recognizable constellations in the night sky, visible throughout the world.',
    facts: [
      'Contains the famous Orion Nebula',
      'Betelgeuse is a red supergiant star',
      'Best visible in January',
    ],
  },
  'Big Dipper': {
    name: 'Big Dipper - Ursa Major',
    description: 'Part of the larger Ursa Major constellation, used for navigation for centuries.',
    facts: [
      'Points to the North Star',
      'Never sets in northern latitudes',
      'Known in many cultures worldwide',
    ],
  },
  Cassiopeia: {
    name: 'Cassiopeia - The Queen',
    description: 'A W-shaped constellation named after a vain queen in Greek mythology.',
    facts: [
      'Visible year-round in the Northern Hemisphere',
      'Contains several star clusters',
      'Supernova observed here in 1572',
    ],
  },
  Scorpius: {
    name: 'Scorpius - The Scorpion',
    description: 'A zodiac constellation resembling a scorpion with a curved tail.',
    facts: [
      'Contains Antares, a red supergiant',
      'Best visible in summer',
      'Mythologically killed Orion',
    ],
  },
};

const ExplorePage = () => {
  const [isMuted, setIsMuted] = useState(true);
  const [selectedConstellation, setSelectedConstellation] = useState<ConstellationInfo | null>(null);
  const { play, playAmbience, stopAmbience, setMuted } = useSpaceSound();
  const containerRef = useRef<HTMLDivElement>(null);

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

  const handleConstellationClick = (name: string) => {
    play('success', 0.4);
    setSelectedConstellation(constellationInfo[name] || null);
  };

  return (
    <div
      ref={containerRef}
      className="relative min-h-screen w-full overflow-x-hidden overflow-y-auto bg-background"
    >
      {/* 3D Background */}
      <div className="fixed inset-0 z-0">
        <Canvas camera={{ position: [0, 0, 40], fov: 60 }}>
          <ambientLight intensity={0.15} />
          <pointLight position={[20, 20, 20]} intensity={1.5} color="#00d4ff" />
          <pointLight position={[-20, -20, -20]} intensity={0.8} color="#ff00ff" />
          <pointLight position={[0, 0, -50]} intensity={1} color="#ffd700" />

          <StarField count={5000} radius={100} />
          <Stars radius={150} depth={80} count={3000} factor={5} fade speed={0.3} />
          <Nebula />

          {/* Constellations */}
          <Constellation 
            {...CONSTELLATIONS.orion} 
            position={[-25, 10, -40]} 
            scale={2}
            onClick={() => handleConstellationClick('Orion')}
          />
          <Constellation 
            {...CONSTELLATIONS.bigDipper} 
            position={[20, 15, -45]} 
            scale={1.8}
            onClick={() => handleConstellationClick('Big Dipper')}
          />
          <Constellation 
            {...CONSTELLATIONS.cassiopeia} 
            position={[0, 25, -50]} 
            scale={2}
            onClick={() => handleConstellationClick('Cassiopeia')}
          />
          <Constellation 
            {...CONSTELLATIONS.scorpius} 
            position={[-30, -10, -35]} 
            scale={1.5}
            onClick={() => handleConstellationClick('Scorpius')}
          />

          {/* Asteroid Field */}
          <AsteroidField 
            count={300} 
            radius={60} 
            thickness={15} 
            position={[0, 0, -60]}
            rotationSpeed={0.15}
          />

          {/* Black Hole */}
          <BlackHole 
            position={[40, -20, -70]} 
            size={4}
            accretionDiskSize={12}
            gravitationalStrength={0.6}
          />

          {/* Floating planets */}
          <Float speed={0.5} rotationIntensity={0.3}>
            <Planet
              position={[-35, -15, -50]}
              size={5}
              color="#00d4ff"
              emissiveColor="#0891b2"
              orbitRadius={8}
              orbitSpeed={0.1}
              glowIntensity={0.7}
              hasRing
              ringColor="#22d3ee"
            />
          </Float>

          <Float speed={0.8} rotationIntensity={0.2}>
            <Planet
              position={[30, 10, -55]}
              size={6}
              color="#8b5cf6"
              emissiveColor="#7c3aed"
              glowIntensity={0.6}
            />
          </Float>

          <ParallaxCamera />
          <OrbitControls
            enableZoom
            enablePan={false}
            autoRotate
            autoRotateSpeed={0.1}
            minDistance={20}
            maxDistance={80}
          />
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

      {/* Content */}
      <div className="relative z-10 pt-32 pb-20 px-6">
        <div className="max-w-6xl mx-auto">
          {/* Header */}
          <motion.header
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="text-center mb-16"
          >
            <motion.div
              animate={{ rotate: [0, 360] }}
              transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
              className="inline-block mb-6"
            >
              <Sparkles className="w-16 h-16 text-nebula-cyan" />
            </motion.div>
            <h1 className="font-orbitron text-5xl md:text-7xl font-black mb-6">
              <span className="nebula-gradient glow-text">Explore</span>
              <br />
              <span className="text-foreground">The Cosmos</span>
            </h1>
            <p className="font-exo text-xl text-muted-foreground max-w-2xl mx-auto">
              Click on constellations to learn about them • Observe the asteroid belt • 
              Witness the gravitational power of a black hole
            </p>
          </motion.header>

          {/* Interactive Guide */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
            className="grid md:grid-cols-3 gap-6 mb-12"
          >
            {[
              { icon: '⭐', title: 'Constellations', desc: 'Click the glowing star patterns' },
              { icon: '☄️', title: 'Asteroid Belt', desc: 'Watch rocks orbit in space' },
              { icon: '🕳️', title: 'Black Hole', desc: 'See gravitational lensing effects' },
            ].map((item, i) => (
              <motion.div
                key={item.title}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.8 + i * 0.1 }}
                className="glass-panel p-6 text-center"
              >
                <div className="text-4xl mb-3">{item.icon}</div>
                <h3 className="font-orbitron text-lg text-foreground mb-2">{item.title}</h3>
                <p className="font-exo text-sm text-muted-foreground">{item.desc}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </div>

      {/* Constellation Info Modal */}
      <AnimatePresence>
        {selectedConstellation && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-background/50 backdrop-blur-sm"
            onClick={() => setSelectedConstellation(null)}
          >
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.8, opacity: 0 }}
              className="glass-panel p-8 max-w-md glow-border"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex justify-between items-start mb-4">
                <h2 className="font-orbitron text-2xl font-bold text-nebula-gold">
                  {selectedConstellation.name}
                </h2>
                <button
                  onClick={() => setSelectedConstellation(null)}
                  className="text-muted-foreground hover:text-foreground"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>
              <p className="font-exo text-muted-foreground mb-6">
                {selectedConstellation.description}
              </p>
              <div className="space-y-3">
                {selectedConstellation.facts.map((fact, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.1 }}
                    className="flex items-center gap-3"
                  >
                    <Sparkles className="w-4 h-4 text-nebula-cyan flex-shrink-0" />
                    <span className="font-exo text-foreground">{fact}</span>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default ExplorePage;
