const { Pool } = require('pg');
const env = require('./env');
const logger = require('../utils/logger');

let pool = new Pool(
  env.databaseUrl
    ? {
        connectionString: env.databaseUrl,
        max: env.pg.max,
        idleTimeoutMillis: 30000,
        connectionTimeoutMillis: 5000
      }
    : {
        host: env.pg.host,
        port: env.pg.port,
        database: env.pg.database,
        user: env.pg.user,
        password: env.pg.password,
        max: env.pg.max,
        idleTimeoutMillis: 30000,
        connectionTimeoutMillis: 5000
      }
);

pool.on('error', (err) => {
  logger.error('Unexpected PostgreSQL pool error', { message: err.message });
});

/**
 * Allows injecting a test Pool (e.g. in-memory pg-mem adapter) during automated tests
 * when a live PostgreSQL instance is not running.
 */
function setPool(customPool) {
  pool = customPool;
}

function getPool() {
  return pool;
}

async function query(text, params = []) {
  return pool.query(text, params);
}

async function withTransaction(callback) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const result = await callback(client);
    await client.query('COMMIT');
    return result;
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

async function testConnection() {
  const res = await pool.query('SELECT NOW() AS now');
  return res.rows[0];
}

module.exports = {
  query,
  withTransaction,
  testConnection,
  getPool,
  setPool
};
