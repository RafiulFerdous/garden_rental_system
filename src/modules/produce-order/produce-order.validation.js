const { z } = require("zod");
const { ORDER_STATUS } = require("../../constants/order-status");

const orderListQuerySchema = z.object({
  page: z.coerce.number().int().positive().optional(),
  limit: z.coerce.number().int().positive().max(100).optional(),
  status: z
    .enum([
      ORDER_STATUS.PENDING,
      ORDER_STATUS.CONFIRMED,
      ORDER_STATUS.CANCELLED,
      ORDER_STATUS.DELIVERED,
    ])
    .optional(),
});

const createOrderBodySchema = z.object({
  produceId: z.number().int().positive(),
  quantity: z.number().int().positive(),
});

const updateOrderStatusBodySchema = z.object({
  status: z.enum([
    ORDER_STATUS.CONFIRMED,
    ORDER_STATUS.CANCELLED,
    ORDER_STATUS.DELIVERED,
  ]),
});

const orderIdParamsSchema = z.object({
  id: z.coerce.number().int().positive(),
});

const produceOrderListSchema = z.object({
  body: z.object({}),
  params: z.object({}),
  query: orderListQuerySchema,
});

const produceOrderCreateSchema = z.object({
  body: createOrderBodySchema,
  params: z.object({}),
  query: z.object({}),
});

const produceOrderIdSchema = z.object({
  body: z.object({}),
  params: orderIdParamsSchema,
  query: z.object({}),
});

const produceOrderStatusUpdateSchema = z.object({
  body: updateOrderStatusBodySchema,
  params: orderIdParamsSchema,
  query: z.object({}),
});

module.exports = {
  produceOrderListSchema,
  produceOrderCreateSchema,
  produceOrderIdSchema,
  produceOrderStatusUpdateSchema,
};
