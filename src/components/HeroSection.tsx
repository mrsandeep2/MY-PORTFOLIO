import { motion } from 'framer-motion';
import { ChevronDown, Github, Linkedin, Loader2 } from 'lucide-react';
import { useState, useEffect } from 'react';
import MagneticButton from '@/components/MagneticButton';
import ProfilePhotoCircle from '@/components/ProfilePhotoCircle';
import { supabase } from '@/integrations/supabase/client';

interface HeroInfo {
  name: string;
  greeting: string;
  title: string;
  tagline: string;
  github_url: string | null;
  linkedin_url: string | null;
}

const defaultHeroInfo: HeroInfo = {
  name: 'Sandeep Kumar',
  greeting: "Hello, I'm",
  title: 'Data Scientist & Full Stack Developer',
  tagline: 'Transforming data into insights & building intelligent web applications with AI/ML',
  github_url: 'https://github.com/mrsandeep2',
  linkedin_url: 'https://linkedin.com/in/sandeepk-cse',
};

export default function HeroSection() {
  const [heroInfo, setHeroInfo] = useState<HeroInfo>(defaultHeroInfo);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchHeroInfo();

    // Subscribe to realtime updates
    const channel = supabase
      .channel('hero_info_changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'hero_info' }, () => {
        fetchHeroInfo();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const fetchHeroInfo = async () => {
    try {
      const { data } = await supabase
        .from('hero_info' as any)
        .select('*')
        .limit(1)
        .maybeSingle();

      if (data) {
        setHeroInfo(data as any as HeroInfo);
      }
    } catch (error) {
      console.error('Error fetching hero info:', error);
    } finally {
      setLoading(false);
    }
  };

  const scrollToNext = () => {
    document.getElementById('about')?.scrollIntoView({ behavior: 'smooth' });
  };

  const socials = [
    { icon: Github, href: heroInfo.github_url, glow: 'neon-glow-cyan' },
    { icon: Linkedin, href: heroInfo.linkedin_url, glow: 'neon-glow-purple' },
  ].filter(s => s.href);

  return (
    <section className="relative min-h-fit md:min-h-screen flex items-center justify-center overflow-hidden pt-32 pb-12 md:pt-28 md:pb-0">
      <div className="section-container relative z-0 text-center">
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="space-y-6"
        >
          {/* Profile Photo Circle */}
          <ProfilePhotoCircle />

          {/* Greeting */}
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.4 }}
            className="text-lg md:text-xl text-muted-foreground font-mono"
          >
            {heroInfo.greeting}
          </motion.p>

          {/* Name - Large 3D Effect */}
          <motion.h1
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.6, type: 'spring' }}
            className="text-5xl md:text-7xl lg:text-8xl xl:text-9xl font-bold tracking-tight"
          >
            <motion.span 
              className="gradient-text inline-block"
              whileHover={{ scale: 1.05 }}
              transition={{ type: 'spring', stiffness: 300 }}
            >
              {heroInfo.name}
            </motion.span>
          </motion.h1>

          {/* Tagline */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.8 }}
            className="space-y-2"
          >
            <h2 className="text-2xl md:text-3xl lg:text-4xl font-semibold">
              <span className="neon-text-cyan">{heroInfo.title}</span>
            </h2>
            <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto">
              {heroInfo.tagline}
            </p>
          </motion.div>

          {/* CTA Buttons */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 1 }}
            className="flex flex-wrap gap-4 justify-center pt-8"
          >
            <MagneticButton
              className="glass-card neon-glow-cyan border border-primary/50 bg-primary/10 text-primary hover:bg-primary/20 text-lg px-8 py-4 rounded-xl font-semibold ripple-effect glow-pulse"
              onClick={() => document.getElementById('projects')?.scrollIntoView({ behavior: 'smooth' })}
            >
              View My Work
            </MagneticButton>
            <MagneticButton
              className="glass-card border border-secondary/50 text-secondary hover:bg-secondary/10 text-lg px-8 py-4 rounded-xl font-semibold ripple-effect"
              onClick={() => document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' })}
            >
              Get In Touch
            </MagneticButton>
          </motion.div>

          {/* Social Links */}
          {socials.length > 0 && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.6, delay: 1.2 }}
              className="flex gap-6 justify-center pt-6"
            >
              {socials.map((social, index) => (
                <MagneticButton
                  key={index}
                  strength={0.4}
                  className={`p-3 glass-card rounded-full hover:${social.glow} transition-all duration-300 glow-pulse`}
                  onClick={() => window.open(social.href!, '_blank')}
                >
                  <social.icon className="w-6 h-6 text-foreground" />
                </MagneticButton>
              ))}
            </motion.div>
          )}
        </motion.div>
      </div>

      {/* Scroll Indicator - Positioned at very bottom */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.6, delay: 1.5 }}
        className="absolute bottom-4 left-1/2 -translate-x-1/2 z-10"
      >
        <MagneticButton
          onClick={scrollToNext}
          className="flex flex-col items-center gap-2 text-muted-foreground hover:text-primary transition-colors"
        >
          <span className="text-sm font-mono underline-slide">Scroll Down</span>
          <motion.div
            animate={{ y: [0, 8, 0] }}
            transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
          >
            <ChevronDown className="w-6 h-6" />
          </motion.div>
        </MagneticButton>
      </motion.div>
    </section>
  );
}
