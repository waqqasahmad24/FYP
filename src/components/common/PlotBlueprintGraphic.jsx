import React from 'react';

/**
 * Clean architectural 2D plot schematic visualizer.
 * Renders proportional lot breakdown:
 * - Frontage & Depth dimension markers
 * - Front Porch / Driveway zone
 * - Front Lawn zone (for 10 Marla)
 * - Main Building Mass (living area)
 * - Rear Open-To-Sky (OTS) / Ventilation Duct
 */
export default function PlotBlueprintGraphic({ plot, isSelected }) {
  const { marla, dimensions, frontage, depth } = plot;

  // Visual proportions tailored to real Pakistani layouts
  const is10 = marla === 10;
  const is7 = marla === 7;
  const is5 = marla === 5;
  const is3 = marla === 3;

  return (
    <div className={`w-full py-3 px-2 rounded-xl transition-all duration-300 font-mono text-[10px] select-none ${
      isSelected 
        ? 'bg-[#0f172a] border border-amber-500/40 shadow-inner' 
        : 'bg-[#0b0f19] border border-slate-800'
    }`}>
      
      {/* Dimension Header */}
      <div className="flex items-center justify-between text-slate-400 mb-2 px-1 text-[10px]">
        <span className="flex items-center gap-1 text-slate-300 font-semibold">
          <span className="w-1.5 h-1.5 rounded-full bg-amber-400"></span>
          Width: {frontage}
        </span>
        <span className="text-slate-400 font-medium">
          Depth: {depth}
        </span>
      </div>

      {/* SVG Architectural Blueprint Footprint */}
      <div className="relative w-full h-32 rounded-lg bg-[#070b14] border border-dashed border-slate-700/80 p-2 overflow-hidden flex flex-col justify-between">
        
        {/* Subtle grid lines background */}
        <div 
          className="absolute inset-0 opacity-20 pointer-events-none"
          style={{
            backgroundImage: 'linear-gradient(#334155 1px, transparent 1px), linear-gradient(90deg, #334155 1px, transparent 1px)',
            backgroundSize: '12px 12px'
          }}
        />

        {/* 1. FRONT ZONE: Lawn & Porch */}
        <div className="relative z-10 w-full flex gap-1.5">
          {/* Front Lawn (Present on 10 Marla and 7 Marla setback) */}
          {is10 ? (
            <div className="flex-1 py-1 px-1.5 rounded bg-emerald-950/70 border border-emerald-500/50 text-emerald-300 flex items-center justify-center font-sans font-semibold text-[9px] tracking-tight">
              Front Lawn (8-10')
            </div>
          ) : is7 ? (
            <div className="w-1/3 py-1 px-1 rounded bg-emerald-950/40 border border-emerald-600/30 text-emerald-400/90 flex items-center justify-center text-[8px]">
              5' Planter
            </div>
          ) : null}

          {/* Car Porch / Driveway */}
          <div className="flex-1 py-1 px-1.5 rounded bg-amber-500/10 border border-amber-500/40 text-amber-200 flex items-center justify-center font-sans font-semibold text-[9px]">
            {is3 ? 'Car/Bike Porch (10×14\')' : is5 ? 'Car Porch (14×15\')' : is7 ? 'SUV Porch (15×16\')' : '2-Car Garage (18×20\')'}
          </div>
        </div>

        {/* 2. CORE BUILDING FOOTPRINT: Living Hall, Drawing & Bedrooms */}
        <div className="relative z-10 w-full my-1.5 py-3 px-2 rounded-md bg-slate-800/80 border border-slate-600/90 text-slate-200 flex flex-col items-center justify-center gap-1 shadow-sm">
          <div className="flex items-center justify-between w-full text-[9px] font-sans px-1 text-slate-300 font-semibold">
            <span>Ground Built Area</span>
            <span className="text-amber-300">{plot.maxGroundCoverage.split(' ')[0]} Max</span>
          </div>
          <div className="w-full flex items-center justify-around text-[8px] text-slate-400 font-sans border-t border-slate-700/60 pt-1">
            <span>Drawing Room</span>
            <span>•</span>
            <span>TV Lounge</span>
            <span>•</span>
            <span className="text-amber-300 font-medium">
              {is3 ? '1-2 Beds' : is10 ? 'Up to 4 Beds' : '1-3 Beds'}
            </span>
          </div>
        </div>

        {/* 3. REAR ZONE: Open-To-Sky / Ventilation Duct */}
        <div className="relative z-10 w-full py-1 px-1.5 rounded bg-cyan-950/60 border border-cyan-500/40 text-cyan-300 flex items-center justify-between text-[9px] font-sans">
          <span className="font-semibold">Rear Ventilation Duct / OTS</span>
          <span className="font-mono text-[8px] text-cyan-400">
            {is3 ? '2.5 ft' : is5 ? '3 ft' : is7 ? '3.5 ft' : '4 ft Bylaw'}
          </span>
        </div>

      </div>

      {/* Blueprint Legend Footer */}
      <div className="flex items-center justify-between mt-2 px-1 text-[9px] text-slate-400">
        <span className="text-slate-300">
          Covered Area: <strong className="text-white">{plot.grossArea.split(' ')[0]}</strong>
        </span>
        <span className={`px-1.5 py-0.5 rounded text-[8px] font-semibold ${
          isSelected 
            ? 'bg-amber-400 text-slate-950 font-bold' 
            : 'bg-slate-800 text-slate-300'
        }`}>
          {isSelected ? 'SELECTED' : 'CLICK TO SELECT'}
        </span>
      </div>

    </div>
  );
}
