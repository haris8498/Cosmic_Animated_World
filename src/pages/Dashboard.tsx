import { useState, useRef, useEffect } from 'react';
import { motion, useScroll, useTransform, AnimatePresence } from 'framer-motion';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls, Stars, Float, Text, Html } from '@react-three/drei';
import { Link, useNavigate } from 'react-router-dom';
import { 
  Rocket, 
  Globe2, 
  Telescope, 
  Compass,
  Volume2,
  VolumeX,
  Menu,
  X,
  Sparkles,
  Orbit
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import StarField from '@/components/universe/StarField';
import Planet from '@/components/universe/Planet';
import { useSpaceSound } from '@/hooks/useSound';
import * as THREE from 'three';

// Mouse-responsive camera
const MouseCamera = () => {
  const { camera } = useThree();
  const mousePosition = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      mousePosition.current.x = (e.clientX / window.innerWidth - 0.5) * 2;
      mousePosition.current.y = (e.clientY / window.innerHeight - 0.5) * 2;
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  useFrame(() => {
    camera.position.x += (mousePosition.current.x * 3 - camera.position.x) * 0.05;
    camera.position.y += (-mousePosition.current.y * 2 - camera.position.y) * 0.05;
    camera.lookAt(0, 0, -20);
  });

  return null;
};

// Main Dashboard Scene
const DashboardScene = () => {
  return (
    <>
      <ambientLight intensity={0.3} />
      <pointLight position={[10, 10, 10]} intensity={2} color="#00d4ff" />
      <pointLight position={[-10, -10, -10]} intensity={1} color="#ff00ff" />
      <pointLight position={[0, 20, 0]} intensity={0.8} color="#ffd700" />

      <StarField count={4000} radius={100} />
      <Stars radius={150} depth={80} count={2000} factor={5} fade speed={0.5} />

      {/* Central Sun */}
      <Float speed={1} rotationIntensity={0.2}>
        <mesh position={[0, 0, -50]}>
          <sphereGeometry args={[8, 64, 64]} />
          <meshBasicMaterial color="#ffd700" />
        </mesh>
        <mesh position={[0, 0, -50]}>
          <sphereGeometry args={[10, 32, 32]} />
          <meshBasicMaterial color="#ffd700" transparent opacity={0.3} />
        </mesh>
      </Float>

      {/* Orbiting Planets */}
      <Planet
        position={[0, 0, -50]}
        size={2}
        color="#3b82f6"
        emissiveColor="#1d4ed8"
        orbitRadius={20}
        orbitSpeed={0.3}
        hasRing
        ringColor="#60a5fa"
        glowIntensity={0.6}
      />
      <Planet
        position={[0, 0, -50]}
        size={3}
        color="#8b5cf6"
        emissiveColor="#7c3aed"
        orbitRadius={30}
        orbitSpeed={0.2}
        glowIntensity={0.5}
      />
      <Planet
        position={[0, 0, -50]}
        size={1.5}
        color="#f97316"
        emissiveColor="#ea580c"
        orbitRadius={40}
        orbitSpeed={0.4}
        glowIntensity={0.7}
      />
      <Planet
        position={[0, 0, -50]}
        size={4}
        color="#14b8a6"
        emissiveColor="#0d9488"
        orbitRadius={55}
        orbitSpeed={0.15}
        hasRing
        ringColor="#2dd4bf"
        glowIntensity={0.4}
      />
      <Planet
        position={[0, 0, -50]}
        size={2.5}
        color="#ec4899"
        emissiveColor="#db2777"
        orbitRadius={70}
        orbitSpeed={0.1}
        glowIntensity={0.5}
      />

      <MouseCamera />
      <OrbitControls
        enableZoom
        enablePan={false}
        enableRotate
        autoRotate
        autoRotateSpeed={0.2}
        minDistance={20}
        maxDistance={100}
      />
    </>
  );
};

const Dashboard = () => {
  const [isMuted, setIsMuted] = useState(true);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const { play, playAmbience, stopAmbience, setMuted } = useSpaceSound();
  const navigate = useNavigate();
  const containerRef = useRef<HTMLDivElement>(null);
  
  const { scrollYProgress } = useScroll({ container: containerRef });
  const backgroundY = useTransform(scrollYProgress, [0, 1], ['0%', '30%']);
  const opacity = useTransform(scrollYProgress, [0, 0.3], [1, 0.8]);

  useEffect(() => {
    if (!isMuted) {
      playAmbience();
    }
    return () => stopAmbience();
  }, [isMuted, playAmbience, stopAmbience]);

  const toggleMute = () => {
    const newMuted = !isMuted;
    setIsMuted(newMuted);
    setMuted(newMuted);
    if (!newMuted) play('click', 0.3);
  };

  const navItems = [
    { name: 'Explore', path: '/explore', icon: Telescope },
    { name: 'Planets', path: '/planets', icon: Globe2 },
    { name: 'Journey', path: '/journey', icon: Compass },
  ];

  return (
    <div 
      ref={containerRef}
      className="relative min-h-screen w-full overflow-x-hidden overflow-y-auto bg-background"
    >
      {/* 3D Background */}
      <motion.div 
        className="fixed inset-0 z-0"
        style={{ y: backgroundY }}
      >
        <Canvas camera={{ position: [0, 0, 40], fov: 60 }}>
          <DashboardScene />
        </Canvas>
      </motion.div>

      {/* Overlay */}
      <div className="fixed inset-0 z-[1] pointer-events-none bg-gradient-to-b from-background/20 via-transparent to-background/60" />

      {/* Navigation */}
      <motion.nav
        initial={{ y: -100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.5, type: 'spring', stiffness: 100 }}
        className="fixed top-0 left-0 right-0 z-50 px-6 py-4"
      >
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <motion.div
            whileHover={{ scale: 1.05 }}
            className="flex items-center gap-3 cursor-pointer"
            onClick={() => navigate('/dashboard')}
          >
            <Orbit className="w-8 h-8 text-nebula-cyan" />
            <span className="font-orbitron text-xl font-bold nebula-gradient glow-text">
              UNIVERSE
            </span>
          </motion.div>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-6">
            {navItems.map((item) => (
              <motion.div
                key={item.name}
                whileHover={{ scale: 1.1, y: -2 }}
                whileTap={{ scale: 0.95 }}
              >
                <Link
                  to={item.path}
                  className="flex items-center gap-2 px-4 py-2 glass-panel font-exo text-foreground hover:text-nebula-cyan transition-colors"
                  onMouseEnter={() => !isMuted && play('hover', 0.15)}
                  onClick={() => play('click', 0.3)}
                >
                  <item.icon className="w-5 h-5" />
                  {item.name}
                </Link>
              </motion.div>
            ))}
          </div>

          {/* Controls */}
          <div className="flex items-center gap-4">
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={toggleMute}
              className="p-3 glass-panel hover:bg-muted/30 transition-all"
            >
              {isMuted ? (
                <VolumeX className="w-5 h-5 text-muted-foreground" />
              ) : (
                <Volume2 className="w-5 h-5 text-nebula-cyan" />
              )}
            </motion.button>

            {/* Mobile menu toggle */}
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="md:hidden p-3 glass-panel"
            >
              {isMenuOpen ? (
                <X className="w-5 h-5 text-foreground" />
              ) : (
                <Menu className="w-5 h-5 text-foreground" />
              )}
            </motion.button>
          </div>
        </div>

        {/* Mobile Menu */}
        <AnimatePresence>
          {isMenuOpen && (
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="md:hidden mt-4 glass-panel p-4"
            >
              {navItems.map((item) => (
                <Link
                  key={item.name}
                  to={item.path}
                  className="flex items-center gap-3 px-4 py-3 font-exo text-foreground hover:text-nebula-cyan hover:bg-muted/20 rounded-lg transition-colors"
                  onClick={() => {
                    setIsMenuOpen(false);
                    play('click', 0.3);
                  }}
                >
                  <item.icon className="w-5 h-5" />
                  {item.name}
                </Link>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </motion.nav>

      {/* Main Content */}
      <div className="relative z-10 pt-32 pb-20 px-6">
        <div className="max-w-7xl mx-auto">
          {/* Hero Section */}
          <motion.section
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.8, duration: 0.8 }}
            className="text-center mb-20"
            style={{ opacity }}
          >
            <motion.div
              animate={{ y: [0, -10, 0] }}
              transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
            >
              <h1 className="font-orbitron text-5xl md:text-7xl font-black mb-6">
                <span className="nebula-gradient glow-text">Welcome to the</span>
                <br />
                <span className="text-foreground">Mysterious Universe</span>
              </h1>
            </motion.div>
            <p className="font-exo text-xl text-muted-foreground max-w-2xl mx-auto mb-8">
              Explore distant galaxies, discover new planets, and journey through the cosmos
              in this interactive 3D experience.
            </p>
            <motion.div
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <Button
                size="lg"
                className="bg-gradient-to-r from-nebula-cyan via-nebula-magenta to-nebula-gold text-primary-foreground font-orbitron text-lg px-8 py-6 rounded-xl"
                onClick={() => {
                  play('whoosh', 0.5);
                  navigate('/explore');
                }}
              >
                <Rocket className="mr-3 w-6 h-6" />
                Start Your Journey
              </Button>
            </motion.div>
          </motion.section>

          {/* Feature Cards */}
          <motion.section
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.2 }}
            className="grid md:grid-cols-3 gap-8"
          >
            {[
              {
                icon: Telescope,
                title: 'Explore Galaxies',
                description: 'Discover distant nebulae and star systems with interactive 3D exploration.',
                color: 'from-nebula-cyan to-blue-500',
                path: '/explore',
              },
              {
                icon: Globe2,
                title: 'Visit Planets',
                description: 'Journey to exotic worlds with unique atmospheres and landscapes.',
                color: 'from-nebula-magenta to-purple-500',
                path: '/planets',
              },
              {
                icon: Sparkles,
                title: 'Cosmic Journey',
                description: 'Experience breathtaking travel through wormholes and space-time.',
                color: 'from-nebula-gold to-orange-500',
                path: '/journey',
              },
            ].map((feature, index) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 50 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 1.4 + index * 0.2 }}
                whileHover={{ 
                  y: -10, 
                  boxShadow: '0 20px 60px rgba(0, 212, 255, 0.3)' 
                }}
                className="glass-panel p-8 cursor-pointer group"
                onClick={() => {
                  play('click', 0.4);
                  navigate(feature.path);
                }}
                onMouseEnter={() => !isMuted && play('hover', 0.15)}
              >
                <div className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${feature.color} flex items-center justify-center mb-6 group-hover:scale-110 transition-transform`}>
                  <feature.icon className="w-8 h-8 text-primary-foreground" />
                </div>
                <h3 className="font-orbitron text-xl font-bold text-foreground mb-3">
                  {feature.title}
                </h3>
                <p className="font-exo text-muted-foreground">
                  {feature.description}
                </p>
              </motion.div>
            ))}
          </motion.section>
        </div>
      </div>

      {/* Scroll indicator */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 2 }}
        className="fixed bottom-8 left-1/2 -translate-x-1/2 z-20"
      >
        <motion.div
          animate={{ y: [0, 10, 0] }}
          transition={{ duration: 2, repeat: Infinity }}
          className="flex flex-col items-center gap-2"
        >
          <span className="font-exo text-sm text-muted-foreground">Scroll to explore</span>
          <div className="w-6 h-10 border-2 border-muted-foreground/50 rounded-full flex justify-center pt-2">
            <motion.div
              animate={{ y: [0, 12, 0] }}
              transition={{ duration: 1.5, repeat: Infinity }}
              className="w-1.5 h-1.5 bg-nebula-cyan rounded-full"
            />
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
};

export default Dashboard;
