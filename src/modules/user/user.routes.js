const express = require("express");
const { protect, authorize } = require("../../middleware/auth.middleware");
const { ROLES } = require("../../constants/roles");
const userController = require("./user.controller");

const router = express.Router();

router.get("/admin/dashboard", protect, authorize(ROLES.ADMIN), userController.adminDashboard);
router.get("/vendor/dashboard", protect, authorize(ROLES.VENDOR), userController.vendorDashboard);
router.get(
  "/customer/dashboard",
  protect,
  authorize(ROLES.CUSTOMER),
  userController.customerDashboard
);

module.exports = router;
