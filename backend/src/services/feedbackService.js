const AppError = require('../utils/AppError');
const projectRepo = require('../repositories/projectRepository');
const plansRepo = require('../repositories/plansRepository');
const feedbackRepo = require('../repositories/feedbackRepository');

function formatFeedbackRow(row) {
  return {
    id: row.id,
    projectId: row.project_id,
    planId: row.plan_id,
    rating: Number(row.rating),
    comment: row.comment,
    category: row.category,
    metadata: row.metadata || {},
    createdAt: row.created_at
  };
}

async function submitFeedback(input) {
  const project = await projectRepo.getProjectById(input.projectId);
  if (!project) {
    throw new AppError(`Project not found: ${input.projectId}`, 404);
  }
  const plan = await plansRepo.getPlanById(input.planId);
  if (!plan) {
    throw new AppError(`Plan not found: ${input.planId}`, 404);
  }

  const row = await feedbackRepo.createFeedback(input);
  return formatFeedbackRow(row);
}

async function getFeedbackForPlan(planId, pagination) {
  const plan = await plansRepo.getPlanById(planId);
  if (!plan) {
    throw new AppError(`Plan not found: ${planId}`, 404);
  }
  const { feedback, pagination: meta } = await feedbackRepo.getFeedbackByPlanId(planId, pagination);
  return {
    feedback: feedback.map(formatFeedbackRow),
    pagination: meta
  };
}

module.exports = {
  submitFeedback,
  getFeedbackForPlan
};
