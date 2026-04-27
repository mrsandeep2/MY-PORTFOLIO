import { motion } from 'framer-motion';
import { useState, useRef } from 'react';

interface NavLinkEffectProps {
  children: React.ReactNode;
  onClick: () => void;
  className?: string;
  variant?: 'fire' | 'ice' | 'electric' | 'default';
}

// All variants now use the same unified cyan/primary color
const unifiedStyle = {
  gradient: 'from-cyan-400 via-cyan-500 to-cyan-400',
  colors: ['#00ffff', '#00ddff', '#00ffff'],
  glow: 'rgba(0, 255, 255, 0.6)',
};

const variants = {
  fire: unifiedStyle,
  ice: unifiedStyle,
  electric: unifiedStyle,
  default: unifiedStyle,
};

export default function NavLinkEffect({
  children,
  onClick,
  className = '',
  variant = 'default',
}: NavLinkEffectProps) {
  const [isHovered, setIsHovered] = useState(false);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const buttonRef = useRef<HTMLButtonElement>(null);

  const style = variants[variant];

  const handleMouseMove = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (!buttonRef.current) return;
    const rect = buttonRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left - rect.width / 2;
    const y = e.clientY - rect.top - rect.height / 2;
    setMousePos({ x: x * 0.1, y: y * 0.1 });
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
    setMousePos({ x: 0, y: 0 });
  };

  return (
    <motion.button
      ref={buttonRef}
      onClick={onClick}
      onMouseEnter={() => setIsHovered(true)}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={`relative font-medium transition-all duration-300 ${className}`}
      animate={{
        x: mousePos.x,
        y: mousePos.y,
      }}
      transition={{ type: 'spring', stiffness: 400, damping: 25 }}
      whileTap={{ 
        scale: [1, 0.85, 1.1, 0.95, 1.02, 1],
        rotate: [0, -2, 2, -1, 0],
        transition: { 
          duration: 0.5,
          times: [0, 0.15, 0.35, 0.55, 0.75, 1],
          ease: "easeOut"
        }
      }}
      whileHover={{ scale: 1.05 }}
    >
      {/* Subtle glow on hover only */}
      <motion.div
        className={`absolute inset-[-4px] rounded-lg bg-gradient-to-r ${style.gradient} blur-md -z-10`}
        animate={{
          opacity: isHovered ? 0.4 : 0,
          scale: isHovered ? 1.1 : 1,
        }}
        transition={{ duration: 0.3 }}
      />

      {/* Text with gradient */}
      <motion.span
        className="relative z-10 bg-clip-text text-transparent"
        style={{
          backgroundImage: `linear-gradient(90deg, ${style.colors[0]}, ${style.colors[1]}, ${style.colors[2]})`,
        }}
        animate={{
          textShadow: isHovered
            ? `0 0 12px ${style.glow}`
            : `0 0 6px ${style.glow.replace('0.6', '0.3')}`,
        }}
        transition={{ duration: 0.3 }}
      >
        {children}
      </motion.span>

      {/* Animated underline on hover */}
      <motion.div
        className={`absolute -bottom-1 left-0 h-0.5 bg-gradient-to-r ${style.gradient}`}
        initial={{ width: '0%', opacity: 0 }}
        animate={{
          width: isHovered ? '100%' : '0%',
          opacity: isHovered ? 1 : 0,
        }}
        transition={{ duration: 0.3, ease: 'easeOut' }}
      />
    </motion.button>
  );
}
