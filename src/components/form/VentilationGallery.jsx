import React from 'react';
import { Wind, X, Check } from 'lucide-react';

export default function VentilationGallery({
  wantsGallery,
  onChange
}) {
  return (
    <div className="space-y-3">
      <label className="text-sm sm:text-base font-display font-bold text-white flex items-center gap-2">
        <span className="w-6 h-6 rounded-full bg-gradient-to-r from-cyan-400 to-sky-500 text-slate-950 flex items-center justify-center text-xs font-black">
          3
        </span>
        <span>Do you want gallery around the house for air ventilation?</span>
      </label>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <button
          type="button"
          onClick={() => onChange(true)}
          className={`p-3.5 rounded-2xl border text-left transition-all flex items-center justify-between ${
            wantsGallery
              ? 'bg-gradient-to-r from-cyan-500/25 to-sky-500/20 border-cyan-400 ring-1 ring-cyan-400/40 shadow-md'
              : 'bg-slate-900/55 hover:bg-slate-900/80 border-white/15 hover:border-white/30'
          }`}
        >
          <div className="flex items-center gap-2.5">
            <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${
              wantsGallery ? 'bg-cyan-400 text-slate-950' : 'bg-white/10 text-cyan-300'
            }`}>
              <Wind className="w-4 h-4" />
            </div>
            <div>
              <div className="font-display font-bold text-sm text-white">Yes, Include Gallery</div>
              <div className="text-[11px] text-slate-300">Open passage for fresh air & windows</div>
            </div>
          </div>
          {wantsGallery && <Check className="w-4 h-4 text-cyan-400 stroke-[3]" />}
        </button>

        <button
          type="button"
          onClick={() => onChange(false)}
          className={`p-3.5 rounded-2xl border text-left transition-all flex items-center justify-between ${
            !wantsGallery
              ? 'bg-gradient-to-r from-amber-500/25 to-orange-500/20 border-amber-400 ring-1 ring-amber-400/40 shadow-md'
              : 'bg-slate-900/55 hover:bg-slate-900/80 border-white/15 hover:border-white/30'
          }`}
        >
          <div className="flex items-center gap-2.5">
            <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${
              !wantsGallery ? 'bg-amber-400 text-slate-950' : 'bg-white/10 text-slate-300'
            }`}>
              <X className="w-4 h-4" />
            </div>
            <div>
              <div className="font-display font-bold text-sm text-white">No Gallery</div>
              <div className="text-[11px] text-slate-300">Full covered area with internal OTS shaft</div>
            </div>
          </div>
          {!wantsGallery && <Check className="w-4 h-4 text-amber-400 stroke-[3]" />}
        </button>
      </div>
    </div>
  );
}
