const express = require("express");
const validate = require("../../middleware/validate.middleware");
const { protect, authorize } = require("../../middleware/auth.middleware");
const { ROLES } = require("../../constants/roles");
const rentalBookingController = require("./rental-booking.controller");
const {
  rentalBookingCreateSchema,
  rentalBookingListSchema,
  rentalBookingIdSchema,
  rentalBookingStatusUpdateSchema,
} = require("./rental-booking.validation");

const router = express.Router();

router.use(protect, authorize(ROLES.ADMIN, ROLES.VENDOR, ROLES.CUSTOMER));

router.get("/", validate(rentalBookingListSchema), rentalBookingController.listBookings);
router.get("/:id", validate(rentalBookingIdSchema), rentalBookingController.getBookingById);
router.post(
  "/",
  authorize(ROLES.CUSTOMER),
  validate(rentalBookingCreateSchema),
  rentalBookingController.createBooking
);
router.patch(
  "/:id/status",
  validate(rentalBookingStatusUpdateSchema),
  rentalBookingController.updateBookingStatus
);

module.exports = router;
