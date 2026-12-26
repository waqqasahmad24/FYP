import React from 'react';
import { ArrowRight } from 'lucide-react';
import houseImage from '../../assets/house.jpg';

export default function HeroSection({ onGetStarted }) {
  return (
    <section className="relative min-h-[calc(100vh-68px)] flex items-center justify-center text-center overflow-hidden">
      
      {/* House Photo Cover Background */}
      <div className="absolute inset-0 z-0">
        <img
          src={houseImage}
          alt="Modern House Architecture"
          className="w-full h-full object-cover object-center scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0b0f19] via-[#0b0f19]/65 to-[#0b0f19]/45" />
      </div>

      {/* Hero Foreground Content */}
      <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 py-20">
        
        {/* Peshawar PDA Badge */}
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-slate-900/75 backdrop-blur-md border border-emerald-400/40 text-emerald-300 text-xs font-semibold uppercase tracking-wider mb-6 shadow-lg">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
          <span>Peshawar Development Authority (PDA) Standards</span>
        </div>

        {/* Headline */}
        <h1 className="font-display font-black text-4xl sm:text-6xl md:text-7xl lg:text-8xl text-white tracking-tight leading-[1.08] drop-shadow-xl">
          Build your <span className="gold-gradient-text uppercase">dream house</span> <br className="hidden sm:inline" />
          <span className="text-slate-100">with us</span>
        </h1>

        <p className="mt-5 text-base sm:text-xl text-slate-200 max-w-2xl mx-auto leading-relaxed drop-shadow-md">
          2D &amp; 3D House Naksha Planning for 3, 5, 7, and 10 Marla plots in Peshawar (Hayatabad &amp; Regi Model Town).
        </p>

        {/* Get Started Button */}
        <div className="mt-10 flex justify-center">
          <button
            onClick={onGetStarted}
            className="px-10 py-4 rounded-xl font-display font-bold text-base sm:text-lg bg-gradient-to-r from-amber-400 via-orange-500 to-amber-500 hover:from-amber-300 hover:to-orange-400 text-slate-950 shadow-2xl shadow-amber-500/30 hover:scale-105 active:scale-95 transition-all duration-200 flex items-center justify-center gap-3 group"
          >
            <span>Get Started</span>
            <ArrowRight className="w-5 h-5 text-slate-950 group-hover:translate-x-1.5 transition-transform stroke-[2.5]" />
          </button>
        </div>

      </div>
    </section>
  );
}
