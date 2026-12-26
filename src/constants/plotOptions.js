/**
 * Peshawar Development Authority (PDA) Residential Plot Specifications
 * Applicable to Hayatabad (Phases 1-7) & Regi Model Town (RMT), Peshawar.
 */

export const PDA_INFO = {
  authority: 'Peshawar Development Authority (PDA)',
  schemes: 'Hayatabad & Regi Model Town, Peshawar',
  maxHeight: '36 ft (Ground + 2 Storeys + Mumty)'
};

export const MARLA_SIZES = [
  {
    value: 272,
    label: '272 sq.ft',
    tag: 'Standard',
    description: 'Standard PDA / Government Marla'
  },
  {
    value: 250,
    label: '250 sq.ft',
    tag: 'Suggested',
    description: 'Common private housing scheme Marla'
  },
  {
    value: 240,
    label: '240 sq.ft',
    tag: 'Suggested',
    description: 'Compact urban sector Marla'
  },
  {
    value: 225,
    label: '225 sq.ft',
    tag: 'Metro',
    description: 'Standard 225 sq.ft Marla'
  }
];

export const PLOT_OPTIONS = [
  {
    id: '3-marla',
    marla: 3,
    title: '3 Marla',
    widthFt: 20,
    pdaRule: '80% max coverage • Rear open • Max 2 ground rooms',
    allowedRooms: [1, 2],
    hasGardenOption: false
  },
  {
    id: '5-marla',
    marla: 5,
    title: '5 Marla',
    widthFt: 25,
    pdaRule: '75–80% coverage • Rear setback • Max height 36 ft',
    allowedRooms: [1, 2, 3],
    hasGardenOption: false
  },
  {
    id: '7-marla',
    marla: 7,
    title: '7 Marla',
    widthFt: 30,
    pdaRule: '75% coverage • Rear setback • Hayatabad / RMT standard',
    allowedRooms: [1, 2, 3],
    hasGardenOption: false
  },
  {
    id: '10-marla',
    marla: 10,
    title: '10 Marla',
    widthFt: 35,
    pdaRule: '65% max coverage • Front, rear & side setbacks',
    allowedRooms: [1, 2, 3, 4],
    hasGardenOption: true
  }
];

/**
 * Computes exact plot width, depth, and total area in sq.ft based on selected Marla and sq.ft/Marla.
 */
export function getPlotWithDimensions(plotOption, marlaSqFt = 272) {
  const totalArea = Math.round(plotOption.marla * marlaSqFt);
  const widthFt = plotOption.widthFt;
  const depthFt = +(totalArea / widthFt).toFixed(1);
  return {
    ...plotOption,
    marlaSqFt,
    totalArea,
    depthFt,
    dimensions: `${widthFt}' × ${depthFt}'`,
    area: `${totalArea.toLocaleString()} sq.ft`
  };
}
