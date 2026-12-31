const planService = require('../services/planService');

async function generatePlans(req, res, next) {
  try {
    const plans = await planService.generatePlansForProject(
      req.params.projectId,
      req.body.count
    );
    res.status(201).json({
      success: true,
      count: plans.length,
      data: plans
    });
  } catch (err) {
    next(err);
  }
}

async function getPlansByProject(req, res, next) {
  try {
    const result = await planService.listPlansByProject(req.params.projectId, req.query);
    res.status(200).json({
      success: true,
      data: result.plans,
      pagination: result.pagination
    });
  } catch (err) {
    next(err);
  }
}

async function getPlanById(req, res, next) {
  try {
    const plan = await planService.getPlanById(req.params.planId);
    res.status(200).json({
      success: true,
      data: plan
    });
  } catch (err) {
    next(err);
  }
}

async function validatePlan(req, res, next) {
  try {
    const report = await planService.validatePlanById(req.params.planId);
    res.status(200).json({
      success: true,
      data: report
    });
  } catch (err) {
    next(err);
  }
}

async function getPlanRevisions(req, res, next) {
  try {
    const result = await planService.listRevisions(req.params.planId, req.query);
    res.status(200).json({
      success: true,
      data: result.revisions,
      pagination: result.pagination
    });
  } catch (err) {
    next(err);
  }
}

async function getPlanRevisionById(req, res, next) {
  try {
    const revision = await planService.getRevision(req.params.planId, req.params.revisionId);
    res.status(200).json({
      success: true,
      data: revision
    });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  generatePlans,
  getPlansByProject,
  getPlanById,
  validatePlan,
  getPlanRevisions,
  getPlanRevisionById
};
