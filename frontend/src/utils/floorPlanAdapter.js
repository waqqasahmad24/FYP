/**
 * Converts backend NakshaAI floorPlanData JSON (x, y, width, length)
 * into the layout object consumed by Naksha2DViewer and Naksha3DViewer (x, z, w, d).
 *
 * Coordinate convention:
 *   backend x -> frontend x (left to right, feet)
 *   backend y -> frontend z (rear to front street, feet)
 *   backend width -> frontend w
 *   backend length -> frontend d
 */
export function backendPlanToViewerLayout(floorPlanData) {
  if (!floorPlanData || !floorPlanData.plot) return null;

  const plotW = Number(floorPlanData.plot.width);
  const plotD = Number(floorPlanData.plot.length);
  const rearGap = Number(floorPlanData.setbacks?.rear || 0);
  const sideGap = Number(floorPlanData.setbacks?.right || 0);

  return {
    plotWidth: plotW,
    plotDepth: plotD,
    builtWidth: Number(floorPlanData.builtEnvelope?.width ?? plotW - sideGap),
    builtDepth: Number(floorPlanData.builtEnvelope?.length ?? plotD - rearGap),
    rearGap,
    sideGap,
    rooms: (floorPlanData.rooms || []).map((r) => ({
      ...r,
      x: Number(r.x),
      z: Number(r.y),
      w: Number(r.width),
      d: Number(r.length)
    })),
    stairs: floorPlanData.stairs
      ? {
          x: Number(floorPlanData.stairs.x),
          z: Number(floorPlanData.stairs.y),
          w: Number(floorPlanData.stairs.width),
          d: Number(floorPlanData.stairs.length),
          direction: floorPlanData.stairs.direction || 'up-rear'
        }
      : null,
    galleries: (floorPlanData.galleries || []).map((g) => ({
      ...g,
      x: Number(g.x),
      z: Number(g.y),
      w: Number(g.width),
      d: Number(g.length)
    })),
    doors: (floorPlanData.doors || []).map((d) => ({
      ...d,
      x: Number(d.x),
      z: Number(d.y),
      width: Number(d.width || 3.2),
      swing: Number(d.swing || -1)
    })),
    windows: (floorPlanData.windows || []).map((w) => ({
      ...w,
      x: Number(w.x),
      z: Number(w.y),
      length: Number(w.length || 4),
      orientation: w.orientation || 'h'
    })),
    pdaCompliant: true
  };
}
