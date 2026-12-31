import React from 'react';
import CustomSelect from '../common/CustomSelect';
import { Car, Utensils, Layers } from 'lucide-react';

export default function MarlaSpecificOptions({
  selectedPlot,
  customPreferences,
  onPreferenceChange,
  stepNumber
}) {
  const { specificQuestions, title } = selectedPlot;

  if (!specificQuestions || specificQuestions.length === 0) {
    return null;
  }

  const getIcon = (id) => {
    if (id.includes('parking') || id.includes('porch') || id.includes('garage') || id.includes('driveway')) return Car;
    if (id.includes('kitchen')) return Utensils;
    return Layers;
  };

  return (
    <div className="space-y-3 pt-2 border-t border-white/15">
      <label className="text-sm sm:text-base font-display font-bold text-white flex items-center gap-2">
        <span className="w-6 h-6 rounded-full bg-gradient-to-r from-violet-400 to-purple-500 text-slate-950 flex items-center justify-center text-xs font-black">
          {stepNumber}
        </span>
        <span>{title} Details (Peshawar PDA)</span>
      </label>

      <div className={`grid grid-cols-1 gap-3 ${
        specificQuestions.length === 2 ? 'sm:grid-cols-2' : 'sm:grid-cols-3'
      }`}>
        {specificQuestions.map((q) => {
          const currentValue = customPreferences[q.id] || q.default;
          return (
            <div
              key={q.id}
              className="p-3.5 rounded-2xl bg-slate-900/55 border border-white/15"
            >
              <CustomSelect
                label={q.label}
                options={q.options}
                value={currentValue}
                onChange={(val) => onPreferenceChange(q.id, val)}
                icon={getIcon(q.id)}
              />
            </div>
          );
        })}
      </div>
    </div>
  );
}
