const { sendSuccess } = require("../../utils/api-response");
const asyncHandler = require("../../utils/async-handler");
const rentalSpaceService = require("./rental-space.service");

const listRentalSpaces = asyncHandler(async (req, res) => {
  const result = await rentalSpaceService.listRentalSpaces(req.user, req.query);

  return sendSuccess(res, {
    message: "Rental spaces fetched successfully",
    data: result.items,
    meta: result.meta,
  });
});

const searchRentalSpaces = asyncHandler(async (req, res) => {
  const result = await rentalSpaceService.searchAvailableRentalSpaces(req.query);

  return sendSuccess(res, {
    message: "Available rental spaces fetched successfully",
    data: result.items,
    meta: result.meta,
  });
});

const getRentalSpaceById = asyncHandler(async (req, res) => {
  const data = await rentalSpaceService.getRentalSpaceById(req.params.id, req.user);

  return sendSuccess(res, {
    message: "Rental space fetched successfully",
    data,
  });
});

const getPublicRentalSpaceById = asyncHandler(async (req, res) => {
  const data = await rentalSpaceService.getPublicRentalSpaceById(req.params.id);

  return sendSuccess(res, {
    message: "Rental space fetched successfully",
    data,
  });
});

const createRentalSpace = asyncHandler(async (req, res) => {
  const data = await rentalSpaceService.createRentalSpace(req.body, req.user);

  return sendSuccess(res, {
    statusCode: 201,
    message: "Rental space created successfully",
    data,
  });
});

const updateRentalSpace = asyncHandler(async (req, res) => {
  const data = await rentalSpaceService.updateRentalSpace(req.params.id, req.body, req.user);

  return sendSuccess(res, {
    message: "Rental space updated successfully",
    data,
  });
});

const deleteRentalSpace = asyncHandler(async (req, res) => {
  await rentalSpaceService.deleteRentalSpace(req.params.id, req.user);

  return sendSuccess(res, {
    message: "Rental space deleted successfully",
    data: null,
  });
});

module.exports = {
  listRentalSpaces,
  searchRentalSpaces,
  getRentalSpaceById,
  getPublicRentalSpaceById,
  createRentalSpace,
  updateRentalSpace,
  deleteRentalSpace,
};
