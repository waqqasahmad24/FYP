import React from 'react';
import { Wind, Maximize2, ShieldCheck, SunMedium, Ruler, CheckCircle2 } from 'lucide-react';

export default function FeaturesGrid() {
  const architecturalFeatures = [
    {
      icon: Ruler,
      title: 'Plot-Proportion Spatial Calibration',
      description: 'Ground coverage limits are pre-programmed for 3 Marla (20×33.75 ft), 5 Marla (25×45 ft), 7 Marla (30×52.5 ft), and 10 Marla (35×65 ft) plot proportions.',
      tag: 'Pakistani Standards'
    },
    {
      icon: Maximize2,
      title: 'Contextual Room Density Limits',
      description: 'Prevents unlivable overcrowded layouts. 3 Marla is capped at 2 ground rooms; 5 & 7 Marla allow up to 3; and 10 Marla accommodates up to 4 bedrooms.',
      tag: 'Density Regulation'
    },
    {
      icon: Wind,
      title: 'Airflow & Ventilation Galleries',
      description: 'Calculates perimeter rear and side open-to-sky passages (2.5 to 4 ft) to ensure cross-drafts and meet mandatory municipal building bylaws.',
      tag: 'Natural Ventilation'
    },
    {
      icon: SunMedium,
      title: 'Garden Setback & Coverage Balance',
      description: 'Dynamically calculates front lawn allocation on 10 Marla plots, warning when 4 ground bedrooms would eliminate the garden or exceed coverage limits.',
      tag: 'Setback Geometry'
    }
  ];

  return (
    <section id="bylaws" className="py-20 relative bg-[#070b14]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-14 space-y-2">
          <span className="text-xs font-mono font-bold tracking-widest text-amber-400 uppercase">
            Built-in Architectural Guardrails
          </span>
          <h2 className="text-3xl sm:text-4xl font-display font-bold text-white tracking-tight">
            Designed for Real Pakistani Building Codes
          </h2>
          <p className="text-slate-400 text-sm sm:text-base leading-relaxed">
            Our floor planning system respects physical construction realities, structural span limits, and municipal development bylaws across LDA, DHA, and CDA jurisdictions.
          </p>
        </div>

        {/* Feature Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          {architecturalFeatures.map((item, idx) => {
            const Icon = item.icon;
            return (
              <div
                key={idx}
                className="rounded-2xl p-5 bg-slate-900/60 hover:bg-slate-900 border border-slate-800 hover:border-slate-700 transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="w-10 h-10 rounded-xl bg-slate-800 text-amber-400 flex items-center justify-center mb-4 border border-slate-700">
                    <Icon className="w-5 h-5" />
                  </div>
                  <span className="text-[10px] font-mono font-semibold tracking-wider uppercase text-slate-400 bg-slate-800 px-2 py-0.5 rounded">
                    {item.tag}
                  </span>
                  <h3 className="text-base font-display font-bold text-white mt-2.5 mb-2">
                    {item.title}
                  </h3>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    {item.description}
                  </p>
                </div>

                <div className="mt-5 pt-3 border-t border-slate-800/80 flex items-center gap-1.5 text-[11px] text-emerald-400">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Integrated in Form</span>
                </div>
              </div>
            );
          })}
        </div>

      </div>
    </section>
  );
}
