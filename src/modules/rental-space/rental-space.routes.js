const express = require("express");
const { ROLES } = require("../../constants/roles");
const { protect, authorize } = require("../../middleware/auth.middleware");
const validate = require("../../middleware/validate.middleware");
const rentalSpaceController = require("./rental-space.controller");
const {
  rentalSpaceListSchema,
  rentalSpaceCreateSchema,
  rentalSpaceUpdateSchema,
  rentalSpaceIdSchema,
} = require("./rental-space.validation");

const router = express.Router();

router.get("/search", validate(rentalSpaceListSchema), rentalSpaceController.searchRentalSpaces);
router.get("/public/:id", validate(rentalSpaceIdSchema), rentalSpaceController.getPublicRentalSpaceById);

router.use(protect, authorize(ROLES.ADMIN, ROLES.VENDOR));

router.get("/", validate(rentalSpaceListSchema), rentalSpaceController.listRentalSpaces);
router.get("/:id", validate(rentalSpaceIdSchema), rentalSpaceController.getRentalSpaceById);
router.post("/", validate(rentalSpaceCreateSchema), rentalSpaceController.createRentalSpace);
router.patch("/:id", validate(rentalSpaceUpdateSchema), rentalSpaceController.updateRentalSpace);
router.delete("/:id", validate(rentalSpaceIdSchema), rentalSpaceController.deleteRentalSpace);

module.exports = router;
