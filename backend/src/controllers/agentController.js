const aiServiceClient = require('../services/aiServiceClient');
const planService = require('../services/planService');
const modificationService = require('../services/modificationService');

async function handleAgentMessage(req, res, next) {
  try {
    const { planId, message, floorPlanContext } = req.body;
    let context = floorPlanContext || {};

    if (planId && (!context.rooms || context.rooms.length === 0)) {
      const plan = await planService.getPlanById(planId);
      context = plan.floorPlanData;
    }

    const aiResult = await aiServiceClient.interpretArchitecturalInstruction({
      message,
      floorPlanContext: context
    });

    res.status(200).json({
      success: true,
      data: {
        action: aiResult.action,
        adapterNotice: aiResult.adapterNotice
      }
    });
  } catch (err) {
    next(err);
  }
}

async function previewPlanModification(req, res, next) {
  try {
    const preview = await modificationService.previewModification(
      req.params.planId,
      req.body.action || req.body
    );
    res.status(200).json({
      success: true,
      data: preview
    });
  } catch (err) {
    next(err);
  }
}

async function modifyPlan(req, res, next) {
  try {
    const result = await modificationService.applyModification(req.params.planId, req.body);
    res.status(200).json({
      success: true,
      data: result
    });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  handleAgentMessage,
  previewPlanModification,
  modifyPlan
};
