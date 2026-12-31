const requirementsService = require('../services/requirementsService');

async function createOrSaveRequirements(req, res, next) {
  try {
    const result = await requirementsService.saveRequirements(req.body);
    res.status(201).json({
      success: true,
      data: result
    });
  } catch (err) {
    next(err);
  }
}

async function getRequirementsByProject(req, res, next) {
  try {
    const requirements = await requirementsService.getRequirements(req.params.projectId);
    res.status(200).json({
      success: true,
      data: requirements
    });
  } catch (err) {
    next(err);
  }
}

async function updateRequirementsByProject(req, res, next) {
  try {
    const requirements = await requirementsService.updateRequirements(
      req.params.projectId,
      req.body
    );
    res.status(200).json({
      success: true,
      data: requirements
    });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  createOrSaveRequirements,
  getRequirementsByProject,
  updateRequirementsByProject
};
