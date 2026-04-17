const express = require("express");
const { ROLES } = require("../../constants/roles");
const { protect, authorize } = require("../../middleware/auth.middleware");
const validate = require("../../middleware/validate.middleware");
const produceOrderController = require("./produce-order.controller");
const {
  produceOrderListSchema,
  produceOrderCreateSchema,
  produceOrderIdSchema,
  produceOrderStatusUpdateSchema,
} = require("./produce-order.validation");

const router = express.Router();

router.use(protect, authorize(ROLES.ADMIN, ROLES.VENDOR, ROLES.CUSTOMER));

router.get("/", validate(produceOrderListSchema), produceOrderController.listOrders);
router.get("/:id", validate(produceOrderIdSchema), produceOrderController.getOrderById);
router.post("/", authorize(ROLES.CUSTOMER), validate(produceOrderCreateSchema), produceOrderController.createOrder);
router.patch("/:id/status", validate(produceOrderStatusUpdateSchema), produceOrderController.updateOrderStatus);

module.exports = router;
