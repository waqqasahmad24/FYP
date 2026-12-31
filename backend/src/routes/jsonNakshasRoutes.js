const express = require('express');
const jsonRepo = require('../repositories/jsonNakshaRepository');
const { validateFloorPlan } = require('../engines/validationEngine');
const AppError = require('../utils/AppError');

const router = express.Router();

// GET /api/nakshas?marla=5&status=feasible
router.get('/', (req, res) => {
  const data = jsonRepo.findNakshas({
    marla: req.query.marla,
    status: req.query.status
  });
  res.status(200).json({
    success: true,
    source: 'database/nakshas.json',
    count: data.length,
    data
  });
});

// GET /api/nakshas/:id
router.get('/:id', (req, res, next) => {
  const item = jsonRepo.findById(req.params.id);
  if (!item) {
    return next(new AppError(`Naksha not found in nakshas.json: ${req.params.id}`, 404));
  }
  return res.status(200).json({
    success: true,
    source: 'database/nakshas.json',
    data: item
  });
});

// POST /api/nakshas — Validate and append a Naksha document to database/nakshas.json
router.post('/', (req, res, next) => {
  const body = req.body || {};
  if (!body.floorPlanData) {
    return next(new AppError('floorPlanData is required to save a Naksha.', 400));
  }
  const validation = validateFloorPlan(body.floorPlanData, body.requirements || {});
  const saved = jsonRepo.saveNaksha({
    name: body.name || 'Custom Saved Naksha',
    plotSizeMarla: body.plotSizeMarla || body.floorPlanData.plot?.size || 5,
    marlaSqft: body.marlaSqft || body.floorPlanData.plot?.marlaSqft || 272,
    requirements: body.requirements || {},
    feasibilityStatus: validation.status,
    coveredAreaSqft: validation.metrics.coveredAreaSqft,
    usableAreaSqft: validation.metrics.usableAreaSqft,
    plotAreaSqft: validation.metrics.plotAreaSqft,
    floorPlanData: body.floorPlanData,
    validationReport: validation,
    rankScore: body.rankScore || (validation.status === 'feasible' ? 92 : 65),
    currentVersion: 1,
    tags: body.tags || ['saved', 'json-store']
  });

  return res.status(201).json({
    success: true,
    source: 'database/nakshas.json',
    data: saved
  });
});

module.exports = router;
