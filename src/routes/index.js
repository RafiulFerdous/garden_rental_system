const express = require("express");
const authRoutes = require("../modules/auth/auth.routes");
const rentalBookingRoutes = require("../modules/rental-booking/rental-booking.routes");
const rentalSpaceRoutes = require("../modules/rental-space/rental-space.routes");
const userRoutes = require("../modules/user/user.routes");

const router = express.Router();

router.use("/auth", authRoutes);
router.use("/rental-bookings", rentalBookingRoutes);
router.use("/rental-spaces", rentalSpaceRoutes);
router.use("/users", userRoutes);

module.exports = router;
