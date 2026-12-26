import React from 'react';
import HeroSection from '../components/landing/HeroSection';

export default function LandingPage({ onGetStarted }) {
  return (
    <div className="w-full min-h-[calc(100vh-140px)] flex flex-col justify-center">
      {/* Pristine Hero Cover with House Background & Get Started CTA */}
      <HeroSection onGetStarted={onGetStarted} />
    </div>
  );
}
