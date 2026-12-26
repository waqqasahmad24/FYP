import React, { useState } from 'react';
import { Box, Maximize2, ShieldCheck, X } from 'lucide-react';

export default function Naksha2DViewer({
  layout,
  plot,
  roomsOnGround,
  wantsGallery,
  wantsGarden,
  theme = 'light',
  onSwitchTo3D
}) {
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const isDark = theme === 'dark';
  const scale = 14; // 14 SVG units per foot
  const pad = 56;
  const svgW = layout.plotWidth * scale + pad * 2;
  const svgH = layout.plotDepth * scale + pad * 2;

  // Architectural CAD Palette
  const palette = isDark
    ? {
        bg: '#090e1a',
        grid: '#172033',
        wallStroke: '#e2e8f0',
        wallFill: '#334155',
        dim: '#94a3b8',
        accent: '#fbbf24',
        text: '#f1f5f9',
        subtext: '#94a3b8',
        door: '#38bdf8',
        window: '#38bdf8',
        furniture: '#64748b',
        galleryBg: '#0c2231',
        galleryStroke: '#0ea5e9',
        gardenBg: '#0c261b',
        gardenStroke: '#10b981',
        porchBg: '#111827'
      }
    : {
        bg: '#ffffff',
        grid: '#f1f5f9',
        wallStroke: '#0f172a',
        wallFill: '#1e293b',
        dim: '#475569',
        accent: '#b45309',
        text: '#0f172a',
        subtext: '#64748b',
        door: '#0284c7',
        window: '#0284c7',
        furniture: '#94a3b8',
        galleryBg: '#f0f9ff',
        galleryStroke: '#38bdf8',
        gardenBg: '#ecfdf5',
        gardenStroke: '#10b981',
        porchBg: '#f8fafc'
      };

  const getRoomFill = (type) => {
    if (type === 'garden' || type === 'lawn_strip') return palette.gardenBg;
    if (type === 'porch') return palette.porchBg;
    if (type === 'bathroom') return isDark ? '#111c2d' : '#f8fafc';
    return isDark ? '#0f172a' : '#ffffff';
  };

  const schedulableRooms = layout.rooms.filter(
    (r) => r.type !== 'lawn_strip'
  );

  return (
    <div className="space-y-4">
      {/* Top Action Header */}
      <div className="no-print flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
              2D Architectural Plan
            </span>
            <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-500/30 flex items-center gap-1">
              <ShieldCheck className="w-3 h-3" />
              PDA Compliant
            </span>
          </div>
          <h2 className="text-lg sm:text-xl font-display font-bold text-slate-900 dark:text-white mt-1">
            {plot.title} Ground Floor Naksha ({plot.dimensions})
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {plot.marlaSqFt} sq.ft/Marla • {roomsOnGround} Ground Bedrooms •{' '}
            {wantsGallery ? 'Ventilation Gallery' : 'Full Cover'}
            {plot.marla === 10 ? (wantsGarden ? ' • Front Garden' : '') : ''}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setIsSheetOpen(true)}
            className="px-3.5 py-2 rounded-lg text-xs font-semibold bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-700 flex items-center gap-1.5 transition-colors"
          >
            <Maximize2 className="w-4 h-4" />
            <span>View 2D Sheet</span>
          </button>

          <button
            type="button"
            onClick={onSwitchTo3D}
            className="px-4 py-2 rounded-lg text-xs font-bold bg-slate-900 hover:bg-slate-800 dark:bg-amber-500 dark:hover:bg-amber-400 text-white dark:text-slate-950 flex items-center gap-1.5 transition-colors"
          >
            <Box className="w-4 h-4" />
            <span>View 3D Model</span>
          </button>
        </div>
      </div>

      {/* Architectural Sheet */}
      <div className="print-sheet p-4 sm:p-6 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm overflow-x-auto flex flex-col items-center">
        <svg
          viewBox={`0 0 ${svgW} ${svgH}`}
          className="w-full max-w-[680px] h-auto select-none"
        >
          <defs>
            <pattern id="cadGrid" width={scale * 2} height={scale * 2} patternUnits="userSpaceOnUse">
              <path
                d={`M ${scale * 2} 0 L 0 0 0 ${scale * 2}`}
                fill="none"
                stroke={palette.grid}
                strokeWidth="0.7"
              />
            </pattern>
            <marker id="arrowUp" markerWidth="6" markerHeight="6" refX="3" refY="3" orient="auto">
              <path d="M0,6 L3,0 L6,6 Z" fill={palette.accent} />
            </marker>
          </defs>

          {/* Sheet Background */}
          <rect x={0} y={0} width={svgW} height={svgH} fill={palette.bg} rx="8" />

          {/* Plot Boundary Grid */}
          <rect
            x={pad}
            y={pad}
            width={layout.plotWidth * scale}
            height={layout.plotDepth * scale}
            fill="url(#cadGrid)"
            stroke={palette.wallStroke}
            strokeWidth="2.5"
          />

          {/* External Dimension Lines */}
          {/* Top Width Dimension */}
          <g stroke={palette.dim} strokeWidth="1">
            <line x1={pad} y1={pad - 20} x2={pad + layout.plotWidth * scale} y2={pad - 20} />
            <line x1={pad} y1={pad - 26} x2={pad} y2={pad - 14} />
            <line x1={pad + layout.plotWidth * scale} y1={pad - 26} x2={pad + layout.plotWidth * scale} y2={pad - 14} />
          </g>
          <text
            x={pad + (layout.plotWidth * scale) / 2}
            y={pad - 26}
            textAnchor="middle"
            fill={palette.dim}
            fontSize="10"
            fontFamily="monospace"
            fontWeight="bold"
          >
            REAR BOUNDARY — {layout.plotWidth}&apos; - 0&quot;
          </text>

          {/* Bottom Street Dimension */}
          <g stroke={palette.dim} strokeWidth="1">
            <line x1={pad} y1={svgH - pad + 20} x2={pad + layout.plotWidth * scale} y2={svgH - pad + 20} />
            <line x1={pad} y1={svgH - pad + 14} x2={pad} y2={svgH - pad + 26} />
            <line x1={pad + layout.plotWidth * scale} y1={svgH - pad + 14} x2={pad + layout.plotWidth * scale} y2={svgH - pad + 26} />
          </g>
          <text
            x={pad + (layout.plotWidth * scale) / 2}
            y={svgH - pad + 35}
            textAnchor="middle"
            fill={palette.accent}
            fontSize="10"
            fontFamily="monospace"
            fontWeight="bold"
          >
            FRONT STREET &amp; MAIN GATE — {layout.plotWidth}&apos; - 0&quot;
          </text>

          {/* Left Depth Dimension */}
          <g stroke={palette.dim} strokeWidth="1">
            <line x1={pad - 22} y1={pad} x2={pad - 22} y2={pad + layout.plotDepth * scale} />
            <line x1={pad - 28} y1={pad} x2={pad - 16} y2={pad} />
            <line x1={pad - 28} y1={pad + layout.plotDepth * scale} x2={pad - 16} y2={pad + layout.plotDepth * scale} />
          </g>
          <text
            x={pad - 30}
            y={pad + (layout.plotDepth * scale) / 2}
            textAnchor="middle"
            fill={palette.dim}
            fontSize="10"
            fontFamily="monospace"
            fontWeight="bold"
            transform={`rotate(-90, ${pad - 30}, ${pad + (layout.plotDepth * scale) / 2})`}
          >
            PLOT DEPTH — {layout.plotDepth}&apos;
          </text>

          {/* Ventilation Galleries */}
          {layout.galleries.map((g) => (
            <g key={g.id}>
              <rect
                x={pad + g.x * scale}
                y={pad + g.z * scale}
                width={g.w * scale}
                height={g.d * scale}
                fill={palette.galleryBg}
                stroke={palette.galleryStroke}
                strokeWidth="1"
                strokeDasharray="4 3"
              />
              <text
                x={pad + (g.x + g.w / 2) * scale}
                y={pad + (g.z + g.d / 2) * scale + 3}
                textAnchor="middle"
                fill={palette.galleryStroke}
                fontSize="8"
                fontFamily="sans-serif"
                fontWeight="bold"
                transform={
                  g.w < g.d
                    ? `rotate(-90, ${pad + (g.x + g.w / 2) * scale}, ${pad + (g.z + g.d / 2) * scale})`
                    : undefined
                }
              >
                {g.name}
              </text>
            </g>
          ))}

          {/* Rooms + Architectural Furniture */}
          {layout.rooms.map((r) => {
            const rx = pad + r.x * scale;
            const ry = pad + r.z * scale;
            const rw = r.w * scale;
            const rd = r.d * scale;
            const isOpen = r.type === 'porch' || r.type === 'garden' || r.type === 'lawn_strip';

            return (
              <g key={r.id}>
                {/* Room Floor */}
                <rect
                  x={rx}
                  y={ry}
                  width={rw}
                  height={rd}
                  fill={getRoomFill(r.type)}
                  stroke={isOpen ? palette.dim : palette.wallStroke}
                  strokeWidth={isOpen ? '1.2' : '3.5'}
                  strokeDasharray={r.type === 'porch' ? '5 3' : undefined}
                />
                {/* Inner Wall Line for double-line CAD effect */}
                {!isOpen && (
                  <rect
                    x={rx + 2}
                    y={ry + 2}
                    width={Math.max(0, rw - 4)}
                    height={Math.max(0, rd - 4)}
                    fill="none"
                    stroke={palette.wallStroke}
                    strokeWidth="0.6"
                    opacity="0.4"
                  />
                )}

                {/* BEDROOM FURNITURE */}
                {r.type === 'bedroom' && (
                  <g stroke={palette.furniture} fill="none" strokeWidth="1" opacity="0.75">
                    {r.headboardWall === 'left' ? (
                      <>
                        {/* Bed oriented with headboard against left wall */}
                        <rect x={rx + 6} y={ry + rd * 0.25} width={Math.min(rw * 0.52, 64)} height={rd * 0.48} rx="2" />
                        <rect x={rx + 6} y={ry + rd * 0.25} width="6" height={rd * 0.48} fill={palette.furniture} opacity="0.35" />
                        <rect x={rx + 14} y={ry + rd * 0.29} width="9" height={rd * 0.16} rx="1.5" />
                        <rect x={rx + 14} y={ry + rd * 0.53} width="9" height={rd * 0.16} rx="1.5" />
                        {/* Wardrobe */}
                        <rect x={rx + 6} y={ry + 6} width={rw * 0.42} height="12" />
                        <line x1={rx + 6} y1={ry + 6} x2={rx + 6 + rw * 0.42} y2={ry + 18} strokeDasharray="2 2" />
                      </>
                    ) : (
                      <>
                        {/* Bed oriented with headboard against rear wall */}
                        <rect x={rx + rw * 0.24} y={ry + 7} width={rw * 0.52} height={Math.min(rd * 0.5, 66)} rx="2" />
                        <rect x={rx + rw * 0.24} y={ry + 7} width={rw * 0.52} height="6" fill={palette.furniture} opacity="0.35" />
                        {/* Pillows */}
                        <rect x={rx + rw * 0.28} y={ry + 15} width={rw * 0.19} height="9" rx="1.5" />
                        <rect x={rx + rw * 0.53} y={ry + 15} width={rw * 0.19} height="9" rx="1.5" />
                        {/* Nightstands */}
                        <rect x={rx + rw * 0.12} y={ry + 7} width={rw * 0.09} height="12" />
                        <rect x={rx + rw * 0.79} y={ry + 7} width={rw * 0.09} height="12" />
                        {/* Wardrobe along side */}
                        <rect x={rx + rw - 14} y={ry + rd * 0.28} width="10" height={rd * 0.42} />
                      </>
                    )}
                  </g>
                )}

                {/* BATHROOM FIXTURES */}
                {r.type === 'bathroom' && (
                  <g stroke={palette.furniture} fill="none" strokeWidth="1" opacity="0.8">
                    {/* Vanity Sink */}
                    <rect x={rx + 6} y={ry + 6} width={Math.min(26, rw * 0.4)} height="13" rx="2" />
                    <circle cx={rx + 6 + Math.min(13, rw * 0.2)} cy={ry + 12} r="3" />
                    {/* WC Toilet */}
                    <rect x={rx + rw - 20} y={ry + 6} width="13" height="6" rx="1" />
                    <ellipse cx={rx + rw - 13.5} cy={ry + 18} rx="5" ry="7" />
                    {/* Shower Drain */}
                    <rect x={rx + 6} y={ry + rd - 24} width="18" height="18" strokeDasharray="2 2" />
                    <circle cx={rx + 15} cy={ry + rd - 15} r="2" />
                  </g>
                )}

                {/* DRAWING ROOM FURNITURE */}
                {r.type === 'drawing' && (
                  <g stroke={palette.furniture} fill="none" strokeWidth="1.1" opacity="0.75">
                    {/* Area Rug */}
                    <rect x={rx + rw * 0.2} y={ry + rd * 0.24} width={rw * 0.6} height={rd * 0.52} strokeDasharray="3 2" />
                    {/* 3-Seater Sofa */}
                    <rect x={rx + rw * 0.24} y={ry + 8} width={rw * 0.52} height="14" rx="2" />
                    {/* Side 2-Seater Sofa */}
                    <rect x={rx + 8} y={ry + rd * 0.28} width="14" height={rd * 0.44} rx="2" />
                    {/* Coffee Table */}
                    <rect x={rx + rw * 0.37} y={ry + rd * 0.42} width={rw * 0.26} height={rd * 0.18} rx="2" />
                  </g>
                )}

                {/* TV LOUNGE & DINING */}
                {r.type === 'lounge' && (
                  <g stroke={palette.furniture} fill="none" strokeWidth="1.1" opacity="0.7">
                    {/* L-Sofa */}
                    <rect x={rx + rw * 0.22} y={ry + 10} width={rw * 0.54} height="14" rx="2" />
                    <rect x={rx + rw * 0.22} y={ry + 24} width="14" height={rd * 0.34} rx="2" />
                    {/* Coffee Table */}
                    <rect x={rx + rw * 0.42} y={ry + rd * 0.36} width={rw * 0.22} height="14" rx="2" />
                    {/* Dining Table */}
                    {rw > 110 && (
                      <g>
                        <rect x={rx + rw * 0.58} y={ry + rd * 0.58} width="32" height="20" rx="2" />
                        <circle cx={rx + rw * 0.58 + 8} cy={ry + rd * 0.58 - 4} r="2.5" />
                        <circle cx={rx + rw * 0.58 + 24} cy={ry + rd * 0.58 - 4} r="2.5" />
                        <circle cx={rx + rw * 0.58 + 8} cy={ry + rd * 0.58 + 24} r="2.5" />
                        <circle cx={rx + rw * 0.58 + 24} cy={ry + rd * 0.58 + 24} r="2.5" />
                      </g>
                    )}
                  </g>
                )}

                {/* KITCHEN */}
                {r.type === 'kitchen' && (
                  <g stroke={palette.furniture} fill="none" strokeWidth="1.1" opacity="0.85">
                    <path
                      d={`M ${rx + 5} ${ry + rd - 6} L ${rx + 5} ${ry + 5} L ${rx + rw - 5} ${ry + 5} L ${rx + rw - 5} ${ry + 20} L ${rx + 20} ${ry + 20} L ${rx + 20} ${ry + rd - 6} Z`}
                    />
                    {/* Stove Burners */}
                    <circle cx={rx + rw * 0.48} cy={ry + 12} r="3" />
                    <circle cx={rx + rw * 0.60} cy={ry + 12} r="3" />
                    {/* Sink */}
                    <rect x={rx + rw * 0.72} y={ry + 8} width="14" height="9" rx="1" />
                  </g>
                )}

                {/* CAR PORCH */}
                {r.type === 'porch' && r.hasCar && (
                  <g stroke={palette.accent} fill="none" strokeWidth="1.3" opacity="0.7">
                    <rect
                      x={rx + rw * 0.22}
                      y={ry + rd * 0.16}
                      width={rw * 0.56}
                      height={rd * 0.64}
                      rx="8"
                    />
                    <rect
                      x={rx + rw * 0.28}
                      y={ry + rd * 0.28}
                      width={rw * 0.44}
                      height={rd * 0.35}
                      rx="4"
                    />
                  </g>
                )}

                {/* GARDEN */}
                {r.type === 'garden' && (
                  <g opacity="0.7">
                    <circle cx={rx + 24} cy={ry + 24} r="11" fill={palette.gardenStroke} fillOpacity="0.25" stroke={palette.gardenStroke} strokeWidth="1" />
                    <circle cx={rx + rw - 28} cy={ry + rd - 24} r="13" fill={palette.gardenStroke} fillOpacity="0.25" stroke={palette.gardenStroke} strokeWidth="1" />
                  </g>
                )}

                {/* Room Label & Exact Dimensions */}
                {r.type !== 'lobby' && (
                  <>
                    <text
                      x={rx + rw / 2}
                      y={ry + rd / 2 - 3}
                      textAnchor="middle"
                      fill={palette.text}
                      fontSize="9"
                      fontFamily="sans-serif"
                      fontWeight="bold"
                    >
                      {r.name}
                    </text>
                    <text
                      x={rx + rw / 2}
                      y={ry + rd / 2 + 9}
                      textAnchor="middle"
                      fill={palette.subtext}
                      fontSize="8"
                      fontFamily="monospace"
                    >
                      {r.w.toFixed(1)}&apos; × {r.d.toFixed(1)}&apos;
                    </text>
                  </>
                )}
              </g>
            );
          })}

          {/* STAIRCASE TO 2ND FLOOR */}
          {layout.stairs && (() => {
            const sx = pad + layout.stairs.x * scale;
            const sy = pad + layout.stairs.z * scale;
            const sw = layout.stairs.w * scale;
            const sd = layout.stairs.d * scale;
            const steps = 11;
            const stepH = sd / steps;
            return (
              <g>
                <rect
                  x={sx}
                  y={sy}
                  width={sw}
                  height={sd}
                  fill={isDark ? '#1e293b' : '#f1f5f9'}
                  stroke={palette.wallStroke}
                  strokeWidth="1.2"
                />
                {Array.from({ length: steps }).map((_, idx) => (
                  <line
                    key={idx}
                    x1={sx}
                    y1={sy + idx * stepH}
                    x2={sx + sw}
                    y2={sy + idx * stepH}
                    stroke={palette.dim}
                    strokeWidth="0.9"
                  />
                ))}
                {/* Direction Arrow UP */}
                <line
                  x1={sx + sw / 2}
                  y1={sy + sd - 6}
                  x2={sx + sw / 2}
                  y2={sy + 8}
                  stroke={palette.accent}
                  strokeWidth="1.6"
                  markerEnd="url(#arrowUp)"
                />
                <text
                  x={sx + sw / 2}
                  y={sy + sd - 10}
                  textAnchor="middle"
                  fill={palette.accent}
                  fontSize="7"
                  fontFamily="monospace"
                  fontWeight="bold"
                >
                  UP (2F)
                </text>
              </g>
            );
          })()}

          {/* DOOR SWING ARCS */}
          {layout.doors.map((d, i) => {
            const dx = pad + d.x * scale;
            const dy = pad + d.z * scale;
            const dw = d.width * scale * 0.72;
            if (d.orientation === 'h') {
              const x1 = dx - dw / 2;
              const y2 = dy + d.swing * dw;
              return (
                <g key={i} stroke={palette.door} strokeWidth="1.2" fill="none">
                  <line x1={x1} y1={dy} x2={x1} y2={y2} strokeWidth="2" />
                  <path
                    d={`M ${x1} ${y2} A ${dw} ${dw} 0 0 ${d.swing > 0 ? 0 : 1} ${x1 + dw} ${dy}`}
                    strokeDasharray="2 2"
                  />
                </g>
              );
            }
            const y1 = dy - dw / 2;
            const x2 = dx + d.swing * dw;
            return (
              <g key={i} stroke={palette.door} strokeWidth="1.2" fill="none">
                <line x1={dx} y1={y1} x2={x2} y2={y1} strokeWidth="2" />
                <path
                  d={`M ${x2} ${y1} A ${dw} ${dw} 0 0 ${d.swing > 0 ? 1 : 0} ${dx} ${y1 + dw}`}
                  strokeDasharray="2 2"
                />
              </g>
            );
          })}

          {/* WINDOW MARKERS */}
          {layout.windows.map((w, i) => (
            <g key={i}>
              <line
                x1={pad + (w.orientation === 'h' ? w.x - w.length / 2 : w.x) * scale}
                y1={pad + (w.orientation === 'h' ? w.z : w.z - w.length / 2) * scale}
                x2={pad + (w.orientation === 'h' ? w.x + w.length / 2 : w.x) * scale}
                y2={pad + (w.orientation === 'h' ? w.z : w.z + w.length / 2) * scale}
                stroke={palette.window}
                strokeWidth="4.5"
              />
              <line
                x1={pad + (w.orientation === 'h' ? w.x - w.length / 2 : w.x) * scale}
                y1={pad + (w.orientation === 'h' ? w.z : w.z - w.length / 2) * scale}
                x2={pad + (w.orientation === 'h' ? w.x + w.length / 2 : w.x) * scale}
                y2={pad + (w.orientation === 'h' ? w.z : w.z + w.length / 2) * scale}
                stroke={palette.bg}
                strokeWidth="1.2"
              />
            </g>
          ))}

          {/* North Compass */}
          <g transform={`translate(${svgW - 28}, 28)`}>
            <circle cx="0" cy="0" r="14" fill={palette.bg} stroke={palette.dim} strokeWidth="1.2" />
            <path d="M 0 -9 L 4 3 L 0 0 L -4 3 Z" fill={palette.accent} />
            <text x="0" y="11" textAnchor="middle" fill={palette.dim} fontSize="7" fontWeight="bold">
              N
            </text>
          </g>
        </svg>

        {/* Professional Room Schedule & Title Block */}
        <div className="w-full max-w-[680px] mt-5 pt-4 border-t border-slate-200 dark:border-slate-800">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
              Room Schedule &amp; Area Summary
            </h3>
            <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
              Total Plot: {plot.area} ({plot.marlaSqFt} sq.ft/marla)
            </span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs">
            {schedulableRooms.map((r) => (
              <div
                key={r.id}
                className="px-2.5 py-1.5 rounded border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40 flex items-center justify-between gap-2"
              >
                <span className="font-medium text-slate-700 dark:text-slate-200 truncate">
                  {r.name}
                </span>
                <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400 shrink-0">
                  {r.w.toFixed(0)}&apos;×{r.d.toFixed(0)}&apos;
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Full-Size 2D Sheet Modal */}
      {isSheetOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="relative w-full max-w-4xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl shadow-2xl overflow-hidden my-auto">
            <div className="px-5 py-3.5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-slate-50 dark:bg-slate-800/70">
              <div>
                <h3 className="text-sm font-display font-bold text-slate-900 dark:text-white">
                  {plot.title} — 2D Architectural Sheet ({plot.dimensions})
                </h3>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  {plot.marlaSqFt} sq.ft/Marla • {plot.area} • Peshawar PDA Standard
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsSheetOpen(false)}
                className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
                aria-label="Close 2D Sheet"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-5 max-h-[82vh] overflow-y-auto flex flex-col items-center">
              <svg
                viewBox={`0 0 ${svgW} ${svgH}`}
                className="w-full max-w-[760px] h-auto select-none"
              >
                <defs>
                  <pattern id="cadGridModal" width={scale * 2} height={scale * 2} patternUnits="userSpaceOnUse">
                    <path
                      d={`M ${scale * 2} 0 L 0 0 0 ${scale * 2}`}
                      fill="none"
                      stroke={palette.grid}
                      strokeWidth="0.7"
                    />
                  </pattern>
                </defs>
                <rect x={0} y={0} width={svgW} height={svgH} fill={palette.bg} rx="8" />
                <rect
                  x={pad}
                  y={pad}
                  width={layout.plotWidth * scale}
                  height={layout.plotDepth * scale}
                  fill="url(#cadGridModal)"
                  stroke={palette.wallStroke}
                  strokeWidth="2.5"
                />
                {layout.galleries.map((g) => (
                  <rect
                    key={g.id}
                    x={pad + g.x * scale}
                    y={pad + g.z * scale}
                    width={g.w * scale}
                    height={g.d * scale}
                    fill={palette.galleryBg}
                    stroke={palette.galleryStroke}
                    strokeWidth="1"
                    strokeDasharray="4 3"
                  />
                ))}
                {layout.rooms.map((r) => {
                  const rx = pad + r.x * scale;
                  const ry = pad + r.z * scale;
                  const rw = r.w * scale;
                  const rd = r.d * scale;
                  const isOpen = r.type === 'porch' || r.type === 'garden' || r.type === 'lawn_strip';
                  return (
                    <g key={r.id}>
                      <rect
                        x={rx}
                        y={ry}
                        width={rw}
                        height={rd}
                        fill={getRoomFill(r.type)}
                        stroke={isOpen ? palette.dim : palette.wallStroke}
                        strokeWidth={isOpen ? '1.2' : '3.5'}
                        strokeDasharray={r.type === 'porch' ? '5 3' : undefined}
                      />
                      {r.type !== 'lobby' && (
                        <>
                          <text x={rx + rw / 2} y={ry + rd / 2 - 3} textAnchor="middle" fill={palette.text} fontSize="9.5" fontFamily="sans-serif" fontWeight="bold">
                            {r.name}
                          </text>
                          <text x={rx + rw / 2} y={ry + rd / 2 + 9} textAnchor="middle" fill={palette.subtext} fontSize="8.5" fontFamily="monospace">
                            {r.w.toFixed(1)}&apos; × {r.d.toFixed(1)}&apos;
                          </text>
                        </>
                      )}
                    </g>
                  );
                })}
                {layout.stairs && (() => {
                  const sx = pad + layout.stairs.x * scale;
                  const sy = pad + layout.stairs.z * scale;
                  const sw = layout.stairs.w * scale;
                  const sd = layout.stairs.d * scale;
                  const steps = 11;
                  const stepH = sd / steps;
                  return (
                    <g>
                      <rect x={sx} y={sy} width={sw} height={sd} fill={isDark ? '#1e293b' : '#f1f5f9'} stroke={palette.wallStroke} strokeWidth="1.2" />
                      {Array.from({ length: steps }).map((_, idx) => (
                        <line key={idx} x1={sx} y1={sy + idx * stepH} x2={sx + sw} y2={sy + idx * stepH} stroke={palette.dim} strokeWidth="0.9" />
                      ))}
                      <text x={sx + sw / 2} y={sy + sd - 8} textAnchor="middle" fill={palette.accent} fontSize="7.5" fontFamily="monospace" fontWeight="bold">
                        UP (2F)
                      </text>
                    </g>
                  );
                })()}
                {layout.windows.map((w, i) => (
                  <line
                    key={i}
                    x1={pad + (w.orientation === 'h' ? w.x - w.length / 2 : w.x) * scale}
                    y1={pad + (w.orientation === 'h' ? w.z : w.z - w.length / 2) * scale}
                    x2={pad + (w.orientation === 'h' ? w.x + w.length / 2 : w.x) * scale}
                    y2={pad + (w.orientation === 'h' ? w.z : w.z + w.length / 2) * scale}
                    stroke={palette.window}
                    strokeWidth="4"
                  />
                ))}
              </svg>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
