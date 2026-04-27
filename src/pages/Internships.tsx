import { motion, useInView } from 'framer-motion';
import { useRef, useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Briefcase, ExternalLink, FileText, ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { supabase } from '@/integrations/supabase/client';
import Navigation from '@/components/Navigation';
import Footer from '@/components/Footer';
import Scene3D from '@/components/Scene3D';

interface Internship {
  id: string;
  domain: string;
  company: string;
  time_period: string;
  description: string | null;
  certificate_url: string | null;
  color: string | null;
}

const glowColors = {
  cyan: 'hover:neon-glow-cyan border-primary/30',
  purple: 'hover:neon-glow-purple border-secondary/30',
  pink: 'hover:neon-glow-pink border-accent/30',
};

export default function Internships() {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: '-100px' });
  const [selectedInternship, setSelectedInternship] = useState<Internship | null>(null);
  const [internships, setInternships] = useState<Internship[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchInternships = async () => {
      const { data } = await supabase.from('internships').select('*').order('created_at', { ascending: false });
      if (data) setInternships(data);
      setLoading(false);
    };

    fetchInternships();

    const channel = supabase
      .channel('internships-changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'internships' }, () => {
        fetchInternships();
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
            className="text-center mb-12"
          >
            <h1 className="text-4xl md:text-5xl font-bold mb-4">
              <span className="gradient-text">Internship Experience</span>
            </h1>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Professional internship experiences that shaped my career
            </p>
          </motion.div>

          {loading ? (
            <div className="text-center py-12">
              <div className="animate-pulse">Loading internships...</div>
            </div>
          ) : internships.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-muted-foreground">No internships added yet.</p>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto">
              {internships.map((internship, index) => (
                <motion.div
                  key={internship.id}
                  initial={{ opacity: 0, y: 30 }}
                  animate={isInView ? { opacity: 1, y: 0 } : {}}
                  transition={{ duration: 0.4, delay: Math.min(index * 0.05, 0.5) }}
                  whileHover={{ 
                    y: -8, 
                    transition: { duration: 0.2 }
                  }}
                >
                  <div 
                    className={`glass-card p-6 rounded-2xl h-full border ${glowColors[(internship.color || 'cyan') as keyof typeof glowColors]} transition-all duration-500 group cursor-pointer shine-effect`}
                    onClick={() => setSelectedInternship(internship)}
                  >
                    <div className="flex items-start gap-4">
                      <motion.div 
                        className="p-3 rounded-xl bg-primary/10 group-hover:bg-primary/20 transition-colors"
                        whileHover={{ rotate: 360 }}
                        transition={{ duration: 0.5 }}
                      >
                        <Briefcase className="w-8 h-8 text-primary" />
                      </motion.div>
                      <div className="flex-1">
                        <h3 className="text-lg font-bold text-foreground group-hover:gradient-text transition-all duration-300">
                          {internship.domain}
                        </h3>
                        <p className="text-sm text-primary font-medium mt-1">{internship.company}</p>
                        <p className="text-xs text-muted-foreground mt-1">{internship.time_period}</p>
                      </div>
                    </div>
                    {internship.description && (
                      <p className="text-sm text-muted-foreground mt-4 line-clamp-3">
                        {internship.description}
                      </p>
                    )}
                    <div className="flex gap-2 mt-4">
                      {internship.certificate_url ? (
                        <Button
                          size="sm"
                          variant="outline"
                          className="flex-1 glass-card border-primary/30 hover:bg-primary/10 text-primary text-xs glow-pulse"
                          asChild
                          onClick={(e) => e.stopPropagation()}
                        >
                          <a href={internship.certificate_url} target="_blank" rel="noopener noreferrer">
                            <ExternalLink className="w-4 h-4 mr-1" />
                            View Certificate
                          </a>
                        </Button>
                      ) : (
                        <Button
                          size="sm"
                          variant="outline"
                          className="flex-1 glass-card border-primary/30 hover:bg-primary/10 text-primary text-xs glow-pulse"
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedInternship(internship);
                          }}
                        >
                          <FileText className="w-4 h-4 mr-1" />
                          View Details
                        </Button>
                      )}
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </main>

      {/* Internship Preview Dialog */}
      <Dialog open={!!selectedInternship} onOpenChange={() => setSelectedInternship(null)}>
        <DialogContent className="glass-card border-border/50 max-w-2xl">
          <DialogHeader>
            <DialogTitle className="gradient-text text-xl">{selectedInternship?.domain}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="flex items-center gap-4">
              <Briefcase className="w-12 h-12 text-primary" />
              <div>
                <p className="font-semibold text-foreground">{selectedInternship?.company}</p>
                <p className="text-sm text-muted-foreground">{selectedInternship?.time_period}</p>
              </div>
            </div>
            {selectedInternship?.description && (
              <p className="text-muted-foreground">{selectedInternship.description}</p>
            )}
            {selectedInternship?.certificate_url ? (
              <div className="aspect-video bg-muted/50 rounded-xl overflow-hidden border border-border/50">
                <iframe
                  src={selectedInternship.certificate_url}
                  className="w-full h-full"
                  title={selectedInternship.domain}
                />
              </div>
            ) : (
              <div className="aspect-video bg-muted/50 rounded-xl flex items-center justify-center border border-border/50">
                <div className="text-center">
                  <FileText className="w-16 h-16 text-muted-foreground mx-auto mb-2" />
                  <p className="text-sm text-muted-foreground">No certificate uploaded</p>
                </div>
              </div>
            )}
            {selectedInternship?.certificate_url && (
              <Button
                className="w-full bg-primary hover:bg-primary/90 neon-glow-cyan"
                asChild
              >
                <a href={selectedInternship.certificate_url} target="_blank" rel="noopener noreferrer">
                  <ExternalLink className="w-4 h-4 mr-2" />
                  View Certificate
                </a>
              </Button>
            )}
          </div>
        </DialogContent>
      </Dialog>
      
      <Footer />
    </div>
  );
}
