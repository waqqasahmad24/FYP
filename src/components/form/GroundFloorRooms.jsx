import React from 'react';
import { BedDouble, AlertCircle, Check } from 'lucide-react';

export default function GroundFloorRooms({
  selectedPlot,
  selectedRooms,
  onSelectRooms,
  wantsGarden = false
}) {
  const allowedRooms = selectedPlot.allowedRooms;
  const is3Marla = selectedPlot.marla === 3;
  const is10Marla = selectedPlot.marla === 10;

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label className="text-sm sm:text-base font-display font-bold text-white flex items-center gap-2">
          <span className="w-6 h-6 rounded-full bg-gradient-to-r from-emerald-400 to-teal-500 text-slate-950 flex items-center justify-center text-xs font-black">
            2
          </span>
          <span>Rooms on Ground Floor</span>
        </label>

        {is3Marla && (
          <span className="text-xs font-medium text-amber-300 bg-amber-500/15 px-2.5 py-1 rounded-full border border-amber-400/30 flex items-center gap-1.5">
            <AlertCircle className="w-3.5 h-3.5" />
            3 Marla: Max 2 rooms (3 rooms is impossible)
          </span>
        )}
      </div>

      <div className={`grid gap-3 ${
        allowedRooms.length === 2 ? 'grid-cols-2' :
        allowedRooms.length === 3 ? 'grid-cols-3' :
        'grid-cols-2 sm:grid-cols-4'
      }`}>
        {allowedRooms.map((count) => {
          const isSelected = selectedRooms === count;
          const isConflict = is10Marla && wantsGarden && count === 4;

          return (
            <button
              key={count}
              type="button"
              onClick={() => onSelectRooms(count)}
              className={`p-3.5 rounded-2xl border text-left transition-all flex items-center justify-between ${
                isSelected
                  ? 'bg-gradient-to-r from-emerald-500/25 to-teal-500/20 border-emerald-400 ring-1 ring-emerald-400/40 shadow-md'
                  : 'bg-slate-900/55 hover:bg-slate-900/80 border-white/15 hover:border-white/30'
              } ${isConflict ? 'border-amber-400/70' : ''}`}
            >
              <div className="flex items-center gap-2.5">
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                  isSelected ? 'bg-emerald-400 text-slate-950' : 'bg-white/10 text-emerald-300'
                }`}>
                  <BedDouble className="w-4 h-4" />
                </div>
                <span className="font-display font-bold text-sm sm:text-base text-white">
                  {count} {count === 1 ? 'Room' : 'Rooms'}
                </span>
              </div>

              {isSelected && (
                <Check className="w-4 h-4 text-emerald-400 stroke-[3]" />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
