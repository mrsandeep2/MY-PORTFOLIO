import { motion, useInView } from 'framer-motion';
import { useRef, useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ExternalLink, FileText, ArrowLeft, Download, ShieldX } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import CertificateIcon from '@/components/CertificateIcon';
import { supabase } from '@/integrations/supabase/client';
import Navigation from '@/components/Navigation';
import Footer from '@/components/Footer';
import Scene3D from '@/components/Scene3D';
import { useAuth } from '@/hooks/useAuth';
import { toast } from 'sonner';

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

export default function Certificates() {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: '-100px' });
  const [selectedCert, setSelectedCert] = useState<Certificate | null>(null);
  const [certificates, setCertificates] = useState<Certificate[]>([]);
  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] = useState<string | null>(null);
  const navigate = useNavigate();
  const { isAdmin } = useAuth();

  useEffect(() => {
    let isMounted = true;

    const fetchCertificates = async () => {
      const { data, error } = await supabase
        .from('certificates')
        .select('*')
        .order('sort_order', { ascending: true });

      if (error) {
        console.log('[certificates-page] fetch error', error);
        return;
      }

      if (isMounted && data) setCertificates(data);
      if (isMounted) setLoading(false);
    };

    fetchCertificates();

    const channel = supabase
      .channel('certificates-changes')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'certificates' },
        (payload) => {
          console.log('[certificates-page] realtime event', payload.eventType);
          fetchCertificates();
        }
      )
      .subscribe((status) => {
        console.log('[certificates-page] realtime status', status);
      });

    const interval = window.setInterval(() => {
      if (document.visibilityState === 'visible') fetchCertificates();
    }, 5000);

    return () => {
      isMounted = false;
      window.clearInterval(interval);
      supabase.removeChannel(channel);
    };
  }, []);

  const handleDownload = async (cert: Certificate, e: React.MouseEvent) => {
    e.stopPropagation();
    
    if (!isAdmin) {
      toast.error('Unauthorized Access', {
        description: 'You are an unauthorized person. You cannot download this certificate.',
        icon: <ShieldX className="w-5 h-5 text-destructive" />,
        duration: 5000,
      });
      return;
    }

    if (!cert.pdf_url) {
      toast.error('No certificate file available');
      return;
    }

    setDownloading(cert.id);
    
    try {
      const response = await fetch(cert.pdf_url);
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `${cert.title.replace(/[^a-z0-9]/gi, '_')}_Certificate.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
      toast.success('Certificate downloaded successfully!');
    } catch (error) {
      toast.error('Failed to download certificate');
    } finally {
      setDownloading(null);
    }
  };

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
              <span className="gradient-text">Certificates & Achievements</span>
            </h1>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Professional certifications and training programs I've completed
            </p>
          </motion.div>

          {loading ? (
            <div className="text-center py-12">
              <div className="animate-pulse">Loading certificates...</div>
            </div>
          ) : certificates.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-muted-foreground">No certificates added yet.</p>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto">
              {certificates.map((cert, index) => (
                <motion.div
                  key={cert.id}
                  initial={{ opacity: 0, y: 30 }}
                  animate={isInView ? { opacity: 1, y: 0 } : {}}
                  transition={{ duration: 0.4, delay: Math.min(index * 0.05, 0.5) }}
                  whileHover={{ 
                    y: -8, 
                    transition: { duration: 0.2 }
                  }}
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
                        {cert.date && <p className="text-xs text-muted-foreground mt-1">{cert.date}</p>}
                      </div>
                    </div>
                    {cert.description && (
                      <p className="text-sm text-muted-foreground mt-4 line-clamp-3">
                        {cert.description}
                      </p>
                    )}
                    <div className="flex gap-2 mt-4">
                      {cert.pdf_url ? (
                        <>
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
                          <Button
                            size="sm"
                            variant="outline"
                            className="flex-1 glass-card border-secondary/30 hover:bg-secondary/10 text-secondary text-xs"
                            onClick={(e) => handleDownload(cert, e)}
                            disabled={downloading === cert.id}
                          >
                            <Download className={`w-4 h-4 mr-1 ${downloading === cert.id ? 'animate-bounce' : ''}`} />
                            {downloading === cert.id ? 'Downloading...' : 'Download'}
                          </Button>
                        </>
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
          )}
        </div>
      </main>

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
            {selectedCert?.description && (
              <p className="text-muted-foreground">{selectedCert.description}</p>
            )}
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
              <div className="flex gap-3">
                <Button
                  className="flex-1 bg-primary hover:bg-primary/90 neon-glow-cyan"
                  asChild
                >
                  <a href={selectedCert.pdf_url} target="_blank" rel="noopener noreferrer">
                    <ExternalLink className="w-4 h-4 mr-2" />
                    View Certificate
                  </a>
                </Button>
                <Button
                  className="flex-1 bg-secondary hover:bg-secondary/90 neon-glow-purple"
                  onClick={(e) => handleDownload(selectedCert, e)}
                  disabled={downloading === selectedCert.id}
                >
                  <Download className={`w-4 h-4 mr-2 ${downloading === selectedCert.id ? 'animate-bounce' : ''}`} />
                  {downloading === selectedCert.id ? 'Downloading...' : 'Download'}
                </Button>
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
      
      <Footer />
    </div>
  );
}
