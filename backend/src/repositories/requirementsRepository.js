const db = require('../config/db');

async function upsertRequirements(projectId, data, rawPayload, client = db) {
  const existing = await client.query(
    `SELECT id FROM requirements WHERE project_id = $1`,
    [projectId]
  );

  if (existing.rows.length > 0) {
    const result = await client.query(
      `UPDATE requirements SET
        plot_width = $2,
        plot_length = $3,
        plot_size = $4,
        plot_unit = $5,
        marla_sqft = $6,
        bedrooms = $7,
        bathrooms = $8,
        kitchen = $9,
        living_room = $10,
        drawing_room = $11,
        dining_room = $12,
        store_room = $13,
        wants_gallery = $14,
        wants_garden = $15,
        parking = $16,
        setbacks = $17::jsonb,
        desired_room_dimensions = $18::jsonb,
        room_size_preferences = $19::jsonb,
        other_preferences = $20::jsonb,
        raw_payload = $21::jsonb,
        updated_at = NOW()
      WHERE project_id = $1
      RETURNING *`,
      [
        projectId,
        data.plotWidth,
        data.plotLength,
        data.plotSize,
        data.plotUnit,
        data.marlaSqft,
        data.bedrooms,
        data.bathrooms,
        data.kitchen,
        data.livingRoom,
        data.drawingRoom,
        data.diningRoom,
        data.storeRoom,
        data.wantsGallery,
        data.wantsGarden,
        data.parking,
        JSON.stringify(data.setbacks || {}),
        JSON.stringify(data.desiredRoomDimensions || {}),
        JSON.stringify(data.roomSizePreferences || {}),
        JSON.stringify(data.otherPreferences || {}),
        JSON.stringify(rawPayload || {})
      ]
    );
    return result.rows[0];
  }

  const result = await client.query(
    `INSERT INTO requirements (
      project_id, plot_width, plot_length, plot_size, plot_unit, marla_sqft,
      bedrooms, bathrooms, kitchen, living_room, drawing_room, dining_room, store_room,
      wants_gallery, wants_garden, parking, setbacks, desired_room_dimensions,
      room_size_preferences, other_preferences, raw_payload
    ) VALUES (
      $1, $2, $3, $4, $5, $6,
      $7, $8, $9, $10, $11, $12, $13,
      $14, $15, $16, $17::jsonb, $18::jsonb,
      $19::jsonb, $20::jsonb, $21::jsonb
    )
    RETURNING *`,
    [
      projectId,
      data.plotWidth,
      data.plotLength,
      data.plotSize,
      data.plotUnit,
      data.marlaSqft,
      data.bedrooms,
      data.bathrooms,
      data.kitchen,
      data.livingRoom,
      data.drawingRoom,
      data.diningRoom,
      data.storeRoom,
      data.wantsGallery,
      data.wantsGarden,
      data.parking,
      JSON.stringify(data.setbacks || {}),
      JSON.stringify(data.desiredRoomDimensions || {}),
      JSON.stringify(data.roomSizePreferences || {}),
      JSON.stringify(data.otherPreferences || {}),
      JSON.stringify(rawPayload || {})
    ]
  );
  return result.rows[0];
}

async function getRequirementsByProjectId(projectId, client = db) {
  const result = await client.query(
    `SELECT r.*, p.name AS project_name, p.location_scheme
     FROM requirements r
     JOIN projects p ON p.id = r.project_id
     WHERE r.project_id = $1`,
    [projectId]
  );
  return result.rows[0] || null;
}

module.exports = {
  upsertRequirements,
  getRequirementsByProjectId
};
