const express = require('express');
const plansController = require('../controllers/plansController');
const { validateRequest, validateUuidParam } = require('../middleware/validateRequest');
const { aiAndGenerateLimiter } = require('../middleware/rateLimiter');
const {
  generatePlansSchema,
  paginationQuerySchema
} = require('../validators/planValidatorSchemas');

const router = express.Router();

router.post(
  '/projects/:projectId/generate',
  aiAndGenerateLimiter,
  validateUuidParam('projectId'),
  validateRequest(generatePlansSchema, 'body'),
  plansController.generatePlans
);

router.get(
  '/projects/:projectId',
  validateUuidParam('projectId'),
  validateRequest(paginationQuerySchema, 'query'),
  plansController.getPlansByProject
);

router.get(
  '/:planId/revisions/:revisionId',
  validateUuidParam('planId'),
  validateUuidParam('revisionId'),
  plansController.getPlanRevisionById
);

router.get(
  '/:planId/revisions',
  validateUuidParam('planId'),
  validateRequest(paginationQuerySchema, 'query'),
  plansController.getPlanRevisions
);

router.post(
  '/:planId/validate',
  validateUuidParam('planId'),
  plansController.validatePlan
);

router.get(
  '/:planId',
  validateUuidParam('planId'),
  plansController.getPlanById
);

module.exports = router;
