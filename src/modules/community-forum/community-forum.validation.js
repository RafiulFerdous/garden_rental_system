const { z } = require("zod");
const { FORUM_CATEGORIES } = require("../../constants/forum-category");

const communityPostListQuerySchema = z.object({
  page: z.coerce.number().int().positive().optional(),
  limit: z.coerce.number().int().positive().max(100).optional(),
  search: z.string().trim().min(1).max(120).optional(),
  category: z.enum(FORUM_CATEGORIES).optional(),
});

const communityPostBodySchema = z.object({
  title: z.string().trim().min(5).max(150),
  category: z.enum(FORUM_CATEGORIES),
  postContent: z.string().trim().min(10).max(5000),
});

const communityPostUpdateBodySchema = communityPostBodySchema
  .partial()
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field is required for update",
  });

const communityPostIdParamsSchema = z.object({
  id: z.coerce.number().int().positive(),
});

const communityPostListSchema = z.object({
  body: z.object({}),
  params: z.object({}),
  query: communityPostListQuerySchema,
});

const communityPostCreateSchema = z.object({
  body: communityPostBodySchema,
  params: z.object({}),
  query: z.object({}),
});

const communityPostUpdateSchema = z.object({
  body: communityPostUpdateBodySchema,
  params: communityPostIdParamsSchema,
  query: z.object({}),
});

const communityPostIdSchema = z.object({
  body: z.object({}),
  params: communityPostIdParamsSchema,
  query: z.object({}),
});

module.exports = {
  communityPostListSchema,
  communityPostCreateSchema,
  communityPostUpdateSchema,
  communityPostIdSchema,
};
