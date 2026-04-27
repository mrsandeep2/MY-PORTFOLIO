import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X, Settings, Sparkles } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import MagneticButton from '@/components/MagneticButton';
import NavLinkEffect from '@/components/NavLinkEffect';
import { supabase } from '@/integrations/supabase/client';

const navLinks = [
  { name: 'Home', href: '/', isPage: true, variant: 'ice' as const },
  { name: 'Skills', href: '/skills', isPage: true, variant: 'electric' as const },
  { name: 'Projects', href: '/projects', isPage: true, variant: 'fire' as const },
  { name: 'Internships', href: '/internships', isPage: true, variant: 'ice' as const },
  { name: 'Certificates', href: '/certificates', isPage: true, variant: 'electric' as const },
  { name: 'Contact', href: '#contact', isPage: false, variant: 'fire' as const },
  { name: 'About', href: '#about', isPage: false, variant: 'default' as const },
];

const RESUME_URL_FALLBACK = '/resume.pdf';

// Animated logo component with fire/ice effect
function AnimatedLogo({ onClick }: { onClick: () => void }) {
  const [isHovered, setIsHovered] = useState(false);

  return (
    <motion.button
      onClick={onClick}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className="relative text-3xl font-black"
      whileHover={{ scale: 1.1, rotateZ: 5 }}
      whileTap={{ scale: 0.9, rotateZ: -5 }}
      style={{ transformStyle: 'preserve-3d', perspective: '1000px' }}
    >
      {/* Glowing orb behind logo */}
      <motion.div
        className="absolute inset-0 rounded-full -z-10"
        animate={{
          scale: isHovered ? [1, 1.5, 1.2] : 1,
          opacity: isHovered ? [0.3, 0.8, 0.5] : 0,
          background: isHovered
            ? 'radial-gradient(circle, rgba(0,255,255,0.6) 0%, rgba(150,0,255,0.4) 50%, transparent 70%)'
            : 'transparent',
        }}
        transition={{ duration: 0.5 }}
      />

      {/* Fire particles on hover */}
      {isHovered && (
        <>
          {[...Array(6)].map((_, i) => (
            <motion.span
              key={i}
              className="absolute text-sm pointer-events-none"
              initial={{ opacity: 0, scale: 0, x: 0, y: 0 }}
              animate={{
                opacity: [0, 1, 0],
                scale: [0, 1, 0.5],
                x: (Math.random() - 0.5) * 60,
                y: -30 - Math.random() * 20,
                rotate: Math.random() * 360,
              }}
              transition={{
                duration: 1,
                delay: i * 0.1,
                repeat: Infinity,
                repeatDelay: 0.5,
              }}
              style={{ left: '50%', top: '50%' }}
            >
              {['🔥', '❄️', '✨', '💫', '⚡', '💎'][i]}
            </motion.span>
          ))}
        </>
      )}

      {/* Logo text with animated gradient */}
      <motion.span
        className="relative z-10 bg-clip-text text-transparent"
        style={{
          backgroundImage: 'linear-gradient(135deg, hsl(185 100% 50%), hsl(280 100% 60%), hsl(320 100% 60%), hsl(185 100% 50%))',
          backgroundSize: '300% 300%',
        }}
        animate={{
          backgroundPosition: isHovered ? ['0% 50%', '100% 50%', '0% 50%'] : '0% 50%',
          textShadow: isHovered
            ? '0 0 30px rgba(0,255,255,0.8), 0 0 60px rgba(150,0,255,0.6), 0 0 90px rgba(255,0,150,0.4)'
            : '0 0 10px rgba(0,255,255,0.3)',
        }}
        transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
      >
        SK.
      </motion.span>

      {/* 3D shadow */}
      <motion.span
        className="absolute inset-0 text-3xl font-black text-primary/20 -z-10"
        animate={{
          x: isHovered ? 3 : 1,
          y: isHovered ? 3 : 1,
        }}
        transition={{ duration: 0.2 }}
      >
        SK.
      </motion.span>
    </motion.button>
  );
}

// Epic Connect button with fire/ice border
function ConnectButton({ onClick }: { onClick: () => void }) {
  const [isHovered, setIsHovered] = useState(false);

  return (
    <motion.button
      onClick={onClick}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className="relative px-6 py-2.5 rounded-xl font-semibold overflow-hidden"
      whileHover={{ scale: 1.05, y: -2 }}
      whileTap={{ scale: 0.95 }}
      style={{ transformStyle: 'preserve-3d' }}
    >
      {/* Animated border gradient */}
      <motion.div
        className="absolute inset-0 rounded-xl"
        style={{
          background: 'linear-gradient(45deg, hsl(185 100% 50%), hsl(280 100% 60%), hsl(320 100% 60%), hsl(30 100% 50%), hsl(185 100% 50%))',
          backgroundSize: '400% 400%',
          padding: '2px',
        }}
        animate={{
          backgroundPosition: ['0% 50%', '100% 50%', '0% 50%'],
        }}
        transition={{ duration: 3, repeat: Infinity, ease: 'linear' }}
      >
        <div className="w-full h-full rounded-xl bg-background/90 backdrop-blur-sm" />
      </motion.div>

      {/* Inner glow */}
      <motion.div
        className="absolute inset-0 rounded-xl opacity-0"
        style={{
          background: 'radial-gradient(circle at center, rgba(0,255,255,0.3), transparent 70%)',
        }}
        animate={{ opacity: isHovered ? 1 : 0 }}
        transition={{ duration: 0.3 }}
      />

      {/* Fire/Ice particles */}
      {isHovered && (
        <>
          {[...Array(4)].map((_, i) => (
            <motion.span
              key={i}
              className="absolute text-xs pointer-events-none"
              initial={{ opacity: 0, scale: 0 }}
              animate={{
                opacity: [0, 1, 0],
                scale: [0, 1.2, 0],
                x: (Math.random() - 0.5) * 80,
                y: (Math.random() - 0.5) * 40,
              }}
              transition={{ duration: 0.8, delay: i * 0.15, repeat: Infinity }}
              style={{ left: '50%', top: '50%' }}
            >
              {['✨', '🔥', '❄️', '⚡'][i]}
            </motion.span>
          ))}
        </>
      )}

      {/* Button content */}
      <motion.span
        className="relative z-10 flex items-center gap-2"
        animate={{
          color: isHovered ? 'hsl(185 100% 50%)' : 'hsl(185 100% 50%)',
          textShadow: isHovered
            ? '0 0 20px rgba(0,255,255,0.8), 0 0 40px rgba(0,255,255,0.4)'
            : '0 0 10px rgba(0,255,255,0.3)',
        }}
      >
        <Sparkles className="w-4 h-4" />
        Let's Connect
      </motion.span>

      {/* Pulse ring */}
      <motion.div
        className="absolute inset-0 rounded-xl border-2 border-primary/50"
        animate={{
          scale: isHovered ? [1, 1.1, 1] : 1,
          opacity: isHovered ? [0.5, 0, 0.5] : 0,
        }}
        transition={{ duration: 1, repeat: Infinity }}
      />
    </motion.button>
  );
}

export default function Navigation() {
  const [isOpen, setIsOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [resumeUrl, setResumeUrl] = useState<string | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchResume = async () => {
      const { data } = await supabase
        .from('resume')
        .select('file_url')
        .order('uploaded_at', { ascending: false })
        .limit(1)
        .maybeSingle();

      if (data?.file_url) {
        setResumeUrl(data.file_url);
      }
    };

    fetchResume();

    const channel = supabase
      .channel('resume-changes')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'resume' },
        () => fetchResume()
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleNavClick = (link: (typeof navLinks)[0]) => {
    if (link.isPage) {
      navigate(link.href);
    } else {
      // For hash links, navigate to home first if not already there
      const targetId = link.href.replace('#', '');
      if (window.location.pathname !== '/') {
        navigate('/');
        // Wait for navigation then scroll
        setTimeout(() => {
          const element = document.getElementById(targetId);
          element?.scrollIntoView({ behavior: 'smooth' });
        }, 100);
      } else {
        const element = document.getElementById(targetId);
        element?.scrollIntoView({ behavior: 'smooth' });
      }
    }
    setIsOpen(false);
  };

  return (
    <>
      {/* Desktop Navigation */}
      <motion.nav
        initial={{ y: -100 }}
        animate={{ y: 0 }}
        transition={{ duration: 0.6, type: 'spring', stiffness: 100 }}
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
          isScrolled
            ? 'glass-card border-b border-border/50 shadow-[0_0_30px_rgba(0,255,255,0.1)]'
            : ''
        }`}
      >
        {/* Animated top border line */}
        <motion.div
          className="absolute top-0 left-0 right-0 h-0.5"
          style={{
            background:
              'linear-gradient(90deg, transparent, hsl(185 100% 50%), hsl(280 100% 60%), hsl(320 100% 60%), hsl(185 100% 50%), transparent)',
            backgroundSize: '200% 100%',
          }}
          animate={{
            backgroundPosition: ['100% 0', '-100% 0'],
            opacity: isScrolled ? 1 : 0.5,
          }}
          transition={{ duration: 3, repeat: Infinity, ease: 'linear' }}
        />

        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between h-20">
            {/* Animated Logo */}
            <AnimatedLogo onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} />

            {/* Desktop Links */}
            <div className="hidden md:flex items-center gap-6">
              {navLinks.map((link, index) => (
                <motion.div
                  key={link.name}
                  initial={{ opacity: 0, y: -20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1, duration: 0.5 }}
                >
                  <NavLinkEffect
                    onClick={() => handleNavClick(link)}
                    variant={link.variant}
                  >
                    {link.name}
                  </NavLinkEffect>
                </motion.div>
              ))}

              {/* Resume */}
              <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.7, duration: 0.5 }}
              >
                <NavLinkEffect
                  onClick={() => {
                    const url = resumeUrl || RESUME_URL_FALLBACK;
                    window.open(url, '_blank');
                  }}
                  variant="ice"
                >
                  Resume
                </NavLinkEffect>
              </motion.div>

              {/* Epic Connect Button */}
              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.8, duration: 0.5, type: 'spring' }}
              >
                <ConnectButton
                  onClick={() =>
                    window.open('https://www.linkedin.com/in/sandeepk-cse', '_blank')
                  }
                />
              </motion.div>

              {/* Settings icon with rotation effect */}
              <motion.div
                initial={{ opacity: 0, rotate: -90 }}
                animate={{ opacity: 1, rotate: 0 }}
                transition={{ delay: 0.9, duration: 0.5 }}
              >
                <MagneticButton
                  onClick={() => navigate('/admin/login')}
                  className="p-2 text-muted-foreground hover:text-primary transition-colors duration-300 rounded-lg hover:bg-primary/10"
                  title="Admin Login"
                >
                  <motion.div
                    whileHover={{ rotate: 180, scale: 1.2 }}
                    transition={{ duration: 0.5 }}
                  >
                    <Settings className="w-5 h-5" />
                  </motion.div>
                </MagneticButton>
              </motion.div>
            </div>

            {/* Mobile Menu Button with animation */}
            <motion.button
              onClick={() => setIsOpen(!isOpen)}
              className="md:hidden p-2 text-foreground relative"
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
            >
              <AnimatePresence mode="wait">
                {isOpen ? (
                  <motion.div
                    key="close"
                    initial={{ rotate: -90, opacity: 0 }}
                    animate={{ rotate: 0, opacity: 1 }}
                    exit={{ rotate: 90, opacity: 0 }}
                    transition={{ duration: 0.2 }}
                  >
                    <X className="w-6 h-6" />
                  </motion.div>
                ) : (
                  <motion.div
                    key="menu"
                    initial={{ rotate: 90, opacity: 0 }}
                    animate={{ rotate: 0, opacity: 1 }}
                    exit={{ rotate: -90, opacity: 0 }}
                    transition={{ duration: 0.2 }}
                  >
                    <Menu className="w-6 h-6" />
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.button>
          </div>
        </div>

        {/* Bottom glow line */}
        <motion.div
          className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-primary/50 to-transparent"
          animate={{ opacity: isScrolled ? 1 : 0 }}
          transition={{ duration: 0.3 }}
        />
      </motion.nav>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="fixed inset-0 z-40 md:hidden"
          >
            <motion.div
              className="absolute inset-0 bg-background/98 backdrop-blur-xl pt-24"
              initial={{ y: '-100%' }}
              animate={{ y: 0 }}
              exit={{ y: '-100%' }}
              transition={{ duration: 0.4, ease: 'easeOut' }}
            >
              {/* Animated background particles */}
              <div className="absolute inset-0 overflow-hidden pointer-events-none">
                {[...Array(20)].map((_, i) => (
                  <motion.div
                    key={i}
                    className="absolute w-1 h-1 rounded-full bg-primary/30"
                    initial={{
                      x: Math.random() * window.innerWidth,
                      y: Math.random() * window.innerHeight,
                    }}
                    animate={{
                      y: [null, Math.random() * -100],
                      opacity: [0, 1, 0],
                    }}
                    transition={{
                      duration: 3 + Math.random() * 2,
                      repeat: Infinity,
                      delay: Math.random() * 2,
                    }}
                  />
                ))}
              </div>

              <div className="flex flex-col items-center gap-6 p-8">
                {navLinks.map((link, index) => (
                  <motion.button
                    key={link.name}
                    initial={{ opacity: 0, x: -50, scale: 0.8 }}
                    animate={{ opacity: 1, x: 0, scale: 1 }}
                    exit={{ opacity: 0, x: 50, scale: 0.8 }}
                    transition={{ delay: index * 0.08, duration: 0.4, type: 'spring' }}
                    onClick={() => handleNavClick(link)}
                    className="text-2xl font-bold text-foreground relative group"
                    whileHover={{ scale: 1.15, x: 10 }}
                    whileTap={{ scale: 0.9 }}
                  >
                    {/* Animated glow background */}
                    <motion.span 
                      className="absolute -inset-3 rounded-xl opacity-0 group-active:opacity-100"
                      style={{
                        background: 'linear-gradient(135deg, hsl(185 100% 50% / 0.3), hsl(280 100% 60% / 0.3))',
                        filter: 'blur(8px)',
                      }}
                      animate={{
                        opacity: [0, 0.5, 0],
                      }}
                      transition={{ duration: 2, repeat: Infinity }}
                    />
                    {/* Text with gradient on tap */}
                    <motion.span 
                      className="relative bg-clip-text"
                      style={{
                        backgroundImage: 'linear-gradient(135deg, hsl(185 100% 50%), hsl(280 100% 60%), hsl(320 100% 60%))',
                        backgroundSize: '200% 200%',
                      }}
                      animate={{
                        backgroundPosition: ['0% 50%', '100% 50%', '0% 50%'],
                        textShadow: [
                          '0 0 10px hsl(185 100% 50% / 0.3)',
                          '0 0 20px hsl(280 100% 60% / 0.5)',
                          '0 0 10px hsl(185 100% 50% / 0.3)',
                        ],
                      }}
                      transition={{ duration: 3, repeat: Infinity, ease: 'linear' }}
                      whileHover={{
                        color: 'transparent',
                        WebkitBackgroundClip: 'text',
                        backgroundClip: 'text',
                      }}
                    >
                      {link.name}
                    </motion.span>
                  </motion.button>
                ))}

                <motion.button
                  initial={{ opacity: 0, x: -50, scale: 0.8 }}
                  animate={{ opacity: 1, x: 0, scale: 1 }}
                  transition={{ delay: 0.6, duration: 0.4, type: 'spring' }}
                  onClick={() => {
                    const url = resumeUrl || RESUME_URL_FALLBACK;
                    window.open(url, '_blank');
                    setIsOpen(false);
                  }}
                  className="text-2xl font-bold text-foreground relative"
                  whileHover={{ scale: 1.15 }}
                  whileTap={{ scale: 0.9 }}
                >
                  <motion.span
                    className="relative bg-clip-text"
                    style={{
                      backgroundImage: 'linear-gradient(135deg, hsl(185 100% 50%), hsl(280 100% 60%))',
                      backgroundSize: '200% 200%',
                    }}
                    animate={{
                      backgroundPosition: ['0% 50%', '100% 50%', '0% 50%'],
                      textShadow: [
                        '0 0 10px hsl(185 100% 50% / 0.3)',
                        '0 0 20px hsl(280 100% 60% / 0.5)',
                        '0 0 10px hsl(185 100% 50% / 0.3)',
                      ],
                    }}
                    transition={{ duration: 3, repeat: Infinity, ease: 'linear' }}
                  >
                    Resume
                  </motion.span>
                </motion.button>

                <motion.div
                  initial={{ opacity: 0, y: 30, scale: 0.8 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ delay: 0.7, duration: 0.4, type: 'spring' }}
                >
                  <ConnectButton
                    onClick={() => {
                      window.open('https://www.linkedin.com/in/sandeepk-cse', '_blank');
                      setIsOpen(false);
                    }}
                  />
                </motion.div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
