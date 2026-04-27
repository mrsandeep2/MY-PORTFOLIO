import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { supabase } from '@/integrations/supabase/client';
import { User } from 'lucide-react';

export default function ProfilePhotoCircle() {
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchProfilePhoto();
    
    // Subscribe to realtime updates
    const channel = supabase
      .channel('profile-photo-changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'profile_photo'
        },
        (payload) => {
          console.log('Profile photo changed:', payload);
          if (payload.eventType === 'DELETE') {
            setPhotoUrl(null);
          } else if (payload.new && 'photo_url' in payload.new) {
            setPhotoUrl(payload.new.photo_url as string);
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const fetchProfilePhoto = async () => {
    const { data, error } = await supabase
      .from('profile_photo')
      .select('photo_url')
      .limit(1)
      .maybeSingle();

    if (!error && data) {
      setPhotoUrl(data.photo_url);
    }
    setLoading(false);
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.8, delay: 0.3 }}
      className="relative mx-auto mb-8"
    >
      {/* Outer animated ring */}
      <div className="relative w-48 h-48 md:w-64 md:h-64 mx-auto">
        {/* Animated gradient border */}
        <motion.div
          className="absolute inset-0 rounded-full"
          style={{
            background: 'linear-gradient(45deg, hsl(var(--primary)), hsl(var(--secondary)), hsl(var(--accent)), hsl(var(--primary)))',
            backgroundSize: '400% 400%',
            padding: '4px',
          }}
          animate={{
            backgroundPosition: ['0% 50%', '100% 50%', '0% 50%'],
          }}
          transition={{
            duration: 5,
            repeat: Infinity,
            ease: 'linear',
          }}
        >
          <div className="w-full h-full rounded-full bg-background" />
        </motion.div>

        {/* Glow effect */}
        <motion.div
          className="absolute inset-0 rounded-full"
          style={{
            boxShadow: '0 0 40px hsl(var(--primary) / 0.4), 0 0 80px hsl(var(--primary) / 0.2)',
          }}
          animate={{
            boxShadow: [
              '0 0 40px hsl(var(--primary) / 0.4), 0 0 80px hsl(var(--primary) / 0.2)',
              '0 0 60px hsl(var(--primary) / 0.6), 0 0 100px hsl(var(--primary) / 0.3)',
              '0 0 40px hsl(var(--primary) / 0.4), 0 0 80px hsl(var(--primary) / 0.2)',
            ],
          }}
          transition={{
            duration: 2,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        />

        {/* Photo container */}
        <div className="absolute inset-1 rounded-full overflow-hidden bg-background/50 backdrop-blur-sm flex items-center justify-center">
          {loading ? (
            <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
          ) : photoUrl ? (
            <motion.img
              src={photoUrl}
              alt="Profile"
              className="w-full h-full object-cover"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.5 }}
            />
          ) : (
            <div className="flex flex-col items-center justify-center text-muted-foreground">
              <User className="w-16 h-16 md:w-24 md:h-24" />
              <span className="text-xs mt-2">No photo</span>
            </div>
          )}
        </div>

        {/* Floating particles around the circle */}
        {[...Array(6)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute w-2 h-2 rounded-full bg-primary/60"
            style={{
              left: '50%',
              top: '50%',
            }}
            animate={{
              x: [
                Math.cos((i / 6) * Math.PI * 2) * 110,
                Math.cos((i / 6) * Math.PI * 2 + 0.5) * 120,
                Math.cos((i / 6) * Math.PI * 2) * 110,
              ],
              y: [
                Math.sin((i / 6) * Math.PI * 2) * 110,
                Math.sin((i / 6) * Math.PI * 2 + 0.5) * 120,
                Math.sin((i / 6) * Math.PI * 2) * 110,
              ],
              opacity: [0.6, 1, 0.6],
              scale: [1, 1.3, 1],
            }}
            transition={{
              duration: 3 + i * 0.5,
              repeat: Infinity,
              ease: 'easeInOut',
              delay: i * 0.2,
            }}
          />
        ))}
      </div>
    </motion.div>
  );
}
