const db = require('../config/db');

async function createProject({ name, locationScheme = 'Peshawar (PDA)' }, client = db) {
  const result = await client.query(
    `INSERT INTO projects (name, location_scheme)
     VALUES ($1, $2)
     RETURNING *`,
    [name, locationScheme]
  );
  return result.rows[0];
}

async function getProjectById(projectId, client = db) {
  const result = await client.query(
    `SELECT * FROM projects WHERE id = $1`,
    [projectId]
  );
  return result.rows[0] || null;
}

module.exports = {
  createProject,
  getProjectById
};
