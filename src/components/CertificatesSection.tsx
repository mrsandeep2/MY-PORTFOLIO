import { motion, useInView } from 'framer-motion';
import { useRef, useState, useEffect } from 'react';
import { ExternalLink, FileText } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import CertificateIcon from '@/components/CertificateIcon';
import { supabase } from '@/integrations/supabase/client';

interface Certificate {
  id: string;
  title: string;
  issuer: string;
  date: string | null;
  description: string | null;
  color: string | null;
  pdf_url: string | null;
  icon: string | null;
}

const glowColors = {
  cyan: 'hover:neon-glow-cyan border-primary/30',
  purple: 'hover:neon-glow-purple border-secondary/30',
  pink: 'hover:neon-glow-pink border-accent/30',
};

export default function CertificatesSection() {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: '-100px' });
  const [selectedCert, setSelectedCert] = useState<Certificate | null>(null);
  const [certificates, setCertificates] = useState<Certificate[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;

    const fetchCertificates = async () => {
      const { data, error } = await supabase
        .from('certificates')
        .select('*')
        .order('sort_order', { ascending: true });

      if (error) {
        console.log('[certificates] fetch error', error);
        return;
      }

      if (isMounted && data) setCertificates(data);
      if (isMounted) setLoading(false);
    };

    fetchCertificates();

    // Real-time subscription (updates + inserts + deletes)
    const channel = supabase
      .channel('certificates-changes')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'certificates' },
        (payload) => {
          console.log('[certificates] realtime event', payload.eventType);
          fetchCertificates();
        }
      )
      .subscribe((status) => {
        console.log('[certificates] realtime status', status);
      });

    // Fallback polling (some browsers/networks can miss websocket events)
    const interval = window.setInterval(() => {
      if (document.visibilityState === 'visible') fetchCertificates();
    }, 5000);

    return () => {
      isMounted = false;
      window.clearInterval(interval);
      supabase.removeChannel(channel);
    };
  }, []);

  if (loading) {
    return (
      <section id="certificates" className="relative py-12 md:py-20">
        <div className="container mx-auto px-4 text-center">
          <div className="animate-pulse">Loading certificates...</div>
        </div>
      </section>
    );
  }

  if (certificates.length === 0) {
    return (
      <section id="certificates" className="relative py-12 md:py-20">
        <div className="container mx-auto px-4 text-center">
          <h2 className="section-title">
            <span className="gradient-text">Certificates & Achievements</span>
          </h2>
          <p className="text-muted-foreground mt-4">No certificates added yet. Add certificates via the Admin Dashboard.</p>
        </div>
      </section>
    );
  }

  return (
    <section id="certificates" className="relative py-12 md:py-20" ref={ref}>
      <div className="container mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.8 }}
          className="text-center mb-12"
        >
          <h2 className="section-title">
            <span className="gradient-text">Certificates & Achievements</span>
          </h2>
          <p className="text-lg text-muted-foreground mt-4 max-w-2xl mx-auto">
            Professional certifications and training programs I've completed
          </p>
        </motion.div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-5xl mx-auto">
          {certificates.map((cert, index) => (
            <motion.div
              key={cert.id}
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
                className={`glass-card p-6 rounded-2xl h-full border ${glowColors[(cert.color || 'cyan') as keyof typeof glowColors]} transition-all duration-500 group cursor-pointer shine-effect`}
                onClick={() => setSelectedCert(cert)}
              >
                <div className="flex items-start gap-4">
                  <div 
                    className="p-3 rounded-xl bg-primary/10 group-hover:bg-primary/20 transition-colors cursor-default"
                    onClick={(e) => e.stopPropagation()}
                    onMouseDown={(e) => e.stopPropagation()}
                    onPointerDown={(e) => e.stopPropagation()}
                  >
                    <CertificateIcon
                      icon={cert.icon}
                      sizeClassName="w-8 h-8"
                      label={`${cert.title} icon`}
                    />
                  </div>
                  <div className="flex-1">
                    <h3 className="text-lg font-bold text-foreground group-hover:gradient-text transition-all duration-300">
                      {cert.title}
                    </h3>
                    <p className="text-sm text-primary font-medium mt-1">{cert.issuer}</p>
                    <p className="text-xs text-muted-foreground mt-1">{cert.date}</p>
                  </div>
                </div>
                <p className="text-sm text-muted-foreground mt-4 line-clamp-2">
                  {cert.description}
                </p>
                <div className="flex gap-2 mt-4">
                  {cert.pdf_url ? (
                    <Button
                      size="sm"
                      variant="outline"
                      className="flex-1 glass-card border-primary/30 hover:bg-primary/10 text-primary text-xs glow-pulse"
                      asChild
                      onClick={(e) => e.stopPropagation()}
                    >
                      <a href={cert.pdf_url} target="_blank" rel="noopener noreferrer">
                        <ExternalLink className="w-4 h-4 mr-1" />
                        View
                      </a>
                    </Button>
                  ) : (
                    <Button
                      size="sm"
                      variant="outline"
                      className="flex-1 glass-card border-primary/30 hover:bg-primary/10 text-primary text-xs glow-pulse"
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedCert(cert);
                      }}
                    >
                      <FileText className="w-4 h-4 mr-1" />
                      View
                    </Button>
                  )}
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Certificate Preview Dialog */}
      <Dialog open={!!selectedCert} onOpenChange={() => setSelectedCert(null)}>
        <DialogContent className="glass-card border-border/50 max-w-2xl">
          <DialogHeader>
            <DialogTitle className="gradient-text text-xl">{selectedCert?.title}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="flex items-center gap-4">
              <CertificateIcon
                icon={selectedCert?.icon}
                sizeClassName="w-12 h-12"
                label={`${selectedCert?.title ?? 'Certificate'} icon`}
              />
              <div>
                <p className="font-semibold text-foreground">{selectedCert?.issuer}</p>
                {selectedCert?.date && <p className="text-sm text-muted-foreground">{selectedCert.date}</p>}
              </div>
            </div>
            <p className="text-muted-foreground">{selectedCert?.description}</p>
            {selectedCert?.pdf_url ? (
              <div className="aspect-video bg-muted/50 rounded-xl overflow-hidden border border-border/50">
                <iframe
                  src={selectedCert.pdf_url}
                  className="w-full h-full"
                  title={selectedCert.title}
                />
              </div>
            ) : (
              <div className="aspect-video bg-muted/50 rounded-xl flex items-center justify-center border border-border/50">
                <div className="text-center">
                  <FileText className="w-16 h-16 text-muted-foreground mx-auto mb-2" />
                  <p className="text-sm text-muted-foreground">No PDF uploaded</p>
                </div>
              </div>
            )}
            {selectedCert?.pdf_url && (
              <Button
                className="w-full bg-primary hover:bg-primary/90 neon-glow-cyan"
                asChild
              >
                <a href={selectedCert.pdf_url} target="_blank" rel="noopener noreferrer">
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
