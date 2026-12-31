import React from 'react';
import { ArrowRight, Check } from 'lucide-react';
import { PLOT_OPTIONS } from '../../constants/plotOptions';

export default function PlotPreviewCards({ onSelectPlot }) {
  return (
    <section id="marla-overview" className="py-16 relative bg-[#090d16] border-t border-slate-800/80">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        
        {/* Section Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-10 gap-4">
          <div>
            <h2 className="text-2xl sm:text-3xl font-display font-bold text-white tracking-tight">
              Standard Plot Sizes
            </h2>
            <p className="text-slate-400 text-sm mt-1">
              Select your plot category to start planning your floor requirements:
            </p>
          </div>

          <span className="text-xs font-mono text-slate-400 bg-slate-900 px-3.5 py-1.5 rounded-xl border border-slate-800 shrink-0">
            Pakistani Housing Standards
          </span>
        </div>

        {/* 4 Professional Cards with Overlay and Hover Effects */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {PLOT_OPTIONS.map((plot) => {
            const is10 = plot.marla === 10;
            const is3 = plot.marla === 3;

            return (
              <div
                key={plot.id}
                onClick={() => onSelectPlot(plot.id)}
                className="group cursor-pointer rounded-2xl bg-slate-900/70 hover:bg-slate-850/90 border border-slate-800 hover:border-amber-400/50 p-6 transition-all duration-300 flex flex-col justify-between hover:-translate-y-1 hover:shadow-xl hover:shadow-black/50 relative overflow-hidden"
              >
                {/* Subtle Top Accent Line */}
                <div className="absolute top-0 left-0 right-0 h-1 bg-transparent group-hover:bg-gradient-to-r group-hover:from-amber-400 group-hover:to-amber-500 transition-all duration-300" />

                <div>
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <h3 className="text-2xl font-display font-extrabold text-white group-hover:text-amber-400 transition-colors">
                        {plot.title}
                      </h3>
                      <span className="text-xs text-slate-400 font-medium">
                        {plot.type}
                      </span>
                    </div>

                    <span className="text-xs font-mono font-semibold px-2.5 py-1 rounded-md bg-slate-950 text-slate-300 border border-slate-800">
                      {plot.dimensions}
                    </span>
                  </div>

                  <p className="text-xs text-slate-400 mt-2 mb-4">
                    {plot.area} covered area standard
                  </p>

                  <div className="space-y-1.5 text-xs bg-slate-950/60 p-3 rounded-xl border border-slate-800/80 mb-2">
                    <div className="flex justify-between text-slate-400">
                      <span>Ground Capacity:</span>
                      <span className="text-amber-300 font-medium">
                        {is3 ? 'Max 2 Rooms' : is10 ? 'Up to 4 Rooms' : '1 to 3 Rooms'}
                      </span>
                    </div>
                    <div className="flex justify-between text-slate-400">
                      <span>Front Setback:</span>
                      <span className="text-slate-300">
                        {is10 ? 'Lawn Allowed' : 'Standard Porch'}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-800 flex items-center justify-between text-xs font-semibold text-slate-300 group-hover:text-amber-400 transition-colors">
                  <span>Configure Requirements</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </div>
              </div>
            );
          })}
        </div>

      </div>
    </section>
  );
}
