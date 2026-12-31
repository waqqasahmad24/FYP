import React, { useMemo, useState, useEffect } from 'react';
import {
  Sliders,
  Layers,
  Box,
  AlertTriangle,
  RotateCcw,
  RefreshCw,
  Database,
  Sparkles,
  X
} from 'lucide-react';
import { PLOT_OPTIONS, MARLA_SIZES, getPlotWithDimensions } from '../constants/plotOptions';
import { backendPlanToViewerLayout } from '../utils/floorPlanAdapter';
import Naksha2DViewer from '../components/naksha/Naksha2DViewer';
import Naksha3DViewer from '../components/naksha/Naksha3DViewer';
import AIHelperSidebar from '../components/naksha/AIHelperSidebar';

export default function NakshaWorkspacePage({
  config,
  onChangeConfig,
  theme,
  projectId,
  plans = [],
  activePlanId,
  onSelectPlanId,
  onRegenerate,
  onUpdateActivePlan,
  isGenerating = false,
  apiError = ''
}) {
  const [viewMode, setViewMode] = useState('2d'); // '2d' | '3d'
  const [isNight, setIsNight] = useState(theme === 'dark');

  // Calm, uncluttered workspace by default: panels open on demand
  const [showEditPanel, setShowEditPanel] = useState(false);
  const [showAiPanel, setShowAiPanel] = useState(false);

  useEffect(() => {
    setIsNight(theme === 'dark');
  }, [theme]);

  const basePlot = PLOT_OPTIONS.find((p) => p.id === config.selectedPlotId) || PLOT_OPTIONS[1];
  const computedPlot = getPlotWithDimensions(basePlot, config.marlaSqFt);
  const prefs = config.preferences || {};

  const hasGardenConflict =
    basePlot.marla === 10 && config.wantsGarden && config.roomsOnGround >= 4;

  const activePlan = useMemo(
    () => plans.find((p) => p.id === activePlanId) || plans[0] || null,
    [plans, activePlanId]
  );

  const layout = useMemo(() => {
    if (!activePlan?.floorPlanData) return null;
    return backendPlanToViewerLayout(activePlan.floorPlanData);
  }, [activePlan]);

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

  const isJsonFallback = apiError.toLowerCase().includes('nakshas.json');

  return (
    <div className="min-h-[calc(100vh-115px)] bg-[#f6f5f1] dark:bg-[#141413] py-6 px-4 sm:px-6 transition-colors">
      <div className="max-w-7xl mx-auto space-y-5">
        {/* Clean Page Intro Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div className="anim-from-left">
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-stone-500 dark:text-[#c8a96e]">
              {computedPlot.title} · {computedPlot.dimensions} · {computedPlot.area}
            </p>
            <h1 className="font-display font-bold text-2xl sm:text-3xl text-stone-900 dark:text-[#f2f1ec] mt-1">
              Your Floor Plan Studio
            </h1>
          </div>

          {/* Toggle Buttons for Optional Side Panels */}
          <div className="anim-from-right flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowEditPanel((v) => !v)}
              className={`px-3.5 py-2 rounded-md text-xs font-medium border flex items-center gap-1.5 transition-colors ${
                showEditPanel
                  ? 'bg-stone-900 text-white border-stone-900 dark:bg-[#f2f1ec] dark:text-[#181816] dark:border-[#f2f1ec]'
                  : 'bg-white dark:bg-[#1f1f1c] text-stone-700 dark:text-[#e6e4dc] border-stone-300 dark:border-[#34342e] hover:border-stone-400'
              }`}
            >
              <Sliders className="w-3.5 h-3.5" />
              <span>Edit Options</span>
            </button>

            <button
              type="button"
              onClick={() => setShowAiPanel((v) => !v)}
              className={`px-3.5 py-2 rounded-md text-xs font-medium border flex items-center gap-1.5 transition-colors ${
                showAiPanel
                  ? 'bg-stone-900 text-white border-stone-900 dark:bg-[#c8a96e] dark:text-[#181816] dark:border-[#c8a96e]'
                  : 'bg-white dark:bg-[#1f1f1c] text-stone-700 dark:text-[#e6e4dc] border-stone-300 dark:border-[#34342e] hover:border-stone-400'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>AI Helper</span>
            </button>
          </div>
        </div>

        {/* Status / Info Notice */}
        {apiError && (
          <div
            className={`anim-from-bottom px-4 py-2.5 rounded-lg border text-xs flex items-center gap-2 ${
              isJsonFallback
                ? 'bg-white dark:bg-[#1e1e1b] border-stone-300 dark:border-[#3a3a33] text-stone-600 dark:text-[#c9c6bc]'
                : 'bg-red-50 dark:bg-red-950/40 border-red-300 dark:border-red-800 text-red-800 dark:text-red-200'
            }`}
          >
            {isJsonFallback ? (
              <Database className="w-3.5 h-3.5 shrink-0 text-[#c8a96e]" />
            ) : (
              <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
            )}
            <span>{apiError}</span>
          </div>
        )}

        {/* Calm Workspace Row: Spacious Center by Default */}
        <div className="flex flex-col lg:flex-row gap-5 items-start">
          {/* COLLAPSIBLE LEFT EDIT PANEL */}
          {showEditPanel && (
            <aside className="anim-from-left no-print w-full lg:w-72 shrink-0 bg-white dark:bg-[#1e1e1b] border border-stone-200 dark:border-[#30302a] rounded-xl shadow-sm overflow-hidden">
              <div className="px-4 py-3 border-b border-stone-200 dark:border-[#30302a] bg-stone-50 dark:bg-[#242420] flex items-center justify-between">
                <h2 className="text-xs font-semibold uppercase tracking-wider text-stone-800 dark:text-[#e6e4dc]">
                  Edit Plan Options
                </h2>
                <div className="flex items-center gap-2">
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
                    className="text-[11px] text-stone-500 hover:text-stone-900 dark:text-[#a6a49a] dark:hover:text-white flex items-center gap-1"
                  >
                    <RotateCcw className="w-3 h-3" />
                    Reset
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowEditPanel(false)}
                    aria-label="Close edit options"
                    className="text-stone-400 hover:text-stone-800 dark:hover:text-white"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="p-4 space-y-4 text-xs">
                <div className="space-y-1.5">
                  <label className="block font-medium text-stone-600 dark:text-[#b7b4aa]">
                    Plot Size
                  </label>
                  <div className="grid grid-cols-2 gap-1.5">
                    {PLOT_OPTIONS.map((p) => {
                      const active = config.selectedPlotId === p.id;
                      return (
                        <button
                          key={p.id}
                          type="button"
                          onClick={() => handleSelectPlot(p.id)}
                          className={`py-2 px-2.5 rounded-md border font-medium transition-colors ${
                            active
                              ? 'bg-stone-900 text-white border-stone-900 dark:bg-[#f2f1ec] dark:text-[#181816] dark:border-[#f2f1ec]'
                              : 'bg-stone-50 dark:bg-[#262622] text-stone-700 dark:text-[#d8d6ce] border-stone-200 dark:border-[#34342e]'
                          }`}
                        >
                          {p.title}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="block font-medium text-stone-600 dark:text-[#b7b4aa]">
                    Marla Standard
                  </label>
                  <div className="grid grid-cols-2 gap-1.5">
                    {MARLA_SIZES.map((s) => {
                      const active = config.marlaSqFt === s.value;
                      return (
                        <button
                          key={s.value}
                          type="button"
                          onClick={() => onChangeConfig({ ...config, marlaSqFt: s.value })}
                          className={`py-1.5 px-2.5 rounded-md border font-medium transition-colors ${
                            active
                              ? 'bg-stone-900 text-white border-stone-900 dark:bg-[#f2f1ec] dark:text-[#181816] dark:border-[#f2f1ec]'
                              : 'bg-stone-50 dark:bg-[#262622] text-stone-700 dark:text-[#d8d6ce] border-stone-200 dark:border-[#34342e]'
                          }`}
                        >
                          {s.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="block font-medium text-stone-600 dark:text-[#b7b4aa]">
                    Ground Bedrooms
                  </label>
                  <div className="grid grid-cols-4 gap-1.5">
                    {basePlot.allowedRooms.map((cnt) => {
                      const active = config.roomsOnGround === cnt;
                      return (
                        <button
                          key={cnt}
                          type="button"
                          onClick={() => onChangeConfig({ ...config, roomsOnGround: cnt })}
                          className={`py-2 rounded-md border font-medium transition-colors ${
                            active
                              ? 'bg-stone-900 text-white border-stone-900 dark:bg-[#f2f1ec] dark:text-[#181816] dark:border-[#f2f1ec]'
                              : 'bg-stone-50 dark:bg-[#262622] text-stone-700 dark:text-[#d8d6ce] border-stone-200 dark:border-[#34342e]'
                          }`}
                        >
                          {cnt}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="block font-medium text-stone-600 dark:text-[#b7b4aa]">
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
                        className={`py-1.5 rounded-md border font-medium transition-colors ${
                          config.wantsGallery === opt.val
                            ? 'bg-stone-900 text-white border-stone-900 dark:bg-[#f2f1ec] dark:text-[#181816] dark:border-[#f2f1ec]'
                            : 'bg-stone-50 dark:bg-[#262622] text-stone-700 dark:text-[#d8d6ce] border-stone-200 dark:border-[#34342e]'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div className="space-y-1">
                    <label className="block font-medium text-stone-600 dark:text-[#b7b4aa]">
                      Kitchen
                    </label>
                    <select
                      value={prefs.kitchenType || 'open'}
                      onChange={(e) => setPref('kitchenType', e.target.value)}
                      className="w-full py-1.5 px-2 rounded-md border border-stone-200 dark:border-[#34342e] bg-stone-50 dark:bg-[#262622] font-medium text-stone-800 dark:text-[#e6e4dc]"
                    >
                      <option value="open">Open</option>
                      <option value="closed">Closed</option>
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="block font-medium text-stone-600 dark:text-[#b7b4aa]">
                      Drawing
                    </label>
                    <select
                      value={prefs.drawingStyle || 'separate'}
                      onChange={(e) => setPref('drawingStyle', e.target.value)}
                      className="w-full py-1.5 px-2 rounded-md border border-stone-200 dark:border-[#34342e] bg-stone-50 dark:bg-[#262622] font-medium text-stone-800 dark:text-[#e6e4dc]"
                    >
                      <option value="separate">Separate</option>
                      <option value="open_lounge">Open</option>
                    </select>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={onRegenerate}
                  disabled={isGenerating || hasGardenConflict}
                  className="w-full py-2.5 px-3 rounded-md font-semibold text-xs bg-stone-900 hover:bg-stone-800 dark:bg-[#c8a96e] dark:hover:bg-[#d6b97e] text-white dark:text-[#181816] flex items-center justify-center gap-1.5 disabled:opacity-50 transition-colors"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${isGenerating ? 'animate-spin' : ''}`} />
                  <span>{isGenerating ? 'Updating...' : 'Apply & Refresh Plan'}</span>
                </button>
              </div>
            </aside>
          )}

          {/* MAIN SPACIOUS CENTER: 2D & 3D NAKSHAS */}
          <section className="anim-from-bottom flex-1 min-w-0 w-full space-y-4">
            {/* Calm Toolbar */}
            <div className="no-print flex flex-wrap items-center justify-between gap-3 bg-white dark:bg-[#1e1e1b] border border-stone-200 dark:border-[#30302a] rounded-xl p-2 shadow-sm">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setViewMode('2d')}
                  className={`px-4 py-2 rounded-md text-xs font-semibold flex items-center gap-2 transition-colors ${
                    viewMode === '2d'
                      ? 'bg-stone-900 text-white dark:bg-[#f2f1ec] dark:text-[#181816]'
                      : 'text-stone-600 dark:text-[#b7b4aa] hover:bg-stone-100 dark:hover:bg-[#2a2a25]'
                  }`}
                >
                  <Layers className="w-4 h-4" />
                  <span>2D Plan</span>
                </button>

                <button
                  type="button"
                  onClick={() => setViewMode('3d')}
                  className={`px-4 py-2 rounded-md text-xs font-semibold flex items-center gap-2 transition-colors ${
                    viewMode === '3d'
                      ? 'bg-stone-900 text-white dark:bg-[#f2f1ec] dark:text-[#181816]'
                      : 'text-stone-600 dark:text-[#b7b4aa] hover:bg-stone-100 dark:hover:bg-[#2a2a25]'
                  }`}
                >
                  <Box className="w-4 h-4" />
                  <span>3D View</span>
                </button>
              </div>

              {activePlan && (
                <div className="flex items-center gap-2 px-1">
                  <select
                    value={activePlan.id}
                    onChange={(e) => onSelectPlanId(e.target.value)}
                    className="py-1.5 px-2.5 rounded-md border border-stone-200 dark:border-[#34342e] bg-stone-50 dark:bg-[#262622] text-xs font-medium text-stone-800 dark:text-[#e6e4dc]"
                  >
                    {plans.map((p, idx) => (
                      <option key={p.id} value={p.id}>
                        Option #{idx + 1} · Score {p.rankScore}
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>

            {!layout ? (
              <div className="p-12 rounded-xl bg-white dark:bg-[#1e1e1b] border border-stone-200 dark:border-[#30302a] text-center space-y-2">
                <p className="text-sm font-semibold text-stone-900 dark:text-[#f2f1ec]">
                  No floor plan loaded yet
                </p>
                <p className="text-xs text-stone-500 dark:text-[#a6a49a] max-w-md mx-auto">
                  Open <strong>Edit Options</strong> and click <strong>Apply &amp; Refresh Plan</strong> to load your Naksha from the backend.
                </p>
              </div>
            ) : viewMode === '2d' ? (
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

          {/* COLLAPSIBLE RIGHT AI HELPER PANEL */}
          {showAiPanel && (
            <div className="anim-from-right w-full lg:w-80 shrink-0">
              <AIHelperSidebar
                activePlan={activePlan}
                onPlanModified={onUpdateActivePlan}
                viewMode={viewMode}
                onChangeViewMode={setViewMode}
                isNight={isNight}
                onChangeNight={setIsNight}
                projectId={projectId}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
