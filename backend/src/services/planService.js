const db = require('../config/db');
const AppError = require('../utils/AppError');
const projectRepo = require('../repositories/projectRepository');
const requirementsRepo = require('../repositories/requirementsRepository');
const plansRepo = require('../repositories/plansRepository');
const revisionsRepo = require('../repositories/revisionsRepository');
const { formatRequirementRow } = require('./requirementsService');
const { generateFloorPlanCandidates } = require('../engines/floorPlanEngine');
const { validateFloorPlan } = require('../engines/validationEngine');

function formatPlanRow(row) {
  if (!row) return null;
  return {
    id: row.id,
    projectId: row.project_id,
    requirementId: row.requirement_id,
    candidateIndex: Number(row.candidate_index),
    rankScore: Number(row.rank_score),
    feasibilityStatus: row.feasibility_status,
    coveredAreaSqft: Number(row.covered_area_sqft),
    usableAreaSqft: Number(row.usable_area_sqft),
    plotAreaSqft: Number(row.plot_area_sqft),
    floorPlanData: row.floor_plan_data,
    validationReport: row.validation_report,
    currentVersion: Number(row.current_version),
    createdAt: row.created_at,
    updatedAt: row.updated_at
  };
}

function formatRevisionRow(row) {
  if (!row) return null;
  return {
    id: row.id,
    planId: row.plan_id,
    versionNumber: Number(row.version_number),
    actionType: row.action_type,
    actionPayload: row.action_payload,
    previousFloorPlanData: row.previous_floor_plan_data,
    newFloorPlanData: row.new_floor_plan_data,
    validationReport: row.validation_report,
    changeSummary: row.change_summary,
    createdAt: row.created_at
  };
}

async function generatePlansForProject(projectId, count = 10) {
  const project = await projectRepo.getProjectById(projectId);
  if (!project) {
    throw new AppError(`Project not found: ${projectId}`, 404);
  }

  const reqRow = await requirementsRepo.getRequirementsByProjectId(projectId);
  if (!reqRow) {
    throw new AppError(`Requirements not found for project: ${projectId}`, 404);
  }

  const requirements = formatRequirementRow(reqRow);
  const candidates = generateFloorPlanCandidates(requirements, count);

  const insertedRows = await db.withTransaction(async (client) => {
    return plansRepo.insertPlansBatch(projectId, reqRow.id, candidates, client);
  });

  return insertedRows.map(formatPlanRow);
}

async function listPlansByProject(projectId, pagination) {
  const project = await projectRepo.getProjectById(projectId);
  if (!project) {
    throw new AppError(`Project not found: ${projectId}`, 404);
  }
  const { plans, pagination: meta } = await plansRepo.getPlansByProjectId(projectId, pagination);
  return {
    plans: plans.map(formatPlanRow),
    pagination: meta
  };
}

async function getPlanById(planId) {
  const row = await plansRepo.getPlanById(planId);
  if (!row) {
    throw new AppError(`Plan not found: ${planId}`, 404);
  }
  return formatPlanRow(row);
}

async function validatePlanById(planId) {
  const row = await plansRepo.getPlanById(planId);
  if (!row) {
    throw new AppError(`Plan not found: ${planId}`, 404);
  }

  const reqRow = row.project_id
    ? await requirementsRepo.getRequirementsByProjectId(row.project_id)
    : null;
  const requirements = reqRow ? formatRequirementRow(reqRow) : {};

  const report = validateFloorPlan(row.floor_plan_data, requirements);
  const updated = await plansRepo.updatePlanValidation(planId, report);
  return {
    planId: updated.id,
    feasibilityStatus: updated.feasibility_status,
    validationReport: report
  };
}

async function listRevisions(planId, pagination) {
  const plan = await plansRepo.getPlanById(planId);
  if (!plan) {
    throw new AppError(`Plan not found: ${planId}`, 404);
  }
  const { revisions, pagination: meta } = await revisionsRepo.getRevisionsByPlanId(planId, pagination);
  return {
    revisions: revisions.map(formatRevisionRow),
    pagination: meta
  };
}

async function getRevision(planId, revisionId) {
  const rev = await revisionsRepo.getRevisionById(planId, revisionId);
  if (!rev) {
    throw new AppError(`Revision not found: ${revisionId}`, 404);
  }
  return formatRevisionRow(rev);
}

module.exports = {
  generatePlansForProject,
  listPlansByProject,
  getPlanById,
  validatePlanById,
  listRevisions,
  getRevision,
  formatPlanRow,
  formatRevisionRow
};
