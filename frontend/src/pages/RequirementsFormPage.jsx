import React from 'react';
import { PLOT_OPTIONS, MARLA_SIZES, getPlotWithDimensions } from '../constants/plotOptions';
import { AlertTriangle, ArrowRight, RotateCcw } from 'lucide-react';
import houseBg from '../assets/house.jpg';

export default function RequirementsFormPage({
  config,
  onChangeConfig,
  onGenerate,
  isGenerating = false,
  apiError = ''
}) {
  const basePlot = PLOT_OPTIONS.find((p) => p.id === config.selectedPlotId) || PLOT_OPTIONS[1];
  const computedPlot = getPlotWithDimensions(basePlot, config.marlaSqFt);
  const prefs = config.preferences || {};

  const handleSelectPlot = (newPlotId) => {
    const target = PLOT_OPTIONS.find((p) => p.id === newPlotId);
    if (!target) return;
    let nextRooms = config.roomsOnGround;
    if (target.marla === 3 && nextRooms > 2) nextRooms = 2;
    else if ((target.marla === 5 || target.marla === 7) && nextRooms > 3) nextRooms = 3;

    onChangeConfig({
      ...config,
      selectedPlotId: newPlotId,
      roomsOnGround: nextRooms
    });
  };

  const setPref = (key, val) => {
    onChangeConfig({
      ...config,
      preferences: { ...prefs, [key]: val }
    });
  };

  const hasGardenConflict =
    basePlot.marla === 10 && config.wantsGarden && config.roomsOnGround >= 4;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (hasGardenConflict) return;
    onGenerate();
  };

  const handleReset = () => {
    onChangeConfig({
      selectedPlotId: '5-marla',
      marlaSqFt: 272,
      roomsOnGround: 2,
      wantsGallery: true,
      wantsGarden: true,
      preferences: {
        parking: 'car_porch',
        kitchenType: 'open',
        drawingStyle: 'separate'
      }
    });
  };

  return (
    <div className="relative min-h-[calc(100vh-115px)] py-8 sm:py-10 px-4 flex items-center justify-center">
      {/* Same House Background Image in Page Layout */}
      <div className="fixed inset-0 z-0 pointer-events-none">
        <img
          src={houseBg}
          alt="House Architecture"
          className="w-full h-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-slate-900/50 dark:bg-[#0b0f19]/75 backdrop-blur-[2px]" />
      </div>

      {/* Standing Rectangular Form Container with Clear Separate Boundary */}
      <form
        onSubmit={handleSubmit}
        className="anim-from-bottom relative z-10 w-full max-w-[460px] bg-white dark:bg-[#1e1e1b] border border-stone-300 dark:border-[#34342e] rounded-xl shadow-2xl overflow-hidden transition-colors"
      >
        {/* Classic Form Header */}
        <div className="px-6 py-4 bg-stone-50 dark:bg-[#252521] border-b border-stone-200 dark:border-[#34342e]">
          <div className="flex items-center justify-between">
            <h1 className="anim-from-left font-display font-bold text-lg sm:text-xl text-stone-900 dark:text-[#f2f1ec]">
              House Plan Requirements
            </h1>
            <span className="anim-from-right text-[11px] font-medium px-2 py-0.5 rounded bg-stone-200 dark:bg-[#34342e] text-stone-700 dark:text-[#d8d6ce]">
              PDA
            </span>
          </div>
          <p className="anim-from-left anim-delay-1 text-xs text-stone-500 dark:text-[#a6a49a] mt-0.5">
            Select your plot details to load your 2D &amp; 3D Naksha.
          </p>
        </div>

        {/* Form Body */}
        <div className="p-5 sm:p-6 space-y-4">
          {/* 1. Select Marlas */}
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold uppercase tracking-wide text-slate-700 dark:text-slate-300">
              1. Plot Size (Marlas)
            </label>
            <div className="grid grid-cols-4 gap-2">
              {PLOT_OPTIONS.map((plot) => {
                const active = config.selectedPlotId === plot.id;
                return (
                  <button
                    key={plot.id}
                    type="button"
                    onClick={() => handleSelectPlot(plot.id)}
                    className={`py-2 px-2 rounded-lg border text-center text-xs font-semibold transition-colors ${
                      active
                        ? 'bg-slate-900 text-white border-slate-900 dark:bg-[#c8a96e] dark:text-[#181816] dark:border-[#c8a96e]'
                        : 'bg-white dark:bg-[#262622] text-slate-700 dark:text-slate-200 border-slate-300 dark:border-[#34342e] hover:border-slate-400 dark:hover:border-slate-500'
                    }`}
                  >
                    {plot.title}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 2. Marla Size (Sq. Ft per Marla) */}
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold uppercase tracking-wide text-slate-700 dark:text-slate-300">
              2. Marla Standard (Sq. Ft / Marla)
            </label>
            <div className="grid grid-cols-2 gap-2">
              {MARLA_SIZES.map((size) => {
                const active = config.marlaSqFt === size.value;
                return (
                  <button
                    key={size.value}
                    type="button"
                    onClick={() => onChangeConfig({ ...config, marlaSqFt: size.value })}
                    className={`py-2 px-3 rounded-lg border text-left transition-colors flex items-center justify-between ${
                      active
                        ? 'bg-slate-900 text-white border-slate-900 dark:bg-[#c8a96e] dark:text-[#181816] dark:border-[#c8a96e]'
                        : 'bg-white dark:bg-[#262622] text-slate-700 dark:text-slate-200 border-slate-300 dark:border-[#34342e] hover:border-slate-400 dark:hover:border-slate-500'
                    }`}
                  >
                    <span className="text-xs font-bold">{size.label}</span>
                    <span
                      className={`text-[10px] font-medium px-1.5 py-0.5 rounded ${
                        active
                          ? 'bg-white/20 text-white dark:bg-[#161614]/20 dark:text-[#181816]'
                          : 'bg-slate-100 dark:bg-slate-700 text-slate-500 dark:text-slate-300'
                      }`}
                    >
                      {size.tag}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-[#262622] border border-slate-200 dark:border-[#34342e] flex items-center justify-between text-xs">
              <span className="text-slate-500 dark:text-slate-400">Plot Dimensions:</span>
              <span className="font-mono font-semibold text-slate-900 dark:text-slate-100">
                {computedPlot.dimensions} ({computedPlot.area})
              </span>
            </div>
          </div>

          {/* 3. Ground Floor Bedrooms */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="block text-xs font-semibold uppercase tracking-wide text-slate-700 dark:text-slate-300">
                3. Ground Floor Bedrooms
              </label>
              {basePlot.marla === 3 && (
                <span className="text-[11px] text-[#8c6e38] dark:text-[#c8a96e] font-medium">
                  Max 2 on 3 Marla
                </span>
              )}
            </div>
            <div
              className={`grid gap-2 ${
                basePlot.allowedRooms.length === 2
                  ? 'grid-cols-2'
                  : basePlot.allowedRooms.length === 3
                  ? 'grid-cols-3'
                  : 'grid-cols-4'
              }`}
            >
              {basePlot.allowedRooms.map((count) => {
                const active = config.roomsOnGround === count;
                return (
                  <button
                    key={count}
                    type="button"
                    onClick={() => onChangeConfig({ ...config, roomsOnGround: count })}
                    className={`py-2 px-2 rounded-lg border text-xs font-semibold transition-colors ${
                      active
                        ? 'bg-slate-900 text-white border-slate-900 dark:bg-[#c8a96e] dark:text-[#181816] dark:border-[#c8a96e]'
                        : 'bg-white dark:bg-[#262622] text-slate-700 dark:text-slate-200 border-slate-300 dark:border-[#34342e] hover:border-slate-400 dark:hover:border-slate-500'
                    }`}
                  >
                    {count} {count === 1 ? 'Room' : 'Rooms'}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 4. Air Ventilation Gallery */}
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold uppercase tracking-wide text-slate-700 dark:text-slate-300">
              4. Ventilation Gallery
            </label>
            <div className="grid grid-cols-2 gap-2">
              {[
                { val: true, label: 'Yes (Open Gallery)' },
                { val: false, label: 'No (Full Cover)' }
              ].map((opt) => {
                const active = config.wantsGallery === opt.val;
                return (
                  <button
                    key={String(opt.val)}
                    type="button"
                    onClick={() => onChangeConfig({ ...config, wantsGallery: opt.val })}
                    className={`py-2 px-3 rounded-lg border text-xs font-semibold transition-colors ${
                      active
                        ? 'bg-slate-900 text-white border-slate-900 dark:bg-[#c8a96e] dark:text-[#181816] dark:border-[#c8a96e]'
                        : 'bg-white dark:bg-[#262622] text-slate-700 dark:text-slate-200 border-slate-300 dark:border-[#34342e] hover:border-slate-400 dark:hover:border-slate-500'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 5. Car Porch / Parking */}
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold uppercase tracking-wide text-slate-700 dark:text-slate-300">
              5. Parking / Car Porch
            </label>
            <div className="grid grid-cols-2 gap-2">
              {[
                { val: 'car_porch', label: basePlot.marla === 10 ? '2-Car Porch' : 'Car Porch' },
                { val: 'bike_only', label: 'Bike Bay (More Space)' }
              ].map((opt) => {
                const active = (prefs.parking || 'car_porch') === opt.val;
                return (
                  <button
                    key={opt.val}
                    type="button"
                    onClick={() => setPref('parking', opt.val)}
                    className={`py-2 px-3 rounded-lg border text-xs font-semibold transition-colors ${
                      active
                        ? 'bg-slate-900 text-white border-slate-900 dark:bg-[#c8a96e] dark:text-[#181816] dark:border-[#c8a96e]'
                        : 'bg-white dark:bg-[#262622] text-slate-700 dark:text-slate-200 border-slate-300 dark:border-[#34342e] hover:border-slate-400 dark:hover:border-slate-500'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 6. Kitchen & Drawing Room Style (2 compact dropdowns side-by-side) */}
          <div className="grid grid-cols-2 gap-2.5">
            <div className="space-y-1">
              <label className="block text-xs font-semibold uppercase tracking-wide text-slate-700 dark:text-slate-300">
                6. Kitchen
              </label>
              <select
                value={prefs.kitchenType || 'open'}
                onChange={(e) => setPref('kitchenType', e.target.value)}
                className="w-full py-2 px-2.5 rounded-lg border border-slate-300 dark:border-[#34342e] bg-white dark:bg-[#262622] text-xs font-semibold text-slate-800 dark:text-slate-100 focus:outline-none focus:border-slate-900 dark:focus:border-[#c8a96e]"
              >
                <option value="open">Open Kitchen</option>
                <option value="closed">Closed Kitchen</option>
              </select>
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-semibold uppercase tracking-wide text-slate-700 dark:text-slate-300">
                7. Drawing Room
              </label>
              <select
                value={prefs.drawingStyle || 'separate'}
                onChange={(e) => setPref('drawingStyle', e.target.value)}
                className="w-full py-2 px-2.5 rounded-lg border border-slate-300 dark:border-[#34342e] bg-white dark:bg-[#262622] text-xs font-semibold text-slate-800 dark:text-slate-100 focus:outline-none focus:border-slate-900 dark:focus:border-[#c8a96e]"
              >
                <option value="separate">Separate Room</option>
                <option value="open_lounge">Open with Lounge</option>
              </select>
            </div>
          </div>

          {/* 8. Front Garden (10 Marla Only) */}
          {basePlot.marla === 10 && (
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold uppercase tracking-wide text-slate-700 dark:text-slate-300">
                8. Front Garden (10 Marla)
              </label>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { val: true, label: 'Yes, Include Garden' },
                  { val: false, label: 'No Garden' }
                ].map((opt) => {
                  const active = config.wantsGarden === opt.val;
                  return (
                    <button
                      key={String(opt.val)}
                      type="button"
                      onClick={() => onChangeConfig({ ...config, wantsGarden: opt.val })}
                      className={`py-2 px-3 rounded-lg border text-xs font-semibold transition-colors ${
                        active
                          ? 'bg-slate-900 text-white border-slate-900 dark:bg-[#c8a96e] dark:text-[#181816] dark:border-[#c8a96e]'
                          : 'bg-white dark:bg-[#262622] text-slate-700 dark:text-slate-200 border-slate-300 dark:border-[#34342e] hover:border-slate-400 dark:hover:border-slate-500'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>

              {hasGardenConflict && (
                <div className="p-3 rounded-lg bg-[#f9f5ec] dark:bg-[#2a251b] border border-[#d6be8c] dark:border-[#c8a96e]/50 text-xs text-[#7c6131] dark:text-[#e6d5b3] flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold">Please select less than 4 rooms with a front garden.</p>
                    <div className="mt-2 flex gap-2">
                      <button
                        type="button"
                        onClick={() => onChangeConfig({ ...config, roomsOnGround: 3 })}
                        className="px-2.5 py-1 rounded bg-[#9a7b42] text-white font-semibold"
                      >
                        Use 3 Rooms
                      </button>
                      <button
                        type="button"
                        onClick={() => onChangeConfig({ ...config, wantsGarden: false })}
                        className="px-2.5 py-1 rounded bg-white dark:bg-[#262622] border border-slate-300 dark:border-[#3e3e37] font-semibold"
                      >
                        Remove Garden
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Backend Error Banner */}
        {apiError && (
          <div className="mx-5 mt-4 p-3 rounded-lg bg-red-50 dark:bg-red-950/60 border border-red-300 dark:border-red-700 text-xs text-red-800 dark:text-red-200 flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{apiError}</span>
          </div>
        )}

        {/* Form Footer */}
        <div className="px-6 py-4 bg-slate-50 dark:bg-[#242420] border-t border-slate-200 dark:border-[#34342e] flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={handleReset}
            disabled={isGenerating}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-[#30302a] transition-colors disabled:opacity-50"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset</span>
          </button>

          <button
            type="submit"
            disabled={hasGardenConflict || isGenerating}
            className={`flex-1 py-2.5 px-5 rounded-lg font-display font-bold text-sm flex items-center justify-center gap-2 transition-colors ${
              hasGardenConflict || isGenerating
                ? 'bg-slate-300 dark:bg-slate-700 text-slate-500 cursor-not-allowed'
                : 'bg-slate-900 hover:bg-slate-800 dark:bg-[#c8a96e] dark:hover:bg-[#d4b87e] text-white dark:text-[#181816] shadow-sm'
            }`}
          >
            <span>{isGenerating ? 'Saving & Generating...' : 'Generate Naksha'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </form>
    </div>
  );
}
