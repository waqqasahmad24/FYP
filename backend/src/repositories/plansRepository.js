const db = require('../config/db');

async function insertPlansBatch(projectId, requirementId, candidates, client = db) {
  const inserted = [];
  for (const cand of candidates) {
    const res = await client.query(
      `INSERT INTO plans (
        project_id, requirement_id, candidate_index, rank_score,
        feasibility_status, covered_area_sqft, usable_area_sqft, plot_area_sqft,
        floor_plan_data, validation_report, current_version
      ) VALUES (
        $1, $2, $3, $4,
        $5, $6, $7, $8,
        $9::jsonb, $10::jsonb, 1
      )
      RETURNING *`,
      [
        projectId,
        requirementId,
        cand.candidateIndex,
        cand.rankScore,
        cand.validation.status,
        cand.coveredAreaSqft,
        cand.usableAreaSqft,
        cand.plotAreaSqft,
        JSON.stringify(cand.floorPlanData),
        JSON.stringify(cand.validation)
      ]
    );
    inserted.push(res.rows[0]);
  }
  return inserted;
}

async function getPlansByProjectId(projectId, { page = 1, limit = 20 }, client = db) {
  const offset = (page - 1) * limit;
  const countRes = await client.query(
    `SELECT COUNT(*)::int AS total FROM plans WHERE project_id = $1`,
    [projectId]
  );
  const total = countRes.rows[0]?.total || 0;

  const rowsRes = await client.query(
    `SELECT * FROM plans
     WHERE project_id = $1
     ORDER BY rank_score DESC, candidate_index ASC
     LIMIT $2 OFFSET $3`,
    [projectId, limit, offset]
  );

  return {
    plans: rowsRes.rows,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit))
    }
  };
}

async function getPlanById(planId, client = db) {
  const res = await client.query(
    `SELECT * FROM plans WHERE id = $1`,
    [planId]
  );
  return res.rows[0] || null;
}

async function updatePlanData(
  planId,
  { floorPlanData, validationReport, feasibilityStatus, coveredAreaSqft, currentVersion },
  client = db
) {
  const res = await client.query(
    `UPDATE plans
     SET floor_plan_data = $2::jsonb,
         validation_report = $3::jsonb,
         feasibility_status = $4,
         covered_area_sqft = $5,
         current_version = $6,
         updated_at = NOW()
     WHERE id = $1
     RETURNING *`,
    [
      planId,
      JSON.stringify(floorPlanData),
      JSON.stringify(validationReport),
      feasibilityStatus,
      coveredAreaSqft,
      currentVersion
    ]
  );
  return res.rows[0] || null;
}

async function updatePlanValidation(planId, validationReport, client = db) {
  const res = await client.query(
    `UPDATE plans
     SET validation_report = $2::jsonb,
         feasibility_status = $3,
         updated_at = NOW()
     WHERE id = $1
     RETURNING *`,
    [planId, JSON.stringify(validationReport), validationReport.status]
  );
  return res.rows[0] || null;
}

module.exports = {
  insertPlansBatch,
  getPlansByProjectId,
  getPlanById,
  updatePlanData,
  updatePlanValidation
};
