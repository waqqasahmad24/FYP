const env = require('../config/env');
const logger = require('../utils/logger');
const AppError = require('../utils/AppError');
const { aiActionSchema } = require('../validators/aiActionValidator');

/**
 * Node.js -> Python FastAPI AI Service Client
 * All AI outputs are strictly validated against Zod before returning to callers.
 */
async function interpretArchitecturalInstruction({ message, floorPlanContext = {} }) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), env.aiServiceTimeoutMs);

  let response;
  try {
    response = await fetch(`${env.aiServiceUrl}/predict`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        message,
        rooms: (floorPlanContext.rooms || []).map((r) => ({
          id: r.id,
          name: r.name,
          type: r.type,
          width: r.width,
          length: r.length,
          x: r.x,
          y: r.y
        })),
        plot: floorPlanContext.plot || null
      }),
      signal: controller.signal
    });
  } catch (err) {
    clearTimeout(timer);
    if (err.name === 'AbortError') {
      logger.warn('FastAPI AI service timed out', { url: env.aiServiceUrl });
      throw new AppError('AI service timed out. Please ensure the Python FastAPI service is running.', 504);
    }
    logger.warn('FastAPI AI service unreachable', { message: err.message });
    throw new AppError(
      'AI service is unreachable. Start the Python FastAPI server on ' + env.aiServiceUrl,
      503
    );
  } finally {
    clearTimeout(timer);
  }

  if (!response.ok) {
    const bodyText = await response.text().catch(() => '');
    throw new AppError(
      `AI service returned HTTP ${response.status}`,
      response.status === 422 ? 400 : 502,
      bodyText ? { upstream: bodyText.slice(0, 300) } : null
    );
  }

  const rawData = await response.json();

  if (rawData.rejected) {
    throw new AppError(
      rawData.explanation || 'Instruction is outside NakshaAI architectural capabilities.',
      400,
      { supportedIntents: ['RESIZE_ROOM', 'MOVE_ROOM', 'ADD_ROOM', 'REMOVE_ROOM'] }
    );
  }

  const parsed = aiActionSchema.safeParse(rawData);
  if (!parsed.success) {
    logger.error('AI service returned invalid action payload', { issues: parsed.error.issues });
    throw new AppError('AI service output failed schema validation.', 502, {
      issues: parsed.error.issues.map((i) => ({ path: i.path.join('.'), message: i.message }))
    });
  }

  return {
    action: parsed.data,
    adapterNotice: rawData.modelInfo || {
      mode: 'development_adapter',
      trainedModelLoaded: false
    }
  };
}

module.exports = {
  interpretArchitecturalInstruction
};
