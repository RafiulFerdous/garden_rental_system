const { z } = require("zod");

const produceListQuerySchema = z.object({
  page: z.coerce.number().int().positive().optional(),
  limit: z.coerce.number().int().positive().max(100).optional(),
  search: z.string().trim().min(1).max(120).optional(),
  category: z.string().trim().min(1).max(80).optional(),
  minPrice: z.coerce.number().positive().optional(),
  maxPrice: z.coerce.number().positive().optional(),
});

const produceBodySchema = z.object({
  vendorId: z.number().int().positive().optional(),
  name: z.string().trim().min(2).max(120),
  description: z.string().trim().min(3).max(500),
  price: z.coerce.number().positive(),
  category: z.string().trim().min(2).max(80),
  certificationStatus: z.string().trim().min(2).max(60),
  availableQuantity: z.number().int().nonnegative(),
});

const produceUpdateBodySchema = produceBodySchema.partial().refine(
  (data) => Object.keys(data).length > 0,
  { message: "At least one field is required for update" }
);

const produceIdParamsSchema = z.object({
  id: z.coerce.number().int().positive(),
});

const harvestBodySchema = z.object({
  quantity: z.number().int().positive(),
  harvestDate: z.coerce.date(),
  notes: z.string().trim().max(500).optional(),
});

const produceListSchema = z.object({
  body: z.object({}),
  params: z.object({}),
  query: produceListQuerySchema,
});

const produceCreateSchema = z.object({
  body: produceBodySchema,
  params: z.object({}),
  query: z.object({}),
});

const produceUpdateSchema = z.object({
  body: produceUpdateBodySchema,
  params: produceIdParamsSchema,
  query: z.object({}),
});

const produceIdSchema = z.object({
  body: z.object({}),
  params: produceIdParamsSchema,
  query: z.object({}),
});

const harvestCreateSchema = z.object({
  body: harvestBodySchema,
  params: produceIdParamsSchema,
  query: z.object({}),
});

module.exports = {
  produceListSchema,
  produceCreateSchema,
  produceUpdateSchema,
  produceIdSchema,
  harvestCreateSchema,
};
