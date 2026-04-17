const { sendSuccess } = require("../../utils/api-response");
const asyncHandler = require("../../utils/async-handler");
const produceService = require("./produce.service");

const listProduce = asyncHandler(async (req, res) => {
  const result = await produceService.listProduce(req.user, req.query);

  return sendSuccess(res, {
    message: "Produce fetched successfully",
    data: result.items,
    meta: result.meta,
  });
});

const searchPublicProduce = asyncHandler(async (req, res) => {
  const result = await produceService.searchPublicProduce(req.query);

  return sendSuccess(res, {
    message: "Available produce fetched successfully",
    data: result.items,
    meta: result.meta,
  });
});

const getProduceById = asyncHandler(async (req, res) => {
  const data = await produceService.getProduceById(req.params.id, req.user);
  return sendSuccess(res, { message: "Produce fetched successfully", data });
});

const getPublicProduceById = asyncHandler(async (req, res) => {
  const data = await produceService.getPublicProduceById(req.params.id);
  return sendSuccess(res, { message: "Produce fetched successfully", data });
});

const createProduce = asyncHandler(async (req, res) => {
  const data = await produceService.createProduce(req.body, req.user);
  return sendSuccess(res, { statusCode: 201, message: "Produce created successfully", data });
});

const updateProduce = asyncHandler(async (req, res) => {
  const data = await produceService.updateProduce(req.params.id, req.body, req.user);
  return sendSuccess(res, { message: "Produce updated successfully", data });
});

const deleteProduce = asyncHandler(async (req, res) => {
  await produceService.deleteProduce(req.params.id, req.user);
  return sendSuccess(res, { message: "Produce deleted successfully", data: null });
});

const listHarvests = asyncHandler(async (req, res) => {
  const data = await produceService.listHarvests(req.params.id, req.user);
  return sendSuccess(res, {
    message: "Harvest records fetched successfully",
    data,
    meta: { count: data.length },
  });
});

const createHarvest = asyncHandler(async (req, res) => {
  const data = await produceService.createHarvest(req.params.id, req.body, req.user);
  return sendSuccess(res, { statusCode: 201, message: "Harvest recorded successfully", data });
});

module.exports = {
  listProduce,
  searchPublicProduce,
  getProduceById,
  getPublicProduceById,
  createProduce,
  updateProduce,
  deleteProduce,
  listHarvests,
  createHarvest,
};
