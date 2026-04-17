const express = require("express");
const adminRoutes = require("../modules/admin/admin.routes");
const authRoutes = require("../modules/auth/auth.routes");
const communityForumRoutes = require("../modules/community-forum/community-forum.routes");
const marketplaceRoutes = require("../modules/marketplace/marketplace.routes");
const plantTrackingRoutes = require("../modules/plant-tracking/plant-tracking.routes");
const produceOrderRoutes = require("../modules/produce-order/produce-order.routes");
const produceRoutes = require("../modules/produce/produce.routes");
const rentalBookingRoutes = require("../modules/rental-booking/rental-booking.routes");
const rentalSpaceRoutes = require("../modules/rental-space/rental-space.routes");
const userRoutes = require("../modules/user/user.routes");

const router = express.Router();

router.use("/admin", adminRoutes);
router.use("/auth", authRoutes);
router.use("/community-forum", communityForumRoutes);
router.use("/marketplace", marketplaceRoutes);
router.use("/plant-tracking", plantTrackingRoutes);
router.use("/produce-orders", produceOrderRoutes);
router.use("/produces", produceRoutes);
router.use("/rental-bookings", rentalBookingRoutes);
router.use("/rental-spaces", rentalSpaceRoutes);
router.use("/users", userRoutes);

module.exports = router;
