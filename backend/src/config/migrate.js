const fs = require('fs');
const path = require('path');
const db = require('./db');
const logger = require('../utils/logger');

async function runMigrations() {
  const schemaPath = path.resolve(__dirname, '../../../database/schema.sql');
  const sql = fs.readFileSync(schemaPath, 'utf8');
  await db.query(sql);
  logger.info('PostgreSQL schema/migrations applied successfully.');
}

if (require.main === module) {
  runMigrations()
    .then(() => process.exit(0))
    .catch((err) => {
      logger.error('Migration failed', { message: err.message });
      process.exit(1);
    });
}

module.exports = { runMigrations };
