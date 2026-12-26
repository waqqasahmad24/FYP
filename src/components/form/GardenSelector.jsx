import React from 'react';
import { Trees, X, Check, AlertTriangle } from 'lucide-react';

export default function GardenSelector({
  wantsGarden,
  onChangeGarden,
  roomsOnGround,
  onChangeRooms
}) {
  // Strict rule: if user selects Yes for garden on 10 Marla with 4 rooms, display warning
  const hasConflict = wantsGarden && roomsOnGround >= 4;

  return (
    <div className="space-y-3">
      <label className="text-sm sm:text-base font-display font-bold text-white flex items-center gap-2">
        <span className="w-6 h-6 rounded-full bg-gradient-to-r from-lime-400 to-emerald-500 text-slate-950 flex items-center justify-center text-xs font-black">
          4
        </span>
        <span>Do you want a garden? (10 Marla)</span>
      </label>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <button
          type="button"
          onClick={() => onChangeGarden(true)}
          className={`p-3.5 rounded-2xl border text-left transition-all flex items-center justify-between ${
            wantsGarden
              ? 'bg-gradient-to-r from-lime-500/25 to-emerald-500/20 border-lime-400 ring-1 ring-lime-400/40 shadow-md'
              : 'bg-slate-900/55 hover:bg-slate-900/80 border-white/15 hover:border-white/30'
          }`}
        >
          <div className="flex items-center gap-2.5">
            <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${
              wantsGarden ? 'bg-lime-400 text-slate-950' : 'bg-white/10 text-lime-300'
            }`}>
              <Trees className="w-4 h-4" />
            </div>
            <div>
              <div className="font-display font-bold text-sm text-white">Yes, I Want a Garden</div>
              <div className="text-[11px] text-slate-300">10 ft PDA front lawn with plants</div>
            </div>
          </div>
          {wantsGarden && <Check className="w-4 h-4 text-lime-400 stroke-[3]" />}
        </button>

        <button
          type="button"
          onClick={() => onChangeGarden(false)}
          className={`p-3.5 rounded-2xl border text-left transition-all flex items-center justify-between ${
            !wantsGarden
              ? 'bg-gradient-to-r from-amber-500/25 to-orange-500/20 border-amber-400 ring-1 ring-amber-400/40 shadow-md'
              : 'bg-slate-900/55 hover:bg-slate-900/80 border-white/15 hover:border-white/30'
          }`}
        >
          <div className="flex items-center gap-2.5">
            <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${
              !wantsGarden ? 'bg-amber-400 text-slate-950' : 'bg-white/10 text-slate-300'
            }`}>
              <X className="w-4 h-4" />
            </div>
            <div>
              <div className="font-display font-bold text-sm text-white">No Garden</div>
              <div className="text-[11px] text-slate-300">Use space for 4 ground rooms & porch</div>
            </div>
          </div>
          {!wantsGarden && <Check className="w-4 h-4 text-amber-400 stroke-[3]" />}
        </button>
      </div>

      {/* Exact User-Requested Message */}
      {hasConflict && (
        <div className="p-4 rounded-2xl bg-amber-500/20 border-2 border-amber-400 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <AlertTriangle className="w-5 h-5 text-amber-300 shrink-0" />
            <span className="text-sm font-bold text-amber-200">
              Please select less than 4 rooms on ground floor.
            </span>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onChangeRooms(3)}
              className="px-3.5 py-1.5 rounded-xl text-xs font-bold bg-amber-400 hover:bg-amber-300 text-slate-950 transition-colors"
            >
              Select 3 Rooms
            </button>
            <button
              type="button"
              onClick={() => onChangeGarden(false)}
              className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-slate-900/80 hover:bg-slate-800 text-slate-200 border border-white/15"
            >
              No Garden
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
