import React from 'react';
import { Check, X } from 'lucide-react';

export default function ToggleSwitch({
  label,
  description,
  checked,
  onChange,
  yesLabel = 'Yes, Include',
  noLabel = 'No, Exclude'
}) {
  return (
    <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
      <div className="space-y-1">
        <span className="text-sm font-semibold text-slate-200">
          {label}
        </span>
        {description && (
          <p className="text-xs text-slate-400 max-w-xl leading-relaxed">
            {description}
          </p>
        )}
      </div>

      <div className="flex items-center gap-3 shrink-0">
        <button
          type="button"
          onClick={() => onChange(!checked)}
          className={`relative inline-flex h-8 w-16 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-amber-500/50 ${
            checked ? 'bg-amber-500' : 'bg-slate-700'
          }`}
          role="switch"
          aria-checked={checked}
        >
          <span
            className={`pointer-events-none flex h-7 w-7 items-center justify-center rounded-full bg-slate-950 text-white shadow-lg ring-0 transition duration-200 ease-in-out ${
              checked ? 'translate-x-8 text-amber-400' : 'translate-x-0 text-slate-400'
            }`}
          >
            {checked ? (
              <Check className="w-3.5 h-3.5 stroke-[3]" />
            ) : (
              <X className="w-3.5 h-3.5 stroke-[3]" />
            )}
          </span>
        </button>

        <span className={`text-xs font-semibold px-2.5 py-1 rounded-md border ${
          checked 
            ? 'bg-amber-500/15 text-amber-300 border-amber-500/30' 
            : 'bg-slate-800 text-slate-400 border-slate-700'
        }`}>
          {checked ? yesLabel : noLabel}
        </span>
      </div>
    </div>
  );
}
