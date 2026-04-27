import { useState, useEffect } from 'react';
import Navigation from '@/components/Navigation';
import HeroSection from '@/components/HeroSection';
import AboutSection from '@/components/AboutSection';
import ContactSection from '@/components/ContactSection';
import Footer from '@/components/Footer';
import Scene3D from '@/components/Scene3D';
import LandingIntro from '@/components/LandingIntro';

const Index = () => {
  const [showIntro, setShowIntro] = useState(true);
  const [hasSeenIntro, setHasSeenIntro] = useState(false);

  useEffect(() => {
    // Check if user has seen intro in this session
    const seen = sessionStorage.getItem('hasSeenIntro');
    if (seen) {
      setShowIntro(false);
      setHasSeenIntro(true);
    }
  }, []);

  const handleIntroComplete = () => {
    setShowIntro(false);
    setHasSeenIntro(true);
    sessionStorage.setItem('hasSeenIntro', 'true');
  };

  return (
    <>
      {/* 3D Landing Intro - only shows once per session */}
      {showIntro && !hasSeenIntro && (
        <LandingIntro onComplete={handleIntroComplete} duration={3500} />
      )}

      <div className="relative min-h-screen bg-background overflow-x-hidden">
        {/* 3D Background */}
        <Scene3D />
        
        {/* Navigation */}
        <Navigation />
        
        {/* Main Content */}
        <main>
          <HeroSection />
          <AboutSection />
          <ContactSection />
        </main>
        
        {/* Footer */}
        <Footer />
      </div>
    </>
  );
};

export default Index;
