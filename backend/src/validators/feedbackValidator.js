const { z } = require('zod');

const feedbackInputSchema = z.object({
  projectId: z.string().uuid(),
  planId: z.string().uuid(),
  rating: z.number().int().min(1).max(5),
  comment: z.string().max(2000).optional().default(''),
  category: z.string().max(64).optional().default('general'),
  metadata: z.record(z.string(), z.any()).optional().default({})
});

module.exports = {
  feedbackInputSchema
};
