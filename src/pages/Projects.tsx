import { motion, useInView } from 'framer-motion';
import { useRef, useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ExternalLink, Github, ArrowLeft, ChevronDown, ChevronUp } from 'lucide-react';
import { Button } from '@/components/ui/button';
import TiltCard from '@/components/TiltCard';
import { supabase } from '@/integrations/supabase/client';
import Navigation from '@/components/Navigation';
import Footer from '@/components/Footer';
import Scene3D from '@/components/Scene3D';

interface Project {
  id: string;
  title: string;
  description: string;
  image: string | null;
  tags: string[] | null;
  demo_url: string | null;
  github_url: string | null;
  color: string | null;
}

const ExpandableDescription = ({ description }: { description: string }) => {
  const [expanded, setExpanded] = useState(false);
  const shouldTruncate = description.length > 100;

  if (!shouldTruncate) {
    return <p className="text-muted-foreground text-sm">{description}</p>;
  }

  return (
    <div>
      <p className="text-muted-foreground text-sm">
        {expanded ? description : `${description.slice(0, 100)}...`}
      </p>
      <button
        onClick={(e) => {
          e.stopPropagation();
          setExpanded(!expanded);
        }}
        className="text-primary text-xs flex items-center gap-1 mt-1 hover:underline"
      >
        {expanded ? (
          <>
            Read Less <ChevronUp className="w-3 h-3" />
          </>
        ) : (
          <>
            Read More <ChevronDown className="w-3 h-3" />
          </>
        )}
      </button>
    </div>
  );
};

const formatUrl = (url: string) => {
  if (!url) return url;
  if (url.startsWith('http://') || url.startsWith('https://')) {
    return url;
  }
  return `https://${url}`;
};

const glowColors = {
  cyan: 'hover:neon-glow-cyan',
  purple: 'hover:neon-glow-purple',
  pink: 'hover:neon-glow-pink',
};

export default function Projects() {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: '-100px' });
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchProjects = async () => {
      const { data } = await supabase.from('projects').select('*').order('created_at', { ascending: false });
      if (data) setProjects(data);
      setLoading(false);
    };

    fetchProjects();

    const channel = supabase
      .channel('projects-changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'projects' }, () => {
        fetchProjects();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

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
              <span className="gradient-text">Featured Projects</span>
            </h1>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Some of my recent work that I'm proud of
            </p>
          </motion.div>

          {loading ? (
            <div className="text-center py-12">
              <div className="animate-pulse">Loading projects...</div>
            </div>
          ) : projects.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-muted-foreground">No projects added yet.</p>
            </div>
          ) : (
            <>
              {/* Projects Grid */}
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
                {projects.map((project, index) => (
                  <motion.div
                    key={project.id}
                    initial={{ opacity: 0, y: 30 }}
                    animate={isInView ? { opacity: 1, y: 0 } : {}}
                    transition={{ duration: 0.4, delay: Math.min(index * 0.05, 0.5) }}
                  >
                    <TiltCard className="h-full">
                      <div className={`glass-card rounded-2xl overflow-hidden group ${glowColors[(project.color || 'cyan') as keyof typeof glowColors]} transition-all duration-500 h-full shine-effect ripple-effect click-bounce`}>
                        {/* Image */}
                        <div className="relative h-48 overflow-hidden">
                          {project.image ? (
                            <img
                              src={project.image}
                              alt={project.title}
                              className="w-full h-full object-cover transform group-hover:scale-110 transition-transform duration-500"
                            />
                          ) : (
                            <div className="w-full h-full bg-muted flex items-center justify-center">
                              <span className="text-muted-foreground">No image</span>
                            </div>
                          )}
                          <div className="absolute inset-0 bg-gradient-to-t from-card to-transparent opacity-60" />
                          
                          {/* Overlay Links */}
                          <div className="absolute inset-0 flex items-center justify-center gap-4 opacity-0 group-hover:opacity-100 transition-opacity duration-300 bg-background/50 backdrop-blur-sm">
                            {project.demo_url && (
                              <Button
                                size="icon"
                                variant="outline"
                                className="glass-card border-primary/50 hover:bg-primary/20 glow-pulse"
                                asChild
                              >
                                <a href={formatUrl(project.demo_url)} target="_blank" rel="noopener noreferrer">
                                  <ExternalLink className="w-5 h-5" />
                                </a>
                              </Button>
                            )}
                            {project.github_url && (
                              <Button
                                size="icon"
                                variant="outline"
                                className="glass-card border-secondary/50 hover:bg-secondary/20 glow-pulse"
                                asChild
                              >
                                <a href={formatUrl(project.github_url)} target="_blank" rel="noopener noreferrer">
                                  <Github className="w-5 h-5" />
                                </a>
                              </Button>
                            )}
                          </div>
                        </div>

                        {/* Content */}
                        <div className="p-6 space-y-4">
                          <h3 className="text-xl font-bold text-foreground group-hover:gradient-text transition-all duration-300">
                            {project.title}
                          </h3>
                          <ExpandableDescription description={project.description} />
                          
                          {/* Tags */}
                          {project.tags && project.tags.length > 0 && (
                            <div className="flex flex-wrap gap-2">
                              {project.tags.map((tag) => (
                                <span
                                  key={tag}
                                  className="px-3 py-1 text-xs rounded-full bg-muted text-muted-foreground hover:bg-primary/20 hover:text-primary transition-all duration-300"
                                >
                                  {tag}
                                </span>
                              ))}
                            </div>
                          )}

                          {/* Action Buttons */}
                          <div className="flex gap-2 pt-2">
                            {project.demo_url && (
                              <Button
                                size="sm"
                                variant="outline"
                                className="flex-1 glass-card border-primary/30 hover:bg-primary/10 text-primary text-xs glow-pulse"
                                asChild
                              >
                                <a href={formatUrl(project.demo_url)} target="_blank" rel="noopener noreferrer">
                                  <ExternalLink className="w-4 h-4 mr-1" />
                                  Visit
                                </a>
                              </Button>
                            )}
                            {project.github_url && (
                              <Button
                                size="sm"
                                variant="outline"
                                className="flex-1 glass-card border-secondary/30 hover:bg-secondary/10 text-secondary text-xs"
                                asChild
                              >
                                <a href={formatUrl(project.github_url)} target="_blank" rel="noopener noreferrer">
                                  <Github className="w-4 h-4 mr-1" />
                                  Code
                                </a>
                              </Button>
                            )}
                          </div>
                        </div>
                      </div>
                    </TiltCard>
                  </motion.div>
                ))}
              </div>

              {/* View More Button */}
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                animate={isInView ? { opacity: 1, y: 0 } : {}}
                transition={{ duration: 0.6, delay: 0.8 }}
                className="text-center mt-12"
              >
                <Button
                  size="lg"
                  variant="outline"
                  className="glass-card border-primary/50 text-primary hover:bg-primary/10 glow-pulse ripple-effect click-bounce"
                  asChild
                >
                  <a href="https://github.com/mrsandeep2" target="_blank" rel="noopener noreferrer">
                    <Github className="w-5 h-5 mr-2" />
                    View All on GitHub
                  </a>
                </Button>
              </motion.div>
            </>
          )}
        </div>
      </main>
      
      <Footer />
    </div>
  );
}
