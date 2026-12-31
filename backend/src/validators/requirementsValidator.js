const { z } = require('zod');

const setbacksSchema = z
  .object({
    front: z.number().min(0).max(40).optional(),
    rear: z.number().min(0).max(30).optional(),
    left: z.number().min(0).max(20).optional(),
    right: z.number().min(0).max(20).optional()
  })
  .optional()
  .default({});

const roomDimensionPrefSchema = z
  .object({
    width: z.number().positive().optional(),
    length: z.number().positive().optional()
  })
  .passthrough();

const requirementsInputSchema = z.object({
  projectId: z.string().uuid().optional(),
  projectName: z.string().min(1).max(255).optional().default('NakshaAI House Project'),
  locationScheme: z.string().max(255).optional().default('Peshawar (PDA)'),
  plotWidth: z.number().positive().min(12).max(200),
  plotLength: z.number().positive().min(20).max(300),
  plotSize: z.number().positive().min(1).max(100),
  plotUnit: z.enum(['marla', 'kanal', 'sqft']).optional().default('marla'),
  marlaSqft: z.number().positive().min(180).max(300).optional().default(272),
  bedrooms: z.number().int().min(1).max(10),
  bathrooms: z.number().int().min(1).max(10).optional(),
  kitchen: z.boolean().optional().default(true),
  livingRoom: z.boolean().optional().default(true),
  drawingRoom: z.boolean().optional().default(true),
  diningRoom: z.boolean().optional().default(false),
  storeRoom: z.boolean().optional().default(false),
  wantsGallery: z.boolean().optional().default(true),
  wantsGarden: z.boolean().optional().default(false),
  parking: z.string().max(64).optional().default('car_porch'),
  setbacks: setbacksSchema,
  desiredRoomDimensions: z.record(z.string(), roomDimensionPrefSchema).optional().default({}),
  roomSizePreferences: z.record(z.string(), z.any()).optional().default({}),
  otherPreferences: z.record(z.string(), z.any()).optional().default({})
});

const requirementsUpdateSchema = requirementsInputSchema.partial();

module.exports = {
  requirementsInputSchema,
  requirementsUpdateSchema
};
