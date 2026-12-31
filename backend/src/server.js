const env = require('./config/env');
const db = require('./config/db');
const logger = require('./utils/logger');
const { createApp } = require('./app');

async function startServer() {
  const app = createApp();

  try {
    await db.testConnection();
    logger.info('Connected to PostgreSQL database.');
  } catch (err) {
    logger.warn('PostgreSQL is not reachable yet. Server will still start and report 503 on DB endpoints.', {
      message: err.message
    });
  }

  app.listen(env.port, () => {
    logger.info(`NakshaAI Backend listening on http://localhost:${env.port}`);
  });
}

startServer();
