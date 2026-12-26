import React, { useMemo, useState, useEffect } from 'react';
import { Sliders, Layers, Box, AlertTriangle, RotateCcw } from 'lucide-react';
import { PLOT_OPTIONS, MARLA_SIZES, getPlotWithDimensions } from '../constants/plotOptions';
import { generateNakshaLayout } from '../utils/nakshaGenerator';
import Naksha2DViewer from '../components/naksha/Naksha2DViewer';
import Naksha3DViewer from '../components/naksha/Naksha3DViewer';
import AIHelperSidebar from '../components/naksha/AIHelperSidebar';

export default function NakshaWorkspacePage({
  config,
  onChangeConfig,
  theme
}) {
  const [viewMode, setViewMode] = useState('2d'); // '2d' | '3d'
  const [isNight, setIsNight] = useState(theme === 'dark');

  // Sync 3D lighting mode automatically whenever user toggles Light / Dark theme at the top
  useEffect(() => {
    setIsNight(theme === 'dark');
  }, [theme]);

  const basePlot = PLOT_OPTIONS.find((p) => p.id === config.selectedPlotId) || PLOT_OPTIONS[1];
  const computedPlot = getPlotWithDimensions(basePlot, config.marlaSqFt);
  const prefs = config.preferences || {};

  const hasGardenConflict =
    basePlot.marla === 10 && config.wantsGarden && config.roomsOnGround >= 4;

  const layout = useMemo(() => {
    return generateNakshaLayout({
      plot: computedPlot,
      roomsOnGround: config.roomsOnGround,
      wantsGallery: config.wantsGallery,
      wantsGarden: basePlot.marla === 10 ? config.wantsGarden : false,
      preferences: config.preferences
    });
  }, [computedPlot, config.roomsOnGround, config.wantsGallery, config.wantsGarden, basePlot.marla, config.preferences]);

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

  return (
    <div className="min-h-[calc(100vh-115px)] bg-slate-100 dark:bg-[#0b0f19] py-5 px-4 sm:px-6 transition-colors">
      <div className="max-w-[1480px] mx-auto flex flex-col lg:flex-row gap-5 items-start">
        
        {/* LEFT SIDEBAR: EDIT OPTIONS */}
        <aside className="no-print w-full lg:w-72 shrink-0 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-sm overflow-hidden lg:sticky lg:top-20">
          <div className="px-4 py-3.5 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Sliders className="w-4 h-4 text-slate-700 dark:text-amber-400" />
              <h2 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-white">
                Edit Plan Options
              </h2>
            </div>
            <button
              type="button"
              onClick={() =>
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
                })
              }
              title="Reset to defaults"
              className="text-[11px] font-semibold text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white flex items-center gap-1"
            >
              <RotateCcw className="w-3 h-3" />
              Reset
            </button>
          </div>

          <div className="p-4 space-y-3.5 text-xs">
            {/* Plot Size */}
            <div className="space-y-1.5">
              <label className="block font-semibold text-slate-700 dark:text-slate-300">
                Plot Size (Marlas)
              </label>
              <div className="grid grid-cols-2 gap-1.5">
                {PLOT_OPTIONS.map((p) => {
                  const active = config.selectedPlotId === p.id;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => handleSelectPlot(p.id)}
                      className={`py-2 px-2.5 rounded-lg border font-semibold transition-colors ${
                        active
                          ? 'bg-slate-900 text-white border-slate-900 dark:bg-amber-500 dark:text-slate-950 dark:border-amber-500'
                          : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:border-slate-400'
                      }`}
                    >
                      {p.title}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Marla Sq.Ft */}
            <div className="space-y-1.5">
              <label className="block font-semibold text-slate-700 dark:text-slate-300">
                Marla Standard (Sq.Ft)
              </label>
              <div className="grid grid-cols-2 gap-1.5">
                {MARLA_SIZES.map((s) => {
                  const active = config.marlaSqFt === s.value;
                  return (
                    <button
                      key={s.value}
                      type="button"
                      onClick={() => onChangeConfig({ ...config, marlaSqFt: s.value })}
                      className={`py-1.5 px-2.5 rounded-lg border font-semibold transition-colors ${
                        active
                          ? 'bg-slate-900 text-white border-slate-900 dark:bg-amber-500 dark:text-slate-950 dark:border-amber-500'
                          : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:border-slate-400'
                      }`}
                    >
                      {s.label}
                    </button>
                  );
                })}
              </div>
              <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400 pt-0.5">
                {computedPlot.dimensions} • {computedPlot.area}
              </div>
            </div>

            {/* Ground Bedrooms */}
            <div className="space-y-1.5">
              <label className="block font-semibold text-slate-700 dark:text-slate-300">
                Ground Floor Bedrooms
              </label>
              <div className="grid grid-cols-4 gap-1.5">
                {basePlot.allowedRooms.map((cnt) => {
                  const active = config.roomsOnGround === cnt;
                  return (
                    <button
                      key={cnt}
                      type="button"
                      onClick={() => onChangeConfig({ ...config, roomsOnGround: cnt })}
                      className={`py-2 rounded-lg border font-semibold transition-colors ${
                        active
                          ? 'bg-slate-900 text-white border-slate-900 dark:bg-amber-500 dark:text-slate-950 dark:border-amber-500'
                          : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:border-slate-400'
                      }`}
                    >
                      {cnt}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Gallery */}
            <div className="space-y-1.5">
              <label className="block font-semibold text-slate-700 dark:text-slate-300">
                Ventilation Gallery
              </label>
              <div className="grid grid-cols-2 gap-1.5">
                {[
                  { val: true, label: 'Yes' },
                  { val: false, label: 'No' }
                ].map((opt) => (
                  <button
                    key={String(opt.val)}
                    type="button"
                    onClick={() => onChangeConfig({ ...config, wantsGallery: opt.val })}
                    className={`py-1.5 rounded-lg border font-semibold transition-colors ${
                      config.wantsGallery === opt.val
                        ? 'bg-slate-900 text-white border-slate-900 dark:bg-amber-500 dark:text-slate-950 dark:border-amber-500'
                        : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:border-slate-400'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Parking */}
            <div className="space-y-1.5">
              <label className="block font-semibold text-slate-700 dark:text-slate-300">
                Parking / Porch
              </label>
              <div className="grid grid-cols-2 gap-1.5">
                {[
                  { val: 'car_porch', label: 'Car Porch' },
                  { val: 'bike_only', label: 'Bike Bay' }
                ].map((opt) => (
                  <button
                    key={opt.val}
                    type="button"
                    onClick={() => setPref('parking', opt.val)}
                    className={`py-1.5 rounded-lg border font-semibold transition-colors ${
                      (prefs.parking || 'car_porch') === opt.val
                        ? 'bg-slate-900 text-white border-slate-900 dark:bg-amber-500 dark:text-slate-950 dark:border-amber-500'
                        : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:border-slate-400'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Kitchen & Drawing Room */}
            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-1">
                <label className="block font-semibold text-slate-700 dark:text-slate-300">
                  Kitchen
                </label>
                <select
                  value={prefs.kitchenType || 'open'}
                  onChange={(e) => setPref('kitchenType', e.target.value)}
                  className="w-full py-1.5 px-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-semibold text-slate-800 dark:text-slate-100"
                >
                  <option value="open">Open</option>
                  <option value="closed">Closed</option>
                </select>
              </div>
              <div className="space-y-1">
                <label className="block font-semibold text-slate-700 dark:text-slate-300">
                  Drawing
                </label>
                <select
                  value={prefs.drawingStyle || 'separate'}
                  onChange={(e) => setPref('drawingStyle', e.target.value)}
                  className="w-full py-1.5 px-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-semibold text-slate-800 dark:text-slate-100"
                >
                  <option value="separate">Separate</option>
                  <option value="open_lounge">Open</option>
                </select>
              </div>
            </div>

            {/* 10 Marla Garden */}
            {basePlot.marla === 10 && (
              <div className="space-y-1.5">
                <label className="block font-semibold text-slate-700 dark:text-slate-300">
                  Front Garden (10 Marla)
                </label>
                <div className="grid grid-cols-2 gap-1.5">
                  {[
                    { val: true, label: 'Yes' },
                    { val: false, label: 'No' }
                  ].map((opt) => (
                    <button
                      key={String(opt.val)}
                      type="button"
                      onClick={() => onChangeConfig({ ...config, wantsGarden: opt.val })}
                      className={`py-1.5 rounded-lg border font-semibold transition-colors ${
                        config.wantsGarden === opt.val
                          ? 'bg-slate-900 text-white border-slate-900 dark:bg-amber-500 dark:text-slate-950 dark:border-amber-500'
                          : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:border-slate-400'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
                {hasGardenConflict && (
                  <div className="p-2.5 rounded-lg bg-amber-50 dark:bg-amber-950/50 border border-amber-300 dark:border-amber-700 text-[11px] text-amber-800 dark:text-amber-200 flex items-start gap-1.5">
                    <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                    <span>Select &lt; 4 rooms when Front Garden is active.</span>
                  </div>
                )}
              </div>
            )}
          </div>
        </aside>

        {/* CENTER MAIN AREA: 2D & 3D NAKSHAS */}
        <section className="flex-1 min-w-0 space-y-4">
          {/* View Mode Switcher */}
          <div className="no-print flex flex-wrap items-center justify-between gap-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-2 shadow-sm">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setViewMode('2d')}
                className={`px-4 py-2 rounded-lg text-xs font-bold flex items-center gap-2 transition-colors ${
                  viewMode === '2d'
                    ? 'bg-slate-900 text-white dark:bg-amber-500 dark:text-slate-950'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                <Layers className="w-4 h-4" />
                <span>2D Architectural Naksha</span>
              </button>

              <button
                type="button"
                onClick={() => setViewMode('3d')}
                className={`px-4 py-2 rounded-lg text-xs font-bold flex items-center gap-2 transition-colors ${
                  viewMode === '3d'
                    ? 'bg-slate-900 text-white dark:bg-amber-500 dark:text-slate-950'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                <Box className="w-4 h-4" />
                <span>3D Interactive Model</span>
              </button>
            </div>

            <div className="px-3 text-xs text-slate-500 dark:text-slate-400 font-mono hidden sm:block">
              {computedPlot.title} ({computedPlot.marlaSqFt} sq.ft/marla) • {computedPlot.dimensions}
            </div>
          </div>

          {viewMode === '2d' ? (
            <Naksha2DViewer
              layout={layout}
              plot={computedPlot}
              roomsOnGround={config.roomsOnGround}
              wantsGallery={config.wantsGallery}
              wantsGarden={config.wantsGarden}
              theme={theme}
              onSwitchTo3D={() => setViewMode('3d')}
            />
          ) : (
            <Naksha3DViewer
              layout={layout}
              plot={computedPlot}
              isNight={isNight}
              onToggleNight={() => setIsNight(!isNight)}
              onBackTo2D={() => setViewMode('2d')}
            />
          )}
        </section>

        {/* RIGHT SIDEBAR: AI HELPER */}
        <AIHelperSidebar
          config={config}
          onChangeConfig={onChangeConfig}
          viewMode={viewMode}
          onChangeViewMode={setViewMode}
          isNight={isNight}
          onChangeNight={setIsNight}
        />
      </div>
    </div>
  );
}
