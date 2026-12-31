const db = require('../config/db');
const env = require('../config/env');

async function getHealth(_req, res) {
  let dbStatus = 'disconnected';
  try {
    await db.testConnection();
    dbStatus = 'connected';
  } catch {
    dbStatus = 'unavailable';
  }

  let aiStatus = 'unavailable';
  try {
    const controller = new AbortController();
    const t = setTimeout(() => controller.abort(), 1500);
    const resp = await fetch(`${env.aiServiceUrl}/health`, { signal: controller.signal });
    clearTimeout(t);
    if (resp.ok) aiStatus = 'connected';
  } catch {
    aiStatus = 'unavailable';
  }

  const healthy = dbStatus === 'connected';
  res.status(healthy ? 200 : 503).json({
    success: healthy,
    service: 'NakshaAI Backend API',
    timestamp: new Date().toISOString(),
    dependencies: {
      postgresql: dbStatus,
      aiService: aiStatus
    }
  });
}

module.exports = { getHealth };
