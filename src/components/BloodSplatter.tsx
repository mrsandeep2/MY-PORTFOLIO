import { useEffect, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface Splatter {
  id: number;
  x: number;
  y: number;
}

export default function BloodSplatter() {
  const [splatters, setSplatters] = useState<Splatter[]>([]);

  const createSplatter = useCallback((x: number, y: number) => {
    const newSplatter: Splatter = {
      id: Date.now(),
      x,
      y,
    };
    
    setSplatters(prev => [...prev.slice(-2), newSplatter]); // Keep max 3 splatters
    
    setTimeout(() => {
      setSplatters(prev => prev.filter(s => s.id !== newSplatter.id));
    }, 600);
  }, []);

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      
      if (
        target.tagName === 'BUTTON' ||
        target.closest('button') ||
        target.tagName === 'A' ||
        target.closest('a')
      ) {
        createSplatter(e.clientX, e.clientY);
      }
    };

    window.addEventListener('click', handleClick);
    return () => window.removeEventListener('click', handleClick);
  }, [createSplatter]);

  return (
    <div className="fixed inset-0 pointer-events-none z-[9990] overflow-hidden">
      <AnimatePresence>
        {splatters.map((splatter) => (
          <motion.div
            key={splatter.id}
            className="absolute"
            style={{
              left: splatter.x,
              top: splatter.y,
            }}
            initial={{ scale: 0, opacity: 1 }}
            animate={{ scale: 2, opacity: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5, ease: "easeOut" }}
          >
            <div 
              className="w-6 h-6 rounded-full -translate-x-1/2 -translate-y-1/2"
              style={{
                background: 'radial-gradient(circle, rgba(185, 28, 28, 0.8) 0%, rgba(139, 0, 0, 0.4) 50%, transparent 70%)',
              }}
            />
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
