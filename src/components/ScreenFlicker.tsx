import { useEffect, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export default function ScreenFlicker() {
  const [showFlicker, setShowFlicker] = useState(false);
  
  useEffect(() => {
    // Rare flicker effect - only every 15 seconds with 5% chance
    const flickerCheck = setInterval(() => {
      if (Math.random() < 0.05) {
        setShowFlicker(true);
        setTimeout(() => setShowFlicker(false), 150);
      }
    }, 15000);
    
    return () => clearInterval(flickerCheck);
  }, []);
  
  return (
    <>
      {/* Simple flicker overlay */}
      <AnimatePresence>
        {showFlicker && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.3 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.05 }}
            className="fixed inset-0 pointer-events-none z-[9985] bg-black"
          />
        )}
      </AnimatePresence>
      
      {/* Static vignette - no animation */}
      <div 
        className="fixed inset-0 pointer-events-none z-[9970]"
        style={{
          background: 'radial-gradient(ellipse at center, transparent 50%, rgba(0, 0, 0, 0.3) 100%)',
        }}
      />
    </>
  );
}
