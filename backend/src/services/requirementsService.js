const db = require('../config/db');
const AppError = require('../utils/AppError');
const projectRepo = require('../repositories/projectRepository');
const requirementsRepo = require('../repositories/requirementsRepository');

function normalizePayload(input) {
  return {
    plotWidth: input.plotWidth,
    plotLength: input.plotLength,
    plotSize: input.plotSize,
    plotUnit: input.plotUnit || 'marla',
    marlaSqft: input.marlaSqft || 272,
    bedrooms: input.bedrooms,
    bathrooms: input.bathrooms ?? Math.min(input.bedrooms, 3),
    kitchen: input.kitchen ?? true,
    livingRoom: input.livingRoom ?? true,
    drawingRoom: input.drawingRoom ?? true,
    diningRoom: input.diningRoom ?? false,
    storeRoom: input.storeRoom ?? false,
    wantsGallery: input.wantsGallery ?? true,
    wantsGarden: input.wantsGarden ?? false,
    parking: input.parking || 'car_porch',
    setbacks: input.setbacks || {},
    desiredRoomDimensions: input.desiredRoomDimensions || {},
    roomSizePreferences: input.roomSizePreferences || {},
    otherPreferences: input.otherPreferences || {}
  };
}

function formatRequirementRow(row) {
  if (!row) return null;
  return {
    id: row.id,
    projectId: row.project_id,
    projectName: row.project_name || undefined,
    locationScheme: row.location_scheme || undefined,
    plotWidth: Number(row.plot_width),
    plotLength: Number(row.plot_length),
    plotSize: Number(row.plot_size),
    plotUnit: row.plot_unit,
    marlaSqft: Number(row.marla_sqft),
    bedrooms: Number(row.bedrooms),
    bathrooms: Number(row.bathrooms),
    kitchen: Boolean(row.kitchen),
    livingRoom: Boolean(row.living_room),
    drawingRoom: Boolean(row.drawing_room),
    diningRoom: Boolean(row.dining_room),
    storeRoom: Boolean(row.store_room),
    wantsGallery: Boolean(row.wants_gallery),
    wantsGarden: Boolean(row.wants_garden),
    parking: row.parking,
    setbacks: row.setbacks || {},
    desiredRoomDimensions: row.desired_room_dimensions || {},
    roomSizePreferences: row.room_size_preferences || {},
    otherPreferences: row.other_preferences || {},
    rawPayload: row.raw_payload || {},
    createdAt: row.created_at,
    updatedAt: row.updated_at
  };
}

async function saveRequirements(input) {
  const normalized = normalizePayload(input);

  return db.withTransaction(async (client) => {
    let project = null;
    if (input.projectId) {
      project = await projectRepo.getProjectById(input.projectId, client);
      if (!project) {
        throw new AppError(`Project not found: ${input.projectId}`, 404);
      }
    } else {
      project = await projectRepo.createProject(
        {
          name: input.projectName || `${normalized.plotSize} Marla House Project`,
          locationScheme: input.locationScheme || 'Peshawar (PDA)'
        },
        client
      );
    }

    const row = await requirementsRepo.upsertRequirements(project.id, normalized, input, client);
    return {
      project,
      requirements: formatRequirementRow({
        ...row,
        project_name: project.name,
        location_scheme: project.location_scheme
      })
    };
  });
}

async function getRequirements(projectId) {
  const row = await requirementsRepo.getRequirementsByProjectId(projectId);
  if (!row) {
    throw new AppError(`Requirements not found for project: ${projectId}`, 404);
  }
  return formatRequirementRow(row);
}

async function updateRequirements(projectId, partialInput) {
  const existing = await requirementsRepo.getRequirementsByProjectId(projectId);
  if (!existing) {
    throw new AppError(`Requirements not found for project: ${projectId}`, 404);
  }

  const current = formatRequirementRow(existing);
  const merged = {
    plotWidth: partialInput.plotWidth ?? current.plotWidth,
    plotLength: partialInput.plotLength ?? current.plotLength,
    plotSize: partialInput.plotSize ?? current.plotSize,
    plotUnit: partialInput.plotUnit ?? current.plotUnit,
    marlaSqft: partialInput.marlaSqft ?? current.marlaSqft,
    bedrooms: partialInput.bedrooms ?? current.bedrooms,
    bathrooms: partialInput.bathrooms ?? current.bathrooms,
    kitchen: partialInput.kitchen ?? current.kitchen,
    livingRoom: partialInput.livingRoom ?? current.livingRoom,
    drawingRoom: partialInput.drawingRoom ?? current.drawingRoom,
    diningRoom: partialInput.diningRoom ?? current.diningRoom,
    storeRoom: partialInput.storeRoom ?? current.storeRoom,
    wantsGallery: partialInput.wantsGallery ?? current.wantsGallery,
    wantsGarden: partialInput.wantsGarden ?? current.wantsGarden,
    parking: partialInput.parking ?? current.parking,
    setbacks: { ...(current.setbacks || {}), ...(partialInput.setbacks || {}) },
    desiredRoomDimensions: {
      ...(current.desiredRoomDimensions || {}),
      ...(partialInput.desiredRoomDimensions || {})
    },
    roomSizePreferences: {
      ...(current.roomSizePreferences || {}),
      ...(partialInput.roomSizePreferences || {})
    },
    otherPreferences: {
      ...(current.otherPreferences || {}),
      ...(partialInput.otherPreferences || {})
    }
  };

  const mergedRaw = { ...(current.rawPayload || {}), ...partialInput };
  const row = await requirementsRepo.upsertRequirements(projectId, merged, mergedRaw);
  return formatRequirementRow({
    ...row,
    project_name: existing.project_name,
    location_scheme: existing.location_scheme
  });
}

module.exports = {
  saveRequirements,
  getRequirements,
  updateRequirements,
  formatRequirementRow
};
