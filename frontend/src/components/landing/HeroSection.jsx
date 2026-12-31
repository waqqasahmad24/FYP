import React from 'react';
import { ArrowRight } from 'lucide-react';
import houseImage from '../../assets/house.jpg';

export default function HeroSection({ onGetStarted }) {
  return (
    <section className="relative min-h-[calc(100vh-68px)] flex items-center justify-center text-center overflow-hidden">
      {/* Architectural House Cover */}
      <div className="absolute inset-0 z-0">
        <img
          src={houseImage}
          alt="Modern House Architecture"
          className="w-full h-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#141413]/95 via-[#141413]/65 to-[#141413]/45" />
      </div>

      {/* Editorial Foreground Content with Left / Right Slide Animations */}
      <div className="relative z-10 max-w-3xl mx-auto px-4 sm:px-6 py-16">
        <p className="anim-from-left text-xs font-semibold uppercase tracking-[0.22em] text-[#d6be8c] mb-5">
          Peshawar · Hayatabad &amp; Regi Model Town
        </p>

        <h1 className="font-display font-bold text-4xl sm:text-6xl md:text-7xl text-[#f7f6f2] tracking-tight leading-[1.08]">
          <span className="block anim-from-left anim-delay-1">
            Plan your home
          </span>
          <span className="block anim-from-right anim-delay-2 brass-text mt-1">
            before you build
          </span>
        </h1>

        <p className="anim-from-left anim-delay-2 mt-6 text-sm sm:text-lg text-[#d8d6ce] max-w-xl mx-auto leading-relaxed">
          Create clear 2D floor plans and walk-through 3D house layouts for 3, 5, 7, and 10 Marla plots.
        </p>

        <div className="anim-from-bottom anim-delay-3 mt-10 flex justify-center">
          <button
            onClick={onGetStarted}
            className="px-8 py-3.5 rounded-lg font-display font-semibold text-sm tracking-wide bg-[#f5f3ee] hover:bg-white text-[#181816] shadow-lg transition-all duration-200 flex items-center gap-2.5 group"
          >
            <span>Start Planning</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </button>
        </div>
      </div>
    </section>
  );
}
