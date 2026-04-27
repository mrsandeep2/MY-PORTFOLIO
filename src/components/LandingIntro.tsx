import { motion, AnimatePresence } from 'framer-motion';
import { useEffect, useState, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Text3D, Center, Float, Sparkles, Stars } from '@react-three/drei';
import * as THREE from 'three';

// 3D Animated Logo
function AnimatedLogo() {
  const meshRef = useRef<THREE.Group>(null);
  const [hue, setHue] = useState(0);

  useFrame((state, delta) => {
    if (meshRef.current) {
      meshRef.current.rotation.y += delta * 0.5;
      meshRef.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.5) * 0.1;
    }
    setHue((prev) => (prev + delta * 0.1) % 1);
  });

  return (
    <group ref={meshRef}>
      <Float speed={2} rotationIntensity={0.5} floatIntensity={1}>
        <Center>
          {/* Glowing sphere behind text */}
          <mesh position={[0, 0, -2]}>
            <sphereGeometry args={[2, 32, 32]} />
            <meshBasicMaterial 
              color={new THREE.Color().setHSL(0.5, 1, 0.5)} 
              transparent 
              opacity={0.1} 
            />
          </mesh>
          
          {/* Main SK text with glow */}
          <mesh>
            <torusGeometry args={[1.5, 0.05, 16, 100]} />
            <meshStandardMaterial 
              color="#00ffff" 
              emissive="#00ffff" 
              emissiveIntensity={2}
              metalness={0.8}
              roughness={0.2}
            />
          </mesh>

          {/* Inner ring */}
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[1.2, 0.03, 16, 100]} />
            <meshStandardMaterial 
              color="#ff00ff" 
              emissive="#ff00ff" 
              emissiveIntensity={2}
              metalness={0.8}
              roughness={0.2}
            />
          </mesh>

          {/* Diagonal ring */}
          <mesh rotation={[Math.PI / 4, Math.PI / 4, 0]}>
            <torusGeometry args={[1.8, 0.02, 16, 100]} />
            <meshStandardMaterial 
              color="#00ff88" 
              emissive="#00ff88" 
              emissiveIntensity={2}
              metalness={0.8}
              roughness={0.2}
            />
          </mesh>

          {/* Center icosahedron */}
          <mesh>
            <icosahedronGeometry args={[0.5, 0]} />
            <meshStandardMaterial 
              color="#ffffff" 
              emissive="#00ffff" 
              emissiveIntensity={1}
              metalness={1}
              roughness={0}
              wireframe
            />
          </mesh>
        </Center>
      </Float>
    </group>
  );
}

// Particle system
function ParticleField() {
  const particlesRef = useRef<THREE.Points>(null);
  const count = 500;

  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);

  for (let i = 0; i < count; i++) {
    positions[i * 3] = (Math.random() - 0.5) * 20;
    positions[i * 3 + 1] = (Math.random() - 0.5) * 20;
    positions[i * 3 + 2] = (Math.random() - 0.5) * 20;

    const color = new THREE.Color();
    color.setHSL(Math.random() * 0.3 + 0.5, 1, 0.6);
    colors[i * 3] = color.r;
    colors[i * 3 + 1] = color.g;
    colors[i * 3 + 2] = color.b;
  }

  useFrame((state) => {
    if (particlesRef.current) {
      particlesRef.current.rotation.y = state.clock.elapsedTime * 0.05;
      particlesRef.current.rotation.x = state.clock.elapsedTime * 0.03;
    }
  });

  return (
    <points ref={particlesRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={count}
          array={positions}
          itemSize={3}
        />
        <bufferAttribute
          attach="attributes-color"
          count={count}
          array={colors}
          itemSize={3}
        />
      </bufferGeometry>
      <pointsMaterial
        size={0.05}
        vertexColors
        transparent
        opacity={0.8}
        sizeAttenuation
      />
    </points>
  );
}

// Main 3D Scene
function IntroScene() {
  return (
    <>
      <ambientLight intensity={0.2} />
      <pointLight position={[10, 10, 10]} intensity={1} color="#00ffff" />
      <pointLight position={[-10, -10, -10]} intensity={0.5} color="#ff00ff" />
      <pointLight position={[0, 10, 0]} intensity={0.5} color="#00ff88" />
      
      <Stars radius={100} depth={50} count={3000} factor={4} saturation={0} fade speed={2} />
      <Sparkles count={100} scale={10} size={2} speed={0.5} color="#00ffff" />
      
      <AnimatedLogo />
      <ParticleField />
    </>
  );
}

interface LandingIntroProps {
  onComplete: () => void;
  duration?: number;
}

export default function LandingIntro({ onComplete, duration = 3500 }: LandingIntroProps) {
  const [isVisible, setIsVisible] = useState(true);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const startTime = Date.now();
    
    const progressInterval = setInterval(() => {
      const elapsed = Date.now() - startTime;
      setProgress(Math.min(elapsed / duration, 1));
    }, 16);

    const timer = setTimeout(() => {
      setIsVisible(false);
      setTimeout(onComplete, 500);
    }, duration);

    return () => {
      clearTimeout(timer);
      clearInterval(progressInterval);
    };
  }, [duration, onComplete]);

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, scale: 1.1 }}
          transition={{ duration: 0.5, ease: 'easeInOut' }}
          className="fixed inset-0 z-[100] bg-background flex flex-col items-center justify-center overflow-hidden"
        >
          {/* 3D Canvas */}
          <div className="absolute inset-0">
            <Canvas camera={{ position: [0, 0, 5], fov: 60 }}>
              <IntroScene />
            </Canvas>
          </div>

          {/* Overlay content */}
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.8 }}
            className="relative z-10 text-center"
          >
            <motion.h1
              className="text-5xl md:text-7xl font-black mb-4"
              animate={{
                textShadow: [
                  '0 0 20px rgba(0,255,255,0.5)',
                  '0 0 40px rgba(0,255,255,0.8)',
                  '0 0 20px rgba(0,255,255,0.5)',
                ],
              }}
              transition={{ duration: 2, repeat: Infinity }}
            >
              <span className="bg-clip-text text-transparent bg-gradient-to-r from-cyan-400 via-purple-500 to-pink-500">
                SK.
              </span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.8 }}
              className="text-lg md:text-xl text-muted-foreground font-mono"
            >
              Initializing Experience...
            </motion.p>
          </motion.div>

          {/* Progress bar */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="absolute bottom-12 left-1/2 -translate-x-1/2 w-64"
          >
            <div className="h-1 bg-muted/30 rounded-full overflow-hidden">
              <motion.div
                className="h-full bg-gradient-to-r from-cyan-400 via-purple-500 to-pink-500"
                style={{ width: `${progress * 100}%` }}
              />
            </div>
            <p className="text-center text-xs text-muted-foreground mt-2 font-mono">
              {Math.round(progress * 100)}%
            </p>
          </motion.div>

          {/* Decorative elements */}
          <div className="absolute inset-0 pointer-events-none">
            {/* Corner glows */}
            <div className="absolute top-0 left-0 w-64 h-64 bg-cyan-500/20 rounded-full blur-3xl" />
            <div className="absolute bottom-0 right-0 w-64 h-64 bg-purple-500/20 rounded-full blur-3xl" />
            <div className="absolute top-1/2 right-0 w-48 h-48 bg-pink-500/10 rounded-full blur-3xl" />
          </div>

          {/* Scan lines effect */}
          <div 
            className="absolute inset-0 pointer-events-none opacity-10"
            style={{
              backgroundImage: 'repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(0,255,255,0.1) 2px, rgba(0,255,255,0.1) 4px)',
            }}
          />
        </motion.div>
      )}
    </AnimatePresence>
  );
}
