const { z } = require("zod");

const rentalSpaceListQuerySchema = z.object({
  page: z.coerce.number().int().positive().optional(),
  limit: z.coerce.number().int().positive().max(100).optional(),
  location: z.string().trim().min(1).max(180).optional(),
  availability: z
    .enum(["true", "false"])
    .transform((value) => value === "true")
    .optional(),
  minPrice: z.coerce.number().positive().optional(),
  maxPrice: z.coerce.number().positive().optional(),
});

const rentalSpaceBodySchema = z.object({
  vendorId: z.number().int().positive().optional(),
  location: z.string().trim().min(2).max(180),
  size: z.string().trim().min(1).max(100),
  price: z.coerce.number().positive(),
  availability: z.boolean(),
});

const rentalSpaceUpdateBodySchema = rentalSpaceBodySchema.partial().refine(
  (data) => Object.keys(data).length > 0,
  {
    message: "At least one field is required for update",
  }
);

const rentalSpaceIdParamsSchema = z.object({
  id: z.coerce.number().int().positive(),
});

const rentalSpaceCreateSchema = z.object({
  body: rentalSpaceBodySchema,
  params: z.object({}),
  query: z.object({}),
});

const rentalSpaceListSchema = z.object({
  body: z.object({}),
  params: z.object({}),
  query: rentalSpaceListQuerySchema,
});

const rentalSpaceUpdateSchema = z.object({
  body: rentalSpaceUpdateBodySchema,
  params: rentalSpaceIdParamsSchema,
  query: z.object({}),
});

const rentalSpaceIdSchema = z.object({
  body: z.object({}),
  params: rentalSpaceIdParamsSchema,
  query: z.object({}),
});

module.exports = {
  rentalSpaceListSchema,
  rentalSpaceCreateSchema,
  rentalSpaceUpdateSchema,
  rentalSpaceIdSchema,
};
