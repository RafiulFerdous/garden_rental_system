const { sendSuccess } = require("../../utils/api-response");
const asyncHandler = require("../../utils/async-handler");
const marketplaceService = require("./marketplace.service");

const listPublicListings = asyncHandler(async (req, res) => {
  const result = await marketplaceService.listPublicListings(req.query);

  return sendSuccess(res, {
    message: "Marketplace listings fetched successfully",
    data: result.items,
    meta: result.meta,
  });
});

const listMyListings = asyncHandler(async (req, res) => {
  const result = await marketplaceService.listMyListings(req.user, req.query);

  return sendSuccess(res, {
    message: "My marketplace listings fetched successfully",
    data: result.items,
    meta: result.meta,
  });
});

const getPublicListingById = asyncHandler(async (req, res) => {
  const data = await marketplaceService.getPublicListingById(req.params.id);

  return sendSuccess(res, {
    message: "Marketplace listing fetched successfully",
    data,
  });
});

const getOwnedListingById = asyncHandler(async (req, res) => {
  const data = await marketplaceService.getOwnedListingById(req.params.id, req.user);

  return sendSuccess(res, {
    message: "Marketplace listing fetched successfully",
    data,
  });
});

const createListing = asyncHandler(async (req, res) => {
  const data = await marketplaceService.createListing(req.body, req.user);

  return sendSuccess(res, {
    statusCode: 201,
    message: "Marketplace listing created successfully",
    data,
  });
});

const updateListing = asyncHandler(async (req, res) => {
  const data = await marketplaceService.updateListing(req.params.id, req.body, req.user);

  return sendSuccess(res, {
    message: "Marketplace listing updated successfully",
    data,
  });
});

const deleteListing = asyncHandler(async (req, res) => {
  await marketplaceService.deleteListing(req.params.id, req.user);

  return sendSuccess(res, {
    message: "Marketplace listing deleted successfully",
    data: null,
  });
});

const purchaseListing = asyncHandler(async (req, res) => {
  const data = await marketplaceService.purchaseListing(req.params.id, req.body, req.user);

  return sendSuccess(res, {
    statusCode: 201,
    message: "Marketplace purchase completed successfully",
    data,
  });
});

const listMyOrders = asyncHandler(async (req, res) => {
  const result = await marketplaceService.listMyOrders(req.user, req.query);

  return sendSuccess(res, {
    message: "Marketplace orders fetched successfully",
    data: result.items,
    meta: result.meta,
  });
});

const getOrderById = asyncHandler(async (req, res) => {
  const data = await marketplaceService.getOrderById(req.params.id, req.user);

  return sendSuccess(res, {
    message: "Marketplace order fetched successfully",
    data,
  });
});

const updateOrderStatus = asyncHandler(async (req, res) => {
  const data = await marketplaceService.updateOrderStatus(req.params.id, req.body, req.user);

  return sendSuccess(res, {
    message: "Marketplace order updated successfully",
    data,
  });
});

module.exports = {
  listPublicListings,
  listMyListings,
  getPublicListingById,
  getOwnedListingById,
  createListing,
  updateListing,
  deleteListing,
  purchaseListing,
  listMyOrders,
  getOrderById,
  updateOrderStatus,
};
