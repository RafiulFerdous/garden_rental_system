const { sendSuccess } = require("../../utils/api-response");
const asyncHandler = require("../../utils/async-handler");
const produceOrderService = require("./produce-order.service");

const listOrders = asyncHandler(async (req, res) => {
  const result = await produceOrderService.listOrders(req.user, req.query);
  return sendSuccess(res, {
    message: "Produce orders fetched successfully",
    data: result.items,
    meta: result.meta,
  });
});

const getOrderById = asyncHandler(async (req, res) => {
  const data = await produceOrderService.getOrderById(req.params.id, req.user);
  return sendSuccess(res, { message: "Produce order fetched successfully", data });
});

const createOrder = asyncHandler(async (req, res) => {
  const data = await produceOrderService.createOrder(req.body, req.user);
  return sendSuccess(res, {
    statusCode: 201,
    message: "Produce purchased successfully",
    data,
  });
});

const updateOrderStatus = asyncHandler(async (req, res) => {
  const data = await produceOrderService.updateOrderStatus(req.params.id, req.body, req.user);
  return sendSuccess(res, { message: "Produce order updated successfully", data });
});

module.exports = {
  listOrders,
  getOrderById,
  createOrder,
  updateOrderStatus,
};
