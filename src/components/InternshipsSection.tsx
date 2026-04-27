import { motion, useInView } from 'framer-motion';
import { useRef, useState, useEffect } from 'react';
import { Briefcase, ExternalLink, FileText } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { supabase } from '@/integrations/supabase/client';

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

export default function InternshipsSection() {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: '-100px' });
  const [selectedInternship, setSelectedInternship] = useState<Internship | null>(null);
  const [internships, setInternships] = useState<Internship[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchInternships = async () => {
      const { data } = await supabase.from('internships').select('*').order('created_at', { ascending: false });
      if (data) setInternships(data);
      setLoading(false);
    };

    fetchInternships();

    // Real-time subscription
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

  if (loading) {
    return (
      <section id="internships" className="relative py-12 md:py-20">
        <div className="container mx-auto px-4 text-center">
          <div className="animate-pulse">Loading internships...</div>
        </div>
      </section>
    );
  }

  if (internships.length === 0) {
    return (
      <section id="internships" className="relative py-12 md:py-20">
        <div className="container mx-auto px-4 text-center">
          <h2 className="section-title">
            <span className="gradient-text">Internship Experience</span>
          </h2>
          <p className="text-muted-foreground mt-4">No internships added yet. Add internships via the Admin Dashboard.</p>
        </div>
      </section>
    );
  }

  return (
    <section id="internships" className="relative py-12 md:py-20" ref={ref}>
      <div className="container mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.8 }}
          className="text-center mb-12"
        >
          <h2 className="section-title">
            <span className="gradient-text">Internship Experience</span>
          </h2>
          <p className="text-lg text-muted-foreground mt-4 max-w-2xl mx-auto">
            Professional internship experiences that shaped my career
          </p>
        </motion.div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-5xl mx-auto">
          {internships.map((internship, index) => (
            <motion.div
              key={internship.id}
              initial={{ opacity: 0, y: 30, rotateX: -15 }}
              animate={isInView ? { opacity: 1, y: 0, rotateX: 0 } : {}}
              transition={{ duration: 0.6, delay: 0.1 * index }}
              whileHover={{ 
                y: -10, 
                rotateY: 5,
                transition: { duration: 0.3 }
              }}
              className="perspective-1000"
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
                  <p className="text-sm text-muted-foreground mt-4 line-clamp-2">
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
      </div>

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
    </section>
  );
}
