import { useEffect, useState, useRef } from 'react';

export default function CustomCursor() {
  const [isHovering, setIsHovering] = useState(false);
  const [isClicking, setIsClicking] = useState(false);
  const cursorRef = useRef<HTMLDivElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const moveCursor = (e: MouseEvent) => {
      // Direct DOM manipulation for zero-lag cursor movement
      if (cursorRef.current) {
        cursorRef.current.style.transform = `translate(${e.clientX}px, ${e.clientY}px)`;
      }
      if (glowRef.current) {
        glowRef.current.style.transform = `translate(${e.clientX}px, ${e.clientY}px)`;
      }
    };

    const handleMouseDown = () => setIsClicking(true);
    const handleMouseUp = () => setIsClicking(false);

    const handleMouseOver = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (
        target.tagName === 'BUTTON' ||
        target.tagName === 'A' ||
        target.tagName === 'INPUT' ||
        target.tagName === 'TEXTAREA' ||
        target.closest('button') ||
        target.closest('a') ||
        target.closest('input') ||
        target.closest('textarea') ||
        target.classList.contains('cursor-pointer')
      ) {
        setIsHovering(true);
      } else {
        setIsHovering(false);
      }
    };

    window.addEventListener('mousemove', moveCursor, { passive: true });
    window.addEventListener('mousedown', handleMouseDown);
    window.addEventListener('mouseup', handleMouseUp);
    document.addEventListener('mouseover', handleMouseOver);

    return () => {
      window.removeEventListener('mousemove', moveCursor);
      window.removeEventListener('mousedown', handleMouseDown);
      window.removeEventListener('mouseup', handleMouseUp);
      document.removeEventListener('mouseover', handleMouseOver);
    };
  }, []);

  return (
    <>
      {/* Glow effect */}
      <div
        ref={glowRef}
        className="fixed top-0 left-0 pointer-events-none z-[9997] hidden md:block"
        style={{ willChange: 'transform' }}
      >
        <div
          className={`-translate-x-1/2 -translate-y-1/2 w-10 h-10 rounded-full transition-all duration-100 ${
            isClicking ? 'scale-75 opacity-90' : isHovering ? 'scale-150 opacity-80' : 'scale-100 opacity-60'
          }`}
          style={{
            background: isHovering 
              ? 'radial-gradient(circle, rgba(255, 100, 200, 0.5) 0%, transparent 70%)'
              : 'radial-gradient(circle, rgba(0, 255, 255, 0.4) 0%, transparent 70%)',
            filter: 'blur(6px)',
          }}
        />
      </div>

      {/* Arrow cursor */}
      <div
        ref={cursorRef}
        className="fixed top-0 left-0 pointer-events-none z-[9999] hidden md:block"
        style={{ willChange: 'transform' }}
      >
        <div
          className={`transition-transform duration-75 ${
            isClicking ? 'scale-90 -rotate-6' : isHovering ? 'scale-110' : 'scale-100'
          }`}
          style={{ marginLeft: '-2px', marginTop: '-2px' }}
        >
          <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            style={{
              filter: isHovering 
                ? 'drop-shadow(0 0 6px rgba(255, 100, 200, 0.9))'
                : 'drop-shadow(0 0 4px rgba(0, 255, 255, 0.8))',
            }}
          >
            <path
              d="M4 4L4 20L8.5 15.5L12 22L15 20.5L11.5 14L18 14L4 4Z"
              fill={isHovering ? 'url(#hoverGrad)' : 'url(#normalGrad)'}
              stroke={isHovering ? '#ff64c8' : '#00ffff'}
              strokeWidth="1.5"
              strokeLinejoin="round"
            />
            <path
              d="M5.5 6L5.5 14L8.5 11L5.5 6Z"
              fill="rgba(255,255,255,0.4)"
            />
            <defs>
              <linearGradient id="normalGrad" x1="4" y1="4" x2="18" y2="20">
                <stop offset="0%" stopColor="#00ffff" />
                <stop offset="100%" stopColor="#7800ff" />
              </linearGradient>
              <linearGradient id="hoverGrad" x1="4" y1="4" x2="18" y2="20">
                <stop offset="0%" stopColor="#ff64c8" />
                <stop offset="100%" stopColor="#b400ff" />
              </linearGradient>
            </defs>
          </svg>
        </div>
      </div>
    </>
  );
}