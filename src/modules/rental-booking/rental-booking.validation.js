const { z } = require("zod");
const { BOOKING_STATUS } = require("../../constants/booking-status");

const bookingListQuerySchema = z.object({
  page: z.coerce.number().int().positive().optional(),
  limit: z.coerce.number().int().positive().max(100).optional(),
  status: z
    .enum([
      BOOKING_STATUS.PENDING,
      BOOKING_STATUS.CONFIRMED,
      BOOKING_STATUS.CANCELLED,
      BOOKING_STATUS.COMPLETED,
    ])
    .optional(),
});

const createBookingBodySchema = z
  .object({
    rentalSpaceId: z.number().int().positive(),
    startDate: z.coerce.date(),
    endDate: z.coerce.date(),
  })
  .superRefine((data, ctx) => {
    if (data.endDate <= data.startDate) {
      ctx.addIssue({
        code: "custom",
        path: ["endDate"],
        message: "endDate must be after startDate",
      });
    }
  });

const updateBookingStatusBodySchema = z.object({
  status: z.enum([
    BOOKING_STATUS.CONFIRMED,
    BOOKING_STATUS.CANCELLED,
    BOOKING_STATUS.COMPLETED,
  ]),
});

const bookingIdParamsSchema = z.object({
  id: z.coerce.number().int().positive(),
});

const rentalBookingCreateSchema = z.object({
  body: createBookingBodySchema,
  params: z.object({}),
  query: z.object({}),
});

const rentalBookingListSchema = z.object({
  body: z.object({}),
  params: z.object({}),
  query: bookingListQuerySchema,
});

const rentalBookingIdSchema = z.object({
  body: z.object({}),
  params: bookingIdParamsSchema,
  query: z.object({}),
});

const rentalBookingStatusUpdateSchema = z.object({
  body: updateBookingStatusBodySchema,
  params: bookingIdParamsSchema,
  query: z.object({}),
});

module.exports = {
  rentalBookingCreateSchema,
  rentalBookingListSchema,
  rentalBookingIdSchema,
  rentalBookingStatusUpdateSchema,
};
