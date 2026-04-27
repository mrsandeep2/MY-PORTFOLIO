import { motion } from 'framer-motion';
import { useInView } from 'framer-motion';
import { useRef, useEffect, useState } from 'react';
import { Code2, Award, Trophy, Rocket, Loader2 } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';

const iconMap: Record<string, any> = {
  Code2,
  Award,
  Trophy,
  Rocket,
};

interface AboutMe {
  title: string;
  subtitle: string;
  degree: string;
  description: string;
  achievements: string | null;
  certifications: string | null;
  experience: string | null;
}

interface AboutStat {
  id: string;
  icon: string;
  value: string;
  label: string;
}

// Default fallback data
const defaultAboutMe: AboutMe = {
  title: 'Data Scientist',
  subtitle: 'Full-Stack Developer',
  degree: 'B.Tech in Computer Science',
  description: 'I am a passionate Data Scientist and Full-Stack Developer currently pursuing a B.Tech in Computer Science. I specialize in Machine Learning, Artificial Intelligence, and building intelligent web applications using modern technologies. I am a Smart India Hackathon Grand Finalist (Software Edition) and completed a hands-on training program associated with ISRO, gaining exposure to real-world problem solving in space and research domains. I am certified by leading institutions including IIT Bombay (Java & C), Oracle, TCS, Google, and Microsoft, with 30+ professional certifications. With internship experience at YBI Foundation and Codec Technologies, I enjoy turning complex data and ideas into practical, user-focused solutions.',
  achievements: null,
  certifications: null,
  experience: null,
};

const defaultStats: AboutStat[] = [
  { id: '1', icon: 'Code2', value: '3rd', label: 'Year B.Tech CSE' },
  { id: '2', icon: 'Award', value: '30+', label: 'Premium Certificates' },
  { id: '3', icon: 'Trophy', value: 'SIH', label: 'Grand Finalist' },
  { id: '4', icon: 'Rocket', value: '15+', label: 'Technologies' },
];

export default function AboutSection() {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: '-100px' });
  const [aboutMe, setAboutMe] = useState<AboutMe>(defaultAboutMe);
  const [stats, setStats] = useState<AboutStat[]>(defaultStats);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();

    // Subscribe to realtime updates
    const aboutChannel = supabase
      .channel('about_me_changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'about_me' }, () => {
        fetchData();
      })
      .subscribe();

    const statsChannel = supabase
      .channel('about_stats_changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'about_stats' }, () => {
        fetchData();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(aboutChannel);
      supabase.removeChannel(statsChannel);
    };
  }, []);

  const fetchData = async () => {
    try {
      const [aboutRes, statsRes] = await Promise.all([
        supabase.from('about_me').select('*').limit(1).maybeSingle(),
        supabase.from('about_stats').select('*').order('sort_order', { ascending: true }),
      ]);

      if (aboutRes.data) {
        setAboutMe(aboutRes.data as AboutMe);
      }
      if (statsRes.data && statsRes.data.length > 0) {
        setStats(statsRes.data as AboutStat[]);
      }
    } catch (error) {
      console.error('Error fetching about data:', error);
    } finally {
      setLoading(false);
    }
  };

  // Parse text with **keyword** syntax and return JSX with highlighted spans
  const renderHighlightedText = (text: string) => {
    if (!text) return null;
    
    const parts = text.split(/(\*\*[^*]+\*\*)/g);
    return parts.map((part, index) => {
      if (part.startsWith('**') && part.endsWith('**')) {
        const keyword = part.slice(2, -2);
        return (
          <span key={index} className="text-primary font-semibold">
            {keyword}
          </span>
        );
      }
      return part;
    });
  };

  return (
    <section id="about" className="relative py-12 md:py-20" ref={ref}>
      <div className="section-container">
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.8 }}
          className="grid lg:grid-cols-2 gap-12 items-center"
        >
          {/* Left - Image/Avatar */}
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            animate={isInView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="relative"
          >
            <div className="relative w-64 h-64 md:w-80 md:h-80 mx-auto">
              {/* Animated Border */}
              <div className="absolute inset-0 rounded-full bg-gradient-to-r from-neon-cyan via-neon-purple to-neon-pink animate-spin-slow p-1" style={{ animationDuration: '8s' }}>
                <div className="w-full h-full rounded-full bg-background" />
              </div>
              
              {/* Avatar Placeholder */}
              <div className="absolute inset-4 rounded-full glass-card flex items-center justify-center overflow-hidden">
                <div className="text-6xl md:text-7xl">👨‍💻</div>
              </div>

              {/* Floating Elements */}
              <div className="absolute -top-4 -right-4 w-12 h-12 rounded-lg glass-card flex items-center justify-center animate-float">
                <span className="text-2xl">⚛️</span>
              </div>
              <div className="absolute -bottom-4 -left-4 w-12 h-12 rounded-lg glass-card flex items-center justify-center animate-float" style={{ animationDelay: '1s' }}>
                <span className="text-2xl">🚀</span>
              </div>
              <div className="absolute top-1/2 -right-8 w-10 h-10 rounded-lg glass-card flex items-center justify-center animate-float" style={{ animationDelay: '2s' }}>
                <span className="text-xl">💻</span>
              </div>
            </div>
          </motion.div>

          {/* Right - Content */}
          <motion.div
            initial={{ opacity: 0, x: 50 }}
            animate={isInView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.8, delay: 0.4 }}
            className="space-y-6"
          >
            <div>
              <h2 className="section-title">
                <span className="gradient-text">About Me</span>
              </h2>
              {loading ? (
                <div className="flex items-center gap-2 mt-4">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span className="text-muted-foreground">Loading...</span>
                </div>
              ) : (
                <>
                  <p className="text-xl text-muted-foreground mt-4 leading-relaxed">
                    {renderHighlightedText(aboutMe.description)}
                  </p>
                </>
              )}
            </div>

            {/* Stats */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={isInView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.8, delay: 0.6 }}
              className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-8"
            >
              {stats.map((stat, index) => {
                const IconComponent = iconMap[stat.icon] || Code2;
                return (
                  <motion.div
                    key={stat.id}
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={isInView ? { opacity: 1, scale: 1 } : {}}
                    transition={{ duration: 0.5, delay: 0.8 + index * 0.1 }}
                    className="glass-card p-4 text-center rounded-xl hover:neon-glow-cyan transition-all duration-300"
                  >
                    <IconComponent className="w-8 h-8 mx-auto mb-2 text-primary" />
                    <div className="text-2xl md:text-3xl font-bold gradient-text">{stat.value}</div>
                    <div className="text-xs md:text-sm text-muted-foreground">{stat.label}</div>
                  </motion.div>
                );
              })}
            </motion.div>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
