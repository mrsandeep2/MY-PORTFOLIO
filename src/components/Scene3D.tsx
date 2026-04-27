import { useRef, useMemo, useEffect, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Float, MeshDistortMaterial, Sphere, Torus, Icosahedron, Box, Octahedron } from '@react-three/drei';
import * as THREE from 'three';

// Global mouse state with scroll tracking
const mouseState = { x: 0, y: 0, scrollY: 0 };

function useMousePosition() {
  const mouse = useRef(mouseState);
  
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      mouseState.x = (e.clientX / window.innerWidth) * 2 - 1;
      mouseState.y = -(e.clientY / window.innerHeight) * 2 + 1;
    };
    
    const handleScroll = () => {
      mouseState.scrollY = window.scrollY / (document.body.scrollHeight - window.innerHeight);
    };
    
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('scroll', handleScroll);
    
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);
  
  return mouse;
}

function FloatingSphere({ position, color, speed = 1, distort = 0.3, scale = 1 }: { 
  position: [number, number, number]; 
  color: string; 
  speed?: number;
  distort?: number;
  scale?: number;
}) {
  const meshRef = useRef<THREE.Mesh>(null);
  const mouse = useMousePosition();
  const initialPos = useRef(position);
  const time = useRef(Math.random() * 100);

  useFrame((state, delta) => {
    if (meshRef.current) {
      time.current += delta;
      
      // More dynamic rotation with varied speeds
      meshRef.current.rotation.x = Math.sin(time.current * 0.3 * speed) * 0.5 + time.current * 0.1;
      meshRef.current.rotation.y = Math.cos(time.current * 0.2 * speed) * 0.5 + time.current * 0.15;
      meshRef.current.rotation.z = Math.sin(time.current * 0.25 * speed) * 0.3;
      
      // Enhanced mouse parallax with depth effect
      const depth = (initialPos.current[2] + 5) / 10;
      const targetX = initialPos.current[0] + mouse.current.x * (1.5 * depth);
      const targetY = initialPos.current[1] + mouse.current.y * (1.5 * depth) - mouse.current.scrollY * 3;
      const targetZ = initialPos.current[2] + Math.sin(time.current * 0.5) * 0.5;
      
      meshRef.current.position.x += (targetX - meshRef.current.position.x) * 0.04;
      meshRef.current.position.y += (targetY - meshRef.current.position.y) * 0.04;
      meshRef.current.position.z += (targetZ - meshRef.current.position.z) * 0.02;
      
      // Breathing scale effect
      const breathe = 1 + Math.sin(time.current * 2) * 0.05;
      meshRef.current.scale.setScalar(scale * breathe);
    }
  });

  return (
    <Float speed={3} rotationIntensity={2} floatIntensity={3}>
      <Sphere ref={meshRef} args={[1, 64, 64]} position={position} scale={scale}>
        <MeshDistortMaterial
          color={color}
          attach="material"
          distort={distort}
          speed={3}
          roughness={0.05}
          metalness={0.9}
          emissive={color}
          emissiveIntensity={0.6}
        />
      </Sphere>
    </Float>
  );
}

function FloatingTorus({ position, color, speed = 1, scale = 1 }: { 
  position: [number, number, number]; 
  color: string;
  speed?: number;
  scale?: number;
}) {
  const meshRef = useRef<THREE.Mesh>(null);
  const mouse = useMousePosition();
  const initialPos = useRef(position);
  const time = useRef(Math.random() * 100);

  useFrame((state, delta) => {
    if (meshRef.current) {
      time.current += delta;
      
      // Orbital rotation
      meshRef.current.rotation.x = time.current * 0.6 * speed;
      meshRef.current.rotation.y = Math.sin(time.current * 0.4) * Math.PI;
      meshRef.current.rotation.z = time.current * 0.4 * speed;
      
      const depth = (initialPos.current[2] + 5) / 10;
      const targetX = initialPos.current[0] + mouse.current.x * (2 * depth);
      const targetY = initialPos.current[1] + mouse.current.y * (2 * depth) - mouse.current.scrollY * 4;
      
      meshRef.current.position.x += (targetX - meshRef.current.position.x) * 0.03;
      meshRef.current.position.y += (targetY - meshRef.current.position.y) * 0.03;
      
      // Wobble effect
      const wobble = 1 + Math.sin(time.current * 3) * 0.08;
      meshRef.current.scale.setScalar(scale * wobble);
    }
  });

  return (
    <Float speed={2} rotationIntensity={3} floatIntensity={2.5}>
      <Torus ref={meshRef} args={[1, 0.4, 32, 64]} position={position} scale={scale}>
        <meshStandardMaterial
          color={color}
          roughness={0.1}
          metalness={0.95}
          emissive={color}
          emissiveIntensity={0.4}
        />
      </Torus>
    </Float>
  );
}

function FloatingIcosahedron({ position, color, speed = 1, scale = 1 }: { 
  position: [number, number, number]; 
  color: string;
  speed?: number;
  scale?: number;
}) {
  const meshRef = useRef<THREE.Mesh>(null);
  const mouse = useMousePosition();
  const initialPos = useRef(position);
  const time = useRef(Math.random() * 100);

  useFrame((state, delta) => {
    if (meshRef.current) {
      time.current += delta;
      
      // Complex rotation pattern
      meshRef.current.rotation.x = Math.sin(time.current * 0.5 * speed) * 2;
      meshRef.current.rotation.y = time.current * 0.3 * speed;
      meshRef.current.rotation.z = Math.cos(time.current * 0.4 * speed);
      
      const depth = (initialPos.current[2] + 5) / 10;
      const targetX = initialPos.current[0] + mouse.current.x * (2.5 * depth);
      const targetY = initialPos.current[1] + mouse.current.y * (2.5 * depth) - mouse.current.scrollY * 5;
      
      meshRef.current.position.x += (targetX - meshRef.current.position.x) * 0.025;
      meshRef.current.position.y += (targetY - meshRef.current.position.y) * 0.025;
      
      // Pulse effect
      const pulse = 1 + Math.sin(time.current * 4) * 0.1;
      meshRef.current.scale.setScalar(scale * pulse);
    }
  });

  return (
    <Float speed={3} rotationIntensity={2.5} floatIntensity={3}>
      <Icosahedron ref={meshRef} args={[1, 1]} position={position} scale={scale}>
        <meshStandardMaterial
          color={color}
          roughness={0.05}
          metalness={0.98}
          emissive={color}
          emissiveIntensity={0.5}
          wireframe
        />
      </Icosahedron>
    </Float>
  );
}

function FloatingBox({ position, color, speed = 1, scale = 1 }: { 
  position: [number, number, number]; 
  color: string;
  speed?: number;
  scale?: number;
}) {
  const meshRef = useRef<THREE.Mesh>(null);
  const mouse = useMousePosition();
  const initialPos = useRef(position);
  const time = useRef(Math.random() * 100);

  useFrame((state, delta) => {
    if (meshRef.current) {
      time.current += delta;
      
      // Tumbling rotation
      meshRef.current.rotation.x = time.current * 0.4 * speed + Math.sin(time.current) * 0.5;
      meshRef.current.rotation.y = time.current * 0.5 * speed;
      meshRef.current.rotation.z = Math.cos(time.current * 0.3) * 0.5;
      
      const depth = (initialPos.current[2] + 5) / 10;
      const targetX = initialPos.current[0] + mouse.current.x * (1.8 * depth);
      const targetY = initialPos.current[1] + mouse.current.y * (1.8 * depth) - mouse.current.scrollY * 3.5;
      
      meshRef.current.position.x += (targetX - meshRef.current.position.x) * 0.035;
      meshRef.current.position.y += (targetY - meshRef.current.position.y) * 0.035;
    }
  });

  return (
    <Float speed={2.5} rotationIntensity={1.5} floatIntensity={2}>
      <Box ref={meshRef} args={[1.5, 1.5, 1.5]} position={position} scale={scale}>
        <meshStandardMaterial
          color={color}
          roughness={0.1}
          metalness={0.9}
          emissive={color}
          emissiveIntensity={0.4}
        />
      </Box>
    </Float>
  );
}

function FloatingOctahedron({ position, color, speed = 1, scale = 1 }: { 
  position: [number, number, number]; 
  color: string;
  speed?: number;
  scale?: number;
}) {
  const meshRef = useRef<THREE.Mesh>(null);
  const mouse = useMousePosition();
  const initialPos = useRef(position);
  const time = useRef(Math.random() * 100);

  useFrame((state, delta) => {
    if (meshRef.current) {
      time.current += delta;
      
      meshRef.current.rotation.x = time.current * 0.35 * speed;
      meshRef.current.rotation.y = Math.sin(time.current * 0.5) * Math.PI * 0.5;
      meshRef.current.rotation.z = time.current * 0.25 * speed;
      
      const depth = (initialPos.current[2] + 5) / 10;
      const targetX = initialPos.current[0] + mouse.current.x * (2.2 * depth);
      const targetY = initialPos.current[1] + mouse.current.y * (2.2 * depth) - mouse.current.scrollY * 4;
      
      meshRef.current.position.x += (targetX - meshRef.current.position.x) * 0.03;
      meshRef.current.position.y += (targetY - meshRef.current.position.y) * 0.03;
      
      const spin = 1 + Math.sin(time.current * 2.5) * 0.06;
      meshRef.current.scale.setScalar(scale * spin);
    }
  });

  return (
    <Float speed={2.8} rotationIntensity={2} floatIntensity={2.5}>
      <Octahedron ref={meshRef} args={[1]} position={position} scale={scale}>
        <meshStandardMaterial
          color={color}
          roughness={0.08}
          metalness={0.92}
          emissive={color}
          emissiveIntensity={0.45}
        />
      </Octahedron>
    </Float>
  );
}

function Particles() {
  const count = 400;
  const mesh = useRef<THREE.Points>(null);
  const mouse = useMousePosition();
  const time = useRef(0);

  const [positions, colors, sizes] = useMemo(() => {
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const sizes = new Float32Array(count);
    
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 40;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 40;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 40;

      const colorChoice = Math.random();
      if (colorChoice < 0.33) {
        colors[i * 3] = 0;
        colors[i * 3 + 1] = 1;
        colors[i * 3 + 2] = 1;
      } else if (colorChoice < 0.66) {
        colors[i * 3] = 0.6;
        colors[i * 3 + 1] = 0;
        colors[i * 3 + 2] = 1;
      } else {
        colors[i * 3] = 1;
        colors[i * 3 + 1] = 0;
        colors[i * 3 + 2] = 0.6;
      }
      
      sizes[i] = Math.random() * 0.08 + 0.02;
    }
    return [positions, colors, sizes];
  }, []);

  useFrame((state, delta) => {
    if (mesh.current) {
      time.current += delta;
      
      // Swirling rotation effect
      mesh.current.rotation.y = time.current * 0.03 + mouse.current.x * 0.15;
      mesh.current.rotation.x = Math.sin(time.current * 0.02) * 0.2 + mouse.current.y * 0.15;
      mesh.current.rotation.z = Math.cos(time.current * 0.015) * 0.1;
      
      // Scroll-based vertical movement
      mesh.current.position.y = -mouse.current.scrollY * 8;
    }
  });

  return (
    <points ref={mesh}>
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
        size={0.08}
        vertexColors
        transparent
        opacity={0.85}
        sizeAttenuation
      />
    </points>
  );
}

function CameraRig() {
  const { camera } = useThree();
  const mouse = useMousePosition();
  const time = useRef(0);

  useFrame((state, delta) => {
    time.current += delta;
    
    // Dynamic camera movement with breathing effect
    const targetX = mouse.current.x * 1.5 + Math.sin(time.current * 0.5) * 0.3;
    const targetY = mouse.current.y * 1.5 + Math.cos(time.current * 0.3) * 0.2 - mouse.current.scrollY * 2;
    const targetZ = 10 + Math.sin(time.current * 0.2) * 0.5;
    
    camera.position.x += (targetX - camera.position.x) * 0.04;
    camera.position.y += (targetY - camera.position.y) * 0.04;
    camera.position.z += (targetZ - camera.position.z) * 0.02;
    
    camera.lookAt(0, -mouse.current.scrollY * 3, 0);
  });

  return null;
}

export default function Scene3D() {
  return (
    <div className="fixed inset-0 -z-10">
      <Canvas
        camera={{ position: [0, 0, 10], fov: 60 }}
        gl={{ antialias: true, alpha: true }}
        style={{ background: 'transparent' }}
      >
        <CameraRig />
        <ambientLight intensity={0.4} />
        <pointLight position={[10, 10, 10]} intensity={1.5} color="#00ffff" />
        <pointLight position={[-10, -10, -10]} intensity={0.8} color="#ff00ff" />
        <pointLight position={[0, 10, -10]} intensity={0.7} color="#9900ff" />
        <pointLight position={[-5, 5, 5]} intensity={0.5} color="#00ff99" />
        
        {/* Main shapes with varied sizes and positions */}
        <FloatingSphere position={[-4, 2, -2]} color="#00ffff" speed={0.8} distort={0.5} scale={1.2} />
        <FloatingSphere position={[5, -2, -3]} color="#9900ff" speed={1.2} distort={0.4} scale={0.8} />
        <FloatingSphere position={[0, 4, -5]} color="#ff0099" speed={0.6} distort={0.3} scale={0.6} />
        
        <FloatingTorus position={[3, 3, -4]} color="#ff0099" speed={0.7} scale={0.9} />
        <FloatingTorus position={[-5, -3, -2]} color="#00ffff" speed={0.9} scale={0.7} />
        
        <FloatingIcosahedron position={[0, -4, -3]} color="#9900ff" speed={1.1} scale={1.1} />
        <FloatingIcosahedron position={[-3, 0, -5]} color="#ff0099" speed={0.7} scale={0.7} />
        
        <FloatingBox position={[4, -1, -4]} color="#00ffff" speed={0.5} scale={0.6} />
        <FloatingBox position={[-2, 4, -3]} color="#ff0099" speed={0.8} scale={0.5} />
        
        <FloatingOctahedron position={[6, 1, -3]} color="#00ff99" speed={0.9} scale={0.8} />
        <FloatingOctahedron position={[-4, -4, -4]} color="#00ffff" speed={0.6} scale={0.6} />
        
        <Particles />
      </Canvas>
    </div>
  );
}
