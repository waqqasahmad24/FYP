const db = require('../config/db');

async function createFeedback({ projectId, planId, rating, comment, category, metadata }, client = db) {
  const res = await client.query(
    `INSERT INTO feedback (project_id, plan_id, rating, comment, category, metadata)
     VALUES ($1, $2, $3, $4, $5, $6::jsonb)
     RETURNING *`,
    [projectId, planId, rating, comment, category, JSON.stringify(metadata || {})]
  );
  return res.rows[0];
}

async function getFeedbackByPlanId(planId, { page = 1, limit = 20 }, client = db) {
  const offset = (page - 1) * limit;
  const countRes = await client.query(
    `SELECT COUNT(*)::int AS total FROM feedback WHERE plan_id = $1`,
    [planId]
  );
  const total = countRes.rows[0]?.total || 0;

  const res = await client.query(
    `SELECT * FROM feedback
     WHERE plan_id = $1
     ORDER BY created_at DESC
     LIMIT $2 OFFSET $3`,
    [planId, limit, offset]
  );

  return {
    feedback: res.rows,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit))
    }
  };
}

module.exports = {
  createFeedback,
  getFeedbackByPlanId
};
