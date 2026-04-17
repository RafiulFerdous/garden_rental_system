const { z } = require("zod");
const { MARKETPLACE_CATEGORIES } = require("../../constants/marketplace-category");
const { MARKETPLACE_LISTING_STATUS } = require("../../constants/marketplace-listing-status");
const { MARKETPLACE_ORDER_STATUS } = require("../../constants/marketplace-order-status");
const {
  MARKETPLACE_TRANSACTION_TYPES,
  MARKETPLACE_PAYMENT_METHODS,
} = require("../../constants/marketplace-transaction-type");
const { MARKETPLACE_PAYMENT_STATUS } = require("../../constants/marketplace-payment-status");

const categoryEnum = z.enum(MARKETPLACE_CATEGORIES);
const listingStatusEnum = z.enum([
  MARKETPLACE_LISTING_STATUS.ACTIVE,
  MARKETPLACE_LISTING_STATUS.SOLD_OUT,
  MARKETPLACE_LISTING_STATUS.INACTIVE,
]);
const orderStatusEnum = z.enum([
  MARKETPLACE_ORDER_STATUS.PENDING,
  MARKETPLACE_ORDER_STATUS.PAID,
  MARKETPLACE_ORDER_STATUS.CANCELLED,
  MARKETPLACE_ORDER_STATUS.COMPLETED,
]);
const paymentStatusEnum = z.enum([
  MARKETPLACE_PAYMENT_STATUS.PENDING,
  MARKETPLACE_PAYMENT_STATUS.PAID,
  MARKETPLACE_PAYMENT_STATUS.REFUNDED,
  MARKETPLACE_PAYMENT_STATUS.FAILED,
]);
const transactionTypeEnum = z.enum(MARKETPLACE_TRANSACTION_TYPES);
const paymentMethodEnum = z.enum(MARKETPLACE_PAYMENT_METHODS);

const listingListQuerySchema = z.object({
  page: z.coerce.number().int().positive().optional(),
  limit: z.coerce.number().int().positive().max(100).optional(),
  search: z.string().trim().min(1).max(120).optional(),
  category: categoryEnum.optional(),
  location: z.string().trim().min(1).max(120).optional(),
  status: listingStatusEnum.optional(),
  minPrice: z.coerce.number().positive().optional(),
  maxPrice: z.coerce.number().positive().optional(),
});

const orderListQuerySchema = z.object({
  page: z.coerce.number().int().positive().optional(),
  limit: z.coerce.number().int().positive().max(100).optional(),
  status: orderStatusEnum.optional(),
  side: z.enum(["BUYING", "SELLING"]).optional(),
});

const listingBodySchema = z.object({
  title: z.string().trim().min(3).max(150),
  description: z.string().trim().min(10).max(2000),
  category: categoryEnum,
  unitPrice: z.coerce.number().positive(),
  quantity: z.number().int().positive(),
  location: z.string().trim().min(2).max(180),
  status: listingStatusEnum.optional().default(MARKETPLACE_LISTING_STATUS.ACTIVE),
});

const listingUpdateBodySchema = listingBodySchema.partial().refine(
  (data) => Object.keys(data).length > 0,
  { message: "At least one field is required for update" }
);

const purchaseBodySchema = z.object({
  quantity: z.number().int().positive(),
  paymentMethod: paymentMethodEnum,
  paymentStatus: paymentStatusEnum.optional().default(MARKETPLACE_PAYMENT_STATUS.PAID),
  transactionType: transactionTypeEnum.optional().default("PURCHASE"),
  reference: z.string().trim().max(120).optional(),
  notes: z.string().trim().max(500).optional(),
});

const orderStatusUpdateBodySchema = z.object({
  status: z.enum([
    MARKETPLACE_ORDER_STATUS.PAID,
    MARKETPLACE_ORDER_STATUS.CANCELLED,
    MARKETPLACE_ORDER_STATUS.COMPLETED,
  ]),
});

const idParamsSchema = z.object({
  id: z.coerce.number().int().positive(),
});

const marketplaceListingListSchema = z.object({
  body: z.object({}),
  params: z.object({}),
  query: listingListQuerySchema,
});

const marketplaceListingCreateSchema = z.object({
  body: listingBodySchema,
  params: z.object({}),
  query: z.object({}),
});

const marketplaceListingUpdateSchema = z.object({
  body: listingUpdateBodySchema,
  params: idParamsSchema,
  query: z.object({}),
});

const marketplaceListingIdSchema = z.object({
  body: z.object({}),
  params: idParamsSchema,
  query: z.object({}),
});

const marketplacePurchaseSchema = z.object({
  body: purchaseBodySchema,
  params: idParamsSchema,
  query: z.object({}),
});

const marketplaceOrderListSchema = z.object({
  body: z.object({}),
  params: z.object({}),
  query: orderListQuerySchema,
});

const marketplaceOrderIdSchema = z.object({
  body: z.object({}),
  params: idParamsSchema,
  query: z.object({}),
});

const marketplaceOrderStatusUpdateSchema = z.object({
  body: orderStatusUpdateBodySchema,
  params: idParamsSchema,
  query: z.object({}),
});

module.exports = {
  marketplaceListingListSchema,
  marketplaceListingCreateSchema,
  marketplaceListingUpdateSchema,
  marketplaceListingIdSchema,
  marketplacePurchaseSchema,
  marketplaceOrderListSchema,
  marketplaceOrderIdSchema,
  marketplaceOrderStatusUpdateSchema,
};
