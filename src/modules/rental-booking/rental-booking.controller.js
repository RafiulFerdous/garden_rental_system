const { sendSuccess } = require("../../utils/api-response");
const asyncHandler = require("../../utils/async-handler");
const rentalBookingService = require("./rental-booking.service");

const listBookings = asyncHandler(async (req, res) => {
  const result = await rentalBookingService.listBookings(req.user, req.query);

  return sendSuccess(res, {
    message: "Rental bookings fetched successfully",
    data: result.items,
    meta: result.meta,
  });
});

const getBookingById = asyncHandler(async (req, res) => {
  const data = await rentalBookingService.getBookingById(req.params.id, req.user);

  return sendSuccess(res, {
    message: "Rental booking fetched successfully",
    data,
  });
});

const createBooking = asyncHandler(async (req, res) => {
  const data = await rentalBookingService.createBooking(req.body, req.user);

  return sendSuccess(res, {
    statusCode: 201,
    message: "Rental booking created successfully",
    data,
  });
});

const updateBookingStatus = asyncHandler(async (req, res) => {
  const data = await rentalBookingService.updateBookingStatus(req.params.id, req.body, req.user);

  return sendSuccess(res, {
    message: "Rental booking updated successfully",
    data,
  });
});

module.exports = {
  listBookings,
  getBookingById,
  createBooking,
  updateBookingStatus,
};
