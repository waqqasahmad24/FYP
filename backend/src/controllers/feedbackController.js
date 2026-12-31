const feedbackService = require('../services/feedbackService');

async function createFeedback(req, res, next) {
  try {
    const feedback = await feedbackService.submitFeedback(req.body);
    res.status(201).json({
      success: true,
      data: feedback
    });
  } catch (err) {
    next(err);
  }
}

async function getFeedbackByPlan(req, res, next) {
  try {
    const result = await feedbackService.getFeedbackForPlan(req.params.planId, req.query);
    res.status(200).json({
      success: true,
      data: result.feedback,
      pagination: result.pagination
    });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  createFeedback,
  getFeedbackByPlan
};
