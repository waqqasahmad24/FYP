const express = require('express');
const agentController = require('../controllers/agentController');
const { validateRequest, validateUuidParam } = require('../middleware/validateRequest');
const { aiAndGenerateLimiter } = require('../middleware/rateLimiter');
const {
  aiAgentMessageSchema,
  planModifyRequestSchema
} = require('../validators/aiActionValidator');

const router = express.Router();

router.post(
  '/message',
  aiAndGenerateLimiter,
  validateRequest(aiAgentMessageSchema, 'body'),
  agentController.handleAgentMessage
);

router.post(
  '/plans/:planId/preview',
  aiAndGenerateLimiter,
  validateUuidParam('planId'),
  agentController.previewPlanModification
);

router.post(
  '/plans/:planId/modify',
  aiAndGenerateLimiter,
  validateUuidParam('planId'),
  validateRequest(planModifyRequestSchema, 'body'),
  agentController.modifyPlan
);

module.exports = router;
