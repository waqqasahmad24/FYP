const express = require('express');
const feedbackController = require('../controllers/feedbackController');
const { validateRequest, validateUuidParam } = require('../middleware/validateRequest');
const { feedbackInputSchema } = require('../validators/feedbackValidator');
const { paginationQuerySchema } = require('../validators/planValidatorSchemas');

const router = express.Router();

router.post(
  '/',
  validateRequest(feedbackInputSchema, 'body'),
  feedbackController.createFeedback
);

router.get(
  '/:planId',
  validateUuidParam('planId'),
  validateRequest(paginationQuerySchema, 'query'),
  feedbackController.getFeedbackByPlan
);

module.exports = router;
