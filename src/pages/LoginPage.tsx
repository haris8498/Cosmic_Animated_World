import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Canvas } from '@react-three/fiber';
import { Stars, OrbitControls } from '@react-three/drei';
import { Volume2, VolumeX } from 'lucide-react';
import ShatteringText from '@/components/login/ShatteringText';
import LoginForm from '@/components/login/LoginForm';
import StarField from '@/components/universe/StarField';
import Planet from '@/components/universe/Planet';
import { useSpaceSound } from '@/hooks/useSound';
import { useNavigate } from 'react-router-dom';

type LoginPhase = 'intro' | 'assembling' | 'form' | 'launching';

const LoginPage = () => {
  const [phase, setPhase] = useState<LoginPhase>('intro');
  const [isMuted, setIsMuted] = useState(true);
  const { play, playAmbience, stopAmbience, setMuted } = useSpaceSound();
  const navigate = useNavigate();

  useEffect(() => {
    // Start intro after a brief delay
    const timer = setTimeout(() => {
      setPhase('assembling');
    }, 500);

    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!isMuted) {
      playAmbience();
    }
    return () => stopAmbience();
  }, [isMuted, playAmbience, stopAmbience]);

  const handleTextComplete = useCallback(() => {
    play('success', 0.3);
    setTimeout(() => {
      setPhase('form');
      play('whoosh', 0.4);
    }, 800);
  }, [play]);

  const handleLogin = useCallback(
    (email: string, password: string) => {
      play('click', 0.5);
      setPhase('launching');
      play('whoosh', 0.6);

      // Simulate login and navigate to dashboard
      setTimeout(() => {
        navigate('/dashboard');
      }, 2000);
    },
    [play, navigate]
  );

  const toggleMute = () => {
    const newMuted = !isMuted;
    setIsMuted(newMuted);
    setMuted(newMuted);
    if (!newMuted) {
      play('click', 0.3);
    }
  };

  return (
    <div className="relative min-h-screen w-full overflow-hidden bg-background">
      {/* 3D Background */}
      <div className="absolute inset-0 z-0">
        <Canvas camera={{ position: [0, 0, 20], fov: 60 }}>
          <ambientLight intensity={0.2} />
          <pointLight position={[10, 10, 10]} intensity={1} color="#00d4ff" />
          <pointLight position={[-10, -10, -10]} intensity={0.5} color="#ff00ff" />

          <StarField count={2000} radius={60} />
          <Stars radius={100} depth={50} count={1000} factor={4} fade speed={1} />

          {/* Floating planets in background */}
          <Planet
            position={[-15, 8, -30]}
            size={3}
            color="#3b82f6"
            emissiveColor="#1d4ed8"
            orbitRadius={5}
            orbitSpeed={0.2}
            hasRing
            ringColor="#60a5fa"
          />
          <Planet
            position={[18, -6, -35]}
            size={4}
            color="#8b5cf6"
            emissiveColor="#7c3aed"
            orbitRadius={8}
            orbitSpeed={0.15}
          />
          <Planet
            position={[8, 12, -40]}
            size={2}
            color="#f97316"
            emissiveColor="#ea580c"
            orbitRadius={4}
            orbitSpeed={0.3}
          />
          <Planet
            position={[-20, -10, -45]}
            size={5}
            color="#14b8a6"
            emissiveColor="#0d9488"
            orbitRadius={6}
            orbitSpeed={0.1}
          />

          <OrbitControls
            enableZoom={false}
            enablePan={false}
            autoRotate
            autoRotateSpeed={0.3}
          />
        </Canvas>
      </div>

      {/* Overlay gradient */}
      <div className="absolute inset-0 z-[1] pointer-events-none bg-gradient-to-b from-transparent via-transparent to-background/80" />

      {/* Sound Toggle */}
      <motion.button
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1 }}
        onClick={toggleMute}
        className="absolute top-6 right-6 z-50 p-3 glass-panel hover:bg-muted/30 transition-all duration-300"
        onMouseEnter={() => !isMuted && play('hover', 0.2)}
      >
        {isMuted ? (
          <VolumeX className="w-6 h-6 text-muted-foreground" />
        ) : (
          <Volume2 className="w-6 h-6 text-nebula-cyan" />
        )}
      </motion.button>

      {/* Main Content */}
      <div className="relative z-10 flex flex-col items-center justify-center min-h-screen p-4">
        {/* Shattering Universe Text */}
        <AnimatePresence>
          {(phase === 'assembling' || phase === 'form' || phase === 'intro') && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, scale: 1.5, filter: 'blur(20px)' }}
              transition={{ duration: 0.8 }}
              className="mb-12"
            >
              <ShatteringText
                text="UNIVERSE"
                isAnimating={phase !== 'intro'}
                onComplete={handleTextComplete}
              />
            </motion.div>
          )}
        </AnimatePresence>

        {/* Connecting text - fixed position, independent of UNIVERSE animation */}
        <AnimatePresence>
          {phase === 'assembling' && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ delay: 1.5, exit: { duration: 0.5 } }}
              className="absolute top-1/2 left-1/2 transform -translate-x-1/2 mt-16"
            >
              <p className="text-center text-muted-foreground font-exo text-lg whitespace-nowrap">
                Connecting to the cosmos...
              </p>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Login Form */}
        <AnimatePresence>
          {phase === 'form' && (
            <motion.div
              initial={{ opacity: 0, y: 100, scale: 0.8 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -100, scale: 0.8 }}
              transition={{ type: 'spring', damping: 20, stiffness: 100 }}
              className="glass-panel p-8 md:p-12 glow-border"
            >
              <motion.h2
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="text-2xl md:text-3xl font-orbitron font-bold text-center mb-8 text-foreground"
              >
                Enter the <span className="nebula-gradient glow-text">Mysterious</span> Universe
              </motion.h2>

              <LoginForm onLogin={handleLogin} />
            </motion.div>
          )}
        </AnimatePresence>

        {/* Launching Animation */}
        <AnimatePresence>
          {phase === 'launching' && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="text-center"
            >
              <motion.div
                animate={{
                  scale: [1, 1.2, 1],
                  rotate: [0, 180, 360],
                }}
                transition={{
                  duration: 2,
                  repeat: Infinity,
                  ease: 'easeInOut',
                }}
                className="w-24 h-24 mx-auto mb-8 rounded-full bg-gradient-to-r from-nebula-cyan via-nebula-magenta to-nebula-gold"
                style={{
                  boxShadow:
                    '0 0 40px rgba(0, 212, 255, 0.6), 0 0 80px rgba(255, 0, 255, 0.4), 0 0 120px rgba(255, 215, 0, 0.3)',
                }}
              />
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: [0.5, 1, 0.5] }}
                transition={{ duration: 1.5, repeat: Infinity }}
                className="font-orbitron text-2xl text-nebula-cyan glow-text"
              >
                Launching into Universe...
              </motion.p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Particle overlay effects */}
      <div className="absolute inset-0 z-[5] pointer-events-none star-field opacity-30" />
    </div>
  );
};

export default LoginPage;
