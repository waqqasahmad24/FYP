import React from 'react';
import { PLOT_OPTIONS } from '../../constants/plotOptions';
import { Check } from 'lucide-react';

export default function PlotSizeSelector({ selectedPlotId, onSelectPlot }) {
  const selectedPlot = PLOT_OPTIONS.find((p) => p.id === selectedPlotId) || PLOT_OPTIONS[1];

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label className="text-sm sm:text-base font-display font-bold text-white flex items-center gap-2">
          <span className="w-6 h-6 rounded-full bg-gradient-to-r from-sky-400 to-blue-500 text-slate-950 flex items-center justify-center text-xs font-black">
            1
          </span>
          <span>Select Plot Size (Peshawar PDA)</span>
        </label>
        <span className="text-xs font-medium text-sky-300 bg-sky-500/15 px-2.5 py-1 rounded-full border border-sky-400/30">
          {selectedPlot.pdaRule}
        </span>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {PLOT_OPTIONS.map((plot) => {
          const isSelected = selectedPlotId === plot.id;
          return (
            <button
              key={plot.id}
              type="button"
              onClick={() => onSelectPlot(plot.id)}
              className={`relative p-4 rounded-2xl border text-left transition-all duration-200 overflow-hidden ${
                isSelected
                  ? `bg-slate-900/90 ${plot.accentBorder} ring-2 ring-white/20 shadow-lg -translate-y-0.5`
                  : 'bg-slate-900/55 hover:bg-slate-900/80 border-white/15 hover:border-white/30'
              }`}
            >
              {/* Colorful top bar */}
              <div className={`absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r ${plot.badgeColor} ${isSelected ? 'opacity-100' : 'opacity-40'}`} />

              <div className="flex items-center justify-between mt-1">
                <span className={`text-xl font-display font-black ${isSelected ? plot.accentText : 'text-white'}`}>
                  {plot.title}
                </span>
                {isSelected && (
                  <span className={`w-5 h-5 rounded-full bg-gradient-to-r ${plot.badgeColor} text-slate-950 flex items-center justify-center`}>
                    <Check className="w-3.5 h-3.5 stroke-[3]" />
                  </span>
                )}
              </div>

              <div className="text-xs font-mono text-slate-300 mt-1">
                {plot.dimensions}
              </div>
              <div className="text-[11px] text-slate-400 mt-0.5">
                {plot.area}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
