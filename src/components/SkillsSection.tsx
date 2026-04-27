import { motion, useInView } from 'framer-motion';
import { useRef, useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';

interface Skill {
  id: string;
  category: string;
  name: string;
  level: number;
  icon: string | null;
}

export default function SkillsSection() {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: '-100px' });
  const [skills, setSkills] = useState<Skill[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [activeCategory, setActiveCategory] = useState<string>('');
  const [loading, setLoading] = useState(true);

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

    // Real-time subscription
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

  if (loading) {
    return (
      <section id="skills" className="relative py-12 md:py-20">
        <div className="section-container text-center">
          <div className="animate-pulse">Loading skills...</div>
        </div>
      </section>
    );
  }

  if (skills.length === 0) {
    return (
      <section id="skills" className="relative py-12 md:py-20">
        <div className="section-container text-center">
          <h2 className="section-title">
            <span className="gradient-text">Skills & Tech Stack</span>
          </h2>
          <p className="text-muted-foreground mt-4">No skills added yet. Add skills via the Admin Dashboard.</p>
        </div>
      </section>
    );
  }

  return (
    <section id="skills" className="relative py-12 md:py-20" ref={ref}>
      <div className="section-container">
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.8 }}
          className="text-center mb-16"
        >
          <h2 className="section-title">
            <span className="gradient-text">Skills & Tech Stack</span>
          </h2>
          <p className="text-xl text-muted-foreground mt-4 max-w-2xl mx-auto">
            Technologies I work with to bring ideas to life
          </p>
        </motion.div>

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
          className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-5xl mx-auto"
        >
          {currentSkills.map((skill, index) => (
            <motion.div
              key={skill.id}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={isInView ? { opacity: 1, scale: 1 } : {}}
              transition={{ duration: 0.5, delay: 0.1 * index }}
              className="glass-card p-6 rounded-2xl hover:neon-glow-purple transition-all duration-300 group"
            >
              <div className="flex items-center gap-4 mb-4">
                <div className="text-3xl group-hover:scale-125 transition-transform duration-300">
                  {skill.icon || '💻'}
                </div>
                <div className="flex-1">
                  <h3 className="text-lg font-semibold text-foreground">{skill.name}</h3>
                  <span className="text-sm text-muted-foreground">{skill.level}%</span>
                </div>
              </div>
              
              {/* Progress Bar */}
              <div className="h-2 rounded-full bg-muted overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={isInView ? { width: `${skill.level}%` } : {}}
                  transition={{ duration: 1, delay: 0.5 + index * 0.1, ease: 'easeOut' }}
                  className="h-full rounded-full bg-gradient-to-r from-neon-cyan via-neon-purple to-neon-pink"
                />
              </div>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
