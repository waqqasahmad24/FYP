import React from 'react';
import { X, Check } from 'lucide-react';

export default function RequirementsReviewModal({
  isOpen,
  onClose,
  data,
  onConfirmPlan
}) {
  if (!isOpen) return null;

  const { plot, rooms, wantsGallery, wantsGarden, preferences } = data;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-150">
      <div className="relative w-full max-w-lg rounded-2xl bg-slate-900 border border-slate-700 shadow-xl p-6 space-y-5">
        
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <h3 className="text-lg font-display font-bold text-white">
            Requirements Summary
          </h3>
          <button
            onClick={onClose}
            className="w-7 h-7 rounded-lg bg-slate-800 text-slate-400 hover:text-white flex items-center justify-center transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Clean Summary List */}
        <div className="space-y-2.5 text-xs">
          <div className="flex justify-between py-1.5 border-b border-slate-800">
            <span className="text-slate-400">Plot Size:</span>
            <span className="font-semibold text-white">{plot.title} ({plot.dimensions})</span>
          </div>

          <div className="flex justify-between py-1.5 border-b border-slate-800">
            <span className="text-slate-400">Ground Floor Rooms:</span>
            <span className="font-semibold text-amber-400">{rooms} Rooms</span>
          </div>

          <div className="flex justify-between py-1.5 border-b border-slate-800">
            <span className="text-slate-400">Ventilation Gallery:</span>
            <span className="font-semibold text-white">{wantsGallery ? 'Yes' : 'No'}</span>
          </div>

          {plot.marla === 10 && (
            <div className="flex justify-between py-1.5 border-b border-slate-800">
              <span className="text-slate-400">Garden:</span>
              <span className="font-semibold text-white">{wantsGarden ? 'Yes' : 'No'}</span>
            </div>
          )}

          {plot.specificQuestions.map((q) => {
            const val = preferences[q.id] || q.default;
            const opt = q.options.find(o => o.value === val);
            return (
              <div key={q.id} className="flex justify-between py-1.5 border-b border-slate-800">
                <span className="text-slate-400">{q.label}:</span>
                <span className="font-semibold text-white">{opt ? opt.label : val}</span>
              </div>
            );
          })}
        </div>

        {/* Actions */}
        <div className="pt-2 flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-lg text-xs font-semibold text-slate-400 hover:text-white bg-slate-800 transition-colors"
          >
            Edit
          </button>

          <button
            type="button"
            onClick={onConfirmPlan}
            className="px-5 py-2 rounded-lg text-xs font-bold bg-amber-400 hover:bg-amber-300 text-slate-950 transition-colors"
          >
            Confirm
          </button>
        </div>

      </div>
    </div>
  );
}
