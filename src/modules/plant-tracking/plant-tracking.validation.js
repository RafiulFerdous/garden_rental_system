const { z } = require("zod");
const { PLANT_HEALTH_STATUSES } = require("../../constants/plant-health-status");
const { PLANT_GROWTH_STAGES } = require("../../constants/plant-growth-stage");

const healthStatusEnum = z.enum(PLANT_HEALTH_STATUSES);
const growthStageEnum = z.enum(PLANT_GROWTH_STAGES);

const plantListQuerySchema = z.object({
  page: z.coerce.number().int().positive().optional(),
  limit: z.coerce.number().int().positive().max(100).optional(),
  rentalBookingId: z.coerce.number().int().positive().optional(),
  healthStatus: healthStatusEnum.optional(),
  growthStage: growthStageEnum.optional(),
  search: z.string().trim().min(1).max(120).optional(),
});

const plantBodySchema = z.object({
  rentalBookingId: z.number().int().positive(),
  name: z.string().trim().min(2).max(120),
  species: z.string().trim().min(2).max(120),
  growthStage: growthStageEnum,
  healthStatus: healthStatusEnum,
  plantedAt: z.coerce.date(),
  expectedHarvestDate: z.coerce.date().optional(),
  actualHarvestDate: z.coerce.date().optional(),
  notes: z.string().trim().max(1000).optional(),
});

const plantUpdateBodySchema = plantBodySchema.partial().refine(
  (data) => Object.keys(data).length > 0,
  { message: "At least one field is required for update" }
);

const plantTrackingLogBodySchema = z.object({
  growthStage: growthStageEnum,
  healthStatus: healthStatusEnum,
  heightCm: z.coerce.number().positive().max(10000).optional(),
  logDate: z.coerce.date(),
  notes: z.string().trim().max(1000).optional(),
});

const plantIdParamsSchema = z.object({
  id: z.coerce.number().int().positive(),
});

const plantListSchema = z.object({
  body: z.object({}),
  params: z.object({}),
  query: plantListQuerySchema,
});

const plantCreateSchema = z.object({
  body: plantBodySchema,
  params: z.object({}),
  query: z.object({}),
});

const plantUpdateSchema = z.object({
  body: plantUpdateBodySchema,
  params: plantIdParamsSchema,
  query: z.object({}),
});

const plantIdSchema = z.object({
  body: z.object({}),
  params: plantIdParamsSchema,
  query: z.object({}),
});

const plantTrackingLogCreateSchema = z.object({
  body: plantTrackingLogBodySchema,
  params: plantIdParamsSchema,
  query: z.object({}),
});

module.exports = {
  plantListSchema,
  plantCreateSchema,
  plantUpdateSchema,
  plantIdSchema,
  plantTrackingLogCreateSchema,
};
