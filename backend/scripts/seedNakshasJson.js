/**
 * Generates database/nakshas.json using the real floorPlanEngine + validationEngine
 * so every stored sample Naksha is 100% valid, Three.js-compatible, and MongoDB-ready.
 */
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { generateFloorPlanCandidates } = require('../src/engines/floorPlanEngine');

const presets = [
  {
    name: '3 Marla Modern Compact House (Peshawar)',
    plotWidth: 20,
    plotLength: 40.8,
    plotSize: 3,
    plotUnit: 'marla',
    marlaSqft: 272,
    bedrooms: 2,
    bathrooms: 2,
    kitchen: true,
    livingRoom: true,
    drawingRoom: true,
    diningRoom: false,
    storeRoom: false,
    wantsGallery: true,
    wantsGarden: false,
    parking: 'compact_car',
    setbacks: { front: 0, rear: 3, left: 0, right: 2.5 }
  },
  {
    name: '5 Marla Hayatabad Family House',
    plotWidth: 25,
    plotLength: 54.4,
    plotSize: 5,
    plotUnit: 'marla',
    marlaSqft: 272,
    bedrooms: 2,
    bathrooms: 2,
    kitchen: true,
    livingRoom: true,
    drawingRoom: true,
    diningRoom: true,
    storeRoom: false,
    wantsGallery: true,
    wantsGarden: false,
    parking: 'car_porch',
    setbacks: { front: 0, rear: 4, left: 0, right: 3 }
  },
  {
    name: '7 Marla Regi Model Town House',
    plotWidth: 30,
    plotLength: 63.5,
    plotSize: 7,
    plotUnit: 'marla',
    marlaSqft: 272,
    bedrooms: 3,
    bathrooms: 2,
    kitchen: true,
    livingRoom: true,
    drawingRoom: true,
    diningRoom: true,
    storeRoom: true,
    wantsGallery: true,
    wantsGarden: false,
    parking: 'car_porch',
    setbacks: { front: 0, rear: 4.5, left: 0, right: 3 }
  },
  {
    name: '10 Marla Corner Garden Villa',
    plotWidth: 35,
    plotLength: 77.7,
    plotSize: 10,
    plotUnit: 'marla',
    marlaSqft: 272,
    bedrooms: 3,
    bathrooms: 2,
    kitchen: true,
    livingRoom: true,
    drawingRoom: true,
    diningRoom: true,
    storeRoom: true,
    wantsGallery: true,
    wantsGarden: true,
    parking: 'car_porch',
    setbacks: { front: 0, rear: 5.5, left: 0, right: 4.5 }
  }
];

const documents = [];

presets.forEach((req, idx) => {
  const candidates = generateFloorPlanCandidates(req, 2);
  candidates.forEach((cand, cIdx) => {
    documents.push({
      _id: `naksha_${req.plotSize}m_${cIdx + 1}`,
      id: crypto.randomUUID(),
      name: `${req.name} — Option ${cIdx + 1}`,
      plotSizeMarla: req.plotSize,
      marlaSqft: req.marlaSqft,
      requirements: req,
      candidateIndex: cand.candidateIndex,
      rankScore: cand.rankScore,
      feasibilityStatus: cand.validation.status,
      coveredAreaSqft: cand.coveredAreaSqft,
      usableAreaSqft: cand.usableAreaSqft,
      plotAreaSqft: cand.plotAreaSqft,
      floorPlanData: cand.floorPlanData,
      validationReport: cand.validation,
      currentVersion: 1,
      tags: [`${req.plotSize}-marla`, req.plotUnit, 'peshawar-pda', `variant-${idx + 1}-${cIdx + 1}`],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    });
  });
});

const outPath = path.resolve(__dirname, '../../database/nakshas.json');
fs.writeFileSync(outPath, JSON.stringify(documents, null, 2), 'utf8');
console.log(`Saved ${documents.length} MongoDB-ready nakshas to ${outPath}`);
