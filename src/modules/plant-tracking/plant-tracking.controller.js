const { sendSuccess } = require("../../utils/api-response");
const asyncHandler = require("../../utils/async-handler");
const plantTrackingService = require("./plant-tracking.service");

const listPlants = asyncHandler(async (req, res) => {
  const result = await plantTrackingService.listPlants(req.user, req.query);

  return sendSuccess(res, {
    message: "Tracked plants fetched successfully",
    data: result.items,
    meta: result.meta,
  });
});

const getPlantById = asyncHandler(async (req, res) => {
  const data = await plantTrackingService.getPlantById(req.params.id, req.user);

  return sendSuccess(res, {
    message: "Tracked plant fetched successfully",
    data,
  });
});

const createPlant = asyncHandler(async (req, res) => {
  const data = await plantTrackingService.createPlant(req.body, req.user);

  return sendSuccess(res, {
    statusCode: 201,
    message: "Plant tracking created successfully",
    data,
  });
});

const updatePlant = asyncHandler(async (req, res) => {
  const data = await plantTrackingService.updatePlant(req.params.id, req.body, req.user);

  return sendSuccess(res, {
    message: "Plant tracking updated successfully",
    data,
  });
});

const deletePlant = asyncHandler(async (req, res) => {
  await plantTrackingService.deletePlant(req.params.id, req.user);

  return sendSuccess(res, {
    message: "Plant tracking deleted successfully",
    data: null,
  });
});

const listTrackingLogs = asyncHandler(async (req, res) => {
  const data = await plantTrackingService.listTrackingLogs(req.params.id, req.user);

  return sendSuccess(res, {
    message: "Plant tracking logs fetched successfully",
    data,
    meta: { count: data.length },
  });
});

const createTrackingLog = asyncHandler(async (req, res) => {
  const data = await plantTrackingService.createTrackingLog(req.params.id, req.body, req.user);

  return sendSuccess(res, {
    statusCode: 201,
    message: "Plant tracking log created successfully",
    data,
  });
});

module.exports = {
  listPlants,
  getPlantById,
  createPlant,
  updatePlant,
  deletePlant,
  listTrackingLogs,
  createTrackingLog,
};
