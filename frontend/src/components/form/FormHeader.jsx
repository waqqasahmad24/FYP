import React from 'react';
import { ArrowLeft, ShieldCheck } from 'lucide-react';

export default function FormHeader({ onBack }) {
  return (
    <div className="space-y-3 pb-5 border-b border-white/15">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <button
          onClick={onBack}
          type="button"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-200 hover:text-amber-300 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Home</span>
        </button>

        <div className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-400/30">
          <ShieldCheck className="w-3.5 h-3.5" />
          <span>Peshawar PDA Bylaws Active</span>
        </div>
      </div>

      <div>
        <h1 className="font-display font-black text-3xl sm:text-5xl text-white tracking-tight drop-shadow">
          Basic Requirements <span className="text-amber-400">Form</span>
        </h1>
        <p className="text-slate-200 text-xs sm:text-sm mt-1">
          Select your Peshawar PDA plot size and preferences to generate your 2D & 3D House Naksha.
        </p>
      </div>
    </div>
  );
}
