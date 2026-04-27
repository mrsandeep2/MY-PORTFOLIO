import { motion, useInView } from 'framer-motion';
import { useRef, useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import Navigation from '@/components/Navigation';
import Footer from '@/components/Footer';
import Scene3D from '@/components/Scene3D';

interface Skill {
  id: string;
  category: string;
  name: string;
  level: number;
  icon: string | null;
}

export default function Skills() {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: '-100px' });
  const [skills, setSkills] = useState<Skill[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [activeCategory, setActiveCategory] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchSkills = async () => {
      const { data } = await supabase.from('skills').select('*').order('category', { ascending: true });
      if (data) {
        setSkills(data);
        const uniqueCategories = [...new Set(data.map(s => s.category))];
        setCategories(uniqueCategories);
        if (uniqueCategories.length > 0 && !activeCategory) {
          setActiveCategory(uniqueCategories[0]);
        }
      }
      setLoading(false);
    };

    fetchSkills();

    const channel = supabase
      .channel('skills-changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'skills' }, () => {
        fetchSkills();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const currentSkills = skills.filter(s => s.category === activeCategory);

  return (
    <div className="relative min-h-screen bg-background overflow-x-hidden">
      <Scene3D />
      <Navigation />
      
      <main className="pt-24 pb-16">
        <div className="container mx-auto px-4" ref={ref}>
          <Button
            variant="ghost"
            onClick={() => navigate('/')}
            className="mb-8 gap-2 text-muted-foreground hover:text-primary"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Home
          </Button>

          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={isInView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.8 }}
            className="text-center mb-16"
          >
            <h1 className="text-4xl md:text-5xl font-bold mb-4">
              <span className="gradient-text">Skills & Tech Stack</span>
            </h1>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Technologies I work with to bring ideas to life
            </p>
          </motion.div>

          {loading ? (
            <div className="text-center py-12">
              <div className="animate-pulse">Loading skills...</div>
            </div>
          ) : skills.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-muted-foreground">No skills added yet.</p>
            </div>
          ) : (
            <>
              {/* Category Tabs */}
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                animate={isInView ? { opacity: 1, y: 0 } : {}}
                transition={{ duration: 0.6, delay: 0.2 }}
                className="flex flex-wrap justify-center gap-4 mb-12"
              >
                {categories.map((category) => (
                  <button
                    key={category}
                    onClick={() => setActiveCategory(category)}
                    className={`px-6 py-3 rounded-full font-semibold transition-all duration-300 ${
                      activeCategory === category
                        ? 'glass-card neon-glow-cyan text-primary border border-primary/50'
                        : 'glass-card text-muted-foreground hover:text-foreground border border-transparent'
                    }`}
                  >
                    {category}
                  </button>
                ))}
              </motion.div>

              {/* Skills Grid */}
              <motion.div
                key={activeCategory}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 max-w-5xl mx-auto"
              >
                {currentSkills.map((skill, index) => {
                  const levelColor = skill.level >= 80 ? 'from-emerald-400 to-cyan-400' 
                    : skill.level >= 60 ? 'from-cyan-400 to-purple-500' 
                    : 'from-purple-500 to-pink-500';
                  
                  return (
                    <motion.div
                      key={skill.id}
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={isInView ? { opacity: 1, scale: 1 } : {}}
                      transition={{ duration: 0.25, delay: Math.min(index * 0.02, 0.2) }}
                      whileHover={{ 
                        scale: 1.05,
                        y: -6,
                      }}
                      whileTap={{ 
                        scale: 0.95,
                      }}
                      className="relative group cursor-pointer select-none"
                    >
                      {/* Gradient Border */}
                      <div className="absolute -inset-[1px] rounded-2xl bg-gradient-to-br from-neon-cyan/40 via-neon-purple/40 to-neon-pink/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 blur-sm" />
                      <div className="absolute -inset-[1px] rounded-2xl bg-gradient-to-br from-neon-cyan/60 via-neon-purple/60 to-neon-pink/60 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                      
                      {/* Card Content */}
                      <div className="relative bg-card/80 backdrop-blur-sm border border-border/50 p-4 rounded-2xl h-full flex flex-col items-center justify-center gap-3 group-hover:border-transparent transition-colors duration-300">
                        {/* Icon Container */}
                        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-muted/80 to-muted/40 flex items-center justify-center group-hover:scale-110 transition-transform duration-300 shadow-inner">
                          <span className="text-2xl">{skill.icon || '💻'}</span>
                        </div>
                        
                        {/* Skill Info */}
                        <div className="text-center space-y-1">
                          <h3 className="text-sm font-semibold text-foreground leading-tight">{skill.name}</h3>
                          <div className="flex items-center justify-center gap-1">
                            <span className={`text-xs font-medium bg-gradient-to-r ${levelColor} bg-clip-text text-transparent`}>
                              {skill.level}%
                            </span>
                          </div>
                        </div>
                        
                        {/* Progress Bar */}
                        <div className="w-full h-1.5 rounded-full bg-muted/60 overflow-hidden">
                          <motion.div
                            initial={{ width: 0 }}
                            animate={isInView ? { width: `${skill.level}%` } : {}}
                            transition={{ duration: 0.8, delay: 0.3 + index * 0.03, ease: 'easeOut' }}
                            className={`h-full rounded-full bg-gradient-to-r ${levelColor}`}
                          />
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </motion.div>
            </>
          )}
        </div>
      </main>
      
      <Footer />
    </div>
  );
}
