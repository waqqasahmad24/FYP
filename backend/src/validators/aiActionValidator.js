const { z } = require('zod');

const SUPPORTED_INTENTS = ['RESIZE_ROOM', 'MOVE_ROOM', 'ADD_ROOM', 'REMOVE_ROOM'];

const aiAgentMessageSchema = z.object({
  planId: z.string().uuid().optional(),
  message: z.string().min(2).max(1000),
  floorPlanContext: z.record(z.string(), z.any()).optional()
});

const aiActionSchema = z.object({
  intent: z.enum(SUPPORTED_INTENTS),
  roomId: z.string().min(1).max(100).optional(),
  parameters: z
    .object({
      widthChange: z.number().min(-20).max(20).optional(),
      lengthChange: z.number().min(-20).max(20).optional(),
      deltaX: z.number().min(-50).max(50).optional(),
      deltaY: z.number().min(-50).max(50).optional(),
      targetZone: z.enum(['front', 'rear', 'left', 'right', 'middle']).optional(),
      roomType: z
        .enum(['bedroom', 'bathroom', 'kitchen', 'lounge', 'drawing', 'dining', 'store'])
        .optional(),
      roomName: z.string().min(1).max(100).optional(),
      width: z.number().min(3).max(40).optional(),
      length: z.number().min(3).max(40).optional(),
      nearRoomId: z.string().max(100).optional()
    })
    .passthrough(),
  requiresConfirmation: z.boolean().optional().default(true),
  explanation: z.string().max(500).optional()
});

const planModifyRequestSchema = z.object({
  action: aiActionSchema,
  confirmed: z.boolean().optional().default(false)
});

module.exports = {
  SUPPORTED_INTENTS,
  aiAgentMessageSchema,
  aiActionSchema,
  planModifyRequestSchema
};
