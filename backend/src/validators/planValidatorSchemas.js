const { z } = require('zod');

const generatePlansSchema = z.object({
  count: z.number().int().min(1).max(30).optional().default(10)
});

const paginationQuerySchema = z.object({
  page: z.coerce.number().int().min(1).optional().default(1),
  limit: z.coerce.number().int().min(1).max(50).optional().default(20)
});

module.exports = {
  generatePlansSchema,
  paginationQuerySchema
};
