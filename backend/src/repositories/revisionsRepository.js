const db = require('../config/db');

async function createRevision(
  {
    planId,
    versionNumber,
    actionType,
    actionPayload,
    previousFloorPlanData,
    newFloorPlanData,
    validationReport,
    changeSummary
  },
  client = db
) {
  const res = await client.query(
    `INSERT INTO plan_revisions (
      plan_id, version_number, action_type, action_payload,
      previous_floor_plan_data, new_floor_plan_data, validation_report, change_summary
    ) VALUES (
      $1, $2, $3, $4::jsonb,
      $5::jsonb, $6::jsonb, $7::jsonb, $8
    )
    RETURNING *`,
    [
      planId,
      versionNumber,
      actionType,
      JSON.stringify(actionPayload || {}),
      JSON.stringify(previousFloorPlanData),
      JSON.stringify(newFloorPlanData),
      JSON.stringify(validationReport || {}),
      changeSummary || ''
    ]
  );
  return res.rows[0];
}

async function getRevisionsByPlanId(planId, { page = 1, limit = 20 }, client = db) {
  const offset = (page - 1) * limit;
  const countRes = await client.query(
    `SELECT COUNT(*)::int AS total FROM plan_revisions WHERE plan_id = $1`,
    [planId]
  );
  const total = countRes.rows[0]?.total || 0;

  const res = await client.query(
    `SELECT * FROM plan_revisions
     WHERE plan_id = $1
     ORDER BY version_number DESC, created_at DESC
     LIMIT $2 OFFSET $3`,
    [planId, limit, offset]
  );

  return {
    revisions: res.rows,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit))
    }
  };
}

async function getRevisionById(planId, revisionId, client = db) {
  const res = await client.query(
    `SELECT * FROM plan_revisions
     WHERE plan_id = $1 AND id = $2`,
    [planId, revisionId]
  );
  return res.rows[0] || null;
}

module.exports = {
  createRevision,
  getRevisionsByPlanId,
  getRevisionById
};
