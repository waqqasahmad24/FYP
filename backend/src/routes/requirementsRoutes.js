const express = require('express');
const requirementsController = require('../controllers/requirementsController');
const { validateRequest, validateUuidParam } = require('../middleware/validateRequest');
const {
  requirementsInputSchema,
  requirementsUpdateSchema
} = require('../validators/requirementsValidator');

const router = express.Router();

router.post(
  '/',
  validateRequest(requirementsInputSchema, 'body'),
  requirementsController.createOrSaveRequirements
);

router.get(
  '/:projectId',
  validateUuidParam('projectId'),
  requirementsController.getRequirementsByProject
);

router.put(
  '/:projectId',
  validateUuidParam('projectId'),
  validateRequest(requirementsUpdateSchema, 'body'),
  requirementsController.updateRequirementsByProject
);

module.exports = router;
